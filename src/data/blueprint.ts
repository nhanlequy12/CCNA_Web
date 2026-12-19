export type DomainId = 'stage-0' | 'domain-1' | 'domain-2' | 'domain-3' | 'domain-4' | 'domain-5';

export type CoverageStatus = 'done' | 'planned' | 'needs-check';

export interface SubObjective {
  code: string;
  en: string;
  vi: string;
}

export interface BlueprintObjective {
  code: string;
  domainId: DomainId;
  en: string;
  vi: string;
  subItems?: SubObjective[];
  lessonSlug: string | null;
  lessonTitle: string;
  labTools: ('Packet Tracer' | 'Wireshark' | 'Host CLI' | 'PuTTY/Tera Term' | 'Ansible' | 'Lý thuyết')[];
  labSummary: string;
  status: CoverageStatus;
  phase: 'Bước 2' | 'Bước 3';
  note?: string;
}

export interface DomainInfo {
  id: DomainId;
  code: string;
  titleEn: string;
  titleVi: string;
  weight: number; // 0 for Stage 0; 25, 25, 20, 20, 10 for Domains 1-5
  description: string;
  phase: 'Bước 2' | 'Bước 3';
}

export interface RoadmapWeek {
  week: number;
  title: string;
  domainId: DomainId;
  objectives: string[];
  focus: string;
  hoursEstimate: number;
}

export const OFFICIAL_BLUEPRINT_META = {
  examCode: '200-301 CCNA',
  version: 'v2.0',
  effectiveDate: '03/02/2027',
  durationMinutes: 120,
  officialPdfUrl:
    'https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301_CCNA_v2.0_Exam_Topics_PDF.pdf',
  officialPageUrl: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
};

/**
 * Headline CCNA 200-301 v2.0 additions / major expansions compared to v1.1.
 */
export const NEW_V2_OBJECTIVE_CODES = new Set<string>([
  '1.6',
  '2.4',
  '3.3',
  '4.2',
  '4.4',
  '4.7',
  '5.1',
  '5.2',
  '5.3',
  '5.5',
]);

export function isNewV2Objective(code: string): boolean {
  return NEW_V2_OBJECTIVE_CODES.has(code);
}

export const DOMAINS: DomainInfo[] = [
  {
    id: 'stage-0',
    code: '0.0',
    titleEn: 'Stage 0 – Networking Foundations',
    titleVi: 'Giai đoạn 0 – Nền tảng cho người mới bắt đầu',
    weight: 0,
    description:
      'Kiến thức nền tảng không ghi trực tiếp trong blueprint nhưng bắt buộc phải nắm trước khi học Domain 1: nhị phân/thập lục phân, OSI & TCP/IP, Ethernet/MAC, IP cơ bản, cáp mạng và cách đọc CLI Cisco.',
    phase: 'Bước 2',
  },
  {
    id: 'domain-1',
    code: '1.0',
    titleEn: 'Network Infrastructure and Connectivity',
    titleVi: 'Hạ tầng mạng và Kết nối',
    weight: 25,
    description:
      'Chẩn đoán lỗi cáp đồng/cáp quang và interface, ảo hóa (hypervisor, VM, container), troubleshoot IPv4/IPv6 & subnetting, nguyên lý Wi-Fi, troubleshoot máy trạm Windows/macOS/Linux và DHCPv4.',
    phase: 'Bước 2',
  },
  {
    id: 'domain-2',
    code: '2.0',
    titleEn: 'Switching and Network Access',
    titleVi: 'Chuyển mạch (Switching) và Truy cập mạng',
    weight: 25,
    description:
      'Cấu hình kết nối switch-to-switch và switch-to-router (802.1Q trunk, LACP EtherChannel, SVI), cổng edge-host (VLAN, PoE, VoIP), CDP/LLDP, troubleshoot L2/L3 và Rapid PVST+.',
    phase: 'Bước 3',
  },
  {
    id: 'domain-3',
    code: '3.0',
    titleEn: 'IP Routing',
    titleVi: 'Định tuyến IP (IP Routing)',
    weight: 20,
    description:
      'Đọc bảng định tuyến (routing table), troubleshoot static route IPv4/IPv6, cấu hình single-area OSPFv2 & OSPFv3, và đọc trạng thái HSRP/VRRP.',
    phase: 'Bước 3',
  },
  {
    id: 'domain-4',
    code: '4.0',
    titleEn: 'Network Services and Security',
    titleVi: 'Dịch vụ mạng và Bảo mật',
    weight: 20,
    description:
      'Local user & AAA (TACACS+/RADIUS), truyền file bảo mật SFTP/SCP, NAT/PAT trên IOS XE, chẩn đoán bản ghi DNS, IPsec VPN, IPv4 ACL và bảo mật Layer 2 (DHCP snooping, DAI, Storm control, RA guard, Port security).',
    phase: 'Bước 3',
  },
  {
    id: 'domain-5',
    code: '5.0',
    titleEn: 'AI, and Network Operations and Management',
    titleVi: 'AI, Vận hành và Quản trị mạng',
    weight: 10,
    description:
      'Vai trò agentic AI trong vận hành mạng, chọn prompt cho generative AI, các mô hình quản trị mạng (controller, cloud, IaC), SNMP, Ansible và đọc thông điệp syslog.',
    phase: 'Bước 3',
  },
];

export const BLUEPRINT_OBJECTIVES: BlueprintObjective[] = [
  // STAGE 0 – FOUNDATIONS
  {
    code: '0.1',
    domainId: 'stage-0',
    en: 'Binary, Decimal, and Hexadecimal Number Systems',
    vi: 'Hệ nhị phân (Binary), thập phân (Decimal) và thập lục phân (Hexadecimal)',
    lessonSlug: '0-1-he-nhi-phan-thap-luc-phan',
    lessonTitle: 'Hệ nhị phân, thập phân & thập lục phân',
    labTools: ['Host CLI'],
    labSummary: 'Chuyển đổi nhanh bằng bảng lũy thừa 2 và kiểm chứng bằng PowerShell/Python',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '0.2',
    domainId: 'stage-0',
    en: 'OSI 7-Layer Model and TCP/IP Suite (Encapsulation & PDUs)',
    vi: 'Mô hình OSI 7 tầng và bộ giao thức TCP/IP (Đóng gói dữ liệu & PDU)',
    lessonSlug: '0-2-mo-hinh-osi-va-tcp-ip',
    lessonTitle: 'Mô hình OSI & TCP/IP — Đường đi của một gói tin',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Bắt gói HTTP/ICMP trên Wireshark và đối chiếu trực tiếp 4 lớp đóng gói (Frame → Packet → Segment → Data)',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '0.3',
    domainId: 'stage-0',
    en: 'Ethernet Frame, MAC Address, ARP, and Switch Learning',
    vi: 'Ethernet frame, địa chỉ MAC, giao thức ARP và cách Switch học địa chỉ',
    lessonSlug: '0-3-ethernet-dia-chi-mac-va-arp',
    lessonTitle: 'Ethernet, địa chỉ MAC, ARP và cơ chế chuyển mạch',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Dựng 1 Switch + 3 PC trong Packet Tracer, bắt gói ARP Request/Reply và xem bảng MAC Address Table',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '0.4',
    domainId: 'stage-0',
    en: 'IPv4 Basics, Subnet Mask, Default Gateway, and Routing Logic',
    vi: 'Địa chỉ IPv4 cơ bản, Subnet Mask, Default Gateway và tư duy định tuyến',
    lessonSlug: '0-4-dia-chi-ip-va-default-gateway',
    lessonTitle: 'Địa chỉ IP, Subnet Mask & Default Gateway',
    labTools: ['Packet Tracer', 'Host CLI'],
    labSummary: 'Kết nối 2 mạng LAN qua 1 Router trong Packet Tracer, quan sát sự khác nhau khi ping cùng mạng vs khác mạng',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '0.5',
    domainId: 'stage-0',
    en: 'Network Cabling (UTP Copper, Fiber) and Core Network Devices',
    vi: 'Cáp mạng (đồng UTP, cáp quang) và vai trò thiết bị mạng (Switch, Router, AP, Firewall)',
    lessonSlug: '0-5-cap-mang-va-thiet-bi-mang',
    lessonTitle: 'Cáp mạng đồng/quang & Thiết bị mạng cốt lõi',
    labTools: ['Packet Tracer'],
    labSummary: 'Chọn đúng loại cáp (straight-through, crossover, fiber, console) cho sơ đồ mạng văn phòng nhỏ',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '0.6',
    domainId: 'stage-0',
    en: 'Navigating Cisco IOS CLI (Modes, Help, Config Files, Console/SSH)',
    vi: 'Cách đọc và thao tác Cisco IOS CLI (các mode, phím tắt, lưu cấu hình, Console/SSH)',
    lessonSlug: '0-6-cach-doc-va-thao-tac-cisco-cli',
    lessonTitle: 'Làm chủ Cisco IOS CLI từ con số 0',
    labTools: ['Packet Tracer', 'PuTTY/Tera Term'],
    labSummary: 'Cắm cáp Console vào Switch/Router, đặt hostname, banner, mật khẩu mã hóa và lưu startup-config',
    status: 'done',
    phase: 'Bước 2',
  },

  // DOMAIN 1.0 – 25%
  {
    code: '1.1',
    domainId: 'domain-1',
    en: 'Diagnose interface and cable (copper and fiber) issues such as collisions, errors, mismatched duplex, speed, distance, interface, signal levels, pin out, and cable types',
    vi: 'Chẩn đoán sự cố interface và cáp (đồng & quang): collision, error, lệch duplex, tốc độ, khoảng cách, mức tín hiệu quang, sơ đồ bấm dây và loại cáp',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    lessonTitle: 'Chẩn đoán lỗi Interface & Cáp đồng/quang (Duplex, Speed, CRC, Fiber)',
    labTools: ['Packet Tracer'],
    labSummary: 'Tạo lỗi lệch speed/duplex và bấm sai cáp trên Packet Tracer, đọc bộ đếm `show interfaces` để khoanh vùng',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '1.2',
    domainId: 'domain-1',
    en: 'Describe the role and function of hypervisors, virtual machines, and containers',
    vi: 'Mô tả vai trò và chức năng của hypervisor, máy ảo (virtual machines) và container',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    lessonTitle: 'Hypervisor, Virtual Machines & Containers trong hạ tầng mạng',
    labTools: ['Host CLI'],
    labSummary: 'Phân tích kiến trúc Type 1 vs Type 2 hypervisor, vSwitch và networking giữa VM vs Container',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '1.3',
    domainId: 'domain-1',
    en: 'Troubleshoot IPv4 address configuration, assignment, and subnetting (public and private)',
    vi: 'Xử lý sự cố cấu hình địa chỉ IPv4, cấp phát và chia mạng con (public và private)',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    lessonTitle: 'IPv4 Public/Private, Chia mạng con (Subnetting/VLSM) & Troubleshoot',
    labTools: ['Packet Tracer', 'Host CLI'],
    labSummary: 'Chia mạng con VLSM cho 4 phòng ban, phát hiện lỗi trùng subnet / sai mask / sai gateway trên Packet Tracer',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '1.4',
    domainId: 'domain-1',
    en: 'Troubleshoot IPv6 address configuration, assignment, and prefix sizing (unicast and modified EUI 64)',
    vi: 'Xử lý sự cố cấu hình địa chỉ IPv6, cấp phát và kích thước prefix (unicast và modified EUI-64)',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    lessonTitle: 'Địa chỉ IPv6, Prefix Sizing, SLAAC & Modified EUI-64',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Cấu hình IPv6 tĩnh & EUI-64 trên Router Cisco, kiểm tra `show ipv6 interface brief` và bắt gói NDP/ICMPv6',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '1.5',
    domainId: 'domain-1',
    en: 'Describe wireless principles',
    vi: 'Mô tả các nguyên lý mạng không dây (Wi-Fi)',
    subItems: [
      { code: '1.5.a', en: 'Band and channel selection', vi: 'Chọn băng tần (2.4/5/6 GHz) và kênh (channel)' },
      { code: '1.5.b', en: 'RF characteristics', vi: 'Đặc tính sóng vô tuyến RF (RSSI, SNR, suy hao, phản xạ, nhiễu xạ)' },
      { code: '1.5.c', en: 'Security protocols', vi: 'Giao thức bảo mật Wi-Fi (WPA2, WPA3 Personal/Enterprise, 802.1X)' },
      { code: '1.5.d', en: 'Cause of interference', vi: 'Nguyên nhân gây nhiễu (co-channel, adjacent-channel, non-802.11)' },
    ],
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    lessonTitle: 'Nguyên lý mạng không dây (Băng tần, Kênh, RF, Bảo mật & Nhiễu)',
    labTools: ['Packet Tracer'],
    labSummary: 'Thiết kế 3 Access Point tránh chồng kênh 1-6-11 và cấu hình bảo mật WPA2-PSK/WPA3 trên Packet Tracer',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '1.6',
    domainId: 'domain-1',
    en: 'Troubleshoot wired and wireless client connectivity (IP configuration, network reachability, and wireless security parameters on Windows, MacOS, and Linux)',
    vi: 'Xử lý sự cố kết nối máy trạm có dây và không dây trên Windows, macOS và Linux',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    lessonTitle: 'Troubleshoot kết nối Client (Windows, macOS, Linux)',
    labTools: ['Host CLI', 'Packet Tracer', 'Wireshark'],
    labSummary: 'Thực hành bộ lệnh chẩn đoán Windows (`ipconfig`, `ping`, `tracert`, `nslookup`) & Linux/macOS (`ip`, `dig`, `traceroute`)',
    status: 'done',
    phase: 'Bước 2',
  },
  {
    code: '1.7',
    domainId: 'domain-1',
    en: 'Troubleshoot DHCPv4 client, server, and relay on IOS devices',
    vi: 'Xử lý sự cố DHCPv4 client, server và relay trên thiết bị Cisco IOS',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    lessonTitle: 'DHCPv4 Client, Server & Relay Agent (`ip helper-address`) trên Cisco IOS',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Cấu hình Router làm DHCP Server + DHCP Relay qua 2 VLAN khác nhau và bắt trọn 4 gói DORA trên Wireshark',
    status: 'done',
    phase: 'Bước 2',
  },

  // DOMAIN 2.0 – 25% (Bước 3)
  {
    code: '2.1',
    domainId: 'domain-2',
    en: 'Configure network infrastructure connectivity (switch-to-switch and switch-to-router)',
    vi: 'Cấu hình kết nối hạ tầng mạng (switch-to-switch và switch-to-router)',
    subItems: [
      { code: '2.1.a', en: 'Layer 2/Layer 3 physical interfaces', vi: 'Cổng vật lý Layer 2 và Layer 3 (`no switchport`)' },
      { code: '2.1.b', en: 'Layer 2 802.1Q trunk interfaces', vi: 'Cổng trunk 802.1Q và Native VLAN' },
      { code: '2.1.c', en: 'Layer 2/Layer 3 LACP port-channel/EtherChannel', vi: 'Gộp cổng EtherChannel L2/L3 với LACP' },
      { code: '2.1.d', en: 'Switch virtual interface (SVI)', vi: 'Cổng ảo SVI (`interface vlan`) cho Inter-VLAN Routing' },
    ],
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    lessonTitle: 'Kết nối Switch-to-Switch & Switch-to-Router (802.1Q, LACP, SVI)',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Dựng 2 Multilayer Switch nối LACP Trunk + SVI routing giữa 3 VLAN',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '2.2',
    domainId: 'domain-2',
    en: 'Configure Layer 2 switch port attributes for edge-host connectivity (VLAN, PoE, port channel, and LACP)',
    vi: 'Cấu hình thuộc tính cổng switch Layer 2 cho thiết bị đầu cuối (VLAN, PoE, port-channel, LACP)',
    subItems: [
      { code: '2.2.a', en: 'Desktop, printer, and IOT appliances', vi: 'Máy tính bàn, máy in và thiết bị IoT' },
      { code: '2.2.b', en: 'Wireless access points (standalone and controller based)', vi: 'Access Point độc lập và chạy qua WLC' },
      { code: '2.2.c', en: 'Voice over IP phone', vi: 'Điện thoại IP (Data VLAN + Voice VLAN + PoE)' },
      { code: '2.2.d', en: 'Virtualized hosts', vi: 'Máy chủ ảo hóa (Trunk + LACP NIC teaming)' },
      { code: '2.2.e', en: 'Network appliances', vi: 'Thiết bị mạng chuyên dụng (Firewall, WLC, Server)' },
    ],
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    lessonTitle: 'Cấu hình cổng Edge-Host (Access, Voice VLAN, PoE, AP, VM Host)',
    labTools: ['Packet Tracer'],
    labSummary: 'Cấu hình cổng switch cho PC, IP Phone, AP và máy chủ ảo hóa',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '2.3',
    domainId: 'domain-2',
    en: 'Validate the accuracy of network documentation using CDP and LLDP',
    vi: 'Đối chiếu tính chính xác của sơ đồ mạng bằng CDP và LLDP',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    lessonTitle: 'Khám phá & xác thực sơ đồ mạng với CDP và LLDP',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Vẽ lại topology thực tế từ một mạng bị sai tài liệu bằng `show cdp/lldp neighbors detail`',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '2.4',
    domainId: 'domain-2',
    en: 'Troubleshoot basic Layer 2/Layer 3 connectivity and device operations using show commands (including show logs), ping, extended ping, trace route, and packet capture output',
    vi: 'Troubleshoot kết nối L2/L3 cơ bản bằng show commands (gồm show logging), ping, extended ping, traceroute và packet capture',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    lessonTitle: 'Quy trình Troubleshoot L2/L3 chuẩn Cisco (show, extended ping, traceroute, PCAP)',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Phá giải 3 ticket sự cố kết nối đa tầng trong Packet Tracer và đọc file PCAP',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '2.5',
    domainId: 'domain-2',
    en: 'Configure operations of the Rapid Per VLAN Spanning Tree Protocol (Rapid PVST+)',
    vi: 'Cấu hình vận hành Rapid PVST+ (Spanning Tree Protocol)',
    subItems: [
      { code: '2.5.a', en: 'Root port, root bridge (primary/secondary), and other port names', vi: 'Root bridge (primary/secondary), Root port và Designated/Alternate port' },
      { code: '2.5.b', en: 'Port states and roles', vi: 'Trạng thái (Discarding, Learning, Forwarding) và vai trò cổng' },
      { code: '2.5.c', en: 'PortFast', vi: 'Tối ưu cổng đầu cuối với PortFast' },
      { code: '2.5.d', en: 'Root guard, loop guard, and BPDU guard', vi: 'Bảo vệ vòng lặp với Root guard, Loop guard và BPDU guard' },
    ],
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    lessonTitle: 'Rapid PVST+ Spanning Tree & Các cơ chế bảo vệ (PortFast, Guards)',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Điều khiển bầu chọn Root Bridge cho VLAN 10/20 và kích hoạt PortFast + BPDU Guard',
    status: 'done',
    phase: 'Bước 3',
  },

  // DOMAIN 3.0 – 20% (Bước 3)
  {
    code: '3.1',
    domainId: 'domain-3',
    en: 'Interpret a routing table to identify the next hop for a packet (routing protocol, prefix/mask, administrative distance, metric, and default route)',
    vi: 'Đọc bảng định tuyến để xác định next-hop (giao thức, prefix/mask, AD, metric và default route)',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    lessonTitle: 'Đọc bảng định tuyến: Longest Prefix Match, AD & Metric',
    labTools: ['Packet Tracer'],
    labSummary: 'Dự đoán chính xác đường đi gói tin trên bảng `show ip route` có nhiều tuyến chồng lấn',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '3.2',
    domainId: 'domain-3',
    en: 'Troubleshoot IPv4 and IPv6 static routing',
    vi: 'Xử lý sự cố định tuyến tĩnh IPv4 và IPv6',
    subItems: [
      { code: '3.2.a', en: 'Default route', vi: 'Tuyến mặc định (0.0.0.0/0 và ::/0)' },
      { code: '3.2.b', en: 'Network route', vi: 'Tuyến mạng (Network route)' },
      { code: '3.2.c', en: 'Host route', vi: 'Tuyến đích đơn (/32 và /128)' },
      { code: '3.2.d', en: 'Floating static', vi: 'Tuyến tĩnh dự phòng (Floating static route với AD cao hơn)' },
    ],
    lessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
    lessonTitle: 'Định tuyến tĩnh IPv4 & IPv6 (Default, Network, Host, Floating)',
    labTools: ['Packet Tracer'],
    labSummary: 'Sửa lỗi routing bất đối xứng và kiểm thử chuyển mạch dự phòng Floating Static Route',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '3.3',
    domainId: 'domain-3',
    en: 'Configure single area OSPFv2 for IPv4 and OSPFv3 for IPv6',
    vi: 'Cấu hình OSPFv2 (IPv4) và OSPFv3 (IPv6) đơn vùng (Single-Area)',
    subItems: [
      { code: '3.3.a', en: 'Neighbor adjacencies (excluding authentication)', vi: 'Thiết lập láng giềng OSPF (không gồm xác thực)' },
      { code: '3.3.b', en: 'Point-to-point', vi: 'Mạng điểm-điểm (Point-to-point)' },
      { code: '3.3.c', en: 'Broadcast (DR/BDR selection)', vi: 'Mạng Broadcast và bầu chọn DR/BDR' },
      { code: '3.3.d', en: 'Router ID', vi: 'Quy tắc chọn Router ID' },
    ],
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    lessonTitle: 'Single-Area OSPFv2 (IPv4) & OSPFv3 (IPv6)',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Dựng cụm 4 router chạy OSPFv2/OSPFv3 và bắt gói OSPF Hello/DBD trên Wireshark',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '3.4',
    domainId: 'domain-3',
    en: 'Interpret the operational status of First Hop Redundancy Protocols (HSRP and VRRP)',
    vi: 'Đọc trạng thái vận hành giao thức dự phòng Gateway đầu tiên (HSRP và VRRP)',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    lessonTitle: 'First Hop Redundancy Protocols: HSRP & VRRP',
    labTools: ['Packet Tracer'],
    labSummary: 'Đọc `show standby brief` / `show vrrp`, kiểm thử failover khi rút dây Router Active',
    status: 'done',
    phase: 'Bước 3',
  },

  // DOMAIN 4.0 – 20% (Bước 3)
  {
    code: '4.1',
    domainId: 'domain-4',
    en: 'Configure network devices with local usernames and as an AAA client (TACACS+ and RADIUS) for management',
    vi: 'Cấu hình tài khoản cục bộ và AAA client (TACACS+ và RADIUS) cho quản trị thiết bị',
    lessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
    lessonTitle: 'Bảo mật quản trị thiết bị: Local User, SSH & AAA (TACACS+/RADIUS)',
    labTools: ['Packet Tracer', 'PuTTY/Tera Term'],
    labSummary: 'Cấu hình SSHv2, tài khoản local fallback và trỏ AAA server trên Packet Tracer',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '4.2',
    domainId: 'domain-4',
    en: 'Manage device configuration and software files using secure file transfer operations with SFTP/SCP',
    vi: 'Quản lý file cấu hình và phần mềm IOS bằng giao thức truyền file bảo mật SFTP/SCP',
    lessonSlug: '4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp',
    lessonTitle: 'Sao lưu cấu hình & nâng cấp IOS an toàn qua SCP/SFTP',
    labTools: ['Packet Tracer', 'Host CLI'],
    labSummary: 'Bật SCP server trên IOS và thực hành `copy scp: flash:` / sao lưu `running-config`',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '4.3',
    domainId: 'domain-4',
    en: 'Configure NAT/PAT on IOS XE routers',
    vi: 'Cấu hình NAT/PAT trên router Cisco IOS XE',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    lessonTitle: 'NAT tĩnh, NAT động và PAT (Overload) trên Cisco IOS XE',
    labTools: ['Packet Tracer'],
    labSummary: 'Cấu hình PAT cho toàn mạng LAN ra Internet và Static NAT cho Web Server nội bộ',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '4.4',
    domainId: 'domain-4',
    en: 'Diagnose issues with DNS records (A, AAAA, CNAME, MX, NS, and PTR) to support host, web application, and mail server access by name',
    vi: 'Chẩn đoán lỗi bản ghi DNS (A, AAAA, CNAME, MX, NS, PTR) cho truy cập host, web và mail server',
    lessonSlug: '4-4-chan-doan-ban-ghi-dns',
    lessonTitle: 'Chẩn đoán bản ghi DNS (A, AAAA, CNAME, MX, NS, PTR)',
    labTools: ['Host CLI', 'Wireshark', 'Packet Tracer'],
    labSummary: 'Dùng `nslookup`/`dig` và Wireshark chẩn đoán lỗi phân giải tên web và mail server',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '4.5',
    domainId: 'domain-4',
    en: 'Describe IPsec remote access and site-to-site VPNs (protocols and transport modes)',
    vi: 'Mô tả VPN IPsec truy cập từ xa (Remote Access) và Site-to-Site (giao thức & chế độ truyền tải)',
    lessonSlug: '4-5-ipsec-remote-access-va-site-to-site-vpn',
    lessonTitle: 'IPsec VPN: Remote Access, Site-to-Site, AH/ESP & Tunnel vs Transport',
    labTools: ['Lý thuyết'],
    labSummary: 'Phân tích gói tin IPsec (IKEv2, ESP Tunnel vs Transport mode) qua sơ đồ kiến trúc',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '4.6',
    domainId: 'domain-4',
    en: 'Configure IPv4 access control lists (standard, extended, numbered, and named ACLs)',
    vi: 'Cấu hình IPv4 ACL (Standard, Extended, Numbered và Named ACL)',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    lessonTitle: 'IPv4 Access Control Lists (Standard, Extended, Numbered & Named)',
    labTools: ['Packet Tracer'],
    labSummary: 'Lọc lưu lượng HTTP/SSH giữa các VLAN bằng Named Extended ACL và kiểm tra bộ đếm match',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '4.7',
    domainId: 'domain-4',
    en: 'Configure Layer 2 security features',
    vi: 'Cấu hình các tính năng bảo mật Layer 2',
    subItems: [
      { code: '4.7.a', en: 'DHCP snooping', vi: 'Chống máy chủ DHCP giả mạo (DHCP Snooping)' },
      { code: '4.7.b', en: 'Dynamic ARP inspection', vi: 'Chống giả mạo ARP (DAI)' },
      { code: '4.7.c', en: 'Storm control', vi: 'Giới hạn bão broadcast/multicast/unicast (Storm Control)' },
      { code: '4.7.d', en: 'RA guard', vi: 'Chống Router Advertisement IPv6 giả mạo (RA Guard)' },
      { code: '4.7.e', en: 'Port security', vi: 'Giới hạn địa chỉ MAC trên cổng switch (Port Security)' },
    ],
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    lessonTitle: 'Bảo mật Layer 2: DHCP Snooping, DAI, Storm Control, RA Guard & Port Security',
    labTools: ['Packet Tracer'],
    labSummary: 'Chống tấn công Rogue DHCP & MAC flooding trên Switch access trong Packet Tracer',
    status: 'done',
    phase: 'Bước 3',
  },

  // DOMAIN 5.0 – 10% (Bước 3)
  {
    code: '5.1',
    domainId: 'domain-5',
    en: 'Describe the role of agentic AI in network operations',
    vi: 'Mô tả vai trò của Agentic AI trong vận hành mạng (NetOps)',
    lessonSlug: '5-1-vai-tro-agentic-ai-trong-netops',
    lessonTitle: 'Agentic AI và Trợ lý mạng số trong vận hành mạng (NetOps)',
    labTools: ['Lý thuyết'],
    labSummary: 'Phân tích tình huống đánh giá khuyến nghị từ AI assistant trong sự cố mạng thực tế',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '5.2',
    domainId: 'domain-5',
    en: 'Select a prompt to send to a generative AI system to support network operations considering prompt components such as data classification, output format, persona, and instructions',
    vi: 'Lựa chọn prompt cho Generative AI trong vận hành mạng (phân loại dữ liệu, định dạng đầu ra, vai trò, chỉ dẫn)',
    lessonSlug: '5-2-thiet-ke-prompt-generative-ai-netops',
    lessonTitle: 'Thiết kế & thẩm định Prompt cho Generative AI trong quản trị mạng',
    labTools: ['Lý thuyết'],
    labSummary: 'Thực hành ẩn danh dữ liệu nhạy cảm và chọn prompt an toàn để phân tích log/config',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '5.3',
    domainId: 'domain-5',
    en: 'Describe network management approaches (device-based, cloud-based, controller-based, automation-based, and infrastructure as code)',
    vi: 'Mô tả các mô hình quản trị mạng (theo thiết bị, cloud, controller, tự động hóa và IaC)',
    lessonSlug: '5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac',
    lessonTitle: 'Các mô hình quản trị mạng: CLI, Cloud, Controller (Catalyst Center), Automation & IaC',
    labTools: ['Lý thuyết'],
    labSummary: 'So sánh kiến trúc Control/Data/Management Plane giữa quản trị truyền thống và SDN/Cloud',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '5.4',
    domainId: 'domain-5',
    en: 'Describe the function of SNMP in network operations',
    vi: 'Mô tả chức năng của SNMP trong giám sát và vận hành mạng',
    lessonSlug: '5-4-giam-sat-mang-voi-snmp',
    lessonTitle: 'Giám sát mạng với SNMP (Manager, Agent, MIB, OID, Trap/Inform, v2c vs v3)',
    labTools: ['Wireshark'],
    labSummary: 'Phân tích gói tin SNMP Get/Response/Trap trên Wireshark và so sánh bảo mật SNMPv3',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '5.5',
    domainId: 'domain-5',
    en: 'Use configuration management mechanisms such as Ansible to execute commands',
    vi: 'Sử dụng công cụ quản trị cấu hình như Ansible để thực thi lệnh trên thiết bị mạng',
    lessonSlug: '5-5-tu-dong-hoa-mang-voi-ansible',
    lessonTitle: 'Tự động hóa mạng cơ bản với Ansible (Inventory, Playbook, cisco.ios)',
    labTools: ['Ansible'],
    labSummary: 'Viết Ansible Playbook thu thập `show version` / backup config bằng module `cisco.ios.ios_command`',
    status: 'done',
    phase: 'Bước 3',
  },
  {
    code: '5.6',
    domainId: 'domain-5',
    en: 'Interpret syslog message content, severity levels, and facilities',
    vi: 'Đọc hiểu nội dung thông điệp Syslog, 8 mức độ nghiêm trọng (severity 0–7) và facility',
    lessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
    lessonTitle: 'Syslog: Cấu trúc bản tin, 8 cấp độ Severity (0–7) và Facility',
    labTools: ['Packet Tracer', 'Wireshark'],
    labSummary: 'Gửi log từ Router về Syslog Server trong Packet Tracer và phân tích bản tin `%LINK-3-UPDOWN`',
    status: 'done',
    phase: 'Bước 3',
  },
];

export const WEEKLY_ROADMAP: RoadmapWeek[] = [
  {
    week: 1,
    title: 'Nền tảng số học & Kiến trúc mạng',
    domainId: 'stage-0',
    objectives: ['0.1', '0.2'],
    focus: 'Làm chủ nhị phân/hex, OSI 7 tầng, TCP/IP và cài đặt Packet Tracer + Wireshark.',
    hoursEstimate: 8,
  },
  {
    week: 2,
    title: 'Ethernet, MAC, IP cơ bản & Cáp mạng',
    domainId: 'stage-0',
    objectives: ['0.3', '0.4', '0.5'],
    focus: 'Hiểu bản chất ARP, bảng MAC của Switch, Default Gateway và các loại cáp đồng/quang.',
    hoursEstimate: 9,
  },
  {
    week: 3,
    title: 'Làm chủ Cisco IOS CLI & Chẩn đoán vật lý',
    domainId: 'domain-1',
    objectives: ['0.6', '1.1', '1.2'],
    focus: 'Thành thạo các mode CLI, đọc bộ đếm lỗi `show interfaces`, và kiến trúc Hypervisor/VM/Container.',
    hoursEstimate: 9,
  },
  {
    week: 4,
    title: 'Làm chủ IPv4 Subnetting & VLSM',
    domainId: 'domain-1',
    objectives: ['1.3'],
    focus: 'Luyện chia mạng con mỗi ngày 30 phút bằng công cụ Subnetting Trainer cho tới khi tính nhẩm dưới 45 giây.',
    hoursEstimate: 10,
  },
  {
    week: 5,
    title: 'IPv6, Prefix Sizing & Modified EUI-64',
    domainId: 'domain-1',
    objectives: ['1.4'],
    focus: 'Rút gọn IPv6 chuẩn RFC 5952, phân biệt GUA/ULA/Link-Local và tính EUI-64.',
    hoursEstimate: 8,
  },
  {
    week: 6,
    title: 'Nguyên lý Wi-Fi, Client Connectivity & DHCPv4',
    domainId: 'domain-1',
    objectives: ['1.5', '1.6', '1.7'],
    focus: 'Băng tần/kênh Wi-Fi, lệnh mạng trên Windows/macOS/Linux, và lab DHCP Server + Relay.',
    hoursEstimate: 10,
  },
  {
    week: 7,
    title: 'Switching hạ tầng: Trunk 802.1Q, LACP & SVI',
    domainId: 'domain-2',
    objectives: ['2.1', '2.2'],
    focus: 'Cấu hình Trunk, EtherChannel LACP, SVI và cổng Access/Voice/PoE cho thiết bị đầu cuối.',
    hoursEstimate: 10,
  },
  {
    week: 8,
    title: 'CDP/LLDP, Troubleshoot L2/L3 & Rapid PVST+',
    domainId: 'domain-2',
    objectives: ['2.3', '2.4', '2.5'],
    focus: 'Đọc topology thực tế, bầu chọn Root Bridge, PortFast, BPDU/Root/Loop Guard.',
    hoursEstimate: 10,
  },
  {
    week: 9,
    title: 'Bảng định tuyến & Static Routing IPv4/IPv6',
    domainId: 'domain-3',
    objectives: ['3.1', '3.2'],
    focus: 'Longest Prefix Match, Administrative Distance, Metric và sửa lỗi Floating Static Route.',
    hoursEstimate: 9,
  },
  {
    week: 10,
    title: 'Single-Area OSPFv2/OSPFv3 & HSRP/VRRP',
    domainId: 'domain-3',
    objectives: ['3.3', '3.4'],
    focus: 'Cấu hình OSPF IPv4/IPv6, bầu DR/BDR, Router ID và đọc trạng thái HSRP/VRRP.',
    hoursEstimate: 10,
  },
  {
    week: 11,
    title: 'AAA, SFTP/SCP, NAT/PAT & DNS',
    domainId: 'domain-4',
    objectives: ['4.1', '4.2', '4.3', '4.4'],
    focus: 'Quản trị thiết bị an toàn, chuyển đổi địa chỉ NAT/PAT và chẩn đoán bản ghi DNS.',
    hoursEstimate: 10,
  },
  {
    week: 12,
    title: 'IPsec VPN, IPv4 ACL & Bảo mật Layer 2',
    domainId: 'domain-4',
    objectives: ['4.5', '4.6', '4.7'],
    focus: 'Viết ACL chuẩn xác, bảo vệ LAN với DHCP Snooping, DAI, Storm Control, RA Guard, Port Security.',
    hoursEstimate: 10,
  },
  {
    week: 13,
    title: 'AI trong NetOps, SNMP, Ansible & Syslog',
    domainId: 'domain-5',
    objectives: ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6'],
    focus: 'Agentic AI, thiết kế prompt an toàn, chạy playbook Ansible cơ bản và đọc Syslog 0–7.',
    hoursEstimate: 9,
  },
  {
    week: 14,
    title: 'Tổng ôn Flashcard, Lab tổng hợp & Thi thử 120 phút',
    domainId: 'domain-5',
    objectives: ['1.1', '2.4', '3.3', '4.6', '5.5'],
    focus: 'Làm tối thiểu 3 đề thi thử 120 phút đạt >= 85% từng domain, vá lỗ hổng các câu sai nhiều.',
    hoursEstimate: 12,
  },
];

export function getDomainById(id: DomainId): DomainInfo {
  return DOMAINS.find((d) => d.id === id) ?? DOMAINS[0];
}

export function getObjectiveByCode(code: string): BlueprintObjective | undefined {
  return BLUEPRINT_OBJECTIVES.find((o) => o.code === code);
}
