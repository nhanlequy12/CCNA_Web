import type { QuizQuestion, TroubleshootCase, CliDrill, FlashcardItem } from './exercises';

export const STAGE0_QUIZZES: QuizQuestion[] = [
  // 0.1 Binary & Hex
  {
    id: 'q-0-1-a',
    objectiveCode: '0.1',
    domainId: 'stage-0',
    lessonSlug: '0-1-he-nhi-phan-thap-luc-phan',
    question: 'Giá trị thập phân tương ứng với octet nhị phân 11100000 là bao nhiêu?',
    options: [
      { id: 'A', text: '192', explanation: '192 là 11000000 (chỉ gồm 2 bit 1: 128 + 64), thiếu bit 32.' },
      { id: 'B', text: '224', explanation: 'Ba bit đầu bật bằng 1 ứng với trọng số 128 + 64 + 32 = 224 (chính là octet mask của /27).' },
      { id: 'C', text: '240', explanation: '240 là 11110000 (4 bit 1: 128 + 64 + 32 + 16), dư 1 bit 1.' },
      { id: 'D', text: '248', explanation: '248 là 11111000 (5 bit 1 liên tiếp).' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-0-1-b',
    objectiveCode: '0.1',
    domainId: 'stage-0',
    lessonSlug: '0-1-he-nhi-phan-thap-luc-phan',
    question: 'Số thập lục phân (Hex) 0xAC tương ứng với giá trị thập phân nào sau đây?',
    options: [
      { id: 'A', text: '162', explanation: '162 là 0xA2 (10×16 + 2), không phải 0xAC.' },
      { id: 'B', text: '170', explanation: '170 là 0xAA (10×16 + 10 = 170).' },
      { id: 'C', text: '172', explanation: 'A = 10, C = 12 → 10×16 + 12 = 172 (nhị phân 10101100). Đây cũng là octet đầu của dải Private 172.16.0.0/12.' },
      { id: 'D', text: '192', explanation: '192 là 0xC0 (12×16 + 0).' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-0-1-c',
    objectiveCode: '0.1',
    domainId: 'stage-0',
    lessonSlug: '0-1-he-nhi-phan-thap-luc-phan',
    question: 'Mỗi ký tự trong hệ thập lục phân (Hexadecimal) biểu diễn chính xác bao nhiêu bit nhị phân?',
    options: [
      { id: 'A', text: '2 bit', explanation: '2 bit chỉ biểu diễn tối đa 4 giá trị (0–3), không đủ cho 16 ký tự Hex (0–F).' },
      { id: 'B', text: '4 bit (1 nibble)', explanation: '2^4 = 16 tổ hợp (0000 đến 1111), khớp chính xác 16 ký tự từ 0 đến F.' },
      { id: 'C', text: '8 bit (1 octet)', explanation: '8 bit cần 2 ký tự Hex (ví dụ 0xFF = 11111111).' },
      { id: 'D', text: '16 bit', explanation: '16 bit cần 4 ký tự Hex (tương ứng 1 nhóm 4 ký tự Hex — gọi là hextet trong địa chỉ IPv6).' },
    ],
    correctId: 'B',
  },

  // 0.2 OSI & TCP/IP
  {
    id: 'q-0-2-a',
    objectiveCode: '0.2',
    domainId: 'stage-0',
    lessonSlug: '0-2-mo-hinh-osi-va-tcp-ip',
    question: 'Tầng nào trong mô hình OSI gắn thêm CẢ phần đầu (Header) LẪN phần đuôi (Trailer / FCS) trong quá trình đóng gói (Encapsulation)?',
    options: [
      { id: 'A', text: 'Layer 1 – Physical', explanation: 'Layer 1 chỉ chuyển đổi chuỗi bit thành tín hiệu điện/quang/RF, không gắn header hay trailer.' },
      { id: 'B', text: 'Layer 2 – Data Link', explanation: 'Ethernet ở Layer 2 gắn Ethernet Header (MAC đích/nguồn, EtherType) và FCS Trailer (4 byte kiểm tra CRC) ở cuối frame.' },
      { id: 'C', text: 'Layer 3 – Network', explanation: 'IPv4/IPv6 ở Layer 3 chỉ gắn IP Header, không gắn trailer.' },
      { id: 'D', text: 'Layer 4 – Transport', explanation: 'TCP/UDP ở Layer 4 chỉ gắn Transport Header (chứa số port nguồn/đích).' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-0-2-b',
    objectiveCode: '0.2',
    domainId: 'stage-0',
    lessonSlug: '0-2-mo-hinh-osi-va-tcp-ip',
    question: 'Thứ tự đúng tên PDU (Protocol Data Unit) đi từ Layer 4 xuống Layer 1 trong quá trình đóng gói TCP là gì?',
    options: [
      { id: 'A', text: 'Packet → Segment → Frame → Bits', explanation: 'Bị đảo ngược Layer 4 (Segment) và Layer 3 (Packet).' },
      { id: 'B', text: 'Segment → Packet → Frame → Bits', explanation: 'Chính xác: L4 = Segment (TCP), L3 = Packet (IP), L2 = Frame (Ethernet), L1 = Bits.' },
      { id: 'C', text: 'Frame → Packet → Segment → Bits', explanation: 'Đảo ngược thứ tự từ dưới lên và sai vị trí Bits.' },
      { id: 'D', text: 'Data → Frame → Packet → Bits', explanation: 'Data thuộc L5–L7 và bị ngược thứ tự Frame/Packet.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-0-2-c',
    objectiveCode: '0.2',
    domainId: 'stage-0',
    lessonSlug: '0-2-mo-hinh-osi-va-tcp-ip',
    question: 'Cặp giao thức và cổng tầng Transport nào dưới đây là CHÍNH XÁC theo chuẩn IANA?',
    options: [
      { id: 'A', text: 'SSH sử dụng UDP cổng 22', explanation: 'SSH cần truyền tin cậy có thứ tự nên dùng TCP 22, không dùng UDP.' },
      { id: 'B', text: 'Syslog sử dụng TCP cổng 161', explanation: 'Cổng UDP 161 là của SNMP Agent; Syslog tiêu chuẩn dùng UDP 514.' },
      { id: 'C', text: 'DHCPv4 sử dụng UDP cổng 67 (Server) và 68 (Client)', explanation: 'Chính xác! Client gửi từ UDP 68 tới Server UDP 67 trong quá trình DORA.' },
      { id: 'D', text: 'TFTP sử dụng TCP cổng 69', explanation: 'TFTP (Trivial FTP) là giao thức truyền file cực nhẹ chạy trên UDP 69, không phải TCP.' },
    ],
    correctId: 'C',
  },

  // 0.3 Ethernet, MAC, ARP
  {
    id: 'q-0-3-a',
    objectiveCode: '0.3',
    domainId: 'stage-0',
    lessonSlug: '0-3-ethernet-dia-chi-mac-va-arp',
    question: 'Khi một Switch Layer 2 nhận một Ethernet Frame từ cổng Fa0/1, nó thực hiện học (learn) và tra cứu chuyển tiếp (forward) theo cặp địa chỉ nào?',
    options: [
      { id: 'A', text: 'Học bằng Destination MAC, chuyển tiếp bằng Source MAC', explanation: 'Hoàn toàn ngược! Destination MAC chưa chắc nằm ở cổng vừa nhận vào.' },
      { id: 'B', text: 'Học bằng Source MAC, chuyển tiếp bằng Destination MAC', explanation: 'Chính xác! Frame đi vào Fa0/1 mang Source MAC của thiết bị ở đầu dây đó nên Switch ghi vào bảng MAC, rồi tra Destination MAC để quyết định đẩy ra cổng nào.' },
      { id: 'C', text: 'Học bằng Source IP, chuyển tiếp bằng Destination IP', explanation: 'Switch Layer 2 thuần không xử lý IP để chuyển mạch frame trong cùng VLAN.' },
      { id: 'D', text: 'Chỉ học MAC khi nhận gói tin Broadcast', explanation: 'Switch học Source MAC từ MỌI frame hợp lệ đi vào cổng (unicast, multicast hay broadcast).' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-0-3-b',
    objectiveCode: '0.3',
    domainId: 'stage-0',
    lessonSlug: '0-3-ethernet-dia-chi-mac-va-arp',
    question: 'Kiểu gửi (Unicast hay Broadcast) của gói tin ARP Request và ARP Reply lần lượt là gì?',
    options: [
      { id: 'A', text: 'ARP Request là Unicast; ARP Reply là Broadcast', explanation: 'Ngược lại! Lúc gửi Request, máy nguồn chưa biết MAC đích nên không thể gửi Unicast.' },
      { id: 'B', text: 'Cả ARP Request và ARP Reply đều là Broadcast', explanation: 'ARP Reply không cần gửi Broadcast vì máy đích đã biết rõ MAC nguồn từ gói Request trước đó.' },
      { id: 'C', text: 'ARP Request là Broadcast (FFFF.FFFF.FFFF); ARP Reply là Unicast', explanation: 'Chính xác! Request hỏi cả mạng LAN ai giữ IP đích; máy khớp IP trả lời thẳng (Unicast) về MAC của người hỏi.' },
      { id: 'D', text: 'Cả hai đều là Multicast', explanation: 'ARP (IPv4) dùng Broadcast ở Request, khác với NDP của IPv6 dùng Multicast.' },
    ],
    correctId: 'C',
  },

  // 0.4 IP & Default Gateway
  {
    id: 'q-0-4-a',
    objectiveCode: '0.4',
    domainId: 'stage-0',
    lessonSlug: '0-4-dia-chi-ip-va-default-gateway',
    question: 'PC-A (192.168.10.10/24, Gateway 192.168.10.1) gửi gói ping tới Web Server (8.8.8.8). Khi frame rời khỏi card mạng của PC-A, địa chỉ IP đích và MAC đích trong gói tin lần lượt là gì?',
    options: [
      { id: 'A', text: 'Dst IP = 192.168.10.1; Dst MAC = MAC của 8.8.8.8', explanation: 'Sai hoàn toàn: Dst IP luôn giữ đích cuối cùng (8.8.8.8), và PC-A không bao giờ biết MAC của 8.8.8.8 ngoài Internet.' },
      { id: 'B', text: 'Dst IP = 8.8.8.8; Dst MAC = MAC của Default Gateway (192.168.10.1)', explanation: 'Chính xác! Layer 3 hướng tới đích cuối (end-to-end = 8.8.8.8), còn Layer 2 hướng tới bước nhảy kế tiếp trong LAN (hop-by-hop = Router Gateway).' },
      { id: 'C', text: 'Dst IP = 8.8.8.8; Dst MAC = FFFF.FFFF.FFFF', explanation: 'Gói ICMP ping không gửi dưới dạng Broadcast MAC.' },
      { id: 'D', text: 'Dst IP = 192.168.10.1; Dst MAC = MAC của Default Gateway', explanation: 'Nếu Dst IP là 192.168.10.1 thì Router sẽ tưởng bạn đang ping chính nó chứ không định tuyến tới 8.8.8.8.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-0-4-b',
    objectiveCode: '0.4',
    domainId: 'stage-0',
    lessonSlug: '0-4-dia-chi-ip-va-default-gateway',
    question: 'Cổng GigabitEthernet0/0 trên Router Cisco mới mở hộp chưa cấu hình sẽ hiển thị Status và Protocol là gì trong lệnh show ip interface brief?',
    options: [
      { id: 'A', text: 'up / up', explanation: 'Cổng Router mặc định bị tắt hành chính, không tự lên up/up.' },
      { id: 'B', text: 'down / down', explanation: 'down/down là cổng đã no shutdown nhưng chưa cắm cáp hoặc đầu bên kia tắt.' },
      { id: 'C', text: 'administratively down / down', explanation: 'Chính xác! Cổng Router Cisco mặc định có lệnh shutdown cho tới khi quản trị viên cấu hình no shutdown.' },
      { id: 'D', text: 'up / down', explanation: 'up/down xảy ra khi Layer 1 đã có tín hiệu nhưng Layer 2 (ví dụ đóng gói/keepalive) gặp lỗi.' },
    ],
    correctId: 'C',
  },

  // 0.5 Cabling & Devices
  {
    id: 'q-0-5-a',
    objectiveCode: '0.5',
    domainId: 'stage-0',
    lessonSlug: '0-5-cap-mang-va-thiet-bi-mang',
    question: 'Bạn cần nối hai tòa nhà cách nhau 1.200 mét ở tốc độ 1 Gbps bằng cáp mạng không bị nhiễu điện từ. Loại cáp nào phù hợp?',
    options: [
      { id: 'A', text: 'Cáp đồng UTP Cat6a', explanation: 'Cáp đồng UTP tối đa chỉ đạt 100 mét theo chuẩn IEEE 802.3 và có thể bị ảnh hưởng bởi EMI.' },
      { id: 'B', text: 'Cáp quang Multi-Mode (MMF) chuẩn 1000BASE-SX', explanation: '1000BASE-SX trên MMF chỉ đạt tối đa ~550 mét, không đủ cho cự ly 1.200 mét.' },
      { id: 'C', text: 'Cáp quang Single-Mode (SMF) chuẩn 1000BASE-LX', explanation: 'Chính xác! SMF lõi ~9 µm dùng nguồn Laser truyền dễ dàng từ vài km đến 5–10 km và miễn nhiễm EMI.' },
      { id: 'D', text: 'Cáp đồng Crossover Cat5e', explanation: 'Cat5e giới hạn 100 mét, không thể kéo 1.200 mét.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-0-5-b',
    objectiveCode: '0.5',
    domainId: 'stage-0',
    lessonSlug: '0-5-cap-mang-va-thiet-bi-mang',
    question: 'Một Switch Layer 2 có 24 cổng (chưa chia VLAN, tất cả đều thuộc VLAN 1) cắm 24 máy tính hoạt động ở Full-Duplex. Sơ đồ này có bao nhiêu Collision Domain và bao nhiêu Broadcast Domain?',
    options: [
      { id: 'A', text: '1 Collision Domain và 24 Broadcast Domain', explanation: 'Nhầm ngược tính chất giữa Collision Domain và Broadcast Domain.' },
      { id: 'B', text: '24 Collision Domain và 1 Broadcast Domain', explanation: 'Chính xác! Mỗi cổng Switch là một Collision Domain độc lập (24), còn tất cả cổng cùng VLAN 1 thuộc chung 1 Broadcast Domain.' },
      { id: 'C', text: '1 Collision Domain và 1 Broadcast Domain', explanation: 'Đây là đặc điểm của Hub, không phải Switch.' },
      { id: 'D', text: '24 Collision Domain và 24 Broadcast Domain', explanation: 'Chỉ Router (hoặc 24 VLAN khác nhau) mới tạo ra 24 Broadcast Domain.' },
    ],
    correctId: 'B',
  },

  // 0.6 Cisco CLI
  {
    id: 'q-0-6-a',
    objectiveCode: '0.6',
    domainId: 'stage-0',
    lessonSlug: '0-6-cach-doc-va-thao-tac-cisco-cli',
    question: 'Kỹ sư cấu hình xong Switch trong 30 phút nhưng đột ngột mất điện, khi bật lại toàn bộ cấu hình biến mất về mặc định. Nguyên nhân là gì?',
    options: [
      { id: 'A', text: 'Chưa gõ lệnh no shutdown', explanation: 'no shutdown chỉ bật cổng, không liên quan đến việc lưu cấu hình qua lần mất điện.' },
      { id: 'B', text: 'Chưa lưu running-config (RAM) sang startup-config (NVRAM)', explanation: 'Chính xác! Mọi lệnh gõ chỉ nằm trong RAM (mất khi mất điện) cho tới khi chạy copy running-config startup-config (hoặc wr).' },
      { id: 'C', text: 'Thiếu lệnh service password-encryption', explanation: 'Lệnh này chỉ che mật khẩu plain-text, không lưu file cấu hình.' },
      { id: 'D', text: 'Dùng dây Console sai tốc độ 9600 bps', explanation: 'Nếu sai tốc độ 9600 bps thì ngay từ đầu đã không gõ được cấu hình.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-0-6-b',
    objectiveCode: '0.6',
    domainId: 'stage-0',
    lessonSlug: '0-6-cach-doc-va-thao-tac-cisco-cli',
    question: 'Khi đang ở dấu nhắc R1(config-if)#, bạn muốn xem nhanh bảng show ip interface brief mà KHÔNG thoát khỏi chế độ cấu hình cổng. Lệnh nào đúng?',
    options: [
      { id: 'A', text: 'show ip interface brief', explanation: 'Gõ trực tiếp show ở mode (config-if)# sẽ báo lỗi % Invalid input detected.' },
      { id: 'B', text: 'do show ip interface brief', explanation: 'Chính xác! Tiền tố do cho phép thực thi các lệnh Privileged EXEC từ bất kỳ sub-mode cấu hình nào.' },
      { id: 'C', text: 'enable show ip interface brief', explanation: 'Lệnh enable chỉ dùng ở User EXEC (>) để nâng quyền lên Privileged EXEC (#), không dùng làm tiền tố trước show.' },
      { id: 'D', text: 'exec show ip interface brief', explanation: 'Cisco IOS không có từ khóa exec để chạy lệnh show từ config mode.' },
    ],
    correctId: 'B',
  },
];

export const STAGE0_TROUBLESHOOT: TroubleshootCase[] = [
  {
    id: 'ts-0-2',
    objectiveCode: '0.2',
    domainId: 'stage-0',
    lessonSlug: '0-2-mo-hinh-osi-va-tcp-ip',
    title: 'Đọc kết quả netstat / Wireshark để xác định trạng thái phiên TCP & tầng lỗi',
    scenario:
      'Người dùng PC1 (192.168.1.15) không truy cập được trang quản trị nội bộ tại 10.10.20.50:443. Khi kiểm tra bằng netstat -ano trên Windows và bắt gói Wireshark, bạn thu được kết quả sau.',
    commandUsed: 'netstat -ano + Wireshark (tcp.port == 443)',
    showOutput: `Proto  Local Address          Foreign Address        State           PID
TCP    192.168.1.15:54102     10.10.20.50:443        SYN_SENT        6124

# Wireshark capture:
No.  Source         Destination    Protocol  Info
1    192.168.1.15   10.10.20.50    TCP       54102 -> 443 [SYN] Seq=0
2    192.168.1.15   10.10.20.50    TCP       [TCP Retransmission] 54102 -> 443 [SYN] Seq=0`,
    questionPrompt: 'Trạng thái SYN_SENT và việc chỉ thấy [SYN] lặp lại mà không có [SYN, ACK] cho biết quá trình bắt tay 3 bước TCP bị kẹt ở đâu và nên kiểm tra những yếu tố nào?',
    hint: 'Nhớ 3 bước bắt tay TCP: SYN (Client) → SYN-ACK (Server) → ACK (Client).',
    rootCause:
      'Client đã gửi gói SYN (Layer 4, TCP cổng đích 443) đi nhưng KHÔNG nhận được gói SYN-ACK trả về từ máy chủ 10.10.20.50. Nguyên nhân có thể do Firewall/ACL chặn cổng TCP 443, máy chủ 10.10.20.50 chưa bật dịch vụ web trên cổng 443, hoặc mất đường định tuyến chiều đi/chiều về.',
    fixCommands: `! Bước 1: Kiểm tra thông mạch Layer 3 tới IP máy chủ:
! C:\\> ping 10.10.20.50
! Bước 2: Nếu ping thông nhưng TCP 443 vẫn SYN_SENT → kiểm tra Firewall trên máy chủ hoặc ACL trên Router/Firewall cho phép TCP port 443.`,
    verificationCommand: 'netstat -ano (kỳ vọng thấy trạng thái ESTABLISHED)',
  },
  {
    id: 'ts-0-3',
    objectiveCode: '0.3',
    domainId: 'stage-0',
    lessonSlug: '0-3-ethernet-dia-chi-mac-va-arp',
    title: 'Tại sao bảng MAC Switch thiếu PC3 dù đèn cổng vẫn xanh?',
    scenario:
      'Trên Switch SW1 có 3 máy tính PC1 (Fa0/1), PC2 (Fa0/2) và PC3 (Fa0/3) đều sáng đèn xanh. PC1 vừa ping thành công PC2. Quản trị viên kiểm tra bảng MAC của SW1 nhưng không thấy địa chỉ MAC của PC3.',
    commandUsed: 'show mac address-table dynamic',
    showOutput: `SW1# show mac address-table dynamic
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
   1    0050.7966.1111    DYNAMIC     Fa0/1
   1    0050.7966.2222    DYNAMIC     Fa0/2
Total Mac Addresses for this criterion: 2`,
    questionPrompt: 'Đây có phải lỗi phần cứng cổng Fa0/3 không? Giải thích nguyên nhân và cách kiểm chứng.',
    hint: 'Nhớ lại nguyên tắc học địa chỉ MAC của Switch: Switch học từ trường nào trong frame và khi nào?',
    rootCause:
      'KHÔNG phải lỗi! Switch chỉ học Source MAC khi nhận được một frame gửi từ cổng Fa0/3 đi vào. Khi PC1 ping PC2, PC3 có nhận ARP Request broadcast nhưng bỏ qua và không phát bất kỳ frame nào ra ngoài (hoặc mục cũ đã quá 300 giây aging timer).',
    fixCommands: `! Từ PC3 gửi một lệnh ping bất kỳ tới PC1 hoặc Gateway:
! C:\\> ping 192.168.1.10
! Sau đó kiểm tra lại trên Switch:
SW1# show mac address-table dynamic`,
    verificationCommand: 'show mac address-table interface fa0/3',
  },
  {
    id: 'ts-0-4',
    objectiveCode: '0.4',
    domainId: 'stage-0',
    lessonSlug: '0-4-dia-chi-ip-va-default-gateway',
    title: 'LAN A không ping sang được LAN B dù đã cấu hình IP trên Router R1',
    scenario:
      'Kỹ sư vừa cấu hình IP cho cả hai cổng G0/0 và G0/1 của Router R1 để nối LAN A (192.168.10.0/24) với LAN B (192.168.20.0/24). Tuy nhiên PC-A không ping được cả Default Gateway 192.168.10.1 lẫn PC-B.',
    commandUsed: 'show ip interface brief',
    showOutput: `R1# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     192.168.10.1    YES manual administratively down down
GigabitEthernet0/1     192.168.20.1    YES manual up                    up
Vlan1                  unassigned      YES unset  administratively down down`,
    questionPrompt: 'Dòng nào trong output chỉ ra lỗi và cần chạy chuỗi lệnh gì để khắc phục?',
    hint: 'So sánh cột Status của GigabitEthernet0/0 và GigabitEthernet0/1.',
    rootCause:
      'Cổng GigabitEthernet0/0 đang ở trạng thái administratively down / down vì kỹ sư đã đặt IP nhưng quên chạy lệnh no shutdown.',
    fixCommands: `R1# configure terminal
R1(config)# interface gigabitEthernet 0/0
R1(config-if)# no shutdown
R1(config-if)# end`,
    verificationCommand: 'show ip interface brief',
  },
  {
    id: 'ts-0-5',
    objectiveCode: '0.5',
    domainId: 'stage-0',
    lessonSlug: '0-5-cap-mang-va-thiet-bi-mang',
    title: 'Phân tích topology cáp: Cổng quang Uplink giữa hai tòa nhà báo notconnect',
    scenario:
      'Kỹ thuật viên vừa kéo cáp nối từ Switch tầng 1 tòa nhà A (SW-A Gi0/1) sang tòa nhà B cách nhau 800 mét. Trên SW-A, lệnh show interfaces status cho kết quả như dưới đây.',
    commandUsed: 'show interfaces status',
    showOutput: `SW-A# show interfaces status
Port      Name               Status       Vlan       Duplex  Speed Type
Fa0/1     PC-NhanVien        connected    1          a-full  a-100 10/100BaseTX
Gi0/1     Uplink-ToaNhaB     notconnect   1            auto   auto 1000BaseSX SFP`,
    questionPrompt: 'Chỉ ra sai sót về lựa chọn chuẩn module quang / loại cáp đối với khoảng cách 800 mét và cách khắc phục.',
    hint: 'Xem cột Type của cổng Gi0/1 (1000BaseSX SFP là chuẩn MMF hay SMF, cự ly tối đa bao nhiêu mét?).',
    rootCause:
      'Cổng Gi0/1 đang lắp module quang 1000BASE-SX (dùng cáp Multi-Mode MMF, cự ly tối đa chỉ 550 mét với cáp OM2/OM3/OM4) nên KHÔNG đáp ứng được khoảng cách 800 mét giữa hai tòa nhà (và cũng cần kiểm tra xem có cắm ngược cặp TX/RX hay không).',
    fixCommands: `! Thay cả hai đầu bằng cặp module quang Single-Mode 1000BASE-LX (chuẩn IEEE tới 5 km, Cisco LX/LH tới 10 km) cùng dây cáp quang Single-Mode (vỏ vàng, lõi ~9 µm).
! Đảm bảo sợi TX bên này cắm vào cổng RX bên kia, rồi kiểm tra lại:`,
    verificationCommand: 'show interfaces status',
  },
  {
    id: 'ts-0-6',
    objectiveCode: '0.6',
    domainId: 'stage-0',
    lessonSlug: '0-6-cach-doc-va-thao-tac-cisco-cli',
    title: 'Lệnh cấu hình IP bị báo lỗi % Invalid input detected',
    scenario:
      'Một bạn mới học muốn đặt IP 10.0.0.1/24 cho cổng G0/0 của Router R1 nhưng IOS báo lỗi liên tiếp.',
    commandUsed: 'Cấu hình trực tiếp trên CLI',
    showOutput: `R1# configure terminal
Enter configuration commands, one per line.  End with CNTL/Z.
R1(config)# ip address 10.0.0.1 255.255.255.0
               ^
% Invalid input detected at '^' marker.`,
    questionPrompt: 'Vì sao IOS đặt dấu mũi tên ^ ngay chữ address và cần sửa thế nào?',
    hint: 'Quan sát dấu nhắc R1(config)# — đang thiếu bước đi vào một sub-mode.',
    rootCause:
      'Người dùng đang đứng ở Global Configuration Mode R1(config)# chứ chưa đi vào Interface Configuration Mode R1(config-if)# của cổng GigabitEthernet0/0.',
    fixCommands: `R1(config)# interface gigabitEthernet 0/0
R1(config-if)# ip address 10.0.0.1 255.255.255.0
R1(config-if)# no shutdown`,
    verificationCommand: 'do show ip interface brief',
  },
];

export const STAGE0_CLI_DRILLS: CliDrill[] = [
  {
    id: 'cli-0-4',
    objectiveCode: '0.4',
    domainId: 'stage-0',
    lessonSlug: '0-4-dia-chi-ip-va-default-gateway',
    title: 'Cấu hình địa chỉ IP và bật cổng G0/0 trên Router R1',
    promptMode: 'R1(config)#',
    requirements: [
      'Đi vào chế độ cấu hình cổng GigabitEthernet0/0',
      'Gán địa chỉ IP 192.168.10.1 với Subnet Mask /24 (255.255.255.0)',
      'Bật cổng lên (không còn administratively down)',
    ],
    expectedLines: [
      'interface gigabitEthernet 0/0',
      'ip address 192.168.10.1 255.255.255.0',
      'no shutdown',
    ],
    acceptableAliases: {
      'interface gigabitEthernet 0/0': ['int g0/0', 'int gi0/0', 'interface g0/0', 'interface gi0/0', 'interface gigabitethernet0/0'],
      'ip address 192.168.10.1 255.255.255.0': ['ip add 192.168.10.1 255.255.255.0'],
      'no shutdown': ['no shut'],
    },
    explanation:
      'Trên Cisco IOS có thể viết tắt miễn không gây mơ hồ (ví dụ int g0/0, ip add, no shut). Sau khi no shutdown, cổng chuyển lên up/up nếu đầu dây bên kia đã kết nối.',
  },
  {
    id: 'cli-0-6',
    objectiveCode: '0.6',
    domainId: 'stage-0',
    lessonSlug: '0-6-cach-doc-va-thao-tac-cisco-cli',
    title: 'Thiết lập cơ bản bảo mật ban đầu cho Switch',
    promptMode: 'Switch(config)#',
    requirements: [
      'Đổi tên thiết bị thành SW1',
      'Tắt tính năng tự tra DNS khi gõ nhầm lệnh',
      'Đặt mật khẩu băm mạnh vào mode Privileged EXEC là Cisco123',
      'Mã hóa các mật khẩu plain-text trong file cấu hình',
    ],
    expectedLines: [
      'hostname SW1',
      'no ip domain-lookup',
      'enable secret Cisco123',
      'service password-encryption',
    ],
    acceptableAliases: {
      'no ip domain-lookup': ['no ip domain lookup'],
      'service password-encryption': ['service password-e', 'serv password-e'],
    },
    explanation:
      'Đây là 4 lệnh cơ bản hầu như luôn gõ đầu tiên trong mọi bài lab CCNA để tránh treo CLI, đặt tên rõ ràng và bảo vệ mật khẩu.',
  },
];

export const STAGE0_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-0-1-1',
    objectiveCode: '0.1',
    domainId: 'stage-0',
    lessonSlug: '0-1-he-nhi-phan-thap-luc-phan',
    tag: 'Nhị phân',
    front: 'Liệt kê 9 giá trị thập phân hợp lệ của một octet trong Subnet Mask?',
    back: '0, 128, 192, 224, 240, 248, 252, 254, 255\n(tương ứng từ 0 đến 8 bit 1 liên tiếp từ trái sang phải).',
  },
  {
    id: 'fc-0-1-2',
    objectiveCode: '0.1',
    domainId: 'stage-0',
    lessonSlug: '0-1-he-nhi-phan-thap-luc-phan',
    tag: 'Hexadecimal',
    front: '1 ký tự Hex bằng bao nhiêu bit? Địa chỉ MAC và IPv6 dài bao nhiêu bit & bao nhiêu ký tự Hex?',
    back: '1 ký tự Hex = 4 bit (1 nibble).\n• MAC = 48 bit = 12 ký tự Hex.\n• IPv6 = 128 bit = 32 ký tự Hex.',
  },
  {
    id: 'fc-0-2-1',
    objectiveCode: '0.2',
    domainId: 'stage-0',
    lessonSlug: '0-2-mo-hinh-osi-va-tcp-ip',
    tag: 'OSI / PDU',
    front: 'Tên PDU tại Layer 4, Layer 3, Layer 2 và Layer 1 là gì? Tầng nào duy nhất gắn cả Header và Trailer?',
    back: '• L4: Segment (TCP) / Datagram (UDP)\n• L3: Packet\n• L2: Frame (duy nhất gắn cả Header + FCS Trailer)\n• L1: Bits',
  },
  {
    id: 'fc-0-2-2',
    objectiveCode: '0.2',
    domainId: 'stage-0',
    lessonSlug: '0-2-mo-hinh-osi-va-tcp-ip',
    tag: 'Port chuẩn',
    front: 'Số cổng & giao thức Transport của SSH, DNS, DHCPv4, HTTPS, SNMP và Syslog?',
    back: '• SSH: TCP 22\n• DNS: UDP/TCP 53\n• DHCPv4: UDP 67 (Server) / 68 (Client)\n• HTTPS: TCP 443\n• SNMP: UDP 161 / 162\n• Syslog: UDP 514',
  },
  {
    id: 'fc-0-3-1',
    objectiveCode: '0.3',
    domainId: 'stage-0',
    lessonSlug: '0-3-ethernet-dia-chi-mac-va-arp',
    tag: 'Switching',
    front: 'Switch Layer 2 học bằng trường nào, chuyển tiếp theo trường nào, và aging timer mặc định của MAC động là bao lâu?',
    back: '• Học (Learn) từ Source MAC.\n• Chuyển tiếp (Forward/Flood) theo Destination MAC.\n• Aging timer mặc định trên Cisco Catalyst: 300 giây (5 phút).',
  },
  {
    id: 'fc-0-3-2',
    objectiveCode: '0.3',
    domainId: 'stage-0',
    lessonSlug: '0-3-ethernet-dia-chi-mac-va-arp',
    tag: 'ARP',
    front: 'ARP Request và ARP Reply được gửi theo phương thức nào (Unicast / Broadcast)?',
    back: '• ARP Request: Broadcast Layer 2 (FFFF.FFFF.FFFF).\n• ARP Reply: Unicast thẳng về MAC của máy hỏi.',
  },
  {
    id: 'fc-0-4-1',
    objectiveCode: '0.4',
    domainId: 'stage-0',
    lessonSlug: '0-4-dia-chi-ip-va-default-gateway',
    tag: 'Default Gateway',
    front: 'Khi gửi gói tin ra ngoài subnet, địa chỉ IP đích và MAC đích của frame rời khỏi PC mang giá trị gì?',
    back: '• Dst IP = IP của máy đích cuối cùng (end-to-end).\n• Dst MAC = MAC của cổng Default Gateway trên Router (hop-by-hop).',
  },
  {
    id: 'fc-0-5-1',
    objectiveCode: '0.5',
    domainId: 'stage-0',
    lessonSlug: '0-5-cap-mang-va-thiet-bi-mang',
    tag: 'Cáp mạng',
    front: 'Giới hạn cự ly cáp đồng UTP là bao nhiêu mét? 100BASE-TX và 1000BASE-T dùng mấy cặp dây?',
    back: '• Cự ly tối đa cáp đồng Ethernet: 100 mét.\n• 100BASE-TX: dùng 2 cặp (chân 1-2 & 3-6).\n• 1000BASE-T: bắt buộc dùng cả 4 cặp (8 sợi).',
  },
  {
    id: 'fc-0-5-2',
    objectiveCode: '0.5',
    domainId: 'stage-0',
    lessonSlug: '0-5-cap-mang-va-thiet-bi-mang',
    tag: 'Cáp quang',
    front: 'So sánh nhanh đường kính lõi và nguồn sáng của MMF (Multi-Mode) vs SMF (Single-Mode)?',
    back: '• MMF: lõi lớn (50 / 62.5 µm), nguồn LED/VCSEL, cự ly vài trăm mét.\n• SMF: lõi rất nhỏ (~9 µm), nguồn Laser, cự ly nhiều km.',
  },
  {
    id: 'fc-0-6-1',
    objectiveCode: '0.6',
    domainId: 'stage-0',
    lessonSlug: '0-6-cach-doc-va-thao-tac-cisco-cli',
    tag: 'Cisco CLI',
    front: 'Thông số cổng Console chuẩn Cisco là gì? Lệnh nào lưu cấu hình từ RAM xuống NVRAM?',
    back: '• Console chuẩn Cisco: 9600 bps, 8 data bits, Parity None, 1 stop bit, Flow Control None (9600-8-N-1).\n• Lưu cấu hình: copy running-config startup-config (ở mode #).',
  },
];
