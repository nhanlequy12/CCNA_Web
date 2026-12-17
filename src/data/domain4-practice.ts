import type { QuizQuestion, TroubleshootCase, CliDrill, FlashcardItem } from './exercises';

export const DOMAIN4_QUIZZES: QuizQuestion[] = [
  // 4.1 AAA (TACACS+ & RADIUS)
  {
    id: 'q-4-1-a',
    objectiveCode: '4.1',
    domainId: 'domain-4',
    lessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
    question: 'Cặp đặc điểm nào mô tả CHÍNH XÁC giao thức TACACS+ so với RADIUS trong quản trị thiết bị Cisco?',
    options: [
      { id: 'A', text: 'TACACS+ dùng UDP 1812/1813 và chỉ mã hóa trường mật khẩu', explanation: 'Đây là đặc điểm của RADIUS, không phải TACACS+.' },
      { id: 'B', text: 'TACACS+ dùng TCP port 49, mã hóa toàn bộ phần thân gói tin và tách riêng Authentication, Authorization, Accounting', explanation: 'Chính xác! Nhờ tách riêng Authorization nên TACACS+ phân quyền chi tiết tới từng câu lệnh CLI và phù hợp nhất cho quản trị thiết bị mạng.' },
      { id: 'C', text: 'TACACS+ gộp Authentication và Authorization làm một nên không thể phân quyền theo từng lệnh CLI', explanation: 'Ngược lại! Chính RADIUS mới gộp Authentication và Authorization.' },
      { id: 'D', text: 'TACACS+ chạy trên UDP port 49 để giảm độ trễ bắt tay', explanation: 'TACACS+ chạy trên TCP port 49 (hướng kết nối, tin cậy), không phải UDP.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-4-1-b',
    objectiveCode: '4.1',
    domainId: 'domain-4',
    lessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
    question: 'Router R1 có lệnh `aaa authentication login default group TACACS_GRP local`. Máy chủ TACACS+ vẫn đang hoạt động bình thường nhưng kỹ sư gõ sai mật khẩu. Điều gì xảy ra tiếp theo?',
    options: [
      { id: 'A', text: 'Router tự động kiểm tra tiếp cơ sở dữ liệu tài khoản local trên Router', explanation: 'Sai bẫy kinh điển! Phương thức dự phòng local KHÔNG chạy khi máy chủ AAA vẫn phản hồi REJECT.' },
      { id: 'B', text: 'Router cho phép vào thẳng User EXEC Mode không cần mật khẩu', explanation: 'Không bao giờ có chuyện bỏ qua xác thực khi sai mật khẩu.' },
      { id: 'C', text: 'Router tự động tắt aaa new-model', explanation: 'Router không bao giờ tự thay đổi cấu hình AAA.' },
      { id: 'D', text: 'Router từ chối đăng nhập (Authentication Failed) và KHÔNG fallback sang tài khoản local', explanation: 'Chính xác! Cơ chế fallback local chỉ được kích hoạt khi máy chủ AAA không phản hồi (unreachable / timeout).' },
    ],
    correctId: 'D',
  },

  // 4.2 SFTP / SCP
  {
    id: 'q-4-2-a',
    objectiveCode: '4.2',
    domainId: 'domain-4',
    lessonSlug: '4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp',
    question: 'Cổng truyền tải nào được sử dụng bởi cả hai giao thức SCP và SFTP khi sao lưu cấu hình hoặc nâng cấp ảnh IOS XE an toàn?',
    options: [
      { id: 'A', text: 'UDP port 69', explanation: 'UDP 69 là cổng của TFTP (không mã hóa, không xác thực).' },
      { id: 'B', text: 'TCP port 20 và 21', explanation: 'TCP 20/21 là cổng của FTP truyền thống (chữ rõ, không mã hóa).' },
      { id: 'C', text: 'TCP port 22', explanation: 'Chính xác! Cả SCP và SFTP đều chạy trên nền đường hầm mã hóa SSH (TCP port 22).' },
      { id: 'D', text: 'TCP port 990', explanation: 'TCP 990 là cổng của FTPS (FTP over TLS/SSL), khác với SFTP.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-4-2-b',
    objectiveCode: '4.2',
    domainId: 'domain-4',
    lessonSlug: '4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp',
    question: 'Sau khi dùng `copy sftp: flash:` tải xong ảnh IOS XE mới vào bộ nhớ thiết bị, bước kiểm tra nào BẮT BUỘC làm trước khi đặt `boot system` và `reload` để đảm bảo tệp không bị lỗi bit?',
    options: [
      { id: 'A', text: 'Chạy `verify /sha512` (hoặc `verify /md5`) để đối chiếu mã băm với giá trị Cisco công bố', explanation: 'Chính xác! Xác minh hàm băm đảm bảo ảnh phần mềm toàn vẹn 100%, tránh hỏng boot rơi vào chế độ ROMMON.' },
      { id: 'B', text: 'Chạy `erase startup-config` ngay lập tức', explanation: 'Xóa startup-config sẽ làm mất sạch cấu hình đang chạy của Router.' },
      { id: 'C', text: 'Tắt `ip ssh version 2` để tăng tốc khởi động', explanation: 'Tắt SSH không liên quan đến kiểm tra toàn vẹn tệp và gây mất an toàn.' },
      { id: 'D', text: 'Chạy `clear counters` trên tất cả cổng', explanation: 'Xóa bộ đếm interface không kiểm tra tính toàn vẹn của tệp ảnh trong flash.' },
    ],
    correctId: 'A',
  },

  // 4.3 NAT / PAT
  {
    id: 'q-4-3-a',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    question: 'PC1 có IP Private 192.168.10.25 gửi gói tin ra máy chủ web 93.184.216.34; Router R1 dịch địa chỉ nguồn thành IP Public 203.0.113.1. Trong thuật ngữ NAT của Cisco, 203.0.113.1 được gọi là gì?',
    options: [
      { id: 'A', text: 'Inside Local', explanation: 'Inside Local là IP Private thật của PC1 (192.168.10.25).' },
      { id: 'B', text: 'Inside Global', explanation: 'Chính xác! Inside Global là địa chỉ Public đại diện cho thiết bị nội bộ (Inside) khi nhìn từ bên ngoài Internet (Global).' },
      { id: 'C', text: 'Outside Local', explanation: 'Outside Local đại diện cho thiết bị bên ngoài (93.184.216.34) khi nhìn từ mạng nội bộ.' },
      { id: 'D', text: 'Outside Global', explanation: 'Outside Global là địa chỉ Public thật của máy chủ đích (93.184.216.34).' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-4-3-b',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    question: 'Công ty có 150 máy tính dùng IP Private 192.168.10.0/24 nhưng nhà mạng ISP chỉ cấp DUY NHẤT 1 IP Public gắn trên cổng GigabitEthernet0/0/1 của Router. Lệnh nào cấu hình đúng để cả 150 máy cùng ra Internet?',
    options: [
      { id: 'A', text: 'ip nat inside source static 192.168.10.0 203.0.113.1', explanation: 'Static NAT chỉ ánh xạ 1-đổi-1 cho một host đơn lẻ, không dùng cho cả 150 máy.' },
      { id: 'B', text: 'ip nat inside source list 1 interface gigabitEthernet 0/0/1', explanation: 'Thiếu từ khóa overload nên chỉ 1 máy đầu tiên ra được Internet!' },
      { id: 'C', text: 'ip nat inside source list 1 interface gigabitEthernet 0/0/1 overload', explanation: 'Chính xác! Từ khóa overload kích hoạt PAT, phân biệt hàng nghìn kết nối của 150 máy bằng số cổng nguồn TCP/UDP duy nhất.' },
      { id: 'D', text: 'ip nat outside source list 1 interface gigabitEthernet 0/0/1 overload', explanation: 'Sai hướng: dịch IP nguồn từ mạng nội bộ ra Internet dùng ip nat inside source.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-4-3-c',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    question: 'Trong output `show ip nat translations` dưới đây, mục nào là cấu hình Static NAT?',
    codeSnippet: `Pro  Inside global       Inside local        Outside local       Outside global
tcp  203.0.113.1:51200   192.168.10.12:51200 8.8.8.8:443         8.8.8.8:443
---  203.0.113.5         192.168.10.50       ---                 ---`,
    options: [
      { id: 'A', text: 'Dòng 2 (192.168.10.50 ↔ 203.0.113.5)', explanation: 'Chính xác! Bản ghi Static NAT hiển thị Pro = --- và tồn tại cố định ánh xạ 1-1 giữa 192.168.10.50 và 203.0.113.5.' },
      { id: 'B', text: 'Dòng 1 (192.168.10.12:51200 ↔ 203.0.113.1:51200)', explanation: 'Dòng 1 có giao thức tcp kèm số port và Outside address cụ thể — đây là phiên PAT động.' },
      { id: 'C', text: 'Cả hai dòng đều là Static NAT', explanation: 'Dòng 1 là PAT (Overload), không phải Static NAT.' },
      { id: 'D', text: 'Không có dòng nào là Static NAT', explanation: 'Dòng 2 chính là bản ghi Static NAT thường trực.' },
    ],
    correctId: 'A',
  },

  // 4.4 DNS Records
  {
    id: 'q-4-4-a',
    objectiveCode: '4.4',
    domainId: 'domain-4',
    lessonSlug: '4-4-chan-doan-ban-ghi-dns',
    question: 'Miền `company.vn` có hai bản ghi MX: `10 mail-hcm.company.vn` và `20 mail-hn.company.vn`. Máy chủ gửi email từ Internet sẽ ưu tiên gửi thư tới máy chủ nào trước?',
    options: [
      { id: 'A', text: 'mail-hn.company.vn vì giá trị 20 lớn hơn 10', explanation: 'Bẫy phổ biến! Trong bản ghi MX, số Preference NHỎ HƠN mới có độ ưu tiên CAO HƠN.' },
      { id: 'B', text: 'Chia đều 50/50 ngay từ đầu vì cả hai đều là MX', explanation: 'Chỉ chia tải (round-robin) khi hai bản ghi MX có CÙNG số Preference.' },
      { id: 'C', text: 'Không gửi được vì một tên miền chỉ được phép có 1 bản ghi MX', explanation: 'Một tên miền thường cấu hình nhiều bản ghi MX để dự phòng.' },
      { id: 'D', text: 'mail-hcm.company.vn vì giá trị Preference 10 nhỏ hơn 20', explanation: 'Chính xác! Quy tắc DNS MX luôn ưu tiên bản ghi có số Preference nhỏ nhất (10); chỉ thử 20 khi máy chủ 10 không phản hồi.' },
    ],
    correctId: 'D',
  },
  {
    id: 'q-4-4-b',
    objectiveCode: '4.4',
    domainId: 'domain-4',
    lessonSlug: '4-4-chan-doan-ban-ghi-dns',
    question: 'Cặp ánh xạ loại bản ghi DNS nào sau đây HOÀN TOÀN CHÍNH XÁC?',
    options: [
      { id: 'A', text: 'A = IPv4 · AAAA = IPv6 · CNAME = Bí danh tên miền · PTR = Tra ngược IP sang tên miền', explanation: 'Chính xác! Đây là định nghĩa chuẩn của 4 bản ghi A, AAAA, CNAME và PTR.' },
      { id: 'B', text: 'A = IPv6 · AAAA = IPv4 · PTR = Bí danh tên miền', explanation: 'Bị đảo ngược hoàn toàn giữa A/AAAA và sai PTR.' },
      { id: 'C', text: 'CNAME = Trỏ trực tiếp tên miền sang IPv4 · NS = Mail Server', explanation: 'CNAME trỏ sang một tên miền khác (không trỏ sang IP), còn NS là Authoritative Name Server chứ không phải Mail Server.' },
      { id: 'D', text: 'PTR = Trỏ tên miền sang IPv4 · MX = Authoritative Name Server', explanation: 'PTR là tra ngược IP → tên, còn MX là Mail Exchange (máy chủ nhận thư).' },
    ],
    correctId: 'A',
  },

  // 4.5 IPsec VPN
  {
    id: 'q-4-5-a',
    objectiveCode: '4.5',
    domainId: 'domain-4',
    lessonSlug: '4-5-ipsec-remote-access-va-site-to-site-vpn',
    question: 'Giao thức IPsec nào cung cấp đồng thời cả MÃ HÓA (Confidentiality) lẫn TOÀN VẸN/XÁC THỰC, hoạt động tốt qua NAT-T, và mang mã IP Protocol bằng bao nhiêu?',
    options: [
      { id: 'A', text: 'AH — IP Protocol 51', explanation: 'AH (IP Protocol 51) KHÔNG mã hóa dữ liệu và dễ bị hỏng khi đi qua NAT!' },
      { id: 'B', text: 'IKE — TCP Port 50', explanation: 'IKE chỉ là giao thức thương lượng khóa/SA chạy trên UDP port 500 (hoặc 4500), không phải TCP 50.' },
      { id: 'C', text: 'ESP — IP Protocol 50', explanation: 'Chính xác! ESP (Encapsulating Security Payload — IP Protocol 50) đảm bảo cả mã hóa (AES) lẫn toàn vẹn/xác thực (SHA-256) và tương thích NAT-T (UDP 4500).' },
      { id: 'D', text: 'GRE — IP Protocol 47', explanation: 'GRE đóng gói đường hầm mang được Multicast nhưng bản thân GRE KHÔNG mã hóa dữ liệu.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-4-5-b',
    objectiveCode: '4.5',
    domainId: 'domain-4',
    lessonSlug: '4-5-ipsec-remote-access-va-site-to-site-vpn',
    question: 'Điểm khác biệt cốt lõi giữa IPsec Tunnel Mode và IPsec Transport Mode là gì?',
    options: [
      { id: 'A', text: 'Transport Mode mã hóa cả IP Header gốc và bọc New IP Header; Tunnel Mode giữ nguyên IP Header gốc', explanation: 'Sai vì bị đảo ngược: Transport Mode giữ nguyên IP Header gốc (chỉ bảo vệ payload), còn Tunnel Mode mới mã hóa toàn bộ gói IP gốc và bọc New IP Header.' },
      { id: 'B', text: 'Tunnel Mode chỉ dùng cho AH còn Transport Mode chỉ dùng cho ESP', explanation: 'Cả AH và ESP đều hỗ trợ cả Tunnel Mode lẫn Transport Mode.' },
      { id: 'C', text: 'Transport Mode bắt buộc phải dùng trong Site-to-Site VPN đi qua Internet', explanation: 'Site-to-Site VPN qua Internet dùng Tunnel Mode để đóng gói IP Private trong IP Public của Gateway.' },
      { id: 'D', text: 'Tunnel Mode mã hóa toàn bộ gói IP gốc (kể cả Original IP Header) và bọc thêm New IP Header; Transport Mode giữ nguyên IP Header gốc và chỉ bảo vệ payload', explanation: 'Chính xác! Do che giấu được IP Private gốc nên Tunnel Mode là chế độ mặc định cho Site-to-Site VPN giữa hai VPN Gateway.' },
    ],
    correctId: 'D',
  },

  // 4.6 IPv4 ACLs
  {
    id: 'q-4-6-a',
    objectiveCode: '4.6',
    domainId: 'domain-4',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    question: 'Wildcard Mask nào trong Cisco IPv4 ACL khớp CHÍNH XÁC toàn bộ dải mạng con `192.168.40.64/26` (từ .64 đến .127)?',
    options: [
      { id: 'A', text: '0.0.0.63', explanation: 'Chính xác! 255.255.255.255 - 255.255.255.192 = 0.0.0.63 (6 bit cuối bằng 1 khớp trọn 64 địa chỉ từ .64 tới .127).' },
      { id: 'B', text: '255.255.255.192', explanation: 'Đây là Subnet Mask, không phải Wildcard Mask.' },
      { id: 'C', text: '0.0.0.64', explanation: '0.0.0.64 trong nhị phân chỉ có đúng 1 bit bằng 1 (bit 64), không khớp liên tiếp 64 địa chỉ!' },
      { id: 'D', text: '0.0.0.255', explanation: '0.0.0.255 khớp cả mạng /24 (256 địa chỉ), quá rộng so với /26.' },
    ],
    correctId: 'A',
  },
  {
    id: 'q-4-6-b',
    objectiveCode: '4.6',
    domainId: 'domain-4',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    question: 'Theo khuyến nghị chuẩn của Cisco, vị trí đặt Standard IPv4 ACL và Extended IPv4 ACL nên ở đâu?',
    options: [
      { id: 'A', text: 'Standard ACL đặt gần Nguồn (Source); Extended ACL đặt gần Đích (Destination)', explanation: 'Ngược hoàn toàn! Đặt Standard ACL gần nguồn sẽ chặn nhầm lưu lượng của máy đó đi mọi nơi khác.' },
      { id: 'B', text: 'Cả hai luôn đặt tại cổng WAN chiều OUT', explanation: 'Không đúng; vị trí phụ thuộc vào loại ACL và hướng gói tin.' },
      { id: 'C', text: 'Standard ACL đặt gần Đích (Destination); Extended ACL đặt gần Nguồn (Source)', explanation: 'Chính xác! Standard chỉ lọc theo Source IP nên đặt gần đích để tránh chặn nhầm; Extended lọc chính xác đích/port nên đặt gần nguồn để loại bỏ rác sớm nhất.' },
      { id: 'D', text: 'Cả hai chỉ được áp trên line vty', explanation: 'ACL áp chủ yếu trên interface (ip access-group) và chỉ áp VTY khi lọc quyền quản trị.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-4-6-c',
    objectiveCode: '4.6',
    domainId: 'domain-4',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    question: 'Kỹ sư gắn Extended ACL dưới đây theo chiều `in` vào cổng LAN của mạng `192.168.10.0/24`. Gói tin HTTP (TCP 80) từ `192.168.10.50` tới Web Server `10.0.0.80` sẽ bị xử lý thế nào?',
    codeSnippet: `ip access-list extended WEB_TEST
 10 deny tcp host 192.168.10.50 host 10.0.0.80 eq 22
 20 deny tcp 192.168.10.0 0.0.0.255 host 10.0.0.80 eq 443`,
    options: [
      { id: 'A', text: 'Được cho phép (Permit) vì không khớp dòng 10 hay dòng 20', explanation: 'Bẫy cực lớn! Quên mất dòng Implicit Deny Any ẩn ở cuối mọi ACL!' },
      { id: 'B', text: 'Bị chặn ở dòng 10', explanation: 'Dòng 10 chỉ khớp cổng đích 22 (SSH), không khớp cổng 80 (HTTP).' },
      { id: 'C', text: 'Router tự động thêm dòng permit ip any any', explanation: 'Cisco IOS luôn mặc định chặn (Implicit Deny), không bao giờ tự thêm permit.' },
      { id: 'D', text: 'Bị chặn (Deny) bởi dòng ẩn Implicit Deny Any ở cuối ACL', explanation: 'Chính xác! Vì gói TCP 80 không khớp dòng 10 (port 22) hay 20 (port 443), nó rơi xuống dòng ẩn deny ip any any ở cuối cùng và bị hủy!' },
    ],
    correctId: 'D',
  },

  // 4.7 Layer 2 Security
  {
    id: 'q-4-7-a',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    question: 'Tính năng Dynamic ARP Inspection (DAI) trên Switch Cisco dựa vào cơ sở dữ liệu nào để xác minh gói ARP trên các cổng Untrusted đối với các máy trạm nhận IP động?',
    options: [
      { id: 'A', text: 'Bảng MAC Address Table (CAM Table)', explanation: 'Bảng MAC chỉ ánh xạ MAC ↔ Port, không chứa địa chỉ IP nên không phát hiện được ARP Spoofing.' },
      { id: 'B', text: 'DHCP Snooping Binding Table', explanation: 'Chính xác! DHCP Snooping lưu cặp ánh xạ hợp lệ (MAC ↔ IP ↔ VLAN ↔ Port) để DAI kiểm tra mọi gói ARP đi vào cổng untrusted.' },
      { id: 'C', text: 'Bảng định tuyến OSPF LSDB', explanation: 'Switch Layer 2 không dùng OSPF LSDB để lọc gói ARP.' },
      { id: 'D', text: 'Bảng CDP Neighbors', explanation: 'CDP chỉ phát hiện thiết bị mạng Cisco liền kề, không chứa IP của hàng trăm PC đầu cuối.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-4-7-b',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    question: 'Khi bật Port Security trên cổng Access của Switch Cisco mà KHÔNG cấu hình thêm số lượng MAC hay chế độ vi phạm, hành vi mặc định khi có địa chỉ MAC thứ 2 gửi khung vào cổng là gì?',
    options: [
      { id: 'A', text: 'Drop khung tin im lặng nhưng giữ cổng UP (Protect)', explanation: 'Protect không phải chế độ mặc định.' },
      { id: 'B', text: 'Drop khung tin, gửi syslog/tăng counter nhưng giữ cổng UP (Restrict)', explanation: 'Restrict phải cấu hình tường minh bằng lệnh switchport port-security violation restrict.' },
      { id: 'C', text: 'Tự động đưa cổng vào trạng thái err-disabled (Shutdown), tăng violation counter và gửi syslog/SNMP trap', explanation: 'Chính xác! Mặc định Port Security có maximum = 1 và violation = shutdown.' },
      { id: 'D', text: 'Cho phép tối đa 2 MAC trước khi cảnh báo', explanation: 'Giá trị maximum mặc định là 1, không phải 2.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-4-7-c',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    question: 'Tính năng bảo mật Layer 2 nào ngăn chặn kẻ tấn công trong mạng LAN phát gói ICMPv6 Router Advertisement giả mạo để chiếm quyền làm IPv6 Default Gateway?',
    options: [
      { id: 'A', text: 'DHCP Snooping', explanation: 'DHCP Snooping bảo vệ giao thức DHCPv4, không lọc gói ICMPv6 Router Advertisement.' },
      { id: 'B', text: 'Storm Control', explanation: 'Storm Control giới hạn ngưỡng băng thông bão Broadcast/Multicast/Unicast, không phân tích loại bản tin ICMPv6 RA.' },
      { id: 'C', text: 'IPv6 RA Guard (`ipv6 nd raguard`)', explanation: 'Chính xác! IPv6 RA Guard (RFC 6105) với device-role host trên cổng access sẽ chặn mọi gói ICMPv6 RA trái phép từ máy trạm.' },
      { id: 'D', text: 'Dynamic ARP Inspection (DAI)', explanation: 'IPv6 không sử dụng giao thức ARP (IPv6 dùng NDP/ICMPv6).' },
    ],
    correctId: 'C',
  },
];

export const DOMAIN4_TROUBLESHOOT: TroubleshootCase[] = [
  {
    id: 'ts-4-1',
    objectiveCode: '4.1',
    domainId: 'domain-4',
    lessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
    title: 'Mất kết nối tới máy chủ TACACS+ làm kỹ sư không thể đăng nhập dự phòng bằng tài khoản local',
    scenario:
      'Máy chủ TACACS+ (192.168.100.10) bị bảo trì tắt nguồn. Kỹ sư SSH vào Router R1 bằng tài khoản local `admin` đã tạo sẵn nhưng Router vẫn báo `Authentication failed` sau khi đợi timeout.',
    commandUsed: 'show running-config | include aaa|username',
    showOutput: `R1# show running-config | include aaa|username
aaa new-model
aaa group server tacacs+ TACACS_GRP
aaa authentication login default group TACACS_GRP
username admin privilege 15 secret 5 $1$mERr$hx5rVt7rPNoS4wqbXKX7m0`,
    questionPrompt: 'Chỉ ra lỗi thiếu sót trong dòng lệnh AAA khiến tài khoản local `admin` không hoạt động khi máy chủ TACACS+ sập và viết lệnh sửa.',
    hint: 'Xem cuối dòng `aaa authentication login default ...`.',
    rootCause:
      'Method List `aaa authentication login default group TACACS_GRP` bị thiếu từ khóa fallback `local` ở cuối cùng! Do đó khi nhóm máy chủ TACACS_GRP không phản hồi (timeout), Router không có phương án dự phòng để đối chiếu với tài khoản `admin` cục bộ.',
    fixCommands: `R1(config)# aaa authentication login default group TACACS_GRP local
R1(config)# end`,
    verificationCommand: 'show running-config | include aaa authentication',
  },
  {
    id: 'ts-4-3',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    title: 'Cấu hình PAT Overload đầy đủ ACL nhưng mạng LAN vẫn không ra được Internet',
    scenario:
      'Mạng nội bộ 192.168.10.0/24 nối cổng G0/0/0, đường Internet ISP nối cổng G0/0/1. PC1 ping được tới G0/0/0 và R1 ping được ra 8.8.8.8, nhưng PC1 ping 8.8.8.8 hoàn toàn timeout.',
    commandUsed: 'show ip nat statistics',
    showOutput: `R1# show ip nat statistics
Total active translations: 0 (0 static, 0 dynamic; 0 extended)
Outside interfaces:
  GigabitEthernet0/0/0
Inside interfaces:
  GigabitEthernet0/0/1
Hits: 0  Misses: 0`,
    questionPrompt: 'Nhìn vào phần `Outside interfaces` và `Inside interfaces` để chỉ ra lỗi cấu hình và viết lệnh sửa.',
    hint: 'Cổng nào đang nối LAN (192.168.10.0/24) và cổng nào nối ISP?',
    rootCause:
      'Cấu hình bị ĐẢO NGƯỢC `ip nat inside` và `ip nat outside` giữa hai cổng! G0/0/0 (phía LAN) bị gắn nhầm `ip nat outside` còn G0/0/1 (phía Internet) lại gắn `ip nat inside`, khiến quy tắc `ip nat inside source` không bao giờ khớp gói tin (0 hits).',
    fixCommands: `R1(config)# interface gigabitEthernet 0/0/0
R1(config-if)# ip nat inside
R1(config-if)# interface gigabitEthernet 0/0/1
R1(config-if)# ip nat outside
R1(config-if)# end`,
    verificationCommand: 'show ip nat statistics và show ip nat translations',
  },
  {
    id: 'ts-4-4',
    objectiveCode: '4.4',
    domainId: 'domain-4',
    lessonSlug: '4-4-chan-doan-ban-ghi-dns',
    title: 'Website công ty vẫn mở bình thường nhưng toàn bộ email gửi từ bên ngoài vào tên miền đều bị trả lại',
    scenario:
      'Người dùng bên ngoài gửi email tới `support@corp-demo.vn` đều nhận thư báo lỗi không tìm thấy máy chủ nhận thư. Web `www.corp-demo.vn` vẫn truy cập bình thường.',
    commandUsed: 'dig corp-demo.vn MX & dig mail1.corp-demo.vn A',
    showOutput: `$ dig corp-demo.vn MX +short
10 mail1.corp-demo.vn.

$ dig mail1.corp-demo.vn A
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 41209
;; ANSWER SECTION: (trống)`,
    questionPrompt: 'Dựa trên 2 kết quả `dig` trên, hãy xác định nguyên nhân gốc khiến thư không gửi vào được và cách khắc phục trên máy chủ DNS Authoritative.',
    hint: 'Bản ghi MX đã trỏ tới `mail1.corp-demo.vn`, nhưng khi tra bản ghi A của `mail1.corp-demo.vn` thì DNS trả về mã gì?',
    rootCause:
      'Bản ghi MX của miền `corp-demo.vn` tồn tại và trỏ về tên host `mail1.corp-demo.vn`, nhưng bản ghi `A` (ánh xạ `mail1.corp-demo.vn` sang địa chỉ IPv4 của Mail Server) lại bị THIẾU (`NXDOMAIN`)! Máy chủ gửi thư không thể phân giải được IP của `mail1.corp-demo.vn` nên không mở được kết nối SMTP.',
    fixCommands: `# Trên máy chủ DNS Authoritative của vùng corp-demo.vn, bổ sung bản ghi A cho mail1:
mail1.corp-demo.vn.   3600   IN   A   203.0.113.25
# Đồng thời kiểm tra tạo bản ghi PTR ngược cho 203.0.113.25 → mail1.corp-demo.vn.`,
    verificationCommand: 'dig mail1.corp-demo.vn A +short (kỳ vọng trả về 203.0.113.25)',
  },
  {
    id: 'ts-4-6',
    objectiveCode: '4.6',
    domainId: 'domain-4',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    title: 'Luật chặn máy 192.168.30.99 truy cập máy chủ kế toán hoàn toàn vô tác dụng',
    scenario:
      'Kỹ sư tạo Named Extended ACL `BLOCK_PC99` gắn `in` trên R1 G0/0 để chặn riêng máy `192.168.30.99` truy cập Web Server `10.10.20.50`, còn các máy khác trong `192.168.30.0/24` vẫn được phép. Tuy nhiên `.30.99` vẫn mở web bình thường!',
    commandUsed: 'show access-lists BLOCK_PC99',
    showOutput: `R1# show access-lists BLOCK_PC99
Extended IP access list BLOCK_PC99
    10 permit tcp 192.168.30.0 0.0.0.255 host 10.10.20.50 eq www (84 matches)
    20 deny tcp host 192.168.30.99 host 10.10.20.50 eq www
    30 permit ip any any (210 matches)`,
    questionPrompt: 'Giải thích vì sao dòng 20 không bao giờ có match nào và viết lệnh sửa bằng Sequence Number.',
    hint: 'Nhớ quy tắc Top-Down (First Match Wins): `192.168.30.99` có thuộc mạng `192.168.30.0/24` ở dòng 10 không?',
    rootCause:
      'Lỗi thứ tự dòng (Rule Shadowing): dòng 10 tổng quát (`permit 192.168.30.0/24`) nằm PHÍA TRÊN dòng 20 cụ thể (`deny host 192.168.30.99`). Do ACL xử lý từ trên xuống và dừng ngay ở lần khớp đầu tiên, gói tin của `.30.99` khớp ngay dòng 10 và được cho qua!',
    fixCommands: `R1(config)# ip access-list extended BLOCK_PC99
R1(config-ext-nacl)# no 20
R1(config-ext-nacl)# 5 deny tcp host 192.168.30.99 host 10.10.20.50 eq www
R1(config-ext-nacl)# end`,
    verificationCommand: 'show access-lists BLOCK_PC99 (xác nhận dòng 5 nằm trên dòng 10 và matches tăng khi .30.99 thử truy cập)',
  },
  {
    id: 'ts-4-7',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    title: 'Nhân viên cắm laptop cá nhân thay máy bàn vào cổng Fa0/8 thì mất mạng hoàn toàn',
    scenario:
      'Sau khi nhân viên rút dây mạng từ PC cũ cắm sang laptop cá nhân, đèn cổng `Fa0/8` trên Switch SW1 tắt ngấm và kể cả khi cắm lại PC cũ cũng không còn mạng.',
    commandUsed: 'show interfaces status err-disabled & show port-security interface fa0/8',
    showOutput: `SW1# show interfaces status err-disabled
Port      Name               Status       Reason               Err-disabled Vlans
Fa0/8     Staff-Desk-08      err-disabled psecure-violation

SW1# show port-security interface fastEthernet 0/8
Port Security              : Enabled
Port Status                : Secure-shutdown
Violation Mode             : Shutdown
Maximum MAC Addresses      : 1
Sticky MAC Addresses       : 1
Last Source Address:Vlan   : aaaa.bbbb.cccc:10
Security Violation Count   : 1`,
    questionPrompt: 'Giải thích nguyên nhân cổng Fa0/8 bị khóa và viết quy trình lệnh khôi phục cổng hoạt động trở lại (nếu cho phép dùng PC cũ hoặc cấp phép lại cho máy mới).',
    hint: 'Xem cột Reason (`psecure-violation`) và chế độ `Violation Mode: Shutdown`.',
    rootCause:
      'Cổng Fa0/8 bật Port Security với `maximum 1`, `sticky MAC` và chế độ vi phạm mặc định `shutdown`. Khi cắm laptop mang MAC lạ (`aaaa.bbbb.cccc`), Switch ngay lập tức khóa cổng sang trạng thái `err-disabled` (`Secure-shutdown`). Cắm lại PC cũ không tự mở khóa cổng.',
    fixCommands: `! Trường hợp 1: Cắm lại đúng PC cũ đã lưu Sticky MAC
SW1(config)# interface fastEthernet 0/8
SW1(config-if)# shutdown
SW1(config-if)# no shutdown
SW1(config-if)# end

! Trường hợp 2: Cấp phép mới cho laptop khác (phải xóa Sticky MAC cũ trong running-config!)
SW1# clear port-security sticky interface fastEthernet 0/8
SW1(config)# interface fastEthernet 0/8
SW1(config-if)# shutdown
SW1(config-if)# no shutdown
SW1(config-if)# end`,
    verificationCommand: 'show port-security interface fa0/8 (kỳ vọng Port Status: Secure-up)',
  },
];

export const DOMAIN4_CLI_DRILLS: CliDrill[] = [
  {
    id: 'cli-4-1',
    objectiveCode: '4.1',
    domainId: 'domain-4',
    lessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
    title: 'Tạo tài khoản cục bộ dự phòng, bật AAA New-Model và cấu hình TACACS+ Fallback Local',
    promptMode: 'R1(config)#',
    requirements: [
      'Tạo tài khoản cục bộ `admin` mức `privilege 15` mật khẩu mã hóa `secret Cisco123!`',
      'Kích hoạt hệ thống AAA bằng `aaa new-model`',
      'Khai báo máy chủ `tacacs server ISE1` có `address ipv4 192.168.100.10` và `key LabKey99`',
      'Cấu hình danh sách đăng nhập mặc định ưu tiên nhóm `tacacs+` rồi dự phòng về `local`',
    ],
    expectedLines: [
      'username admin privilege 15 secret Cisco123!',
      'aaa new-model',
      'tacacs server ISE1',
      'address ipv4 192.168.100.10',
      'key LabKey99',
      'exit',
      'aaa authentication login default group tacacs+ local',
    ],
    acceptableAliases: {
      'username admin privilege 15 secret Cisco123!': ['username admin priv 15 secret Cisco123!'],
    },
    explanation:
      'Luôn tạo tài khoản local trước khi bật AAA và kết thúc Method List bằng `local` để tránh khóa quyền quản trị khi máy chủ TACACS+ ngưng hoạt động.',
  },
  {
    id: 'cli-4-2',
    objectiveCode: '4.2',
    domainId: 'domain-4',
    lessonSlug: '4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp',
    title: 'Bật SCP Server trên Cisco IOS XE (AAA + ip scp server enable)',
    promptMode: 'R1(config)#',
    requirements: [
      'Bật tính năng `aaa new-model`, `aaa authentication login default local`, `aaa authorization exec default local`',
      'Bật dịch vụ SCP Server trên Router bằng `ip scp server enable`',
    ],
    expectedLines: [
      'aaa new-model',
      'aaa authentication login default local',
      'aaa authorization exec default local',
      'ip scp server enable',
    ],
    explanation:
      'Cisco IOS XE yêu cầu đủ cả AAA authentication lẫn `aaa authorization exec` (kèm tài khoản privilege 15) thì SCP Server mới cho phép đọc/ghi tệp trong flash.',
  },
  {
    id: 'cli-4-3',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    title: 'Cấu hình PAT (NAT Overload) cho mạng LAN 192.168.10.0/24 ra cổng GigabitEthernet0/1',
    promptMode: 'R1(config)#',
    requirements: [
      'Tạo Standard ACL số `1` cho phép mạng `192.168.10.0/24` (dùng Wildcard Mask)',
      'Đánh dấu cổng `gigabitEthernet 0/0` là `ip nat inside` và `gigabitEthernet 0/1` là `ip nat outside`',
      'Ánh xạ PAT Overload dùng địa chỉ IP của cổng `gigabitEthernet 0/1`',
    ],
    expectedLines: [
      'access-list 1 permit 192.168.10.0 0.0.0.255',
      'interface gigabitEthernet 0/0',
      'ip nat inside',
      'interface gigabitEthernet 0/1',
      'ip nat outside',
      'exit',
      'ip nat inside source list 1 interface gigabitEthernet 0/1 overload',
    ],
    acceptableAliases: {
      'interface gigabitEthernet 0/0': ['int g0/0', 'int gi0/0', 'interface g0/0', 'interface gi0/0', 'interface gigabitethernet0/0'],
      'interface gigabitEthernet 0/1': ['int g0/1', 'int gi0/1', 'interface g0/1', 'interface gi0/1', 'interface gigabitethernet0/1'],
      'ip nat inside source list 1 interface gigabitEthernet 0/1 overload': [
        'ip nat inside source list 1 interface g0/1 overload',
        'ip nat inside source list 1 interface gi0/1 overload',
        'ip nat inside source list 1 int g0/1 overload',
      ],
    },
    explanation:
      'Ghi nhớ bộ 3 bắt buộc của PAT: ACL khớp IP nguồn nội bộ (Wildcard Mask), khai báo đúng inside/outside trên 2 cổng, và từ khóa `overload` ở cuối lệnh NAT.',
  },
  {
    id: 'cli-4-6',
    objectiveCode: '4.6',
    domainId: 'domain-4',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    title: 'Viết Named Extended ACL chặn SSH tới 10.10.20.50 và áp vào chiều IN của GigabitEthernet0/0',
    promptMode: 'R1(config)#',
    requirements: [
      'Tạo Named Extended ACL tên `LAN_IN`',
      'Chặn TCP port 22 từ mạng `192.168.30.0/24` tới riêng máy `10.10.20.50`',
      'Cho phép mọi lưu lượng IP còn lại (tránh bị Implicit Deny chặn sạch)',
      'Áp ACL `LAN_IN` theo chiều `in` vào cổng `gigabitEthernet 0/0`',
    ],
    expectedLines: [
      'ip access-list extended LAN_IN',
      'deny tcp 192.168.30.0 0.0.0.255 host 10.10.20.50 eq 22',
      'permit ip any any',
      'interface gigabitEthernet 0/0',
      'ip access-group LAN_IN in',
    ],
    acceptableAliases: {
      'interface gigabitEthernet 0/0': ['int g0/0', 'int gi0/0', 'interface g0/0', 'interface gi0/0', 'interface gigabitethernet0/0'],
    },
    explanation:
      'Luôn thêm `permit ip any any` ở cuối nếu mục tiêu chỉ là chặn chọn lọc một dịch vụ cụ thể, và áp `ip access-group` trên cổng gần nguồn nhất.',
  },
  {
    id: 'cli-4-7',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    title: 'Cấu hình DHCP Snooping (VLAN 10, Trust Gi0/1) và Port Security (Max 2, Sticky, Restrict) trên Fa0/5',
    promptMode: 'SW1(config)#',
    requirements: [
      'Bật `ip dhcp snooping` toàn cục và cho `vlan 10`',
      'Đặt cổng uplink `gigabitEthernet 0/1` làm `ip dhcp snooping trust`',
      'Chuyển cổng `fastEthernet 0/5` sang `switchport mode access`, bật Port Security với `maximum 2`, `violation restrict` và `mac-address sticky`',
    ],
    expectedLines: [
      'ip dhcp snooping',
      'ip dhcp snooping vlan 10',
      'interface gigabitEthernet 0/1',
      'ip dhcp snooping trust',
      'interface fastEthernet 0/5',
      'switchport mode access',
      'switchport port-security',
      'switchport port-security maximum 2',
      'switchport port-security violation restrict',
      'switchport port-security mac-address sticky',
    ],
    acceptableAliases: {
      'interface gigabitEthernet 0/1': ['int g0/1', 'int gi0/1', 'interface g0/1', 'interface gi0/1', 'interface gigabitethernet0/1'],
      'interface fastEthernet 0/5': ['int fa0/5', 'int f0/5', 'interface fa0/5', 'interface f0/5', 'interface fastethernet0/5'],
    },
    explanation:
      'Nhớ đặt `trust` ở uplink cho DHCP Snooping và bắt buộc khai báo `switchport mode access` trước khi bật `switchport port-security` trên cổng người dùng.',
  },
];

export const DOMAIN4_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-4-1-1',
    objectiveCode: '4.1',
    domainId: 'domain-4',
    lessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
    tag: '4.1 TACACS+ vs RADIUS',
    front: 'So sánh nhanh TACACS+ và RADIUS về Port, phạm vi mã hóa và cấu trúc A-A-A?',
    back: '• TACACS+: TCP 49 · mã hóa TOÀN BỘ body · TÁCH RIÊNG 3 chữ A (phân quyền tới từng lệnh CLI) → dùng cho quản trị thiết bị.\n• RADIUS: UDP 1812/1813 · CHỈ mã hóa mật khẩu · GỘP AuthN + AuthZ → dùng cho truy cập mạng (802.1X/Wi-Fi).',
  },
  {
    id: 'fc-4-1-2',
    objectiveCode: '4.1',
    domainId: 'domain-4',
    lessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
    tag: '4.1 AAA Fallback',
    front: 'Trong `aaa authentication login default group TACACS_GRP local`, khi nào phương thức `local` mới được gọi?',
    back: 'CHỈ khi máy chủ TACACS+ KHÔNG PHẢN HỒI (unreachable / timeout). Nếu máy chủ AAA vẫn sống và trả REJECT (sai mật khẩu), Router KHÔNG fallback sang local!',
  },
  {
    id: 'fc-4-2-1',
    objectiveCode: '4.2',
    domainId: 'domain-4',
    lessonSlug: '4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp',
    tag: '4.2 SCP & SFTP',
    front: 'Cổng mạng của SCP/SFTP và 4 bước an toàn khi nâng cấp ảnh phần mềm IOS XE?',
    back: '• SCP & SFTP đều chạy qua SSH (TCP port 22).\n• 4 bước: 1) Kiểm tra trống `dir flash:` → 2) Tải `copy scp:/sftp: flash:` → 3) Kiểm tra băm `verify /sha512` (hoặc `/md5`) → 4) `boot system` + lưu `startup-config` rồi `reload`.',
  },
  {
    id: 'fc-4-3-1',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    tag: '4.3 NAT Terms',
    front: 'Phân biệt nhanh 4 thuật ngữ NAT: Inside Local, Inside Global, Outside Local, Outside Global?',
    back: '• Inside Local: IP Private thật của máy nội bộ.\n• Inside Global: IP Public đại diện máy nội bộ ngoài Internet.\n• Outside Global: IP Public thật của máy chủ ngoài Internet.\n• Outside Local: IP máy chủ ngoài nhìn từ bên trong (thường bằng Outside Global).',
  },
  {
    id: 'fc-4-3-2',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    tag: '4.3 PAT Overload',
    front: 'Sự khác nhau giữa Dynamic NAT và PAT (Overload) về cú pháp lệnh và khả năng dùng chung 1 IP Public?',
    back: '• Dynamic NAT (không `overload`): ánh xạ 1-đổi-1 tạm thời theo số IP trong pool.\n• PAT (thêm từ khóa `overload`): chia sẻ 1 IP Public cho hàng nghìn máy cùng lúc nhờ phân biệt bằng số cổng nguồn TCP/UDP.',
  },
  {
    id: 'fc-4-4-1',
    objectiveCode: '4.4',
    domainId: 'domain-4',
    lessonSlug: '4-4-chan-doan-ban-ghi-dns',
    tag: '4.4 DNS Records',
    front: 'Chức năng của 6 bản ghi DNS: A, AAAA, CNAME, MX, NS và PTR?',
    back: '• A: Tên → IPv4 · AAAA: Tên → IPv6 · CNAME: Bí danh → Tên khác.\n• MX: Mail Server (số Preference NHỎ HƠN ưu tiên CAO HƠN!).\n• NS: Authoritative Name Server · PTR: Tra ngược IP → Tên (chống spam mail).',
  },
  {
    id: 'fc-4-5-1',
    objectiveCode: '4.5',
    domainId: 'domain-4',
    lessonSlug: '4-5-ipsec-remote-access-va-site-to-site-vpn',
    tag: '4.5 IPsec VPN',
    front: 'So sánh AH vs ESP (số IP Protocol & mã hóa) và Tunnel Mode vs Transport Mode?',
    back: '• AH (IP 51): KHÔNG mã hóa, gãy qua NAT · ESP (IP 50): CÓ mã hóa + xác thực, chạy tốt qua NAT-T (UDP 4500).\n• Tunnel Mode (mặc định Site-to-Site): mã hóa cả IP gốc + bọc New IP Header · Transport Mode: giữ nguyên IP gốc, chỉ bảo vệ payload.',
  },
  {
    id: 'fc-4-6-1',
    objectiveCode: '4.6',
    domainId: 'domain-4',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    tag: '4.6 Standard vs Extended',
    front: 'Dải số, tiêu chí lọc và quy tắc đặt vị trí của Standard IPv4 ACL vs Extended IPv4 ACL?',
    back: '• Standard (1–99, 1300–1999): chỉ lọc Source IP → đặt GẦN ĐÍCH nhất.\n• Extended (100–199, 2000–2699): lọc Protocol, Src/Dst IP & Port → đặt GẦN NGUỒN nhất.',
  },
  {
    id: 'fc-4-6-2',
    objectiveCode: '4.6',
    domainId: 'domain-4',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    tag: '4.6 ACL Rules',
    front: '3 quy tắc sống còn của Cisco ACL: thứ tự khớp, dòng cuối ẩn và lệnh áp lên Interface vs VTY?',
    back: '• Xử lý từ trên xuống dưới (First Match Wins) → đặt luật cụ thể ở TRÊN.\n• Luôn có dòng ẩn `deny any` (Implicit Deny) ở cuối cùng.\n• Cổng mạng: `ip access-group <id> in|out` · Đường VTY: `access-class <id> in`.',
  },
  {
    id: 'fc-4-7-1',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    tag: '4.7 Snooping & DAI',
    front: 'Cổng mặc định của DHCP Snooping và Dynamic ARP Inspection (DAI) là gì? Chúng liên kết với nhau ra sao?',
    back: '• Mọi cổng mặc định là UNTRUSTED → bắt buộc đặt `trust` trên cổng Uplink nối Router/DHCP Server!\n• DHCP Snooping tạo Binding Table (MAC↔IP↔VLAN↔Port) để DAI kiểm tra gói ARP trên cổng untrusted.',
  },
  {
    id: 'fc-4-7-2',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    tag: '4.7 Port Security',
    front: 'Giá trị mặc định và 3 chế độ vi phạm (Protect, Restrict, Shutdown) của Port Security?',
    back: '• Mặc định: `maximum 1`, `violation shutdown` (cần `switchport mode access` trước).\n• Protect: drop im lặng · Restrict: drop + counter + syslog/trap (giữ UP) · Shutdown: khóa `err-disabled` + counter + syslog/trap.',
  },
];
