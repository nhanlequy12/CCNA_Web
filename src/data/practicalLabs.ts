import type { DomainId } from './blueprint';

export interface PracticalLabStep {
  id: string;
  title: string;
  detail: string;
}

export interface PracticalLabProject {
  id: string;
  code: string;
  title: string;
  domainId: DomainId;
  objectiveCodes: string[];
  difficulty: 'Cơ bản' | 'Trung cấp' | 'Nâng cao';
  estimatedMinutes: number;
  tools: string[];
  scenario: string;
  topologySummary: string[];
  steps: PracticalLabStep[];
  starterSnippetLabel: string;
  starterSnippet: string;
  verificationCommands: string;
  acceptanceCriteria: string[];
  relatedLessonSlug: string;
}

export const PRACTICAL_LABS: PracticalLabProject[] = [
  {
    id: 'real-lab-1',
    code: 'LAB-01',
    title: 'Khám phá & Bắt gói thực tế trên mạng thật của máy tính bạn',
    domainId: 'domain-1',
    objectiveCodes: ['0.2', '0.3', '0.4', '1.6', '1.7'],
    difficulty: 'Cơ bản',
    estimatedMinutes: 35,
    tools: ['Host CLI (Windows/macOS/Linux)', 'Wireshark'],
    scenario:
      'Ngày đầu đi làm trực NOC (Network Operations Center — trung tâm vận hành mạng), bạn cần kiểm tra một máy trạm văn phòng đang kết nối Wi-Fi/LAN thật để xác minh IP, Subnet Mask, Default Gateway, DNS, bảng ARP và nhìn tận mắt khung Ethernet/TCP/DNS chạy ngoài đời thực (không cần thiết bị Cisco thật).',
    topologySummary: [
      'Máy tính cá nhân của bạn (Windows / macOS / Linux)',
      'Router Wi-Fi gia đình hoặc văn phòng (đóng vai Default Gateway + DHCP + DNS Relay)',
      'Internet thật (ví dụ 1.1.1.1 hoặc cisco.com để kiểm tra định tuyến & phân giải tên)',
    ],
    steps: [
      {
        id: 's1',
        title: 'Thu thập đầy đủ cấu hình mạng hiện tại',
        detail:
          'Chạy `ipconfig /all` (Windows) hoặc `ip addr && ip route` (Linux) / `ifconfig` (macOS). Ghi lại 5 thông số: IPv4, Subnet Mask, Default Gateway, DNS Server và MAC Address của card mạng đang hoạt động.',
      },
      {
        id: 's2',
        title: 'Đối chiếu bảng ARP cục bộ với Default Gateway',
        detail:
          'Chạy `arp -a` (Windows/macOS) hoặc `ip neigh` (Linux). Tìm đúng dòng IP của Default Gateway để thấy địa chỉ MAC thực tế của cục Router nhà bạn và tra 3 byte đầu (OUI) xem hãng sản xuất là gì.',
      },
      {
        id: 's3',
        title: 'Bắt trọn gói tin DNS + TCP 3-Way Handshake trên Wireshark',
        detail:
          'Mở Wireshark, chọn card Wi-Fi/Ethernet đang có sóng lưu lượng, nhập bộ lọc hiển thị `dns || tcp.flags.syn == 1`. Mở Terminal gõ `nslookup cisco.com` rồi mở trình duyệt vào một trang web → quan sát gói `DNS Standard query` (UDP 53) và 3 bước `SYN → SYN,ACK → ACK`.',
      },
      {
        id: 's4',
        title: 'Đo đường đi đa chặng ra Internet bằng Traceroute',
        detail:
          'Chạy `tracert -d 1.1.1.1` (Windows) hoặc `traceroute -n 1.1.1.1` (Linux/macOS). Đếm số hop từ Router nhà bạn (Hop 1) qua các Router lõi nhà mạng ISP cho tới đích.',
      },
    ],
    starterSnippetLabel: 'Bộ lệnh kiểm tra thực tế trên Windows PowerShell / Linux',
    starterSnippet: `# --- Windows PowerShell / CMD ---
ipconfig /all
arp -a
nslookup -type=A cisco.com
tracert -d 1.1.1.1

# --- Linux / Ubuntu (WSL2) ---
ip -4 addr show
ip route show
ip neigh show
dig cisco.com A +short
traceroute -n 1.1.1.1`,
    verificationCommands: `# Bộ lọc Wireshark khuyên dùng khi quan sát thực tế:
arp || dns || icmp || (tcp.flags.syn == 1)`,
    acceptanceCriteria: [
      'Đọc đúng địa chỉ Network ID của mạng nhà/văn phòng từ IP + Subnet Mask tìm được.',
      'Thấy trực tiếp trong Wireshark địa chỉ MAC đích của gói tin đi Internet chính là MAC của Default Gateway (không phải MAC của máy chủ Google/Cisco!).',
      'Phân biệt được 3 gói SYN, SYN-ACK, ACK và mã phản hồi `No error` trong gói DNS Response.',
    ],
    relatedLessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
  },
  {
    id: 'real-lab-2',
    code: 'LAB-02',
    title: 'Dựng mạng Campus Doanh nghiệp 3 VLAN: LACP + Rapid PVST+ + SVI + VoIP',
    domainId: 'domain-2',
    objectiveCodes: ['2.1', '2.2', '2.3', '2.5'],
    difficulty: 'Trung cấp',
    estimatedMinutes: 60,
    tools: ['Cisco Packet Tracer'],
    scenario:
      'Công ty vừa thuê 2 tầng văn phòng cần thiết kế hạ tầng chuyển mạch có dự phòng vòng lặp, băng thông gộp 2 Gbps giữa Switch phân phối và Switch truy cập, tách riêng 3 mạng: VLAN 10 (Nhân viên), VLAN 20 (Kế toán), VLAN 150 (IP Phone) và quản trị Native VLAN 99.',
    topologySummary: [
      'DIST-SW1 & DIST-SW2: 2 Multilayer Switch Cisco 3560 (nối nhau bằng 2 cáp Gi0/1–2 thành LACP Port-Channel 1; lưu ý nếu dùng Catalyst 3650/9300 IOS XE thì bỏ dòng `switchport trunk encapsulation dot1q` và dùng cổng `Gi1/0/1–2`)',
      'ACC-SW1: Switch 2960 nối 1 đường lên DIST-SW1 và 1 đường lên DIST-SW2 (tạo tam giác có dự phòng STP)',
      'PC-Staff (VLAN 10: 10.10.10.10/24), PC-Finance (VLAN 20: 10.10.20.10/24), Cisco IP Phone + PC (VLAN 150 Voice + VLAN 10 Data)',
    ],
    steps: [
      {
        id: 's1',
        title: 'Tạo đồng bộ VLAN 10, 20, 99, 150 và bật Rapid PVST+ trên cả 3 Switch',
        detail:
          'Tạo VLAN kèm tên (`name STAFF`, `name FINANCE`, `name NATIVE_MGMT`, `name VOICE`) trên cả 3 Switch và đặt `spanning-tree mode rapid-pvst`.',
      },
      {
        id: 's2',
        title: 'Gộp 2 cổng Gi0/1–2 giữa DIST-SW1 & DIST-SW2 thành LACP Trunk (Po1)',
        detail:
          'Dùng `channel-group 1 mode active` ở cả hai đầu, cấu hình `interface port-channel 1` làm 802.1Q Trunk, đổi `native vlan 99` và chỉ cho phép `allowed vlan 10,20,99,150`.',
      },
      {
        id: 's3',
        title: 'Điều khiển Root Bridge & Bảo vệ cổng Access bằng PortFast + BPDU Guard',
        detail:
          'Đặt `DIST-SW1` làm `root primary` cho VLAN 10,150 và `DIST-SW2` làm `root secondary`. Trên cổng PC của `ACC-SW1`, bật `spanning-tree portfast` và `spanning-tree bpduguard enable`.',
      },
      {
        id: 's4',
        title: 'Cấu hình cổng VoIP (Data + Voice VLAN) và SVI Inter-VLAN Routing',
        detail:
          'Trên `DIST-SW1`, bật `ip routing` và tạo `interface vlan 10` (`10.10.10.1/24`) & `interface vlan 20` (`10.10.20.1/24`). Trên cổng IP Phone ở `ACC-SW1`, gán `switchport access vlan 10` + `switchport voice vlan 150`.',
      },
    ],
    starterSnippetLabel: 'Cấu hình mẫu trên DIST-SW1 (Multilayer Switch Cisco 3560)',
    starterSnippet: `DIST-SW1(config)# spanning-tree mode rapid-pvst
DIST-SW1(config)# spanning-tree vlan 10,20,99,150 root primary
DIST-SW1(config)# interface range gigabitEthernet 0/1 - 2
! Dòng encapsulation dot1q chỉ cần trên Switch đời cũ có ISL như Catalyst 3560 (bỏ qua trên 3650/9300!)
DIST-SW1(config-if-range)# switchport trunk encapsulation dot1q
DIST-SW1(config-if-range)# switchport mode trunk
DIST-SW1(config-if-range)# channel-group 1 mode active
DIST-SW1(config-if-range)# interface port-channel 1
DIST-SW1(config-if)# switchport trunk native vlan 99
DIST-SW1(config-if)# switchport trunk allowed vlan 10,20,99,150
DIST-SW1(config-if)# exit
DIST-SW1(config)# ip routing
DIST-SW1(config)# interface vlan 10
DIST-SW1(config-if)# ip address 10.10.10.1 255.255.255.0
DIST-SW1(config-if)# no shutdown
DIST-SW1(config)# interface vlan 20
DIST-SW1(config-if)# ip address 10.10.20.1 255.255.255.0
DIST-SW1(config-if)# no shutdown`,
    verificationCommands: `DIST-SW1# show etherchannel summary
DIST-SW1# show interfaces trunk
DIST-SW1# show spanning-tree vlan 10
ACC-SW1# show cdp neighbors detail`,
    acceptanceCriteria: [
      '`show etherchannel summary` hiển thị cờ `(SU)` trên Po1 và `(P)` trên cả 2 cổng thành viên.',
      '`PC-Staff` (VLAN 10) ping thông sang `PC-Finance` (VLAN 20) qua SVI của `DIST-SW1`.',
      'Khi rút 1 sợi cáp giữa `ACC-SW1` và `DIST-SW1`, Rapid PVST+ hội tụ chuyển lưu lượng sang cổng dự phòng trong ~1–2 giây.',
    ],
    relatedLessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
  },
  {
    id: 'real-lab-3',
    code: 'LAB-03',
    title: 'Định tuyến Đa chi nhánh: Single-Area OSPF + Floating Static + HSRP Failover',
    domainId: 'domain-3',
    objectiveCodes: ['3.1', '3.2', '3.3', '3.4'],
    difficulty: 'Trung cấp',
    estimatedMinutes: 60,
    tools: ['Cisco Packet Tracer'],
    scenario:
      'Trụ sở chính có cặp Gateway dự phòng `HQ-R1` và `HQ-R2` chạy HSRP v2 cho mạng nhân viên `192.168.10.0/24` (Virtual IP `.10.1`). Hai Router này chạy Single-Area OSPFv2 (Area 0) kết nối tới Router Chi nhánh `BR-R3` (`192.168.30.0/24`), đồng thời có thêm 1 đường WAN dự phòng cấu hình Floating Static (AD 120).',
    topologySummary: [
      'LAN-HQ (192.168.10.0/24) ↔ SW-HQ ↔ HQ-R1 (.10.2, HSRP Pri 110 Preempt) & HQ-R2 (.10.3, Pri 100)',
      'Đường chính OSPF Area 0: HQ-R1 ↔ BR-R3 (10.0.13.0/30, P2P) và HQ-R2 ↔ BR-R3 (10.0.23.0/30, P2P)',
      'Đường WAN dự phòng: HQ-R1 ↔ BR-R3 qua cổng Serial/Gig phụ (10.0.99.0/30) chạy Floating Static AD 120',
    ],
    steps: [
      {
        id: 's1',
        title: 'Cấu hình HSRP v2 (Group 10, VIP 192.168.10.1) trên HQ-R1 và HQ-R2',
        detail:
          'Bật `standby version 2`, đặt `HQ-R1` có `priority 110` và `preempt`, `HQ-R2` giữ `priority 100` và bật `preempt`. Đặt Default Gateway của PC-HQ là `192.168.10.1`.',
      },
      {
        id: 's2',
        title: 'Triển khai Single-Area OSPFv2 với Router ID cố định, Passive LAN & P2P',
        detail:
          'Đặt `router-id 1.1.1.1 / 2.2.2.2 / 3.3.3.3`, bật `passive-interface` trên các cổng hướng về PC, và đặt `ip ospf network point-to-point` trên các link nối giữa Router với nhau.',
      },
      {
        id: 's3',
        title: 'Thêm tuyến Floating Static (AD 120) trên đường WAN dự phòng',
        detail:
          'Không chạy OSPF trên link `10.0.99.0/30`; thay vào đó cấu hình `ip route 192.168.30.0 255.255.255.0 10.0.99.2 120` ở HQ-R1 (và chiều ngược lại ở BR-R3).',
      },
      {
        id: 's4',
        title: 'Diễn tập sự cố thực tế: Ngắt cổng Active HQ-R1 & quan sát Failover',
        detail:
          'Từ `PC-HQ` chạy `ping -t 192.168.30.10`, sau đó `shutdown` cổng LAN của `HQ-R1`. Xác nhận `HQ-R2` lập tức chuyển từ `Standby` lên `Active` và kết nối tự thông lại; bật `no shutdown` trên `HQ-R1` để thấy `preempt` lấy lại vai trò Active!',
      },
    ],
    starterSnippetLabel: 'Cấu hình cốt lõi trên HQ-R1 (Router ID trước → HSRP v2 + OSPFv2 + Floating Static)',
    starterSnippet: `! Khai báo router-id trước khi bật OSPF trên cổng để Router không tự lấy IP cổng vật lý làm RID!
HQ-R1(config)# router ospf 1
HQ-R1(config-router)# router-id 1.1.1.1
HQ-R1(config-router)# passive-interface gigabitEthernet 0/0
HQ-R1(config-router)# exit
HQ-R1(config)# interface gigabitEthernet 0/0
HQ-R1(config-if)# ip address 192.168.10.2 255.255.255.0
HQ-R1(config-if)# standby version 2
HQ-R1(config-if)# standby 10 ip 192.168.10.1
HQ-R1(config-if)# standby 10 priority 110
HQ-R1(config-if)# standby 10 preempt
HQ-R1(config-if)# ip ospf 1 area 0
HQ-R1(config-if)# no shutdown
HQ-R1(config-if)# interface gigabitEthernet 0/1
HQ-R1(config-if)# ip address 10.0.13.1 255.255.255.252
HQ-R1(config-if)# ip ospf 1 area 0
HQ-R1(config-if)# ip ospf network point-to-point
HQ-R1(config-if)# no shutdown
HQ-R1(config-if)# exit
HQ-R1(config)# ip route 192.168.30.0 255.255.255.0 10.0.99.2 120`,
    verificationCommands: `HQ-R1# show standby brief
HQ-R1# show ip ospf neighbor
HQ-R1# show ip route ospf`,
    acceptanceCriteria: [
      '`show standby brief` trên `HQ-R1` hiển thị `State = Active`, có chữ `P` ở cột Preempt, Virtual MAC `0000.0c9f.f00a`.',
      '`show ip ospf neighbor` đạt trạng thái `FULL/  -` (không bầu DR/BDR trên link P2P).',
      'Khi tắt đường chính OSPF, tuyến Floating Static (AD 120) tự động xuất hiện trong `show ip route` với mã `S`.',
    ],
    relatedLessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
  },
  {
    id: 'real-lab-4',
    code: 'LAB-04',
    title: 'Cứng hóa Biên Doanh nghiệp: SSHv2/AAA + PAT/Static NAT + ACL + L2 Security',
    domainId: 'domain-4',
    objectiveCodes: ['4.1', '4.3', '4.6', '4.7'],
    difficulty: 'Nâng cao',
    estimatedMinutes: 65,
    tools: ['Cisco Packet Tracer', 'PuTTY / Terminal'],
    scenario:
      'Bạn nhận bàn giao một văn phòng mới chuẩn bị nối Internet: phải khóa quản trị bằng SSHv2 + AAA (có tài khoản dự phòng local), mở Internet cho mạng nhân viên bằng PAT Overload, mở Web Server nội bộ ra ngoài qua Static NAT, chặn mạng Khách truy cập máy chủ nội bộ bằng Named Extended ACL, và chống cắm thiết bị lạ/DHCP giả trên Access Switch.',
    topologySummary: [
      'EDGE-R1: G0/0 (Staff 192.168.10.1/24), G0/1 (Guest 192.168.30.1/24), G0/2 (ISP WAN 203.0.113.1/30)',
      'ACC-SW1 (2960): Uplink Gi0/1 nối EDGE-R1; Fa0/1 nối Staff-PC; Fa0/2 nối Web-Server (192.168.10.100); Fa0/3 nối AAA-Server (192.168.10.10)',
      'ISP-R2 (203.0.113.2/30) ↔ Internet-Client (8.8.8.8/24)',
    ],
    steps: [
      {
        id: 's1',
        title: 'Khóa quản trị EDGE-R1 bằng SSHv2 + AAA TACACS+ kèm Local Fallback',
        detail:
          'Sinh khóa RSA 2048-bit, bật `ip ssh version 2`, `transport input ssh`, tạo `username admin privilege 15 secret ...`, cấu hình AAA trỏ về `192.168.10.10` với `local` ở cuối Method List.',
      },
      {
        id: 's2',
        title: 'Triển khai PAT Overload cho LAN/Guest và Static NAT cho Web Server',
        detail:
          'Đánh dấu `ip nat inside` trên G0/0 & G0/1, `ip nat outside` trên G0/2; cấu hình PAT cho cả 2 subnet ra G0/2 và `ip nat inside source static 192.168.10.100 203.0.113.10`. (Trên `ISP-R2`, nhớ thêm tuyến tĩnh `ip route 203.0.113.10 255.255.255.255 203.0.113.1` để Internet định tuyến được địa chỉ Static NAT vào EDGE-R1!)',
      },
      {
        id: 's3',
        title: 'Viết Named Extended ACL `GUEST_IN` cô lập mạng Khách (VLAN 30)',
        detail:
          'Chỉ cho phép mạng Guest (`192.168.30.0/24`) truy cập HTTP/HTTPS tới `192.168.10.100`, chặn toàn bộ lưu lượng còn lại vào `192.168.10.0/24`, nhưng vẫn `permit ip any any` để ra Internet; áp `in` trên `G0/1`.',
      },
      {
        id: 's4',
        title: 'Bật DHCP Snooping + Port Security trên Access Switch `ACC-SW1`',
        detail:
          'Bật `ip dhcp snooping`, chỉ đánh dấu `ip dhcp snooping trust` trên uplink `Gi0/1`; bật `switchport mode access` + `switchport port-security` (`maximum 2`, `mac-address sticky`, `violation restrict`) trên `Fa0/1`.',
      },
    ],
    starterSnippetLabel: 'Cấu hình mẫu NAT (kèm inside/outside) + Named ACL trên EDGE-R1',
    starterSnippet: `EDGE-R1(config)# interface gigabitEthernet 0/0
EDGE-R1(config-if)# ip nat inside
EDGE-R1(config-if)# interface gigabitEthernet 0/1
EDGE-R1(config-if)# ip nat inside
EDGE-R1(config-if)# interface gigabitEthernet 0/2
EDGE-R1(config-if)# ip nat outside
EDGE-R1(config-if)# exit
EDGE-R1(config)# ip access-list standard NAT_SRC
EDGE-R1(config-std-nacl)# permit 192.168.10.0 0.0.0.255
EDGE-R1(config-std-nacl)# permit 192.168.30.0 0.0.0.255
EDGE-R1(config-std-nacl)# exit
EDGE-R1(config)# ip nat inside source list NAT_SRC interface gigabitEthernet 0/2 overload
EDGE-R1(config)# ip nat inside source static 192.168.10.100 203.0.113.10

EDGE-R1(config)# ip access-list extended GUEST_IN
EDGE-R1(config-ext-nacl)# permit tcp 192.168.30.0 0.0.0.255 host 192.168.10.100 eq 80
EDGE-R1(config-ext-nacl)# permit tcp 192.168.30.0 0.0.0.255 host 192.168.10.100 eq 443
EDGE-R1(config-ext-nacl)# deny ip 192.168.30.0 0.0.0.255 192.168.10.0 0.0.0.255
EDGE-R1(config-ext-nacl)# permit ip any any
EDGE-R1(config-ext-nacl)# interface gigabitEthernet 0/1
EDGE-R1(config-if)# ip access-group GUEST_IN in`,
    verificationCommands: `EDGE-R1# show ip nat translations
EDGE-R1# show access-lists GUEST_IN
ACC-SW1# show ip dhcp snooping
ACC-SW1# show port-security interface fastEthernet 0/1`,
    acceptanceCriteria: [
      'Cả `Staff-PC` lẫn `Guest-PC` ping được `8.8.8.8` và thấy bản ghi PAT trên `show ip nat translations`.',
      '`Guest-PC` vào được `http://192.168.10.100` nhưng bị chặn khi ping `192.168.10.10` (`show access-lists` tăng bộ đếm deny).',
      'Khi tắt dịch vụ AAA Server, tài khoản `admin` cục bộ vẫn SSH được vào `EDGE-R1` thành công.',
    ],
    relatedLessonSlug: '4-7-bao-mat-layer-2-switch',
  },
  {
    id: 'real-lab-5',
    code: 'LAB-05',
    title: 'Dự án NetOps thực tế: Tự động sao lưu & chuẩn hóa Cisco IOS XE bằng Ansible + Git',
    domainId: 'domain-5',
    objectiveCodes: ['5.3', '5.5', '5.6'],
    difficulty: 'Nâng cao',
    estimatedMinutes: 50,
    tools: ['Ansible (Ubuntu/WSL2)', 'Git', 'Cisco DevNet Sandbox / CML / GNS3'],
    scenario:
      'Đây là bài tập bước chân vào thế giới NetOps và IaC (Infrastructure as Code — hạ tầng dạng mã nguồn) thực thụ: dùng máy tính Windows (chạy Ubuntu trên WSL2) hoặc Linux làm Ansible Control Node, quản lý cấu hình bằng Git, chạy dry-run (mô phỏng kiểm tra không ghi lệnh thật) bằng `--check --diff` và thực thi Playbook `cisco.ios` thu thập thông tin + sao lưu cấu hình trên Router Cisco IOS XE thật.',
    topologySummary: [
      'Control Node: Ubuntu 22.04/24.04 (hoặc Windows WSL2) cài Python 3, `ansible-core`, collection `cisco.ios` và Git',
      'Target IOS XE: Cisco DevNet Always-On IOS XE Sandbox miễn phí (`sandbox-iosxe-latest-1.cisco.com` — ⚠ cần kiểm tra tên miền & tài khoản mới nhất tại `devnetsandbox.cisco.com` do Cisco định kỳ xoay vòng sandbox) hoặc Router ảo trong CML / GNS3',
      'Kho lưu trữ IaC: Thư mục `~/ccna-netops-lab/` quản lý phiên bản bằng `git init`',
    ],
    steps: [
      {
        id: 's1',
        title: 'Khởi tạo môi trường Ansible Control Node & kho Git IaC',
        detail:
          'Cài đặt `ansible-core`, `paramiko` và `ansible-galaxy collection install cisco.ios`. Tạo thư mục `~/ccna-netops-lab`, chạy `git init` và tạo `.gitignore` để tuyệt đối không đẩy mật khẩu lên Git!',
      },
      {
        id: 's2',
        title: 'Tạo tệp `inventory.yml` chứa nhóm `iosxe_lab` và biến môi trường mật khẩu',
        detail:
          'Tạo nhóm host tên `iosxe_lab` (khớp với `hosts: iosxe_lab` trong Playbook), khai báo `ansible_connection: ansible.netcommon.network_cli`, `ansible_network_os: cisco.ios.ios`, và lấy mật khẩu qua `lookup("env", "IOS_PASSWORD")` thay vì lưu chữ rõ.',
      },
      {
        id: 's3',
        title: 'Viết Playbook `audit_and_backup.yml` dùng `ios_command` & `ios_config`',
        detail:
          'Task 1 chạy `show ip interface brief` và `show logging | include UPDOWN|SYS-5` (`cisco.ios.ios_command`); Task 2 in kết quả bằng `ansible.builtin.debug`; Task 3 chạy `cisco.ios.ios_config` với `backup: true` để lưu tự động `running-config` về thư mục `./backups/`.',
      },
      {
        id: 's4',
        title: 'Kiểm tra cú pháp, chạy thử `--check` rồi thực thi và commit Git',
        detail:
          'Chạy `--syntax-check`, chạy `--check --diff`, rồi chạy thật. Xác minh tệp sao lưu xuất hiện trong `./backups/`, sau đó chạy `git status` và `git commit` để ghi nhận phiên bản cấu hình!',
      },
    ],
    starterSnippetLabel: 'Trọn bộ `inventory.yml` & Playbook `audit_and_backup.yml`',
    starterSnippet: `# === 1. Tệp inventory.yml ===
all:
  vars:
    ansible_connection: ansible.netcommon.network_cli
    ansible_network_os: cisco.ios.ios
    ansible_user: developer
    ansible_password: "{{ lookup('env', 'IOS_PASSWORD') }}"
  children:
    iosxe_lab:
      hosts:
        devnet-csr:
          ansible_host: sandbox-iosxe-latest-1.cisco.com

# === 2. Tệp audit_and_backup.yml ===
---
- name: Kiem tra trang thai va sao luu cau hinh Cisco IOS XE
  hosts: iosxe_lab
  gather_facts: false

  tasks:
    - name: 1. Thu thap show ip interface brief va log su kien chinh
      cisco.ios.ios_command:
        commands:
          - show ip interface brief
          - show logging | include UPDOWN|SYS-5
      register: net_audit

    - name: 2. Hien thi danh sach cong mang
      ansible.builtin.debug:
        var: net_audit.stdout_lines[0]

    - name: 3. Sao luu running-config va dam bao bat timestamps log
      cisco.ios.ios_config:
        lines:
          - service timestamps log datetime msec
        backup: true
        backup_options:
          dir_path: ./backups`,
    verificationCommands: `# Trên Control Node (Ubuntu / WSL2):
export IOS_PASSWORD='<mat-khau-lab>'
ansible-playbook -i inventory.yml audit_and_backup.yml --syntax-check
ansible-playbook -i inventory.yml audit_and_backup.yml --check --diff
ansible-playbook -i inventory.yml audit_and_backup.yml
ls -la ./backups/`,
    acceptanceCriteria: [
      'Chạy lại Playbook lần thứ 2 cho kết quả `changed=0` (xác minh hoàn hảo tính Idempotency — tính lũy đẳng: chạy nhiều lần không ghi đè dư thừa!).',
      'Thư mục `./backups/` chứa tệp sao lưu đầy đủ cấu hình thiết bị với dấu thời gian rõ ràng.',
      'Kho Git không chứa bất kỳ mật khẩu chữ rõ nào (xác nhận bằng `git diff`).',
    ],
    relatedLessonSlug: '5-5-tu-dong-hoa-mang-voi-ansible',
  },
  {
    id: 'real-lab-6',
    code: 'LAB-06',
    title: 'Đấu cáp Console PuTTY/Tera Term, Chẩn đoán Speed/Duplex & Optical DOM',
    domainId: 'stage-0',
    objectiveCodes: ['0.5', '0.6', '1.1'],
    difficulty: 'Cơ bản',
    estimatedMinutes: 40,
    tools: ['Cisco Packet Tracer', 'PuTTY / Tera Term'],
    scenario:
      'Switch Access mới khui hộp tại chi nhánh cần đấu cáp Console màu xanh (9600 8-N-1) để thiết lập cơ bản (hostname, banner, enable secret, VTY SSH), sau đó xử lý sự cố đường uplink giữa SW1 và R1 đang bị tăng vọt bộ đếm CRC / Late Collisions do lệch cấu hình Speed/Duplex.',
    topologySummary: [
      'Admin-Laptop (cổng RS-232) nối cáp Console (Rollover) sang cổng Console của SW1 (Catalyst 2960)',
      'SW1 (Gi0/1) nối R1 (Gi0/0) — cố tình đặt 1 đầu `duplex full` + `speed 100` và đầu kia `auto` để tái hiện lỗi Duplex Mismatch',
      'Mô phỏng đọc thông số công suất quang SFP DOM (`show interfaces transceiver detail`)',
    ],
    steps: [
      {
        id: 's1',
        title: 'Kết nối phiên Terminal Console (9600 bps, 8-N-1, Flow Control None)',
        detail:
          'Mở Terminal trên Laptop trong Packet Tracer (hoặc PuTTY chọn Serial COMx ngoài thực tế), xác nhận vào được dấu nhắc `Switch>` → `enable` → `configure terminal`.',
      },
      {
        id: 's2',
        title: 'Đặt cấu hình nền tảng chuẩn doanh nghiệp trên Switch',
        detail:
          'Cấu hình `hostname SW1-BRANCH`, `no ip domain-lookup`, `enable secret`, `banner motd` và bật `logging synchronous` trên `line console 0` để log không cắt ngang dòng lệnh đang gõ.',
      },
      {
        id: 's3',
        title: 'Tái hiện và chẩn đoán lỗi Duplex Mismatch bằng bộ đếm interface',
        detail:
          'Chạy `show interfaces gi0/1` và `show interfaces status`. Nhận diện 2 dấu hiệu kinh điển: đầu `Full-duplex` tăng `CRC / Input errors`, đầu `Half-duplex` tăng `Late Collisions`.',
      },
      {
        id: 's4',
        title: 'Đưa cả 2 đầu về auto-negotiation & lưu cấu hình vào NVRAM',
        detail:
          'Chạy `speed auto` và `duplex auto` trên cả hai đầu, xóa bộ đếm (`clear counters`), kiểm tra `a-full` / `a-1000`, và lưu bằng `copy running-config startup-config`.',
      },
    ],
    starterSnippetLabel: 'Cấu hình Console cơ bản & chuẩn hóa Speed/Duplex trên Cisco IOS',
    starterSnippet: `Switch> enable
Switch# configure terminal
Switch(config)# hostname SW1-BRANCH
SW1-BRANCH(config)# no ip domain-lookup
SW1-BRANCH(config)# enable secret LabPass#2027
SW1-BRANCH(config)# banner motd # Authorized Access Only #
SW1-BRANCH(config)# line console 0
SW1-BRANCH(config-line)# logging synchronous
SW1-BRANCH(config-line)# exec-timeout 5 0
SW1-BRANCH(config-line)# exit

! Khắc phục lỗi lệch Duplex/Speed trên cổng uplink
SW1-BRANCH(config)# interface GigabitEthernet0/1
SW1-BRANCH(config-if)# speed auto
SW1-BRANCH(config-if)# duplex auto
SW1-BRANCH(config-if)# no shutdown
SW1-BRANCH(config-if)# end
SW1-BRANCH# copy running-config startup-config`,
    verificationCommands: `SW1-BRANCH# show interfaces status
SW1-BRANCH# show interfaces GigabitEthernet0/1
SW1-BRANCH# show interfaces GigabitEthernet0/1 transceiver detail`,
    acceptanceCriteria: [
      '`show interfaces status` hiển thị trạng thái `connected`, `a-full`, `a-1000` (hoặc `a-100`) khớp hai đầu.',
      'Bộ đếm `CRC`, `input errors` và `late collisions` đứng yên ở 0 sau khi `clear counters`.',
      'Phiên Console không bị gián đoạn dòng gõ khi rút/cắm cổng nhờ `logging synchronous`.',
    ],
    relatedLessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
  },
  {
    id: 'real-lab-7',
    code: 'LAB-07',
    title: 'Quy hoạch IPv4 VLSM & Triển khai IPv6 Dual-Stack (SLAAC / EUI-64)',
    domainId: 'domain-1',
    objectiveCodes: ['1.3', '1.4'],
    difficulty: 'Trung cấp',
    estimatedMinutes: 55,
    tools: ['Cisco Packet Tracer', 'Công cụ Luyện Subnetting'],
    scenario:
      'Chi nhánh mới được cấp đúng 1 khối IPv4 `192.168.100.0/24` và khối IPv6 `2001:db8:cafe::/48` cho 3 phòng ban: Kinh doanh (100 host), Kỹ thuật (50 host), Quản trị (25 host) và 1 tuyến WAN Point-to-Point (2 host). Bạn phải chia VLSM không chồng lấn và bật định tuyến song song IPv6 Dual-Stack.',
    topologySummary: [
      'R1 (ISR 2911) có 3 phân nhánh LAN: Gi0/0 (Kinh doanh `/25`), Gi0/1 (Kỹ thuật `/26`), Gi0/2 (Quản trị `/27`)',
      'R1 (Se0/0/0 hoặc Gi0/0/0) nối R2-WAN bằng subnet `/30` (`192.168.100.224/30`)',
      'Mỗi phân nhánh bật IPv6 Unicast Routing + GUA `/64` (`2001:db8:cafe:1::/64`, `:2::/64`, `:3::/64`) để PC tự nhận IPv6 bằng SLAAC',
    ],
    steps: [
      {
        id: 's1',
        title: 'Tính bảng chia VLSM từ lớn xuống nhỏ (không chồng lấn)',
        detail:
          'Chia `192.168.100.0/25` (126 host), `192.168.100.128/26` (62 host), `192.168.100.192/27` (30 host), `192.168.100.224/30` (2 host). Kiểm tra kỹ địa chỉ Broadcast của subnet trước không đè vào Network ID subnet sau.',
      },
      {
        id: 's2',
        title: 'Bật IPv6 Routing và gán địa chỉ Dual-Stack trên R1',
        detail:
          'Chạy `ipv6 unicast-routing` trên R1, gán IPv4 + Mask tương ứng và IPv6 GUA + Link-Local tường minh (`fe80::1`) cho từng cổng LAN.',
      },
      {
        id: 's3',
        title: 'Kiểm chứng Modified EUI-64 & SLAAC tự động trên PC',
        detail:
          'Đặt 1 cổng thử nghiệm dùng `ipv6 address 2001:db8:cafe:3::/64 eui-64`, đối chiếu 64-bit Interface ID sinh ra (chèn `FFFE` vào giữa MAC và đảo bit thứ 7). Chuyển PC sang `Auto Config` để nhận IPv6 SLAAC.',
      },
      {
        id: 's4',
        title: 'Kiểm tra thông mạng cả IPv4 lẫn IPv6 giữa các phòng ban',
        detail:
          'Ping xuyên R1 bằng cả địa chỉ IPv4 VLSM lẫn IPv6 GUA giữa PC Kinh doanh và PC Kỹ thuật.',
      },
    ],
    starterSnippetLabel: 'Cấu hình Dual-Stack IPv4 VLSM + IPv6 trên R1',
    starterSnippet: `R1(config)# ipv6 unicast-routing

R1(config)# interface GigabitEthernet0/0
R1(config-if)# description LAN_KINH_DOANH_100_HOSTS
R1(config-if)# ip address 192.168.100.1 255.255.255.128
R1(config-if)# ipv6 address 2001:db8:cafe:1::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown

R1(config)# interface GigabitEthernet0/1
R1(config-if)# description LAN_KY_THUAT_50_HOSTS
R1(config-if)# ip address 192.168.100.129 255.255.255.192
R1(config-if)# ipv6 address 2001:db8:cafe:2::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown

R1(config)# interface GigabitEthernet0/2
R1(config-if)# description LAN_QUAN_TRI_25_HOSTS
R1(config-if)# ip address 192.168.100.193 255.255.255.224
R1(config-if)# ipv6 address 2001:db8:cafe:3::/64 eui-64
R1(config-if)# no shutdown`,
    verificationCommands: `R1# show ip interface brief
R1# show ipv6 interface brief
R1# show ipv6 interface GigabitEthernet0/2
R1# show ip route connected`,
    acceptanceCriteria: [
      'Không có cảnh báo `% overlaps with` khi gán 4 subnet VLSM trên R1.',
      'PC tự động nhận được IPv6 Global Unicast (`2001:db8:cafe:1::...`) và Default Gateway `fe80::1` nhờ SLAAC.',
      'Ping IPv4 lẫn IPv6 giữa 2 phòng ban đều đạt 100% (5/5).',
    ],
    relatedLessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
  },
  {
    id: 'real-lab-8',
    code: 'LAB-08',
    title: 'DHCPv4 Server tập trung qua Relay (`ip helper-address`) & Thiết kế Wi-Fi WPA3',
    domainId: 'domain-1',
    objectiveCodes: ['1.5', '1.7'],
    difficulty: 'Trung cấp',
    estimatedMinutes: 50,
    tools: ['Cisco Packet Tracer', 'Wireshark'],
    scenario:
      'Văn phòng đặt DHCP Server tập trung tại VLAN 99 (`10.10.99.10/24`). Toàn bộ máy trạm VLAN 10 và khách kết nối Wi-Fi (kênh không chồng lấn 1–6–11, bảo mật WPA2/WPA3-PSK) phải tự nhận IP qua Router DHCP Relay Agent.',
    topologySummary: [
      'PC-VLAN10 & Laptop-WiFi (qua 3 Access Point đặt kênh 1, 6, 11) nối về SW1',
      'R1 làm Default Gateway cho VLAN 10 (`10.10.10.1/24`), VLAN 30 Wi-Fi (`10.10.30.1/24`) và VLAN 99 Server (`10.10.99.1/24`)',
      'DHCP-Server (`10.10.99.10`) tạo 2 Pool cấp phát cho VLAN 10 và VLAN 30, loại trừ dải IP tĩnh `.1–.20`',
    ],
    steps: [
      {
        id: 's1',
        title: 'Loại trừ IP tĩnh và tạo 2 DHCP Pool trên máy chủ / Router DHCP',
        detail:
          'Loại trừ `.1–.20` cho Router/Switch/AP/Printer. Tạo Pool cho `10.10.10.0/24` và `10.10.30.0/24` kèm Default Gateway & DNS Server.',
      },
      {
        id: 's2',
        title: 'Cấu hình `ip helper-address 10.10.99.10` trên cổng đầu vào R1',
        detail:
          'Đặt `ip helper-address` trên subinterface/interface hướng về Client (KHÔNG đặt trên cổng hướng về DHCP Server!). Router sẽ điền trường `giaddr` và đổi gói Broadcast DHCP Discover thành Unicast UDP 67.',
      },
      {
        id: 's3',
        title: 'Quy hoạch 3 Access Point kênh 1, 6, 11 (2.4 GHz) và mật khẩu mạnh',
        detail:
          'Đặt 3 AP liền kề dùng kênh 1, 6, 11 (độ rộng kênh 20 MHz để tránh Co-Channel / Adjacent-Channel Interference), đặt chuẩn mã hóa WPA2-AES / WPA3-SAE.',
      },
      {
        id: 's4',
        title: 'Kiểm chứng cấp phát động và sửa lỗi APIPA `169.254.x.x`',
        detail:
          'Chuyển PC & Laptop sang DHCP. Nếu nhận `169.254.x.x`, dùng `show ip interface` và kiểm tra xem DHCP Server đã có Default Gateway `10.10.99.1` chưa.',
      },
    ],
    starterSnippetLabel: 'Cấu hình DHCP Relay trên R1 & Cisco IOS DHCP Server',
    starterSnippet: `! === Trên R1 (DHCP Relay Agent) ===
R1(config)# interface GigabitEthernet0/0.10
R1(config-subif)# encapsulation dot1Q 10
R1(config-subif)# ip address 10.10.10.1 255.255.255.0
R1(config-subif)# ip helper-address 10.10.99.10

R1(config)# interface GigabitEthernet0/0.30
R1(config-subif)# encapsulation dot1Q 30
R1(config-subif)# ip address 10.10.30.1 255.255.255.0
R1(config-subif)# ip helper-address 10.10.99.10

! === Nếu dùng Router làm DHCP Server (tùy chọn thay Server GUI) ===
DHCP-SRV(config)# ip dhcp excluded-address 10.10.10.1 10.10.10.20
DHCP-SRV(config)# ip dhcp pool POOL_VLAN10
DHCP-SRV(dhcp-config)# network 10.10.10.0 255.255.255.0
DHCP-SRV(dhcp-config)# default-router 10.10.10.1
DHCP-SRV(dhcp-config)# dns-server 8.8.8.8`,
    verificationCommands: `R1# show ip interface GigabitEthernet0/0.10 | include Helper
DHCP-SRV# show ip dhcp binding
DHCP-SRV# show ip dhcp pool`,
    acceptanceCriteria: [
      'PC-VLAN10 nhận được IP `10.10.10.21+` (không rơi vào `169.254.x.x`) và Laptop-WiFi nhận IP `10.10.30.21+`.',
      '`show ip interface` hiển thị đúng `Helper address is 10.10.99.10`.',
      '3 Access Point không dùng kênh chồng lấn (2, 3, 4, 5...) mà chỉ dùng 1, 6, 11.',
    ],
    relatedLessonSlug: '1-7-troubleshoot-dhcpv4-ios',
  },
  {
    id: 'real-lab-9',
    code: 'LAB-09',
    title: 'Xác thực sơ đồ mạng thực tế bằng CDP/LLDP & Chẩn đoán sự cố L2/L3 tổng hợp',
    domainId: 'domain-2',
    objectiveCodes: ['2.2', '2.3', '2.4'],
    difficulty: 'Trung cấp',
    estimatedMinutes: 50,
    tools: ['Cisco Packet Tracer', 'Wireshark'],
    scenario:
      'Bạn tiếp quản một tủ rack mạng KHÔNG CÓ SƠ ĐỒ đấu nối (thiếu tài liệu), gồm Switch Cisco + thiết bị đa hãng (dùng LLDP) và một máy nhân viên không truy cập được hệ thống. Bạn phải vẽ lại sơ đồ chỉ từ CLI (`show cdp/lldp`) và tìm lỗi kết hợp từ bảng MAC, bảng ARP tới bảng định tuyến.',
    topologySummary: [
      'SW1, SW2, R1 nối nhau nhưng cố tình ẩn nhãn cổng trên sơ đồ',
      'Bật LLDP toàn cục (`lldp run`) để phát hiện thiết bị không phải Cisco, tắt CDP trên cổng hướng ra ngoài (`no cdp enable`) để bảo mật',
      '1 lỗi L2/L3 cài sẵn (ví dụ VLAN chưa tạo trong `vlan database` hoặc cổng Access sai VLAN / thiếu Allowed VLAN trên Trunk)',
    ],
    steps: [
      {
        id: 's1',
        title: 'Bật LLDP toàn cục và dựng lại sơ đồ từ `show cdp/lldp neighbors detail`',
        detail:
          'Từ SW1, chạy `show cdp neighbors detail` và `show lldp neighbors detail`. Ghi lại cặp `(Local Intf ↔ Remote Device + Port ID + Management IP)` để vẽ lại topology chính xác 100%.',
      },
      {
        id: 's2',
        title: 'Tắt CDP trên cổng biên hướng ra ngoài (Best Practice bảo mật)',
        detail:
          'Trên cổng hướng WAN/Internet hoặc cổng khách, chạy `no cdp enable` và `no lldp transmit` để không rò rỉ phiên bản IOS và IP quản trị.',
      },
      {
        id: 's3',
        title: 'Lần dấu gói tin bị mất bằng chuỗi lệnh chuẩn L1 → L2 → L3',
        detail:
          'Kiểm tra lần lượt: `show interfaces status` (L1) → `show mac address-table dynamic` & `show interfaces trunk` (L2) → `show ip arp` & `show ip route` (L3).',
      },
      {
        id: 's4',
        title: 'Khắc phục lỗi Allowed VLAN / Access VLAN và xác nhận ping thông',
        detail:
          'Thêm VLAN bị thiếu vào `switchport trunk allowed vlan add <id>` và kiểm tra lại `show mac address-table vlan <id>` thấy MAC của cả 2 đầu.',
      },
    ],
    starterSnippetLabel: 'Bật LLDP, bảo mật CDP biên & bộ lệnh điều tra L2/L3',
    starterSnippet: `SW1(config)# lldp run
SW1(config)# interface GigabitEthernet0/2
SW1(config-if)# description PORT_HUONG_NGOAI_KHONG_QUANG_BA
SW1(config-if)# no cdp enable
SW1(config-if)# no lldp transmit
SW1(config-if)# exit

! Sửa lỗi thiếu VLAN 20 trên đường Trunk nối lên Router/Switch lõi
SW1(config)# interface GigabitEthernet0/1
SW1(config-if)# switchport trunk allowed vlan add 20
SW1(config-if)# end`,
    verificationCommands: `SW1# show cdp neighbors detail
SW1# show lldp neighbors detail
SW1# show mac address-table dynamic
SW1# show interfaces trunk
R1# show ip arp`,
    acceptanceCriteria: [
      'Lập bảng ánh xạ đầy đủ mọi cổng kết nối giữa SW1, SW2 và R1 chỉ bằng output CDP/LLDP.',
      'Cổng hướng ra ngoài không còn gửi gói tin quảng bá CDP/LLDP.',
      'Bảng MAC học đúng địa chỉ MAC của PC trên đúng VLAN và ping qua Router thành công.',
    ],
    relatedLessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
  },
  {
    id: 'real-lab-10',
    code: 'LAB-10',
    title: 'Định tuyến tĩnh IPv4 & IPv6 nâng cao: Longest Prefix, Host `/32`, Floating Static & Link-Local',
    domainId: 'domain-3',
    objectiveCodes: ['3.1', '3.2'],
    difficulty: 'Trung cấp',
    estimatedMinutes: 55,
    tools: ['Cisco Packet Tracer'],
    scenario:
      'Chi nhánh kết nối về Trụ sở bằng 2 đường truyền độc lập: Đường cáp quang chính (`10.12.1.0/30`) và Đường dự phòng 4G/Backup (`10.12.2.0/30`). Bạn phải cấu hình Static Route chính (AD mặc định = 1), Floating Static dự phòng (AD = 5), Host Route `/32` riêng cho máy chủ giám sát và IPv6 Static Route trỏ qua Link-Local next-hop.',
    topologySummary: [
      'R1 (LAN `192.168.1.0/24` + `2001:db8:1::/64`) nối R2 (LAN `192.168.2.0/24` + `2001:db8:2::/64`) bằng 2 dây WAN song song',
      'Tuyến chính: R1 Gi0/0 (`10.12.1.1`) ↔ R2 Gi0/0 (`10.12.1.2` / `fe80::2`)',
      'Tuyến dự phòng: R1 Gi0/1 (`10.12.2.1`) ↔ R2 Gi0/1 (`10.12.2.2`)',
    ],
    steps: [
      {
        id: 's1',
        title: 'Cấu hình Static Route chính & Floating Static dự phòng (AD 5) cả 2 chiều',
        detail:
          'Trên R1 và R2, cài tuyến chính (AD mặc định 1) qua `10.12.1.x` và tuyến dự phòng (AD 5) qua `10.12.2.x`. Kiểm tra `show ip route` chỉ cài tuyến AD 1 vào bảng RIB.',
      },
      {
        id: 's2',
        title: 'Thêm Host Route `/32` để kiểm chứng quy tắc Longest Prefix Match',
        detail:
          'Cấu hình một Host Route `192.168.2.99/32` đi riêng qua đường Backup (`10.12.2.2`). Chạy `traceroute 192.168.2.99` và `traceroute 192.168.2.10` để thấy `/32` luôn thắng `/24` bất kể AD/Metric!',
      },
      {
        id: 's3',
        title: 'Cấu hình IPv6 Static Route dùng Link-Local Next-Hop (bắt buộc kèm cổng ra)',
        detail:
          'Chạy `ipv6 route 2001:db8:2::/64 GigabitEthernet0/0 fe80::2` trên R1 — ghi nhớ: với IPv6 Link-Local (`fe80::`), BẮT BUỘC phải ghi kèm tên exit-interface vì `fe80::` chỉ có ý nghĩa cục bộ trên từng link!',
      },
      {
        id: 's4',
        title: 'Mô phỏng đứt cáp quang chính (`shutdown` Gi0/0) và kiểm chứng tự chuyển đường Backup',
        detail:
          'Tắt `Gi0/0` trên R1 → chạy ngay `show ip route`: tuyến Floating Static AD 5 lập tức xuất hiện trong bảng định tuyến và ping vẫn thông qua `10.12.2.2`!',
      },
    ],
    starterSnippetLabel: 'Cấu hình Static, Host /32, Floating Static & IPv6 Link-Local trên R1',
    starterSnippet: `! Tuyến chính (AD = 1) và tuyến dự phòng Floating Static (AD = 5)
R1(config)# ip route 192.168.2.0 255.255.255.0 10.12.1.2
R1(config)# ip route 192.168.2.0 255.255.255.0 10.12.2.2 5

! Host Route /32 (Longest Prefix Match thắng /24)
R1(config)# ip route 192.168.2.99 255.255.255.255 10.12.2.2

! IPv6 Static Route qua Link-Local next-hop (bắt buộc kèm exit-interface)
R1(config)# ipv6 unicast-routing
R1(config)# ipv6 route 2001:db8:2::/64 GigabitEthernet0/0 fe80::2
R1(config)# ipv6 route 2001:db8:2::/64 GigabitEthernet0/1 fe80::2 5`,
    verificationCommands: `R1# show ip route static
R1# show ipv6 route static
R1# traceroute 192.168.2.10
R1# traceroute 192.168.2.99`,
    acceptanceCriteria: [
      'Khi tuyến chính UP, `show ip route` chỉ hiển thị `[1/0]` (tuyến AD 5 ẩn chờ). Khi `shutdown` tuyến chính, tuyến `[5/0]` tự nhảy vào bảng định tuyến trong tích tắc.',
      'Gói tin tới `192.168.2.99` đi theo đường Backup dù đường chính đang UP (chứng minh Longest Prefix Match `/32` > `/24`).',
      'Ping IPv6 từ `2001:db8:1::10` tới `2001:db8:2::10` thành công 100%.',
    ],
    relatedLessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
  },
  {
    id: 'real-lab-11',
    code: 'LAB-11',
    title: 'Single-Area OSPFv2 & OSPFv3 song song: DR/BDR, Point-to-Point & Passive-Interface',
    domainId: 'domain-3',
    objectiveCodes: ['3.3'],
    difficulty: 'Trung cấp',
    estimatedMinutes: 65,
    tools: ['Cisco Packet Tracer', 'Wireshark'],
    scenario:
      'Triển khai định tuyến động OSPF Area 0 cho cả IPv4 (OSPFv2) và IPv6 (OSPFv3) trên mạng 3 Router hình tam giác. Tối ưu thời gian hội tụ bằng `network point-to-point`, chặn Hello thừa về phía LAN bằng `passive-interface`, và ép R1 làm DR trên phân đoạn Broadcast.',
    topologySummary: [
      'R1 (RID 1.1.1.1), R2 (RID 2.2.2.2), R3 (RID 3.3.3.3) chạy đồng thời OSPFv2 (process 1) và OSPFv3 (process 1) trong Area 0',
      'Phân đoạn Ethernet chung nối R1–R2–R3 qua Switch để quan sát bầu chọn DR / BDR / DROTHER',
      'Tuyến trực tiếp R1–R3 cấu hình `ip ospf network point-to-point` (bỏ qua bầu chọn DR/BDR)',
    ],
    steps: [
      {
        id: 's1',
        title: 'Bật OSPFv2 trực tiếp trên từng interface (`ip ospf 1 area 0`) & đặt Router-ID',
        detail:
          'Đặt `router-id` tường minh trên cả 3 Router, bật `passive-interface default` rồi mở riêng từng cổng WAN (`no passive-interface`) để không phát gói Hello ra mạng LAN người dùng.',
      },
      {
        id: 's2',
        title: 'Bật OSPFv3 IPv6 với `ipv6 ospf 1 area 0` trên từng cổng',
        detail:
          'Bật `ipv6 unicast-routing`, vào `ipv6 router ospf 1` đặt `router-id` (vẫn là định dạng 32-bit kiểu IPv4 như `1.1.1.1`!), rồi kích hoạt `ipv6 ospf 1 area 0` trên từng cổng tham gia.',
      },
      {
        id: 's3',
        title: 'Điều khiển bầu chọn DR bằng `ip ospf priority` & chuẩn hóa Reference Bandwidth',
        detail:
          'Đặt `auto-cost reference-bandwidth 10000` đồng nhất trên cả 3 Router (để phân biệt 1 Gbps và 10 Gbps). Đặt `ip ospf priority 200` trên R1 để R1 thắng làm DR.',
      },
      {
        id: 's4',
        title: 'Phát hiện và sửa lỗi kẹt trạng thái `INIT` / `EXSTART` / sai Area',
        detail:
          'Kiểm tra `show ip ospf neighbor` và `show ipv6 ospf neighbor` đạt trạng thái `FULL`, kiểm tra bảng định tuyến học đủ đường `O` (IPv4) và `OI`/`O` (IPv6).',
      },
    ],
    starterSnippetLabel: 'Cấu hình đồng bộ OSPFv2 + OSPFv3 Area 0 trên R1',
    starterSnippet: `R1(config)# ipv6 unicast-routing

R1(config)# router ospf 1
R1(config-router)# router-id 1.1.1.1
R1(config-router)# auto-cost reference-bandwidth 10000
R1(config-router)# passive-interface default
R1(config-router)# no passive-interface GigabitEthernet0/0
R1(config-router)# no passive-interface GigabitEthernet0/1

R1(config)# ipv6 router ospf 1
R1(config-rtr)# router-id 1.1.1.1
R1(config-rtr)# auto-cost reference-bandwidth 10000
R1(config-rtr)# passive-interface default
R1(config-rtr)# no passive-interface GigabitEthernet0/0
R1(config-rtr)# no passive-interface GigabitEthernet0/1

R1(config)# interface GigabitEthernet0/0
R1(config-if)# ip ospf 1 area 0
R1(config-if)# ip ospf priority 200
R1(config-if)# ipv6 ospf 1 area 0

R1(config)# interface GigabitEthernet0/1
R1(config-if)# ip ospf 1 area 0
R1(config-if)# ip ospf network point-to-point
R1(config-if)# ipv6 ospf 1 area 0
R1(config-if)# ipv6 ospf network point-to-point`,
    verificationCommands: `R1# show ip ospf neighbor
R1# show ipv6 ospf neighbor
R1# show ip route ospf
R1# show ipv6 route ospf`,
    acceptanceCriteria: [
      '`show ip ospf neighbor` và `show ipv6 ospf neighbor` đều đạt trạng thái `FULL` (không kẹt ở `2WAY` trên tuyến P2P hay `EXSTART`).',
      'Cổng LAN có nhãn `No Hellos (Passive interface)` khi chạy `show ip ospf interface`.',
      'Cắt 1 tuyến WAN bất kỳ, OSPF tự hội tụ đổi đường vòng và ping IPv4/IPv6 vẫn thông.',
    ],
    relatedLessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
  },
  {
    id: 'real-lab-12',
    code: 'LAB-12',
    title: 'Quản trị bảo mật: SSHv2 + AAA (TACACS+/RADIUS) Local Fallback + Sao lưu SCP/SFTP & Verify Hash',
    domainId: 'domain-4',
    objectiveCodes: ['4.1', '4.2'],
    difficulty: 'Trung cấp',
    estimatedMinutes: 55,
    tools: ['Cisco Packet Tracer', 'PuTTY / Tera Term'],
    scenario:
      'Kiểm toán an ninh yêu cầu tắt hoàn toàn Telnet, chỉ cho phép SSHv2 (khóa RSA 2048-bit), chuyển xác thực đăng nhập sang máy chủ AAA (TACACS+/RADIUS) nhưng BẮT BUỘC phải có `local` fallback để không bị khóa ngoài khi máy chủ AAA sập, đồng thời sao lưu cấu hình qua giao thức mã hóa SCP/SFTP và đối chiếu mã băm SHA-512/MD5 ảnh IOS.',
    topologySummary: [
      'R1 (`10.10.99.1/24`) kết nối tới AAA-Server (`10.10.99.50` chạy TACACS+ TCP 49 / RADIUS UDP 1812) và SFTP/SCP Backup Server (`10.10.99.60`)',
      'Admin-PC (`10.10.99.10`) đăng nhập R1 qua SSHv2 và thử nghiệm kịch bản tắt AAA-Server để xác minh fallback tài khoản local',
    ],
    steps: [
      {
        id: 's1',
        title: 'Tạo tài khoản dự phòng local mã hóa mạnh (`algorithm-type scrypt`) & bật SSHv2',
        detail:
          'Đặt `ip domain-name lab.local`, tạo khóa `crypto key generate rsa modulus 2048`, ép `ip ssh version 2` và đặt `transport input ssh` trên `line vty 0 4`.',
      },
      {
        id: 's2',
        title: 'Cấu hình AAA (`aaa new-model`) trỏ về TACACS+ kèm `local` fallback',
        detail:
          'Khai báo `tacacs server ISE-LAB`, tạo danh sách `aaa authentication login default group tacacs+ local` — chú ý thứ tự: `group tacacs+` trước, `local` sau cùng để fallback khi server không phản hồi.',
      },
      {
        id: 's3',
        title: 'Bật SCP server / dùng SCP/SFTP sao lưu cấu hình & kiểm chứng tính toàn vẹn ảnh IOS',
        detail:
          'Bật `ip scp server enable` (cho phép lấy/đẩy file mã hóa trên cổng TCP 22), chạy lệnh `copy running-config scp://...` (hoặc trên IOS XE `copy running-config sftp://...`) và kiểm tra hàm băm ảnh IOS bằng `verify /md5` hoặc `verify /sha512`.',
      },
      {
        id: 's4',
        title: 'Kiểm thử kịch bản mất kết nối máy chủ AAA (Fail-Safe Test)',
        detail:
          'Rút cáp nối tới AAA-Server → mở phiên SSH mới từ Admin-PC → đăng nhập bằng tài khoản `local` vẫn vào được an toàn!',
      },
    ],
    starterSnippetLabel: 'Cấu hình SSHv2 + AAA TACACS+ Local Fallback + SCP trên Cisco IOS',
    starterSnippet: `R1(config)# ip domain-name lab.local
R1(config)# username netadmin privilege 15 algorithm-type scrypt secret StrongAdmin#2027
R1(config)# crypto key generate rsa modulus 2048
R1(config)# ip ssh version 2
R1(config)# ip scp server enable

! Cấu hình AAA với TACACS+ và fallback sang local database
R1(config)# aaa new-model
R1(config)# tacacs server ISE-LAB
R1(config-server-tacacs)# address ipv4 10.10.99.50
R1(config-server-tacacs)# key TacacsSecret#99
R1(config-server-tacacs)# exit
R1(config)# aaa authentication login default group tacacs+ local
R1(config)# aaa authorization exec default group tacacs+ local

R1(config)# line vty 0 4
R1(config-line)# transport input ssh
R1(config-line)# exec-timeout 5 0
R1(config-line)# end`,
    verificationCommands: `R1# show ip ssh
R1# show ssh
R1# test aaa group tacacs+ netadmin StrongAdmin#2027 legacy
R1# copy running-config scp://backup@10.10.99.60/R1-backup.cfg
R1# verify /md5 flash:c2900-universalk9-mz.SPA.151-4.M4.bin`,
    acceptanceCriteria: [
      'Kết nối Telnet (port 23) bị từ chối hoàn toàn; chỉ SSHv2 (port 22) đăng nhập thành công.',
      'Khi máy chủ AAA online, xác thực đi qua TACACS+; khi rút cáp máy chủ AAA, tài khoản `netadmin` local vẫn đăng nhập thành công.',
      'Tệp backup truyền qua SCP/SFTP mã hóa và mã băm ảnh IOS khớp chuẩn Cisco.',
    ],
    relatedLessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
  },
  {
    id: 'real-lab-13',
    code: 'LAB-13',
    title: 'Chẩn đoán DNS (A/AAAA/CNAME/MX/PTR) & Thiết lập hầm mã hóa IPsec Site-to-Site VPN',
    domainId: 'domain-4',
    objectiveCodes: ['4.4', '4.5'],
    difficulty: 'Nâng cao',
    estimatedMinutes: 65,
    tools: ['Cisco Packet Tracer', 'Host CLI (nslookup/dig)', 'Wireshark'],
    scenario:
      'Người dùng báo không gửi được email doanh nghiệp và không mở được cổng ứng dụng nội bộ ở chi nhánh. Bạn cần chẩn đoán đầy đủ 6 loại bản ghi DNS (A, AAAA, CNAME, MX, NS, PTR) bằng `nslookup`/`dig` và dựng đường hầm mã hóa IPsec Site-to-Site (IKE Phase 1 + IPsec Phase 2 ESP) bảo vệ lưu lượng giữa 2 chi nhánh qua Internet.',
    topologySummary: [
      'Trạm Admin dùng `nslookup` / `dig` kiểm tra DNS Server nội bộ (bản ghi A, AAAA, CNAME, MX, NS, PTR)',
      'HQ-R1 (`203.0.113.1`, LAN `192.168.10.0/24`) ↔ ISP ↔ Branch-R2 (`198.51.100.2`, LAN `192.168.20.0/24`)',
      'Đường hầm IPsec ESP (AES-256 + SHA-256) mã hóa riêng lưu lượng giữa `192.168.10.0/24` ↔ `192.168.20.0/24`',
    ],
    steps: [
      {
        id: 's1',
        title: 'Truy vấn và kiểm chứng đủ 6 loại bản ghi DNS bằng `nslookup` / `dig`',
        detail:
          'Kiểm tra `A` (IPv4), `AAAA` (IPv6), `CNAME` (bí danh), `MX` (máy chủ thư điện tử), `NS` (máy chủ tên miền ủy quyền) và `PTR` (tra ngược IP → tên miền). Nhận diện sự khác nhau giữa `NXDOMAIN` (tên không tồn tại) và `SERVFAIL`.',
      },
      {
        id: 's2',
        title: 'Cấu hình IKE Phase 1 (ISAKMP Policy + Pre-Shared Key) khớp nhau ở 2 đầu',
        detail:
          'Đảm bảo 5 tham số HAGLE (Hash, Authentication, DH Group, Lifetime, Encryption) trùng khớp giữa HQ-R1 và Branch-R2.',
      },
      {
        id: 's3',
        title: 'Cấu hình Interesting Traffic ACL + Transform Set (ESP) + Crypto Map (Phase 2)',
        detail:
          'Tạo ACL đối xứng (mirror) ở 2 đầu cho `192.168.10.0/24` ↔ `192.168.20.0/24`, tạo `crypto ipsec transform-set` dùng `esp-aes 256 esp-sha256-hmac`, gắn `crypto map` lên cổng WAN.',
      },
      {
        id: 's4',
        title: 'Kích hoạt luồng Interesting Traffic & kiểm tra bộ đếm gói mã hóa (`pkts encaps/decaps`)',
        detail:
          'Ping từ LAN HQ sang LAN Branch → chạy `show crypto isakmp sa` (trạng thái `QM_IDLE`) và `show crypto ipsec sa` thấy số gói `encaps` và `decaps` cùng tăng!',
      },
    ],
    starterSnippetLabel: 'Truy vấn DNS & cấu hình IPsec Site-to-Site trên HQ-R1',
    starterSnippet: `# === 1. Chẩn đoán 6 loại bản ghi DNS trên Windows / Linux ===
nslookup -type=A cisco.com
nslookup -type=AAAA cisco.com
nslookup -type=MX cisco.com
nslookup -type=NS cisco.com
nslookup -type=PTR 1.1.1.1

! === 2. Cấu hình IPsec Site-to-Site (IKEv1 Phase 1 + Phase 2) trên HQ-R1 ===
HQ-R1(config)# crypto isakmp policy 10
HQ-R1(config-isakmp)# encr aes 256
HQ-R1(config-isakmp)# hash sha256
HQ-R1(config-isakmp)# authentication pre-share
HQ-R1(config-isakmp)# group 14
HQ-R1(config-isakmp)# exit
HQ-R1(config)# crypto isakmp key VpnSharedSecret#2027 address 198.51.100.2

HQ-R1(config)# ip access-list extended VPN_TRAFFIC
HQ-R1(config-ext-nacl)# permit ip 192.168.10.0 0.0.0.255 192.168.20.0 0.0.0.255
HQ-R1(config-ext-nacl)# exit

HQ-R1(config)# crypto ipsec transform-set TS_AES256 esp-aes 256 esp-sha256-hmac
HQ-R1(cfg-crypto-trans)# mode tunnel
HQ-R1(cfg-crypto-trans)# exit

HQ-R1(config)# crypto map CMAP_VPN 10 ipsec-isakmp
HQ-R1(config-crypto-map)# set peer 198.51.100.2
HQ-R1(config-crypto-map)# set transform-set TS_AES256
HQ-R1(config-crypto-map)# match address VPN_TRAFFIC
HQ-R1(config-crypto-map)# exit

HQ-R1(config)# interface GigabitEthernet0/1
HQ-R1(config-if)# crypto map CMAP_VPN`,
    verificationCommands: `HQ-R1# show crypto isakmp sa
HQ-R1# show crypto ipsec sa | include encaps|decaps|local ident|remote ident`,
    acceptanceCriteria: [
      'Đọc giải thích chính xác kết quả trả về cho cả 6 loại bản ghi DNS (`A`, `AAAA`, `CNAME`, `MX`, `NS`, `PTR`).',
      '`show crypto isakmp sa` hiển thị trạng thái `QM_IDLE` (Active) và `show crypto ipsec sa` có bộ đếm `pkts encaps` và `pkts decaps` tăng đều theo số gói ping.',
      'Nếu dùng NAT song song trên cổng WAN, đã chèn dòng `deny` cho lưu lượng VPN ở đầu ACL NAT (NAT Exemption).',
    ],
    relatedLessonSlug: '4-5-ipsec-remote-access-va-site-to-site-vpn',
  },
  {
    id: 'real-lab-14',
    code: 'LAB-14',
    title: 'Đủ 5 lớp bảo mật Layer 2 Switch: DHCP Snooping, DAI, Storm Control, IPv6 RA Guard & Port Security',
    domainId: 'domain-4',
    objectiveCodes: ['4.7'],
    difficulty: 'Nâng cao',
    estimatedMinutes: 60,
    tools: ['Cisco Packet Tracer / CML'],
    scenario:
      'Kẻ tấn công cắm laptop lạ vào ổ mạng tường hành lang nhằm thực hiện 5 kiểu tấn công Layer 2: giả mạo DHCP Server, đầu độc ARP (MITM), đánh sập băng thông bằng Broadcast Storm, giả mạo IPv6 Router Advertisement (RA) và tràn bảng MAC. Hãy dựng tường phòng thủ đủ cả 5 tính năng trên Switch Access!',
    topologySummary: [
      'SW-ACCESS nối lên R1/DHCP-Server qua cổng uplink `Gi0/1` (duy nhất cổng này được đánh dấu `trust`!)',
      'Các cổng người dùng `Fa0/1–12` (VLAN 10) là `untrusted`: áp dụng đủ 5 lớp bảo vệ L2',
      'Cổng chưa sử dụng `Fa0/13–24` đưa vào VLAN đen (Parking VLAN 999) và `shutdown`',
    ],
    steps: [
      {
        id: 's1',
        title: 'Bật DHCP Snooping (VLAN 10) & chỉ `trust` cổng uplink Gi0/1',
        detail:
          'Bật `ip dhcp snooping`, `ip dhcp snooping vlan 10`, tắt chèn Option 82 nếu không dùng (`no ip dhcp snooping information option`), và chỉ chạy `ip dhcp snooping trust` trên `Gi0/1`.',
      },
      {
        id: 's2',
        title: 'Bật Dynamic ARP Inspection (DAI) bám theo bảng DHCP Snooping Binding',
        detail:
          'Chạy `ip arp inspection vlan 10` và đặt `ip arp inspection trust` trên `Gi0/1`. Mọi gói ARP giả mạo không khớp cặp (IP, MAC, Port, VLAN) sẽ bị drop ngay tại Switch!',
      },
      {
        id: 's3',
        title: 'Bật Port Security (`sticky`, tối đa 2 MAC) & Storm Control trên cổng Access',
        detail:
          'Đặt `switchport port-security maximum 2`, `mac-address sticky`, `violation restrict` (hoặc `shutdown` kèm `errdisable recovery`), và giới hạn `storm-control broadcast level 20.00`.',
      },
      {
        id: 's4',
        title: 'Bật IPv6 First-Hop Security (RA Guard) chặn giả mạo Router IPv6',
        detail:
          'Áp dụng `ipv6 nd raguard` (hoặc `ipv6 nd raguard attach-policy HOST_POLICY` trên IOS XE) lên các cổng máy trạm để chỉ Router thật trên cổng uplink mới được phát gói Router Advertisement.',
      },
    ],
    starterSnippetLabel: 'Cấu hình đủ 5 lớp phòng thủ Layer 2 trên Switch Access',
    starterSnippet: `! 1. DHCP Snooping & 2. Dynamic ARP Inspection (DAI)
SW-ACC(config)# ip dhcp snooping
SW-ACC(config)# ip dhcp snooping vlan 10
SW-ACC(config)# no ip dhcp snooping information option
SW-ACC(config)# ip arp inspection vlan 10

! Đánh dấu cổng Uplink (hướng Router/DHCP thật) là TRUSTED
SW-ACC(config)# interface GigabitEthernet0/1
SW-ACC(config-if)# ip dhcp snooping trust
SW-ACC(config-if)# ip arp inspection trust
SW-ACC(config-if)# exit

! 3. Port Security + 4. Storm Control + 5. IPv6 RA Guard trên cổng Access
SW-ACC(config)# interface range FastEthernet0/1 - 12
SW-ACC(config-if-range)# switchport mode access
SW-ACC(config-if-range)# switchport access vlan 10
SW-ACC(config-if-range)# switchport port-security
SW-ACC(config-if-range)# switchport port-security maximum 2
SW-ACC(config-if-range)# switchport port-security mac-address sticky
SW-ACC(config-if-range)# switchport port-security violation restrict
SW-ACC(config-if-range)# storm-control broadcast level 20.00
SW-ACC(config-if-range)# ipv6 nd raguard
SW-ACC(config-if-range)# exit

! Khóa toàn bộ cổng chưa dùng vào VLAN đen 999
SW-ACC(config)# interface range FastEthernet0/13 - 24
SW-ACC(config-if-range)# switchport mode access
SW-ACC(config-if-range)# switchport access vlan 999
SW-ACC(config-if-range)# shutdown`,
    verificationCommands: `SW-ACC# show ip dhcp snooping
SW-ACC# show ip dhcp snooping binding
SW-ACC# show ip arp inspection interfaces
SW-ACC# show port-security interface FastEthernet0/1
SW-ACC# show storm-control broadcast`,
    acceptanceCriteria: [
      'Cắm thử DHCP Server giả vào `Fa0/5` → gói DHCP Offer bị Switch chặn đứng (bộ đếm drop tăng).',
      'Cắm máy thứ 3 (MAC thứ 3) vào cổng `Fa0/1` → `show port-security interface fa0/1` ghi nhận tăng `Security Violation Count` và chặn lưu lượng lạ.',
      'Toàn bộ cổng không dùng nằm ở trạng thái `administratively down` thuộc VLAN 999.',
    ],
    relatedLessonSlug: '4-7-bao-mat-layer-2-switch',
  },
  {
    id: 'real-lab-15',
    code: 'LAB-15',
    title: 'Giám sát tập trung SNMPv3 (`authPriv`), Syslog Server (NTP + Severity) & Kiểm duyệt Prompt Agentic AI',
    domainId: 'domain-5',
    objectiveCodes: ['5.1', '5.2', '5.3', '5.4', '5.6'],
    difficulty: 'Trung cấp',
    estimatedMinutes: 50,
    tools: ['Cisco Packet Tracer', 'Wireshark', 'CML / IOS XE'],
    scenario:
      'Phòng vận hành NOC cần gom toàn bộ log sự cố & cảnh báo hiệu năng từ Router/Switch về máy chủ giám sát (`10.10.99.80`) với thời gian đồng bộ NTP chính xác đến mili-giây, mã hóa SNMPv3 `authPriv` (bỏ SNMPv2c chữ rõ), đồng thời viết Prompt chuẩn hóa + nguyên tắc Human-in-the-Loop để AI hỗ trợ phân tích log Syslog mà không rò rỉ dữ liệu nhạy cảm.',
    topologySummary: [
      'R1 & SW1 đồng bộ đồng hồ từ NTP Server (`10.10.99.80` UDP 123)',
      'Gửi Syslog (UDP 514) mức `warnings` (Severity 0–4) về Syslog Server kèm `service timestamps log datetime msec`',
      'Bật SNMPv3 nhóm `NOC_RO` chế độ `priv` (xác thực SHA + mã hóa AES-128) và gửi Trap/Inform khi cổng down',
    ],
    steps: [
      {
        id: 's1',
        title: 'Đồng bộ đồng hồ NTP & bật dấu thời gian mili-giây cho Syslog',
        detail:
          'Cấu hình `ntp server 10.10.99.80`, `clock timezone ICT +7 0`, và `service timestamps log datetime msec localtime show-timezone` để đối chiếu chuỗi sự cố đa thiết bị không bị lệch giờ.',
      },
      {
        id: 's2',
        title: 'Cấu hình gửi Syslog mức `warnings` (Severity 4) về Server tập trung',
        detail:
          'Chạy `logging host 10.10.99.80`, `logging trap warnings` (gửi đủ 0 Emergencies → 4 Warnings), bật `logging buffered 65536 informational`. Thử `shutdown`/`no shutdown` cổng Loopback0 để xem log bắn sang Server tức thì.',
      },
      {
        id: 's3',
        title: 'Cấu hình SNMPv3 `authPriv` (SHA + AES-128) thay thế SNMPv2c',
        detail:
          'Tạo nhóm `snmp-server group NOC_RO v3 priv`, tạo user `snmp-server user nocuser NOC_RO v3 auth sha ... priv aes 128 ...` và khai báo đích nhận Trap/Inform UDP 162.',
      },
      {
        id: 's4',
        title: 'Thực hành thiết kế Prompt an toàn & quy trình Agentic AI duyệt đổi cấu hình',
        detail:
          'Che toàn bộ IP thật / mật khẩu / community trước khi đưa log Syslog cho AI; yêu cầu AI xuất ra: (1) Giả thuyết nguyên nhân kèm lệnh `show` kiểm chứng read-only, (2) Bản vá cấu hình + kế hoạch Rollback — luôn giữ bước **Human-in-the-Loop** duyệt trước khi chạy xuống mạng thật.',
      },
    ],
    starterSnippetLabel: 'Cấu hình NTP + Syslog Severity + SNMPv3 authPriv trên Cisco IOS XE',
    starterSnippet: `! 1. Đồng bộ thời gian NTP & Timestamps chính xác từng mili-giây
R1(config)# clock timezone ICT 7 0
R1(config)# ntp server 10.10.99.80
R1(config)# service timestamps log datetime msec localtime show-timezone

! 2. Gửi Syslog (Severity 0-4: Warnings trở lên) về máy chủ NOC
R1(config)# logging host 10.10.99.80
R1(config)# logging trap warnings
R1(config)# logging buffered 65536 informational
R1(config)# logging source-interface GigabitEthernet0/0

! 3. Cấu hình SNMPv3 mức bảo mật cao nhất (authPriv: SHA + AES-128)
R1(config)# snmp-server group NOC_RO v3 priv
R1(config)# snmp-server user nocuser NOC_RO v3 auth sha AuthKey#2027 priv aes 128 PrivKey#2027
R1(config)# snmp-server enable traps snmp linkdown linkup
R1(config)# snmp-server host 10.10.99.80 version 3 priv nocuser`,
    verificationCommands: `R1# show ntp status
R1# show logging
R1# show snmp group
R1# show snmp user`,
    acceptanceCriteria: [
      '`show ntp status` báo `Clock is synchronized` và dòng log trong `show logging` mang đúng múi giờ `ICT` tới mili-giây.',
      'Khi `shutdown` một cổng, máy chủ Syslog nhận được bản tin `%LINK-5-CHANGED` / `%LINEPROTO-5-UPDOWN` ngay lập tức.',
      '`show snmp user` xác nhận đúng `Authentication Protocol: SHA` và `Privacy Protocol: AES128` (không tồn tại chuỗi community `public`/`private` chữ rõ).',
    ],
    relatedLessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
  },
];
