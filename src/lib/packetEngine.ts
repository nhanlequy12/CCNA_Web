export type DeviceKind = 'pc' | 'laptop' | 'server' | 'switch' | 'router' | 'ap';
export type PortMedia = 'rj45' | 'sfp' | 'console' | 'rs232';
export type CableType = 'straight' | 'crossover' | 'fiber' | 'console';

export interface SimPort {
  id: string;
  name: string;
  media: PortMedia;
  adminUp: boolean;
  ip?: string;
  mask?: string;
  mode?: 'access' | 'trunk';
  vlan?: number;
  duplex?: 'auto' | 'full' | 'half';
  hsrpVip?: string;
  hsrpPriority?: number;
  natRole?: 'inside' | 'outside';
  aclDenySubnet?: string;
  portSecurity?: boolean;
  lagGroup?: number;
}

export interface SimDevice {
  id: string;
  name: string;
  kind: DeviceKind;
  x: number;
  y: number;
  gateway?: string;
  roleTag?: string;
  ports: SimPort[];
}

export interface SimLink {
  id: string;
  cable: CableType;
  fromDeviceId: string;
  fromPortId: string;
  toDeviceId: string;
  toPortId: string;
}

export interface LinkEvaluation {
  status: 'up' | 'duplex-warn' | 'admin-down' | 'cable-error' | 'console-ok';
  reasonVi: string;
}

export interface TraceStep {
  step: number;
  device: string;
  message: string;
  status: 'ok' | 'warn' | 'err';
}

export interface PingResult {
  ok: boolean;
  hops: string[];
  linkIds: string[];
  trace: TraceStep[];
  summary: string;
}

export const CABLE_META: Record<
  CableType,
  { label: string; shortLabel: string; color: string; dashed?: boolean; desc: string }
> = {
  straight: {
    label: 'Copper Straight-Through',
    shortLabel: 'Cáp thẳng',
    color: '#64748b',
    desc: 'Nối 2 thiết bị khác nhóm (PC/Laptop/Router/Server/AP ↔ Switch).',
  },
  crossover: {
    label: 'Copper Crossover',
    shortLabel: 'Cáp chéo',
    color: '#f97316',
    dashed: true,
    desc: 'Nối 2 thiết bị cùng nhóm (Switch ↔ Switch, Router ↔ Router, Router ↔ PC/Server).',
  },
  fiber: {
    label: 'Fiber Optic (SFP)',
    shortLabel: 'Cáp quang',
    color: '#06b6d4',
    desc: 'Nối cổng quang SFP tốc độ cao giữa Switch ↔ Switch hoặc Switch ↔ Router.',
  },
  console: {
    label: 'Console (Rollover)',
    shortLabel: 'Cáp Console',
    color: '#38bdf8',
    desc: 'Nối cổng RS-232 (PC/Laptop) vào cổng Console (Router/Switch) để cấu hình CLI.',
  },
};

export function createDefaultPorts(kind: DeviceKind): SimPort[] {
  switch (kind) {
    case 'pc':
    case 'laptop':
      return [
        { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '', mask: '255.255.255.0', duplex: 'auto' },
        { id: 'rs232', name: 'RS-232', media: 'rs232', adminUp: true },
      ];
    case 'server':
      return [
        { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '', mask: '255.255.255.0', duplex: 'auto' },
        { id: 'gi0', name: 'Gi0 (SFP)', media: 'sfp', adminUp: true, duplex: 'auto' },
      ];
    case 'ap':
      return [{ id: 'fa0', name: 'Port0 (PoE)', media: 'rj45', adminUp: true, duplex: 'auto' }];
    case 'switch':
      return [
        { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        { id: 'fa0/3', name: 'Fa0/3', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        { id: 'fa0/23', name: 'Fa0/23', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        { id: 'gi0/1', name: 'Gi0/1 (SFP)', media: 'sfp', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
        { id: 'con0', name: 'Console', media: 'console', adminUp: true },
      ];
    case 'router':
      return [
        { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: false, ip: '', mask: '255.255.255.0', duplex: 'auto' },
        { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: false, ip: '', mask: '255.255.255.0', duplex: 'auto' },
        { id: 'gi0/2', name: 'Gi0/2 (SFP)', media: 'sfp', adminUp: false, ip: '', mask: '255.255.255.0', duplex: 'auto' },
        { id: 'con0', name: 'Console', media: 'console', adminUp: true },
      ];
  }
}

export function isValidIpv4(ip?: string): boolean {
  if (!ip) return false;
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

export function ipToInt(ip: string): number {
  const parts = ip.trim().split('.').map(Number);
  return (((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
}

export function sameSubnet(ipA: string, maskA: string, ipB: string): boolean {
  if (!isValidIpv4(ipA) || !isValidIpv4(maskA) || !isValidIpv4(ipB)) return false;
  const m = ipToInt(maskA);
  return (ipToInt(ipA) & m) === (ipToInt(ipB) & m);
}

export function maskToPrefix(mask?: string): number {
  if (!isValidIpv4(mask)) return 24;
  const m = ipToInt(mask!);
  let bits = 0;
  for (let i = 31; i >= 0; i--) {
    if ((m >>> i) & 1) bits++;
    else break;
  }
  return bits;
}

function isMdixDevice(kind: DeviceKind): boolean {
  return kind === 'switch';
}

export function evaluateLink(
  link: SimLink,
  devices: SimDevice[],
  autoMdix: boolean
): LinkEvaluation {
  const devA = devices.find((d) => d.id === link.fromDeviceId);
  const devB = devices.find((d) => d.id === link.toDeviceId);
  if (!devA || !devB) {
    return { status: 'cable-error', reasonVi: 'Thiếu thiết bị đầu cuối.' };
  }
  const portA = devA.ports.find((p) => p.id === link.fromPortId);
  const portB = devB.ports.find((p) => p.id === link.toPortId);
  if (!portA || !portB) {
    return { status: 'cable-error', reasonVi: 'Không tìm thấy cổng vật lý.' };
  }

  // Console Rollover checks
  if (link.cable === 'console') {
    const validPair =
      (portA.media === 'rs232' && portB.media === 'console') ||
      (portA.media === 'console' && portB.media === 'rs232');
    if (!validPair) {
      return {
        status: 'cable-error',
        reasonVi:
          'Sai cổng cáp Console! Cáp Console màu xanh chỉ nối từ cổng RS-232 (PC/Laptop) vào cổng Console (Router/Switch).',
      };
    }
    return {
      status: 'console-ok',
      reasonVi: 'Kết nối Console (9600 8-N-1) sẵn sàng — có thể truy cập CLI quản trị thiết bị.',
    };
  }

  if (
    portA.media === 'console' ||
    portB.media === 'console' ||
    portA.media === 'rs232' ||
    portB.media === 'rs232'
  ) {
    return {
      status: 'cable-error',
      reasonVi:
        'Không thể cắm cáp Ethernet/Quang vào cổng Console hoặc RS-232! Hãy đổi sang cáp Console.',
    };
  }

  if (link.cable === 'fiber') {
    if (portA.media !== 'sfp' || portB.media !== 'sfp') {
      return {
        status: 'cable-error',
        reasonVi:
          'Cáp quang Fiber bắt buộc cắm vào cả 2 cổng quang SFP (ví dụ Gi0/1 SFP). Cổng đồng RJ-45 không nhận tín hiệu quang.',
      };
    }
    if (!portA.adminUp || !portB.adminUp) {
      const downName = !portA.adminUp
        ? `${devA.name} (${portA.name})`
        : `${devB.name} (${portB.name})`;
      return {
        status: 'admin-down',
        reasonVi: `Cổng ${downName} đang bị tắt (administratively down). Hãy bật "no shutdown".`,
      };
    }
    return {
      status: 'up',
      reasonVi: 'Liên kết quang SFP hoạt động tốt (up/up · 1000Mbps Full-Duplex).',
    };
  }

  if (portA.media !== 'rj45' || portB.media !== 'rj45') {
    return {
      status: 'cable-error',
      reasonVi:
        'Cáp đồng Ethernet (RJ-45) không cắm vừa cổng quang SFP. Hãy đổi sang Cáp quang hoặc chọn cổng đồng Fa/Gi.',
    };
  }

  const sameGroup = isMdixDevice(devA.kind) === isMdixDevice(devB.kind);
  const expectedCable: CableType = sameGroup ? 'crossover' : 'straight';

  if (!autoMdix && link.cable !== expectedCable) {
    if (expectedCable === 'crossover') {
      return {
        status: 'cable-error',
        reasonVi: `Sai chuẩn cáp! ${devA.name} và ${devB.name} cùng nhóm chân truyền/nhận nên cần Cáp chéo (Crossover) khi tắt Auto-MDIX.`,
      };
    }
    return {
      status: 'cable-error',
      reasonVi: `Sai chuẩn cáp! ${devA.name} và ${devB.name} khác nhóm (Host/Router/AP ↔ Switch) nên chuẩn IEEE 802.3 cần Cáp thẳng (Straight-Through).`,
    };
  }

  if (!portA.adminUp || !portB.adminUp) {
    const downSide = !portA.adminUp
      ? `${devA.name} (${portA.name})`
      : `${devB.name} (${portB.name})`;
    return {
      status: 'admin-down',
      reasonVi: `Đúng chuẩn cáp, nhưng cổng ${downSide} đang tắt (administratively down). Hãy bấm vào thiết bị và bật "no shutdown".`,
    };
  }

  // Duplex Mismatch check (Objective 1.1!)
  const dA = portA.duplex ?? 'auto';
  const dB = portB.duplex ?? 'auto';
  const isDuplexMismatch =
    (dA === 'full' && (dB === 'half' || dB === 'auto')) ||
    (dB === 'full' && (dA === 'half' || dA === 'auto')) ||
    (dA === 'half' && dB === 'full');

  if (isDuplexMismatch) {
    return {
      status: 'duplex-warn',
      reasonVi: `Cảnh báo Duplex Mismatch (Mục tiêu 1.1)! ${devA.name} (${portA.name}) đang "${dA}" còn ${devB.name} (${portB.name}) đang "${dB}" → gây tăng Late Collisions & CRC errors! Hãy đặt cả 2 về "auto" hoặc cùng "full".`,
    };
  }

  return {
    status: 'up',
    reasonVi: `Liên kết Ethernet hoạt động ổn định (up/up · Full-Duplex)${
      autoMdix && link.cable !== expectedCable ? ' — tự đảo dây nhờ Auto-MDIX' : ''
    }.`,
  };
}

export function isLinkPassable(ev: LinkEvaluation): boolean {
  return ev.status === 'up' || ev.status === 'duplex-warn';
}

export function getHostPrimaryPort(dev: SimDevice): SimPort | undefined {
  return (
    dev.ports.find((p) => (p.media === 'rj45' || p.media === 'sfp') && isValidIpv4(p.ip)) ??
    dev.ports.find((p) => p.media === 'rj45')
  );
}

interface L2Path {
  deviceIds: string[];
  linkIds: string[];
  vlanUsed: number | null;
  entryPortOnTarget: string;
}

function findL2Paths(
  startDeviceId: string,
  startPortId: string,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean
): {
  reached: Map<string, L2Path>;
  dropReason?: string;
} {
  const reached = new Map<string, L2Path>();
  let dropReason: string | undefined;

  const firstLink = links.find(
    (l) =>
      (l.fromDeviceId === startDeviceId && l.fromPortId === startPortId) ||
      (l.toDeviceId === startDeviceId && l.toPortId === startPortId)
  );
  if (!firstLink) return { reached };
  const firstEval = evaluateLink(firstLink, devices, autoMdix);
  if (!isLinkPassable(firstEval)) return { reached };

  const firstPeerId =
    firstLink.fromDeviceId === startDeviceId ? firstLink.toDeviceId : firstLink.fromDeviceId;
  const firstPeerPortId =
    firstLink.fromDeviceId === startDeviceId ? firstLink.toPortId : firstLink.fromPortId;

  const firstPeer = devices.find((d) => d.id === firstPeerId);
  if (!firstPeer) return { reached };

  // Check Port Security violation on first switch port if rogue device connected
  const startDev = devices.find((d) => d.id === startDeviceId);
  if (firstPeer.kind === 'switch') {
    const swPort = firstPeer.ports.find((p) => p.id === firstPeerPortId);
    if (swPort?.portSecurity && startDev?.roleTag === 'rogue') {
      return {
        reached,
        dropReason: `Port Security (Mục tiêu 4.7) trên ${firstPeer.name} (${swPort.name}) đã khóa chặn thiết bị lạ ${startDev.name} (err-disabled / Violation)!`,
      };
    }
  }

  interface QueueItem {
    devId: string;
    inPortId: string;
    vlan: number | null;
    pathDevs: string[];
    pathLinks: string[];
  }

  const queue: QueueItem[] = [];
  const visited = new Set<string>();

  let initialVlan: number | null = null;
  if (firstPeer.kind === 'switch') {
    const p = firstPeer.ports.find((x) => x.id === firstPeerPortId);
    initialVlan = p?.mode === 'trunk' ? 1 : (p?.vlan ?? 1);
  }

  queue.push({
    devId: firstPeerId,
    inPortId: firstPeerPortId,
    vlan: initialVlan,
    pathDevs: [startDeviceId, firstPeerId],
    pathLinks: [firstLink.id],
  });

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const visitKey = `${cur.devId}:${cur.vlan ?? 'none'}`;
    if (visited.has(visitKey)) continue;
    visited.add(visitKey);

    const dev = devices.find((d) => d.id === cur.devId);
    if (!dev) continue;

    if (dev.kind !== 'switch' && dev.kind !== 'ap') {
      if (!reached.has(`${dev.id}:${cur.inPortId}`)) {
        reached.set(`${dev.id}:${cur.inPortId}`, {
          deviceIds: cur.pathDevs,
          linkIds: cur.pathLinks,
          vlanUsed: cur.vlan,
          entryPortOnTarget: cur.inPortId,
        });
      }
      continue;
    }

    const attachedLinks = links.filter(
      (l) => l.fromDeviceId === dev.id || l.toDeviceId === dev.id
    );
    for (const lnk of attachedLinks) {
      if (cur.pathLinks.includes(lnk.id)) continue;
      const ev = evaluateLink(lnk, devices, autoMdix);
      if (!isLinkPassable(ev)) continue;

      const outPortId = lnk.fromDeviceId === dev.id ? lnk.fromPortId : lnk.toPortId;
      const nextDevId = lnk.fromDeviceId === dev.id ? lnk.toDeviceId : lnk.fromDeviceId;
      const nextInPortId = lnk.fromDeviceId === dev.id ? lnk.toPortId : lnk.fromPortId;

      const outPort = dev.ports.find((p) => p.id === outPortId);
      const nextDev = devices.find((d) => d.id === nextDevId);
      if (!outPort || !nextDev) continue;

      let nextVlan = cur.vlan;
      if (dev.kind === 'switch') {
        const frameVlan = cur.vlan ?? 1;
        if (outPort.mode === 'access') {
          if ((outPort.vlan ?? 1) !== frameVlan) {
            if (nextDev.kind !== 'switch') {
              dropReason = `Switch ${dev.name} cô lập VLAN! Cổng vào là VLAN ${frameVlan}, còn cổng ${outPort.name} nối ${nextDev.name} thuộc VLAN ${outPort.vlan ?? 1}.`;
            }
            continue;
          }
          if (nextDev.kind === 'switch') {
            const peerPort = nextDev.ports.find((p) => p.id === nextInPortId);
            if (peerPort?.mode === 'trunk') {
              dropReason = `Lệch Trunk giữa ${dev.name} (${outPort.name}: Access) và ${nextDev.name} (${peerPort.name}: Trunk)!`;
              continue;
            }
            nextVlan = peerPort?.vlan ?? 1;
          }
        } else if (outPort.mode === 'trunk') {
          if (nextDev.kind === 'switch') {
            const peerPort = nextDev.ports.find((p) => p.id === nextInPortId);
            if (peerPort?.mode !== 'trunk') {
              dropReason = `Thiếu Trunk 802.1Q! ${dev.name} (${outPort.name}) là Trunk nhưng ${nextDev.name} (${peerPort?.name}) vẫn là Access.`;
              continue;
            }
          }
          nextVlan = frameVlan;
        }
      }

      queue.push({
        devId: nextDevId,
        inPortId: nextInPortId,
        vlan: nextVlan,
        pathDevs: [...cur.pathDevs, nextDevId],
        pathLinks: [...cur.pathLinks, lnk.id],
      });
    }
  }

  return { reached, dropReason };
}

function checkAclBlock(router: SimDevice, srcIp: string): string | null {
  for (const p of router.ports) {
    if (p.aclDenySubnet && srcIp.startsWith(p.aclDenySubnet)) {
      return `Extended ACL trên ${router.name} (${p.name}) khớp luật "deny ip ${p.aclDenySubnet}0 0.0.0.255" → chặn gói tin từ ${srcIp}!`;
    }
  }
  return null;
}

/**
 * Multi-router BFS from an entry router to find a route to targetIp.
 */
function routeAcrossRouters(
  entryRouterId: string,
  entryPortId: string,
  srcIp: string,
  targetIp: string,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean
): {
  ok: boolean;
  hopDevs: string[];
  hopLinks: string[];
  egressRouter?: SimDevice;
  egressPort?: SimPort;
  dstDev?: SimDevice;
  dstPort?: SimPort;
  natTranslated?: string;
  failReason?: string;
} {
  interface RState {
    routerId: string;
    inPortId: string;
    pathDevs: string[];
    pathLinks: string[];
    natIp?: string;
  }

  const visited = new Set<string>();
  const queue: RState[] = [
    { routerId: entryRouterId, inPortId: entryPortId, pathDevs: [entryRouterId], pathLinks: [] },
  ];

  let lastReason = `Không tìm thấy tuyến đường (route) tới ${targetIp} từ bảng định tuyến.`;

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (visited.has(cur.routerId)) continue;
    visited.add(cur.routerId);

    const router = devices.find((d) => d.id === cur.routerId);
    if (!router) continue;

    // Check ACL on this router
    const aclMsg = checkAclBlock(router, srcIp);
    if (aclMsg) {
      return {
        ok: false,
        hopDevs: cur.pathDevs,
        hopLinks: cur.pathLinks,
        failReason: aclMsg,
      };
    }

    // 1) Check if any port on this router directly owns targetIp's subnet
    for (const p of router.ports) {
      if (p.id === cur.inPortId || !isValidIpv4(p.ip) || !isValidIpv4(p.mask)) continue;
      if (sameSubnet(p.ip!, p.mask!, targetIp)) {
        if (!p.adminUp) {
          lastReason = `Cổng ra ${p.name} (${p.ip}) trên ${router.name} đang bị administratively down (hãy bật "no shutdown").`;
          continue;
        }
        const l2 = findL2Paths(router.id, p.id, devices, links, autoMdix);
        for (const [key, path] of l2.reached.entries()) {
          const [dId, pId] = key.split(':');
          const d = devices.find((x) => x.id === dId);
          const dp = d?.ports.find((x) => x.id === pId);
          if (d && dp && dp.ip?.trim() === targetIp.trim()) {
            const natIp = p.natRole === 'outside' ? p.ip : cur.natIp;
            return {
              ok: true,
              hopDevs: [...cur.pathDevs, ...path.deviceIds.slice(1)],
              hopLinks: [...cur.pathLinks, ...path.linkIds],
              egressRouter: router,
              egressPort: p,
              dstDev: d,
              dstPort: dp,
              natTranslated: natIp,
            };
          }
        }
        if (l2.dropReason) lastReason = l2.dropReason;
        else {
          lastReason = `${router.name} đẩy gói qua ${p.name} (${p.ip}) nhưng không thấy đích ${targetIp} (kiểm tra dây nối, đèn xanh & IP đích).`;
        }
      }
    }

    // 2) Otherwise forward to neighbor routers over UP transit links
    for (const p of router.ports) {
      if (p.id === cur.inPortId || !p.adminUp || !isValidIpv4(p.ip) || !isValidIpv4(p.mask)) continue;
      const l2 = findL2Paths(router.id, p.id, devices, links, autoMdix);
      for (const [key, path] of l2.reached.entries()) {
        const [dId, pId] = key.split(':');
        const nextR = devices.find((x) => x.id === dId);
        const nextRp = nextR?.ports.find((x) => x.id === pId);
        if (
          nextR &&
          nextR.kind === 'router' &&
          nextRp &&
          nextRp.adminUp &&
          isValidIpv4(nextRp.ip) &&
          sameSubnet(p.ip!, p.mask!, nextRp.ip!) &&
          !visited.has(nextR.id)
        ) {
          const natIp = p.natRole === 'outside' ? p.ip : cur.natIp;
          queue.push({
            routerId: nextR.id,
            inPortId: nextRp.id,
            pathDevs: [...cur.pathDevs, ...path.deviceIds.slice(1)],
            pathLinks: [...cur.pathLinks, ...path.linkIds],
            natIp,
          });
        }
      }
    }
  }

  return { ok: false, hopDevs: [entryRouterId], hopLinks: [], failReason: lastReason };
}

export function simulatePing(
  sourceDeviceId: string,
  targetIp: string,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean
): PingResult {
  const trace: TraceStep[] = [];
  const srcDev = devices.find((d) => d.id === sourceDeviceId);

  if (!srcDev) {
    return {
      ok: false,
      hops: [],
      linkIds: [],
      trace: [{ step: 1, device: 'Hệ thống', message: 'Chưa chọn thiết bị nguồn.', status: 'err' }],
      summary: 'Chưa chọn thiết bị nguồn.',
    };
  }

  if (!isValidIpv4(targetIp)) {
    return {
      ok: false,
      hops: [srcDev.id],
      linkIds: [],
      trace: [
        {
          step: 1,
          device: srcDev.name,
          message: `Địa chỉ đích "${targetIp}" không đúng định dạng IPv4.`,
          status: 'err',
        },
      ],
      summary: 'Địa chỉ IP đích không hợp lệ.',
    };
  }

  const srcPort = getHostPrimaryPort(srcDev);
  if (!srcPort || !isValidIpv4(srcPort.ip) || !isValidIpv4(srcPort.mask)) {
    return {
      ok: false,
      hops: [srcDev.id],
      linkIds: [],
      trace: [
        {
          step: 1,
          device: srcDev.name,
          message: `${srcDev.name} chưa được đặt IPv4 / Subnet Mask hợp lệ.`,
          status: 'err',
        },
      ],
      summary: `${srcDev.name} chưa có IPv4.`,
    };
  }

  const srcLink = links.find(
    (l) =>
      (l.fromDeviceId === srcDev.id && l.fromPortId === srcPort.id) ||
      (l.toDeviceId === srcDev.id && l.toPortId === srcPort.id)
  );
  if (!srcLink) {
    trace.push({
      step: 1,
      device: srcDev.name,
      message: `Cổng ${srcPort.name} của ${srcDev.name} chưa cắm dây mạng!`,
      status: 'err',
    });
    return { ok: false, hops: [srcDev.id], linkIds: [], trace, summary: `${srcDev.name} chưa cắm cáp.` };
  }

  const srcEval = evaluateLink(srcLink, devices, autoMdix);
  if (!isLinkPassable(srcEval)) {
    trace.push({
      step: 1,
      device: srcDev.name,
      message: `Đứt liên kết lớp 1: ${srcEval.reasonVi}`,
      status: 'err',
    });
    return { ok: false, hops: [srcDev.id], linkIds: [srcLink.id], trace, summary: 'Lỗi liên kết vật lý (đèn đỏ).' };
  }

  const srcIp = srcPort.ip!;
  const srcMask = srcPort.mask!;
  const prefix = maskToPrefix(srcMask);
  const isLocal = sameSubnet(srcIp, srcMask, targetIp);
  const l2FromSrc = findL2Paths(srcDev.id, srcPort.id, devices, links, autoMdix);

  const findIpOrVipInL2 = (reached: Map<string, L2Path>, ip: string) => {
    // Prefer higher HSRP priority if multiple routers own hsrpVip
    const candidates: { dev: SimDevice; port: SimPort; path: L2Path; priority: number }[] = [];
    for (const [key, path] of reached.entries()) {
      const [dId, pId] = key.split(':');
      const dev = devices.find((d) => d.id === dId);
      const port = dev?.ports.find((p) => p.id === pId);
      if (!dev || !port) continue;
      if (port.ip?.trim() === ip.trim()) {
        candidates.push({ dev, port, path, priority: 1000 });
      } else if (port.hsrpVip?.trim() === ip.trim()) {
        candidates.push({ dev, port, path, priority: port.hsrpPriority ?? 100 });
      }
    }
    candidates.sort((a, b) => b.priority - a.priority);
    return candidates[0] ?? null;
  };

  if (isLocal) {
    trace.push({
      step: 1,
      device: srcDev.name,
      message: `${srcIp}/${prefix} và ${targetIp} CÙNG subnet → gửi ARP tìm MAC đích trong LAN.`,
      status: 'ok',
    });

    const hit = findIpOrVipInL2(l2FromSrc.reached, targetIp);
    if (!hit) {
      trace.push({
        step: 2,
        device: 'Layer 2',
        message:
          l2FromSrc.dropReason ??
          `Request timed out! Không tìm thấy ${targetIp} trong cùng mạng LAN / VLAN.`,
        status: 'err',
      });
      return {
        ok: false,
        hops: [srcDev.id],
        linkIds: [srcLink.id],
        trace,
        summary: l2FromSrc.dropReason ?? `Request timed out tới ${targetIp}.`,
      };
    }

    trace.push({
      step: 2,
      device: hit.dev.name,
      message: `Nhận ICMP Echo Request tại ${hit.port.name} (${targetIp})${
        hit.path.vlanUsed ? ` trên VLAN ${hit.path.vlanUsed}` : ''
      } → trả ICMP Echo Reply thành công!`,
      status: 'ok',
    });

    return {
      ok: true,
      hops: hit.path.deviceIds,
      linkIds: hit.path.linkIds,
      trace,
      summary: `Reply from ${targetIp}: bytes=32 time<1ms TTL=128 (4/4 thành công)`,
    };
  }

  // Different subnet -> Default Gateway -> Multi-Router L3
  trace.push({
    step: 1,
    device: srcDev.name,
    message: `${targetIp} KHÁC subnet với ${srcIp}/${prefix} → chuyển tới Default Gateway (${
      srcDev.gateway || 'chưa đặt!'
    }).`,
    status: srcDev.gateway ? 'ok' : 'err',
  });

  if (!isValidIpv4(srcDev.gateway) || !sameSubnet(srcIp, srcMask, srcDev.gateway!)) {
    trace.push({
      step: 2,
      device: srcDev.name,
      message: `Default Gateway "${srcDev.gateway || 'trống'}" không hợp lệ hoặc không nằm cùng subnet ${srcIp}/${prefix}!`,
      status: 'err',
    });
    return { ok: false, hops: [srcDev.id], linkIds: [], trace, summary: 'Thiếu hoặc sai Default Gateway.' };
  }

  const gwHit = findIpOrVipInL2(l2FromSrc.reached, srcDev.gateway!);
  if (!gwHit || gwHit.dev.kind !== 'router') {
    trace.push({
      step: 2,
      device: 'Gateway',
      message:
        l2FromSrc.dropReason ??
        `Không chạm tới Default Gateway ${srcDev.gateway}! Kiểm tra dây nối, đèn xanh & cổng Router đã "no shutdown" chưa.`,
      status: 'err',
    });
    return {
      ok: false,
      hops: [srcDev.id],
      linkIds: [srcLink.id],
      trace,
      summary: l2FromSrc.dropReason ?? `Không tới được Gateway ${srcDev.gateway}.`,
    };
  }

  const isHsrp = gwHit.port.hsrpVip?.trim() === srcDev.gateway!.trim();
  trace.push({
    step: 2,
    device: gwHit.dev.name,
    message: isHsrp
      ? `HSRP Active Router ${gwHit.dev.name} (VIP ${srcDev.gateway}, Priority ${gwHit.port.hsrpPriority ?? 100}) tiếp nhận gói tin tại ${gwHit.port.name}.`
      : `Router ${gwHit.dev.name} nhận gói tại ${gwHit.port.name} (${gwHit.port.ip}), tra bảng định tuyến tới ${targetIp}…`,
    status: 'ok',
  });

  const routed = routeAcrossRouters(
    gwHit.dev.id,
    gwHit.port.id,
    srcIp,
    targetIp,
    devices,
    links,
    autoMdix
  );

  if (!routed.ok || !routed.dstDev || !routed.egressPort || !routed.egressRouter) {
    trace.push({
      step: 3,
      device: gwHit.dev.name,
      message: routed.failReason ?? `Destination Host Unreachable tới ${targetIp}.`,
      status: 'err',
    });
    return {
      ok: false,
      hops: [...gwHit.path.deviceIds, ...routed.hopDevs.slice(1)],
      linkIds: [...gwHit.path.linkIds, ...routed.hopLinks],
      trace,
      summary: routed.failReason ?? `Không định tuyến được tới ${targetIp}.`,
    };
  }

  if (routed.natTranslated) {
    trace.push({
      step: 3,
      device: routed.egressRouter.name,
      message: `PAT Overload dịch địa chỉ nguồn Private ${srcIp} → Public WAN ${routed.natTranslated} qua cổng ${routed.egressPort.name} → gửi tới ${routed.dstDev.name} (${targetIp}).`,
      status: 'ok',
    });
  } else {
    trace.push({
      step: 3,
      device: routed.egressRouter.name,
      message: `Định tuyến thành công qua ${routed.egressRouter.name} (${routed.egressPort.name}: ${routed.egressPort.ip}) → chuyển tới ${routed.dstDev.name} (${targetIp}).`,
      status: 'ok',
    });
  }

  // Verify return gateway on destination host
  if (routed.dstDev.kind !== 'router') {
    const returnGw = routed.dstDev.gateway?.trim();
    const validReturn =
      returnGw === routed.egressPort.ip?.trim() ||
      (routed.egressPort.hsrpVip && returnGw === routed.egressPort.hsrpVip.trim());
    if (!validReturn) {
      trace.push({
        step: 4,
        device: routed.dstDev.name,
        message: `${routed.dstDev.name} nhận được Request nhưng không trả lời được vì Default Gateway đang là "${
          returnGw || 'trống'
        }" (cần là ${routed.egressPort.hsrpVip || routed.egressPort.ip})!`,
        status: 'err',
      });
      return {
        ok: false,
        hops: [...gwHit.path.deviceIds, ...routed.hopDevs.slice(1)],
        linkIds: [...gwHit.path.linkIds, ...routed.hopLinks],
        trace,
        summary: `Request timed out — ${routed.dstDev.name} thiếu/sai Default Gateway chiều về.`,
      };
    }
  }

  const hopCount = Math.max(1, routed.hopDevs.filter((id) => devices.find((d) => d.id === id)?.kind === 'router').length);
  trace.push({
    step: 4,
    device: routed.dstDev.name,
    message: `${routed.dstDev.name} gửi ICMP Echo Reply ngược về ${srcDev.name} — Thông mạng 2 chiều (qua ${hopCount} Router)!`,
    status: 'ok',
  });

  return {
    ok: true,
    hops: [...gwHit.path.deviceIds, ...routed.hopDevs.slice(1)],
    linkIds: [...gwHit.path.linkIds, ...routed.hopLinks],
    trace,
    summary: `Reply from ${targetIp}: bytes=32 time=${hopCount * 2}ms TTL=${128 - hopCount} (4/4 thành công)`,
  };
}

export interface CliExecResult {
  output: string[];
  nextDevices?: SimDevice[];
  pingTriggered?: PingResult;
  nextContextPortId?: string | null;
}

export function executeDeviceCli(
  rawCmd: string,
  device: SimDevice,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean,
  selectedPortId: string | null
): CliExecResult {
  const cmd = rawCmd.trim();
  const lower = cmd.toLowerCase();
  if (!cmd) return { output: [] };

  if (device.kind === 'pc' || device.kind === 'laptop' || device.kind === 'server') {
    if (lower === 'help' || lower === '?') {
      return {
        output: [
          'Lệnh hỗ trợ trên Host:',
          '  ipconfig            Xem IPv4, Subnet Mask, Default Gateway',
          '  ping <ip>           Gửi ICMP Ping kiểm tra kết nối trực quan',
          '  tracert <ip>        Dò từng hop mạng tới đích',
          '  clear               Xóa màn hình terminal',
        ],
      };
    }

    if (lower === 'ipconfig' || lower === 'ip addr') {
      const p = getHostPrimaryPort(device);
      return {
        output: [
          `Ethernet adapter ${p?.name ?? 'Fa0'}:`,
          `   IPv4 Address . . . . : ${p?.ip || '(chưa đặt)'}`,
          `   Subnet Mask  . . . . : ${p?.mask || '(chưa đặt)'}`,
          `   Default Gateway. . . : ${device.gateway || '(chưa đặt)'}`,
        ],
      };
    }

    if (lower.startsWith('ping ') || lower.startsWith('tracert ')) {
      const target = cmd.split(/\s+/)[1] || '';
      const res = simulatePing(device.id, target, devices, links, autoMdix);
      const lines = [
        lower.startsWith('tracert ')
          ? `Tracing route to ${target}:`
          : `Pinging ${target} with 32 bytes of data:`,
        ...res.trace.map((t) => `  [${t.step}] ${t.device}: ${t.message}`),
        `=> ${res.summary}`,
      ];
      return { output: lines, pingTriggered: res };
    }

    return { output: [`Không nhận diện lệnh "${cmd}". Gõ "help" để xem các lệnh hỗ trợ.`] };
  }

  if (lower === 'help' || lower === '?') {
    return {
      output: [
        'Lệnh Cisco IOS hỗ trợ:',
        '  show ip interface brief     Xem IP & trạng thái từng cổng',
        '  show vlan brief             Xem VLAN & cổng Access (Switch)',
        '  show interfaces trunk       Xem cổng 802.1Q Trunk (Switch)',
        '  show standby brief          Xem trạng thái HSRP (Router)',
        '  int <tên-cổng>              Vào cổng (vd: int gi0/0, int fa0/24)',
        '  no shutdown / shutdown      Bật / tắt cổng đang chọn',
        '  duplex auto|full|half       Đặt chế độ Duplex cho cổng',
        '  ip address <ip> <mask>      Gán IP cho cổng Router',
        '  switchport mode trunk       Chuyển cổng Switch sang Trunk 802.1Q',
        '  switchport access vlan <n>  Gán cổng Switch vào VLAN n',
        '  switchport port-security    Bật bảo vệ Port Security trên cổng',
        '  exit                        Thoát interface',
      ],
    };
  }

  if (lower === 'enable' || lower === 'en' || lower === 'conf t' || lower === 'configure terminal') {
    return { output: ['Đã ở chế độ cấu hình — gõ thẳng "int <cổng>" hoặc "show ...".'] };
  }

  if (lower === 'exit' || lower === 'end') {
    return { output: ['Đã thoát chế độ interface.'], nextContextPortId: null };
  }

  if (lower.startsWith('show ip int') || lower === 'sh ip int br') {
    const header = 'Interface          IP-Address       Admin      Link-Status';
    const rows = device.ports
      .filter((p) => p.media === 'rj45' || p.media === 'sfp')
      .map((p) => {
        const lnk = links.find(
          (l) =>
            (l.fromDeviceId === device.id && l.fromPortId === p.id) ||
            (l.toDeviceId === device.id && l.toPortId === p.id)
        );
        const ev = lnk ? evaluateLink(lnk, devices, autoMdix) : null;
        const st = !p.adminUp
          ? 'admin down'
          : ev?.status === 'up'
            ? 'up/up'
            : ev?.status === 'duplex-warn'
              ? 'up/up (DUPLEX!)'
              : 'down/down';
        return `${p.name.padEnd(18)} ${(p.ip || 'unassigned').padEnd(16)} ${(p.adminUp ? 'up' : 'down').padEnd(10)} ${st}`;
      });
    return { output: [header, ...rows] };
  }

  if (lower.startsWith('show standby')) {
    const hsrpPorts = device.ports.filter((p) => p.hsrpVip);
    if (!hsrpPorts.length) return { output: ['Chưa cấu hình HSRP trên thiết bị này.'] };
    return {
      output: [
        'Interface   Grp  Pri  Virtual IP',
        ...hsrpPorts.map(
          (p) => `${p.name.padEnd(11)} 10   ${String(p.hsrpPriority ?? 100).padEnd(4)} ${p.hsrpVip}`
        ),
      ],
    };
  }

  if (lower.startsWith('show vlan') || lower === 'sh vlan br') {
    if (device.kind !== 'switch') return { output: ['Lệnh show vlan brief chỉ dùng trên Switch.'] };
    const vlanMap = new Map<number, string[]>();
    device.ports
      .filter((p) => (p.media === 'rj45' || p.media === 'sfp') && p.mode === 'access')
      .forEach((p) => {
        const v = p.vlan ?? 1;
        vlanMap.set(v, [...(vlanMap.get(v) ?? []), p.name]);
      });
    const rows = Array.from(vlanMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([v, ps]) => `VLAN ${String(v).padEnd(5)} active   ${ps.join(', ')}`);
    return { output: ['VLAN      Status   Ports (Access)', ...(rows.length ? rows : ['(trống)'])] };
  }

  if (lower.startsWith('show int') && lower.includes('trunk')) {
    const trunks = device.ports.filter((p) => p.mode === 'trunk');
    if (!trunks.length) return { output: ['Chưa có cổng nào ở chế độ Trunk 802.1Q.'] };
    return {
      output: [
        'Port          Mode     Encapsulation  Status',
        ...trunks.map((p) => `${p.name.padEnd(13)} on       802.1q         trunking`),
      ],
    };
  }

  const intMatch = lower.match(/^(?:int|interface)\s+(.+)$/);
  if (intMatch) {
    const query = intMatch[1]
      .replace(/\s+/g, '')
      .replace('gigabitethernet', 'gi')
      .replace('fastethernet', 'fa')
      .replace(/^g(\d)/, 'gi$1')
      .replace(/^f(\d)/, 'fa$1');
    const found = device.ports.find(
      (p) =>
        p.id.toLowerCase() === query ||
        p.name.toLowerCase().replace(/\s*\([^)]+\)/g, '') === query
    );
    if (!found) {
      return {
        output: [
          `% Invalid interface "${intMatch[1]}". Cổng có sẵn: ${device.ports.map((p) => p.id).join(', ')}`,
        ],
      };
    }
    return {
      output: [`Đã chọn ${device.name}(config-if:${found.name})#`],
      nextContextPortId: found.id,
    };
  }

  if (lower === 'no shutdown' || lower === 'no shut') {
    if (!selectedPortId) return { output: ['% Hãy vào interface trước (vd: int gi0/0).'] };
    const nextDevices = devices.map((d) =>
      d.id !== device.id
        ? d
        : { ...d, ports: d.ports.map((p) => (p.id === selectedPortId ? { ...p, adminUp: true } : p)) }
    );
    return { output: [`%LINK-3-UPDOWN: Interface ${selectedPortId}, changed state to up`], nextDevices };
  }

  if (lower === 'shutdown' || lower === 'shut') {
    if (!selectedPortId) return { output: ['% Hãy vào interface trước (vd: int gi0/0).'] };
    const nextDevices = devices.map((d) =>
      d.id !== device.id
        ? d
        : { ...d, ports: d.ports.map((p) => (p.id === selectedPortId ? { ...p, adminUp: false } : p)) }
    );
    return {
      output: [`%LINK-5-CHANGED: Interface ${selectedPortId}, changed state to administratively down`],
      nextDevices,
    };
  }

  const duplexMatch = lower.match(/^duplex\s+(auto|full|half)$/);
  if (duplexMatch) {
    if (!selectedPortId) return { output: ['% Hãy vào interface trước.'] };
    const val = duplexMatch[1] as 'auto' | 'full' | 'half';
    const nextDevices = devices.map((d) =>
      d.id !== device.id
        ? d
        : { ...d, ports: d.ports.map((p) => (p.id === selectedPortId ? { ...p, duplex: val } : p)) }
    );
    return { output: [`Đã đặt duplex ${val} trên ${selectedPortId}.`], nextDevices };
  }

  const ipMatch = lower.match(/^ip\s+add(?:ress)?\s+(\S+)\s+(\S+)$/);
  if (ipMatch) {
    if (!selectedPortId) return { output: ['% Hãy vào interface trước (vd: int gi0/0).'] };
    const [, ip, mask] = ipMatch;
    if (!isValidIpv4(ip) || !isValidIpv4(mask)) {
      return { output: ['% IP hoặc Subnet Mask không hợp lệ.'] };
    }
    const nextDevices = devices.map((d) =>
      d.id !== device.id
        ? d
        : { ...d, ports: d.ports.map((p) => (p.id === selectedPortId ? { ...p, ip, mask } : p)) }
    );
    return { output: [`Đã gán ${ip} ${mask} cho ${selectedPortId}.`], nextDevices };
  }

  if (lower === 'switchport mode trunk' || lower === 'sw mode trunk') {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ['% Lệnh này dùng trong interface của Switch.'] };
    }
    const nextDevices = devices.map((d) =>
      d.id !== device.id
        ? d
        : { ...d, ports: d.ports.map((p) => (p.id === selectedPortId ? { ...p, mode: 'trunk' } : p)) }
    );
    return { output: [`Cổng ${selectedPortId} đã chuyển sang 802.1Q Trunk.`], nextDevices };
  }

  const vlanMatch = lower.match(/^(?:switchport|sw)\s+access\s+vlan\s+(\d+)$/);
  if (vlanMatch) {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ['% Lệnh này dùng trong interface của Switch.'] };
    }
    const vlan = Number(vlanMatch[1]);
    const nextDevices = devices.map((d) =>
      d.id !== device.id
        ? d
        : {
            ...d,
            ports: d.ports.map((p) =>
              p.id === selectedPortId ? { ...p, mode: 'access', vlan } : p
            ),
          }
    );
    return { output: [`Đã gán cổng ${selectedPortId} vào Access VLAN ${vlan}.`], nextDevices };
  }

  if (lower === 'switchport port-security') {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ['% Lệnh này dùng trong interface của Switch.'] };
    }
    const nextDevices = devices.map((d) =>
      d.id !== device.id
        ? d
        : {
            ...d,
            ports: d.ports.map((p) =>
              p.id === selectedPortId ? { ...p, portSecurity: true } : p
            ),
          }
    );
    return { output: [`Đã bật Port Security trên cổng ${selectedPortId}.`], nextDevices };
  }

  if (lower === 'switchport mode access' || lower === 'sw mode access') {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ['% Lệnh này dùng trong interface của Switch.'] };
    }
    const nextDevices = devices.map((d) =>
      d.id !== device.id
        ? d
        : { ...d, ports: d.ports.map((p) => (p.id === selectedPortId ? { ...p, mode: 'access' } : p)) }
    );
    return { output: [`Cổng ${selectedPortId} đã chuyển về Access.`], nextDevices };
  }

  return { output: [`% Invalid input "${cmd}". Gõ "help" để xem lệnh hỗ trợ.`] };
}
