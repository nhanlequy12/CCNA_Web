import type { DomainId } from '@/data/blueprint';
import {
  evaluateLink,
  simulatePing,
  type CableType,
  type SimDevice,
  type SimLink,
} from '@/lib/packetEngine';

export type ScenarioDifficulty = 'Cơ bản' | 'Trung cấp' | 'Thử thách';

export interface ScenarioGoal {
  id: string;
  label: string;
  check: (devices: SimDevice[], links: SimLink[], autoMdix: boolean) => boolean;
}

export interface PacketScenario {
  id: string;
  domainId: DomainId | 'sandbox';
  objectiveRef: string;
  badge: string;
  title: string;
  subtitle: string;
  difficulty?: ScenarioDifficulty;
  autoMdixDefault: boolean;
  hint: string;
  hints?: string[];
  solutionConfig?: string;
  defaultPing?: { fromDeviceId: string; targetIp: string };
  devices: SimDevice[];
  links: SimLink[];
  goals: ScenarioGoal[];
}

export interface SandboxPreset {
  id: string;
  label: string;
  description: string;
  autoMdixDefault: boolean;
  defaultPing?: { fromDeviceId: string; targetIp: string };
  devices: SimDevice[];
  links: SimLink[];
}

function hasUpLinkBetween(
  aId: string,
  bId: string,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean,
  cable?: CableType
): boolean {
  return links.some((l) => {
    const matchPair =
      (l.fromDeviceId === aId && l.toDeviceId === bId) ||
      (l.fromDeviceId === bId && l.toDeviceId === aId);
    if (!matchPair) return false;
    if (cable && l.cable !== cable) return false;
    const ev = evaluateLink(l, devices, autoMdix);
    return ev.status === 'up' || ev.status === 'console-ok';
  });
}

function countUpLinksBetween(
  aId: string,
  bId: string,
  devices: SimDevice[],
  links: SimLink[],
  autoMdix: boolean
): number {
  return links.filter((l) => {
    const matchPair =
      (l.fromDeviceId === aId && l.toDeviceId === bId) ||
      (l.fromDeviceId === bId && l.toDeviceId === aId);
    if (!matchPair) return false;
    return evaluateLink(l, devices, autoMdix).status === 'up';
  }).length;
}

export const PACKET_SCENARIOS: PacketScenario[] = [
  /* ===================== GIAI ĐOẠN 0 ===================== */
  {
    id: 's0-lan-basic',
    domainId: 'stage-0',
    objectiveRef: '0.3 · 0.5',
    badge: 'GĐ 0 · LAN cơ bản',
    title: 'Đấu dây mạng LAN văn phòng (PC ↔ Switch)',
    subtitle:
      'Chọn cáp thẳng (Straight-Through), nối PC-1 và PC-2 vào Switch SW-1, rồi chạy Ping kiểm tra 2 máy thông mạng nội bộ.',
    difficulty: 'Cơ bản',
    autoMdixDefault: false,
    hint: 'Chọn "Cáp thẳng" → bấm PC-1 (Fa0) → bấm SW-1 (Fa0/1). Nối tương tự PC-2 (Fa0) → SW-1 (Fa0/2). Sau đó bấm "Chạy Ping".',
    hints: [
      'PC và Switch là 2 nhóm thiết bị khác nhau (MDI ↔ MDI-X), nên chuẩn Ethernet IEEE 802.3 yêu cầu dùng Cáp thẳng (Straight-Through) khi Auto-MDIX tắt.',
      'Dùng công cụ "Cáp thẳng" cắm từ cổng đồng RJ-45 (Fa0) của từng PC vào các cổng Access RJ-45 (Fa0/1, Fa0/2) trên SW-1 — tránh cắm nhầm vào cổng Console hoặc SFP.',
      'Bước 1: Chọn "Cáp thẳng" → bấm PC-1 chọn Fa0 → bấm SW-1 chọn Fa0/1. Bước 2: Bấm PC-2 chọn Fa0 → bấm SW-1 chọn Fa0/2. Bước 3: Kiểm tra 2 sợi đều báo đèn xanh rồi bấm "Chạy Ping" từ PC-1 → 192.168.10.12.',
    ],
    solutionConfig: `! 1. Đấu dây vật lý (Auto-MDIX = OFF)
!    PC-1 (Fa0) <-- Cáp thẳng --> SW-1 (Fa0/1)
!    PC-2 (Fa0) <-- Cáp thẳng --> SW-1 (Fa0/2)
!
! 2. Kiểm chứng bằng CLI trên SW-1 và PC-1
SW-1> enable
SW-1# show ip interface brief
SW-1# show mac address-table
!
! Trên PC-1 (Command Prompt):
C:\\Users\\Admin> ipconfig
C:\\Users\\Admin> ping 192.168.10.12`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '192.168.10.12' },
    devices: [
      {
        id: 'pc1',
        name: 'PC-1',
        kind: 'pc',
        x: 150,
        y: 300,
        gateway: '192.168.10.1',
        ports: [
          { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.11', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'rs232', name: 'RS-232', media: 'rs232', adminUp: true },
        ],
      },
      {
        id: 'sw1',
        name: 'SW-1 (2960)',
        kind: 'switch',
        x: 410,
        y: 130,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (SFP)', media: 'sfp', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'pc2',
        name: 'PC-2',
        kind: 'pc',
        x: 670,
        y: 300,
        gateway: '192.168.10.1',
        ports: [
          { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.12', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'rs232', name: 'RS-232', media: 'rs232', adminUp: true },
        ],
      },
    ],
    links: [],
    goals: [
      { id: 'g1', label: 'Nối PC-1 ↔ SW-1 bằng cáp thẳng (đèn xanh)', check: (d, l, m) => hasUpLinkBetween('pc1', 'sw1', d, l, m, 'straight') },
      { id: 'g2', label: 'Nối PC-2 ↔ SW-1 bằng cáp thẳng (đèn xanh)', check: (d, l, m) => hasUpLinkBetween('pc2', 'sw1', d, l, m, 'straight') },
      { id: 'g3', label: 'PC-1 ping thông PC-2 (192.168.10.12)', check: (d, l, m) => simulatePing('pc1', '192.168.10.12', d, l, m).ok },
    ],
  },
  {
    id: 's0-inter-network',
    domainId: 'stage-0',
    objectiveRef: '0.4 · 0.6',
    badge: 'GĐ 0 · Liên mạng',
    title: 'Đi 1 hệ thống hoàn chỉnh: PC → Switch → Router → Server',
    subtitle:
      'Đấu dây qua Router R1, bật cổng Router (no shutdown), đặt Default Gateway trên PC-NhânViên và ping xuyên subnet tới Web-Server.',
    difficulty: 'Cơ bản',
    autoMdixDefault: false,
    hint: '1) Nối SW-VănPhòng ↔ R1 (Gi0/0) bằng Cáp thẳng. 2) Nối R1 (Gi0/1) ↔ Web-Server (Fa0) bằng Cáp chéo. 3) Bấm vào R1 bật "ON (up)" cho Gi0/0 & Gi0/1. 4) Bấm PC-NhânViên điền Default Gateway = 192.168.10.1.',
    hints: [
      'Để đi từ mạng 192.168.10.0/24 sang 192.168.20.0/24, cần hoàn thiện 3 lớp: đấu đúng cáp tới Router R1, bật các cổng Router đang ở trạng thái shutdown, và khai báo Default Gateway cho PC.',
      'Chú ý chuẩn cáp: Switch ↔ Router dùng Cáp thẳng (Gi0/0), còn Router ↔ Server cùng nhóm MDI nên dùng Cáp chéo (Gi0/1 ↔ Fa0). Cổng Router mặc định tắt (administratively down) cần lệnh "no shutdown".',
      '1) Nối SW-VănPhòng (Fa0/24) ↔ R1 (Gi0/0) bằng Cáp thẳng. 2) Nối R1 (Gi0/1) ↔ Web-Server (Fa0) bằng Cáp chéo. 3) Vào R1 bật ON (up) cả Gi0/0 và Gi0/1. 4) Bấm PC-NhânViên điền Default Gateway = 192.168.10.1 rồi Ping 192.168.20.50.',
    ],
    solutionConfig: `! 1. Đấu dây vật lý
!    SW-VănPhòng (Fa0/24) <-- Cáp thẳng --> R1 (Gi0/0)
!    R1 (Gi0/1)           <-- Cáp chéo  --> Web-Server (Fa0)
!
! 2. Bật cổng trên R1 (Cisco IOS)
R1> enable
R1# configure terminal
R1(config)# interface gi0/0
R1(config-if)# no shutdown
R1(config-if)# interface gi0/1
R1(config-if)# no shutdown
R1(config-if)# end
R1# show ip route
!
! 3. Cấu hình trên PC-NhânViên (tab Cấu hình):
!    Default Gateway = 192.168.10.1`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '192.168.20.50' },
    devices: [
      {
        id: 'pc1',
        name: 'PC-NhânViên',
        kind: 'pc',
        x: 105,
        y: 270,
        gateway: '',
        ports: [
          { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.10', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'rs232', name: 'RS-232', media: 'rs232', adminUp: true },
        ],
      },
      {
        id: 'sw1',
        name: 'SW-VănPhòng',
        kind: 'switch',
        x: 295,
        y: 270,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (SFP)', media: 'sfp', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'r1',
        name: 'R1 (ISR 2911)',
        kind: 'router',
        x: 500,
        y: 135,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: false, ip: '192.168.10.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: false, ip: '192.168.20.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/2', name: 'Gi0/2 (SFP)', media: 'sfp', adminUp: false, ip: '', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'srv1',
        name: 'Web-Server',
        kind: 'server',
        x: 705,
        y: 270,
        gateway: '192.168.20.1',
        ports: [
          { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.20.50', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0', name: 'Gi0 (SFP)', media: 'sfp', adminUp: true, duplex: 'auto' },
        ],
      },
    ],
    links: [{ id: 's0-l1', cable: 'straight', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/1' }],
    goals: [
      { id: 'g1', label: 'Nối SW-VănPhòng ↔ R1 (Gi0/0) cáp thẳng & bật no shutdown', check: (d, l, m) => hasUpLinkBetween('sw1', 'r1', d, l, m, 'straight') },
      { id: 'g2', label: 'Nối R1 (Gi0/1) ↔ Web-Server cáp chéo & bật no shutdown', check: (d, l, m) => hasUpLinkBetween('r1', 'srv1', d, l, m, 'crossover') },
      { id: 'g3', label: 'Đặt Default Gateway 192.168.10.1 trên PC-NhânViên', check: (d) => d.find((x) => x.id === 'pc1')?.gateway?.trim() === '192.168.10.1' },
      { id: 'g4', label: 'Ping xuyên Router PC-NhânViên → Web-Server (192.168.20.50)', check: (d, l, m) => simulatePing('pc1', '192.168.20.50', d, l, m).ok },
    ],
  },

  /* ===================== DOMAIN 1 ===================== */
  {
    id: 'd1-4-cables',
    domainId: 'domain-1',
    objectiveRef: '1.1',
    badge: 'D1.1 · 4 loại cáp',
    title: 'Đấu chuẩn 4 loại dây (Thẳng · Chéo · Quang SFP · Console)',
    subtitle:
      'Auto-MDIX đang TẮT — cắm nhầm loại cáp đèn báo ĐỎ ngay. Thực hành đấu đúng dây Console xanh, Quang SFP, Cáp chéo và Cáp thẳng.',
    difficulty: 'Cơ bản',
    autoMdixDefault: false,
    hint: 'Console: Laptop (RS-232) ↔ R1 (Console). Cáp quang: SW-Core (Gi0/1 SFP) ↔ SW-Access (Gi0/1 SFP). Cáp thẳng: SW-Core ↔ R1 (Gi0/0) và PC-Staff ↔ SW-Access.',
    hints: [
      'Phân loại 3 tuyến vật lý khác nhau: dây quản trị nối tiếp (Console), đường trục quang tốc độ cao giữa 2 Switch (SFP Fiber), và dây đồng Ethernet nối thiết bị khác nhóm (Straight-Through).',
      'Cáp Console cắm giữa RS-232 và Console (màu xanh dương). Cáp quang chỉ cắm được vào cổng SFP (Gi0/1). Cáp thẳng dùng cho SW-Core ↔ R1-Core và PC-Staff ↔ SW-Access.',
      '1) Cáp Console: Laptop-Admin (RS-232) ↔ R1-Core (Console). 2) Cáp quang: SW-Core (Gi0/1 SFP) ↔ SW-Access (Gi0/1 SFP). 3) Cáp thẳng: SW-Core (Fa0/24) ↔ R1-Core (Gi0/0) và PC-Staff (Fa0) ↔ SW-Access (Fa0/1). 4) Ping 10.0.0.1 từ PC-Staff.',
    ],
    solutionConfig: `! Đấu chuẩn 4 tuyến cáp (Auto-MDIX = OFF):
! 1. Console Rollover: Laptop-Admin (RS-232) <-> R1-Core (Console)
! 2. Fiber Optic SFP:  SW-Core (Gi0/1 SFP)   <-> SW-Access (Gi0/1 SFP)
! 3. Straight-Through: SW-Core (Fa0/24)      <-> R1-Core (Gi0/0)
! 4. Straight-Through: PC-Staff (Fa0)        <-> SW-Access (Fa0/1)
!
! Xác minh trên R1-Core:
R1-Core> enable
R1-Core# show ip interface brief
R1-Core# show arp`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '10.0.0.1' },
    devices: [
      {
        id: 'lap1',
        name: 'Laptop-Admin',
        kind: 'laptop',
        x: 135,
        y: 115,
        ports: [
          { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'rs232', name: 'RS-232', media: 'rs232', adminUp: true },
        ],
      },
      {
        id: 'r1',
        name: 'R1-Core',
        kind: 'router',
        x: 385,
        y: 115,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '10.0.0.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: false, ip: '', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'sw1',
        name: 'SW-Core',
        kind: 'switch',
        x: 385,
        y: 280,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (SFP)', media: 'sfp', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'sw2',
        name: 'SW-Access',
        kind: 'switch',
        x: 615,
        y: 280,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (SFP)', media: 'sfp', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'pc1',
        name: 'PC-Staff',
        kind: 'pc',
        x: 695,
        y: 115,
        gateway: '10.0.0.1',
        ports: [
          { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.0.0.50', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'rs232', name: 'RS-232', media: 'rs232', adminUp: true },
        ],
      },
    ],
    links: [],
    goals: [
      { id: 'g1', label: 'Cắm cáp Console xanh: Laptop-Admin ↔ R1-Core', check: (d, l, m) => hasUpLinkBetween('lap1', 'r1', d, l, m, 'console') },
      { id: 'g2', label: 'Nối uplink quang Fiber: SW-Core (Gi0/1) ↔ SW-Access (Gi0/1)', check: (d, l, m) => hasUpLinkBetween('sw1', 'sw2', d, l, m, 'fiber') },
      { id: 'g3', label: 'Nối SW-Core ↔ R1-Core và PC-Staff ↔ SW-Access bằng cáp thẳng', check: (d, l, m) => hasUpLinkBetween('sw1', 'r1', d, l, m, 'straight') && hasUpLinkBetween('pc1', 'sw2', d, l, m, 'straight') },
      { id: 'g4', label: 'PC-Staff ping thông R1-Core (10.0.0.1) xuyên qua cáp quang', check: (d, l, m) => simulatePing('pc1', '10.0.0.1', d, l, m).ok },
    ],
  },
  {
    id: 'd1-duplex-mismatch',
    domainId: 'domain-1',
    objectiveRef: '1.1',
    badge: 'D1.1 · Duplex lỗi',
    title: 'Chẩn đoán lỗi Duplex Mismatch & Sai chuẩn cáp (Đèn Vàng/Đỏ)',
    subtitle:
      'Mạng đang chập chờn CRC / Late Collisions vì 1 đầu ép Full-Duplex, đầu kia Auto/Half — và cáp Switch↔Router đang cắm nhầm cáp chéo.',
    difficulty: 'Cơ bản',
    autoMdixDefault: false,
    hint: '1) Bấm vào sợi cáp màu vàng giữa PC-1 và SW-1 để xem cảnh báo Duplex Mismatch → vào SW-1 đổi Fa0/1 từ "full" về "auto". 2) Bấm sợi cáp đỏ SW-1 ↔ R1 → đổi từ Cáp chéo sang Cáp thẳng.',
    hints: [
      'Quan sát màu đèn trên 2 sợi dây: dây màu vàng báo lỗi Layer-1 Duplex Mismatch, dây màu đỏ báo sai loại cáp đồng giữa Switch và Router.',
      'Trên SW-1, cổng Fa0/1 đang bị ép cứng "duplex full" trong khi PC-1 để "auto" → cần đưa Fa0/1 về "duplex auto". Sợi cáp nối SW-1 ↔ R1-GW cần đổi sang Cáp thẳng.',
      '1) Bấm SW-1 → ở Fa0/1 đổi "Duplex: full" thành "Duplex: auto" (hoặc CLI: enable → conf t → int fa0/1 → duplex auto). 2) Bấm sợi cáp đỏ giữa SW-1 và R1-GW → bấm nút "Cáp thẳng". 3) Chạy Ping PC-1 → 192.168.1.1.',
    ],
    solutionConfig: `! 1. Sửa Duplex Mismatch trên SW-1 (Cisco IOS)
SW-1> enable
SW-1# configure terminal
SW-1(config)# interface fa0/1
SW-1(config-if)# duplex auto
SW-1(config-if)# end
SW-1# show ip interface brief
!
! 2. Bấm vào sợi cáp đỏ SW-1 (Fa0/24) <-> R1-GW (Gi0/0)
!    và bấm "Cáp thẳng" (Straight-Through)`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '192.168.1.1' },
    devices: [
      {
        id: 'pc1',
        name: 'PC-1',
        kind: 'pc',
        x: 155,
        y: 220,
        gateway: '192.168.1.1',
        ports: [
          { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.1.10', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'rs232', name: 'RS-232', media: 'rs232', adminUp: true },
        ],
      },
      {
        id: 'sw1',
        name: 'SW-1',
        kind: 'switch',
        x: 410,
        y: 220,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'full' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'r1',
        name: 'R1-GW',
        kind: 'router',
        x: 665,
        y: 220,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.1.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
    ],
    links: [
      { id: 'dm-1', cable: 'straight', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/1' },
      { id: 'dm-2', cable: 'crossover', fromDeviceId: 'sw1', fromPortId: 'fa0/24', toDeviceId: 'r1', toPortId: 'gi0/0' },
    ],
    goals: [
      { id: 'g1', label: 'Xử lý hết cảnh báo Duplex Mismatch trên tuyến PC-1 ↔ SW-1 (đèn xanh sạch)', check: (d, l, m) => hasUpLinkBetween('pc1', 'sw1', d, l, m, 'straight') },
      { id: 'g2', label: 'Đổi cáp đỏ SW-1 ↔ R1-GW sang Cáp thẳng chuẩn (đèn xanh)', check: (d, l, m) => hasUpLinkBetween('sw1', 'r1', d, l, m, 'straight') },
      { id: 'g3', label: 'PC-1 ping thông R1-GW (192.168.1.1)', check: (d, l, m) => simulatePing('pc1', '192.168.1.1', d, l, m).ok },
    ],
  },
  {
    id: 'd1-vlsm-fix',
    domainId: 'domain-1',
    objectiveRef: '1.3',
    badge: 'D1.3 · VLSM /26',
    title: 'Sửa lỗi chia mạng con IPv4 VLSM (/26 = 255.255.255.192)',
    subtitle:
      'Router chia 2 mạng /26: 192.168.50.0/26 (.1–.62) và 192.168.50.64/26 (.65–.126). PC-B đang đặt nhầm Mask /24 nên tưởng mình cùng subnet với PC-A và không chịu gửi qua Gateway!',
    difficulty: 'Trung cấp',
    autoMdixDefault: true,
    hint: 'Bấm vào PC-B (192.168.50.70): sửa Subnet Mask từ 255.255.255.0 thành 255.255.255.192 (/26) và đặt Default Gateway = 192.168.50.65. Sau đó chạy Ping từ PC-A → 192.168.50.70!',
    hints: [
      'Dùng R1-VLSM kiểm tra `show ip route` hoặc xem IP hai cổng Gi0/0 và Gi0/1: cả 2 phân nhánh đều dùng prefix /26 (bước nhảy 64 ở octet thứ 4).',
      'Mạng con thứ hai là 192.168.50.64/26 (Subnet Mask 255.255.255.192), có cổng Gateway của R1-VLSM nằm ở địa chỉ host đầu tiên `.65`.',
      'Bấm vào PC-B → tab Cấu hình: đổi Subnet Mask thành `255.255.255.192` và điền Default Gateway = `192.168.50.65`. Bấm "Chạy Ping" từ PC-A → 192.168.50.70.',
    ],
    solutionConfig: `! Kiểm tra bảng định tuyến của R1-VLSM:
R1-VLSM> enable
R1-VLSM# show ip route
! C  192.168.50.0/26  is directly connected, GigabitEthernet0/0 (.1)
! C  192.168.50.64/26 is directly connected, GigabitEthernet0/1 (.65)
!
! Cấu hình chuẩn cho PC-B (tab Cấu hình):
!   IPv4 Address    : 192.168.50.70
!   Subnet Mask     : 255.255.255.192  (/26)
!   Default Gateway : 192.168.50.65`,
    defaultPing: { fromDeviceId: 'pca', targetIp: '192.168.50.70' },
    devices: [
      {
        id: 'pca',
        name: 'PC-A (.10/26)',
        kind: 'pc',
        x: 130,
        y: 250,
        gateway: '192.168.50.1',
        ports: [
          { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.50.10', mask: '255.255.255.192', duplex: 'auto' },
        ],
      },
      {
        id: 'r1',
        name: 'R1-VLSM',
        kind: 'router',
        x: 410,
        y: 145,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.50.1', mask: '255.255.255.192', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '192.168.50.65', mask: '255.255.255.192', duplex: 'auto' },
        ],
      },
      {
        id: 'pcb',
        name: 'PC-B (Lỗi Mask!)',
        kind: 'pc',
        x: 690,
        y: 250,
        gateway: '',
        ports: [
          { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.50.70', mask: '255.255.255.0', duplex: 'auto' },
        ],
      },
    ],
    links: [
      { id: 'vlsm-1', cable: 'crossover', fromDeviceId: 'pca', fromPortId: 'fa0', toDeviceId: 'r1', toPortId: 'gi0/0' },
      { id: 'vlsm-2', cable: 'crossover', fromDeviceId: 'r1', fromPortId: 'gi0/1', toDeviceId: 'pcb', toPortId: 'fa0' },
    ],
    goals: [
      { id: 'g1', label: 'Sửa Subnet Mask của PC-B sang /26 (255.255.255.192)', check: (d) => d.find((x) => x.id === 'pcb')?.ports[0]?.mask?.trim() === '255.255.255.192' },
      { id: 'g2', label: 'Đặt Default Gateway của PC-B thành 192.168.50.65', check: (d) => d.find((x) => x.id === 'pcb')?.gateway?.trim() === '192.168.50.65' },
      { id: 'g3', label: 'PC-A ping xuyên Router sang PC-B (192.168.50.70) thành công', check: (d, l, m) => simulatePing('pca', '192.168.50.70', d, l, m).ok },
    ],
  },
  {
    id: 'd1-wifi-ap',
    domainId: 'domain-1',
    objectiveRef: '1.5',
    badge: 'D1.5 · Wi-Fi AP',
    title: 'Đấu nối Access Point Wi-Fi + Laptop vào hạ tầng Switch/Router',
    subtitle:
      'Kết nối Wi-Fi AP (cấp nguồn PoE) về Switch bằng cáp thẳng, đấu Laptop qua AP và kiểm tra thông mạng ra Router Gateway.',
    difficulty: 'Cơ bản',
    autoMdixDefault: false,
    hint: 'Nối AP-Tầng1 (Port0) ↔ SW-PoE (Fa0/2) bằng Cáp thẳng, sau đó nối Laptop-WiFi ↔ AP-Tầng1 (chú ý AP & Laptop khác/cùng nhóm — bật Auto-MDIX hoặc dùng cáp thẳng về Switch) rồi ping 192.168.30.1.',
    hints: [
      'Laptop-WiFi đã gắn sẵn vào sóng WLAN 5GHz của AP-Ch6-WPA3, và SW-PoE đã nối tới R1-GW. Hiện thiếu đúng đoạn dây mạng cấp nguồn PoE nối AP về Switch.',
      'Access Point là thiết bị đầu cuối khác nhóm với Switch nên dùng Cáp thẳng (Straight-Through) cắm vào cổng `Port0 (PoE)` trên AP và `Fa0/2 (PoE)` trên SW-PoE.',
      'Chọn công cụ "Cáp thẳng" → bấm AP-Ch6-WPA3 chọn `Port0 (PoE)` → bấm SW-PoE chọn `Fa0/2 (PoE)` → bấm "Chạy Ping" từ Laptop-WiFi tới 192.168.30.1.',
    ],
    solutionConfig: `! Đấu nối uplink PoE cho Access Point:
!   AP-Ch6-WPA3 (Port0 PoE) <-- Cáp thẳng --> SW-PoE (Fa0/2 PoE)
!
! Xác minh trên Laptop-WiFi:
C:\\Users\\Admin> ipconfig
C:\\Users\\Admin> ping 192.168.30.1`,
    defaultPing: { fromDeviceId: 'lap1', targetIp: '192.168.30.1' },
    devices: [
      {
        id: 'lap1',
        name: 'Laptop-WiFi',
        kind: 'laptop',
        x: 130,
        y: 270,
        gateway: '192.168.30.1',
        ports: [{ id: 'fa0', name: 'Wi-Fi NIC', media: 'rj45', adminUp: true, ip: '192.168.30.25', mask: '255.255.255.0', duplex: 'auto' }],
      },
      {
        id: 'ap1',
        name: 'AP-Ch6-WPA3',
        kind: 'ap',
        x: 315,
        y: 145,
        ports: [
          { id: 'fa0', name: 'Port0 (PoE)', media: 'rj45', adminUp: true, duplex: 'auto' },
          { id: 'wlan0', name: 'WLAN 5GHz', media: 'rj45', adminUp: true, duplex: 'auto' },
        ],
      },
      {
        id: 'sw1',
        name: 'SW-PoE',
        kind: 'switch',
        x: 500,
        y: 270,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/2', name: 'Fa0/2 (PoE)', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        ],
      },
      {
        id: 'r1',
        name: 'R1-GW',
        kind: 'router',
        x: 695,
        y: 145,
        ports: [{ id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.30.1', mask: '255.255.255.0', duplex: 'auto' }],
      },
    ],
    links: [
      { id: 'wf-1', cable: 'straight', fromDeviceId: 'sw1', fromPortId: 'fa0/24', toDeviceId: 'r1', toPortId: 'gi0/0' },
      { id: 'wf-2', cable: 'crossover', fromDeviceId: 'lap1', fromPortId: 'fa0', toDeviceId: 'ap1', toPortId: 'wlan0' },
    ],
    goals: [
      { id: 'g1', label: 'Nối AP-Ch6-WPA3 (Port0 PoE) ↔ SW-PoE (Fa0/2) bằng Cáp thẳng', check: (d, l, m) => hasUpLinkBetween('ap1', 'sw1', d, l, m, 'straight') },
      { id: 'g2', label: 'Laptop-WiFi ping thông Gateway R1-GW (192.168.30.1) qua AP', check: (d, l, m) => simulatePing('lap1', '192.168.30.1', d, l, m).ok },
    ],
  },
  {
    id: 'd1-dhcp-relay',
    domainId: 'domain-1',
    objectiveRef: '1.7',
    badge: 'D1.7 · DHCP Relay',
    title: 'Hạ tầng DHCPv4 Server tập trung khác Subnet (Relay Agent)',
    subtitle:
      'DHCP-Server nằm ở mạng Server 192.168.99.0/24. Nối hoàn chỉnh PC-Client → SW1 → R1 → DHCP-Server và kiểm chứng gói tin thông tới 192.168.99.10 (luồng Unicast mà ip helper-address chuyển tiếp).',
    difficulty: 'Trung cấp',
    autoMdixDefault: false,
    hint: 'Nối R1 (Gi0/1) ↔ DHCP-Server (Fa0) bằng Cáp chéo → bấm vào R1 bật "ON (up)" cho Gi0/1 → bấm Chạy Ping từ PC-Client sang 192.168.99.10!',
    hints: [
      'Để DHCP Relay (`ip helper-address 192.168.99.10`) chuyển tiếp được gói DHCP Discover từ mạng .10 sang mạng .99, cổng nối từ R1 về DHCP-Server phải thông cả Layer 1 lẫn Layer 3.',
      'Router và Server thuộc cùng nhóm thiết bị MDI → khi Auto-MDIX tắt phải nối bằng Cáp chéo (Crossover) từ R1 (Gi0/1) sang DHCP-Server (Fa0), và nhớ bật `no shutdown` trên Gi0/1.',
      '1) Chọn "Cáp chéo" nối R1 (Gi0/1) ↔ DHCP-Server (Fa0). 2) Vào R1 bật ON (up) cổng Gi0/1 (hoặc CLI: enable → conf t → int gi0/1 → no shutdown). 3) Bấm "Chạy Ping" từ PC-Client → 192.168.99.10.',
    ],
    solutionConfig: `! 1. Đấu dây: R1 (Gi0/1) <-- Cáp chéo --> DHCP-Server (Fa0)
!
! 2. Bật cổng Gi0/1 trên R1 (và tham khảo lệnh DHCP Relay trên thực tế):
R1> enable
R1# configure terminal
R1(config)# interface gi0/1
R1(config-if)# no shutdown
R1(config-if)# end
R1# show ip route
!
! (Trên Cisco IOS thật, đặt thêm: interface gi0/0 -> ip helper-address 192.168.99.10)`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '192.168.99.10' },
    devices: [
      {
        id: 'pc1',
        name: 'PC-Client',
        kind: 'pc',
        x: 115,
        y: 250,
        gateway: '192.168.10.1',
        ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.55', mask: '255.255.255.0', duplex: 'auto' }],
      },
      {
        id: 'sw1',
        name: 'SW-LAN',
        kind: 'switch',
        x: 300,
        y: 250,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        ],
      },
      {
        id: 'r1',
        name: 'R1 (Relay Agent)',
        kind: 'router',
        x: 495,
        y: 140,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.10.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: false, ip: '192.168.99.1', mask: '255.255.255.0', duplex: 'auto' },
        ],
      },
      {
        id: 'dhcp1',
        name: 'DHCP-Server',
        kind: 'server',
        x: 695,
        y: 250,
        gateway: '192.168.99.1',
        ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.99.10', mask: '255.255.255.0', duplex: 'auto' }],
      },
    ],
    links: [
      { id: 'dh-1', cable: 'straight', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/1' },
      { id: 'dh-2', cable: 'straight', fromDeviceId: 'sw1', fromPortId: 'fa0/24', toDeviceId: 'r1', toPortId: 'gi0/0' },
    ],
    goals: [
      { id: 'g1', label: 'Nối R1 (Gi0/1) ↔ DHCP-Server (Fa0) bằng Cáp chéo & bật no shutdown', check: (d, l, m) => hasUpLinkBetween('r1', 'dhcp1', d, l, m, 'crossover') },
      { id: 'g2', label: 'Thông tuyến PC-Client → R1 Relay → DHCP-Server (192.168.99.10)', check: (d, l, m) => simulatePing('pc1', '192.168.99.10', d, l, m).ok },
    ],
  },

  /* ===================== DOMAIN 2 ===================== */
  {
    id: 'd2-vlan-trunk',
    domainId: 'domain-2',
    objectiveRef: '2.1',
    badge: 'D2.1 · VLAN & Trunk',
    title: 'Cô lập VLAN 10/20 & nối 802.1Q Trunk giữa 2 Switch',
    subtitle:
      'Nối SW-Tầng1 và SW-Tầng2 bằng cáp chéo (Crossover), bật 802.1Q Trunk 2 đầu, gán PC-KT2 vào VLAN 10 để cùng phòng Kế toán thông nhau nhưng cách ly hoàn toàn VLAN 20.',
    difficulty: 'Trung cấp',
    autoMdixDefault: false,
    hint: '1) Nối SW-Tầng1 (Fa0/24) ↔ SW-Tầng2 (Fa0/24) bằng Cáp chéo. 2) Chuyển Fa0/24 trên cả 2 Switch sang chế độ Trunk (802.1Q). 3) Đổi Fa0/1 trên SW-Tầng2 sang Access VLAN 10.',
    hints: [
      'Cần 3 mảnh ghép Layer 2: nối đúng cáp giữa 2 Switch cùng nhóm, mở đường vận chuyển đa VLAN (802.1Q Trunk) ở cả 2 đầu đường trục, và đưa PC-KT2 vào đúng VLAN 10.',
      'Dùng Cáp chéo nối `SW-Tầng1 (Fa0/24)` ↔ `SW-Tầng2 (Fa0/24)`. Bật `switchport mode trunk` trên `Fa0/24` của cả 2 Switch. Trên `SW-Tầng2 (Fa0/1)` chạy `switchport access vlan 10`.',
      '1) Chọn "Cáp chéo" nối SW-Tầng1 (Fa0/24) ↔ SW-Tầng2 (Fa0/24). 2) Vào SW-Tầng1 đổi Fa0/24 sang Trunk (802.1Q). 3) Vào SW-Tầng2 đổi Fa0/24 sang Trunk và Fa0/1 sang Access VLAN 10. 4) Chạy Ping PC-KT1 → 192.168.10.12.',
    ],
    solutionConfig: `! 1. Đấu dây: SW-Tầng1 (Fa0/24) <-- Cáp chéo --> SW-Tầng2 (Fa0/24)
!
! 2. Trên SW-Tầng1:
SW-Tầng1> enable
SW-Tầng1# configure terminal
SW-Tầng1(config)# interface fa0/24
SW-Tầng1(config-if)# switchport mode trunk
SW-Tầng1(config-if)# end
!
! 3. Trên SW-Tầng2:
SW-Tầng2> enable
SW-Tầng2# configure terminal
SW-Tầng2(config)# interface fa0/24
SW-Tầng2(config-if)# switchport mode trunk
SW-Tầng2(config-if)# interface fa0/1
SW-Tầng2(config-if)# switchport mode access
SW-Tầng2(config-if)# switchport access vlan 10
SW-Tầng2(config-if)# end
SW-Tầng2# show interfaces trunk
SW-Tầng2# show vlan brief`,
    defaultPing: { fromDeviceId: 'kt1', targetIp: '192.168.10.12' },
    devices: [
      {
        id: 'kt1',
        name: 'PC-KT1 (VLAN 10)',
        kind: 'pc',
        x: 115,
        y: 120,
        ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.11', mask: '255.255.255.0', duplex: 'auto' }],
      },
      {
        id: 'dev1',
        name: 'PC-DEV1 (VLAN 20)',
        kind: 'pc',
        x: 115,
        y: 300,
        ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.21', mask: '255.255.255.0', duplex: 'auto' }],
      },
      {
        id: 'sw1',
        name: 'SW-Tầng1',
        kind: 'switch',
        x: 320,
        y: 210,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 10, duplex: 'auto' },
          { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 20, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        ],
      },
      {
        id: 'sw2',
        name: 'SW-Tầng2',
        kind: 'switch',
        x: 540,
        y: 210,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        ],
      },
      {
        id: 'kt2',
        name: 'PC-KT2 (Cần V10)',
        kind: 'pc',
        x: 720,
        y: 210,
        ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.12', mask: '255.255.255.0', duplex: 'auto' }],
      },
    ],
    links: [
      { id: 'v-l1', cable: 'straight', fromDeviceId: 'kt1', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/1' },
      { id: 'v-l2', cable: 'straight', fromDeviceId: 'dev1', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/2' },
      { id: 'v-l3', cable: 'straight', fromDeviceId: 'kt2', fromPortId: 'fa0', toDeviceId: 'sw2', toPortId: 'fa0/1' },
    ],
    goals: [
      { id: 'g1', label: 'Nối SW-Tầng1 ↔ SW-Tầng2 bằng Cáp chéo (Crossover)', check: (d, l, m) => hasUpLinkBetween('sw1', 'sw2', d, l, m, 'crossover') },
      {
        id: 'g2',
        label: 'Bật 802.1Q Trunk ở cả 2 đầu nối giữa SW-Tầng1 & SW-Tầng2',
        check: (d, l) => {
          const lnk = l.find((x) => (x.fromDeviceId === 'sw1' && x.toDeviceId === 'sw2') || (x.fromDeviceId === 'sw2' && x.toDeviceId === 'sw1'));
          if (!lnk) return false;
          const pA = d.find((x) => x.id === lnk.fromDeviceId)?.ports.find((p) => p.id === lnk.fromPortId);
          const pB = d.find((x) => x.id === lnk.toDeviceId)?.ports.find((p) => p.id === lnk.toPortId);
          return pA?.mode === 'trunk' && pB?.mode === 'trunk';
        },
      },
      { id: 'g3', label: 'Gán cổng SW-Tầng2 nối PC-KT2 vào Access VLAN 10', check: (d) => d.find((x) => x.id === 'sw2')?.ports.find((p) => p.id === 'fa0/1')?.vlan === 10 },
      { id: 'g4', label: 'PC-KT1 ping thông PC-KT2 (VLAN 10) & bị chặn tới PC-DEV1 (VLAN 20)', check: (d, l, m) => simulatePing('kt1', '192.168.10.12', d, l, m).ok && !simulatePing('kt1', '192.168.10.21', d, l, m).ok },
    ],
  },
  {
    id: 'd2-etherchannel',
    domainId: 'domain-2',
    objectiveRef: '2.1 · 2.5',
    badge: 'D2.1 · EtherChannel',
    title: 'Gom 2 dây Uplink LACP EtherChannel dự phòng đứt cáp',
    subtitle:
      'Nối song song 2 dây Cáp chéo (Fa0/23 & Fa0/24) thành bó dự phòng giữa 2 Switch, bật Trunk cả 2 dây — sau đó thử dùng Kéo cắt 1 dây để kiểm chứng mạng vẫn thông không rớt gói!',
    difficulty: 'Trung cấp',
    autoMdixDefault: false,
    hint: 'Dùng Cáp chéo nối SW-A (Fa0/23) ↔ SW-B (Fa0/23) VÀ SW-A (Fa0/24) ↔ SW-B (Fa0/24). Chuyển cả 4 cổng sang Trunk. Ping PC1 → PC2 rồi thử cắt 1 sợi cáp xem vẫn thông!',
    hints: [
      'EtherChannel LACP gộp nhiều liên kết vật lý song song giữa 2 Switch thành một đường logic băng thông cao và dự phòng đứt cáp.',
      'Các cổng `Fa0/23 (Po1)` và `Fa0/24 (Po1)` trên cả SW-A và SW-B đã bật sẵn chế độ Trunk — bạn chỉ cần đấu đủ 2 sợi Cáp chéo song song giữa chúng.',
      '1) Chọn "Cáp chéo" nối SW-A (Fa0/23) ↔ SW-B (Fa0/23). 2) Tiếp tục nối SW-A (Fa0/24) ↔ SW-B (Fa0/24). 3) Bấm "Chạy Ping" PC-1 → 10.10.10.20, sau đó thử cắt 1 sợi dây xem gói tin vẫn đi bình thường.',
    ],
    solutionConfig: `! Đấu song song 2 sợi Cáp chéo cho bó LACP Port-Channel 1:
!   SW-A (Fa0/23) <-- Cáp chéo --> SW-B (Fa0/23)
!   SW-A (Fa0/24) <-- Cáp chéo --> SW-B (Fa0/24)
!
! Xác minh trên SW-A:
SW-A> enable
SW-A# show interfaces trunk
SW-A# show mac address-table`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '10.10.10.20' },
    devices: [
      { id: 'pc1', name: 'PC-1', kind: 'pc', x: 115, y: 215, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.10.10.10', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'swa',
        name: 'SW-A (LACP)',
        kind: 'switch',
        x: 315,
        y: 215,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 10, duplex: 'auto' },
          { id: 'fa0/23', name: 'Fa0/23 (Po1)', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24 (Po1)', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
        ],
      },
      {
        id: 'swb',
        name: 'SW-B (LACP)',
        kind: 'switch',
        x: 525,
        y: 215,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 10, duplex: 'auto' },
          { id: 'fa0/23', name: 'Fa0/23 (Po1)', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24 (Po1)', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
        ],
      },
      { id: 'pc2', name: 'PC-2', kind: 'pc', x: 715, y: 215, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.10.10.20', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'ec-1', cable: 'straight', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'swa', toPortId: 'fa0/1' },
      { id: 'ec-2', cable: 'straight', fromDeviceId: 'pc2', fromPortId: 'fa0', toDeviceId: 'swb', toPortId: 'fa0/1' },
    ],
    goals: [
      { id: 'g1', label: 'Đấu đủ 2 dây song song (Cáp chéo) giữa SW-A và SW-B (đèn xanh cả 2)', check: (d, l, m) => countUpLinksBetween('swa', 'swb', d, l, m) >= 2 },
      { id: 'g2', label: 'PC-1 ping thông PC-2 (10.10.10.20) qua bó EtherChannel VLAN 10', check: (d, l, m) => simulatePing('pc1', '10.10.10.20', d, l, m).ok },
    ],
  },
  {
    id: 'd2-stp-ring',
    domainId: 'domain-2',
    objectiveRef: '2.5',
    badge: 'D2.5 · STP Ring',
    title: 'Dựng vòng dự phòng 3 Switch (Rapid PVST+) & thử cắt cáp',
    subtitle:
      'Đấu thành tam giác dự phòng 3 Switch (SW-Root ↔ SW-2 ↔ SW-3 ↔ SW-Root). Kiểm tra PC-1 ping Server thông ngay cả khi bạn dùng Kéo cắt đứt tuyến trực tiếp SW-2 ↔ SW-Root!',
    difficulty: 'Trung cấp',
    autoMdixDefault: false,
    hint: 'Dùng Cáp chéo (hoặc Cáp quang ở cổng SFP) nối đủ 3 cạnh tam giác giữa SW-Root, SW-2 và SW-3. Khi đã thông Ping, thử bấm Kéo cắt đứt dây SW-2 ↔ SW-Root rồi Ping lại — gói tin tự đi vòng qua SW-3!',
    hints: [
      'Hiện tại SW-2 chỉ có 1 đường lên SW-Root (Single Point of Failure). Để có đường dự phòng qua SW-3, cần khép kín hình tam giác giữa cả 3 Switch.',
      'Các cổng Trunk `Fa0/23` và `Fa0/24` trên 3 Switch đã sẵn sàng. Dùng Cáp chéo nối `SW-Root ↔ SW-3` và `SW-2 ↔ SW-3`.',
      '1) Chọn "Cáp chéo" nối SW-Root (Fa0/24) ↔ SW-3 (Fa0/23). 2) Tiếp tục nối SW-2 (Fa0/24) ↔ SW-3 (Fa0/24). 3) Bấm "Chạy Ping" PC-1 → 172.16.1.100, sau đó có thể thử cắt dây SW-Root ↔ SW-2 để xem dự phòng.',
    ],
    solutionConfig: `! Khép kín tam giác dự phòng 3 Switch (Cáp chéo):
!   SW-Root (Fa0/24) <-- Cáp chéo --> SW-3 (Fa0/23)
!   SW-2 (Fa0/24)    <-- Cáp chéo --> SW-3 (Fa0/24)
!
! Xác minh bảng MAC & Trunk trên SW-Root:
SW-Root> enable
SW-Root# show interfaces trunk
SW-Root# show mac address-table`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '172.16.1.100' },
    devices: [
      {
        id: 'swr',
        name: 'SW-Root (Pri 4096)',
        kind: 'switch',
        x: 410,
        y: 110,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/23', name: 'Fa0/23', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
        ],
      },
      {
        id: 'sw2',
        name: 'SW-2 (Tầng 2)',
        kind: 'switch',
        x: 245,
        y: 285,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/23', name: 'Fa0/23', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
        ],
      },
      {
        id: 'sw3',
        name: 'SW-3 (Tầng 3)',
        kind: 'switch',
        x: 575,
        y: 285,
        ports: [
          { id: 'fa0/23', name: 'Fa0/23', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
        ],
      },
      { id: 'pc1', name: 'PC-1', kind: 'pc', x: 95, y: 285, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '172.16.1.10', mask: '255.255.255.0', duplex: 'auto' }] },
      { id: 'srv1', name: 'App-Server', kind: 'server', x: 690, y: 110, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '172.16.1.100', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'stp-1', cable: 'straight', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'sw2', toPortId: 'fa0/1' },
      { id: 'stp-2', cable: 'straight', fromDeviceId: 'srv1', fromPortId: 'fa0', toDeviceId: 'swr', toPortId: 'fa0/1' },
      { id: 'stp-3', cable: 'crossover', fromDeviceId: 'swr', fromPortId: 'fa0/23', toDeviceId: 'sw2', toPortId: 'fa0/23' },
    ],
    goals: [
      { id: 'g1', label: 'Nối thêm 2 tuyến dự phòng: SW-Root ↔ SW-3 và SW-2 ↔ SW-3 (Cáp chéo)', check: (d, l, m) => hasUpLinkBetween('swr', 'sw3', d, l, m, 'crossover') && hasUpLinkBetween('sw2', 'sw3', d, l, m, 'crossover') },
      { id: 'g2', label: 'PC-1 ping thông App-Server (172.16.1.100)', check: (d, l, m) => simulatePing('pc1', '172.16.1.100', d, l, m).ok },
    ],
  },

  /* ===================== DOMAIN 3 ===================== */
  {
    id: 'd3-multi-router',
    domainId: 'domain-3',
    objectiveRef: '3.1 · 3.2',
    badge: 'D3.2 · Đa Router',
    title: 'Đấu tuyến WAN đa Router (Chi nhánh A → R1 → R2 → Trụ sở)',
    subtitle:
      'Nối tuyến Point-to-Point giữa R1 và R2 bằng Cáp chéo (10.12.0.0/30), bật cổng Gi0/1 trên cả 2 Router và kiểm tra gói tin đi qua 2 chặng Router tới Server Trụ sở.',
    difficulty: 'Trung cấp',
    autoMdixDefault: false,
    hint: 'Chọn Cáp chéo (Crossover — vì Router ↔ Router cùng nhóm!) nối R1 (Gi0/1) ↔ R2 (Gi0/1). Bấm vào R1 và R2 bật "ON (up)" cho Gi0/1. Bấm Chạy Ping từ PC-CN sang 172.20.2.50!',
    hints: [
      'Hai mạng LAN 172.20.1.0/24 và 172.20.2.0/24 đang bị tách rời ở tuyến WAN 10.12.0.0/30 giữa R1-ChiNhánh và R2-TrụSở.',
      'Router ↔ Router cùng nhóm chân truyền/nhận nên cần Cáp chéo trên cổng `Gi0/1 (WAN)` ở cả hai Router, sau đó bật `no shutdown` trên cả hai đầu để tuyến lên `up/up`.',
      '1) Chọn "Cáp chéo" nối R1-ChiNhánh (Gi0/1) ↔ R2-TrụSở (Gi0/1). 2) Vào R1 bật ON (up) cho Gi0/1; vào R2 bật ON (up) cho Gi0/1. 3) Chạy `show ip route` trên R1 để thấy tuyến tới 172.20.2.0/24 rồi Ping 172.20.2.50.',
    ],
    solutionConfig: `! 1. Đấu dây WAN: R1-ChiNhánh (Gi0/1) <-- Cáp chéo --> R2-TrụSở (Gi0/1)
!
! 2. Trên R1-ChiNhánh:
R1-ChiNhánh> enable
R1-ChiNhánh# configure terminal
R1-ChiNhánh(config)# interface gi0/1
R1-ChiNhánh(config-if)# no shutdown
R1-ChiNhánh(config-if)# end
!
! 3. Trên R2-TrụSở:
R2-TrụSở> enable
R2-TrụSở# configure terminal
R2-TrụSở(config)# interface gi0/1
R2-TrụSở(config-if)# no shutdown
R2-TrụSở(config-if)# end
R2-TrụSở# show ip route`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '172.20.2.50' },
    devices: [
      { id: 'pc1', name: 'PC-ChiNhánh', kind: 'pc', x: 100, y: 265, gateway: '172.20.1.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '172.20.1.10', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'r1',
        name: 'R1-ChiNhánh',
        kind: 'router',
        x: 295,
        y: 165,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '172.20.1.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (WAN)', media: 'rj45', adminUp: false, ip: '10.12.0.1', mask: '255.255.255.252', duplex: 'auto' },
        ],
      },
      {
        id: 'r2',
        name: 'R2-TrụSở',
        kind: 'router',
        x: 525,
        y: 165,
        ports: [
          { id: 'gi0/1', name: 'Gi0/1 (WAN)', media: 'rj45', adminUp: false, ip: '10.12.0.2', mask: '255.255.255.252', duplex: 'auto' },
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '172.20.2.1', mask: '255.255.255.0', duplex: 'auto' },
        ],
      },
      { id: 'srv1', name: 'HQ-Server', kind: 'server', x: 715, y: 265, gateway: '172.20.2.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '172.20.2.50', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'mr-1', cable: 'crossover', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'r1', toPortId: 'gi0/0' },
      { id: 'mr-2', cable: 'crossover', fromDeviceId: 'r2', fromPortId: 'gi0/0', toDeviceId: 'srv1', toPortId: 'fa0' },
    ],
    goals: [
      { id: 'g1', label: 'Nối R1 (Gi0/1) ↔ R2 (Gi0/1) bằng Cáp chéo & bật no shutdown cả 2 đầu', check: (d, l, m) => hasUpLinkBetween('r1', 'r2', d, l, m, 'crossover') },
      { id: 'g2', label: 'Ping xuyên 2 Router từ PC-ChiNhánh → HQ-Server (172.20.2.50)', check: (d, l, m) => simulatePing('pc1', '172.20.2.50', d, l, m).ok },
    ],
  },
  {
    id: 'd3-ospf-triangle',
    domainId: 'domain-3',
    objectiveRef: '3.3',
    badge: 'D3.3 · OSPF Area 0',
    title: 'Mạng vòng 3 Router OSPF Area 0 — Hội tụ đổi đường khi đứt cáp',
    subtitle:
      'Khép kín tam giác 3 Router (R1 ↔ R2 ↔ R3 ↔ R1) để OSPF dự phòng. Sau khi ping thông trực tiếp qua R1→R2, thử dùng Kéo cắt dây R1↔R2 và ping lại — gói tin tự động vòng qua R3!',
    difficulty: 'Thử thách',
    autoMdixDefault: true,
    hint: 'Nối thêm 2 tuyến dự phòng R1 (Gi0/2) ↔ R3 (Gi0/0) và R3 (Gi0/1) ↔ R2 (Gi0/2) bằng Cáp quang SFP, bật các cổng R3, rồi thử cắt dây R1↔R2 để xem gói tin đi đường vòng R1 → R3 → R2!',
    hints: [
      'R3 (Backup OSPF) có sẵn 2 cổng quang SFP thuộc các subnet `/30` tương ứng với `R1 (10.13.0.0/30)` và `R2 (10.23.0.0/30)`. Hãy khớp đúng cặp subnet!',
      'Dùng công cụ "Cáp quang" (Fiber SFP): cắm `R1 (Gi0/2 SFP: 10.13.0.1)` ↔ `R3 (Gi0/0 SFP: 10.13.0.2)` và `R3 (Gi0/1 SFP: 10.23.0.1)` ↔ `R2 (Gi0/2 SFP: 10.23.0.2)`.',
      '1) Chọn "Cáp quang" nối R1 (Gi0/2) ↔ R3 (Gi0/0). 2) Tiếp tục nối R3 (Gi0/1) ↔ R2 (Gi0/2). 3) Gõ `show ip route` trên R1 để xem tuyến OSPF `O 10.2.0.0/24`, chạy Ping tới 10.2.0.50 rồi thử cắt dây R1↔R2 xem tự chuyển sang R3!',
    ],
    solutionConfig: `! Khép kín tam giác OSPF Area 0 bằng 2 tuyến Cáp quang SFP:
!   R1 (Gi0/2 SFP: 10.13.0.1/30) <-- Cáp quang --> R3 (Gi0/0 SFP: 10.13.0.2/30)
!   R3 (Gi0/1 SFP: 10.23.0.1/30) <-- Cáp quang --> R2 (Gi0/2 SFP: 10.23.0.2/30)
!
! Xác minh bảng định tuyến OSPF trên R1:
R1> enable
R1# show ip route
R1# show arp`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '10.2.0.50' },
    devices: [
      { id: 'pc1', name: 'PC-LAN1', kind: 'pc', x: 95, y: 205, gateway: '10.1.0.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.1.0.10', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'r1',
        name: 'R1 (Area 0)',
        kind: 'router',
        x: 265,
        y: 135,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '10.1.0.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '10.12.0.1', mask: '255.255.255.252', duplex: 'auto' },
          { id: 'gi0/2', name: 'Gi0/2 (SFP)', media: 'sfp', adminUp: true, ip: '10.13.0.1', mask: '255.255.255.252', duplex: 'auto' },
        ],
      },
      {
        id: 'r2',
        name: 'R2 (Area 0)',
        kind: 'router',
        x: 555,
        y: 135,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '10.2.0.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '10.12.0.2', mask: '255.255.255.252', duplex: 'auto' },
          { id: 'gi0/2', name: 'Gi0/2 (SFP)', media: 'sfp', adminUp: true, ip: '10.23.0.2', mask: '255.255.255.252', duplex: 'auto' },
        ],
      },
      {
        id: 'r3',
        name: 'R3 (Backup OSPF)',
        kind: 'router',
        x: 410,
        y: 310,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0 (SFP)', media: 'sfp', adminUp: true, ip: '10.13.0.2', mask: '255.255.255.252', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (SFP)', media: 'sfp', adminUp: true, ip: '10.23.0.1', mask: '255.255.255.252', duplex: 'auto' },
        ],
      },
      { id: 'srv1', name: 'Core-Server', kind: 'server', x: 725, y: 205, gateway: '10.2.0.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.2.0.50', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'o-1', cable: 'crossover', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'r1', toPortId: 'gi0/0' },
      { id: 'o-2', cable: 'crossover', fromDeviceId: 'r1', fromPortId: 'gi0/1', toDeviceId: 'r2', toPortId: 'gi0/1' },
      { id: 'o-3', cable: 'crossover', fromDeviceId: 'r2', fromPortId: 'gi0/0', toDeviceId: 'srv1', toPortId: 'fa0' },
    ],
    goals: [
      { id: 'g1', label: 'Nối 2 đường dự phòng quang SFP: R1 ↔ R3 và R3 ↔ R2', check: (d, l, m) => hasUpLinkBetween('r1', 'r3', d, l, m, 'fiber') && hasUpLinkBetween('r3', 'r2', d, l, m, 'fiber') },
      { id: 'g2', label: 'PC-LAN1 ping thông Core-Server (10.2.0.50) xuyên OSPF Area 0', check: (d, l, m) => simulatePing('pc1', '10.2.0.50', d, l, m).ok },
    ],
  },
  {
    id: 'd3-hsrp-failover',
    domainId: 'domain-3',
    objectiveRef: '3.4',
    badge: 'D3.4 · HSRP Failover',
    title: 'Dự phòng Gateway HSRP (Active / Standby) — Rút dây nóng!',
    subtitle:
      'R1-Active (Priority 110) và R2-Standby (Priority 100) cùng chia sẻ Virtual Gateway 192.168.10.254. Hãy chạy Ping (thấy đi qua R1), sau đó dùng Kéo CẮT DÂY R1 rồi Ping lại — R2 tự động gánh lưu lượng!',
    difficulty: 'Thử thách',
    autoMdixDefault: true,
    hint: '1) Chạy Ping ngay để thấy HSRP Active R1 nhận gói (VIP 192.168.10.254). 2) Chọn công cụ "Tháo / Xóa" cắt dây giữa SW-LAN và R1-Active (hoặc tắt cổng Gi0/0 trên R1). 3) Chạy Ping lại: R2-Standby lập tức lên thay thế!',
    hints: [
      'Bài thực hành này kiểm thử kịch bản sự cố thực tế (Failover Drill): cả 2 Router đều đang chạy tốt với VIP 192.168.10.254, nhiệm vụ của bạn là mô phỏng R1-Active bị sự cố mà mạng vẫn thông qua R2-Standby.',
      'Bạn có 2 cách mô phỏng sự cố R1: dùng công cụ "Tháo / Xóa" cắt sợi dây `SW-LAN (Fa0/23) ↔ R1-Active (Gi0/0)`, HOẶC vào CLI của R1-Active chạy `shutdown` trên cổng `gi0/0`.',
      '1) Bấm "Chạy Ping" trước để xem trace đi qua R1-Active (Pri 110). 2) Vào CLI R1-Active gõ: `enable` → `conf t` → `int gi0/0` → `shutdown` (hoặc cắt dây SW-LAN ↔ R1). 3) Bấm "Chạy Ping" lại tới 10.99.0.10 để thấy R2-Standby tiếp nhận VIP .254!',
    ],
    solutionConfig: `! 1. Kiểm tra trạng thái HSRP trước sự cố trên R1-Active:
R1-Active> enable
R1-Active# show standby brief
!
! 2. Mô phỏng sự cố đứt đường Gateway chính (chọn 1 trong 2 cách):
!    Cách A: Dùng công cụ "Tháo / Xóa" cắt cáp SW-LAN <-> R1-Active
!    Cách B: Tắt cổng Gi0/0 bằng Cisco IOS CLI:
R1-Active# configure terminal
R1-Active(config)# interface gi0/0
R1-Active(config-if)# shutdown
R1-Active(config-if)# end
!
! 3. Chạy Ping từ PC-1 -> 10.99.0.10 để xác minh R2-Standby tự tiếp quản!`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '10.99.0.10' },
    devices: [
      { id: 'pc1', name: 'PC-1 (VIP .254)', kind: 'pc', x: 95, y: 215, gateway: '192.168.10.254', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.10', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'sw1',
        name: 'SW-LAN',
        kind: 'switch',
        x: 255,
        y: 215,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/23', name: 'Fa0/23', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        ],
      },
      {
        id: 'r1',
        name: 'R1-Active (Pri 110)',
        kind: 'router',
        x: 445,
        y: 110,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.10.1', mask: '255.255.255.0', hsrpVip: '192.168.10.254', hsrpPriority: 110, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '10.99.0.1', mask: '255.255.255.0', hsrpVip: '10.99.0.254', hsrpPriority: 110, duplex: 'auto' },
        ],
      },
      {
        id: 'r2',
        name: 'R2-Standby (Pri 100)',
        kind: 'router',
        x: 445,
        y: 315,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.10.2', mask: '255.255.255.0', hsrpVip: '192.168.10.254', hsrpPriority: 100, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '10.99.0.2', mask: '255.255.255.0', hsrpVip: '10.99.0.254', hsrpPriority: 100, duplex: 'auto' },
        ],
      },
      {
        id: 'sw2',
        name: 'SW-DC',
        kind: 'switch',
        x: 615,
        y: 215,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/23', name: 'Fa0/23', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        ],
      },
      { id: 'srv1', name: 'ERP-Server', kind: 'server', x: 745, y: 215, gateway: '10.99.0.254', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.99.0.10', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'h-1', cable: 'straight', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/1' },
      { id: 'h-2', cable: 'straight', fromDeviceId: 'sw1', fromPortId: 'fa0/23', toDeviceId: 'r1', toPortId: 'gi0/0' },
      { id: 'h-3', cable: 'straight', fromDeviceId: 'sw1', fromPortId: 'fa0/24', toDeviceId: 'r2', toPortId: 'gi0/0' },
      { id: 'h-4', cable: 'straight', fromDeviceId: 'r1', fromPortId: 'gi0/1', toDeviceId: 'sw2', toPortId: 'fa0/23' },
      { id: 'h-5', cable: 'straight', fromDeviceId: 'r2', fromPortId: 'gi0/1', toDeviceId: 'sw2', toPortId: 'fa0/24' },
      { id: 'h-6', cable: 'straight', fromDeviceId: 'sw2', fromPortId: 'fa0/1', toDeviceId: 'srv1', toPortId: 'fa0' },
    ],
    goals: [
      { id: 'g1', label: 'Ngắt đường R1-Active (cắt cáp SW-LAN↔R1 hoặc shutdown R1 Gi0/0)', check: (d, l, m) => !hasUpLinkBetween('sw1', 'r1', d, l, m) },
      { id: 'g2', label: 'PC-1 vẫn ping thông ERP-Server (10.99.0.10) nhờ HSRP Failover sang R2!', check: (d, l, m) => !hasUpLinkBetween('sw1', 'r1', d, l, m) && simulatePing('pc1', '10.99.0.10', d, l, m).ok },
    ],
  },

  /* ===================== DOMAIN 4 ===================== */
  {
    id: 'd4-nat-pat',
    domainId: 'domain-4',
    objectiveRef: '4.3',
    badge: 'D4.3 · NAT / PAT',
    title: 'Mạng biên NAT/PAT Overload (LAN Private → Public WAN)',
    subtitle:
      'Nối Router Biên R-NAT (đã bật ip nat outside trên Gi0/1 = 203.0.113.1) ra DNS/Web Public (203.0.113.8) và quan sát bước dịch địa chỉ Private 192.168.10.20 → Public 203.0.113.1!',
    difficulty: 'Trung cấp',
    autoMdixDefault: false,
    hint: 'Chọn Cáp chéo nối R-NAT (Gi0/1) ↔ Public-DNS (Fa0) → vào R-NAT bật "ON (up)" cho Gi0/1 → bấm Chạy Ping từ PC-LAN sang 203.0.113.8 để xem log dịch PAT Overload!',
    hints: [
      'Phía Inside LAN (PC-Private → SW-Inside → R-Edge Gi0/0) đã thông. Thiếu đúng tuyến Outside WAN từ R-Edge ra Public-DNS (203.0.113.8).',
      'Router ↔ Server cùng nhóm MDI nên phải dùng Cáp chéo cắm `R-Edge (Gi0/1 Outside)` ↔ `Public-DNS (Fa0)`, rồi bật `no shutdown` cho Gi0/1.',
      '1) Chọn "Cáp chéo" nối R-Edge (Gi0/1) ↔ Public-DNS (Fa0). 2) Vào R-Edge bật ON (up) cho Gi0/1 (hoặc CLI: enable → conf t → int gi0/1 → no shutdown). 3) Bấm "Chạy Ping" tới 203.0.113.8 và đọc dòng PAT Overload trong trace.',
    ],
    solutionConfig: `! 1. Đấu dây WAN: R-Edge (Gi0/1 Outside) <-- Cáp chéo --> Public-DNS (Fa0)
!
! 2. Bật cổng Outside trên R-Edge:
R-Edge> enable
R-Edge# configure terminal
R-Edge(config)# interface gi0/1
R-Edge(config-if)# no shutdown
R-Edge(config-if)# end
R-Edge# show running-config
R-Edge# show ip route`,
    defaultPing: { fromDeviceId: 'pc1', targetIp: '203.0.113.8' },
    devices: [
      { id: 'pc1', name: 'PC-Private', kind: 'pc', x: 115, y: 245, gateway: '192.168.10.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.20', mask: '255.255.255.0', duplex: 'auto' }] },
      { id: 'sw1', name: 'SW-Inside', kind: 'switch', x: 295, y: 245, ports: [{ id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' }, { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' }] },
      {
        id: 'rnat',
        name: 'R-Edge (NAT/PAT)',
        kind: 'router',
        x: 495,
        y: 145,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0 (Inside)', media: 'rj45', adminUp: true, ip: '192.168.10.1', mask: '255.255.255.0', natRole: 'inside', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (Outside)', media: 'rj45', adminUp: false, ip: '203.0.113.1', mask: '255.255.255.0', natRole: 'outside', duplex: 'auto' },
        ],
      },
      { id: 'isp1', name: 'Public-DNS (.8)', kind: 'server', x: 695, y: 245, gateway: '203.0.113.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '203.0.113.8', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'n-1', cable: 'straight', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/1' },
      { id: 'n-2', cable: 'straight', fromDeviceId: 'sw1', fromPortId: 'fa0/24', toDeviceId: 'rnat', toPortId: 'gi0/0' },
    ],
    goals: [
      { id: 'g1', label: 'Nối R-Edge (Gi0/1 Outside) ↔ Public-DNS bằng Cáp chéo & bật cổng', check: (d, l, m) => hasUpLinkBetween('rnat', 'isp1', d, l, m, 'crossover') },
      { id: 'g2', label: 'PC-Private ping ra Public-DNS (203.0.113.8) qua dịch PAT Overload', check: (d, l, m) => simulatePing('pc1', '203.0.113.8', d, l, m).ok },
    ],
  },
  {
    id: 'd4-acl-filter',
    domainId: 'domain-4',
    objectiveRef: '4.6',
    badge: 'D4.6 · IPv4 ACL',
    title: 'Kiểm thử luật Extended IPv4 ACL chặn mạng Khách vào Server',
    subtitle:
      'R1-Firewall đang áp luật ACL trên Gi0/0 chặn dải mạng Khách (192.168.30.x) truy cập Finance-Server (10.50.0.10), nhưng vẫn cho phép PC-IT (192.168.10.10) đi qua!',
    difficulty: 'Thử thách',
    autoMdixDefault: true,
    hint: '1) Nối dây PC-IT ↔ R1-Firewall (Gi0/1) bằng Cáp chéo & bật Gi0/1. 2) Thử Ping từ PC-Khách → 10.50.0.10 (sẽ thấy ACL chặn!). 3) Thử Ping từ PC-IT → 10.50.0.10 (thông thành công!).',
    hints: [
      'Luật ACL inbound được gắn riêng lên cổng `Gi0/0 (Guest ACL)` để lọc lưu lượng từ mạng Khách (`192.168.30.0/24`). Mạng IT (`192.168.10.0/24`) đi vào cổng `Gi0/1 (IT)` không bị chặn.',
      'Hãy nối `PC-IT (Fa0)` vào đúng cổng `Gi0/1 (IT)` trên `R1-Firewall` (đang tắt `shutdown`) rồi bật cổng `no shutdown`.',
      '1) Chọn "Cáp chéo" nối PC-IT (Fa0) ↔ R1-Firewall (Gi0/1). 2) Vào R1-Firewall bật ON (up) cho Gi0/1. 3) Chạy Ping kiểm chứng: PC-Khách → 10.50.0.10 bị ACL chặn, còn PC-IT → 10.50.0.10 thông 100%!',
    ],
    solutionConfig: `! 1. Đấu dây: PC-IT (Fa0) <-- Cáp chéo --> R1-Firewall (Gi0/1)
!
! 2. Bật cổng Gi0/1 (IT) trên R1-Firewall:
R1-Firewall> enable
R1-Firewall# configure terminal
R1-Firewall(config)# interface gi0/1
R1-Firewall(config-if)# no shutdown
R1-Firewall(config-if)# end
R1-Firewall# show ip interface brief
!
! 3. Kiểm chứng 2 chiều:
!    PC-Khách -> ping 10.50.0.10 (BỊ CHẶN bởi inbound ACL trên Gi0/0)
!    PC-IT    -> ping 10.50.0.10 (THÔNG qua Gi0/1 -> Gi0/2)`,
    defaultPing: { fromDeviceId: 'guest', targetIp: '10.50.0.10' },
    devices: [
      { id: 'guest', name: 'PC-Khách (.30.5)', kind: 'laptop', x: 120, y: 120, gateway: '192.168.30.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.30.5', mask: '255.255.255.0', duplex: 'auto' }] },
      { id: 'it', name: 'PC-IT (.10.10)', kind: 'pc', x: 120, y: 300, gateway: '192.168.10.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.10', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'rfw',
        name: 'R1-Firewall (ACL)',
        kind: 'router',
        x: 410,
        y: 210,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0 (Guest ACL)', media: 'rj45', adminUp: true, ip: '192.168.30.1', mask: '255.255.255.0', aclDenySubnet: '192.168.30.', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (IT)', media: 'rj45', adminUp: false, ip: '192.168.10.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/2', name: 'Gi0/2 (Server)', media: 'rj45', adminUp: true, ip: '10.50.0.1', mask: '255.255.255.0', duplex: 'auto' },
        ],
      },
      { id: 'fin', name: 'Finance-Server', kind: 'server', x: 700, y: 210, gateway: '10.50.0.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.50.0.10', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'acl-1', cable: 'crossover', fromDeviceId: 'guest', fromPortId: 'fa0', toDeviceId: 'rfw', toPortId: 'gi0/0' },
      { id: 'acl-2', cable: 'crossover', fromDeviceId: 'rfw', fromPortId: 'gi0/2', toDeviceId: 'fin', toPortId: 'fa0' },
    ],
    goals: [
      { id: 'g1', label: 'Nối PC-IT ↔ R1-Firewall (Gi0/1) & bật cổng no shutdown', check: (d, l, m) => hasUpLinkBetween('it', 'rfw', d, l, m) },
      { id: 'g2', label: 'PC-IT ping thông Finance-Server (10.50.0.10) & PC-Khách bị ACL chặn!', check: (d, l, m) => simulatePing('it', '10.50.0.10', d, l, m).ok && !simulatePing('guest', '10.50.0.10', d, l, m).ok },
    ],
  },
  {
    id: 'd4-l2-portsec',
    domainId: 'domain-4',
    objectiveRef: '4.7',
    badge: 'D4.7 · Port Security',
    title: 'Khóa chặn thiết bị lạ bằng Switch Port Security (Layer 2)',
    subtitle:
      'Kẻ lạ (Rogue-Laptop) vừa tự cắm dây vào cổng Fa0/2 của SW-Access và đang ping được vào Server nội bộ! Hãy bật Port Security trên Fa0/2 để chặn đứng thiết bị lạ ngay lập tức.',
    difficulty: 'Trung cấp',
    autoMdixDefault: true,
    hint: 'Thử Ping từ Rogue-Laptop → File-Server (hiện đang THÔNG!). Sau đó bấm vào SW-Access → bật công tắc "Port Security" ở cổng Fa0/2 (hoặc vào CLI gõ: int fa0/2 → switchport port-security) rồi Ping lại sẽ bị khóa chặn!',
    hints: [
      'Cổng `Fa0/1` của nhân viên đã bật Port Security, nhưng cổng trống `Fa0/2` nơi Rogue-Laptop cắm vào vẫn đang TẮT bảo vệ Layer 2.',
      'Bấm chọn `SW-Access`, xác định cổng `Fa0/2 (Cổng trống)` rồi bật `Port-Sec: ON` (hoặc dùng Cisco IOS CLI với lệnh `switchport port-security` trong `interface fa0/2`).',
      '1) Chạy Ping thử từ Rogue-Laptop → 192.168.5.100 để thấy lỗ hổng. 2) Bấm SW-Access → tab CLI gõ: `enable` → `conf t` → `interface fa0/2` → `switchport port-security` → `end`. 3) Chạy Ping lại: Rogue-Laptop bị chặn, PC-NhânViên vẫn thông!',
    ],
    solutionConfig: `! Bật Layer 2 Port Security trên cổng Fa0/2 của SW-Access:
SW-Access> enable
SW-Access# configure terminal
SW-Access(config)# interface fa0/2
SW-Access(config-if)# switchport mode access
SW-Access(config-if)# switchport port-security
SW-Access(config-if)# end
SW-Access# show running-config
SW-Access# show mac address-table`,
    defaultPing: { fromDeviceId: 'rogue', targetIp: '192.168.5.100' },
    devices: [
      { id: 'staff', name: 'PC-NhânViên', kind: 'pc', x: 120, y: 120, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.5.10', mask: '255.255.255.0', duplex: 'auto' }] },
      { id: 'rogue', name: 'Rogue-Laptop (Lạ!)', kind: 'laptop', roleTag: 'rogue', x: 120, y: 300, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.5.99', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'sw1',
        name: 'SW-Access',
        kind: 'switch',
        x: 410,
        y: 210,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1 (Staff)', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, portSecurity: true, duplex: 'auto' },
          { id: 'fa0/2', name: 'Fa0/2 (Cổng trống)', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, portSecurity: false, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        ],
      },
      { id: 'srv1', name: 'File-Server', kind: 'server', x: 700, y: 210, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.5.100', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'ps-1', cable: 'straight', fromDeviceId: 'staff', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/1' },
      { id: 'ps-2', cable: 'straight', fromDeviceId: 'rogue', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/2' },
      { id: 'ps-3', cable: 'straight', fromDeviceId: 'sw1', fromPortId: 'fa0/24', toDeviceId: 'srv1', toPortId: 'fa0' },
    ],
    goals: [
      { id: 'g1', label: 'Bật Port Security trên cổng SW-Access (Fa0/2)', check: (d) => Boolean(d.find((x) => x.id === 'sw1')?.ports.find((p) => p.id === 'fa0/2')?.portSecurity) },
      { id: 'g2', label: 'Rogue-Laptop bị chặn hoàn toàn, còn PC-NhânViên vẫn ping thông File-Server', check: (d, l, m) => !simulatePing('rogue', '192.168.5.100', d, l, m).ok && simulatePing('staff', '192.168.5.100', d, l, m).ok },
    ],
  },

  /* ===================== DOMAIN 5 ===================== */
  {
    id: 'd5-netops-mgmt',
    domainId: 'domain-5',
    objectiveRef: '5.4 · 5.5 · 5.6',
    badge: 'D5 · Ansible/SNMP/Syslog',
    title: 'Đấu nối Mạng Quản trị Out-of-Band (Ansible + SNMPv3 + Syslog)',
    subtitle:
      'Kết nối máy chủ điều khiển NetOps (Ansible + NMS SNMP/Syslog) vào SW-Mgmt riêng biệt (VLAN 99) nối tới R1-Core để tự động hóa cấu hình và thu thập nhật ký Syslog.',
    difficulty: 'Trung cấp',
    autoMdixDefault: false,
    hint: '1) Nối NetOps-Controller (Fa0) ↔ SW-Mgmt (Fa0/1) bằng Cáp thẳng. 2) Nối SW-Mgmt (Fa0/24) ↔ R1-Core (Gi0/0) bằng Cáp thẳng và bật cổng Gi0/0 trên R1-Core. 3) Ping kiểm tra Ansible SSH tới R1-Core (10.99.99.1)!',
    hints: [
      'Mạng quản trị Out-of-Band (OOB) tách biệt hoàn toàn lưu lượng quản trị (SSH/Ansible/SNMP/Syslog) trên VLAN 99 qua SW-Mgmt.',
      'Cả 2 tuyến `Server ↔ Switch` và `Switch ↔ Router` đều là thiết bị khác nhóm → dùng Cáp thẳng, và nhớ bật `no shutdown` trên cổng `Gi0/0 (Mgmt)` của `R1-Core`.',
      '1) Chọn "Cáp thẳng" nối Ansible + NMS Server (Fa0) ↔ SW-Mgmt (Fa0/1). 2) Nối SW-Mgmt (Fa0/24) ↔ R1-Core (Gi0/0). 3) Vào R1-Core bật ON (up) cổng Gi0/0. 4) Chạy Ping từ Ansible Server → 10.99.99.1.',
    ],
    solutionConfig: `! 1. Đấu dây mạng quản trị OOB (VLAN 99):
!    Ansible + NMS Server (Fa0) <-- Cáp thẳng --> SW-Mgmt (Fa0/1)
!    SW-Mgmt (Fa0/24)           <-- Cáp thẳng --> R1-Core (Gi0/0)
!
! 2. Bật cổng quản trị trên R1-Core:
R1-Core> enable
R1-Core# configure terminal
R1-Core(config)# interface gi0/0
R1-Core(config-if)# no shutdown
R1-Core(config-if)# end
R1-Core# show ip interface brief
R1-Core# show arp`,
    defaultPing: { fromDeviceId: 'netops', targetIp: '10.99.99.1' },
    devices: [
      { id: 'netops', name: 'Ansible + NMS Server', kind: 'server', x: 135, y: 215, gateway: '10.99.99.1', ports: [{ id: 'fa0', name: 'Fa0 (Mgmt)', media: 'rj45', adminUp: true, ip: '10.99.99.50', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'swm',
        name: 'SW-Mgmt (OOB)',
        kind: 'switch',
        x: 410,
        y: 215,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 99, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 99, duplex: 'auto' },
        ],
      },
      {
        id: 'r1',
        name: 'R1-Core (SSH/SNMP)',
        kind: 'router',
        x: 685,
        y: 215,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0 (Mgmt)', media: 'rj45', adminUp: false, ip: '10.99.99.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
    ],
    links: [],
    goals: [
      { id: 'g1', label: 'Nối Ansible + NMS Server ↔ SW-Mgmt bằng Cáp thẳng', check: (d, l, m) => hasUpLinkBetween('netops', 'swm', d, l, m, 'straight') },
      { id: 'g2', label: 'Nối SW-Mgmt ↔ R1-Core (Gi0/0) bằng Cáp thẳng & bật cổng R1-Core', check: (d, l, m) => hasUpLinkBetween('swm', 'r1', d, l, m, 'straight') },
      { id: 'g3', label: 'Ansible Server ping thông R1-Core (10.99.99.1) sẵn sàng chạy Playbook', check: (d, l, m) => simulatePing('netops', '10.99.99.1', d, l, m).ok },
    ],
  },

  /* ===================== SANDBOX ===================== */
  {
    id: 'sandbox',
    domainId: 'sandbox',
    objectiveRef: 'Tự do',
    badge: 'Tự do · Sandbox',
    title: 'Tự thiết kế sơ đồ mạng của riêng bạn',
    subtitle:
      'Thả thêm không giới hạn PC, Laptop, Server, Switch, Router, AP từ thanh thiết bị bên dưới; kéo thả tự do, đấu từng cổng và chạy lệnh Cisco IOS / Ping trực quan.',
    difficulty: 'Cơ bản',
    autoMdixDefault: true,
    hint: 'Bấm "+ PC", "+ Switch", "+ Router" bên dưới → chọn loại cáp để cắm từng cổng → bấm thiết bị chỉnh IP/VLAN/Duplex/Port Security hoặc gõ lệnh CLI.',
    hints: [
      'Chọn nhanh 1 trong 6 mẫu khởi đầu (Preset) ngay phía trên để dựng sẵn Router-on-a-Stick, 2-Switch Trunk, OSPF 3-Router, NAT/ACL hoặc HSRP trong 1 cú bấm.',
      'Dùng nút "Hoàn tác" nếu nối nhầm dây, dùng "Lưu .json" / "Mở .json" để lưu lại bài tập đang dựng, và "Xuất show run" để lấy toàn bộ cấu hình Cisco IOS.',
      'Chuyển sang tab CLI trên Router/Switch, gõ `enable` → `conf t` → `int gi0/0`, dùng phím `Tab` để tự hoàn thành lệnh, phím `?` để xem gợi ý lệnh theo từng chế độ, và `↑/↓` để gọi lại lịch sử lệnh.',
    ],
    solutionConfig: `! Quy trình dựng nhanh mô hình trong Sandbox:
! 1. Chọn 1 Preset khởi đầu hoặc thêm thiết bị (+ PC / + Switch / + Router)
! 2. Chọn loại cáp (Thẳng / Chéo / Quang SFP / Console) để nối từng cổng
! 3. Cấu hình IP / VLAN / Trunk qua tab Cấu hình hoặc CLI:
Router-1> enable
Router-1# configure terminal
Router-1(config)# interface gi0/0
Router-1(config-if)# ip address 192.168.1.1 255.255.255.0
Router-1(config-if)# no shutdown
Router-1(config-if)# end
Router-1# show ip route
Router-1# show arp`,
    devices: [
      {
        id: 'sb-r1',
        name: 'Router-1',
        kind: 'router',
        x: 410,
        y: 120,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.1.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '192.168.2.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/2', name: 'Gi0/2 (SFP)', media: 'sfp', adminUp: false, ip: '', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'sb-sw1',
        name: 'Switch-1',
        kind: 'switch',
        x: 250,
        y: 265,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (SFP)', media: 'sfp', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
    ],
    links: [],
    goals: [],
  },
];

/* =====================================================================
   6 SANDBOX STARTER PRESETS (M17)
   ===================================================================== */
export const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: 'preset-blank',
    label: 'Trống (R1 + SW1)',
    description: 'Khung trắng cơ bản gồm 1 Router và 1 Switch để tự dựng sơ đồ từ đầu.',
    autoMdixDefault: true,
    devices: [
      {
        id: 'sb-r1',
        name: 'Router-1',
        kind: 'router',
        x: 410,
        y: 120,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.1.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '192.168.2.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/2', name: 'Gi0/2 (SFP)', media: 'sfp', adminUp: false, ip: '', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'sb-sw1',
        name: 'Switch-1',
        kind: 'switch',
        x: 250,
        y: 265,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (SFP)', media: 'sfp', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
    ],
    links: [],
  },
  {
    id: 'preset-roas',
    label: 'Router-on-a-Stick (ROAS)',
    description: 'Định tuyến liên VLAN 10 & VLAN 20 qua R1 kết hợp Switch 2960.',
    autoMdixDefault: true,
    defaultPing: { fromDeviceId: 'roas-pc1', targetIp: '192.168.20.10' },
    devices: [
      {
        id: 'roas-r1',
        name: 'R1-ROAS',
        kind: 'router',
        x: 410,
        y: 95,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0 (V10)', media: 'rj45', adminUp: true, ip: '192.168.10.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (V20)', media: 'rj45', adminUp: true, ip: '192.168.20.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'roas-sw1',
        name: 'SW1-VLAN',
        kind: 'switch',
        x: 410,
        y: 230,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 10, duplex: 'auto' },
          { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 20, duplex: 'auto' },
          { id: 'fa0/23', name: 'Fa0/23', media: 'rj45', adminUp: true, mode: 'access', vlan: 10, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 20, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'roas-pc1',
        name: 'PC-VLAN10',
        kind: 'pc',
        x: 165,
        y: 330,
        gateway: '192.168.10.1',
        ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.10', mask: '255.255.255.0', duplex: 'auto' }],
      },
      {
        id: 'roas-pc2',
        name: 'PC-VLAN20',
        kind: 'pc',
        x: 655,
        y: 330,
        gateway: '192.168.20.1',
        ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.20.10', mask: '255.255.255.0', duplex: 'auto' }],
      },
    ],
    links: [
      { id: 'roas-l1', cable: 'straight', fromDeviceId: 'roas-pc1', fromPortId: 'fa0', toDeviceId: 'roas-sw1', toPortId: 'fa0/1' },
      { id: 'roas-l2', cable: 'straight', fromDeviceId: 'roas-pc2', fromPortId: 'fa0', toDeviceId: 'roas-sw1', toPortId: 'fa0/2' },
      { id: 'roas-l3', cable: 'straight', fromDeviceId: 'roas-sw1', fromPortId: 'fa0/23', toDeviceId: 'roas-r1', toPortId: 'gi0/0' },
      { id: 'roas-l4', cable: 'straight', fromDeviceId: 'roas-sw1', fromPortId: 'fa0/24', toDeviceId: 'roas-r1', toPortId: 'gi0/1' },
    ],
  },
  {
    id: 'preset-trunk',
    label: '2-Switch 802.1Q Trunk',
    description: '2 Switch nối Trunk 802.1Q mang song song VLAN 10 và VLAN 20.',
    autoMdixDefault: false,
    defaultPing: { fromDeviceId: 'tr-pc1', targetIp: '192.168.10.12' },
    devices: [
      { id: 'tr-pc1', name: 'PC-A (V10)', kind: 'pc', x: 115, y: 120, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.11', mask: '255.255.255.0', duplex: 'auto' }] },
      { id: 'tr-pc2', name: 'PC-B (V20)', kind: 'pc', x: 115, y: 300, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.20.11', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'tr-sw1',
        name: 'SW1-Access',
        kind: 'switch',
        x: 310,
        y: 210,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 10, duplex: 'auto' },
          { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 20, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      {
        id: 'tr-sw2',
        name: 'SW2-Access',
        kind: 'switch',
        x: 515,
        y: 210,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 10, duplex: 'auto' },
          { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 20, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'trunk', vlan: 1, duplex: 'auto' },
          { id: 'con0', name: 'Console', media: 'console', adminUp: true },
        ],
      },
      { id: 'tr-pc3', name: 'PC-C (V10)', kind: 'pc', x: 705, y: 120, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.12', mask: '255.255.255.0', duplex: 'auto' }] },
      { id: 'tr-pc4', name: 'PC-D (V20)', kind: 'pc', x: 705, y: 300, ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.20.12', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'tr-l1', cable: 'straight', fromDeviceId: 'tr-pc1', fromPortId: 'fa0', toDeviceId: 'tr-sw1', toPortId: 'fa0/1' },
      { id: 'tr-l2', cable: 'straight', fromDeviceId: 'tr-pc2', fromPortId: 'fa0', toDeviceId: 'tr-sw1', toPortId: 'fa0/2' },
      { id: 'tr-l3', cable: 'crossover', fromDeviceId: 'tr-sw1', fromPortId: 'fa0/24', toDeviceId: 'tr-sw2', toPortId: 'fa0/24' },
      { id: 'tr-l4', cable: 'straight', fromDeviceId: 'tr-pc3', fromPortId: 'fa0', toDeviceId: 'tr-sw2', toPortId: 'fa0/1' },
      { id: 'tr-l5', cable: 'straight', fromDeviceId: 'tr-pc4', fromPortId: 'fa0', toDeviceId: 'tr-sw2', toPortId: 'fa0/2' },
    ],
  },
  {
    id: 'preset-ospf',
    label: 'OSPF 3-Router Triangle',
    description: 'Tam giác 3 Router OSPF Area 0 dự phòng đầy đủ kèm PC và Server.',
    autoMdixDefault: true,
    defaultPing: { fromDeviceId: 'os-pc1', targetIp: '10.2.0.50' },
    devices: [
      { id: 'os-pc1', name: 'PC-LAN1', kind: 'pc', x: 95, y: 205, gateway: '10.1.0.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.1.0.10', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'os-r1',
        name: 'R1-OSPF',
        kind: 'router',
        x: 265,
        y: 130,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '10.1.0.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '10.12.0.1', mask: '255.255.255.252', duplex: 'auto' },
          { id: 'gi0/2', name: 'Gi0/2 (SFP)', media: 'sfp', adminUp: true, ip: '10.13.0.1', mask: '255.255.255.252', duplex: 'auto' },
        ],
      },
      {
        id: 'os-r2',
        name: 'R2-OSPF',
        kind: 'router',
        x: 555,
        y: 130,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '10.2.0.1', mask: '255.255.255.0', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '10.12.0.2', mask: '255.255.255.252', duplex: 'auto' },
          { id: 'gi0/2', name: 'Gi0/2 (SFP)', media: 'sfp', adminUp: true, ip: '10.23.0.2', mask: '255.255.255.252', duplex: 'auto' },
        ],
      },
      {
        id: 'os-r3',
        name: 'R3-OSPF',
        kind: 'router',
        x: 410,
        y: 310,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0 (SFP)', media: 'sfp', adminUp: true, ip: '10.13.0.2', mask: '255.255.255.252', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (SFP)', media: 'sfp', adminUp: true, ip: '10.23.0.1', mask: '255.255.255.252', duplex: 'auto' },
        ],
      },
      { id: 'os-srv', name: 'HQ-Server', kind: 'server', x: 725, y: 205, gateway: '10.2.0.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.2.0.50', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'os-l1', cable: 'crossover', fromDeviceId: 'os-pc1', fromPortId: 'fa0', toDeviceId: 'os-r1', toPortId: 'gi0/0' },
      { id: 'os-l2', cable: 'crossover', fromDeviceId: 'os-r1', fromPortId: 'gi0/1', toDeviceId: 'os-r2', toPortId: 'gi0/1' },
      { id: 'os-l3', cable: 'fiber', fromDeviceId: 'os-r1', fromPortId: 'gi0/2', toDeviceId: 'os-r3', toPortId: 'gi0/0' },
      { id: 'os-l4', cable: 'fiber', fromDeviceId: 'os-r3', fromPortId: 'gi0/1', toDeviceId: 'os-r2', toPortId: 'gi0/2' },
      { id: 'os-l5', cable: 'crossover', fromDeviceId: 'os-r2', fromPortId: 'gi0/0', toDeviceId: 'os-srv', toPortId: 'fa0' },
    ],
  },
  {
    id: 'preset-nat-acl',
    label: 'NAT/PAT + Extended ACL',
    description: 'Router biên dịch PAT Overload ra WAN và lọc mạng Guest bằng ACL.',
    autoMdixDefault: true,
    defaultPing: { fromDeviceId: 'na-staff', targetIp: '203.0.113.8' },
    devices: [
      { id: 'na-staff', name: 'PC-Staff (.10.10)', kind: 'pc', x: 120, y: 125, gateway: '192.168.10.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.10', mask: '255.255.255.0', duplex: 'auto' }] },
      { id: 'na-guest', name: 'PC-Guest (.30.5)', kind: 'laptop', x: 120, y: 295, gateway: '192.168.30.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.30.5', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'na-edge',
        name: 'R-Edge (NAT+ACL)',
        kind: 'router',
        x: 410,
        y: 210,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0 (Inside)', media: 'rj45', adminUp: true, ip: '192.168.10.1', mask: '255.255.255.0', natRole: 'inside', duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1 (Guest ACL)', media: 'rj45', adminUp: true, ip: '192.168.30.1', mask: '255.255.255.0', natRole: 'inside', aclDenySubnet: '192.168.30.', duplex: 'auto' },
          { id: 'gi0/2', name: 'Gi0/2 (Outside)', media: 'rj45', adminUp: true, ip: '203.0.113.1', mask: '255.255.255.0', natRole: 'outside', duplex: 'auto' },
        ],
      },
      { id: 'na-pub', name: 'Public-Web (.8)', kind: 'server', x: 700, y: 210, gateway: '203.0.113.1', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '203.0.113.8', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'na-l1', cable: 'crossover', fromDeviceId: 'na-staff', fromPortId: 'fa0', toDeviceId: 'na-edge', toPortId: 'gi0/0' },
      { id: 'na-l2', cable: 'crossover', fromDeviceId: 'na-guest', fromPortId: 'fa0', toDeviceId: 'na-edge', toPortId: 'gi0/1' },
      { id: 'na-l3', cable: 'crossover', fromDeviceId: 'na-edge', fromPortId: 'gi0/2', toDeviceId: 'na-pub', toPortId: 'fa0' },
    ],
  },
  {
    id: 'preset-hsrp',
    label: 'HSRP Dual-Gateway',
    description: 'Cặp Gateway dự phòng HSRP (Active Pri 110 / Standby Pri 100) với VIP .254.',
    autoMdixDefault: true,
    defaultPing: { fromDeviceId: 'hs-pc1', targetIp: '10.99.0.10' },
    devices: [
      { id: 'hs-pc1', name: 'PC-LAN (.10.10)', kind: 'pc', x: 95, y: 215, gateway: '192.168.10.254', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.10', mask: '255.255.255.0', duplex: 'auto' }] },
      {
        id: 'hs-sw1',
        name: 'SW-LAN',
        kind: 'switch',
        x: 255,
        y: 215,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/23', name: 'Fa0/23', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        ],
      },
      {
        id: 'hs-r1',
        name: 'R1-Active (110)',
        kind: 'router',
        x: 445,
        y: 110,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.10.1', mask: '255.255.255.0', hsrpVip: '192.168.10.254', hsrpPriority: 110, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '10.99.0.1', mask: '255.255.255.0', hsrpVip: '10.99.0.254', hsrpPriority: 110, duplex: 'auto' },
        ],
      },
      {
        id: 'hs-r2',
        name: 'R2-Standby (100)',
        kind: 'router',
        x: 445,
        y: 315,
        ports: [
          { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.10.2', mask: '255.255.255.0', hsrpVip: '192.168.10.254', hsrpPriority: 100, duplex: 'auto' },
          { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '10.99.0.2', mask: '255.255.255.0', hsrpVip: '10.99.0.254', hsrpPriority: 100, duplex: 'auto' },
        ],
      },
      {
        id: 'hs-sw2',
        name: 'SW-DC',
        kind: 'switch',
        x: 615,
        y: 215,
        ports: [
          { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/23', name: 'Fa0/23', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
          { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, duplex: 'auto' },
        ],
      },
      { id: 'hs-srv', name: 'App-Server', kind: 'server', x: 745, y: 215, gateway: '10.99.0.254', ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.99.0.10', mask: '255.255.255.0', duplex: 'auto' }] },
    ],
    links: [
      { id: 'hs-l1', cable: 'straight', fromDeviceId: 'hs-pc1', fromPortId: 'fa0', toDeviceId: 'hs-sw1', toPortId: 'fa0/1' },
      { id: 'hs-l2', cable: 'straight', fromDeviceId: 'hs-sw1', fromPortId: 'fa0/23', toDeviceId: 'hs-r1', toPortId: 'gi0/0' },
      { id: 'hs-l3', cable: 'straight', fromDeviceId: 'hs-sw1', fromPortId: 'fa0/24', toDeviceId: 'hs-r2', toPortId: 'gi0/0' },
      { id: 'hs-l4', cable: 'straight', fromDeviceId: 'hs-r1', fromPortId: 'gi0/1', toDeviceId: 'hs-sw2', toPortId: 'fa0/23' },
      { id: 'hs-l5', cable: 'straight', fromDeviceId: 'hs-r2', fromPortId: 'gi0/1', toDeviceId: 'hs-sw2', toPortId: 'fa0/24' },
      { id: 'hs-l6', cable: 'straight', fromDeviceId: 'hs-sw2', fromPortId: 'fa0/1', toDeviceId: 'hs-srv', toPortId: 'fa0' },
    ],
  },
];
