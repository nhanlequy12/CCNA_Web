import { ipToInt, isValidIpv4, maskToPrefix, sameSubnet } from './ipv4.ts';

export { isValidIpv4, maskToPrefix, sameSubnet };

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

  const dA = portA.duplex ?? 'auto';
  const dB = portB.duplex ?? 'auto';
  const isDuplexMismatch =
    (dA === 'full' && dB !== 'full') || (dB === 'full' && dA !== 'full');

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

/** HSRP election order shared by the ping engine and `show standby`: highest priority, tie → highest interface IP. */
export function compareHsrpRank(a: SimPort, b: SimPort): number {
  return (
    (b.hsrpPriority ?? 100) - (a.hsrpPriority ?? 100) ||
    (isValidIpv4(b.ip) ? ipToInt(b.ip!) : 0) - (isValidIpv4(a.ip) ? ipToInt(a.ip!) : 0)
  );
}

function isPortUp(dev: SimDevice, port: SimPort, devices: SimDevice[], links: SimLink[], autoMdix: boolean): boolean {
  const lnk = links.find(
    (l) =>
      (l.fromDeviceId === dev.id && l.fromPortId === port.id) ||
      (l.toDeviceId === dev.id && l.toPortId === port.id)
  );
  return port.adminUp && Boolean(lnk) && isLinkPassable(evaluateLink(lnk!, devices, autoMdix));
}

export interface L2Path {
  deviceIds: string[];
  linkIds: string[];
  vlanUsed: number | null;
  entryPortOnTarget: string;
}

export function findL2Paths(
  startDeviceId: string,
  startPortId: string,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean,
  /** VLAN to walk when the first hop is a switch trunk (e.g. `show mac address-table` per VLAN). Default: native VLAN 1. */
  startVlan?: number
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

  // Port Security check on ingress from a rogue host into a Switch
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
    initialVlan = p?.mode === 'trunk' ? (startVlan ?? 1) : (p?.vlan ?? 1);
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

      // Port Security check on egress toward a locked rogue host (blocks return / reverse ping too)
      if (dev.kind === 'switch' && outPort.portSecurity && nextDev.roleTag === 'rogue') {
        dropReason = `Port Security (Mục tiêu 4.7) trên ${dev.name} (${outPort.name}) đã khóa cổng nối với thiết bị lạ ${nextDev.name} (err-disabled)!`;
        continue;
      }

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
          // shortcut: the model has no router subinterfaces (encapsulation dot1Q), so a non-switch end of a trunk only accepts untagged native VLAN 1
          if (nextDev.kind !== 'switch' && nextDev.kind !== 'ap' && frameVlan !== 1) {
            dropReason = `${dev.name} (${outPort.name}) là Trunk 802.1Q gắn tag VLAN ${frameVlan}, nhưng ${nextDev.name} không có subinterface (encapsulation dot1Q) → chỉ nhận VLAN native 1, khung bị loại bỏ!`;
            continue;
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

function checkAclBlock(router: SimDevice, inPortId: string, srcIp: string): string | null {
  const inPort = router.ports.find((p) => p.id === inPortId);
  if (inPort?.aclDenySubnet && srcIp.startsWith(inPort.aclDenySubnet)) {
    return `Extended ACL gắn chiều IN trên ${router.name} (${inPort.name}) khớp luật "deny ip ${inPort.aclDenySubnet}0 0.0.0.255" → chặn gói tin từ ${srcIp}!`;
  }
  return null;
}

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

    // Inbound ACL check strictly on the ingress port where the packet entered
    const aclMsg = checkAclBlock(router, cur.inPortId, srcIp);
    if (aclMsg) {
      return {
        ok: false,
        hopDevs: cur.pathDevs,
        hopLinks: cur.pathLinks,
        failReason: aclMsg,
      };
    }

    const ownPort = router.ports.find(
      (p) =>
        (p.ip?.trim() === targetIp.trim() || p.hsrpVip?.trim() === targetIp.trim()) &&
        isPortUp(router, p, devices, links, autoMdix)
    );
    if (ownPort) {
      return {
        ok: true,
        hopDevs: cur.pathDevs,
        hopLinks: cur.pathLinks,
        egressRouter: router,
        egressPort: ownPort,
        dstDev: router,
        dstPort: ownPort,
        natTranslated: cur.natIp,
      };
    }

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
          if (d && dp && (dp.ip?.trim() === targetIp.trim() || dp.hsrpVip?.trim() === targetIp.trim())) {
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

  // Routed leg shared by host pings (entering at the default gateway) and router-originated pings.
  const routeFrom = (
    entry: { dev: SimDevice; portId: string; path: { deviceIds: string[]; linkIds: string[] } },
    srcIp: string
  ): PingResult => {
    const routed = routeAcrossRouters(entry.dev.id, entry.portId, srcIp, targetIp, devices, links, autoMdix);
    const hops = [...entry.path.deviceIds, ...routed.hopDevs.slice(1)];
    const linkIds = [...entry.path.linkIds, ...routed.hopLinks];

    if (!routed.ok || !routed.dstDev || !routed.dstPort || !routed.egressPort || !routed.egressRouter) {
      trace.push({
        step: 3,
        device: entry.dev.name,
        message: routed.failReason ?? `Destination Host Unreachable tới ${targetIp}.`,
        status: 'err',
      });
      return {
        ok: false,
        hops,
        linkIds,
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

    if (routed.dstDev.kind !== 'router') {
      const returnGw = routed.dstDev.gateway?.trim();
      // A router pinging its directly connected subnet is on-link for the host: no gateway needed for the reply.
      const onLinkReply =
        srcDev.kind === 'router' &&
        isValidIpv4(routed.dstPort.mask) &&
        sameSubnet(routed.dstPort.ip!, routed.dstPort.mask!, srcIp);
      const validReturn =
        onLinkReply ||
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
          hops,
          linkIds,
          trace,
          summary: `Request timed out — ${routed.dstDev.name} thiếu/sai Default Gateway chiều về.`,
        };
      }
    }

    const hopCount = Math.max(
      1,
      routed.hopDevs.filter((id) => devices.find((d) => d.id === id)?.kind === 'router').length
    );
    trace.push({
      step: 4,
      device: routed.dstDev.name,
      message: `${routed.dstDev.name} gửi ICMP Echo Reply ngược về ${srcDev.name} — Thông mạng 2 chiều (qua ${hopCount} Router)!`,
      status: 'ok',
    });

    return {
      ok: true,
      hops,
      linkIds,
      trace,
      summary: `Reply from ${targetIp}: bytes=32 time=${hopCount * 2}ms TTL=${128 - hopCount} (4/4 thành công)`,
    };
  };

  // Router-originated ping (IOS): no default gateway; source = egress interface, then the routing table.
  if (srcDev.kind === 'router') {
    const upPorts = srcDev.ports.filter(
      (p) => isValidIpv4(p.ip) && isValidIpv4(p.mask) && isPortUp(srcDev, p, devices, links, autoMdix)
    );
    const ownPort = upPorts.find((p) => p.ip!.trim() === targetIp.trim() || p.hsrpVip?.trim() === targetIp.trim());
    if (ownPort) {
      trace.push({
        step: 1,
        device: srcDev.name,
        message: `${targetIp} là địa chỉ của chính cổng ${ownPort.name} (up/up) → tự trả ICMP Echo Reply.`,
        status: 'ok',
      });
      return { ok: true, hops: [srcDev.id], linkIds: [], trace, summary: `Reply from ${targetIp} (cổng ${ownPort.name} của chính ${srcDev.name}).` };
    }
    const egress = upPorts.find((p) => sameSubnet(p.ip!, p.mask!, targetIp)) ?? upPorts[0];
    if (!egress) {
      trace.push({
        step: 1,
        device: srcDev.name,
        message: `${srcDev.name} chưa có cổng nào up/up mang IPv4 hợp lệ (kiểm tra "ip address", "no shutdown" và dây nối).`,
        status: 'err',
      });
      return { ok: false, hops: [srcDev.id], linkIds: [], trace, summary: `${srcDev.name} chưa có cổng up/up có IPv4.` };
    }
    trace.push({
      step: 1,
      device: srcDev.name,
      message: `${srcDev.name} tra bảng định tuyến tới ${targetIp} (nguồn ${egress.name}: ${egress.ip}).`,
      status: 'ok',
    });
    return routeFrom({ dev: srcDev, portId: '', path: { deviceIds: [srcDev.id], linkIds: [] } }, egress.ip!);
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
  if (targetIp.trim() === srcIp.trim()) {
    trace.push({ step: 1, device: srcDev.name, message: `${targetIp} là IP của chính ${srcDev.name} → trả lời cục bộ.`, status: 'ok' });
    return { ok: true, hops: [srcDev.id], linkIds: [], trace, summary: `Reply from ${targetIp}: bytes=32 time<1ms TTL=128 (4/4 thành công)` };
  }
  const isLocal = sameSubnet(srcIp, srcMask, targetIp);
  const l2FromSrc = findL2Paths(srcDev.id, srcPort.id, devices, links, autoMdix);

  const findIpOrVipInL2 = (reached: Map<string, L2Path>, ip: string) => {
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
    candidates.sort((a, b) => b.priority - a.priority || compareHsrpRank(a.port, b.port));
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

    const replyGw = hit.dev.gateway;
    if (
      isValidIpv4(hit.port.ip) &&
      isValidIpv4(hit.port.mask) &&
      !sameSubnet(hit.port.ip!, hit.port.mask!, srcIp) &&
      !(isValidIpv4(replyGw) && sameSubnet(hit.port.ip!, hit.port.mask!, replyGw!))
    ) {
      trace.push({
        step: 2,
        device: hit.dev.name,
        message: `${hit.dev.name} nhận Echo Request nhưng thấy ${srcIp} KHÁC subnet ${hit.port.ip}/${maskToPrefix(hit.port.mask)} và không có Default Gateway hợp lệ → không gửi được Echo Reply (lệch Subnet Mask)!`,
        status: 'err',
      });
      return {
        ok: false,
        hops: hit.path.deviceIds,
        linkIds: hit.path.linkIds,
        trace,
        summary: `Request timed out — ${hit.dev.name} lệch Subnet Mask, không có đường trả lời về ${srcIp}.`,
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

  return routeFrom({ dev: gwHit.dev, portId: gwHit.port.id, path: gwHit.path }, srcIp);
}
