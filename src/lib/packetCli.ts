import { intToIp, ipToInt, isContiguousMask, maskToPrefix, sameSubnet } from './ipv4.ts';
import {
  compareHsrpRank,
  evaluateLink,
  findL2Paths,
  getHostPrimaryPort,
  isLinkPassable,
  isValidIpv4,
  simulatePing,
  type PingResult,
  type SimDevice,
  type SimLink,
  type SimPort,
} from './packetEngine.ts';

export type CliMode = 'user' | 'priv' | 'config' | 'config-if';

export interface CliSessionState {
  mode: CliMode;
  activePortId?: string;
}

export interface CliCompletionItem {
  command: string;
  description: string;
}

export interface CliCompletionResult {
  matches: CliCompletionItem[];
  completedInput?: string;
}

export interface CliExecResult {
  output: string[];
  nextDevices?: SimDevice[];
  pingTriggered?: PingResult;
  nextContextPortId?: string | null;
  nextSession?: CliSessionState;
}

function mapPort(
  devices: SimDevice[],
  deviceId: string,
  portId: string,
  patch: Partial<SimPort>
): SimDevice[] {
  return devices.map((d) =>
    d.id !== deviceId
      ? d
      : {
          ...d,
          ports: d.ports.map((p) => (p.id === portId ? { ...p, ...patch } : p)),
        }
  );
}

function toFullCiscoIfName(portName: string): string {
  const clean = portName.replace(/\s*\([^)]+\)/g, '').trim();
  if (/^Fa\d/i.test(clean)) return clean.replace(/^Fa/i, 'FastEthernet');
  if (/^Gi\d/i.test(clean)) return clean.replace(/^Gi/i, 'GigabitEthernet');
  if (/^Te\d/i.test(clean)) return clean.replace(/^Te/i, 'TenGigabitEthernet');
  return clean;
}

function toShortCiscoIfName(portName: string): string {
  return portName.replace(/\s*\([^)]+\)/g, '').trim();
}

function findPortLink(deviceId: string, portId: string, links: SimLink[]): SimLink | undefined {
  return links.find(
    (l) =>
      (l.fromDeviceId === deviceId && l.fromPortId === portId) ||
      (l.toDeviceId === deviceId && l.toPortId === portId)
  );
}

function deriveMacAddress(deviceId: string, portId: string): string {
  let hash = 2166136261;
  const seed = `${deviceId}:${portId}`;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const b1 = ((hash >>> 16) & 0xff).toString(16).padStart(2, '0');
  const b2 = ((hash >>> 8) & 0xff).toString(16).padStart(2, '0');
  const b3 = (hash & 0xff).toString(16).padStart(2, '0');
  const b4 = (((hash >>> 24) ^ 0x5a) & 0xff).toString(16).padStart(2, '0');
  return `000c.${b1}${b2}.${b3}${b4}`;
}

function deriveWindowsMac(deviceId: string, portId: string): string {
  const dotted = deriveMacAddress(deviceId, portId).replace(/\./g, '');
  return dotted.match(/.{2}/g)?.join('-') ?? '00-0c-29-00-00-01';
}

function getNetworkCidr(ip: string, mask: string): { network: string; prefix: number } {
  const prefix = maskToPrefix(mask);
  const netInt = (ipToInt(ip) & ipToInt(mask)) >>> 0;
  return { network: intToIp(netInt), prefix };
}

interface DiscoveredPeer {
  device: SimDevice;
  port: SimPort;
  vlan: number;
}

/** Endpoints/routers reachable at Layer 2 from a port — same walk (VLAN/trunk rules) as the ping engine. */
function discoverPeersOnPort(
  startDeviceId: string,
  startPortId: string,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean,
  startVlan?: number
): DiscoveredPeer[] {
  const peers: DiscoveredPeer[] = [];
  const { reached } = findL2Paths(startDeviceId, startPortId, devices, links, autoMdix, startVlan);
  for (const [key, path] of reached) {
    // Skip loops back through the starting device (STP would block them).
    if (path.deviceIds.slice(1).includes(startDeviceId)) continue;
    const [dId, pId] = key.split(':');
    const device = devices.find((d) => d.id === dId);
    const port = device?.ports.find((p) => p.id === pId);
    if (device && port) peers.push({ device, port, vlan: path.vlanUsed ?? 1 });
  }
  return peers;
}

export function formatIosPrompt(device: SimDevice, session?: CliSessionState): string {
  if (device.kind === 'pc' || device.kind === 'laptop' || device.kind === 'server') {
    return 'C:\\Users\\Admin>';
  }
  const host = device.name.split(/\s+/)[0] || device.name;
  const mode = session?.mode ?? 'priv';
  switch (mode) {
    case 'user':
      return `${host}>`;
    case 'priv':
      return `${host}#`;
    case 'config':
      return `${host}(config)#`;
    case 'config-if':
      return `${host}(config-if)#`;
  }
}

function getModeCommandCatalog(
  device: SimDevice,
  mode: CliMode
): CliCompletionItem[] {
  if (device.kind === 'pc' || device.kind === 'laptop' || device.kind === 'server') {
    return [
      { command: 'ipconfig', description: 'Hiển thị IPv4 Address, Subnet Mask, Default Gateway' },
      { command: 'ipconfig /all', description: 'Hiển thị chi tiết cấu hình card mạng' },
      { command: 'ping ', description: 'Gửi 4 gói ICMP Echo Request tới IP đích' },
      { command: 'tracert ', description: 'Dò từng chặng Layer-3 tới IP đích' },
      { command: 'arp -a', description: 'Xem bảng ánh xạ IP → MAC cục bộ (ARP cache)' },
      { command: 'cls', description: 'Xóa sạch màn hình Command Prompt' },
      { command: 'help', description: 'Liệt kê lệnh Windows CMD hỗ trợ' },
    ];
  }

  const isSwitch = device.kind === 'switch';
  const isRouter = device.kind === 'router';
  const portItems: CliCompletionItem[] = device.ports
    .filter((p) => p.media === 'rj45' || p.media === 'sfp')
    .map((p) => ({
      command: `interface ${p.id}`,
      description: `Cấu hình cổng ${toFullCiscoIfName(p.name)}${p.ip ? ` (${p.ip})` : ''}`,
    }));

  const showItems: CliCompletionItem[] = [
    { command: 'show ip interface brief', description: 'Tóm tắt trạng thái và địa chỉ IP các cổng' },
    { command: 'show ip route', description: 'Xem bảng định tuyến IPv4 (C, L, S, O)' },
    { command: 'show arp', description: 'Xem bảng ARP (ánh xạ IP ↔ MAC thực tế)' },
    ...(isSwitch
      ? [
          { command: 'show mac address-table', description: 'Xem bảng địa chỉ MAC động theo VLAN' },
          { command: 'show vlan brief', description: 'Xem danh sách VLAN và cổng Access' },
          { command: 'show interfaces trunk', description: 'Xem các cổng Trunk 802.1Q đang chạy' },
        ]
      : []),
    ...(isRouter
      ? [{ command: 'show standby brief', description: 'Xem trạng thái HSRP Active/Standby' }]
      : []),
  ];

  if (mode === 'user') {
    return [
      { command: 'enable', description: 'Vào chế độ Privileged EXEC (#)' },
      ...showItems,
      { command: 'ping ', description: 'Kiểm tra kết nối ICMP tới IP đích' },
      { command: 'exit', description: 'Thoát phiên Console' },
      { command: 'clear', description: 'Xóa màn hình terminal' },
    ];
  }

  if (mode === 'priv') {
    return [
      { command: 'configure terminal', description: 'Vào chế độ Global Configuration (config)#' },
      { command: 'disable', description: 'Quay lại chế độ User EXEC (>)' },
      { command: 'show running-config', description: 'Xem cấu hình đang hoạt động trên RAM' },
      ...showItems,
      { command: 'copy running-config startup-config', description: 'Lưu cấu hình vào NVRAM' },
      { command: 'write memory', description: 'Lưu nhanh cấu hình vào NVRAM' },
      { command: 'ping ', description: 'Kiểm tra kết nối ICMP tới IP đích' },
      { command: 'exit', description: 'Quay về User EXEC (>)' },
      { command: 'clear', description: 'Xóa màn hình terminal' },
    ];
  }

  if (mode === 'config') {
    return [
      ...portItems,
      { command: 'hostname ', description: 'Đổi tên thiết bị (Hostname)' },
      { command: 'do show ip interface brief', description: 'Chạy nhanh show ip int br từ mode config' },
      { command: 'do show ip route', description: 'Xem nhanh bảng định tuyến từ mode config' },
      { command: 'do show arp', description: 'Xem nhanh bảng ARP từ mode config' },
      ...(isSwitch
        ? [
            { command: 'do show mac address-table', description: 'Xem nhanh bảng MAC trên Switch' },
            { command: 'do show vlan brief', description: 'Xem nhanh bảng VLAN trên Switch' },
          ]
        : []),
      { command: 'do show running-config', description: 'Xem nhanh running-config từ mode config' },
      { command: 'exit', description: 'Quay lại Privileged EXEC (#)' },
      { command: 'end', description: 'Thoát ngay về Privileged EXEC (#)' },
    ];
  }

  // config-if
  return [
    { command: 'no shutdown', description: 'Bật cổng vật lý (administratively up)' },
    { command: 'shutdown', description: 'Tắt cổng hành chính (administratively down)' },
    ...(isRouter
      ? [
          { command: 'ip address ', description: 'Gán IPv4 & Subnet Mask (vd: ip address 192.168.10.1 255.255.255.0)' },
          { command: 'no ip address', description: 'Gỡ địa chỉ IPv4 khỏi cổng' },
        ]
      : []),
    ...(isSwitch
      ? [
          { command: 'switchport mode trunk', description: 'Đặt cổng chạy 802.1Q Trunk' },
          { command: 'switchport mode access', description: 'Đặt cổng chạy Access' },
          { command: 'switchport access vlan ', description: 'Gán cổng vào Access VLAN (vd: 10, 20, 99)' },
          { command: 'switchport port-security', description: 'Bật bảo mật Layer-2 Port Security' },
          { command: 'no switchport port-security', description: 'Tắt bảo mật Layer-2 Port Security' },
        ]
      : []),
    { command: 'duplex auto', description: 'Đặt song công tự đàm phán (khuyến nghị)' },
    { command: 'duplex full', description: 'Ép chế độ Full-Duplex' },
    { command: 'duplex half', description: 'Ép chế độ Half-Duplex' },
    ...portItems,
    { command: 'do show ip interface brief', description: 'Kiểm tra trạng thái cổng ngay lập tức' },
    { command: 'do show running-config', description: 'Xem nhanh cấu hình đang chạy' },
    { command: 'exit', description: 'Quay lại Global Configuration (config)#' },
    { command: 'end', description: 'Thoát ngay về Privileged EXEC (#)' },
  ];
}

function expandAbbreviatedInput(raw: string): string {
  const s = raw.trimStart().toLowerCase();
  if (s === 'en') return 'enable';
  if (s === 'conf' || s === 'conf t') return 'configure terminal';
  if (s === 'sh') return 'show ';
  if (s.startsWith('sh ')) return `show ${s.slice(3)}`;
  if (s === 'int') return 'interface ';
  if (s.startsWith('int ')) return `interface ${s.slice(4)}`;
  if (s.startsWith('sw ')) return `switchport ${s.slice(3)}`;
  if (s.startsWith('do sh ')) return `do show ${s.slice(6)}`;
  return s;
}

const IOS_MODES: CliMode[] = ['user', 'priv', 'config', 'config-if'];

/** IOS-style keyword completion: each token expands to the single catalog keyword it prefixes; extra tokens stay as arguments. */
function expandIosKeywords(
  tokens: string[],
  catalog: CliCompletionItem[]
): { words: string[]; complete: boolean } {
  let cands = catalog.map((c) => ({
    words: c.command.trim().toLowerCase().split(' '),
    takesArgs: c.command.endsWith(' '),
  }));
  const words: string[] = [];
  for (const [i, tok] of tokens.entries()) {
    const lowerTok = tok.toLowerCase();
    const live = cands.filter((c) => c.words.length > i);
    const exact = live.filter((c) => c.words[i] === lowerTok);
    const hits = exact.length ? exact : live.filter((c) => c.words[i].startsWith(lowerTok));
    const distinct = new Set(hits.map((c) => c.words[i]));
    if (distinct.size !== 1) {
      return {
        words: [...words, ...tokens.slice(i)],
        complete: i > 0 && cands.some((c) => c.takesArgs && c.words.length === i),
      };
    }
    words.push(hits[0].words[i]);
    cands = hits;
  }
  return { words, complete: true };
}

function expandIosCommand(cmd: string, device: SimDevice, mode: CliMode): string {
  const tokens = cmd.split(' ');
  if (tokens[0].toLowerCase() === 'do' && tokens.length > 1) {
    return `do ${expandIosCommand(tokens.slice(1).join(' '), device, 'priv')}`;
  }
  const inMode = expandIosKeywords(tokens, getModeCommandCatalog(device, mode));
  if (inMode.complete) return inMode.words.join(' ');
  // Not a command of this mode: expand against every mode so the handlers can print the right "wrong mode" hint.
  return expandIosKeywords(tokens, IOS_MODES.flatMap((m) => getModeCommandCatalog(device, m))).words.join(' ');
}

function longestCommonPrefix(strings: string[]): string {
  if (!strings.length) return '';
  let prefix = strings[0];
  for (let i = 1; i < strings.length; i++) {
    let j = 0;
    while (j < prefix.length && j < strings[i].length && prefix[j].toLowerCase() === strings[i][j].toLowerCase()) {
      j++;
    }
    prefix = prefix.slice(0, j);
    if (!prefix) break;
  }
  return prefix;
}

export function getCliCompletions(
  device: SimDevice,
  input: string,
  session?: CliSessionState
): CliCompletionResult {
  const mode = session?.mode ?? 'priv';
  const catalog = getModeCommandCatalog(device, mode);
  const rawLower = input.trimStart().toLowerCase();
  if (!rawLower) {
    return { matches: catalog };
  }

  const expanded = expandAbbreviatedInput(input);
  let matches = catalog.filter(
    (item) =>
      item.command.toLowerCase().startsWith(rawLower) ||
      item.command.toLowerCase().startsWith(expanded)
  );

  // Token-prefix matching (e.g. "show ip int" -> "show ip interface brief", "sh mac" -> "show mac address-table")
  if (!matches.length) {
    const tokens = expanded.split(/\s+/).filter(Boolean);
    matches = catalog.filter((item) => {
      const cmdTokens = item.command.toLowerCase().split(/\s+/).filter(Boolean);
      if (tokens.length > cmdTokens.length) return false;
      return tokens.every((tok, idx) => cmdTokens[idx].startsWith(tok));
    });
  }

  if (matches.length === 1) {
    return {
      matches,
      completedInput: matches[0].command,
    };
  }

  if (matches.length > 1) {
    const lcp = longestCommonPrefix(matches.map((m) => m.command));
    return {
      matches,
      completedInput: lcp.length > input.trimStart().length ? lcp : undefined,
    };
  }

  return { matches: [] };
}

function buildShowIpRoute(
  device: SimDevice,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean
): string[] {
  if (device.kind === 'switch') {
    return [
      'Default gateway is not set',
      '',
      'Host               Gateway           Last Use    Total Uses  Interface',
      'ICMP redirect cache is empty',
      '! Switch Layer 2 chuyển mạch theo bảng MAC — thử lệnh: show mac address-table',
    ];
  }

  const connectedEntries: string[] = [];
  const remoteEntries: string[] = [];
  const knownSubnets = new Set<string>();
  let defaultGatewayLine = 'Gateway of last resort is not set';
  let defaultRouteLine: string | null = null;

  // 1. Direct Connected (C) and Local (L) routes from active up/up ports
  for (const p of device.ports) {
    if ((p.media !== 'rj45' && p.media !== 'sfp') || !p.adminUp) continue;
    if (!isValidIpv4(p.ip) || !isValidIpv4(p.mask)) continue;
    const lnk = findPortLink(device.id, p.id, links);
    const ev = lnk ? evaluateLink(lnk, devices, autoMdix) : null;
    if (!ev || !isLinkPassable(ev)) continue;

    const { network, prefix } = getNetworkCidr(p.ip!, p.mask!);
    const subnetKey = `${network}/${prefix}`;
    knownSubnets.add(subnetKey);
    const fullIf = toFullCiscoIfName(p.name);

    connectedEntries.push(`C        ${subnetKey.padEnd(18)} is directly connected, ${fullIf}`);
    connectedEntries.push(`L        ${`${p.ip}/32`.padEnd(18)} is directly connected, ${fullIf}`);

    if (p.natRole === 'outside') {
      const peers = discoverPeersOnPort(device.id, p.id, devices, links, autoMdix);
      const nextHop = peers.find((peer) => isValidIpv4(peer.port.ip))?.port.ip;
      if (nextHop) {
        defaultGatewayLine = `Gateway of last resort is ${nextHop} to network 0.0.0.0`;
        defaultRouteLine = `S*       0.0.0.0/0 [1/0] via ${nextHop}, ${fullIf}`;
      } else {
        defaultGatewayLine = `Gateway of last resort is 0.0.0.0 to network 0.0.0.0`;
        defaultRouteLine = `S*       0.0.0.0/0 is directly connected, ${fullIf}`;
      }
    }
  }

  // 2. Discover remote subnets across reachable neighbor routers (OSPF / Static)
  const totalRouters = devices.filter((d) => d.kind === 'router').length;
  const useOspfCode =
    totalRouters >= 3 || /ospf|area/i.test(device.name);

  interface RouterBfsItem {
    routerId: string;
    firstHopIp: string;
    egressIf: string;
    hops: number;
  }

  const visitedRouters = new Set<string>([device.id]);
  const bfs: RouterBfsItem[] = [];

  for (const p of device.ports) {
    if ((p.media !== 'rj45' && p.media !== 'sfp') || !p.adminUp) continue;
    if (!isValidIpv4(p.ip) || !isValidIpv4(p.mask)) continue;
    const peers = discoverPeersOnPort(device.id, p.id, devices, links, autoMdix);
    for (const peer of peers) {
      if (
        peer.device.kind === 'router' &&
        peer.port.adminUp &&
        isValidIpv4(peer.port.ip) &&
        sameSubnet(p.ip!, p.mask!, peer.port.ip!) &&
        !visitedRouters.has(peer.device.id)
      ) {
        visitedRouters.add(peer.device.id);
        bfs.push({
          routerId: peer.device.id,
          firstHopIp: peer.port.ip!,
          egressIf: toFullCiscoIfName(p.name),
          hops: 1,
        });
      }
    }
  }

  while (bfs.length > 0) {
    const cur = bfs.shift()!;
    const r = devices.find((d) => d.id === cur.routerId);
    if (!r) continue;

    for (const rp of r.ports) {
      if ((rp.media !== 'rj45' && rp.media !== 'sfp') || !rp.adminUp) continue;
      if (!isValidIpv4(rp.ip) || !isValidIpv4(rp.mask)) continue;
      const lnk = findPortLink(r.id, rp.id, links);
      const ev = lnk ? evaluateLink(lnk, devices, autoMdix) : null;
      if (!ev || !isLinkPassable(ev)) continue;

      const { network, prefix } = getNetworkCidr(rp.ip!, rp.mask!);
      const subnetKey = `${network}/${prefix}`;
      if (!knownSubnets.has(subnetKey)) {
        knownSubnets.add(subnetKey);
        if (useOspfCode) {
          const metric = cur.hops + 1;
          remoteEntries.push(
            `O        ${subnetKey.padEnd(18)} [110/${metric}] via ${cur.firstHopIp}, 00:04:12, ${cur.egressIf}`
          );
        } else {
          remoteEntries.push(
            `S        ${subnetKey.padEnd(18)} [1/0] via ${cur.firstHopIp}, ${cur.egressIf}`
          );
        }
      }

      // Explore next-hop routers beyond this remote router
      const nextPeers = discoverPeersOnPort(r.id, rp.id, devices, links, autoMdix);
      for (const np of nextPeers) {
        if (
          np.device.kind === 'router' &&
          np.port.adminUp &&
          isValidIpv4(np.port.ip) &&
          sameSubnet(rp.ip!, rp.mask!, np.port.ip!) &&
          !visitedRouters.has(np.device.id)
        ) {
          visitedRouters.add(np.device.id);
          bfs.push({
            routerId: np.device.id,
            firstHopIp: cur.firstHopIp,
            egressIf: cur.egressIf,
            hops: cur.hops + 1,
          });
        }
      }
    }
  }

  const lines = [
    'Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP',
    '       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area',
    '       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2',
    '       E1 - OSPF external type 1, E2 - OSPF external type 2',
    '       * - candidate default, U - per-user static route, o - ODR',
    '',
    defaultGatewayLine,
    '',
  ];

  if (defaultRouteLine) lines.push(defaultRouteLine);
  lines.push(...connectedEntries, ...remoteEntries);

  if (!defaultRouteLine && !connectedEntries.length && !remoteEntries.length) {
    lines.push('! Chưa có tuyến đường nào active — kiểm tra IP và bật "no shutdown" trên các cổng.');
  }

  return lines;
}

function buildShowArp(
  device: SimDevice,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean
): string[] {
  const header =
    'Protocol  Address          Age (min)  Hardware Addr   Type   Interface';
  const rows: string[] = [];
  const seen = new Set<string>();

  for (const p of device.ports) {
    if ((p.media !== 'rj45' && p.media !== 'sfp') || !p.adminUp) continue;
    const lnk = findPortLink(device.id, p.id, links);
    const ev = lnk ? evaluateLink(lnk, devices, autoMdix) : null;
    if (!ev || !isLinkPassable(ev)) continue;

    const fullIf = toFullCiscoIfName(p.name);
    if (isValidIpv4(p.ip)) {
      const localKey = `${p.ip}:${p.id}`;
      if (!seen.has(localKey)) {
        seen.add(localKey);
        const mac = deriveMacAddress(device.id, p.id);
        rows.push(
          `Internet  ${p.ip!.padEnd(17)}${'-'.padEnd(11)}${mac.padEnd(16)}ARPA   ${fullIf}`
        );
      }
    }

    const peers = discoverPeersOnPort(device.id, p.id, devices, links, autoMdix);
    for (const peer of peers) {
      if (!isValidIpv4(peer.port.ip)) continue;
      if (isValidIpv4(p.ip) && isValidIpv4(p.mask) && !sameSubnet(p.ip!, p.mask!, peer.port.ip!)) {
        continue;
      }
      const peerKey = `${peer.port.ip}:${p.id}`;
      if (seen.has(peerKey)) continue;
      seen.add(peerKey);
      const mac = deriveMacAddress(peer.device.id, peer.port.id);
      rows.push(
        `Internet  ${peer.port.ip!.padEnd(17)}${'2'.padEnd(11)}${mac.padEnd(16)}ARPA   ${fullIf}`
      );
    }
  }

  return [header, ...rows];
}

function buildShowMacAddressTable(
  device: SimDevice,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean
): string[] {
  if (device.kind !== 'switch') {
    return [
      "% Invalid input detected at '^' marker.",
      "! Lệnh 'show mac address-table' dành cho Switch Layer 2 — trên Router dùng 'show arp'.",
    ];
  }

  const entries: { vlan: number; mac: string; port: string }[] = [];
  const seen = new Set<string>();

  for (const p of device.ports) {
    if ((p.media !== 'rj45' && p.media !== 'sfp') || !p.adminUp) continue;
    const lnk = findPortLink(device.id, p.id, links);
    const ev = lnk ? evaluateLink(lnk, devices, autoMdix) : null;
    if (!ev || !isLinkPassable(ev)) continue;

    const shortPort = toShortCiscoIfName(p.name);
    // A trunk learns MACs of every VLAN it carries (VTP keeps the VLAN list in sync across switches).
    const topologyVlans = new Set([1, ...devices.flatMap((d) => (d.kind === 'switch' ? d.ports.map((x) => x.vlan ?? 1) : []))]);
    const peers =
      p.mode === 'trunk'
        ? [...topologyVlans].flatMap((v) => discoverPeersOnPort(device.id, p.id, devices, links, autoMdix, v))
        : discoverPeersOnPort(device.id, p.id, devices, links, autoMdix);
    for (const peer of peers) {
      const vlan = p.mode === 'access' ? (p.vlan ?? 1) : (peer.vlan || 1);
      const mac = deriveMacAddress(peer.device.id, peer.port.id);
      const key = `${vlan}:${mac}`;
      if (seen.has(key)) continue;
      seen.add(key);
      entries.push({ vlan, mac, port: shortPort });
    }
  }

  entries.sort((a, b) => a.vlan - b.vlan || a.port.localeCompare(b.port));

  return [
    '          Mac Address Table',
    '-------------------------------------------',
    '',
    'Vlan    Mac Address       Type        Ports',
    '----    -----------       --------    -----',
    ...entries.map(
      (e) => `${String(e.vlan).padStart(4)}    ${e.mac}    DYNAMIC     ${e.port}`
    ),
    `Total Mac Addresses for this criterion: ${entries.length}`,
  ];
}

function executeIosShowOrExec(
  cmd: string,
  lower: string,
  device: SimDevice,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean,
  allowRunningConfig: boolean
): CliExecResult | null {
  if (lower.startsWith('show ip int') || lower === 'sh ip int br' || lower === 'sh ip int brief') {
    const header =
      'Interface              IP-Address      OK? Method Status                Protocol';
    const rows = device.ports
      .filter((p) => p.media === 'rj45' || p.media === 'sfp')
      .map((p) => {
        const lnk = findPortLink(device.id, p.id, links);
        const ev = lnk ? evaluateLink(lnk, devices, autoMdix) : null;
        const ifName = toFullCiscoIfName(p.name);
        const ip = p.ip || 'unassigned';
        const method = p.ip ? 'manual' : 'unset';
        const status = !p.adminUp
          ? 'administratively down'
          : ev?.status === 'up' || ev?.status === 'duplex-warn'
            ? 'up'
            : 'down';
        const protocol =
          p.adminUp && (ev?.status === 'up' || ev?.status === 'duplex-warn') ? 'up' : 'down';
        const warnNote = ev?.status === 'duplex-warn' ? '  ! duplex mismatch' : '';
        return `${ifName.padEnd(23)}${ip.padEnd(16)}YES ${method.padEnd(7)}${status.padEnd(22)}${protocol}${warnNote}`;
      });
    return { output: [header, ...rows] };
  }

  if (lower.startsWith('show ip ro') || lower.startsWith('sh ip ro')) {
    return { output: buildShowIpRoute(device, devices, links, autoMdix) };
  }

  if (lower === 'show arp' || lower === 'sh arp' || lower === 'show ip arp' || lower === 'sh ip arp') {
    return { output: buildShowArp(device, devices, links, autoMdix) };
  }

  if (
    lower.startsWith('show mac') ||
    lower.startsWith('sh mac')
  ) {
    return { output: buildShowMacAddressTable(device, devices, links, autoMdix) };
  }

  if (lower.startsWith('show run') || lower === 'sh run') {
    if (!allowRunningConfig) {
      return {
        output: [
          "% Invalid input detected at '^' marker.",
          "! 'show running-config' yêu cầu Privileged EXEC (#) — gõ 'enable' trước.",
        ],
      };
    }
    const lines = [
      'Building configuration...',
      '',
      'Current configuration :',
      '!',
      `hostname ${device.name.replace(/\s+/g, '-')}`,
      '!',
    ];
    device.ports
      .filter((p) => p.media === 'rj45' || p.media === 'sfp')
      .forEach((p) => {
        lines.push(`interface ${toFullCiscoIfName(p.name)}`);
        if (device.kind === 'switch') {
          if (p.mode === 'trunk') {
            lines.push(' switchport mode trunk');
          } else {
            lines.push(` switchport access vlan ${p.vlan ?? 1}`);
            lines.push(' switchport mode access');
          }
          if (p.portSecurity) lines.push(' switchport port-security');
        }
        if (p.ip) lines.push(` ip address ${p.ip} ${p.mask ?? '255.255.255.0'}`);
        if (p.natRole) lines.push(` ip nat ${p.natRole}`);
        if (p.hsrpVip) {
          lines.push(' standby version 2');
          lines.push(` standby 10 ip ${p.hsrpVip}`);
          if (p.hsrpPriority) lines.push(` standby 10 priority ${p.hsrpPriority}`);
          lines.push(' standby 10 preempt');
        }
        if (p.duplex && p.duplex !== 'auto') lines.push(` duplex ${p.duplex}`);
        if (!p.adminUp) lines.push(' shutdown');
        lines.push('!');
      });
    lines.push('end');
    return { output: lines };
  }

  if (lower.startsWith('show standby') || lower.startsWith('sh standby')) {
    const hsrpPorts = device.ports.filter((p) => p.hsrpVip);
    if (!hsrpPorts.length) {
      return { output: ['% Standby is not configured on any interface.'] };
    }
    return {
      output: [
        '                     P indicates configured to preempt.',
        '                     |',
        'Interface   Grp  Pri P State   Active          Standby         Virtual IP',
        ...hsrpPorts.map((p) => {
          const pri = p.hsrpPriority ?? 100;
          const lnk = findPortLink(device.id, p.id, links);
          const isUp = p.adminUp && Boolean(lnk) && isLinkPassable(evaluateLink(lnk!, devices, autoMdix));
          let state = 'Init';
          let active = 'unknown';
          let standby = 'unknown';
          if (isUp) {
            // Same election as the ping engine: peers on this segment sharing the VIP, highest priority (tie → highest IP).
            const group = [
              p,
              ...discoverPeersOnPort(device.id, p.id, devices, links, autoMdix)
                .filter((peer) => peer.device.kind === 'router' && peer.port.hsrpVip === p.hsrpVip)
                .map((peer) => peer.port),
            ].sort(compareHsrpRank);
            const rank = group.indexOf(p);
            state = rank === 0 ? 'Active' : rank === 1 ? 'Standby' : 'Listen';
            active = rank === 0 ? 'local' : (group[0].ip ?? 'unknown');
            standby = rank === 1 ? 'local' : (group[1]?.ip ?? 'unknown');
          }
          return `${toShortCiscoIfName(p.name).padEnd(12)}10   ${String(pri).padEnd(4)}P ${state.padEnd(8)}${active.padEnd(16)}${standby.padEnd(16)}${p.hsrpVip}`;
        }),
      ],
    };
  }

  if (lower.startsWith('show vlan') || lower === 'sh vlan br' || lower === 'sh vlan brief') {
    if (device.kind !== 'switch') {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const vlanMap = new Map<number, string[]>();
    vlanMap.set(1, []);
    device.ports
      .filter((p) => (p.media === 'rj45' || p.media === 'sfp') && (p.mode ?? 'access') === 'access')
      .forEach((p) => {
        const v = p.vlan ?? 1;
        vlanMap.set(v, [...(vlanMap.get(v) ?? []), p.name]);
      });
    const rows = Array.from(vlanMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([v, ps]) => {
        const vName = v === 1 ? 'default' : v === 99 ? 'Management' : `VLAN${String(v).padStart(4, '0')}`;
        return `${String(v).padEnd(5)}${vName.padEnd(33)}active    ${ps.join(', ')}`;
      });
    return {
      output: [
        'VLAN Name                             Status    Ports',
        '---- -------------------------------- --------- -------------------------------',
        ...rows,
        '1002 fddi-default                     act/unsup',
        '1003 token-ring-default               act/unsup',
        '1004 fddinet-default                  act/unsup',
        '1005 trnet-default                    act/unsup',
      ],
    };
  }

  if ((lower.startsWith('show int') || lower.startsWith('sh int')) && lower.includes('trunk')) {
    const trunks = device.ports.filter((p) => p.mode === 'trunk');
    if (!trunks.length) return { output: [] };
    return {
      output: [
        'Port        Mode         Encapsulation  Status        Native vlan',
        ...trunks.map((p) => `${p.name.padEnd(12)}on           802.1q         trunking      1`),
        '',
        'Port        Vlans allowed on trunk',
        ...trunks.map((p) => `${p.name.padEnd(12)}1-4094`),
      ],
    };
  }

  if (lower.startsWith('ping ')) {
    const target = cmd.split(/\s+/)[1] || '';
    const res = simulatePing(device.id, target, devices, links, autoMdix);
    if (res.ok) {
      return {
        output: [
          'Type escape sequence to abort.',
          `Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:`,
          '!!!!!',
          'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms',
        ],
        pingTriggered: res,
      };
    }
    return {
      output: [
        'Type escape sequence to abort.',
        `Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:`,
        '.....',
        'Success rate is 0 percent (0/5)',
        `! Chẩn đoán Lab: ${res.summary}`,
      ],
      pingTriggered: res,
    };
  }

  return null;
}

export function executeDeviceCli(
  rawCmd: string,
  device: SimDevice,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean,
  selectedPortId: string | null,
  session?: CliSessionState
): CliExecResult {
  let cmd = rawCmd.trim().replace(/\s+/g, ' ');
  let lower = cmd.toLowerCase();
  if (!cmd) return { output: [] };

  /* =====================================================================
     1. HOST CLI (PC / Laptop / Server — Authentic Windows CMD Output)
     ===================================================================== */
  if (device.kind === 'pc' || device.kind === 'laptop' || device.kind === 'server') {
    if (lower === 'help' || lower === '?') {
      return {
        output: [
          'For more information on a specific command, try:',
          '  ipconfig            Display IPv4 Address, Subnet Mask, Default Gateway',
          '  ping <ip>           Send 4 ICMP Echo Requests to target IP',
          '  tracert <ip>        Trace Layer-3 hops to target IP',
          '  arp -a              Display local ARP cache (IP to MAC mapping)',
          '  cls / clear         Clear terminal output',
        ],
      };
    }

    if (lower === 'ipconfig' || lower === 'ipconfig /all' || lower === 'ip addr') {
      const p = getHostPrimaryPort(device);
      const ifLabel = p ? toFullCiscoIfName(p.name) : 'Ethernet0';
      return {
        output: [
          '',
          'Windows IP Configuration',
          '',
          `Ethernet adapter ${ifLabel}:`,
          '',
          '   Connection-specific DNS Suffix  . :',
          `   IPv4 Address. . . . . . . . . . . : ${p?.ip || ''}`,
          `   Subnet Mask . . . . . . . . . . . : ${p?.mask || ''}`,
          `   Default Gateway . . . . . . . . . : ${device.gateway || ''}`,
        ],
      };
    }

    if (lower === 'arp -a' || lower === 'arp') {
      const p = getHostPrimaryPort(device);
      if (!p || !isValidIpv4(p.ip)) {
        return { output: ['No ARP Entries Found.'] };
      }
      const peers = discoverPeersOnPort(device.id, p.id, devices, links, autoMdix).filter(
        (peer) => isValidIpv4(peer.port.ip) && (!isValidIpv4(p.mask) || sameSubnet(p.ip!, p.mask!, peer.port.ip!))
      );
      if (!peers.length) {
        return {
          output: [
            '',
            `Interface: ${p.ip} --- 0x4`,
            '  Internet Address      Physical Address      Type',
            '  (Chưa có thiết bị cùng subnet phản hồi ARP — kiểm tra dây mạng & cổng)',
          ],
        };
      }
      return {
        output: [
          '',
          `Interface: ${p.ip} --- 0x4`,
          '  Internet Address      Physical Address      Type',
          ...peers.map(
            (peer) =>
              `  ${peer.port.ip!.padEnd(22)}${deriveWindowsMac(peer.device.id, peer.port.id).padEnd(22)}dynamic`
          ),
        ],
      };
    }

    if (lower.startsWith('ping ')) {
      const target = cmd.split(/\s+/)[1] || '';
      const res = simulatePing(device.id, target, devices, links, autoMdix);
      if (res.ok) {
        return {
          output: [
            '',
            `Pinging ${target} with 32 bytes of data:`,
            `Reply from ${target}: bytes=32 time<1ms TTL=128`,
            `Reply from ${target}: bytes=32 time<1ms TTL=128`,
            `Reply from ${target}: bytes=32 time<1ms TTL=128`,
            `Reply from ${target}: bytes=32 time<1ms TTL=128`,
            '',
            `Ping statistics for ${target}:`,
            '    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),',
            'Approximate round trip times in milli-seconds:',
            '    Minimum = 0ms, Maximum = 1ms, Average = 0ms',
          ],
          pingTriggered: res,
        };
      }
      const p = getHostPrimaryPort(device);
      const failLine =
        res.summary.includes('cáp') || res.summary.includes('chưa có cổng')
          ? `Reply from ${p?.ip || '127.0.0.1'}: Destination host unreachable.`
          : 'Request timed out.';
      return {
        output: [
          '',
          `Pinging ${target} with 32 bytes of data:`,
          failLine,
          failLine,
          failLine,
          failLine,
          '',
          `Ping statistics for ${target}:`,
          '    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss),',
          `! Chẩn đoán Lab: ${res.summary}`,
        ],
        pingTriggered: res,
      };
    }

    if (lower.startsWith('tracert ') || lower.startsWith('traceroute ')) {
      const target = cmd.split(/\s+/)[1] || '';
      const res = simulatePing(device.id, target, devices, links, autoMdix);
      const l3Hops = res.hops
        .slice(1)
        .map((id) => devices.find((d) => d.id === id))
        .filter((d): d is SimDevice => Boolean(d) && d!.kind !== 'switch' && d!.kind !== 'ap');
      const lines = ['', `Tracing route to ${target} over a maximum of 30 hops:`, ''];
      l3Hops.forEach((hopDev, idx) => {
        const hopIp =
          hopDev.ports.find((p) => p.ip && p.ip.trim())?.ip || target;
        lines.push(
          `  ${String(idx + 1).padStart(2)}    <1 ms    <1 ms    <1 ms  ${hopIp} [${hopDev.name}]`
        );
      });
      if (!res.ok) {
        lines.push(
          `  ${String(l3Hops.length + 1).padStart(2)}     *        *        *     Request timed out.`
        );
        lines.push(`! Chẩn đoán Lab: ${res.summary}`);
      } else {
        lines.push('', 'Trace complete.');
      }
      return { output: lines, pingTriggered: res };
    }

    return {
      output: [`'${cmd.split(/\s+/)[0]}' is not recognized as an internal or external command.`],
    };
  }

  /* =====================================================================
     2. CISCO IOS CLI (Router / Switch — Full Mode Hierarchy + Legacy Default)
     ===================================================================== */
  const hasExplicitSession = session !== undefined;
  const activeMode: CliMode = hasExplicitSession
    ? session.mode
    : selectedPortId
      ? 'config-if'
      : 'priv';
  const activePortId: string | null = hasExplicitSession
    ? (session.activePortId ?? selectedPortId ?? null)
    : selectedPortId;

  // 'en' is ambiguous in config modes (enable/end) on real IOS; the handler below keeps it as 'enable'.
  if (lower !== 'en') {
    cmd = expandIosCommand(cmd, device, activeMode);
    lower = cmd.toLowerCase();
  }

  // Context-sensitive help (?) or help
  if (lower === 'help' || lower === '?') {
    const items = getModeCommandCatalog(device, activeMode);
    return {
      output: [
        `Commands available in ${formatIosPrompt(device, { mode: activeMode, activePortId: activePortId ?? undefined })}:`,
        ...items.map((it) => `  ${it.command.padEnd(36)} ${it.description}`),
      ],
    };
  }

  // Handle "do <exec-cmd>" inside config / config-if (and allowed everywhere for convenience)
  if (lower.startsWith('do ')) {
    const innerRaw = cmd.slice(3).trim();
    const innerLower = innerRaw.toLowerCase();
    const showRes = executeIosShowOrExec(
      innerRaw,
      innerLower,
      device,
      devices,
      links,
      autoMdix,
      true
    );
    if (showRes) return showRes;
    if (innerLower === 'wr' || innerLower === 'write' || innerLower === 'write memory' || innerLower === 'copy run start' || innerLower === 'copy running-config startup-config') {
      return { output: ['Building configuration...', '[OK]'] };
    }
    return { output: ["% Invalid input detected at '^' marker."] };
  }

  // Mode transitions: enable / disable / configure terminal / exit / end / ^Z
  if (lower === 'enable' || lower === 'en') {
    if (activeMode === 'user') {
      return {
        output: [],
        nextContextPortId: null,
        nextSession: { mode: 'priv' },
      };
    }
    return {
      output: [],
      nextSession: { mode: activeMode, activePortId: activePortId ?? undefined },
    };
  }

  if (lower === 'disable') {
    if (activeMode === 'priv') {
      return {
        output: [],
        nextContextPortId: null,
        nextSession: { mode: 'user' },
      };
    }
    return {
      output: ["% Invalid input detected at '^' marker. ('disable' chỉ chạy ở Privileged EXEC #)"],
    };
  }

  if (lower === 'conf t' || lower === 'configure terminal' || lower === 'config t') {
    if (hasExplicitSession && activeMode === 'user') {
      return {
        output: [
          "% Invalid input detected at '^' marker.",
          "! Đang ở User EXEC (>) — hãy gõ 'enable' để lên Privileged EXEC (#) trước.",
        ],
      };
    }
    return {
      output: ['Enter configuration commands, one per line.  End with CNTL/Z.'],
      nextContextPortId: null,
      nextSession: { mode: 'config' },
    };
  }

  if (lower === 'end' || lower === '^z' || lower === 'ctrl+z') {
    const wasConfig = activeMode === 'config' || activeMode === 'config-if' || Boolean(activePortId);
    return {
      output: wasConfig ? ['%SYS-5-CONFIG_I: Configured from console by console'] : [],
      nextContextPortId: null,
      nextSession: { mode: 'priv' },
    };
  }

  if (lower === 'exit') {
    if (!hasExplicitSession) {
      return {
        output: activePortId ? ['%SYS-5-CONFIG_I: Configured from console by console'] : [],
        nextContextPortId: null,
        nextSession: { mode: 'priv' },
      };
    }
    if (activeMode === 'config-if') {
      return {
        output: [],
        nextContextPortId: null,
        nextSession: { mode: 'config' },
      };
    }
    if (activeMode === 'config') {
      return {
        output: ['%SYS-5-CONFIG_I: Configured from console by console'],
        nextContextPortId: null,
        nextSession: { mode: 'priv' },
      };
    }
    if (activeMode === 'priv') {
      return {
        output: [],
        nextContextPortId: null,
        nextSession: { mode: 'user' },
      };
    }
    return {
      output: ['! Đang ở User EXEC (>) — gõ "enable" để vào Privileged EXEC (#).'],
      nextContextPortId: null,
      nextSession: { mode: 'user' },
    };
  }

  // Save configuration (Privileged EXEC)
  if (
    lower === 'wr' ||
    lower === 'write' ||
    lower === 'write memory' ||
    lower === 'copy run start' ||
    lower === 'copy running-config startup-config'
  ) {
    if (hasExplicitSession && activeMode !== 'priv') {
      return {
        output: [
          "% Invalid input detected at '^' marker.",
          "! Chạy lệnh lưu cấu hình ở Privileged EXEC (#) hoặc dùng 'do write memory'.",
        ],
      };
    }
    return { output: ['Building configuration...', '[OK]'] };
  }

  // Show & Exec commands
  if (lower.startsWith('show ') || lower.startsWith('sh ') || lower.startsWith('ping ')) {
    if (hasExplicitSession && (activeMode === 'config' || activeMode === 'config-if')) {
      return {
        output: [
          "% Invalid input detected at '^' marker.",
          `! Trong chế độ ${activeMode === 'config' ? '(config)#' : '(config-if)#'}, thêm "do " ở đầu: do ${cmd}`,
        ],
      };
    }
    const execRes = executeIosShowOrExec(
      cmd,
      lower,
      device,
      devices,
      links,
      autoMdix,
      !hasExplicitSession || activeMode === 'priv'
    );
    if (execRes) return execRes;
  }

  // Hostname change in Global Config
  const hostMatch = cmd.match(/^hostname\s+(\S+)$/i);
  if (hostMatch) {
    if (hasExplicitSession && activeMode !== 'config') {
      return {
        output: [
          "% Invalid input detected at '^' marker.",
          "! Đổi hostname cần ở Global Config (config)# — gõ 'enable' → 'conf t'.",
        ],
      };
    }
    const nextName = hostMatch[1];
    const nextDevices = devices.map((d) => (d.id === device.id ? { ...d, name: nextName } : d));
    return { output: [], nextDevices };
  }

  // Select interface: allowed in config & config-if, and also in legacy/priv default calls
  const intMatch = lower.match(/^(?:int|interface)\s+(.+)$/);
  if (intMatch) {
    if (hasExplicitSession && activeMode === 'user') {
      return {
        output: [
          "% Invalid input detected at '^' marker.",
          "! Đang ở User EXEC (>) — hãy gõ 'enable' → 'conf t' trước khi chọn interface.",
        ],
      };
    }
    if (hasExplicitSession && activeMode === 'priv') {
      return {
        output: [
          "% Invalid input detected at '^' marker.",
          "! Đang ở Privileged EXEC (#) — hãy gõ 'conf t' để vào (config)# trước khi chọn interface.",
        ],
      };
    }
    const rawIf = intMatch[1].replace(/\s+/g, '');
    const ifParts = rawIf.match(/^([a-z]+)(\d.*)$/);
    const query = !ifParts
      ? rawIf
      : 'gigabitethernet'.startsWith(ifParts[1])
        ? `gi${ifParts[2]}`
        : 'fastethernet'.startsWith(ifParts[1])
          ? `fa${ifParts[2]}`
          : rawIf;
    const found = device.ports.find(
      (p) =>
        p.id.toLowerCase() === query ||
        p.name.toLowerCase().replace(/\s*\([^)]+\)/g, '') === query
    );
    if (!found) {
      return {
        output: [
          "% Invalid input detected at '^' marker.",
          `! Các cổng trên thiết bị: ${device.ports.map((p) => p.id).join(', ')}`,
        ],
      };
    }
    return {
      output: [],
      nextContextPortId: found.id,
      nextSession: { mode: 'config-if', activePortId: found.id },
    };
  }

  // Interface sub-commands require activePortId (and config-if when explicit session is active)
  const requireInterfaceMode = (): CliExecResult | null => {
    if (hasExplicitSession && activeMode !== 'config-if') {
      const hint =
        activeMode === 'user'
          ? "gõ 'enable' → 'conf t' → 'interface <port>'"
          : activeMode === 'priv'
            ? "gõ 'conf t' → 'interface <port>'"
            : "chọn cổng trước: 'interface <port>'";
      return {
        output: [`% Invalid input detected at '^' marker. (Cần vào (config-if)#: ${hint})`],
      };
    }
    if (!activePortId) {
      return { output: ["% Invalid input detected at '^' marker. (Vào cổng trước: int gi0/0)"] };
    }
    return null;
  };

  if (lower === 'no shutdown' || lower === 'no shut') {
    const guard = requireInterfaceMode();
    if (guard) return guard;
    const portId = activePortId!;
    const targetPort = device.ports.find((p) => p.id === portId);
    const fullIf = toFullCiscoIfName(targetPort?.name ?? portId);
    const nextDevs = mapPort(devices, device.id, portId, { adminUp: true });
    const lnk = findPortLink(device.id, portId, links);
    const ev = lnk ? evaluateLink(lnk, nextDevs, autoMdix) : null;
    const isPhysUp = ev?.status === 'up' || ev?.status === 'duplex-warn';
    return {
      output: isPhysUp
        ? [
            `%LINK-3-UPDOWN: Interface ${fullIf}, changed state to up`,
            `%LINEPROTO-5-UPDOWN: Line protocol on Interface ${fullIf}, changed state to up`,
          ]
        : [`%LINK-3-UPDOWN: Interface ${fullIf}, changed state to down`],
      nextDevices: nextDevs,
    };
  }

  if (lower === 'shutdown' || lower === 'shut') {
    const guard = requireInterfaceMode();
    if (guard) return guard;
    const portId = activePortId!;
    const targetPort = device.ports.find((p) => p.id === portId);
    const fullIf = toFullCiscoIfName(targetPort?.name ?? portId);
    return {
      output: [
        `%LINK-5-CHANGED: Interface ${fullIf}, changed state to administratively down`,
        `%LINEPROTO-5-UPDOWN: Line protocol on Interface ${fullIf}, changed state to down`,
      ],
      nextDevices: mapPort(devices, device.id, portId, { adminUp: false }),
    };
  }

  const duplexMatch = lower.match(/^duplex\s+(auto|full|half)$/);
  if (duplexMatch) {
    const guard = requireInterfaceMode();
    if (guard) return guard;
    const val = duplexMatch[1] as 'auto' | 'full' | 'half';
    return {
      output: [],
      nextDevices: mapPort(devices, device.id, activePortId!, { duplex: val }),
    };
  }

  const ipMatch = lower.match(/^ip\s+add(?:ress)?\s+(\S+)\s+(\S+)$/);
  if (ipMatch || lower === 'no ip address') {
    if (device.kind !== 'router') {
      return {
        output: [
          "% Invalid input detected at '^' marker.",
          "! Cổng Switch Layer 2 không có lệnh 'ip address' — chỉ cổng Router (Layer 3) mới gán được IP.",
        ],
      };
    }
    const guard = requireInterfaceMode();
    if (guard) return guard;
    if (!ipMatch) {
      return { output: [], nextDevices: mapPort(devices, device.id, activePortId!, { ip: '' }) };
    }
    const [, ip, mask] = ipMatch;
    if (!isValidIpv4(ip) || !isValidIpv4(mask)) {
      return { output: [`% Bad IP address or subnet mask: ${ip} ${mask}`] };
    }
    const maskInt = ipToInt(mask);
    if (maskInt === 0 || !isContiguousMask(mask)) {
      return { output: [`% Bad mask 0x${maskInt.toString(16).toUpperCase()} for address ${ip}`] };
    }
    const prefix = maskToPrefix(mask);
    const hostBits = (ipToInt(ip) & ~maskInt) >>> 0;
    if (prefix < 31 && (hostBits === 0 || hostBits === (~maskInt >>> 0))) {
      return { output: [`% Bad mask /${prefix} for address ${ip}`] };
    }
    return {
      output: [],
      nextDevices: mapPort(devices, device.id, activePortId!, { ip, mask }),
    };
  }

  if (lower === 'switchport mode trunk' || lower === 'sw mode trunk') {
    if (device.kind !== 'switch') {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const guard = requireInterfaceMode();
    if (guard) return guard;
    const portId = activePortId!;
    const targetPort = device.ports.find((p) => p.id === portId);
    const fullIf = toFullCiscoIfName(targetPort?.name ?? portId);
    return {
      output: [`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${fullIf}, changed state to up`],
      nextDevices: mapPort(devices, device.id, portId, { mode: 'trunk' }),
    };
  }

  const vlanMatch = lower.match(/^(?:switchport|sw)\s+access\s+vlan\s+(\d+)$/);
  if (vlanMatch) {
    if (device.kind !== 'switch') {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const guard = requireInterfaceMode();
    if (guard) return guard;
    const vlan = Number(vlanMatch[1]);
    if (vlan < 1 || vlan > 4094) {
      return { output: ["% Invalid input detected at '^' marker.", '! VLAN ID hợp lệ: 1–4094.'] };
    }
    return {
      output: vlan !== 1 ? [`% Access VLAN does not exist. Creating vlan ${vlan}`] : [],
      nextDevices: mapPort(devices, device.id, activePortId!, { vlan }),
    };
  }

  if (lower === 'switchport port-security') {
    if (device.kind !== 'switch') {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const guard = requireInterfaceMode();
    if (guard) return guard;
    return {
      output: [],
      nextDevices: mapPort(devices, device.id, activePortId!, { portSecurity: true }),
    };
  }

  if (lower === 'no switchport port-security') {
    if (device.kind !== 'switch') {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const guard = requireInterfaceMode();
    if (guard) return guard;
    return {
      output: [],
      nextDevices: mapPort(devices, device.id, activePortId!, { portSecurity: false }),
    };
  }

  if (lower === 'switchport mode access' || lower === 'sw mode access') {
    if (device.kind !== 'switch') {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const guard = requireInterfaceMode();
    if (guard) return guard;
    return {
      output: [],
      nextDevices: mapPort(devices, device.id, activePortId!, { mode: 'access' }),
    };
  }

  return { output: ["% Invalid input detected at '^' marker."] };
}
