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
];
