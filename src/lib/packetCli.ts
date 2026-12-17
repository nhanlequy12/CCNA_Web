import {
  evaluateLink,
  getHostPrimaryPort,
  isValidIpv4,
  simulatePing,
  type PingResult,
  type SimDevice,
  type SimLink,
  type SimPort,
} from './packetEngine.ts';

export interface CliExecResult {
  output: string[];
  nextDevices?: SimDevice[];
  pingTriggered?: PingResult;
  nextContextPortId?: string | null;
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
    return {
      output: [`%LINK-3-UPDOWN: Interface ${selectedPortId}, changed state to up`],
      nextDevices: mapPort(devices, device.id, selectedPortId, { adminUp: true }),
    };
  }

  if (lower === 'shutdown' || lower === 'shut') {
    if (!selectedPortId) return { output: ['% Hãy vào interface trước (vd: int gi0/0).'] };
    return {
      output: [`%LINK-5-CHANGED: Interface ${selectedPortId}, changed state to administratively down`],
      nextDevices: mapPort(devices, device.id, selectedPortId, { adminUp: false }),
    };
  }

  const duplexMatch = lower.match(/^duplex\s+(auto|full|half)$/);
  if (duplexMatch) {
    if (!selectedPortId) return { output: ['% Hãy vào interface trước.'] };
    const val = duplexMatch[1] as 'auto' | 'full' | 'half';
    return {
      output: [`Đã đặt duplex ${val} trên ${selectedPortId}.`],
      nextDevices: mapPort(devices, device.id, selectedPortId, { duplex: val }),
    };
  }

  const ipMatch = lower.match(/^ip\s+add(?:ress)?\s+(\S+)\s+(\S+)$/);
  if (ipMatch) {
    if (!selectedPortId) return { output: ['% Hãy vào interface trước (vd: int gi0/0).'] };
    const [, ip, mask] = ipMatch;
    if (!isValidIpv4(ip) || !isValidIpv4(mask)) {
      return { output: ['% IP hoặc Subnet Mask không hợp lệ.'] };
    }
    return {
      output: [`Đã gán ${ip} ${mask} cho ${selectedPortId}.`],
      nextDevices: mapPort(devices, device.id, selectedPortId, { ip, mask }),
    };
  }

  if (lower === 'switchport mode trunk' || lower === 'sw mode trunk') {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ['% Lệnh này dùng trong interface của Switch.'] };
    }
    return {
      output: [`Cổng ${selectedPortId} đã chuyển sang 802.1Q Trunk.`],
      nextDevices: mapPort(devices, device.id, selectedPortId, { mode: 'trunk' }),
    };
  }

  const vlanMatch = lower.match(/^(?:switchport|sw)\s+access\s+vlan\s+(\d+)$/);
  if (vlanMatch) {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ['% Lệnh này dùng trong interface của Switch.'] };
    }
    const vlan = Number(vlanMatch[1]);
    return {
      output: [`Đã gán cổng ${selectedPortId} vào Access VLAN ${vlan}.`],
      nextDevices: mapPort(devices, device.id, selectedPortId, { mode: 'access', vlan }),
    };
  }

  if (lower === 'switchport port-security') {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ['% Lệnh này dùng trong interface của Switch.'] };
    }
    return {
      output: [`Đã bật Port Security trên cổng ${selectedPortId}.`],
      nextDevices: mapPort(devices, device.id, selectedPortId, { portSecurity: true }),
    };
  }

  if (lower === 'switchport mode access' || lower === 'sw mode access') {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ['% Lệnh này dùng trong interface của Switch.'] };
    }
    return {
      output: [`Cổng ${selectedPortId} đã chuyển về Access.`],
      nextDevices: mapPort(devices, device.id, selectedPortId, { mode: 'access' }),
    };
  }

  return { output: [`% Invalid input "${cmd}". Gõ "help" để xem lệnh hỗ trợ.`] };
}
