import type { QuizQuestion, TroubleshootCase, CliDrill, FlashcardItem } from './exercises';

export const DOMAIN2_QUIZZES: QuizQuestion[] = [
  // 2.1 Switching Infrastructure
  {
    id: 'q-2-1-a',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question: 'Cặp cấu hình chế độ LACP nào giữa SW1 và SW2 KHÔNG thể thiết lập được EtherChannel (cổng kẹt ở trạng thái stand-alone)?',
    options: [
      { id: 'A', text: 'SW1: active — SW2: active', explanation: 'Cả hai đều chủ động gửi gói LACPDU nên ghép kênh thành công.' },
      { id: 'B', text: 'SW1: active — SW2: passive', explanation: 'SW1 chủ động khởi xướng LACP, SW2 ở chế độ passive đáp lại nên ghép thành công.' },
      { id: 'C', text: 'SW1: passive — SW2: passive', explanation: 'Chính xác! Chế độ passive chỉ lắng nghe và trả lời, không tự khởi xướng LACPDU nên cả hai bên cùng ngồi chờ nhau và thất bại.' },
      { id: 'D', text: 'SW1: on — SW2: on (EtherChannel tĩnh)', explanation: 'Hai đầu cùng để on sẽ tạo EtherChannel tĩnh (dù không chạy giao thức thương lượng LACP).' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-2-1-b',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question: 'Đường Trunk Po1 đang cho phép VLAN 10 và 20 đi qua. Kỹ sư muốn bổ sung thêm VLAN 30 mà KHÔNG làm gián đoạn VLAN 10 và 20. Lệnh nào đúng?',
    options: [
      { id: 'A', text: 'switchport trunk allowed vlan 30', explanation: 'Rất nguy hiểm! Lệnh này ghi đè toàn bộ danh sách cũ khiến VLAN 10 và 20 bị cắt đứt ngay lập tức.' },
      { id: 'B', text: 'switchport trunk allowed vlan add 30', explanation: 'Chính xác! Từ khóa add bổ sung VLAN 30 vào danh sách hiện có mà vẫn giữ nguyên VLAN 10 và 20.' },
      { id: 'C', text: 'switchport access vlan 30', explanation: 'Lệnh access vlan không áp dụng cho đường Trunk đang chạy.' },
      { id: 'D', text: 'switchport trunk native vlan 30', explanation: 'Lệnh này đổi Native VLAN (untagged) chứ không thêm VLAN 30 vào danh sách allowed.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-2-1-c',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question: 'Trên Multilayer Switch Catalyst 3650, lệnh nào chuyển một cổng vật lý từ Layer 2 Switchport sang Layer 3 Routed Port để gán trực tiếp địa chỉ IP?',
    options: [
      { id: 'A', text: 'no switchport (trong Interface Config)', explanation: 'Chính xác! no switchport tắt chức năng L2 switchport và biến cổng thành Routed Port L3 cho phép gõ ip address.' },
      { id: 'B', text: 'ip routing (trong Interface Config)', explanation: 'ip routing chạy ở Global Config Mode để bật bảng định tuyến L3, không phải lệnh đổi cổng.' },
      { id: 'C', text: 'switchport mode routed', explanation: 'Không tồn tại cú pháp này trong Cisco IOS.' },
      { id: 'D', text: 'interface vlan 1', explanation: 'interface vlan tạo SVI logic, không chuyển đổi cổng vật lý thành Routed Port.' },
    ],
    correctId: 'A',
  },

  // 2.2 Edge-Host Ports
  {
    id: 'q-2-2-a',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question: 'Cổng Fa0/5 cắm một Cisco IP Phone (VLAN 150) và phía sau điện thoại cắm nối tiếp một máy tính nhân viên (VLAN 10). Cấu hình chuẩn Cisco cho Fa0/5 là gì?',
    options: [
      { id: 'A', text: 'switchport mode trunk và allowed vlan 10,150', explanation: 'Không khuyến nghị cho cổng người dùng vì cho phép PC phía sau có nguy cơ chèn/nghe lén thẻ VLAN.' },
      { id: 'B', text: 'switchport access vlan 10,150', explanation: 'Cú pháp switchport access vlan chỉ nhận đúng một VLAN ID duy nhất.' },
      { id: 'C', text: 'no switchport và gán 2 địa chỉ IP', explanation: 'IP Phone và PC cần kết nối Layer 2 Switching chứ không phải Routed Port.' },
      { id: 'D', text: 'switchport mode access, switchport access vlan 10 và switchport voice vlan 150', explanation: 'Chính xác! Đây là cấu hình Multi-VLAN Access Port chuẩn: PC gửi untagged ở VLAN 10, IP Phone gửi tagged 802.1Q ở VLAN 150 (học qua CDP/LLDP).' },
    ],
    correctId: 'D',
  },
  {
    id: 'q-2-2-b',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question: 'Một Access Point Wi-Fi 6 cần công suất tiêu thụ 22 W từ cổng Switch qua cáp UTP. Chuẩn PoE TỐI THIỂU nào trên Switch đáp ứng đủ nhu cầu này?',
    options: [
      { id: 'A', text: 'IEEE 802.3af (PoE)', explanation: '802.3af chỉ cấp tối đa 15.4 W tại cổng Switch (12.95 W tới thiết bị) — không đủ cho 22 W.' },
      { id: 'B', text: 'IEEE 802.1Q', explanation: '802.1Q là chuẩn đóng thẻ VLAN Trunking, không liên quan đến cấp nguồn điện.' },
      { id: 'C', text: 'IEEE 802.3at (PoE+)', explanation: 'Chính xác! 802.3at (PoE+) cung cấp tới 30.0 W tại cổng Switch và 25.5 W khả dụng tại thiết bị PD — đủ cho 22 W.' },
      { id: 'D', text: 'IEEE 802.1w', explanation: '802.1w là chuẩn Rapid Spanning Tree Protocol (RSTP).' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-2-2-c',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question: 'Khác biệt cấu hình cổng Switch giữa Standalone AP (phát nhiều SSID/VLAN) và Controller-based Lightweight AP (chế độ Local Mode chạy đường hầm CAPWAP về WLC) là gì?',
    options: [
      { id: 'A', text: 'Standalone AP dùng Access port; Controller-based Local Mode AP bắt buộc dùng Trunk', explanation: 'Sai vì bị đảo ngược: Standalone AP tự chuyển mạch nhiều VLAN ngay tại cổng nên cần Trunk, còn Local Mode AP đóng gói toàn bộ lưu lượng vào đường hầm CAPWAP nên chỉ cần 1 Access VLAN.' },
      { id: 'B', text: 'Standalone AP cần 802.1Q Trunk mang các VLAN SSID; Controller-based Local Mode AP chỉ cần Access port thuộc VLAN quản trị AP', explanation: 'Chính xác! Local Mode AP đóng gói toàn bộ lưu lượng người dùng vào đường hầm CAPWAP gửi về WLC nên bản thân cổng nối tới AP chỉ cần 1 Access VLAN.' },
      { id: 'C', text: 'Cả hai đều bắt buộc dùng cổng Layer 3 (no switchport)', explanation: 'AP nối vào Switch ở Layer 2 (Access hoặc Trunk), không dùng Routed Port.' },
      { id: 'D', text: 'Controller-based AP không thể nhận nguồn PoE từ Switch', explanation: 'Cả hai loại AP đều thường nhận nguồn PoE+/UPOE trực tiếp từ Switch.' },
    ],
    correctId: 'B',
  },

  // 2.3 CDP & LLDP
  {
    id: 'q-2-3-a',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question: 'Switch Cisco nối trực tiếp sang một Switch hãng Aruba. Bạn cần khám phá tên thiết bị, cổng kết nối và IP quản trị của Switch Aruba từ CLI Cisco. Cách nào đúng?',
    options: [
      { id: 'A', text: 'Bật lldp run ở Global Config (do LLDP mặc định tắt trên Cisco) rồi chạy show lldp neighbors detail', explanation: 'Chính xác! LLDP (IEEE 802.1AB) là chuẩn mở đa hãng; trên Cisco IOS mặc định tắt nên cần bật bằng lldp run.' },
      { id: 'B', text: 'Chỉ cần chạy show cdp neighbors detail vì CDP chạy trên mọi hãng', explanation: 'CDP là giao thức độc quyền Cisco nên Switch Aruba mặc định không trao đổi CDP.' },
      { id: 'C', text: 'Chạy show ip arp để xem cổng vật lý của Switch Aruba', explanation: 'Bảng ARP chỉ chứa cặp IP–MAC và cổng cục bộ, không cho biết hostname hay Port ID phía Switch hàng xóm.' },
      { id: 'D', text: 'Chạy show lldp neighbors (không cần detail) để lấy IP quản trị', explanation: 'show lldp neighbors dạng tóm tắt không hiển thị địa chỉ IP quản trị; cần thêm từ khóa detail.' },
    ],
    correctId: 'A',
  },
  {
    id: 'q-2-3-b',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question: 'Bộ timer mặc định (Update / Holdtime) của CDP và LLDP lần lượt là bao nhiêu?',
    options: [
      { id: 'A', text: 'CDP: 30s / 120s — LLDP: 60s / 180s', explanation: 'Bị tráo ngược bộ timer giữa hai giao thức.' },
      { id: 'B', text: 'CDP: 10s / 40s — LLDP: 3s / 10s', explanation: '10s/40s là timer OSPF và 3s/10s là timer HSRP.' },
      { id: 'C', text: 'CDP: 60s / 180s — LLDP: 30s / 120s', explanation: 'Chính xác! CDP gửi mỗi 60 giây, giữ 180 giây; LLDP gửi mỗi 30 giây, giữ 120 giây.' },
      { id: 'D', text: 'Cả hai đều là 300 giây', explanation: '300 giây là thời gian aging mặc định của bảng MAC Address Table.' },
    ],
    correctId: 'C',
  },

  // 2.4 Troubleshooting L2/L3 & PCAP
  {
    id: 'q-2-4-a',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    question: 'Từ Router R1, ping thường tới máy chủ 10.0.20.10 thành công (!!!!!), nhưng khi chạy Extended Ping chỉ định source là cổng LAN G0/0 (192.168.10.1) thì thất bại (.....). Nguyên nhân có khả năng cao nhất là gì?',
    options: [
      { id: 'A', text: 'Cáp WAN giữa R1 và R2 bị đứt', explanation: 'Nếu cáp WAN đứt thì lệnh ping thường từ R1 cũng không thể thành công.' },
      { id: 'B', text: 'Máy chủ 10.0.20.10 tắt nguồn', explanation: 'Nếu máy chủ tắt nguồn thì ping thường cũng sẽ thất bại.' },
      { id: 'C', text: 'Cổng LAN G0/0 của R1 chưa có địa chỉ MAC', explanation: 'Mọi cổng Ethernet đều có MAC cháy sẵn (BIA) từ nhà sản xuất.' },
      { id: 'D', text: 'Router R2 (hoặc mạng đích) thiếu tuyến định tuyến quay về 192.168.10.0/24 hoặc ACL chặn lưu lượng nguồn từ 192.168.10.0/24', explanation: 'Chính xác! Ping thường dùng IP cổng ra WAN làm nguồn (R2 biết đường về mạng WAN), còn Extended Ping dùng nguồn LAN làm lộ rõ lỗi thiếu return route hoặc ACL.' },
    ],
    correctId: 'D',
  },
  {
    id: 'q-2-4-b',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    question: 'Khi phân tích file bắt gói Wireshark (PCAP) cho kết nối SSH từ PC tới Server 10.0.50.5, bạn thấy gói [SYN] gửi tới TCP port 22 và Server trả ngay lập tức gói [RST, ACK]. Kết luận chính xác là gì?',
    options: [
      { id: 'A', text: 'Định tuyến Layer 3 thông suốt nhưng dịch vụ SSH trên Server 10.0.50.5 đang tắt hoặc từ chối kết nối trên cổng TCP 22', explanation: 'Chính xác! Gói TCP RST ngay sau SYN là phản hồi tiêu chuẩn của hệ điều hành khi cổng đích không có tiến trình nào lắng nghe (hoặc tường lửa chủ động từ chối bằng RST).' },
      { id: 'B', text: 'Đứt cáp mạng ở Layer 1', explanation: 'Server đã nhận SYN và gửi được RST, ACK trả về → Layer 1, 2 và 3 thông suốt hai chiều.' },
      { id: 'C', text: 'Bị vòng lặp định tuyến Layer 3 (Routing Loop)', explanation: 'Routing Loop sẽ trả về ICMP Time-to-live exceeded chứ không có TCP RST từ chính đích.' },
      { id: 'D', text: 'Sai DNS server', explanation: 'PC đã biết IP 10.0.50.5 và gửi thẳng TCP SYN tới IP đó.' },
    ],
    correctId: 'A',
  },

  // 2.5 Rapid PVST+
  {
    id: 'q-2-5-a',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question: 'Ba Switch chạy Rapid PVST+ cho VLAN 10 đều giữ Priority mặc định (32768). Địa chỉ MAC lần lượt là SW1: 000a.1111.0001, SW2: 000a.0002.9999, SW3: 000b.0001.0001. Switch nào trở thành Root Bridge?',
    options: [
      { id: 'A', text: 'SW1 (000a.1111.0001)', explanation: 'So sánh từ trái sang phải: 000a.0002 < 000a.1111 nên SW2 có MAC nhỏ hơn SW1.' },
      { id: 'B', text: 'SW2 (000a.0002.9999)', explanation: 'Chính xác! Hòa Priority (32768+10 = 32778) → chọn MAC nhỏ nhất: 000a.0002.9999 nhỏ hơn cả 000a.1111 và 000b.0001.' },
      { id: 'C', text: 'SW3 (000b.0001.0001)', explanation: '000b lớn hơn 000a ngay ở nhóm đầu tiên.' },
      { id: 'D', text: 'Không bầu được Root Bridge cho tới khi cấu hình Priority thủ công', explanation: 'STP luôn tự động bầu Root Bridge bằng MAC tie-breaker khi hòa Priority.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-2-5-b',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question: 'Kỹ sư muốn ngăn chặn một Switch lạ cắm vào cổng uplink hướng xuống văn phòng chi nhánh chiếm quyền Root Bridge (nhưng cổng vẫn tự phục hồi khi rút/sửa Switch lạ đó). Cần bật tính năng nào?',
    options: [
      { id: 'A', text: 'BPDU Guard', explanation: 'BPDU Guard khóa cứng cổng vào err-disabled ngay khi nhận BẤT KỲ BPDU nào (chỉ dùng cho cổng Access nối PC, không dùng cho cổng nối xuống Switch hợp lệ).' },
      { id: 'B', text: 'PortFast', explanation: 'PortFast chỉ tăng tốc chuyển sang Forwarding cho cổng Access nối thiết bị đầu cuối, không bảo vệ Root Bridge.' },
      { id: 'C', text: 'Root Guard (spanning-tree guard root)', explanation: 'Chính xác! Root Guard chỉ chặn (root-inconsistent) khi nhận Superior BPDU cố giành ngôi Root Bridge, và tự phục hồi khi ngừng nhận.' },
      { id: 'D', text: 'Loop Guard', explanation: 'Loop Guard bảo vệ khi mất BPDU đột ngột trên cổng Root/Alternate (lỗi cáp 1 chiều), không chống Superior BPDU.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-2-5-c',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question: 'Trong chuẩn Rapid PVST+ (IEEE 802.1w), ba trạng thái cổng hợp lệ là gì?',
    options: [
      { id: 'A', text: 'Blocking, Listening, Forwarding', explanation: 'Blocking và Listening là tên trạng thái của chuẩn STP 802.1D cũ (và thiếu Learning).' },
      { id: 'B', text: 'Disabled, Blocking, Learning', explanation: 'Thiếu Forwarding và dùng tên cũ của 802.1D.' },
      { id: 'C', text: 'Listening, Learning, Forwarding', explanation: 'Rapid PVST+ bỏ hẳn trạng thái Listening.' },
      { id: 'D', text: 'Discarding, Learning, Forwarding', explanation: 'Chính xác! 802.1w gộp Disabled, Blocking và Listening thành một trạng thái duy nhất là Discarding, giữ lại Learning và Forwarding.' },
    ],
    correctId: 'D',
  },
  {
    id: 'q-2-3-c',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question: 'Trên Router biên R1 có cổng WAN `GigabitEthernet0/1` nối ra nhà mạng ISP (vùng không tin cậy), bạn muốn tắt phát thông tin thiết bị (CDP và LLDP) chỉ trên RIÊNG cổng này mà vẫn giữ hoạt động cho các cổng LAN nội bộ. Bộ lệnh nào đúng?',
    options: [
      { id: 'A', text: 'Vào `interface g0/1` rồi gõ `no cdp enable`, `no lldp transmit` và `no lldp receive`', explanation: 'Chính xác! Lệnh tắt theo từng cổng (`no cdp enable` và `no lldp transmit/receive`) giúp chặn lộ model, IOS và IP nội bộ ra ISP mà vẫn giữ CDP/LLDP trên mạng LAN.' },
      { id: 'B', text: 'Gõ `no cdp run` và `no lldp run` ở Global Config', explanation: 'Lệnh Global tắt sạch CDP/LLDP trên TOÀN BỘ thiết bị kể cả các cổng LAN nội bộ.' },
      { id: 'C', text: 'Gõ `shutdown` trên cổng `g0/1`', explanation: 'Tắt cổng sẽ làm mất luôn đường kết nối Internet của cả công ty.' },
      { id: 'D', text: 'Đổi CDP holdtime xuống 0 giây', explanation: 'Không thể tắt CDP bằng cách đặt holdtime = 0.' },
    ],
    correctId: 'A',
  },
  {
    id: 'q-2-4-c',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    question: 'Khi chạy lệnh `ping 10.50.0.10` từ CLI của Cisco Router, màn hình hiển thị kết quả `UUUUU`. Ký tự `U` khác gì so với dấu chấm `.` (timeout)?',
    options: [
      { id: 'A', text: '`U` nghĩa là cáp mạng bị rút; `.` nghĩa là ping thành công', explanation: 'Ký tự `!` mới là ping thành công; `.` là hết giờ chờ (timeout).' },
      { id: 'B', text: '`U` là ICMP Destination Unreachable (Router dọc đường trả lời rõ không có tuyến hoặc bị ACL chặn), còn `.` là hết giờ chờ không có phản hồi nào', explanation: 'Chính xác! `U` giúp khoanh vùng ngay Router trung gian từ chối gói tin (thiếu route hoặc bị ACL chặn), khác với `.` khi gói đi mất hút không hồi âm.' },
      { id: 'C', text: '`U` nghĩa là gói tin bị phân mảnh do sai MTU', explanation: 'Ký tự `M` (Unable to fragment) mới là lỗi vượt quá MTU khi bật cờ DF.' },
      { id: 'D', text: '`U` nghĩa là vượt quá giới hạn TTL do vòng lặp định tuyến', explanation: 'Ký tự `&` mới báo hiệu gói tin vượt quá thời gian sống TTL.' },
    ],
    correctId: 'B',
  },
];

export const DOMAIN2_TROUBLESHOOT: TroubleshootCase[] = [
  {
    id: 'ts-2-1',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    title: 'LACP EtherChannel Po1 không gộp được cổng (trạng thái SD và cờ I)',
    scenario:
      'Kỹ sư gộp 2 cổng Gi0/1 và Gi0/2 nối SW1 với SW2 bằng LACP. Tuy nhiên lưu lượng chỉ chạy trên 1 dây và show etherchannel summary trên SW1 hiển thị kết quả sau.',
    commandUsed: 'show etherchannel summary',
    showOutput: `SW1# show etherchannel summary
Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        R - Layer3      S - Layer2
        U - in use

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SD)         LACP      Gi0/1(I)    Gi0/2(I)`,
    questionPrompt: 'Ý nghĩa của cờ (SD) và (I) là gì? Hai nguyên nhân phổ biến nhất khiến LACP rơi vào trạng thái này?',
    hint: 'Xem chú thích Flags ngay đầu output: S = Layer2, D = Down, I = stand-alone.',
    rootCause:
      'Port-channel 1 đang Down (SD) và cả hai cổng thành viên chạy độc lập (I - stand-alone) vì KHÔNG nhận được gói LACPDU hợp lệ từ SW2. Nguyên nhân điển hình: (1) cả SW1 và SW2 cùng đặt mode passive (passive–passive), hoặc (2) SW2 chưa cấu hình LACP / đang để mode on.',
    fixCommands: `! Đổi ít nhất một đầu (hoặc cả hai đầu) sang LACP active:
SW1(config)# interface range gigabitEthernet 0/1 - 2
SW1(config-if-range)# channel-group 1 mode active
SW1(config-if-range)# end`,
    verificationCommand: 'show etherchannel summary (kỳ vọng Po1(SU) và Gi0/1(P) Gi0/2(P))',
  },
  {
    id: 'ts-2-2',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    title: 'Access Point Wi-Fi 6 mới cắm vào Gi1/0/12 không lên nguồn dù Switch hỗ trợ PoE+',
    scenario:
      'Văn phòng lắp thêm một AP Wi-Fi 6 cần 25 W vào cổng Gi1/0/12 trên Switch Catalyst 24 cổng PoE. Đèn nguồn trên AP tối om. Bạn chạy show power inline.',
    commandUsed: 'show power inline',
    showOutput: `SW1# show power inline
Available:370.0(w)  Used:355.6(w)  Remaining:14.4(w)

Interface Admin  Oper       Power   Device              Class Max
                            (Watts)
--------- ------ ---------- ------- ------------------- ----- ----
Gi1/0/12  auto   power-deny 0.0     n/a                 4     30.0`,
    questionPrompt: 'Giải thích trạng thái power-deny trên Gi1/0/12 và hướng khắc phục.',
    hint: 'So sánh Remaining (14.4 W) với công suất yêu cầu của AP Class 4 (tới 30 W / 25.5 W).',
    rootCause:
      'Switch đã gần hết tổng ngân sách nguồn PoE (Remaining chỉ còn 14.4 W trong tổng 370 W), không đủ cấp cho AP Class 4 (802.3at PoE+, yêu cầu 25.5–30 W) nên Switch từ chối cấp nguồn (power-deny)! Lưu ý: các cổng PC thường ở chế độ auto không hề chiếm ngân sách PoE (0.0 W), nên tắt PoE trên cổng PC không giải phóng thêm watt.',
    fixCommands: `! Giải pháp thực tế:
! 1) Chuyển AP sang Switch PoE còn đủ ngân sách nguồn, lắp PoE+ Injector rời, hoặc nâng cấp bộ nguồn PSU cho Switch.
! 2) Kiểm tra xem có cổng nào đang cấu hình giữ chỗ cứng \`power inline static\` dư thừa không rồi đưa về \`auto\`:
SW1(config)# interface gigabitEthernet 1/0/5
SW1(config-if)# power inline auto`,
    verificationCommand: 'show power inline gigabitEthernet 1/0/12',
  },
  {
    id: 'ts-2-3',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    title: 'Đối chiếu tài liệu mạng bị sai lệch bằng show cdp neighbors detail',
    scenario:
      'Sơ đồ mạng công ty ghi: "SW1 Gi0/1 nối vào Router R1 Gi0/0 (IP 10.1.1.1, Native VLAN 1)". Khi kiểm tra thực tế trên SW1 bạn thu được output sau.',
    commandUsed: 'show cdp neighbors detail',
    showOutput: `SW1# show cdp neighbors detail
-------------------------
Device ID: CORE-SW2
Entry address(es):
  IP address: 10.1.99.2
Platform: cisco WS-C3650-24PS,  Capabilities: Router Switch IGMP
Interface: GigabitEthernet0/1,  Port ID (outgoing port): GigabitEthernet1/0/24
Native VLAN: 99
Duplex: full`,
    questionPrompt: 'Liệt kê 4 điểm sai lệch giữa tài liệu cũ và thực tế hạ tầng phát hiện được từ output trên.',
    hint: 'Đối chiếu lần lượt: Device ID, Port ID, Entry IP address và Native VLAN.',
    rootCause:
      '4 điểm sai lệch: (1) Thiết bị nối vào SW1 Gi0/1 thực tế là Switch L3 CORE-SW2 (WS-C3650), KHÔNG phải Router R1; (2) Cổng đầu bên kia là Gi1/0/24, KHÔNG phải Gi0/0; (3) IP quản trị thực tế là 10.1.99.2, KHÔNG phải 10.1.1.1; (4) Native VLAN thực tế là 99, KHÔNG phải VLAN 1.',
    fixCommands: `! Cập nhật lại sơ đồ tài liệu mạng (documentation) cho khớp thực tế và thêm description lên cổng SW1 Gi0/1:
SW1(config)# interface gigabitEthernet 0/1
SW1(config-if)# description Uplink-to-CORE-SW2-Gi1/0/24`,
    verificationCommand: 'show interfaces description',
  },
  {
    id: 'ts-2-4',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    title: 'Đọc show logging tìm nguyên nhân 1 PC bất ngờ mất mạng hoàn toàn',
    scenario:
      'Một nhân viên mang một chiếc Switch mini 5 cổng ở nhà lên cắm vào ổ mạng tường (nối về SW1 Fa0/8) để chia thêm dây cho laptop. Ngay lập tức toàn bộ ổ mạng đó mất kết nối.',
    commandUsed: 'show logging | include Fa0/8',
    showOutput: `SW1# show logging | include Fa0/8
*Dec 17 10:05:11.204: %PM-4-ERR_DISABLE: bpduguard error detected on Fa0/8, putting Fa0/8 in err-disable state
*Dec 17 10:05:12.210: %LINEPROTO-5-UPDOWN: Line protocol on Interface FastEthernet0/8, changed state to down`,
    questionPrompt: 'Chuyện gì đã xảy ra trên cổng Fa0/8 và quy trình 2 bước khôi phục đúng chuẩn là gì?',
    hint: 'Nhìn mã %PM-4-ERR_DISABLE: bpduguard.',
    rootCause:
      'Cổng Access Fa0/8 có bật BPDU Guard; khi nhân viên cắm chiếc Switch mini (có phát gói BPDU), BPDU Guard lập tức ngắt cổng sang trạng thái err-disabled để bảo vệ cây Spanning Tree.',
    fixCommands: `! Bước 1: Rút bỏ chiếc Switch mini trái phép ra khỏi ổ mạng, cắm thẳng laptop vào.
! Bước 2: Khôi phục cổng trên SW1:
SW1(config)# interface fastEthernet 0/8
SW1(config-if)# shutdown
SW1(config-if)# no shutdown`,
    verificationCommand: 'show interfaces status err-disabled',
  },
  {
    id: 'ts-2-5',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    title: 'Một Switch Access đời cũ vô tình cướp ngôi Root Bridge làm chậm toàn mạng',
    scenario:
      'Tất cả Switch trong mạng chạy Rapid PVST+ với Priority mặc định (32768). Switch Core mới mua (MAC a0b0.cccc.0001) lại KHÔNG làm Root Bridge cho VLAN 10, khiến lưu lượng đi vòng xuống một Switch Access cũ tầng hầm (MAC 0004.9a12.0005).',
    commandUsed: 'show spanning-tree vlan 10',
    showOutput: `CORE-SW# show spanning-tree vlan 10
VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    32778
             Address     0004.9a12.0005
             Cost        4
             Port        1 (GigabitEthernet1/0/1)
  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     a0b0.cccc.0001`,
    questionPrompt: 'Giải thích vì sao Switch cũ tầng hầm lại thắng làm Root Bridge và viết lệnh đặt CORE-SW làm Root Primary đúng chuẩn.',
    hint: 'So sánh Priority và MAC của Root ID với Bridge ID.',
    rootCause:
      'Vì quản trị viên để Priority mặc định (32768) trên tất cả Switch, Rapid PVST+ buộc phải so MAC Address — Switch đời cũ sản xuất trước có dải OUI/MAC thấp hơn (0004... < a0b0...) nên vô tình thắng làm Root Bridge!',
    fixCommands: `CORE-SW(config)# spanning-tree vlan 10 root primary
! Đồng thời trên các cổng hướng xuống Switch Access có thể bật thêm spanning-tree guard root.`,
    verificationCommand: 'show spanning-tree vlan 10 (xác nhận xuất hiện "This bridge is the root")',
  },
];

export const DOMAIN2_CLI_DRILLS: CliDrill[] = [
  {
    id: 'cli-2-1',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    title: 'Cấu hình LACP Port-Channel 1 làm 802.1Q Trunk với Native VLAN 99',
    promptMode: 'SW1(config)#',
    requirements: [
      'Chọn đồng thời 2 cổng GigabitEthernet0/1 và 0/2 bằng lệnh interface range',
      'Gộp vào channel-group 1 chế độ LACP chủ động (active)',
      'Đi vào interface port-channel 1',
      'Đặt chế độ Trunk và gán Native VLAN 99',
    ],
    expectedLines: [
      'interface range gigabitEthernet 0/1 - 2',
      'channel-group 1 mode active',
      'interface port-channel 1',
      'switchport mode trunk',
      'switchport trunk native vlan 99',
    ],
    acceptableAliases: {
      'interface range gigabitEthernet 0/1 - 2': ['int range g0/1 - 2', 'int range gi0/1 - 2', 'int range g0/1-2', 'interface range g0/1-2', 'interface range gi0/1-2'],
      'interface port-channel 1': ['int po1', 'int port-channel 1', 'interface po1'],
      'switchport mode trunk': ['sw mode trunk', 'switchport mo trunk'],
      'switchport trunk native vlan 99': ['sw trunk native vlan 99'],
    },
    explanation:
      'Luôn tạo channel-group trước rồi cấu hình thuộc tính Trunk/Native VLAN trực tiếp trên interface port-channel 1 để đồng bộ xuống mọi cổng thành viên.',
  },
  {
    id: 'cli-2-2',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    title: 'Cấu hình cổng Fa0/5 cho Cisco IP Phone (VLAN 150) + PC (VLAN 10)',
    promptMode: 'SW1(config)#',
    requirements: [
      'Vào cổng FastEthernet0/5',
      'Đặt chế độ Access',
      'Gán Data VLAN 10 cho PC và Voice VLAN 150 cho IP Phone',
      'Bật PortFast cho cổng edge',
    ],
    expectedLines: [
      'interface fastEthernet 0/5',
      'switchport mode access',
      'switchport access vlan 10',
      'switchport voice vlan 150',
      'spanning-tree portfast',
    ],
    acceptableAliases: {
      'interface fastEthernet 0/5': ['int fa0/5', 'int f0/5', 'interface fa0/5'],
      'switchport mode access': ['sw mode access'],
      'switchport access vlan 10': ['sw access vlan 10'],
      'switchport voice vlan 150': ['sw voice vlan 150'],
    },
    explanation:
      'Đây là mẫu cấu hình tiêu chuẩn cho mọi bàn làm việc có điện thoại VoIP cắm nối tiếp ra máy tính.',
  },
  {
    id: 'cli-2-5',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    title: 'Bật Rapid PVST+, đặt Root Primary cho VLAN 10 và bật PortFast + BPDU Guard trên Fa0/1',
    promptMode: 'SW1(config)#',
    requirements: [
      'Chuyển sang chế độ Rapid PVST+',
      'Cấu hình SW1 làm Root Primary cho VLAN 10',
      'Vào cổng FastEthernet0/1, bật PortFast và BPDU Guard',
    ],
    expectedLines: [
      'spanning-tree mode rapid-pvst',
      'spanning-tree vlan 10 root primary',
      'interface fastEthernet 0/1',
      'spanning-tree portfast',
      'spanning-tree bpduguard enable',
    ],
    acceptableAliases: {
      'interface fastEthernet 0/1': ['int fa0/1', 'int f0/1', 'interface fa0/1'],
    },
    explanation:
      'Kết hợp Rapid PVST+ với Root Primary có chủ đích cùng PortFast + BPDU Guard trên cổng người dùng là chuẩn vận hành Layer 2 an toàn.',
  },
];

export const DOMAIN2_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-2-1-1',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    tag: '2.1 LACP',
    front: 'Cặp chế độ LACP nào ghép được EtherChannel? Cờ (P), (I), (SU) trong show etherchannel summary nghĩa là gì?',
    back: '• Ghép được: active–active và active–passive (passive–passive thất bại!).\n• (SU) = Layer 2 in use; (RU) = Layer 3 in use.\n• (P) = bundled thành công; (I) = stand-alone (chưa gộp được).',
  },
  {
    id: 'fc-2-1-2',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    tag: '2.1 Trunk & SVI',
    front: '802.1Q gắn thẻ dài mấy byte? Điều kiện để một SVI (interface vlan) lên up/up?',
    back: '• Thẻ 802.1Q dài 4 byte (TPID 0x8100 + 12-bit VLAN ID); riêng Native VLAN gửi untagged.\n• SVI lên up/up khi: VLAN tồn tại trong database, SVI đã no shutdown, và có ít nhất 1 cổng thuộc VLAN đó đang up/up STP Forwarding.',
  },
  {
    id: 'fc-2-2-1',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    tag: '2.2 PoE',
    front: 'Công suất tối đa tại cổng Switch (PSE) của 802.3af, 802.3at và 802.3bt Type 3/4? Lệnh kiểm tra PoE?',
    back: '• 802.3af (PoE): 15.4 W\n• 802.3at (PoE+): 30.0 W\n• 802.3bt: 60.0 W (Type 3) / 90.0 W (Type 4)\n• Lệnh kiểm tra: show power inline.',
  },
  {
    id: 'fc-2-3-1',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    tag: '2.3 CDP / LLDP',
    front: 'So sánh mặc định (bật/tắt) và bộ timer (Update / Holdtime) giữa CDP và LLDP trên Cisco IOS?',
    back: '• CDP (độc quyền Cisco): BẬT sẵn · 60s / 180s.\n• LLDP (IEEE 802.1AB đa hãng): TẮT sẵn (cần lldp run) · 30s / 120s.\n• Thêm từ khóa detail để xem IP quản trị và phiên bản IOS.',
  },
  {
    id: 'fc-2-4-1',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    tag: '2.4 Ping & PCAP',
    front: 'Ý nghĩa ký hiệu ping IOS (!, ., U, M, &) và khi nào cần dùng Extended Ping?',
    back: '• ! = OK | . = Timeout | U = Unreachable (thiếu route/ACL) | M = lỗi MTU | & = hết TTL (loop).\n• Extended Ping (ở mode #) dùng để ép Source IP/Interface nhằm kiểm tra route chiều về & ACL cho LAN.',
  },
  {
    id: 'fc-2-5-1',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    tag: '2.5 Rapid PVST+',
    front: 'Phân biệt nhanh BPDU Guard, Root Guard và Loop Guard về vị trí đặt và trạng thái khi vi phạm?',
    back: '• BPDU Guard: cổng Access + PortFast → nhận BPDU vào err-disabled (phải shut/no shut).\n• Root Guard: cổng DP hướng xuống Switch dưới → nhận Superior BPDU vào root-inconsistent (tự hồi phục).\n• Loop Guard: cổng RP/Altn → mất BPDU 1 chiều vào loop-inconsistent (tự hồi phục).',
  },
];
