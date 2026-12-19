export type FlowNodeKind = 'pc' | 'switch' | 'router' | 'server' | 'cloud';

export interface FlowNode {
  id: string;
  label: string;
  sublabel?: string;
  ip?: string;
  mac?: string;
  kind: FlowNodeKind;
  /** Center X in SVG viewBox 0..720 */
  x: number;
  /** Center Y in SVG viewBox 0..190 */
  y: number;
}

export interface FlowLink {
  id: string;
  from: string;
  to: string;
  fromPort?: string;
  toPort?: string;
  label?: string;
  kind?: 'access' | 'trunk' | 'wan' | 'routed';
}

export interface PacketHeaders {
  l2: {
    srcMac: string;
    dstMac: string;
    vlanTag?: string;
    etherType?: string;
  };
  l3: {
    srcIp: string;
    dstIp: string;
    ttl: string;
  };
  l4: {
    protocol: string;
    srcPort?: string;
    dstPort?: string;
    info?: string;
  };
}

export type HeaderFieldKey =
  | 'l2.srcMac'
  | 'l2.dstMac'
  | 'l2.vlanTag'
  | 'l2.etherType'
  | 'l3.srcIp'
  | 'l3.dstIp'
  | 'l3.ttl'
  | 'l4.protocol'
  | 'l4.srcPort'
  | 'l4.dstPort';

export interface StateTableRow {
  id: string;
  cells: string[];
  highlight?: 'new' | 'matched' | 'updated' | 'dim';
}

export interface StateTable {
  id: string;
  device: string;
  title: string;
  columns: string[];
  rows: StateTableRow[];
  emptyMessage?: string;
}

export type PacketBadgeTone = 'blue' | 'ok' | 'warn' | 'err';

export interface FlowStep {
  id: string;
  title: string;
  badge: string;
  tone: PacketBadgeTone;
  fromNode: string;
  toNode: string;
  /** Optional intermediate nodes traversed smoothly in sequence during this hop */
  viaNodes?: string[];
  /** Optional additional simultaneous target nodes (e.g. L2 broadcast flooding) */
  extraToNodes?: string[];
  packetLabel: string;
  explanationVi: string;
  examTipVi?: string;
  headers: PacketHeaders;
  changedFields: HeaderFieldKey[];
  tables: StateTable[];
}

export interface PacketFlowScenario {
  lessonSlug: string;
  objectiveCode: string;
  title: string;
  subtitle: string;
  legendNote: string;
  nodes: FlowNode[];
  links: FlowLink[];
  steps: FlowStep[];
}

export const PACKET_FLOWS: Record<string, PacketFlowScenario> = {
  /* =========================================================================
   * 1. 0.3 — ARP Broadcast → Switch MAC Learning → Unicast Reply → ICMP Echo
   * ========================================================================= */
  '0-3-ethernet-dia-chi-mac-va-arp': {
    lessonSlug: '0-3-ethernet-dia-chi-mac-va-arp',
    objectiveCode: '0.3',
    title: 'ARP Broadcast → Học bảng MAC → Unicast Reply → ICMP Echo',
    subtitle:
      'Quan sát cách SW1 học Source MAC vào bảng CAM, flood ARP Request (FF:FF:FF:FF:FF:FF), chuyển tiếp Unicast ARP Reply và đẩy khung ICMP trực tiếp tới đích.',
    legendNote: 'Switch L2 học từ Src MAC, quyết định forward theo Dst MAC và không đổi MAC/TTL.',
    nodes: [
      {
        id: 'pc-a',
        label: 'PC-A',
        sublabel: 'AA:AA:..:01',
        ip: '192.168.1.10',
        mac: 'AA:AA:AA:00:00:01',
        kind: 'pc',
        x: 88,
        y: 95,
      },
      {
        id: 'sw1',
        label: 'SW1',
        sublabel: 'Catalyst L2',
        ip: 'VLAN 1',
        kind: 'switch',
        x: 340,
        y: 95,
      },
      {
        id: 'pc-b',
        label: 'PC-B',
        sublabel: 'BB:BB:..:02',
        ip: '192.168.1.20',
        mac: 'BB:BB:BB:00:00:02',
        kind: 'pc',
        x: 618,
        y: 44,
      },
      {
        id: 'pc-c',
        label: 'PC-C',
        sublabel: 'CC:CC:..:03',
        ip: '192.168.1.30',
        mac: 'CC:CC:CC:00:00:03',
        kind: 'pc',
        x: 618,
        y: 148,
      },
    ],
    links: [
      { id: 'l-a-sw', from: 'pc-a', to: 'sw1', fromPort: 'Fa0', toPort: 'Fa0/1', kind: 'access' },
      { id: 'l-sw-b', from: 'sw1', to: 'pc-b', fromPort: 'Fa0/2', toPort: 'Fa0', kind: 'access' },
      { id: 'l-sw-c', from: 'sw1', to: 'pc-c', fromPort: 'Fa0/3', toPort: 'Fa0', kind: 'access' },
    ],
    steps: [
      {
        id: 'arp-1',
        title: 'PC-A phát ARP Request (Broadcast) lên SW1',
        badge: 'ARP Broadcast',
        tone: 'warn',
        fromNode: 'pc-a',
        toNode: 'sw1',
        packetLabel: 'ARP Req · FF:FF..',
        explanationVi:
          'PC-A muốn ping 192.168.1.20 nhưng bảng ARP Cache đang trống. PC-A tạo khung ARP Request với Dst MAC Broadcast (FF:FF:FF:FF:FF:FF) gửi vào cổng Fa0/1 của SW1. Ngay khi nhận frame, SW1 đọc Src MAC và ghi ngay AA:AA:AA:00:00:01 → Fa0/1 vào bảng CAM.',
        examTipVi:
          'Switch luôn học địa chỉ MAC nguồn (Source MAC) của khung đi vào trước khi quyết định chuyển tiếp.',
        headers: {
          l2: {
            srcMac: 'AA:AA:AA:00:00:01',
            dstMac: 'FF:FF:FF:FF:FF:FF',
            etherType: '0x0806 (ARP)',
          },
          l3: {
            srcIp: '192.168.1.10',
            dstIp: '192.168.1.20',
            ttl: 'N/A (ARP)',
          },
          l4: {
            protocol: 'ARP Request (Op=1)',
            info: 'Who has 192.168.1.20? Tell 192.168.1.10',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l2.etherType', 'l4.protocol'],
        tables: [
          {
            id: 'cam-sw1',
            device: 'SW1',
            title: 'MAC / CAM Table',
            columns: ['MAC Address', 'VLAN', 'Port', 'Type'],
            rows: [
              {
                id: 'r-pca',
                cells: ['AA:AA:AA:00:00:01', '1', 'Fa0/1', 'Dynamic'],
                highlight: 'new',
              },
            ],
          },
          {
            id: 'arp-pca',
            device: 'PC-A',
            title: 'ARP Cache',
            columns: ['IP Address', 'MAC Address', 'State'],
            rows: [],
            emptyMessage: 'Trống — đang chờ ARP Reply cho 192.168.1.20',
          },
        ],
      },
      {
        id: 'arp-2',
        title: 'SW1 Flood ARP Broadcast ra mọi cổng cùng VLAN (trừ Fa0/1)',
        badge: 'L2 Flood',
        tone: 'warn',
        fromNode: 'sw1',
        toNode: 'pc-b',
        extraToNodes: ['pc-c'],
        packetLabel: 'Flood → Fa0/2 & Fa0/3',
        explanationVi:
          'Thấy Dst MAC là FF:FF:FF:FF:FF:FF, SW1 nhân bản (flood) khung ra cả Fa0/2 (PC-B) và Fa0/3 (PC-C), ngoại trừ cổng nhận Fa0/1. PC-C thấy Target IP 192.168.1.20 không khớp mình nên hủy bỏ (drop). PC-B khớp IP nên lưu MAC của PC-A vào ARP Cache và chuẩn bị trả lời.',
        examTipVi:
          'ARP Request là Broadcast ở Layer 2 nên bị chặn lại tại biên giới Router (Broadcast Domain).',
        headers: {
          l2: {
            srcMac: 'AA:AA:AA:00:00:01',
            dstMac: 'FF:FF:FF:FF:FF:FF',
            etherType: '0x0806 (ARP)',
          },
          l3: {
            srcIp: '192.168.1.10',
            dstIp: '192.168.1.20',
            ttl: 'N/A (ARP)',
          },
          l4: {
            protocol: 'ARP Request (Op=1)',
            info: 'PC-B: Khớp IP · PC-C: Drop',
          },
        },
        changedFields: ['l2.dstMac'],
        tables: [
          {
            id: 'cam-sw1',
            device: 'SW1',
            title: 'MAC / CAM Table',
            columns: ['MAC Address', 'VLAN', 'Port', 'Type'],
            rows: [
              {
                id: 'r-pca',
                cells: ['AA:AA:AA:00:00:01', '1', 'Fa0/1', 'Dynamic'],
              },
            ],
          },
          {
            id: 'arp-pcb',
            device: 'PC-B',
            title: 'ARP Cache',
            columns: ['IP Address', 'MAC Address', 'State'],
            rows: [
              {
                id: 'r-pcb-a',
                cells: ['192.168.1.10', 'AA:AA:AA:00:00:01', 'Dynamic'],
                highlight: 'new',
              },
            ],
          },
        ],
      },
      {
        id: 'arp-3',
        title: 'PC-B gửi ARP Reply (Unicast) về SW1',
        badge: 'ARP Unicast',
        tone: 'blue',
        fromNode: 'pc-b',
        toNode: 'sw1',
        packetLabel: 'ARP Reply (Unicast)',
        explanationVi:
          'PC-B trả lời bằng khung ARP Reply dạng Unicast (Src MAC = PC-B, Dst MAC = PC-A) đi vào cổng Fa0/2 của SW1. SW1 lập tức học thêm mục BB:BB:BB:00:00:02 → Fa0/2 vào bảng CAM.',
        examTipVi:
          'Bẫy thi CCNA: ARP Request là Broadcast, nhưng ARP Reply luôn là Unicast!',
        headers: {
          l2: {
            srcMac: 'BB:BB:BB:00:00:02',
            dstMac: 'AA:AA:AA:00:00:01',
            etherType: '0x0806 (ARP)',
          },
          l3: {
            srcIp: '192.168.1.20',
            dstIp: '192.168.1.10',
            ttl: 'N/A (ARP)',
          },
          l4: {
            protocol: 'ARP Reply (Op=2)',
            info: '192.168.1.20 is at BB:BB:BB:00:00:02',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l3.srcIp', 'l3.dstIp', 'l4.protocol'],
        tables: [
          {
            id: 'cam-sw1',
            device: 'SW1',
            title: 'MAC / CAM Table',
            columns: ['MAC Address', 'VLAN', 'Port', 'Type'],
            rows: [
              {
                id: 'r-pca',
                cells: ['AA:AA:AA:00:00:01', '1', 'Fa0/1', 'Dynamic'],
                highlight: 'matched',
              },
              {
                id: 'r-pcb',
                cells: ['BB:BB:BB:00:00:02', '1', 'Fa0/2', 'Dynamic'],
                highlight: 'new',
              },
            ],
          },
          {
            id: 'arp-pca',
            device: 'PC-A',
            title: 'ARP Cache',
            columns: ['IP Address', 'MAC Address', 'State'],
            rows: [],
            emptyMessage: 'Đang chờ khung ARP Reply từ SW1...',
          },
        ],
      },
      {
        id: 'arp-4',
        title: 'SW1 chuyển thẳng ARP Reply cho PC-A (không gửi sang PC-C)',
        badge: 'CAM Hit',
        tone: 'ok',
        fromNode: 'sw1',
        toNode: 'pc-a',
        packetLabel: 'Unicast → Fa0/1',
        explanationVi:
          'SW1 tra bảng CAM khớp chính xác AA:AA:AA:00:00:01 nằm ở Fa0/1 nên đẩy thẳng khung ARP Reply về PC-A mà không flood sang PC-C. PC-A cập nhật bảng ARP Cache: 192.168.1.20 → BB:BB:BB:00:00:02.',
        headers: {
          l2: {
            srcMac: 'BB:BB:BB:00:00:02',
            dstMac: 'AA:AA:AA:00:00:01',
            etherType: '0x0806 (ARP)',
          },
          l3: {
            srcIp: '192.168.1.20',
            dstIp: '192.168.1.10',
            ttl: 'N/A (ARP)',
          },
          l4: {
            protocol: 'ARP Reply (Op=2)',
            info: 'PC-A lưu bản ghi ARP thành công',
          },
        },
        changedFields: [],
        tables: [
          {
            id: 'arp-pca',
            device: 'PC-A',
            title: 'ARP Cache',
            columns: ['IP Address', 'MAC Address', 'State'],
            rows: [
              {
                id: 'r-pca-b',
                cells: ['192.168.1.20', 'BB:BB:BB:00:00:02', 'Dynamic'],
                highlight: 'new',
              },
            ],
          },
          {
            id: 'cam-sw1',
            device: 'SW1',
            title: 'MAC / CAM Table',
            columns: ['MAC Address', 'VLAN', 'Port', 'Type'],
            rows: [
              {
                id: 'r-pca',
                cells: ['AA:AA:AA:00:00:01', '1', 'Fa0/1', 'Dynamic'],
                highlight: 'matched',
              },
              {
                id: 'r-pcb',
                cells: ['BB:BB:BB:00:00:02', '1', 'Fa0/2', 'Dynamic'],
              },
            ],
          },
        ],
      },
      {
        id: 'arp-5',
        title: 'PC-A đóng gói ICMP Echo Request (Ping) gửi lên SW1',
        badge: 'ICMP Echo',
        tone: 'blue',
        fromNode: 'pc-a',
        toNode: 'sw1',
        packetLabel: 'ICMP Echo Req',
        explanationVi:
          'Đã có đủ địa chỉ MAC đích trong ARP Cache, PC-A đóng gói gói tin IPv4 (EtherType 0x0800, TTL 128) chứa ICMP Echo Request gửi vào SW1 Fa0/1 với Dst MAC = BB:BB:BB:00:00:02.',
        headers: {
          l2: {
            srcMac: 'AA:AA:AA:00:00:01',
            dstMac: 'BB:BB:BB:00:00:02',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '192.168.1.10',
            dstIp: '192.168.1.20',
            ttl: '128',
          },
          l4: {
            protocol: 'ICMP Echo Request',
            info: 'Type 8 · Code 0 · Seq=1',
          },
        },
        changedFields: [
          'l2.srcMac',
          'l2.dstMac',
          'l2.etherType',
          'l3.srcIp',
          'l3.dstIp',
          'l3.ttl',
          'l4.protocol',
        ],
        tables: [
          {
            id: 'arp-pca',
            device: 'PC-A',
            title: 'ARP Cache',
            columns: ['IP Address', 'MAC Address', 'State'],
            rows: [
              {
                id: 'r-pca-b',
                cells: ['192.168.1.20', 'BB:BB:BB:00:00:02', 'Dynamic'],
                highlight: 'matched',
              },
            ],
          },
          {
            id: 'cam-sw1',
            device: 'SW1',
            title: 'MAC / CAM Table',
            columns: ['MAC Address', 'VLAN', 'Port', 'Type'],
            rows: [
              {
                id: 'r-pca',
                cells: ['AA:AA:AA:00:00:01', '1', 'Fa0/1', 'Dynamic'],
              },
              {
                id: 'r-pcb',
                cells: ['BB:BB:BB:00:00:02', '1', 'Fa0/2', 'Dynamic'],
                highlight: 'matched',
              },
            ],
          },
        ],
      },
      {
        id: 'arp-6',
        title: 'SW1 chuyển tiếp Unicast trực tiếp sang PC-B (Fa0/2)',
        badge: 'Delivered',
        tone: 'ok',
        fromNode: 'sw1',
        toNode: 'pc-b',
        packetLabel: 'ICMP → Fa0/2',
        explanationVi:
          'SW1 tra bảng CAM khớp BB:BB:BB:00:00:02 → Fa0/2 và chuyển nguyên vẹn khung Ethernet tới PC-B. Cả Src/Dst MAC lẫn TTL đều không thay đổi qua Switch L2; cổng Fa0/3 (PC-C) hoàn toàn yên tĩnh.',
        examTipVi:
          'Cổng PC-C chưa từng gửi frame nào nên MAC của PC-C vẫn chưa có trong bảng CAM của SW1.',
        headers: {
          l2: {
            srcMac: 'AA:AA:AA:00:00:01',
            dstMac: 'BB:BB:BB:00:00:02',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '192.168.1.10',
            dstIp: '192.168.1.20',
            ttl: '128',
          },
          l4: {
            protocol: 'ICMP Echo Request',
            info: 'Đến PC-B nguyên vẹn (L2/L3 giữ nguyên)',
          },
        },
        changedFields: [],
        tables: [
          {
            id: 'cam-sw1',
            device: 'SW1',
            title: 'MAC / CAM Table',
            columns: ['MAC Address', 'VLAN', 'Port', 'Type'],
            rows: [
              {
                id: 'r-pca',
                cells: ['AA:AA:AA:00:00:01', '1', 'Fa0/1', 'Dynamic'],
              },
              {
                id: 'r-pcb',
                cells: ['BB:BB:BB:00:00:02', '1', 'Fa0/2', 'Dynamic'],
                highlight: 'matched',
              },
            ],
          },
          {
            id: 'arp-pca',
            device: 'PC-A',
            title: 'ARP Cache',
            columns: ['IP Address', 'MAC Address', 'State'],
            rows: [
              {
                id: 'r-pca-b',
                cells: ['192.168.1.20', 'BB:BB:BB:00:00:02', 'Dynamic'],
                highlight: 'matched',
              },
            ],
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * 2. 0.4 — Inter-Subnet Routing via Default Gateway (L2 rewrites, L3 intact)
   * ========================================================================= */
  '0-4-dia-chi-ip-va-default-gateway': {
    lessonSlug: '0-4-dia-chi-ip-va-default-gateway',
    objectiveCode: '0.4',
    title: 'Định tuyến qua Default Gateway — L2 đổi MAC, L3 giữ nguyên IP',
    subtitle:
      'Theo dõi từng chặng từ PC1 (192.168.10.10) qua R1 tới WebServer (192.168.20.50): Src/Dst MAC thay mới hoàn toàn tại Router trong khi Src/Dst IP không bao giờ đổi.',
    legendNote: 'Chú ý ô màu xanh tại bước 3 & 5: Chỉ L2 MAC và TTL thay đổi qua Router R1!',
    nodes: [
      {
        id: 'pc1',
        label: 'PC1',
        sublabel: 'AA:11:..:11',
        ip: '192.168.10.10/24',
        mac: 'AA:11:11:11:11:11',
        kind: 'pc',
        x: 78,
        y: 95,
      },
      {
        id: 'sw1',
        label: 'SW1',
        sublabel: 'L2 Switch',
        ip: 'VLAN 10',
        kind: 'switch',
        x: 245,
        y: 95,
      },
      {
        id: 'r1',
        label: 'R1 (GW)',
        sublabel: 'G0/0 .10.1 | G0/1 .20.1',
        ip: 'Router L3',
        kind: 'router',
        x: 445,
        y: 95,
      },
      {
        id: 'srv',
        label: 'WebServer',
        sublabel: 'DD:44:..:44',
        ip: '192.168.20.50/24',
        mac: 'DD:44:44:44:44:44',
        kind: 'server',
        x: 636,
        y: 95,
      },
    ],
    links: [
      { id: 'l-p1-sw', from: 'pc1', to: 'sw1', fromPort: 'Fa0', toPort: 'Fa0/1', kind: 'access' },
      { id: 'l-sw-r1', from: 'sw1', to: 'r1', fromPort: 'Gi0/1', toPort: 'G0/0', label: '.10.1', kind: 'access' },
      { id: 'l-r1-srv', from: 'r1', to: 'srv', fromPort: 'G0/1', toPort: 'NIC0', label: '.20.1', kind: 'routed' },
    ],
    steps: [
      {
        id: 'gw-1',
        title: 'PC1 kiểm tra Subnet Mask → Đặt Dst MAC là Default Gateway R1',
        badge: 'Khác Subnet',
        tone: 'blue',
        fromNode: 'pc1',
        toNode: 'sw1',
        packetLabel: 'Dst MAC = R1-G0/0',
        explanationVi:
          'PC1 so sánh 192.168.20.50 với subnet nội bộ 192.168.10.0/24 → khác mạng! PC1 giữ nguyên Dst IP là 192.168.20.50 (đích cuối), nhưng ở Layer 2 phải đặt Dst MAC là cổng G0/0 của Default Gateway R1 (00:1A:00:00:00:0A).',
        examTipVi:
          'Host KHÔNG BAO GIỜ ARP trực tiếp cho IP khác subnet; nó luôn ARP cho IP của Default Gateway.',
        headers: {
          l2: {
            srcMac: 'AA:11:11:11:11:11',
            dstMac: '00:1A:00:00:00:0A',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '192.168.10.10',
            dstIp: '192.168.20.50',
            ttl: '64',
          },
          l4: {
            protocol: 'TCP HTTPS (SYN)',
            srcPort: '50412',
            dstPort: '443',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l3.srcIp', 'l3.dstIp', 'l3.ttl'],
        tables: [
          {
            id: 'pc1-arp',
            device: 'PC1',
            title: 'Gateway & ARP Cache',
            columns: ['Mục', 'Địa chỉ IP', 'MAC ánh xạ'],
            rows: [
              {
                id: 'gw-entry',
                cells: ['Default GW', '192.168.10.1', '00:1A:00:00:00:0A'],
                highlight: 'matched',
              },
            ],
          },
          {
            id: 'r1-rib',
            device: 'R1',
            title: 'Routing Table (Connected)',
            columns: ['Code', 'Network', 'Interface'],
            rows: [
              { id: 'c10', cells: ['C', '192.168.10.0/24', 'G0/0 (.10.1)'] },
              { id: 'c20', cells: ['C', '192.168.20.0/24', 'G0/1 (.20.1)'] },
            ],
          },
        ],
      },
      {
        id: 'gw-2',
        title: 'SW1 chuyển tiếp nguyên vẹn khung L2 tới cổng G0/0 của R1',
        badge: 'L2 Forward',
        tone: 'blue',
        fromNode: 'sw1',
        toNode: 'r1',
        packetLabel: 'L2/L3 giữ nguyên',
        explanationVi:
          'SW1 chỉ đọc Dst MAC 00:1A:00:00:00:0A, tra bảng CAM khớp cổng Gi0/1 và chuyển khung Ethernet lên cổng G0/0 của R1. Cả địa chỉ MAC, IP và giá trị TTL=64 đều không hề thay đổi.',
        headers: {
          l2: {
            srcMac: 'AA:11:11:11:11:11',
            dstMac: '00:1A:00:00:00:0A',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '192.168.10.10',
            dstIp: '192.168.20.50',
            ttl: '64',
          },
          l4: {
            protocol: 'TCP HTTPS (SYN)',
            srcPort: '50412',
            dstPort: '443',
          },
        },
        changedFields: [],
        tables: [
          {
            id: 'sw1-cam',
            device: 'SW1',
            title: 'MAC / CAM Table',
            columns: ['MAC Address', 'VLAN', 'Port'],
            rows: [
              { id: 'm-pc1', cells: ['AA:11:11:11:11:11', '10', 'Fa0/1'] },
              {
                id: 'm-r1',
                cells: ['00:1A:00:00:00:0A', '10', 'Gi0/1'],
                highlight: 'matched',
              },
            ],
          },
          {
            id: 'r1-rib',
            device: 'R1',
            title: 'Routing Table (Connected)',
            columns: ['Code', 'Network', 'Interface'],
            rows: [
              { id: 'c10', cells: ['C', '192.168.10.0/24', 'G0/0 (.10.1)'] },
              { id: 'c20', cells: ['C', '192.168.20.0/24', 'G0/1 (.20.1)'] },
            ],
          },
        ],
      },
      {
        id: 'gw-3',
        title: 'R1 viết lại hoàn toàn L2 MAC & giảm TTL — L3 IP giữ nguyên!',
        badge: 'L2 Rewrite · TTL-1',
        tone: 'warn',
        fromNode: 'r1',
        toNode: 'srv',
        packetLabel: 'NEW MAC · IP giữ nguyên',
        explanationVi:
          'R1 bóc bỏ Header L2 cũ, tra bảng định tuyến thấy 192.168.20.50 nằm trực tiếp trên G0/1, giảm TTL từ 64 xuống 63, rồi đóng gói Header L2 hoàn toàn mới: Src MAC = R1 G0/1 (00:1B:00:00:00:0B) và Dst MAC = WebServer (DD:44:44:44:44:44). Src IP & Dst IP KHÔNG ĐỔI!',
        examTipVi:
          'Nguyên tắc vàng CCNA: Qua mỗi Router hop (không có NAT), Src/Dst MAC đổi mới hoàn toàn, TTL giảm 1, còn Src/Dst IP giữ nguyên từ đầu tới cuối!',
        headers: {
          l2: {
            srcMac: '00:1B:00:00:00:0B',
            dstMac: 'DD:44:44:44:44:44',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '192.168.10.10',
            dstIp: '192.168.20.50',
            ttl: '63',
          },
          l4: {
            protocol: 'TCP HTTPS (SYN)',
            srcPort: '50412',
            dstPort: '443',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l3.ttl'],
        tables: [
          {
            id: 'r1-rib',
            device: 'R1',
            title: 'Routing Table Lookup',
            columns: ['Code', 'Network', 'Interface'],
            rows: [
              { id: 'c10', cells: ['C', '192.168.10.0/24', 'G0/0 (.10.1)'], highlight: 'dim' },
              {
                id: 'c20',
                cells: ['C', '192.168.20.0/24', 'G0/1 (.20.1)'],
                highlight: 'matched',
              },
            ],
          },
          {
            id: 'r1-arp',
            device: 'R1',
            title: 'ARP Cache (G0/1)',
            columns: ['IP Address', 'MAC Address', 'Interface'],
            rows: [
              {
                id: 'a-srv',
                cells: ['192.168.20.50', 'DD:44:44:44:44:44', 'G0/1'],
                highlight: 'matched',
              },
            ],
          },
        ],
      },
      {
        id: 'gw-4',
        title: 'WebServer gửi TCP SYN-ACK ngược về Gateway R1 G0/1',
        badge: 'Reply → GW',
        tone: 'blue',
        fromNode: 'srv',
        toNode: 'r1',
        packetLabel: 'SYN-ACK → R1-G0/1',
        explanationVi:
          'WebServer nhận gói tin thành công và phản hồi TCP SYN-ACK về Dst IP 192.168.10.10 (khác subnet .20.0/24). Do đó WebServer đặt Dst MAC = cổng G0/1 của Default Gateway R1 (00:1B:00:00:00:0B), TTL khởi tạo lại = 64.',
        headers: {
          l2: {
            srcMac: 'DD:44:44:44:44:44',
            dstMac: '00:1B:00:00:00:0B',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '192.168.20.50',
            dstIp: '192.168.10.10',
            ttl: '64',
          },
          l4: {
            protocol: 'TCP HTTPS (SYN-ACK)',
            srcPort: '443',
            dstPort: '50412',
          },
        },
        changedFields: [
          'l2.srcMac',
          'l2.dstMac',
          'l3.srcIp',
          'l3.dstIp',
          'l3.ttl',
          'l4.protocol',
          'l4.srcPort',
          'l4.dstPort',
        ],
        tables: [
          {
            id: 'r1-rib',
            device: 'R1',
            title: 'Routing Table Lookup (Chiều về)',
            columns: ['Code', 'Network', 'Interface'],
            rows: [
              {
                id: 'c10',
                cells: ['C', '192.168.10.0/24', 'G0/0 (.10.1)'],
                highlight: 'matched',
              },
              { id: 'c20', cells: ['C', '192.168.20.0/24', 'G0/1 (.20.1)'], highlight: 'dim' },
            ],
          },
        ],
      },
      {
        id: 'gw-5',
        title: 'R1 thay Header L2 chiều về & đẩy qua SW1 tới PC1',
        badge: 'L2 Rewrite · OK',
        tone: 'ok',
        fromNode: 'r1',
        viaNodes: ['sw1'],
        toNode: 'pc1',
        packetLabel: 'NEW MAC → PC1',
        explanationVi:
          'R1 tra cứu khớp C 192.168.10.0/24 qua G0/0, giảm TTL 64 → 63, thay Src MAC = R1 G0/0 (00:1A:00:00:00:0A) và Dst MAC = PC1 (AA:11:11:11:11:11). Gói đi qua SW1 tới thẳng PC1 với cặp L3 IP (.20.50 → .10.10) nguyên vẹn tuyệt đối.',
        headers: {
          l2: {
            srcMac: '00:1A:00:00:00:0A',
            dstMac: 'AA:11:11:11:11:11',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '192.168.20.50',
            dstIp: '192.168.10.10',
            ttl: '63',
          },
          l4: {
            protocol: 'TCP HTTPS (SYN-ACK)',
            srcPort: '443',
            dstPort: '50412',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l3.ttl'],
        tables: [
          {
            id: 'r1-arp',
            device: 'R1',
            title: 'ARP Cache (G0/0)',
            columns: ['IP Address', 'MAC Address', 'Interface'],
            rows: [
              {
                id: 'a-pc1',
                cells: ['192.168.10.10', 'AA:11:11:11:11:11', 'G0/0'],
                highlight: 'matched',
              },
            ],
          },
          {
            id: 'summary-l2l3',
            device: 'Tóm tắt',
            title: 'Biến đổi Header qua R1',
            columns: ['Trường', 'Qua SW1', 'Qua R1'],
            rows: [
              { id: 's-mac', cells: ['Src / Dst MAC', 'Giữ nguyên', 'Viết lại hoàn toàn'], highlight: 'updated' },
              { id: 's-ip', cells: ['Src / Dst IP', 'Giữ nguyên', 'Giữ nguyên'], highlight: 'matched' },
              { id: 's-ttl', cells: ['IPv4 TTL', 'Giữ nguyên', 'Giảm 1 (-1)'], highlight: 'updated' },
            ],
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * 3. 2.1 — 802.1Q Trunk Tagging & Untagging across Two Switches
   * ========================================================================= */
  '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi': {
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    objectiveCode: '2.1',
    title: 'Đóng gói & Bóc nhãn 802.1Q Trunk qua hai Switch',
    subtitle:
      'Xem cách cổng Access nhận khung Untagged, cổng Trunk Gi0/1 chèn thẻ 4-byte 802.1Q (TPID 0x8100, VID 10), bóc thẻ ở đầu ra và đối chiếu với Native VLAN 99.',
    legendNote: 'Thẻ 802.1Q chỉ tồn tại trên đường Trunk — không bao giờ gắn thẻ cho khung Native VLAN.',
    nodes: [
      {
        id: 'pc-s1',
        label: 'PC-Sales-1',
        sublabel: 'VLAN 10',
        ip: '10.10.10.11',
        mac: 'AA:10:00:00:00:01',
        kind: 'pc',
        x: 82,
        y: 95,
      },
      {
        id: 'sw1',
        label: 'SW1',
        sublabel: 'Native VLAN 99',
        ip: 'Access / Trunk',
        kind: 'switch',
        x: 262,
        y: 95,
      },
      {
        id: 'sw2',
        label: 'SW2',
        sublabel: 'Native VLAN 99',
        ip: 'Trunk / Access',
        kind: 'switch',
        x: 458,
        y: 95,
      },
      {
        id: 'pc-s2',
        label: 'PC-Sales-2',
        sublabel: 'VLAN 10',
        ip: '10.10.10.12',
        mac: 'AA:10:00:00:00:02',
        kind: 'pc',
        x: 638,
        y: 95,
      },
    ],
    links: [
      { id: 'l-p1-sw1', from: 'pc-s1', to: 'sw1', fromPort: 'Fa0', toPort: 'Fa0/1', label: 'V10', kind: 'access' },
      {
        id: 'l-trunk',
        from: 'sw1',
        to: 'sw2',
        fromPort: 'Gi0/1',
        toPort: 'Gi0/1',
        label: '802.1Q Trunk',
        kind: 'trunk',
      },
      { id: 'l-sw2-p2', from: 'sw2', to: 'pc-s2', fromPort: 'Fa0/5', toPort: 'Fa0', label: 'V10', kind: 'access' },
    ],
    steps: [
      {
        id: 'q-1',
        title: 'Ingress Access Port: PC-Sales-1 gửi khung Untagged vào SW1',
        badge: 'Untagged Ingress',
        tone: 'blue',
        fromNode: 'pc-s1',
        toNode: 'sw1',
        packetLabel: 'Untagged Frame',
        explanationVi:
          'PC-Sales-1 gửi khung Ethernet chuẩn KHÔNG gắn thẻ (Untagged) vào cổng Fa0/1 (switchport mode access; access vlan 10). Máy trạm thông thường không biết mình thuộc VLAN nào — chính SW1 phân loại khung này vào VLAN 10 ngay tại cổng nhận.',
        headers: {
          l2: {
            srcMac: 'AA:10:00:00:00:01',
            dstMac: 'AA:10:00:00:00:02',
            vlanTag: 'Untagged (Không có thẻ 802.1Q)',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '10.10.10.11',
            dstIp: '10.10.10.12',
            ttl: '128',
          },
          l4: {
            protocol: 'ICMP Echo Request',
            info: 'Lưu lượng nội bộ VLAN 10 (Sales)',
          },
        },
        changedFields: ['l2.vlanTag'],
        tables: [
          {
            id: 'sw1-ports',
            device: 'SW1',
            title: 'Cấu hình cổng (show interfaces switchport)',
            columns: ['Port', 'Mode', 'VLAN / Allowed', 'Native'],
            rows: [
              {
                id: 'p-f1',
                cells: ['Fa0/1', 'Access', 'VLAN 10', '—'],
                highlight: 'matched',
              },
              {
                id: 'p-g1',
                cells: ['Gi0/1', '802.1Q Trunk', 'Allowed 10,20,99', 'VLAN 99'],
              },
            ],
          },
        ],
      },
      {
        id: 'q-2',
        title: 'SW1 chèn thẻ 4-byte 802.1Q (TPID 0x8100, VID 10) qua Trunk Gi0/1',
        badge: '+802.1Q Tag (VID 10)',
        tone: 'warn',
        fromNode: 'sw1',
        toNode: 'sw2',
        packetLabel: '802.1Q · VID 10',
        explanationVi:
          'SW1 tra bảng CAM VLAN 10 thấy đích nằm qua cổng Trunk Gi0/1. Vì VLAN 10 ≠ Native VLAN 99 và có mặt trong danh sách Allowed VLAN, SW1 chèn 4 byte 802.1Q Tag (TPID 0x8100, PRI 0, VID 10) ngay sau Src MAC, tính lại FCS rồi truyền qua dây Trunk.',
        examTipVi:
          'Khung Ethernet có gắn thẻ 802.1Q tăng kích thước tối đa từ 1518 byte lên 1522 byte (thêm đúng 4 byte).',
        headers: {
          l2: {
            srcMac: 'AA:10:00:00:00:01',
            dstMac: 'AA:10:00:00:00:02',
            vlanTag: '802.1Q · TPID 0x8100 · VID 10 (+4B)',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '10.10.10.11',
            dstIp: '10.10.10.12',
            ttl: '128',
          },
          l4: {
            protocol: 'ICMP Echo Request',
            info: 'Đang di chuyển trên Trunk Gi0/1',
          },
        },
        changedFields: ['l2.vlanTag'],
        tables: [
          {
            id: 'sw1-ports',
            device: 'SW1 → SW2',
            title: 'Trạng thái Trunk Gi0/1 (show interfaces trunk)',
            columns: ['Link', 'Encap', 'Allowed VLANs', 'Native VLAN'],
            rows: [
              {
                id: 'tr-1',
                cells: ['Gi0/1 ↔ Gi0/1', '802.1Q', '10, 20, 99', '99'],
                highlight: 'new',
              },
            ],
          },
          {
            id: 'tag-fields',
            device: '802.1Q Header',
            title: 'Cấu trúc 4-byte Tag vừa chèn',
            columns: ['TPID (16b)', 'PCP (3b)', 'DEI (1b)', 'VID (12b)'],
            rows: [
              {
                id: 'tag-v10',
                cells: ['0x8100', '0 (Best Effort)', '0', '10 (0x00A)'],
                highlight: 'new',
              },
            ],
          },
        ],
      },
      {
        id: 'q-3',
        title: 'SW2 đọc VID 10, bóc thẻ 802.1Q và đẩy ra Access Port Fa0/5',
        badge: 'Strip Tag → Egress',
        tone: 'ok',
        fromNode: 'sw2',
        toNode: 'pc-s2',
        packetLabel: 'Untagged → Fa0/5',
        explanationVi:
          'SW2 nhận khung gắn thẻ trên Gi0/1, đọc VID=10 và tra đúng bảng CAM của VLAN 10 → khớp AA:10:00:00:00:02 tại Fa0/5. Trước khi đẩy ra cổng Access Fa0/5, SW2 bóc sạch 4 byte thẻ 802.1Q để PC-Sales-2 nhận khung Ethernet tiêu chuẩn.',
        headers: {
          l2: {
            srcMac: 'AA:10:00:00:00:01',
            dstMac: 'AA:10:00:00:00:02',
            vlanTag: 'Untagged (Đã bóc thẻ 802.1Q)',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '10.10.10.11',
            dstIp: '10.10.10.12',
            ttl: '128',
          },
          l4: {
            protocol: 'ICMP Echo Request',
            info: 'PC-Sales-2 nhận khung sạch không có tag',
          },
        },
        changedFields: ['l2.vlanTag'],
        tables: [
          {
            id: 'sw2-cam',
            device: 'SW2',
            title: 'MAC Table (VLAN 10)',
            columns: ['VLAN', 'MAC Address', 'Port', 'Action'],
            rows: [
              {
                id: 'c-s1',
                cells: ['10', 'AA:10:00:00:00:01', 'Gi0/1', 'Learned'],
                highlight: 'new',
              },
              {
                id: 'c-s2',
                cells: ['10', 'AA:10:00:00:00:02', 'Fa0/5', 'Untag & Forward'],
                highlight: 'matched',
              },
            ],
          },
        ],
      },
      {
        id: 'q-4',
        title: 'Chiều về: PC-Sales-2 phản hồi Echo Reply (Untagged → Tagged)',
        badge: 'Reply VLAN 10',
        tone: 'blue',
        fromNode: 'pc-s2',
        viaNodes: ['sw2'],
        toNode: 'sw1',
        packetLabel: 'Reply · VID 10',
        explanationVi:
          'PC-Sales-2 gửi ICMP Echo Reply (Untagged) vào Fa0/5. SW2 lặp lại quy trình đối xứng: gắn thẻ 802.1Q VID 10 khi đẩy qua Trunk Gi0/1 về SW1 để sau đó SW1 bóc thẻ trả cho PC-Sales-1.',
        headers: {
          l2: {
            srcMac: 'AA:10:00:00:00:02',
            dstMac: 'AA:10:00:00:00:01',
            vlanTag: '802.1Q · TPID 0x8100 · VID 10 (+4B)',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '10.10.10.12',
            dstIp: '10.10.10.11',
            ttl: '128',
          },
          l4: {
            protocol: 'ICMP Echo Reply',
            info: 'Type 0 · Code 0 · Seq=1',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l2.vlanTag', 'l3.srcIp', 'l3.dstIp', 'l4.protocol'],
        tables: [
          {
            id: 'sw2-cam',
            device: 'SW2',
            title: 'MAC Table (VLAN 10)',
            columns: ['VLAN', 'MAC Address', 'Port', 'Action'],
            rows: [
              {
                id: 'c-s1',
                cells: ['10', 'AA:10:00:00:00:01', 'Gi0/1', 'Tag VID 10'],
                highlight: 'matched',
              },
              { id: 'c-s2', cells: ['10', 'AA:10:00:00:00:02', 'Fa0/5', 'Ingress'] },
            ],
          },
        ],
      },
      {
        id: 'q-5',
        title: 'Đối chiếu quan trọng: Native VLAN 99 đi qua Trunk KHÔNG gắn thẻ',
        badge: 'Native VLAN Rule',
        tone: 'warn',
        fromNode: 'sw1',
        toNode: 'sw2',
        packetLabel: 'Native 99 (Untagged!)',
        explanationVi:
          'Khác hoàn toàn với VLAN 10: mọi khung thuộc Native VLAN 99 đi qua đường Trunk Gi0/1 đều được gửi KHÔNG GẮN THẺ (Untagged). Khi SW2 nhận một khung không thẻ trên cổng Trunk, nó tự hiểu đó là Native VLAN 99. Nếu 2 đầu cấu hình lệch Native VLAN, CDP sẽ báo lỗi mismatch và lưu lượng bị rò rỉ chéo VLAN!',
        examTipVi:
          'Thực hành chuẩn Cisco: đổi Native VLAN khỏi VLAN 1 mặc định (ví dụ VLAN 99 không dùng cho user) và đồng bộ khớp ở cả hai đầu Trunk.',
        headers: {
          l2: {
            srcMac: '00:11:AA:01:00:99',
            dstMac: '00:22:BB:02:00:99',
            vlanTag: 'Untagged (Native VLAN 99 on Trunk!)',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '10.99.99.1',
            dstIp: '10.99.99.2',
            ttl: '255',
          },
          l4: {
            protocol: 'Control / Native VLAN Traffic',
            info: 'Không chèn 4B tag khi VID == Native VLAN',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l2.vlanTag', 'l3.srcIp', 'l3.dstIp', 'l3.ttl', 'l4.protocol'],
        tables: [
          {
            id: 'compare-native',
            device: 'So sánh 802.1Q',
            title: 'Hành vi trên cổng Trunk Gi0/1',
            columns: ['VLAN', 'Loại lưu lượng', 'Trên dây Trunk'],
            rows: [
              { id: 'cmp-10', cells: ['VLAN 10', 'Data (Sales)', 'Gắn thẻ 0x8100 · VID 10'], highlight: 'matched' },
              { id: 'cmp-99', cells: ['VLAN 99', 'Native VLAN', 'Untagged (Phải khớp 2 đầu!)'], highlight: 'updated' },
            ],
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * 4. 3.1 — Longest Prefix Match (LPM) & Recursive Route Lookup
   * ========================================================================= */
  '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric': {
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    objectiveCode: '3.1',
    title: 'Longest Prefix Match (LPM) & Tra cứu đệ quy (Recursive Lookup)',
    subtitle:
      'Chứng kiến tại sao gói tin gửi tới 172.16.50.20 chọn tuyến OSPF /26 (AD 110) thay vì Static /24 (AD 1), rồi thực hiện tra cứu đệ quy tìm cổng ra G0/1.',
    legendNote: 'Thứ tự ưu tiên khi chuyển tiếp gói tin: (1) Longest Prefix Match → rồi mới xét AD/Metric lúc cài tuyến.',
    nodes: [
      {
        id: 'host',
        label: 'Host',
        sublabel: '10.1.1.10/24',
        ip: 'GW 10.1.1.1',
        mac: 'AA:01:00:00:00:10',
        kind: 'pc',
        x: 84,
        y: 95,
      },
      {
        id: 'r1',
        label: 'R1 (Core)',
        sublabel: 'LPM Engine',
        ip: 'G0/0 · G0/1 · G0/2',
        kind: 'router',
        x: 320,
        y: 95,
      },
      {
        id: 'r2',
        label: 'R2 (OSPF /26)',
        sublabel: '10.0.12.2',
        ip: '172.16.50.0/26',
        kind: 'router',
        x: 612,
        y: 44,
      },
      {
        id: 'r3',
        label: 'R3 (Static /24)',
        sublabel: '10.0.13.2',
        ip: '172.16.50.0/24',
        kind: 'router',
        x: 612,
        y: 148,
      },
    ],
    links: [
      { id: 'l-h-r1', from: 'host', to: 'r1', fromPort: 'Fa0', toPort: 'G0/0', kind: 'access' },
      { id: 'l-r1-r2', from: 'r1', to: 'r2', fromPort: 'G0/1', toPort: 'G0/0', label: 'OSPF /26', kind: 'routed' },
      { id: 'l-r1-r3', from: 'r1', to: 'r3', fromPort: 'G0/2', toPort: 'G0/0', label: 'Static /24', kind: 'routed' },
    ],
    steps: [
      {
        id: 'lpm-1',
        title: 'Host 10.1.1.10 gửi gói tin tới đích 172.16.50.20 lên R1',
        badge: 'Packet Ingress',
        tone: 'blue',
        fromNode: 'host',
        toNode: 'r1',
        packetLabel: 'Dst 172.16.50.20',
        explanationVi:
          'Host gửi gói tin HTTPS tới đích 172.16.50.20 qua Default Gateway R1 (G0/0). Trong bảng định tuyến của R1 hiện có tới 3 tuyến đều bao trùm IP 172.16.50.20: Default Route /0, Static /24 (AD 1) và OSPF /26 (AD 110).',
        headers: {
          l2: {
            srcMac: 'AA:01:00:00:00:10',
            dstMac: '00:10:01:00:00:00',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '10.1.1.10',
            dstIp: '172.16.50.20',
            ttl: '64',
          },
          l4: {
            protocol: 'TCP HTTPS',
            srcPort: '53100',
            dstPort: '443',
          },
        },
        changedFields: ['l3.dstIp'],
        tables: [
          {
            id: 'r1-rib-all',
            device: 'R1',
            title: 'Routing Table (3 tuyến cùng khớp 172.16.50.20)',
            columns: ['Code', 'Prefix', '[AD/Metric]', 'Next-Hop'],
            rows: [
              { id: 'rt-ospf', cells: ['O', '172.16.50.0/26', '[110/20]', 'via 10.0.12.2'] },
              { id: 'rt-stat', cells: ['S', '172.16.50.0/24', '[1/0]', 'via 10.0.13.2'] },
              { id: 'rt-def', cells: ['S*', '0.0.0.0/0', '[1/0]', 'via 10.0.13.2'] },
            ],
          },
        ],
      },
      {
        id: 'lpm-2',
        title: 'R1 so sánh Longest Prefix Match: /26 thắng tuyệt đối /24 & /0!',
        badge: 'LPM Winner: /26',
        tone: 'warn',
        fromNode: 'r1',
        toNode: 'r1',
        packetLabel: 'LPM: /26 > /24',
        explanationVi:
          'Bẫy kinh điển CCNA! Dù Static Route có AD = 1 nhỏ hơn rất nhiều so với OSPF (AD = 110), Router KHÔNG so AD giữa hai prefix khác nhau. Vì 172.16.50.20 nằm trong dải .0–.63 của /26 (khớp 26 bit cụ thể hơn 24 bit), tuyến OSPF /26 via 10.0.12.2 thắng ngay lập tức!',
        examTipVi:
          'Administrative Distance (AD) chỉ phân xử khi hai giao thức quảng bá CÙNG CHÍNH XÁC một prefix (ví dụ đều là 172.16.50.0/26).',
        headers: {
          l2: {
            srcMac: 'AA:01:00:00:00:10',
            dstMac: '00:10:01:00:00:00',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '10.1.1.10',
            dstIp: '172.16.50.20',
            ttl: '64',
          },
          l4: {
            protocol: 'TCP HTTPS',
            srcPort: '53100',
            dstPort: '443',
          },
        },
        changedFields: [],
        tables: [
          {
            id: 'r1-rib-lpm',
            device: 'R1',
            title: 'LPM Decision cho Dst 172.16.50.20',
            columns: ['Code', 'Prefix', 'Bit khớp', 'Kết quả'],
            rows: [
              {
                id: 'rt-ospf',
                cells: ['O [110/20]', '172.16.50.0/26', '26 bit', 'THẮNG (via 10.0.12.2)'],
                highlight: 'matched',
              },
              {
                id: 'rt-stat',
                cells: ['S [1/0]', '172.16.50.0/24', '24 bit', 'Thua (kém cụ thể)'],
                highlight: 'dim',
              },
              {
                id: 'rt-def',
                cells: ['S* [1/0]', '0.0.0.0/0', '0 bit', 'Thua (Gateway of last resort)'],
                highlight: 'dim',
              },
            ],
          },
        ],
      },
      {
        id: 'lpm-3',
        title: 'Tra cứu đệ quy (Recursive Lookup) tìm cổng ra cho Next-Hop 10.0.12.2',
        badge: 'Recursive Lookup',
        tone: 'blue',
        fromNode: 'r1',
        toNode: 'r1',
        packetLabel: '10.0.12.2 → G0/1',
        explanationVi:
          'Tuyến thắng cuộc chỉ cho biết Next-Hop IP là 10.0.12.2. R1 phải tra cứu đệ quy lần 2 trong bảng định tuyến cho IP 10.0.12.2 → khớp tuyến trực tiếp C 10.0.12.0/30 trên GigabitEthernet0/1, sau đó tra ARP lấy MAC của R2 và giảm TTL 64 → 63.',
        headers: {
          l2: {
            srcMac: '00:10:01:00:00:01',
            dstMac: '00:20:02:00:00:00',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '10.1.1.10',
            dstIp: '172.16.50.20',
            ttl: '63',
          },
          l4: {
            protocol: 'TCP HTTPS',
            srcPort: '53100',
            dstPort: '443',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l3.ttl'],
        tables: [
          {
            id: 'r1-rec',
            device: 'R1',
            title: 'Tra cứu đệ quy (Bước 2: tìm 10.0.12.2)',
            columns: ['Code', 'Connected Subnet', 'Exit Interface'],
            rows: [
              {
                id: 'c-12',
                cells: ['C', '10.0.12.0/30', 'GigabitEthernet0/1'],
                highlight: 'new',
              },
              {
                id: 'c-13',
                cells: ['C', '10.0.13.0/30', 'GigabitEthernet0/2'],
                highlight: 'dim',
              },
            ],
          },
          {
            id: 'r1-arp-r2',
            device: 'R1',
            title: 'ARP Cache (G0/1)',
            columns: ['Next-Hop IP', 'MAC Address', 'Interface'],
            rows: [
              {
                id: 'arp-r2',
                cells: ['10.0.12.2', '00:20:02:00:00:00', 'G0/1'],
                highlight: 'matched',
              },
            ],
          },
        ],
      },
      {
        id: 'lpm-4',
        title: 'R1 chuyển tiếp gói tin qua G0/1 tới R2 (bỏ qua nhánh Static R3)',
        badge: 'Forwarded → R2',
        tone: 'ok',
        fromNode: 'r1',
        toNode: 'r2',
        packetLabel: 'OSPF /26 → R2',
        explanationVi:
          'R1 đẩy gói tin ra cổng G0/1 tới R2 (10.0.12.2) với Header L2 mới và TTL=63. Tuyến Static /24 qua R3 chỉ đóng vai trò dự phòng cho dải .0–.63 nếu tuyến OSPF /26 bị mất, hoặc phục vụ các IP .64–.254 không nằm trong /26.',
        headers: {
          l2: {
            srcMac: '00:10:01:00:00:01',
            dstMac: '00:20:02:00:00:00',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '10.1.1.10',
            dstIp: '172.16.50.20',
            ttl: '63',
          },
          l4: {
            protocol: 'TCP HTTPS',
            srcPort: '53100',
            dstPort: '443',
          },
        },
        changedFields: [],
        tables: [
          {
            id: 'r1-cef',
            device: 'R1',
            title: 'Kết luận chuyển tiếp (CEF)',
            columns: ['Dst IP', 'Tuyến chọn', 'Next-Hop', 'Exit Port'],
            rows: [
              {
                id: 'cef-win',
                cells: ['172.16.50.20', 'O 172.16.50.0/26', '10.0.12.2', 'G0/1 → R2'],
                highlight: 'matched',
              },
            ],
          },
        ],
      },
    ],
  },

  /* =========================================================================
   * 5. 4.3 — PAT (NAT Overload) Outbound & Return Translation
   * ========================================================================= */
  '4-3-cau-hinh-nat-pat-ios-xe': {
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    objectiveCode: '4.3',
    title: 'PAT (NAT Overload) — Dịch địa chỉ chiều đi & Dịch ngược chiều về',
    subtitle:
      'Theo dõi R1-Edge biến đổi Inside Local (192.168.10.10:51234) thành Inside Global (203.0.113.2:51234), ghi bảng NAT Translation và dịch ngược khi Server 8.8.8.8 trả lời.',
    legendNote: 'PAT ánh xạ nhiều IP Private ra 1 IP Public bằng cách theo dõi số cổng L4 (TCP/UDP Port).',
    nodes: [
      {
        id: 'pc1',
        label: 'PC-1',
        sublabel: 'Inside Local',
        ip: '192.168.10.10:51234',
        mac: 'AA:10:10:00:00:10',
        kind: 'pc',
        x: 82,
        y: 95,
      },
      {
        id: 'r1',
        label: 'R1-Edge (NAT)',
        sublabel: 'In .10.1 | Out .113.2',
        ip: 'PAT Overload',
        kind: 'router',
        x: 268,
        y: 95,
      },
      {
        id: 'isp',
        label: 'ISP Core',
        sublabel: 'Public Internet',
        ip: 'AS 64500',
        kind: 'cloud',
        x: 458,
        y: 95,
      },
      {
        id: 'srv',
        label: 'Server',
        sublabel: 'Outside Global',
        ip: '8.8.8.8:443',
        kind: 'server',
        x: 636,
        y: 95,
      },
    ],
    links: [
      { id: 'l-p1-r1', from: 'pc1', to: 'r1', fromPort: 'Fa0', toPort: 'G0/0 (in)', kind: 'access' },
      { id: 'l-r1-isp', from: 'r1', to: 'isp', fromPort: 'G0/1 (out)', toPort: 'Edge', label: '203.0.113.2', kind: 'wan' },
      { id: 'l-isp-srv', from: 'isp', to: 'srv', kind: 'wan' },
    ],
    steps: [
      {
        id: 'pat-1',
        title: 'PC-1 gửi HTTPS từ địa chỉ Private (Inside Local) lên R1-Edge',
        badge: 'Inside Local',
        tone: 'blue',
        fromNode: 'pc1',
        toNode: 'r1',
        packetLabel: '192.168.10.10:51234',
        explanationVi:
          'PC-1 mở phiên HTTPS tới 8.8.8.8:443 bằng cổng nguồn tạm TCP 51234. Vì 192.168.10.10 là IP Private (RFC 1918) không định tuyến được ngoài Internet, gói tin đi vào cổng G0/0 (ip nat inside) của R1-Edge.',
        headers: {
          l2: {
            srcMac: 'AA:10:10:00:00:10',
            dstMac: '00:1A:10:00:00:01',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '192.168.10.10',
            dstIp: '8.8.8.8',
            ttl: '64',
          },
          l4: {
            protocol: 'TCP HTTPS',
            srcPort: '51234',
            dstPort: '443',
          },
        },
        changedFields: ['l3.srcIp', 'l3.dstIp', 'l4.srcPort', 'l4.dstPort'],
        tables: [
          {
            id: 'nat-tbl',
            device: 'R1-Edge',
            title: 'NAT Translations (show ip nat translations)',
            columns: ['Pro', 'Inside Global', 'Inside Local', 'Outside Global'],
            rows: [],
            emptyMessage: 'Chưa có phiên dịch PAT nào được tạo.',
          },
        ],
      },
      {
        id: 'pat-2',
        title: 'R1-Edge thực hiện PAT: đổi Src IP thành Inside Global 203.0.113.2',
        badge: 'PAT Translate',
        tone: 'warn',
        fromNode: 'r1',
        toNode: 'isp',
        packetLabel: '203.0.113.2:51234',
        explanationVi:
          'Gói tin đi từ inside ra outside và khớp ACL cấu hình NAT Overload. R1-Edge thay Src IP từ 192.168.10.10 → 203.0.113.2 (IP Public cổng G0/1), gắn kèm cổng TCP 51234, giảm TTL 64 → 63 và tạo ngay 1 bản ghi trong bảng NAT Translation!',
        examTipVi:
          'Trên Cisco IOS, lệnh kinh điển là: ip nat inside source list 1 interface GigabitEthernet0/1 overload.',
        headers: {
          l2: {
            srcMac: '00:1A:20:00:00:02',
            dstMac: '00:15:F0:00:00:01',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '203.0.113.2',
            dstIp: '8.8.8.8',
            ttl: '63',
          },
          l4: {
            protocol: 'TCP HTTPS',
            srcPort: '51234',
            dstPort: '443',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l3.srcIp', 'l3.ttl'],
        tables: [
          {
            id: 'nat-tbl',
            device: 'R1-Edge',
            title: 'NAT Translations (show ip nat translations)',
            columns: ['Pro', 'Inside Global', 'Inside Local', 'Outside Global'],
            rows: [
              {
                id: 'nat-1',
                cells: ['tcp', '203.0.113.2:51234', '192.168.10.10:51234', '8.8.8.8:443'],
                highlight: 'new',
              },
            ],
          },
        ],
      },
      {
        id: 'pat-3',
        title: 'ISP chuyển tiếp gói tin Public tới Server 8.8.8.8:443',
        badge: 'Public Routing',
        tone: 'blue',
        fromNode: 'isp',
        toNode: 'srv',
        packetLabel: 'Public → 8.8.8.8',
        explanationVi:
          'Ngoài Internet công cộng, cả ISP lẫn Server 8.8.8.8 chỉ thấy địa chỉ nguồn là Inside Global 203.0.113.2:51234. Mạng nội bộ 192.168.10.0/24 được ẩn hoàn toàn phía sau R1-Edge.',
        headers: {
          l2: {
            srcMac: '00:15:F0:00:00:FF',
            dstMac: '00:88:88:88:00:01',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '203.0.113.2',
            dstIp: '8.8.8.8',
            ttl: '62',
          },
          l4: {
            protocol: 'TCP HTTPS',
            srcPort: '51234',
            dstPort: '443',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l3.ttl'],
        tables: [
          {
            id: 'nat-tbl',
            device: 'R1-Edge',
            title: 'NAT Translations (Đang hoạt động)',
            columns: ['Pro', 'Inside Global', 'Inside Local', 'Outside Global'],
            rows: [
              {
                id: 'nat-1',
                cells: ['tcp', '203.0.113.2:51234', '192.168.10.10:51234', '8.8.8.8:443'],
              },
            ],
          },
        ],
      },
      {
        id: 'pat-4',
        title: 'Server 8.8.8.8 trả lời về Inside Global 203.0.113.2:51234',
        badge: 'Return Traffic',
        tone: 'blue',
        fromNode: 'srv',
        viaNodes: ['isp'],
        toNode: 'r1',
        packetLabel: '443 → 203.0.113.2:51234',
        explanationVi:
          'Server gửi gói tin phản hồi từ 8.8.8.8:443 về địa chỉ đích 203.0.113.2:51234 đi qua ISP vào cổng G0/1 (ip nat outside) của R1-Edge. R1 lập tức dùng cặp (203.0.113.2, port 51234) để tra ngược bảng NAT.',
        headers: {
          l2: {
            srcMac: '00:15:F0:00:00:01',
            dstMac: '00:1A:20:00:00:02',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '8.8.8.8',
            dstIp: '203.0.113.2',
            ttl: '56',
          },
          l4: {
            protocol: 'TCP HTTPS (Reply)',
            srcPort: '443',
            dstPort: '51234',
          },
        },
        changedFields: [
          'l2.srcMac',
          'l2.dstMac',
          'l3.srcIp',
          'l3.dstIp',
          'l3.ttl',
          'l4.protocol',
          'l4.srcPort',
          'l4.dstPort',
        ],
        tables: [
          {
            id: 'nat-tbl',
            device: 'R1-Edge',
            title: 'NAT Translations (Tra ngược chiều về)',
            columns: ['Pro', 'Inside Global', 'Inside Local', 'Outside Global'],
            rows: [
              {
                id: 'nat-1',
                cells: ['tcp', '203.0.113.2:51234', '192.168.10.10:51234', '8.8.8.8:443'],
                highlight: 'matched',
              },
            ],
          },
        ],
      },
      {
        id: 'pat-5',
        title: 'R1-Edge dịch ngược Dst IP về Inside Local 192.168.10.10 → PC-1',
        badge: 'Reverse PAT · OK',
        tone: 'ok',
        fromNode: 'r1',
        toNode: 'pc1',
        packetLabel: 'Dst → 192.168.10.10',
        explanationVi:
          'Khớp phiên tcp 203.0.113.2:51234 ↔ 192.168.10.10:51234, R1-Edge đổi ngược Dst IP về 192.168.10.10, giảm TTL 56 → 55 và đẩy qua G0/0 về đúng PC-1. Nếu PC-2 cũng mở phiên cùng lúc, PAT cấp số cổng khác (ví dụ :51235) để phân biệt.',
        examTipVi:
          'Ghi nhớ 4 thuật ngữ NAT CCNA: Inside Local (IP Private nội bộ), Inside Global (IP Public đại diện cho host nội bộ), Outside Local/Global (IP đích ngoài Internet).',
        headers: {
          l2: {
            srcMac: '00:1A:10:00:00:01',
            dstMac: 'AA:10:10:00:00:10',
            etherType: '0x0800 (IPv4)',
          },
          l3: {
            srcIp: '8.8.8.8',
            dstIp: '192.168.10.10',
            ttl: '55',
          },
          l4: {
            protocol: 'TCP HTTPS (Reply)',
            srcPort: '443',
            dstPort: '51234',
          },
        },
        changedFields: ['l2.srcMac', 'l2.dstMac', 'l3.dstIp', 'l3.ttl'],
        tables: [
          {
            id: 'nat-tbl',
            device: 'R1-Edge',
            title: 'NAT Translations (Đã khớp & dịch ngược)',
            columns: ['Pro', 'Inside Global', 'Inside Local', 'Outside Global'],
            rows: [
              {
                id: 'nat-1',
                cells: ['tcp', '203.0.113.2:51234', '192.168.10.10:51234', '8.8.8.8:443'],
                highlight: 'matched',
              },
            ],
          },
          {
            id: 'nat-terms',
            device: 'Thuật ngữ CCNA',
            title: 'Phân biệt 4 địa chỉ NAT',
            columns: ['Thuật ngữ', 'Giá trị trong bài'],
            rows: [
              { id: 't-il', cells: ['Inside Local', '192.168.10.10 (Private)'], highlight: 'matched' },
              { id: 't-ig', cells: ['Inside Global', '203.0.113.2 (Public R1)'], highlight: 'updated' },
              { id: 't-og', cells: ['Outside Global', '8.8.8.8 (Server)'] },
            ],
          },
        ],
      },
    ],
  },
};

export function getPacketFlowByLessonSlug(lessonSlug: string): PacketFlowScenario | null {
  return PACKET_FLOWS[lessonSlug] ?? null;
}
