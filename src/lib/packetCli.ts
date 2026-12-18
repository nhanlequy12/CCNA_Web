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

function toFullCiscoIfName(portName: string): string {
  const clean = portName.replace(/\s*\([^)]+\)/g, '').trim();
  if (/^Fa\d/i.test(clean)) return clean.replace(/^Fa/i, 'FastEthernet');
  if (/^Gi\d/i.test(clean)) return clean.replace(/^Gi/i, 'GigabitEthernet');
  if (/^Te\d/i.test(clean)) return clean.replace(/^Te/i, 'TenGigabitEthernet');
  return clean;
}

function findPortLink(deviceId: string, portId: string, links: SimLink[]): SimLink | undefined {
  return links.find(
    (l) =>
      (l.fromDeviceId === deviceId && l.fromPortId === portId) ||
      (l.toDeviceId === deviceId && l.toPortId === portId)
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
     2. CISCO IOS CLI (Router / Switch — Authentic IOS / Catalyst Output)
     ===================================================================== */
  if (lower === 'help' || lower === '?') {
    return {
      output: [
        'Exec / Config commands:',
        '  show ip interface brief     IP status and configuration summary',
        '  show running-config         Current operating configuration',
        '  show vlan brief             VLAN status & Access ports (Switch)',
        '  show interfaces trunk       802.1Q Trunk ports (Switch)',
        '  show standby brief          HSRP status (Router)',
        '  interface <port>            Select interface (e.g. int gi0/0, int fa0/24)',
        '  no shutdown / shutdown      Enable or administratively shut down interface',
        '  duplex auto|full|half       Configure duplex operation',
        '  ip address <ip> <mask>      Set IPv4 address on Router interface',
        '  switchport mode trunk|access Set Switchport L2 mode',
        '  switchport access vlan <n>  Assign Access VLAN',
        '  switchport port-security    Enable L2 Port Security',
        '  exit / end                  Return to Privileged EXEC mode',
      ],
    };
  }

  if (lower === 'enable' || lower === 'en') {
    return { output: [] };
  }

  if (lower === 'conf t' || lower === 'configure terminal') {
    return { output: ['Enter configuration commands, one per line.  End with CNTL/Z.'] };
  }

  if (lower === 'exit' || lower === 'end') {
    return {
      output: selectedPortId ? ['%SYS-5-CONFIG_I: Configured from console by console'] : [],
      nextContextPortId: null,
    };
  }

  if (lower.startsWith('show ip int') || lower === 'sh ip int br') {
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

  if (lower.startsWith('show run') || lower === 'sh run') {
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
        if (p.duplex && p.duplex !== 'auto') lines.push(` duplex ${p.duplex}`);
        if (!p.adminUp) lines.push(' shutdown');
        lines.push('!');
      });
    lines.push('end');
    return { output: lines };
  }

  if (lower.startsWith('show standby')) {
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
          const isAct = pri >= 105;
          return `${p.name.padEnd(12)}10   ${String(pri).padEnd(4)}P ${(isAct ? 'Active' : 'Standby').padEnd(8)}${(isAct ? 'local' : '192.168.10.2').padEnd(16)}${(isAct ? '192.168.10.3' : 'local').padEnd(16)}${p.hsrpVip}`;
        }),
      ],
    };
  }

  if (lower.startsWith('show vlan') || lower === 'sh vlan br') {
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

  if (lower.startsWith('show int') && lower.includes('trunk')) {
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
          "% Invalid input detected at '^' marker.",
          `! Các cổng trên thiết bị: ${device.ports.map((p) => p.id).join(', ')}`,
        ],
      };
    }
    return {
      output: [],
      nextContextPortId: found.id,
    };
  }

  if (lower === 'no shutdown' || lower === 'no shut') {
    if (!selectedPortId) {
      return { output: ["% Invalid input detected at '^' marker. (Vào cổng trước: int gi0/0)"] };
    }
    const targetPort = device.ports.find((p) => p.id === selectedPortId);
    const fullIf = toFullCiscoIfName(targetPort?.name ?? selectedPortId);
    const nextDevs = mapPort(devices, device.id, selectedPortId, { adminUp: true });
    const lnk = findPortLink(device.id, selectedPortId, links);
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
    if (!selectedPortId) {
      return { output: ["% Invalid input detected at '^' marker. (Vào cổng trước: int gi0/0)"] };
    }
    const targetPort = device.ports.find((p) => p.id === selectedPortId);
    const fullIf = toFullCiscoIfName(targetPort?.name ?? selectedPortId);
    return {
      output: [
        `%LINK-5-CHANGED: Interface ${fullIf}, changed state to administratively down`,
        `%LINEPROTO-5-UPDOWN: Line protocol on Interface ${fullIf}, changed state to down`,
      ],
      nextDevices: mapPort(devices, device.id, selectedPortId, { adminUp: false }),
    };
  }

  const duplexMatch = lower.match(/^duplex\s+(auto|full|half)$/);
  if (duplexMatch) {
    if (!selectedPortId) {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const val = duplexMatch[1] as 'auto' | 'full' | 'half';
    return {
      output: [],
      nextDevices: mapPort(devices, device.id, selectedPortId, { duplex: val }),
    };
  }

  const ipMatch = lower.match(/^ip\s+add(?:ress)?\s+(\S+)\s+(\S+)$/);
  if (ipMatch) {
    if (!selectedPortId) {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const [, ip, mask] = ipMatch;
    if (!isValidIpv4(ip) || !isValidIpv4(mask)) {
      return { output: [`% Bad IP address or subnet mask: ${ip} ${mask}`] };
    }
    return {
      output: [],
      nextDevices: mapPort(devices, device.id, selectedPortId, { ip, mask }),
    };
  }

  if (lower === 'switchport mode trunk' || lower === 'sw mode trunk') {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const targetPort = device.ports.find((p) => p.id === selectedPortId);
    const fullIf = toFullCiscoIfName(targetPort?.name ?? selectedPortId);
    return {
      output: [`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${fullIf}, changed state to up`],
      nextDevices: mapPort(devices, device.id, selectedPortId, { mode: 'trunk' }),
    };
  }

  const vlanMatch = lower.match(/^(?:switchport|sw)\s+access\s+vlan\s+(\d+)$/);
  if (vlanMatch) {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    const vlan = Number(vlanMatch[1]);
    return {
      output: vlan !== 1 ? [`% Access VLAN does not exist. Creating vlan ${vlan}`] : [],
      nextDevices: mapPort(devices, device.id, selectedPortId, { mode: 'access', vlan }),
    };
  }

  if (lower === 'switchport port-security') {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    return {
      output: [],
      nextDevices: mapPort(devices, device.id, selectedPortId, { portSecurity: true }),
    };
  }

  if (lower === 'switchport mode access' || lower === 'sw mode access') {
    if (device.kind !== 'switch' || !selectedPortId) {
      return { output: ["% Invalid input detected at '^' marker."] };
    }
    return {
      output: [],
      nextDevices: mapPort(devices, device.id, selectedPortId, { mode: 'access' }),
    };
  }

  return { output: ["% Invalid input detected at '^' marker."] };
}
