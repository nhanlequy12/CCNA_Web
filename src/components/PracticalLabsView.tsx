import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  Code2,
  FlaskConical,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { DOMAINS, type DomainId } from '@/data/blueprint';
import { PRACTICAL_LABS, type PracticalLabProject } from '@/data/practicalLabs';
import CiscoCliBlock from './CiscoCliBlock';
import {
  loadProgress,
  togglePracticalLabStep,
  type StudyProgressState,
} from '@/lib/storage';
import { withBase } from '@/lib/url';

type TopoNodeKind = 'router' | 'switch' | 'host' | 'server' | 'cloud' | 'ap' | 'ai';
type TopoLinkStyle = 'solid' | 'trunk' | 'lacp' | 'dashed' | 'console' | 'tunnel';

interface TopoNode {
  id: string;
  x: number;
  y: number;
  label: string;
  sub?: string;
  kind: TopoNodeKind;
}

interface TopoEdge {
  from: string;
  to: string;
  label?: string;
  style?: TopoLinkStyle;
  labelDy?: number;
}

interface LabDiagramSpec {
  badge: string;
  nodes: TopoNode[];
  edges: TopoEdge[];
}

const LAB_DIAGRAMS: Record<string, LabDiagramSpec> = {
  'real-lab-1': {
    badge: 'Host · Wireshark · ARP/DNS',
    nodes: [
      { id: 'pc', x: 84, y: 65, label: 'Host PC', sub: 'ipconfig · arp -a', kind: 'host' },
      { id: 'gw', x: 280, y: 65, label: 'Wi-Fi Router', sub: 'GW · DHCP · DNS', kind: 'router' },
      { id: 'inet', x: 476, y: 65, label: 'Internet', sub: '1.1.1.1 · cisco.com', kind: 'cloud' },
    ],
    edges: [
      { from: 'pc', to: 'gw', label: 'Wireshark Capture', style: 'tunnel' },
      { from: 'gw', to: 'inet', label: 'tracert hops', style: 'dashed' },
    ],
  },
  'real-lab-2': {
    badge: '3 VLAN · LACP · Rapid PVST+',
    nodes: [
      { id: 'd1', x: 168, y: 31, label: 'DIST-SW1', sub: 'Root · SVI V10/20', kind: 'switch' },
      { id: 'd2', x: 392, y: 31, label: 'DIST-SW2', sub: 'Root Secondary', kind: 'switch' },
      { id: 'acc', x: 280, y: 84, label: 'ACC-SW1', sub: 'PortFast · BPDU', kind: 'switch' },
      { id: 'stf', x: 76, y: 100, label: 'PC + Phone', sub: 'V10 + V150', kind: 'host' },
      { id: 'fin', x: 484, y: 100, label: 'PC-Finance', sub: 'VLAN 20', kind: 'host' },
    ],
    edges: [
      { from: 'd1', to: 'd2', label: 'LACP Po1 · N99', style: 'lacp', labelDy: -10 },
      { from: 'd1', to: 'acc', label: 'Trunk', style: 'trunk', labelDy: 6 },
      { from: 'd2', to: 'acc', label: 'STP Alt', style: 'dashed', labelDy: 6 },
      { from: 'acc', to: 'stf', style: 'solid' },
      { from: 'acc', to: 'fin', style: 'solid' },
    ],
  },
  'real-lab-3': {
    badge: 'HSRP v2 · OSPFv2 · AD 120',
    nodes: [
      { id: 'pc', x: 64, y: 65, label: 'PC-HQ', sub: 'GW .10.1', kind: 'host' },
      { id: 'sw', x: 170, y: 65, label: 'SW-HQ', sub: '.10.0/24', kind: 'switch' },
      { id: 'r1', x: 304, y: 32, label: 'HQ-R1', sub: 'Active Pri 110', kind: 'router' },
      { id: 'r2', x: 304, y: 98, label: 'HQ-R2', sub: 'Standby 100', kind: 'router' },
      { id: 'r3', x: 478, y: 65, label: 'BR-R3', sub: '192.168.30.0/24', kind: 'router' },
    ],
    edges: [
      { from: 'pc', to: 'sw', style: 'solid' },
      { from: 'sw', to: 'r1', label: 'VIP .10.1', style: 'trunk', labelDy: -8 },
      { from: 'sw', to: 'r2', style: 'solid' },
      { from: 'r1', to: 'r3', label: 'OSPF + AD120', style: 'lacp', labelDy: -10 },
      { from: 'r2', to: 'r3', label: 'OSPF P2P', style: 'dashed', labelDy: 12 },
    ],
  },
  'real-lab-4': {
    badge: 'SSHv2 · PAT/NAT · ACL · L2 Sec',
    nodes: [
      { id: 'stf', x: 70, y: 32, label: 'Staff / Web', sub: '.10.100 · AAA', kind: 'server' },
      { id: 'gst', x: 70, y: 98, label: 'Guest LAN', sub: '192.168.30.0', kind: 'host' },
      { id: 'sw', x: 196, y: 32, label: 'ACC-SW1', sub: 'Snoop · PortSec', kind: 'switch' },
      { id: 'edge', x: 320, y: 65, label: 'EDGE-R1', sub: 'PAT · GUEST_IN', kind: 'router' },
      { id: 'isp', x: 482, y: 65, label: 'ISP / Web', sub: '203.0.113.2 · 8.8.8.8', kind: 'cloud' },
    ],
    edges: [
      { from: 'stf', to: 'sw', style: 'solid' },
      { from: 'sw', to: 'edge', label: 'Inside', style: 'trunk', labelDy: -8 },
      { from: 'gst', to: 'edge', label: 'ACL IN', style: 'dashed', labelDy: 10 },
      { from: 'edge', to: 'isp', label: 'PAT + Static', style: 'tunnel', labelDy: -10 },
    ],
  },
  'real-lab-5': {
    badge: 'Ansible · cisco.ios · Git IaC',
    nodes: [
      { id: 'git', x: 78, y: 65, label: 'Git IaC Repo', sub: 'inventory.yml', kind: 'host' },
      { id: 'ans', x: 242, y: 65, label: 'Ansible Node', sub: 'WSL2 / Ubuntu', kind: 'server' },
      { id: 'ios', x: 454, y: 34, label: 'Cisco IOS XE', sub: 'DevNet / CML', kind: 'router' },
      { id: 'bkp', x: 454, y: 96, label: './backups/', sub: 'running-config', kind: 'server' },
    ],
    edges: [
      { from: 'git', to: 'ans', label: 'Playbook', style: 'solid', labelDy: -10 },
      { from: 'ans', to: 'ios', label: 'SSH network_cli', style: 'tunnel', labelDy: -10 },
      { from: 'ans', to: 'bkp', label: 'backup: true', style: 'dashed', labelDy: 12 },
    ],
  },
  'real-lab-6': {
    badge: 'Console 9600 · Duplex · SFP DOM',
    nodes: [
      { id: 'lap', x: 84, y: 65, label: 'Admin-Laptop', sub: 'RS-232 · PuTTY', kind: 'host' },
      { id: 'sw', x: 280, y: 65, label: 'SW1-BRANCH', sub: 'Catalyst 2960', kind: 'switch' },
      { id: 'r1', x: 476, y: 65, label: 'R1-Uplink', sub: 'Gi0/0 · SFP DOM', kind: 'router' },
    ],
    edges: [
      { from: 'lap', to: 'sw', label: 'Console Rollover', style: 'console', labelDy: -10 },
      { from: 'sw', to: 'r1', label: 'Duplex auto/full', style: 'dashed', labelDy: -10 },
    ],
  },
  'real-lab-7': {
    badge: 'VLSM /25 /26 /27 · IPv6 Dual-Stack',
    nodes: [
      { id: 'kd', x: 86, y: 26, label: 'Kinh doanh', sub: '.0/25 · :1::/64', kind: 'host' },
      { id: 'kt', x: 86, y: 65, label: 'Kỹ thuật', sub: '.128/26 · :2::', kind: 'host' },
      { id: 'qt', x: 86, y: 104, label: 'Quản trị', sub: '.192/27 · EUI-64', kind: 'host' },
      { id: 'r1', x: 298, y: 65, label: 'R1 Dual-Stack', sub: 'IPv4 + IPv6 RA', kind: 'router' },
      { id: 'r2', x: 482, y: 65, label: 'R2-WAN', sub: '.224/30', kind: 'router' },
    ],
    edges: [
      { from: 'kd', to: 'r1', label: 'Gi0/0', style: 'solid', labelDy: -7 },
      { from: 'kt', to: 'r1', label: 'Gi0/1', style: 'solid', labelDy: -8 },
      { from: 'qt', to: 'r1', label: 'Gi0/2', style: 'solid', labelDy: 10 },
      { from: 'r1', to: 'r2', label: 'WAN /30', style: 'trunk', labelDy: -10 },
    ],
  },
  'real-lab-8': {
    badge: 'DHCP Relay · Wi-Fi Ch 1/6/11',
    nodes: [
      { id: 'pc', x: 68, y: 32, label: 'PC-VLAN10', sub: 'DHCP Client', kind: 'host' },
      { id: 'ap', x: 68, y: 98, label: '3× AP WPA3', sub: 'Ch 1 · 6 · 11', kind: 'ap' },
      { id: 'sw', x: 204, y: 65, label: 'SW1-Access', sub: 'V10 · V30', kind: 'switch' },
      { id: 'r1', x: 342, y: 65, label: 'R1 Relay', sub: 'helper .99.10', kind: 'router' },
      { id: 'dhcp', x: 486, y: 65, label: 'DHCP Server', sub: 'V99 · .99.10', kind: 'server' },
    ],
    edges: [
      { from: 'pc', to: 'sw', style: 'solid' },
      { from: 'ap', to: 'sw', label: 'V30', style: 'solid', labelDy: 10 },
      { from: 'sw', to: 'r1', label: 'ROAS Trunk', style: 'trunk', labelDy: -10 },
      { from: 'r1', to: 'dhcp', label: 'UDP 67', style: 'dashed', labelDy: -10 },
    ],
  },
  'real-lab-9': {
    badge: 'CDP/LLDP · MAC · ARP · Route',
    nodes: [
      { id: 'pc', x: 68, y: 65, label: 'PC-User', sub: 'Ping / ARP', kind: 'host' },
      { id: 'sw1', x: 202, y: 65, label: 'SW1', sub: 'lldp run · MAC', kind: 'switch' },
      { id: 'sw2', x: 342, y: 65, label: 'SW2', sub: 'Allowed V20', kind: 'switch' },
      { id: 'r1', x: 482, y: 65, label: 'R1-Edge', sub: 'no cdp (WAN)', kind: 'router' },
    ],
    edges: [
      { from: 'pc', to: 'sw1', style: 'solid' },
      { from: 'sw1', to: 'sw2', label: 'CDP/LLDP', style: 'trunk', labelDy: -10 },
      { from: 'sw2', to: 'r1', label: 'Trunk V20', style: 'trunk', labelDy: -10 },
    ],
  },
  'real-lab-10': {
    badge: 'Longest Prefix · AD 1/5 · fe80::2',
    nodes: [
      { id: 'l1', x: 68, y: 65, label: 'LAN-1', sub: '.1.0/24 · :1::', kind: 'host' },
      { id: 'r1', x: 202, y: 65, label: 'R1-Branch', sub: 'AD1 · AD5 · /32', kind: 'router' },
      { id: 'r2', x: 362, y: 65, label: 'R2-HQ', sub: 'fe80::2', kind: 'router' },
      { id: 'l2', x: 492, y: 65, label: 'LAN-2', sub: '.2.0/24 · .99/32', kind: 'server' },
    ],
    edges: [
      { from: 'l1', to: 'r1', style: 'solid' },
      { from: 'r1', to: 'r2', label: 'Primary + Backup', style: 'lacp', labelDy: -12 },
      { from: 'r2', to: 'l2', style: 'solid' },
    ],
  },
  'real-lab-11': {
    badge: 'OSPFv2 + OSPFv3 · Area 0',
    nodes: [
      { id: 'r1', x: 112, y: 34, label: 'R1 (1.1.1.1)', sub: 'DR Pri 200', kind: 'router' },
      { id: 'sw', x: 280, y: 34, label: 'SW-Broadcast', sub: 'DR / BDR', kind: 'switch' },
      { id: 'r2', x: 448, y: 34, label: 'R2 (2.2.2.2)', sub: 'BDR · Area 0', kind: 'router' },
      { id: 'r3', x: 280, y: 99, label: 'R3 (3.3.3.3)', sub: 'v2 + v3 · Passive', kind: 'router' },
    ],
    edges: [
      { from: 'r1', to: 'sw', style: 'solid' },
      { from: 'sw', to: 'r2', style: 'solid' },
      { from: 'r1', to: 'r3', label: 'P2P', style: 'trunk', labelDy: 8 },
      { from: 'r2', to: 'r3', label: 'P2P', style: 'trunk', labelDy: 8 },
    ],
  },
  'real-lab-12': {
    badge: 'SSHv2 · AAA Fallback · SCP/SFTP',
    nodes: [
      { id: 'adm', x: 78, y: 65, label: 'Admin-PC', sub: 'SSHv2 · TCP 22', kind: 'host' },
      { id: 'r1', x: 256, y: 65, label: 'R1-IOS', sub: 'AAA + Local', kind: 'router' },
      { id: 'aaa', x: 462, y: 34, label: 'AAA Server', sub: 'TACACS+ .99.50', kind: 'server' },
      { id: 'scp', x: 462, y: 96, label: 'SCP / SFTP', sub: 'Backup .99.60', kind: 'server' },
    ],
    edges: [
      { from: 'adm', to: 'r1', label: 'RSA 2048', style: 'tunnel', labelDy: -10 },
      { from: 'r1', to: 'aaa', label: 'TCP 49', style: 'solid', labelDy: -8 },
      { from: 'r1', to: 'scp', label: 'verify /md5', style: 'dashed', labelDy: 12 },
    ],
  },
  'real-lab-13': {
    badge: 'DNS 6 Records · IPsec ESP Tunnel',
    nodes: [
      { id: 'hq', x: 68, y: 65, label: 'LAN-HQ', sub: '.10.0/24 · DNS', kind: 'host' },
      { id: 'r1', x: 192, y: 65, label: 'HQ-R1', sub: '203.0.113.1', kind: 'router' },
      { id: 'r2', x: 370, y: 65, label: 'Branch-R2', sub: '198.51.100.2', kind: 'router' },
      { id: 'br', x: 492, y: 65, label: 'LAN-Branch', sub: '.20.0/24', kind: 'server' },
    ],
    edges: [
      { from: 'hq', to: 'r1', style: 'solid' },
      { from: 'r1', to: 'r2', label: 'IPsec ESP AES-256', style: 'tunnel', labelDy: -12 },
      { from: 'r2', to: 'br', style: 'solid' },
    ],
  },
  'real-lab-14': {
    badge: '5-Layer L2 Switch Hardening',
    nodes: [
      { id: 'usr', x: 84, y: 34, label: 'Fa0/1–12', sub: 'PortSec·Storm·RA', kind: 'host' },
      { id: 'prk', x: 84, y: 98, label: 'Fa0/13–24', sub: 'VLAN 999 shut', kind: 'host' },
      { id: 'sw', x: 284, y: 65, label: 'SW-ACC', sub: 'Snooping · DAI', kind: 'switch' },
      { id: 'gw', x: 476, y: 65, label: 'R1 / DHCP', sub: 'Gi0/1 TRUST', kind: 'router' },
    ],
    edges: [
      { from: 'usr', to: 'sw', label: 'Untrusted', style: 'dashed', labelDy: -9 },
      { from: 'prk', to: 'sw', label: 'Shutdown', style: 'solid', labelDy: 10 },
      { from: 'sw', to: 'gw', label: 'Trusted Uplink', style: 'trunk', labelDy: -10 },
    ],
  },
  'real-lab-15': {
    badge: 'NTP · Syslog · SNMPv3 · HITL AI',
    nodes: [
      { id: 'r1', x: 78, y: 34, label: 'R1-Core', sub: 'NTP · Syslog', kind: 'router' },
      { id: 'sw1', x: 78, y: 98, label: 'SW1-Dist', sub: 'SNMPv3 authPriv', kind: 'switch' },
      { id: 'noc', x: 282, y: 65, label: 'NOC Server', sub: '.99.80 · 123/514', kind: 'server' },
      { id: 'ai', x: 476, y: 65, label: 'AI Ops Flow', sub: 'Masked + HITL', kind: 'ai' },
    ],
    edges: [
      { from: 'r1', to: 'noc', label: 'SHA+AES128', style: 'tunnel', labelDy: -10 },
      { from: 'sw1', to: 'noc', label: 'Sev 0–4', style: 'solid', labelDy: 11 },
      { from: 'noc', to: 'ai', label: 'Human Review', style: 'dashed', labelDy: -10 },
    ],
  },
};

const LAB_COMMON_PITFALLS: Record<string, string[]> = {
  'real-lab-1': [
    'Npcap chưa cài đúng chế độ Admin hoặc thiếu quyền capture trên Linux (`wireshark` group) khiến Wireshark không hiển thị card Wi-Fi/Ethernet.',
    'Gõ nhầm cú pháp Capture Filter (`port 53`) vào ô Display Filter (`dns`) hoặc ngược lại — ô thanh màu xanh phía trên Wireshark là Display Filter.',
    'Khi chạy `arp -a` trên máy có nhiều card ảo (Docker/WSL/VMware), dễ nhìn nhầm bảng ARP của card ảo thay vì giao diện mạng đang có Default Gateway thật.',
  ],
  'real-lab-2': [
    'Gom LACP (`channel-group 1 mode active`) khi 2 đầu cổng lệch speed/duplex, native VLAN hoặc allowed VLAN khiến cổng rơi vào trạng thái `suspended (s)`.',
    'Quên bật lệnh `ip routing` trên Multilayer Switch Catalyst 3560 nên dù đã tạo SVI `interface vlan 10` và `vlan 20`, các VLAN vẫn không ping sang nhau được.',
    'Gõ lệnh `switchport trunk encapsulation dot1q` trên Switch IOS XE đời mới (Catalyst 3650/9300) bị báo lỗi vì dòng mới đã mặc định 802.1Q và bỏ hẳn ISL.',
  ],
  'real-lab-3': [
    'Kích hoạt `ip ospf 1 area 0` trước khi khai báo `router-id` cố định khiến Router tự lấy IP cổng vật lý làm RID — phải chạy `clear ip ospf process` mới nhận RID mới.',
    'Quên bật `standby 10 preempt` trên `HQ-R1`: khi `HQ-R1` phục hồi sau sự cố, `HQ-R2` vẫn giữ vai trò Active mãi thay vì trả lại cho `HQ-R1`.',
    'Đặt Administrative Distance của tuyến Floating Static nhỏ hơn OSPF (110) làm lưu lượng chạy nhầm qua đường WAN dự phòng ngay cả khi đường chính đang UP.',
  ],
  'real-lab-4': [
    'Quên gắn `ip nat inside` / `ip nat outside` đúng chiều trên các cổng khiến `show ip nat translations` luôn rỗng dù ACL NAT đã viết đúng.',
    'Đặt dòng `deny ip` lên trước 2 dòng `permit tcp ... eq 80/443` trong Named Extended ACL `GUEST_IN`, khiến máy Khách bị chặn luôn Web Server nội bộ.',
    'Quên thêm tuyến tĩnh trên `ISP-R2` trỏ địa chỉ Static NAT (`203.0.113.10/32`) về `EDGE-R1`, hoặc quên `ip dhcp snooping trust` trên cổng uplink của `ACC-SW1`.',
  ],
  'real-lab-5': [
    'Khai báo sai `ansible_network_os: ios` thay vì FQCN chuẩn mới `cisco.ios.ios` (hoặc thiếu `ansible_connection: ansible.netcommon.network_cli`), khiến Playbook lỗi module.',
    'Thiếu thư viện SSH (`paramiko` hoặc `ansible-pylibssh`) trong cùng môi trường Python chạy `ansible-playbook`, hoặc chưa chạy `ansible-galaxy collection install cisco.ios`.',
    'Bị chặn SSH Host Key Checking lần đầu kết nối tới Sandbox (cần đặt `host_key_checking = False` trong `ansible.cfg` lab) hoặc lưu nhầm mật khẩu chữ rõ vào Git.',
  ],
  'real-lab-6': [
    'Chọn sai tốc độ Baud (115200 thay vì 9600 8-N-1) hoặc bật Flow Control XON/XOFF trên PuTTY/Tera Term làm màn hình Console toàn ký tự rác hoặc không gõ được.',
    'Chỉ chỉnh `duplex auto` ở một đầu trong khi đầu đối diện vẫn ép cứng `duplex full`, khiến liên kết tiếp tục tăng Late Collisions và Input/CRC errors.',
    'Quên chạy `copy running-config startup-config` sau khi hoàn tất cấu hình — khi mất điện hoặc `reload` Switch sẽ mất sạch thiết lập.',
  ],
  'real-lab-7': [
    'Chia VLSM từ phòng ban nhỏ trước rồi mới tới phòng ban lớn dẫn đến chia lệch ranh giới block-size và gặp lỗi `% overlaps with` trên Router.',
    'Quên bật `ipv6 unicast-routing` trên R1: Router không gửi gói Router Advertisement (RA) nên các PC bật Auto Config không bao giờ nhận được địa chỉ IPv6 SLAAC.',
    'Tính tay Modified EUI-64 quên đảo bit thứ 7 (U/L bit) của byte đầu địa chỉ MAC sau khi chèn `FF:FE` vào giữa.',
  ],
  'real-lab-8': [
    'Đặt nhầm `ip helper-address 10.10.99.10` trên cổng hướng về DHCP Server thay vì trên cổng/subinterface hướng về Client VLAN 10 & VLAN 30.',
    'Quên chạy `no shutdown` trên cổng vật lý cha (`GigabitEthernet0/0`) khi cấu hình subinterface Router-on-a-Stick (`Gi0/0.10`, `Gi0/0.30`), làm cả 2 subinterface bị down.',
    'DHCP Server chưa cấu hình Default Gateway `10.10.99.1`, khiến Server nhận được gói DHCP Discover từ Relay nhưng không biết đường gửi DHCP Offer quay lại.',
  ],
  'real-lab-9': [
    'Chạy `show lldp neighbors` thấy trống trơn vì trên Cisco IOS mặc định CDP bật nhưng LLDP tắt — bắt buộc phải chạy lệnh toàn cục `lldp run` trước.',
    'Quên từ khóa `add` khi chạy `switchport trunk allowed vlan 20` (thay vì `allowed vlan add 20`), vô tình xóa sạch toàn bộ các VLAN hiện hữu trên đường Trunk!',
    'Gán cổng vào `switchport access vlan 20` nhưng VLAN 20 chưa được tạo hoặc đang bị `shutdown` trong VLAN database khiến cổng không chuyển tiếp frame.',
  ],
  'real-lab-10': [
    'Gõ `ipv6 route 2001:db8:2::/64 fe80::2` thiếu cổng ra (`GigabitEthernet0/0`): IOS báo lỗi ngay vì địa chỉ Link-Local `fe80::` bắt buộc phải kèm exit-interface.',
    'Chỉ cấu hình Static Route một chiều từ R1 sang R2 mà quên tuyến quay về trên R2, khiến lệnh Ping báo `Request timed out` dù gói đi đã tới đích.',
    'Nhầm lẫn quy tắc chọn đường của Router: Longest Prefix Match (`/32` thắng `/24`) LUÔN được xét trước Administrative Distance và Metric.',
  ],
  'real-lab-11': [
    'Chỉ chỉnh `auto-cost reference-bandwidth 10000` trên R1 mà quên chỉnh đồng bộ trên R2 và R3, gây tính toán cost bất đối xứng và chọn đường vòng thiếu tối ưu.',
    'Quên khai báo `router-id` 32-bit trong `ipv6 router ospf 1` trên Router thuần IPv6 (không có địa chỉ IPv4), khiến tiến trình OSPFv3 không thể khởi động.',
    'Đặt một đầu link là `ip ospf network point-to-point` trong khi đầu kia giữ mặc định `broadcast` — hai Router vẫn lên `FULL` nhưng KHÔNG cài route OSPF vào bảng định tuyến!',
  ],
  'real-lab-12': [
    'Sinh khóa RSA chỉ dùng độ dài `512` bit nên `ip ssh version 2` bị từ chối (Cisco IOS yêu cầu tối thiểu 768 bit, chuẩn khuyến nghị 2048 bit), hoặc quên khai báo `ip domain-name` trước đó.',
    'Gõ `aaa authentication login default group tacacs+` mà quên từ khóa `local` ở cuối — ngay khi AAA Server sập, quản trị viên sẽ bị khóa hoàn toàn ngoài Router!',
    'Quên `transport input ssh` (để mặc định `all` vẫn hở Telnet) hoặc quên `ip scp server enable` khiến sao lưu qua SCP thất bại.',
  ],
  'real-lab-13': [
    'Lệch chỉ 1 trong 5 tham số HAGLE (Encryption, Hash, Auth, DH Group, Lifetime) giữa HQ-R1 và Branch-R2 làm IKE Phase 1 không bao giờ đạt `QM_IDLE`.',
    'ACL `VPN_TRAFFIC` hai đầu không đối xứng (mirror) hoặc quên chèn dòng `deny` NAT Exemption ở đầu ACL NAT khiến gói tin VPN bị dịch NAT trước khi vào hầm IPsec.',
    'Khi kiểm tra bản ghi DNS bằng `nslookup`, nhận nhầm kết quả từ cache cũ của DNS resolver hoặc quên chỉ định `-type=PTR` / `-type=MX` tường minh.',
  ],
  'real-lab-14': [
    'Bật `ip dhcp snooping` nhưng quên `no ip dhcp snooping information option` (Option 82), làm Router/DHCP Relay loại bỏ gói DHCP Discover có trường `giaddr = 0.0.0.0`.',
    'Bật Dynamic ARP Inspection (`ip arp inspection vlan 10`) mà quên tạo `arp access-list` cho các máy chủ/máy in dùng IP tĩnh (không nằm trong DHCP Snooping Binding Table).',
    'Chạy `switchport port-security` trên cổng vẫn đang ở chế độ mặc định `dynamic auto` thay vì chuyển rõ sang `switchport mode access` trước.',
  ],
  'real-lab-15': [
    'Hiểu nhầm mức độ Severity: cấu hình `logging trap warnings` (mức 4) sẽ gửi toàn bộ mức 0–4, còn đặt `debugging` (mức 7) trên mạng production dễ gây nghẽn băng thông và tăng CPU.',
    'Quên cấu hình `logging source-interface` khiến địa chỉ nguồn của bản tin Syslog thay đổi theo từng đường WAN, làm khó gom log theo thiết bị trên NOC Server.',
    'Tạo user SNMPv3 `authPriv` với mật khẩu xác thực/mã hóa ngắn hơn 8 ký tự hoặc nhập sai tên group `NOC_RO` khiến thiết bị từ chối lệnh hoặc NMS không poll được.',
  ],
};

function getNodePalette(kind: TopoNodeKind): { fill: string; stroke: string; dot: string; dash?: string } {
  switch (kind) {
    case 'router':
      return { fill: 'var(--accent-blue-soft)', stroke: 'var(--accent-blue)', dot: 'var(--accent-blue)' };
    case 'switch':
      return { fill: 'var(--status-ok-soft)', stroke: 'var(--status-ok)', dot: 'var(--status-ok)' };
    case 'server':
      return { fill: 'var(--status-warn-soft)', stroke: 'var(--status-warn)', dot: 'var(--status-warn)' };
    case 'cloud':
      return { fill: 'var(--shell-bg)', stroke: 'var(--fg-muted)', dot: 'var(--fg-muted)', dash: '4 3' };
    case 'ap':
      return { fill: 'var(--accent-blue-soft)', stroke: '#06b6d4', dot: '#06b6d4' };
    case 'ai':
      return { fill: 'var(--accent-blue-soft)', stroke: '#8b5cf6', dot: '#8b5cf6' };
    default:
      return { fill: 'var(--shell-bg)', stroke: 'var(--hairline-strong)', dot: 'var(--fg-muted)' };
  }
}

function LabTopologySvg({ lab }: { lab: PracticalLabProject }) {
  const spec: LabDiagramSpec = LAB_DIAGRAMS[lab.id] ?? {
    badge: lab.code,
    nodes: [
      { id: 'n1', x: 100, y: 65, label: 'Client / Host', sub: lab.objectiveCodes[0] ?? 'LAN', kind: 'host' },
      { id: 'n2', x: 280, y: 65, label: 'Switch / Router', sub: lab.code, kind: 'router' },
      { id: 'n3', x: 460, y: 65, label: 'Target / Server', sub: 'Verify', kind: 'server' },
    ],
    edges: [
      { from: 'n1', to: 'n2', style: 'solid' },
      { from: 'n2', to: 'n3', style: 'trunk' },
    ],
  };

  const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));

  return (
    <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)] p-2">
      <svg
        viewBox="0 0 560 130"
        role="img"
        aria-label={`Sơ đồ mạng ${lab.code}: ${lab.title}`}
        className="w-full h-auto block"
      >
        {/* Subtle background grid dots */}
        <defs>
          <pattern id={`grid-${lab.id}`} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.8" fill="var(--hairline-strong)" opacity="0.55" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="560" height="130" rx="8" fill={`url(#grid-${lab.id})`} />

        {/* Top-right compact badge */}
        <text
          x="550"
          y="13"
          textAnchor="end"
          fontSize="8"
          fontFamily="JetBrains Mono, monospace"
          fill="var(--fg-muted)"
        >
          {spec.badge}
        </text>

        {/* Edges */}
        {spec.edges.map((edge, idx) => {
          const a = nodeMap.get(edge.from);
          const b = nodeMap.get(edge.to);
          if (!a || !b) return null;

          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2 + (edge.labelDy ?? -9);
          const style = edge.style ?? 'solid';

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) * 2.8;
          const ny = (dx / len) * 2.8;

          return (
            <g key={idx}>
              {style === 'lacp' ? (
                <>
                  <line
                    x1={a.x + nx}
                    y1={a.y + ny}
                    x2={b.x + nx}
                    y2={b.y + ny}
                    stroke="var(--status-ok)"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <line
                    x1={a.x - nx}
                    y1={a.y - ny}
                    x2={b.x - nx}
                    y2={b.y - ny}
                    stroke="var(--status-ok)"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </>
              ) : style === 'tunnel' ? (
                <>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="var(--accent-blue)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    opacity="0.16"
                  />
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="var(--accent-blue)"
                    strokeWidth="1.9"
                    strokeDasharray="5 3"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={
                    style === 'trunk'
                      ? 'var(--status-ok)'
                      : style === 'console'
                        ? '#38bdf8'
                        : style === 'dashed'
                          ? 'var(--status-warn)'
                          : 'var(--hairline-strong)'
                  }
                  strokeWidth={style === 'trunk' ? 2.2 : 1.8}
                  strokeDasharray={
                    style === 'dashed' ? '5 3.5' : style === 'console' ? '3 3' : undefined
                  }
                  strokeLinecap="round"
                />
              )}

              {edge.label && (() => {
                const pillW = Math.max(40, edge.label.length * 4.9 + 10);
                return (
                  <g>
                    <rect
                      x={mx - pillW / 2}
                      y={my - 7}
                      width={pillW}
                      height={13}
                      rx="4"
                      fill="var(--bg)"
                      stroke="var(--hairline)"
                      strokeWidth="0.8"
                    />
                    <text
                      x={mx}
                      y={my + 2.5}
                      textAnchor="middle"
                      fontSize="7.8"
                      fontFamily="JetBrains Mono, monospace"
                      fill="var(--fg-muted)"
                    >
                      {edge.label}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        })}

        {/* Nodes */}
        {spec.nodes.map((node) => {
          const pal = getNodePalette(node.kind);
          const maxChars = Math.max(node.label.length, (node.sub ?? '').length * 0.85);
          const w = Math.max(82, Math.min(126, Math.round(maxChars * 5.8 + 24)));
          const h = node.sub ? 34 : 24;
          const x0 = node.x - w / 2;
          const y0 = node.y - h / 2;

          return (
            <g key={node.id}>
              <rect
                x={x0}
                y={y0}
                width={w}
                height={h}
                rx={node.kind === 'cloud' ? 14 : 9}
                fill="var(--bg)"
              />
              <rect
                x={x0}
                y={y0}
                width={w}
                height={h}
                rx={node.kind === 'cloud' ? 14 : 9}
                fill={pal.fill}
                stroke={pal.stroke}
                strokeWidth="1.35"
                strokeDasharray={pal.dash}
              />
              <circle cx={x0 + 10} cy={node.y - (node.sub ? 5 : 0)} r="3.2" fill={pal.dot} />
              <text
                x={x0 + 18}
                y={node.y - (node.sub ? 2 : -3)}
                fontSize="9.2"
                fontWeight="600"
                fontFamily="Be Vietnam Pro, ui-sans-serif, sans-serif"
                fill="var(--fg)"
              >
                {node.label}
              </text>
              {node.sub && (
                <text
                  x={x0 + 10}
                  y={node.y + 10.5}
                  fontSize="7.6"
                  fontFamily="JetBrains Mono, monospace"
                  fill="var(--fg-muted)"
                >
                  {node.sub}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function renderInlineCode(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-[5px] border border-[var(--hairline)] bg-[var(--control-soft)] px-1.5 py-0.5 font-mono text-[0.88em] text-[var(--accent-blue)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function PracticalLabsView() {
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>('all');
  const [expandedCode, setExpandedCode] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useState<StudyProgressState | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
    const handler = () => setProgress(loadProgress());
    window.addEventListener('ccna-progress-updated', handler);
    return () => window.removeEventListener('ccna-progress-updated', handler);
  }, []);

  const filteredLabs = useMemo(() => {
    if (domainFilter === 'all') return PRACTICAL_LABS;
    return PRACTICAL_LABS.filter((l) => l.domainId === domainFilter);
  }, [domainFilter]);

  const completedLabsCount = useMemo(() => {
    if (!progress) return 0;
    return PRACTICAL_LABS.filter((lab) => {
      const done = progress.practicalLabSteps?.[lab.id] ?? [];
      return lab.steps.every((s) => done.includes(s.id));
    }).length;
  }, [progress]);

  const handleToggleStep = (labId: string, stepId: string) => {
    const next = togglePracticalLabStep(labId, stepId);
    setProgress(next);
  };

  return (
    <div className="space-y-8">
      {/* Optional callout & filter strip */}
      <div className="rbp-shell">
        <div className="rbp-inner p-5 sm:p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                <Sparkles className="h-3 w-3" /> OPTIONAL · KHÔNG BẮT BUỘC
              </span>
              <span className="font-mono text-xs text-muted tabular-nums">
                Đã hoàn thành trọn vẹn: <strong className="text-ink">{completedLabsCount}/{PRACTICAL_LABS.length}</strong> dự án
              </span>
            </div>
            <p className="text-sm text-muted max-w-2xl">
              Các bài lab tổng hợp này mô phỏng công việc thực tế ngoài doanh nghiệp (ghép nhiều mục tiêu cùng lúc). Bạn có thể bỏ qua nếu đang ôn gấp, hoặc làm thêm sau mỗi Domain để tay nghề cấu hình &amp; troubleshoot vững chắc như kỹ sư thật.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setDomainFilter('all')}
              className={`rounded-[8px] px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                domainFilter === 'all'
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Tất cả ({PRACTICAL_LABS.length})
            </button>
            {DOMAINS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDomainFilter(d.id)}
                className={`rounded-[8px] px-2.5 py-1.5 font-mono text-xs font-medium cursor-pointer transition-colors ${
                  domainFilter === d.id
                    ? 'bg-[var(--fg)] text-[var(--bg)]'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {d.id === 'stage-0' ? 'GĐ 0' : `D${d.code.split('.')[0]}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lab Cards */}
      <div className="space-y-6">
        {filteredLabs.map((lab) => {
          const doneSteps = progress?.practicalLabSteps?.[lab.id] ?? [];
          const doneCount = lab.steps.filter((s) => doneSteps.includes(s.id)).length;
          const allDone = doneCount === lab.steps.length;
          const showCode = Boolean(expandedCode[lab.id]);
          const pitfalls = LAB_COMMON_PITFALLS[lab.id] ?? [
            'Kiểm tra trạng thái Layer 1/Layer 2 (`show ip interface brief`) trước khi nghi ngờ lỗi định tuyến.',
            'Luôn lưu cấu hình bằng `copy running-config startup-config` sau khi kiểm chứng thông mạng.',
          ];

          return (
            <article key={lab.id} className="rbp-shell-lg">
              <div className="rbp-inner-lg p-6 sm:p-8 space-y-6">
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--hairline)] pb-5">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-[6px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2 py-0.5 font-mono font-semibold text-[var(--accent-blue)]">
                        {lab.code}
                      </span>
                      <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--control-soft)] px-2 py-0.5 font-mono text-[11px] text-muted">
                        Optional
                      </span>
                      <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--control-soft)] px-2 py-0.5 text-[11px] text-ink">
                        {lab.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
                        <Clock className="h-3 w-3" /> ~{lab.estimatedMinutes} phút
                      </span>
                      <span className="font-mono text-[11px] text-muted">
                        Mục tiêu: {lab.objectiveCodes.join(', ')}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-ink">
                      {renderInlineCode(lab.title)}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted">{renderInlineCode(lab.scenario)}</p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-[9px] border px-3 py-1 font-mono text-xs font-medium tabular-nums ${
                        allDone
                          ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                          : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted'
                      }`}
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      {doneCount}/{lab.steps.length} bước
                    </span>
                    <div className="flex flex-wrap justify-end gap-1.5 text-[11px] font-mono text-muted">
                      {lab.tools.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2 py-0.5"
                        >
                          <Wrench className="h-2.5 w-2.5" /> {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Inline SVG Topology Diagram + Interactive Checklist */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 space-y-3">
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Sơ đồ &amp; Thiết bị cần dựng
                      </div>
                      <LabTopologySvg lab={lab} />
                      <ul className="space-y-2 text-xs leading-relaxed text-ink/90">
                        {lab.topologySummary.map((line, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-blue)]" />
                            <span>{renderInlineCode(line)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-[14px] border border-emerald-500/25 bg-[var(--status-ok-soft)]/50 p-4 space-y-2">
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--status-ok)]">
                        Tiêu chí đạt (Acceptance Criteria)
                      </div>
                      <ul className="space-y-1.5 text-xs leading-relaxed text-ink/90">
                        {lab.acceptanceCriteria.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-ok)]" />
                            <span>{renderInlineCode(item)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Collapsible Common Pitfalls (<details> without links or headings inside) */}
                    <details className="group rounded-[14px] border border-amber-500/30 bg-[var(--status-warn-soft)]/45 px-4 py-3 text-xs">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold text-ink select-none [&::-webkit-details-marker]:hidden">
                        <span className="inline-flex items-center gap-1.5 text-[var(--status-warn)]">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          Lỗi thường gặp khi dựng lab này
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-open:rotate-180" />
                      </summary>
                      <ul className="mt-2.5 space-y-2 border-t border-amber-500/20 pt-2.5 leading-relaxed text-ink/90">
                        {pitfalls.map((pitfall, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-warn)]" />
                            <span>{renderInlineCode(pitfall)}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </div>

                  <div className="lg:col-span-7 space-y-3">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Các bước thực hiện (Bấm đánh dấu để tự lưu tiến độ)
                    </div>
                    <div className="space-y-2">
                      {lab.steps.map((step, idx) => {
                        const checked = doneSteps.includes(step.id);
                        return (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => handleToggleStep(lab.id, step.id)}
                            className={`w-full rounded-[12px] border p-3.5 text-left transition-colors cursor-pointer flex items-start gap-3 ${
                              checked
                                ? 'border-emerald-500/35 bg-[var(--status-ok-soft)]/60'
                                : 'border-[var(--hairline)] bg-[var(--shell-bg)] hover:border-[var(--hairline-strong)]'
                            }`}
                          >
                            {checked ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]" />
                            ) : (
                              <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                            )}
                            <div className="space-y-0.5">
                              <div className="text-sm font-medium text-ink">
                                <span className="mr-1.5 font-mono text-xs text-[var(--accent-blue)]">
                                  0{idx + 1}.
                                </span>
                                <span className={checked ? 'line-through opacity-75' : ''}>
                                  {renderInlineCode(step.title)}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-muted">
                                {renderInlineCode(step.detail)}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Collapsible Config/Playbook & Verification Commands */}
                <div className="border-t border-[var(--hairline)] pt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    aria-expanded={showCode}
                    onClick={() =>
                      setExpandedCode((prev) => ({ ...prev, [lab.id]: !prev[lab.id] }))
                    }
                    className="rbp-btn-secondary h-9 rounded-[10px] px-4 text-xs"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    {showCode ? 'Ẩn cấu hình gợi ý & lệnh verify' : 'Xem cấu hình mẫu & lệnh kiểm chứng'}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${showCode ? 'rotate-180' : ''}`}
                    />
                  </button>

                  <a
                    href={withBase(`/lessons/${lab.relatedLessonSlug}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-blue)] hover:underline"
                  >
                    <Terminal className="h-3.5 w-3.5" /> Mở bài lý thuyết gốc liên quan →
                  </a>
                </div>

                {showCode && (
                  <div className="grid gap-4 lg:grid-cols-2 pt-1">
                    <div className="space-y-1.5">
                      <div className="font-mono text-xs text-muted">
                        {renderInlineCode(lab.starterSnippetLabel)}
                      </div>
                      <CiscoCliBlock code={lab.starterSnippet} />
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-mono text-xs text-muted">Lệnh xác minh (Verification)</div>
                      <CiscoCliBlock code={lab.verificationCommands} />
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
