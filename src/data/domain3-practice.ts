import type { QuizQuestion, TroubleshootCase, CliDrill, FlashcardItem } from './exercises';

export const DOMAIN3_QUIZZES: QuizQuestion[] = [
  // 3.1 Routing Table
  {
    id: 'q-3-1-a',
    objectiveCode: '3.1',
    domainId: 'domain-3',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    question: 'Bảng định tuyến của R1 có 4 tuyến sau. Khi gói tin có IP đích 10.1.20.55 đi vào R1, Router sẽ đẩy gói tin tới Next-Hop nào?',
    codeSnippet: `S*   0.0.0.0/0 [1/0] via 203.0.113.1
S    10.1.0.0/16 [1/0] via 10.0.12.2
D    10.1.20.0/24 [90/2816] via 10.0.13.2
O    10.1.20.0/26 [110/2] via 10.0.14.2`,
    options: [
      { id: 'A', text: '203.0.113.1 (Default Route, AD 1)', explanation: 'Default Route /0 chỉ dùng khi không có tuyến cụ thể nào khớp.' },
      { id: 'B', text: '10.0.12.2 (Static /16, AD 1)', explanation: 'Bẫy kinh điển! Dù Static có AD 1 nhỏ hơn OSPF 110, Router LUÔN chọn Longest Prefix Match (/26 dài hơn /16).' },
      { id: 'C', text: '10.0.13.2 (EIGRP /24, AD 90)', explanation: '/24 ngắn hơn /26 nên không thắng Longest Prefix Match.' },
      { id: 'D', text: '10.0.14.2 (OSPF /26, AD 110)', explanation: 'Chính xác! 10.1.20.55 nằm trong dải 10.1.20.0/26 (.0–.63) và /26 là prefix dài nhất khớp IP đích.' },
    ],
    correctId: 'D',
  },
  {
    id: 'q-3-1-b',
    objectiveCode: '3.1',
    domainId: 'domain-3',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    question: 'Router học được CÙNG MỘT PREFIX 172.16.50.0/24 từ 3 nguồn: OSPF, Internal EIGRP và Static Route mặc định. Tuyến nào được cài vào bảng định tuyến?',
    options: [
      { id: 'A', text: 'OSPF (AD 110)', explanation: 'AD 110 lớn hơn cả Static (1) lẫn EIGRP (90).' },
      { id: 'B', text: 'Internal EIGRP (AD 90)', explanation: 'AD 90 lớn hơn Static mặc định (1).' },
      { id: 'C', text: 'Static Route (AD 1)', explanation: 'Chính xác! Khi nhiều nguồn học cùng 1 prefix giống hệt nhau, nguồn có Administrative Distance nhỏ nhất (Static AD 1) được chọn đưa vào bảng định tuyến.' },
      { id: 'D', text: 'Cả 3 tuyến đều được cài để cân bằng tải', explanation: 'Router không cân bằng tải giữa các giao thức định tuyến khác nhau.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-3-1-c',
    objectiveCode: '3.1',
    domainId: 'domain-3',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    question: 'Cho bảng định tuyến của R1 dưới đây. Khi gói tin có IP đích `10.1.20.70` đi vào R1, Router sẽ đẩy gói tin tới Next-Hop nào?',
    codeSnippet: `S*   0.0.0.0/0 [1/0] via 203.0.113.1
S    10.1.0.0/16 [1/0] via 10.0.12.2
D    10.1.20.0/24 [90/2816] via 10.0.13.2
O    10.1.20.0/26 [110/2] via 10.0.14.2`,
    options: [
      { id: 'A', text: '10.0.13.2 (EIGRP /24)', explanation: 'Chính xác! .70 nằm ngoài dải /26 (.0–.63) nhưng nằm trong 10.1.20.0/24 (.0–.255), dài hơn /16 và /0 nên EIGRP /24 thắng!' },
      { id: 'B', text: '10.0.14.2 (OSPF /26)', explanation: '10.1.20.0/26 chỉ chứa .0 – .63 nên KHÔNG khớp địa chỉ .70!' },
      { id: 'C', text: '10.0.12.2 (Static /16)', explanation: '/16 ngắn hơn /24 nên không thắng Longest Prefix Match.' },
      { id: 'D', text: '203.0.113.1 (Default /0)', explanation: 'Đã có tuyến /24 và /16 khớp cụ thể hơn.' },
    ],
    correctId: 'A',
  },

  // 3.2 Static Routing
  {
    id: 'q-3-2-a',
    objectiveCode: '3.2',
    domainId: 'domain-3',
    lessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
    question: 'Kỹ sư muốn tạo một IPv4 Floating Static Route tới mạng 192.168.50.0/24 qua Next-Hop 10.0.13.2 làm dự phòng cho tuyến OSPF (AD 110). Lệnh nào đúng?',
    options: [
      { id: 'A', text: 'ip route 192.168.50.0 255.255.255.0 10.0.13.2', explanation: 'Quên đặt AD ở cuối nên AD mặc định là 1 (< 110) → tuyến dự phòng sẽ cướp luôn đường chính OSPF!' },
      { id: 'B', text: 'ip route 192.168.50.0 255.255.255.0 10.0.13.2 90', explanation: 'AD 90 vẫn nhỏ hơn OSPF (110) nên vẫn ưu tiên hơn đường chính.' },
      { id: 'C', text: 'ip route 192.168.50.0 255.255.255.0 10.0.13.2 120', explanation: 'Chính xác! AD 120 > OSPF 110 nên bình thường tuyến ẩn đi và chỉ tự kích hoạt khi tuyến OSPF biến mất.' },
      { id: 'D', text: 'ip route 192.168.50.0 0.0.0.255 10.0.13.2 120', explanation: 'Sai cú pháp: lệnh ip route dùng Subnet Mask (255.255.255.0), không dùng Wildcard Mask.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-3-2-b',
    objectiveCode: '3.2',
    domainId: 'domain-3',
    lessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
    question: 'Lệnh cấu hình IPv6 Static Route nào sau đây HỢP LỆ khi Next-Hop là một địa chỉ Link-Local (fe80::2)?',
    options: [
      { id: 'A', text: 'ipv6 route 2001:db8:20::/64 fe80::2', explanation: 'IOS báo lỗi vì địa chỉ Link-Local không phân biệt được thuộc cổng nào nếu thiếu Exit Interface!' },
      { id: 'B', text: 'ipv6 route 2001:db8:20::/64 gigabitEthernet 0/1 fe80::2', explanation: 'Chính xác! Khi Next-Hop IPv6 là Link-Local (fe80::), bắt buộc chỉ rõ cả cổng ra (Exit Interface) lẫn địa chỉ Link-Local.' },
      { id: 'C', text: 'ip route 2001:db8:20::/64 gigabitEthernet 0/1 fe80::2', explanation: 'Sai tiền tố lệnh: IPv6 phải dùng ipv6 route, không phải ip route.' },
      { id: 'D', text: 'ipv6 route 2001:db8:20::/64 255.255.255.0 fe80::2', explanation: 'IPv6 không dùng Subnet Mask dạng thập phân.' },
    ],
    correctId: 'B',
  },

  // 3.3 OSPFv2 & OSPFv3
  {
    id: 'q-3-3-a',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    question: 'Router R1 không có lệnh router-id thủ công, đang có Loopback0 = 10.1.1.1/32 (up/up), Loopback1 = 172.16.1.1/32 (administratively down), Gi0/0 = 192.168.1.1/24 (up/up). OSPF Router ID của R1 sẽ là gì?',
    options: [
      { id: 'A', text: '172.16.1.1', explanation: 'Loopback1 đang bị administratively down nên KHÔNG được OSPF chọn làm Router ID.' },
      { id: 'B', text: '192.168.1.1', explanation: 'Bất kỳ cổng Loopback đang up/up nào (dù IP nhỏ hơn) đều được ưu tiên cao hơn mọi cổng vật lý!' },
      { id: 'C', text: '10.1.1.1', explanation: 'Chính xác! Thứ tự: manual router-id > Loopback đang UP cao nhất (10.1.1.1) > cổng vật lý đang UP cao nhất.' },
      { id: 'D', text: '0.0.0.0', explanation: '0.0.0.0 không phải Router ID hợp lệ.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-3-3-b',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    question: 'Điều nào sau đây KHÔNG ngăn cản hai Router Cisco hình thành quan hệ láng giềng (Neighbor Adjacency) trong Single-Area OSPFv2?',
    options: [
      { id: 'A', text: 'Khác nhau về Area ID (R1 ở Area 0, R2 ở Area 1)', explanation: 'Bắt buộc phải cùng Area ID mới kết bạn được.' },
      { id: 'B', text: 'Khác nhau về Process ID (R1 chạy router ospf 1, R2 chạy router ospf 50)', explanation: 'Chính xác! Process ID chỉ mang ý nghĩa cục bộ trên từng Router nên khác Process ID vẫn kết bạn OSPF bình thường.' },
      { id: 'C', text: 'Khác nhau về Hello/Dead timer', explanation: 'Hello và Dead timer bắt buộc khớp nhau 100%.' },
      { id: 'D', text: 'Trùng nhau về OSPF Router ID', explanation: 'Trùng Router ID sẽ ngăn chặn hoàn toàn việc thiết lập adjacency.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-3-3-c',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    question: 'Trên một phân đoạn Ethernet có 4 Router chạy OSPFv2, sau khi đã bầu xong R1 làm DR và R2 làm BDR, kỹ sư cắm thêm R5 với ip ospf priority 255 vào Switch. Điều gì xảy ra ngay lúc đó?',
    options: [
      { id: 'A', text: 'R5 ở vai trò DROTHER và chỉ tham gia bầu khi DR/BDR hiện tại sập hoặc khởi động lại tiến trình OSPF', explanation: 'Chính xác! Vì không chiếm quyền, R5 sẽ giữ trạng thái DROTHER cho đến khi DR/BDR gặp sự cố hoặc chạy clear ip ospf process.' },
      { id: 'B', text: 'R5 lập tức chiếm ngôi DR từ R1', explanation: 'Sai! OSPF DR/BDR là NON-PREEMPTIVE (không chiếm quyền của DR/BDR đang chạy).' },
      { id: 'C', text: 'R5 lập tức chiếm ngôi BDR từ R2', explanation: 'Cả DR lẫn BDR đều không bị chiếm quyền.' },
      { id: 'D', text: 'Toàn bộ 4 Router cũ mất adjacency', explanation: 'Cắm thêm Router mới không làm rớt adjacency hiện hữu.' },
    ],
    correctId: 'A',
  },

  // 3.4 FHRP (HSRP & VRRP)
  {
    id: 'q-3-4-a',
    objectiveCode: '3.4',
    domainId: 'domain-3',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    question: 'Cặp đặc điểm mặc định nào sau đây phân biệt CHÍNH XÁC giữa HSRP và VRRP?',
    options: [
      { id: 'A', text: 'HSRP bật Preemption mặc định; VRRP tắt Preemption mặc định', explanation: 'Hoàn toàn ngược! HSRP tắt Preemption mặc định, còn VRRP bật Preemption mặc định.' },
      { id: 'B', text: 'Cả HSRP và VRRP đều dùng chung Virtual MAC 0000.5e00.01XX', explanation: '0000.5e00.01XX chỉ là của VRRP; HSRPv1 dùng 0000.0c07.acXX và HSRPv2 dùng 0000.0c9f.fXXX.' },
      { id: 'C', text: 'VRRP là giao thức độc quyền của Cisco còn HSRP là chuẩn mở IETF', explanation: 'Bị đảo ngược: HSRP độc quyền Cisco, VRRP là chuẩn mở IETF (RFC 5798).' },
      { id: 'D', text: 'HSRP (Cisco): Active/Standby, Preempt TẮT mặc định, 3s/10s; VRRP (IETF): Master/Backup, Preempt BẬT mặc định, Adv 1s', explanation: 'Chính xác! Đây là 4 điểm khác biệt trọng tâm nhất giữa HSRP và VRRP.' },
    ],
    correctId: 'D',
  },
  {
    id: 'q-3-4-b',
    objectiveCode: '3.4',
    domainId: 'domain-3',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    question: 'Địa chỉ Virtual MAC 0000.0c9f.f00f cho biết giao thức, phiên bản và số nhóm FHRP nào đang chạy?',
    options: [
      { id: 'A', text: 'HSRPv1, Group 15', explanation: 'HSRPv1 có tiền tố 0000.0c07.acXX chứ không phải 0000.0c9f.fXXX.' },
      { id: 'B', text: 'VRRP, Group 15', explanation: 'VRRP dùng tiền tố IEEE 0000.5e00.01XX.' },
      { id: 'C', text: 'HSRPv2, Group 15 (0x00f = 15)', explanation: 'Chính xác! Tiền tố 0000.0c9f.fXXX là HSRPv2, và 00f trong hệ Hex bằng 15 thập phân.' },
      { id: 'D', text: 'HSRPv2, Group 10', explanation: 'Group 10 trong Hex là 00a, không phải 00f.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-3-2-c',
    objectiveCode: '3.2',
    domainId: 'domain-3',
    lessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
    question: 'Lệnh nào cấu hình chính xác một IPv4 Host Route dẫn gói tin tới duy nhất máy chủ giám sát `10.99.99.5` qua Next-Hop `10.0.12.2`?',
    options: [
      { id: 'A', text: 'ip route 10.99.99.5 255.255.255.255 10.0.12.2', explanation: 'Chính xác! Host Route IPv4 luôn dùng Subnet Mask /32 (255.255.255.255) và luôn thắng Longest Prefix Match cho đúng 1 IP đích đó.' },
      { id: 'B', text: 'ip route 10.99.99.5 255.255.255.0 10.0.12.2', explanation: 'Mask 255.255.255.0 kết hợp IP host .5 bị IOS báo lỗi %Inconsistent address and mask.' },
      { id: 'C', text: 'ip route 10.99.99.5 0.0.0.0 10.0.12.2', explanation: 'Lệnh ip route dùng Subnet Mask, không dùng Wildcard Mask 0.0.0.0.' },
      { id: 'D', text: 'ip route host 10.99.99.5 10.0.12.2', explanation: 'Từ khóa host chỉ dùng trong ACL, không tồn tại trong lệnh ip route.' },
    ],
    correctId: 'A',
  },
  {
    id: 'q-3-3-d',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    question: 'Khi cấu hình Single-Area OSPFv3 cho IPv6 trên Router Cisco IOS XE chưa có bất kỳ địa chỉ IPv4 nào, điều nào sau đây BẮT BUỘC phải thực hiện để tiến trình OSPFv3 khởi chạy được?',
    options: [
      { id: 'A', text: 'Khai báo lệnh network với Wildcard Mask IPv6 bên trong `ipv6 router ospf 1`', explanation: 'OSPFv3 KHÔNG có lệnh `network`; OSPFv3 được kích hoạt trực tiếp trên từng cổng bằng `ipv6 ospf 1 area 0`!' },
      { id: 'B', text: 'Gán IPv6 Link-Local tĩnh trùng nhau trên cả hai đầu dây', explanation: 'Hai đầu dây trùng địa chỉ Link-Local sẽ xung đột DAD và hỏng liên lạc IPv6.' },
      { id: 'C', text: 'Đổi địa chỉ Multicast thành 224.0.0.5', explanation: 'OSPFv3 dùng Multicast IPv6 FF02::5 và FF02::6, không dùng địa chỉ IPv4 224.0.0.5.' },
      { id: 'D', text: 'Bật `ipv6 unicast-routing`, cấu hình thủ công một 32-bit `router-id` dạng IPv4 (ví dụ 1.1.1.1) và bật `ipv6 ospf 1 area 0` trên từng cổng', explanation: 'Chính xác! Vì OSPFv3 vẫn dùng Router ID 32-bit dạng IPv4, nên nếu Router thuần IPv6 không có IPv4 thì bắt buộc đặt tay `router-id`.' },
    ],
    correctId: 'D',
  },
];

export const DOMAIN3_TROUBLESHOOT: TroubleshootCase[] = [
  {
    id: 'ts-3-2',
    objectiveCode: '3.2',
    domainId: 'domain-3',
    lessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
    title: 'Đường dự phòng Floating Static lại chạy thay cho đường chính OSPF dù cáp quang không đứt',
    scenario:
      'Chi nhánh R1 có đường chính cáp quang học tuyến 10.50.0.0/24 qua OSPF (10.0.12.2) và đường 4G dự phòng (10.0.13.2). Sau khi kỹ sư thêm tuyến dự phòng, toàn bộ lưu lượng đột ngột chuyển sang chạy qua đường 4G chậm chạp.',
    commandUsed: 'show ip route 10.50.0.0 & show running-config | include ip route',
    showOutput: `R1# show ip route 10.50.0.0
Routing entry for 10.50.0.0/24
  Known via "static", distance 1, metric 0
  Routing Descriptor Blocks:
  * 10.0.13.2

R1# show running-config | include ip route
ip route 10.50.0.0 255.255.255.0 10.0.13.2`,
    questionPrompt: 'Giải thích lý do tuyến 4G chiếm đường chính OSPF và viết lệnh sửa đúng chuẩn Floating Static.',
    hint: 'Xem giá trị distance = 1 so với Administrative Distance của OSPF (110).',
    rootCause:
      'Kỹ sư quên chỉ định giá trị Administrative Distance lớn hơn 110 ở cuối lệnh ip route, nên tuyến tĩnh mang AD mặc định = 1 (< OSPF 110) và lập tức đá tuyến OSPF ra khỏi bảng định tuyến!',
    fixCommands: `R1(config)# no ip route 10.50.0.0 255.255.255.0 10.0.13.2
R1(config)# ip route 10.50.0.0 255.255.255.0 10.0.13.2 120`,
    verificationCommand: 'show ip route 10.50.0.0 (kỳ vọng Known via "ospf 1", distance 110)',
  },
  {
    id: 'ts-3-3',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    title: 'Hai Router chạy OSPFv2 đã lên FULL nhưng bảng định tuyến R1 không có tuyến OSPF nào từ R2',
    scenario:
      'R1 và R2 nối trực tiếp bằng cáp đồng Ethernet trên cổng G0/1. Lệnh show ip ospf neighbor hiển thị FULL, nhưng show ip route ospf trên R1 hoàn toàn trống!',
    commandUsed: 'show ip ospf interface gigabitEthernet 0/1 (trên R1 và R2)',
    showOutput: `R1# show ip ospf interface g0/1 | include Network Type|Timer
  Process ID 1, Router ID 1.1.1.1, Network Type POINT_TO_POINT, Cost: 1
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5

R2# show ip ospf interface g0/1 | include Network Type|Timer
  Process ID 1, Router ID 2.2.2.2, Network Type BROADCAST, Cost: 1
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5`,
    questionPrompt: 'Tại sao hai Router vẫn lên trạng thái FULL nhưng lại không cài được route của nhau? Cách khắc phục?',
    hint: 'So sánh dòng Network Type giữa R1 và R2.',
    rootCause:
      'Lệch OSPF Network Type! R1 đặt POINT_TO_POINT còn R2 để mặc định BROADCAST. Vì cùng Hello/Dead (10/40s) nên hai Router vẫn lên FULL, nhưng cấu trúc LSA Type 1/2 giữa mạng P2P và mạng Broadcast không khớp khiến thuật toán SPF không thể lắp đặt tuyến vào Routing Table!',
    fixCommands: `R2(config)# interface gigabitEthernet 0/1
R2(config-if)# ip ospf network point-to-point
R2(config-if)# end`,
    verificationCommand: 'show ip ospf neighbor và show ip route ospf',
  },
  {
    id: 'ts-3-4',
    objectiveCode: '3.4',
    domainId: 'domain-3',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    title: 'R1 có HSRP Priority 110 sau khi bảo trì bật lại nhưng vẫn đứng ở Standby',
    scenario:
      'R1 được thiết kế làm Active Gateway (Priority 110) và R2 làm Standby (Priority 100) cho VIP 192.168.10.1. Sau khi R1 khởi động lại bảo trì xong, toàn bộ lưu lượng vẫn chạy qua R2.',
    commandUsed: 'show standby brief',
    showOutput: `R1# show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0       10   110   Standby 192.168.10.3    local           192.168.10.1`,
    questionPrompt: 'Nhìn kỹ cột "P" trên output của R1 để chỉ ra nguyên nhân và lệnh khắc phục.',
    hint: 'Cột P (configured to preempt) của R1 đang bỏ trống!',
    rootCause:
      'Trên R1 chưa cấu hình lệnh standby 10 preempt (HSRP mặc định TẮT Preemption). Khi R1 khởi động lại sau R2, dù R1 có Priority 110 > 100 nó cũng không tự động chiếm lại vai trò Active từ R2 (192.168.10.3).',
    fixCommands: `R1(config)# interface gigabitEthernet 0/0
R1(config-if)# standby 10 preempt
R1(config-if)# end`,
    verificationCommand: 'show standby brief (kỳ vọng cột P hiện chữ P và State chuyển sang Active)',
  },
];

export const DOMAIN3_CLI_DRILLS: CliDrill[] = [
  {
    id: 'cli-3-2',
    objectiveCode: '3.2',
    domainId: 'domain-3',
    lessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
    title: 'Cấu hình Default Route IPv4, Floating Static (AD 120) và IPv6 Route với Link-Local Next-Hop',
    promptMode: 'R1(config)#',
    requirements: [
      'Cấu hình IPv4 Default Route trỏ về 203.0.113.2',
      'Cấu hình Floating Static IPv4 tới 192.168.20.0/24 qua 10.0.13.2 với AD 120',
      'Cấu hình IPv6 Network Route tới 2001:db8:20::/64 qua cổng GigabitEthernet0/1 và Link-Local Next-Hop fe80::2',
    ],
    expectedLines: [
      'ip route 0.0.0.0 0.0.0.0 203.0.113.2',
      'ip route 192.168.20.0 255.255.255.0 10.0.13.2 120',
      'ipv6 route 2001:db8:20::/64 gigabitEthernet 0/1 fe80::2',
    ],
    acceptableAliases: {
      'ipv6 route 2001:db8:20::/64 gigabitEthernet 0/1 fe80::2': [
        'ipv6 route 2001:db8:20::/64 g0/1 fe80::2',
        'ipv6 route 2001:db8:20::/64 gi0/1 fe80::2',
        'ipv6 route 2001:db8:20::/64 gigabitethernet0/1 fe80::2',
      ],
    },
    explanation:
      'Chú ý AD 120 đứng cuối lệnh Floating Static và bắt buộc kèm Exit Interface khi Next-Hop IPv6 là địa chỉ Link-Local fe80::.',
  },
  {
    id: 'cli-3-3',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    title: 'Cấu hình Single-Area OSPFv2 (Area 0) với Router ID 1.1.1.1, Passive LAN và Link P2P',
    promptMode: 'R1(config)#',
    requirements: [
      'Tạo tiến trình router ospf 1 và đặt router-id 1.1.1.1',
      'Đặt cổng LAN GigabitEthernet0/0 làm passive-interface',
      'Vào cổng GigabitEthernet0/1, kích hoạt trực tiếp OSPF PID 1 Area 0 và đổi kiểu mạng thành point-to-point',
    ],
    expectedLines: [
      'router ospf 1',
      'router-id 1.1.1.1',
      'passive-interface gigabitEthernet 0/0',
      'interface gigabitEthernet 0/1',
      'ip ospf 1 area 0',
      'ip ospf network point-to-point',
    ],
    acceptableAliases: {
      'passive-interface gigabitEthernet 0/0': ['passive-interface g0/0', 'passive-interface gi0/0', 'passive g0/0'],
      'interface gigabitEthernet 0/1': ['int g0/1', 'int gi0/1', 'interface g0/1', 'interface gi0/1', 'interface gigabitethernet0/1'],
    },
    explanation:
      'Bật OSPF trực tiếp trên interface (`ip ospf 1 area 0`) giúp không bao giờ tính nhầm Wildcard Mask, đồng thời `point-to-point` giúp bỏ bước bầu DR/BDR không cần thiết trên link 2 Router.',
  },
];

export const DOMAIN3_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-3-1-1',
    objectiveCode: '3.1',
    domainId: 'domain-3',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    tag: '3.1 AD Table',
    front: 'Thuộc lòng bảng Administrative Distance (AD) mặc định của Cisco: Connected, Static, eBGP, EIGRP, OSPF, IS-IS, RIP, iBGP?',
    back: 'Connected: 0 | Static: 1 | eBGP: 20 | Internal EIGRP: 90 | OSPF: 110 | IS-IS: 115 | RIP: 120 | External EIGRP: 170 | iBGP: 200.',
  },
  {
    id: 'fc-3-1-2',
    objectiveCode: '3.1',
    domainId: 'domain-3',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    tag: '3.1 Forwarding',
    front: 'Giữa Longest Prefix Match, Administrative Distance và Metric — quy tắc nào luôn thắng ĐẦU TIÊN khi chuyển tiếp gói tin?',
    back: 'LONGEST PREFIX MATCH luôn thắng trước (độ dài /n lớn nhất khớp IP đích), bất kể AD hay Metric! AD chỉ dùng khi 2 giao thức học CÙNG 1 prefix.',
  },
  {
    id: 'fc-3-2-1',
    objectiveCode: '3.2',
    domainId: 'domain-3',
    lessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
    tag: '3.2 Static Route',
    front: 'Bốn loại Static Route là gì? Bẫy đặc biệt khi cấu hình IPv6 Static Route dùng Link-Local Next-Hop (fe80::)?',
    back: '• 4 loại: Default (0.0.0.0/0, ::/0), Network, Host (/32, /128), Floating Static (AD > đường chính).\n• IPv6 Link-Local Next-Hop BẮT BUỘC ghi kèm Exit Interface (vd: ipv6 route ::/0 g0/1 fe80::2).',
  },
  {
    id: 'fc-3-3-1',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    tag: '3.3 OSPF Timers',
    front: 'AD, IP Protocol, Multicast và Hello/Dead timer mặc định của OSPFv2 và OSPFv3?',
    back: '• AD = 110 · IP Protocol = 89 · Hello/Dead (Broadcast & P2P) = 10s / 40s.\n• OSPFv2 Multicast: 224.0.0.5 (AllSPF) & 224.0.0.6 (AllDR).\n• OSPFv3 Multicast: FF02::5 & FF02::6.',
  },
  {
    id: 'fc-3-3-2',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    tag: '3.3 DR/BDR & RID',
    front: 'Thứ tự chọn OSPF Router ID và quy tắc bầu DR/BDR (có chiếm quyền không)?',
    back: '• RID: 1) manual router-id > 2) Loopback IPv4 cao nhất (up) > 3) Physical IPv4 cao nhất (up).\n• DR/BDR: Priority cao nhất (mặc định 1; 0 = không bầu) → RID cao nhất. KHÔNG chiếm quyền (non-preemptive)!',
  },
  {
    id: 'fc-3-4-1',
    objectiveCode: '3.4',
    domainId: 'domain-3',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    tag: '3.4 HSRP vs VRRP',
    front: 'Virtual MAC, Preemption mặc định và Timer của HSRPv1, HSRPv2 và VRRP?',
    back: '• HSRPv1: 0000.0c07.acXX (224.0.0.2) · Preempt TẮT · 3s/10s.\n• HSRPv2: 0000.0c9f.fXXX (224.0.0.102) · Preempt TẮT · 3s/10s.\n• VRRP: 0000.5e00.01XX (224.0.0.18, IP 112) · Preempt BẬT sẵn · Adv 1s.',
  },
];
