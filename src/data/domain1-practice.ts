import type { QuizQuestion, TroubleshootCase, CliDrill, FlashcardItem } from './exercises';

export const DOMAIN1_QUIZZES: QuizQuestion[] = [
  // 1.1 Interface & Cable
  {
    id: 'q-1-1-a',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    question:
      'Đường nối 100BASE-TX giữa SW1 và SW2 vẫn ở trạng thái up/up nhưng tốc độ truyền rất chậm. Trên SW1 (đặt cứng speed 100, duplex full) bộ đếm CRC và Input Errors tăng mạnh; trên SW2 (để speed auto, duplex auto) bộ đếm Late Collisions tăng mạnh. Nguyên nhân chính xác là gì?',
    options: [
      {
        id: 'A',
        text: 'Speed Mismatch giữa SW1 và SW2',
        explanation: 'Speed Mismatch (khác tốc độ cứng, ví dụ 100 vs 10) sẽ làm link rớt hẳn xuống down/down chứ không còn up/up.',
      },
      {
        id: 'B',
        text: 'Duplex Mismatch: SW1 tắt auto-negotiation khiến SW2 lùi về Half-Duplex',
        explanation: 'Chính xác! Theo IEEE 802.3u, khi một đầu đặt cứng 100/Full, đầu auto còn lại nhận diện tốc độ 100 bằng parallel detection nhưng buộc phải lùi về Half-Duplex → sinh Late Collisions ở đầu Half và CRC/Input Errors ở đầu Full.',
      },
      {
        id: 'C',
        text: 'Đứt hoàn toàn cặp dây chân 1-2 của cáp UTP',
        explanation: 'Đứt cặp dây phát/thu 1-2 sẽ khiến cổng chuyển sang down/down (notconnect), không thể giữ up/up.',
      },
      {
        id: 'D',
        text: 'Cổng SW2 bị Port Security đưa vào err-disabled',
        explanation: 'Trạng thái err-disabled làm cổng ngắt hoàn toàn (down/down), không truyền được dữ liệu.',
      },
    ],
    correctId: 'B',
  },
  {
    id: 'q-1-1-b',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    question:
      'Kết quả lệnh show interfaces transceiver detail trên cổng quang Gi1/0/49 hiển thị: Tx Power = -4.5 dBm, Rx Power = -32.4-- dBm. Bạn kết luận điều gì?',
    options: [
      {
        id: 'A',
        text: 'Công suất thu quang quá cao, cần lắp thêm bộ suy hao quang',
        explanation: 'Dấu -- là Low Alarm (tín hiệu quá yếu); -32.4 dBm yếu hơn rất nhiều so với -4.5 dBm (dBm càng âm càng yếu).',
      },
      {
        id: 'B',
        text: 'Tín hiệu quang chiều nhận (Rx) suy hao quá mức (Low Alarm) — cần kiểm tra sợi quang RX, đầu nối bẩn/gập hoặc đầu phát TX phía đối diện',
        explanation: 'Chính xác! Tx Power -4.5 dBm bình thường, nhưng Rx Power -32.4-- dBm chạm ngưỡng cảnh báo thấp (Low Alarm), dấu hiệu đứt/bẩn/gập cáp quang hoặc vượt cự ly module SFP.',
      },
      {
        id: 'C',
        text: 'Module SFP trên Gi1/0/49 đã cháy bộ phát Laser (Tx)',
        explanation: 'Tx Power vẫn đang ở mức bình thường (-4.5 dBm), không phải lỗi bộ phát tại cổng này.',
      },
      {
        id: 'D',
        text: 'Cáp đồng Cat6 đang vượt quá giới hạn 100 mét',
        explanation: 'show interfaces transceiver detail đo công suất quang (Optical dBm) trên module SFP/SFP+, không áp dụng cho cáp đồng RJ-45.',
      },
    ],
    correctId: 'B',
  },

  // 1.2 Hypervisors, VMs, Containers
  {
    id: 'q-1-2-a',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    question: 'Điểm khác biệt kiến trúc CỐT LÕI nhất giữa Virtual Machine (VM) và Container là gì?',
    options: [
      {
        id: 'A',
        text: 'Container không cần phần cứng vật lý để chạy',
        explanation: 'Mọi phần mềm kể cả Container đều cần CPU, RAM từ phần cứng vật lý (hoặc chạy bên trong một VM).',
      },
      {
        id: 'B',
        text: 'Mỗi VM chứa một Guest OS (Kernel) đầy đủ riêng, còn các Container chia sẻ chung Kernel của Host OS',
        explanation: 'Chính xác! Vì dùng chung Host OS Kernel và chỉ đóng gói ứng dụng + thư viện, Container nhẹ hơn, khởi động nhanh hơn và đạt mật độ cao hơn VM.',
      },
      {
        id: 'C',
        text: 'VM không thể có địa chỉ IP riêng, chỉ Container mới có IP',
        explanation: 'Cả VM lẫn Container đều có thể mang giao diện mạng ảo (vNIC/veth) và địa chỉ IP riêng.',
      },
      {
        id: 'D',
        text: 'Container chạy trực tiếp trên phần cứng không cần bất kỳ hệ điều hành nào',
        explanation: 'Ngược lại — Type 1 Hypervisor mới chạy trực tiếp trên phần cứng; Container phụ thuộc vào Host OS Kernel.',
      },
    ],
    correctId: 'B',
  },
  {
    id: 'q-1-2-b',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    question: 'Nhóm phần mềm nào sau đây ĐỀU là Type 1 (Bare-Metal) Hypervisor thường triển khai trong trung tâm dữ liệu doanh nghiệp?',
    options: [
      {
        id: 'A',
        text: 'Oracle VirtualBox và VMware Workstation',
        explanation: 'Cả hai đều là Type 2 (Hosted) Hypervisor chạy trên Windows/macOS/Linux sẵn có.',
      },
      {
        id: 'B',
        text: 'VMware ESXi, Linux KVM và Microsoft Hyper-V',
        explanation: 'Chính xác! Cả ESXi, KVM và Hyper-V đều vận hành ở kiến trúc Type 1 (Bare-Metal), cho hiệu năng cao và độ trễ thấp.',
      },
      {
        id: 'C',
        text: 'Docker Engine và containerd',
        explanation: 'Đây là Container Runtime (chạy container), không phải Hypervisor quản lý VM.',
      },
      {
        id: 'D',
        text: 'Parallels Desktop và VMware Fusion',
        explanation: 'Cả hai đều là Type 2 Hypervisor chạy trên macOS.',
      },
    ],
    correctId: 'B',
  },

  // 1.3 IPv4 & Subnetting
  {
    id: 'q-1-3-a',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    question: 'Địa chỉ IPv4 nào sau đây là địa chỉ PUBLIC (KHÔNG thuộc dải Private RFC 1918)?',
    options: [
      { id: 'A', text: '10.254.12.1', explanation: 'Thuộc 10.0.0.0/8 (Private RFC 1918).' },
      { id: 'B', text: '172.31.255.10', explanation: 'Thuộc 172.16.0.0/12 (phạm vi 172.16.0.0 – 172.31.255.255, Private RFC 1918).' },
      { id: 'C', text: '172.32.1.5', explanation: 'Chính xác! Dải Private Class B chỉ đến 172.31.255.255; từ 172.32.0.0 trở đi là địa chỉ Public!' },
      { id: 'D', text: '192.168.100.200', explanation: 'Thuộc 192.168.0.0/16 (Private RFC 1918).' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-1-3-b',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    question:
      'Hai máy tính nối chung một Switch (cùng VLAN 10): PC1 có IP 192.168.20.62/26 và PC2 có IP 192.168.20.65/26 (chưa có Router). Vì sao PC1 không thể ping trực tiếp tới PC2?',
    options: [
      {
        id: 'A',
        text: 'Vì 192.168.20.62 là địa chỉ Broadcast',
        explanation: 'Với /26 (bước nhảy 64), mạng đầu là .0 – .63 nên Broadcast là .63, còn .62 là Last Usable Host hoàn toàn hợp lệ.',
      },
      {
        id: 'B',
        text: 'Vì PC1 thuộc subnet 192.168.20.0/26 (.1–.62) còn PC2 thuộc subnet khác 192.168.20.64/26 (.65–.126)',
        explanation: 'Chính xác! /26 chia thành các khối 64 (.0–.63 và .64–.127). Hai máy nằm ở hai subnet khác nhau nên bắt buộc cần Router định tuyến ở giữa.',
      },
      {
        id: 'C',
        text: 'Vì 192.168.20.65 là địa chỉ Network ID',
        explanation: 'Network ID của khối thứ hai là 192.168.20.64; .65 là First Usable Host hợp lệ.',
      },
      {
        id: 'D',
        text: 'Vì Switch Layer 2 không hỗ trợ địa chỉ có CIDR /26',
        explanation: 'Switch Layer 2 chuyển mạch theo MAC nên không quan tâm subnet mask là /24 hay /26.',
      },
    ],
    correctId: 'B',
  },
  {
    id: 'q-1-3-c',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    question: 'Phòng Kỹ thuật cần tối thiểu 55 địa chỉ IP cho máy tính và máy in. Prefix độ dài nào tiết kiệm IP nhất mà vẫn đáp ứng đủ nhu cầu?',
    options: [
      { id: 'A', text: '/25 (126 host)', explanation: 'Đủ 55 máy nhưng lãng phí tới 71 địa chỉ IP so với /26.' },
      { id: 'B', text: '/26 (62 host)', explanation: 'Chính xác! 32 - 26 = 6 bit host → 2^6 - 2 = 62 host khả dụng (đáp ứng 55 máy và tiết kiệm nhất).' },
      { id: 'C', text: '/27 (30 host)', explanation: '2^5 - 2 = 30 host khả dụng — không đủ cho 55 máy.' },
      { id: 'D', text: '/28 (14 host)', explanation: 'Chỉ có 14 host khả dụng — thiếu rất nhiều.' },
    ],
    correctId: 'B',
  },

  // 1.4 IPv6 & EUI-64
  {
    id: 'q-1-4-a',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    question: 'Cách viết rút gọn chuẩn xác nhất theo RFC 5952 cho địa chỉ IPv6 2001:0db8:0000:0000:0010:0000:0000:0005 là gì?',
    options: [
      { id: 'A', text: '2001:db8::10::5', explanation: 'Sai cú pháp nghiêm trọng! Ký hiệu :: chỉ được phép xuất hiện DUY NHẤT 1 lần trong một địa chỉ IPv6.' },
      { id: 'B', text: '2001:db8::10:0:0:5', explanation: 'Chính xác! Bỏ các số 0 đứng đầu mỗi nhóm, và khi có hai chuỗi toàn 0 dài bằng nhau (đều 2 nhóm), RFC 5952 quy định rút gọn chuỗi bên trái trước.' },
      { id: 'C', text: '2001:db8:0:0:1:0:0:5', explanation: 'Sai vì bỏ nhầm số 0 đứng cuối của 0010 thành 1 (chỉ được bỏ số 0 đứng đầu) và chưa rút gọn chuỗi toàn 0.' },
      { id: 'D', text: '2001:db8:0:0:10::5', explanation: 'Hợp lệ về mặt toán học nhưng chưa đúng chuẩn RFC 5952 (khi hai chuỗi 0 dài bằng nhau phải rút chuỗi đứng trước).' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-1-4-b',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    question: 'Cổng G0/0 của Router có địa chỉ MAC là 00:1A:2B:3C:4D:5E và được cấu hình ipv6 address 2001:db8:1::/64 eui-64. Địa chỉ IPv6 hoàn chỉnh được sinh ra là gì?',
    options: [
      { id: 'A', text: '2001:db8:1::1a:2bff:fe3c:4d5e', explanation: 'Sai vì quên đảo bit thứ 7 (U/L bit) của byte đầu 0x00 thành 0x02.' },
      { id: 'B', text: '2001:db8:1:0:21a:2bff:fe3c:4d5e', explanation: 'Chính xác! Chèn FF:FE vào giữa → 001a:2bff:fe3c:4d5e, đảo bit thứ 7 của 0x00 → 0x02 → 021a:2bff:fe3c:4d5e (bỏ số 0 đầu thành 21a:2bff:fe3c:4d5e).' },
      { id: 'C', text: '2001:db8:1:0:21a:2bfe:ff3c:4d5e', explanation: 'Chèn ngược FE:FF thay vì FF:FE.' },
      { id: 'D', text: '2001:db8:1:0:11a:2bff:fe3c:4d5e', explanation: 'Đảo nhầm bit thứ 8 (trọng số 1) thay vì bit thứ 7 (trọng số 2).' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-1-4-c',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    question: 'Sau khi cấu hình GUA 2001:db8:10::1/64 và no shutdown trên cổng G0/0 của Router R1, các PC kết nối vào G0/0 bật chế độ Automatic (SLAAC) nhưng không nhận được GUA nào. Nguyên nhân phổ biến nhất là gì?',
    options: [
      { id: 'A', text: 'Thiếu lệnh ip dhcp pool trên R1', explanation: 'SLAAC không cần DHCPv4 pool; host tự cấu hình nhờ Router Advertisement (ICMPv6).' },
      { id: 'B', text: 'Chưa cấu hình lệnh ipv6 unicast-routing ở Global Configuration Mode', explanation: 'Chính xác! Mặc định Cisco IOS tắt định tuyến IPv6 và không gửi gói Router Advertisement (RA) cho đến khi gõ ipv6 unicast-routing.' },
      { id: 'C', text: 'Prefix /64 quá nhỏ không chạy được SLAAC', explanation: 'Ngược lại, /64 chính là kích thước prefix tiêu chuẩn bắt buộc cho SLAAC.' },
      { id: 'D', text: 'Quên đặt địa chỉ Broadcast IPv6 trên G0/0', explanation: 'IPv6 hoàn toàn không có khái niệm Broadcast.' },
    ],
    correctId: 'B',
  },

  // 1.5 Wireless Principles
  {
    id: 'q-1-5-a',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    question: 'Tại sao đặt hai Access Point gần nhau ở kênh 1 và kênh 3 trên băng tần 2.4 GHz lại gây hại hiệu năng NẶNG HƠN đặt cùng kênh 1 và kênh 1?',
    options: [
      {
        id: 'A',
        text: 'Vì kênh 3 bị cấm sử dụng hoàn toàn trên mọi thiết bị Wi-Fi',
        explanation: 'Kênh 3 không bị cấm về phần cứng, nhưng không nằm trong bộ 3 kênh không chồng lấn 1-6-11.',
      },
      {
        id: 'B',
        text: 'Vì kênh 1 và kênh 3 chồng lấn dải tần (ACI) nên các thiết bị không giải mã được khung 802.11 của nhau để nhường đường (CSMA/CA), dẫn đến truyền đè hỏng frame liên tục',
        explanation: 'Chính xác! Cùng kênh 1 (CCI) thì các thiết bị hiểu nhau và xếp hàng theo CSMA/CA; còn kênh 1 & 3 (ACI) tạo nhiễu nền phá hỏng frame buộc truyền lại liên tục.',
      },
      {
        id: 'C',
        text: 'Vì kênh 3 yêu cầu DFS tránh radar sân bay',
        explanation: 'DFS chỉ áp dụng cho một số kênh ở băng tần 5 GHz (kênh 52–144), không phải 2.4 GHz.',
      },
      {
        id: 'D',
        text: 'Vì kênh 3 chỉ hỗ trợ mã hóa WEP',
        explanation: 'Kênh tần số không quyết định chuẩn mã hóa bảo mật.',
      },
    ],
    correctId: 'B',
  },
  {
    id: 'q-1-5-b',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    question: 'Cải tiến bảo mật nổi bật của WPA3-Personal so với WPA2-Personal để chống tấn công dò mật khẩu offline (offline dictionary attack) là gì?',
    options: [
      { id: 'A', text: 'Sử dụng TKIP thay cho AES', explanation: 'TKIP là thuật toán cũ yếu hơn AES rất nhiều; WPA3 dùng AES-CCMP hoặc GCMP.' },
      { id: 'B', text: 'Thay thế bắt tay PSK bằng SAE (Simultaneous Authentication of Equals / Dragonfly) và bắt buộc PMF (802.11w)', explanation: 'Chính xác! SAE ngăn kẻ tấn công bắt gói handshake về nhà bẻ khóa offline, cung cấp Forward Secrecy, và PMF bảo vệ khung quản trị chống ngắt kết nối giả mạo.' },
      { id: 'C', text: 'Bắt buộc phải có máy chủ RADIUS cho mọi mạng gia đình', explanation: 'Máy chủ RADIUS dùng cho chế độ Enterprise (802.1X), không bắt buộc ở WPA3-Personal.' },
      { id: 'D', text: 'Ẩn tên SSID để thiết bị không nhìn thấy mạng', explanation: 'Ẩn SSID không phải cơ chế của WPA3 và không mang lại bảo mật thực sự.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-1-5-c',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    question: 'Laptop đo được cường độ tín hiệu Wi-Fi (RSSI) là -65 dBm tại khu vực có nền nhiễu (Noise Floor) là -95 dBm. Giá trị SNR bằng bao nhiêu và nếu công suất tín hiệu tăng thêm +3 dB thì công suất thay đổi ra sao?',
    options: [
      { id: 'A', text: 'SNR = 30 dB; tăng +3 dB nghĩa là công suất tăng gấp đôi (×2)', explanation: 'Chính xác! SNR = (-65) - (-95) = 30 dB (mức rất tốt cho cả dữ liệu lẫn thoại VoIP), và theo thang logarit RF thì +3 dB tương đương nhân đôi công suất.' },
      { id: 'B', text: 'SNR = -160 dB; tăng +3 dB nghĩa là công suất tăng thêm 3 lần', explanation: 'Sai công thức SNR (phải lấy Signal trừ Noise Floor) và sai quy tắc logarit (+3 dB là ×2, không phải ×3).' },
      { id: 'C', text: 'SNR = 30 dB; tăng +3 dB nghĩa là công suất tăng gấp 10 lần', explanation: 'Gấp 10 lần công suất tương ứng với +10 dB, không phải +3 dB.' },
      { id: 'D', text: 'SNR = 15 dB; tín hiệu -95 dBm mạnh hơn -65 dBm', explanation: 'Vì dBm là số âm, -65 dBm mạnh hơn -95 dBm tới 30 dB (gấp 1.000 lần công suất!).' },
    ],
    correctId: 'A',
  },

  // 1.6 Client Connectivity
  {
    id: 'q-1-6-a',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    question:
      'Người dùng Windows báo không mở được bất kỳ trang web nào. Bạn kiểm tra thấy ping 192.168.1.1 (Gateway) thành công, ping 8.8.8.8 thành công, nhưng ping cisco.com báo "Ping request could not find host cisco.com". Nguyên nhân nằm ở đâu?',
    options: [
      { id: 'A', text: 'Cáp mạng bị đứt ở Layer 1', explanation: 'Nếu đứt cáp thì không thể ping được cả Gateway lẫn 8.8.8.8.' },
      { id: 'B', text: 'Sai Default Gateway trên máy Windows', explanation: 'Ping được 8.8.8.8 chứng tỏ Default Gateway và định tuyến ra Internet hoàn toàn bình thường.' },
      { id: 'C', text: 'Lỗi cấu hình DNS Server hoặc lưu lượng DNS (UDP/TCP 53) bị chặn', explanation: 'Chính xác! Kết nối IP (L1–L3) thông ra tận Internet, chỉ có bước phân giải tên miền sang IP (DNS) thất bại. Kiểm tra ngay bằng nslookup.' },
      { id: 'D', text: 'Máy đang nhận địa chỉ APIPA 169.254.x.x', explanation: 'Địa chỉ APIPA không thể ping được ra Internet 8.8.8.8.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-1-6-b',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    question: 'Trên máy chủ Linux Ubuntu, cặp lệnh hiện đại (iproute2) nào dùng để xem địa chỉ IP giao diện mạng và kiểm tra Default Gateway?',
    options: [
      { id: 'A', text: 'ipconfig /all và route print', explanation: 'Đây là cặp lệnh của Windows, không có sẵn trên Linux.' },
      { id: 'B', text: 'ip addr và ip route', explanation: 'Chính xác! ip addr (viết tắt ip a) hiển thị IP/MAC/trạng thái UP/LOWER_UP; ip route (ip r) hiển thị dòng default via <gateway>.' },
      { id: 'C', text: 'networksetup -getinfo và tracert', explanation: 'networksetup là của macOS và tracert là của Windows.' },
      { id: 'D', text: 'netsh wlan show interfaces và nslookup', explanation: 'netsh là tiện ích chỉ có trên Windows.' },
    ],
    correctId: 'B',
  },

  // 1.7 DHCPv4
  {
    id: 'q-1-7-a',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    question:
      'Máy chủ DHCP tập trung đặt ở 10.0.99.10 (nối qua cổng G0/1 của Router R1). Các máy tính người dùng nằm ở LAN 192.168.10.0/24 nối vào cổng G0/0 của R1. Lệnh ip helper-address 10.0.99.10 phải được cấu hình ở đâu?',
    options: [
      { id: 'A', text: 'Ở Global Configuration Mode của R1', explanation: 'ip helper-address là lệnh Interface Config, không chạy ở Global Config.' },
      { id: 'B', text: 'Trên cổng G0/1 của R1 (cổng hướng về DHCP Server)', explanation: 'Sai! Gói DHCP Discover broadcast từ Client đi vào G0/0 và bị R1 chặn ngay tại G0/0 trước khi sang được G0/1.' },
      { id: 'C', text: 'Trên cổng G0/0 của R1 (cổng tiếp nhận Broadcast DHCP Discover từ Client)', explanation: 'Chính xác! Khi Discover đi vào G0/0, R1 đổi Broadcast thành Unicast tới 10.0.99.10 và điền IP của G0/0 (192.168.10.1) vào trường giaddr.' },
      { id: 'D', text: 'Trên chính card mạng của DHCP Server 10.0.99.10', explanation: 'Relay Agent phải đặt trên Router ở cùng mạng LAN với Client.' },
    ],
    correctId: 'C',
  },
  {
    id: 'q-1-7-b',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    question: 'Trong quá trình DHCPv4 DORA, hai bản tin nào được Client gửi đi và dùng cặp cổng nguồn → đích UDP nào?',
    options: [
      { id: 'A', text: 'Discover và Request; UDP nguồn 68 → đích 67', explanation: 'Chính xác! Client luôn gửi từ UDP 68 tới Server ở UDP 67 trong hai bước Discover (D) và Request (R).' },
      { id: 'B', text: 'Offer và Acknowledge; UDP nguồn 68 → đích 67', explanation: 'Offer và ACK là bản tin do Server gửi về cho Client (UDP 67 → 68).' },
      { id: 'C', text: 'Discover và Offer; UDP nguồn 67 → đích 68', explanation: 'Offer là của Server, không phải Client, và bị ngược số cổng.' },
      { id: 'D', text: 'Discover và Request; TCP nguồn 68 → đích 67', explanation: 'DHCPv4 chạy trên UDP (không dùng TCP) vì máy Client ban đầu chưa có IP để bắt tay TCP.' },
    ],
    correctId: 'A',
  },
];

export const DOMAIN1_TROUBLESHOOT: TroubleshootCase[] = [
  {
    id: 'ts-1-1',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    title: 'Đọc bộ đếm show interfaces khoanh vùng nghẽn mạng bất thường trên uplink',
    scenario:
      'Người dùng ở tầng 3 phàn nàn truy cập máy chủ file rất chậm và thường xuyên rớt kết nối RDP (Remote Desktop — điều khiển máy tính từ xa). Bạn đăng nhập vào Switch tầng 3 (SW3) và kiểm tra cổng uplink FastEthernet0/24 nối về Switch Core.',
    commandUsed: 'show interfaces fastEthernet 0/24',
    showOutput: `SW3# show interfaces fastEthernet 0/24
FastEthernet0/24 is up, line protocol is up (connected)
  Hardware is Fast Ethernet, address is 001b.d512.aa18 (bia 001b.d512.aa18)
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 100 usec
  Half-duplex, 100Mb/s, media type is 10/100BaseTX
     198420 packets input, 140982112 bytes, 0 no buffer
     312 input errors, 289 CRC, 0 frame, 0 overrun, 0 ignored
     184210 packets output, 129441200 bytes, 0 underruns
     4812 output errors, 5920 collisions, 0 interface resets
     0 babbles, 4195 late collision, 1204 deferred`,
    questionPrompt: 'Chỉ rõ hai dấu hiệu bất thường nhất trong output này, xác định nguyên nhân gốc rễ và cách sửa trên cả hai Switch.',
    hint: 'Nhìn dòng chế độ Duplex và dòng cuối cùng (late collision / collisions).',
    rootCause:
      'Duplex Mismatch! Cổng SW3 Fa0/24 đang chạy Half-duplex, 100Mb/s (thường do SW3 để auto còn Switch Core đầu bên kia đặt cứng speed 100 / duplex full) khiến phát sinh tới 4.195 Late Collisions và 5.920 Collisions!',
    fixCommands: `! Áp dụng đồng bộ trên CẢ SW3 Fa0/24 VÀ cổng đối diện trên Switch Core:
SW3(config)# interface fastEthernet 0/24
SW3(config-if)# speed auto
SW3(config-if)# duplex auto
SW3(config-if)# end
SW3# clear counters fastEthernet 0/24`,
    verificationCommand: 'show interfaces fastEthernet 0/24 | include duplex|collision|CRC',
  },
  {
    id: 'ts-1-3',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    title: 'Máy trạm phòng Nhân sự không truy cập được máy chủ kế toán khác subnet',
    scenario:
      'Phòng Nhân sự dùng subnet 192.168.40.128/26 (Gateway trên R1 là 192.168.40.129/26). Máy chủ Kế toán ở 192.168.40.20/26. Một nhân viên mới tự đặt IP tĩnh trên máy tính và báo chỉ ping được đồng nghiệp cùng phòng, KHÔNG ping được máy chủ Kế toán 192.168.40.20.',
    commandUsed: 'ipconfig (trên PC Nhân sự)',
    showOutput: `Ethernet adapter Ethernet:
   IPv4 Address. . . . . . . . . . . : 192.168.40.145
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.40.129`,
    questionPrompt: 'Tại sao PC Nhân sự vẫn ping được các máy cùng phòng (192.168.40.130–190) và Gateway .129, nhưng KHÔNG ping được máy chủ 192.168.40.20?',
    hint: 'So sánh Subnet Mask của PC (255.255.255.0 = /24) với Subnet Mask thiết kế của mạng (/26 = 255.255.255.192).',
    rootCause:
      'PC bị cấu hình sai Subnet Mask là /24 (255.255.255.0) thay vì /26 (255.255.255.192). Với mask /24, PC hiểu nhầm toàn bộ 192.168.40.0 – 192.168.40.255 là CÙNG MẠNG LAN, nên khi ping 192.168.40.20 nó gửi ARP broadcast trong LAN thay vì đẩy gói tin tới Default Gateway 192.168.40.129!',
    fixCommands: `! Đổi Subnet Mask trên PC Nhân sự thành 255.255.255.192 (/26)
! Trên Windows (PowerShell quyền Admin) hoặc giao diện Network Settings:
netsh interface ip set address "Ethernet" static 192.168.40.145 255.255.255.192 192.168.40.129`,
    verificationCommand: 'ping 192.168.40.20',
  },
  {
    id: 'ts-1-4',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    title: 'Router R1 không chuyển tiếp lưu lượng IPv6 giữa hai LAN dù cả hai cổng đều [up/up]',
    scenario:
      'Kỹ sư gán địa chỉ IPv6 cho cả hai cổng G0/0 và G0/1 của R1. Từ PC1 (2001:db8:1::10/64) ping được R1 G0/0 (2001:db8:1::1), nhưng ping sang PC2 (2001:db8:2::20/64) thất bại và SLAAC cũng không hoạt động.',
    commandUsed: 'show ipv6 interface g0/0',
    showOutput: `R1# show ipv6 interface g0/0
GigabitEthernet0/0 is up, line protocol is up
  IPv6 is enabled, link-local address is FE80::1
  No Virtual link-local address(es):
  Global unicast address(es):
    2001:DB8:1::1, subnet is 2001:DB8:1::/64
  Joined group address(es):
    FF02::1
    FF02::1:FF00:1
  MTU is 1500 bytes
  ND DAD is enabled, number of DAD attempts: 1`,
    questionPrompt: 'Nhìn mục "Joined group address(es)" — địa chỉ Multicast quan trọng nào đang BỊ THIẾU và điều đó chứng tỏ Router thiếu lệnh gì?',
    hint: 'Một Router thực thụ đang bật định tuyến IPv6 phải tham gia nhóm Multicast FF02::2 (All-Routers).',
    rootCause:
      'Mục Joined group address(es) chỉ có FF02::1 (All-Nodes) mà THIẾU FF02::2 (All-Routers)! Điều này chứng tỏ trên R1 CHƯA bật lệnh ipv6 unicast-routing ở Global Configuration Mode.',
    fixCommands: `R1# configure terminal
R1(config)# ipv6 unicast-routing
R1(config)# end`,
    verificationCommand: 'show ipv6 interface g0/0 | include FF02::2',
  },
  {
    id: 'ts-1-5',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    title: 'Phân tích output netsh wlan tìm nguyên nhân Wi-Fi văn phòng chậm & nhiễu nặng',
    scenario:
      'Hai khu vực ngồi liền kề nhau đều dùng chung Wi-Fi băng tần 2.4 GHz. Nhân viên khu B báo mất gói liên tục mỗi khi khu A họp video. Bạn chạy netsh wlan show interfaces trên laptop ở khu B và xem cấu hình AP khu A (đang chạy Channel 1).',
    commandUsed: 'netsh wlan show interfaces',
    showOutput: `    Name                   : Wi-Fi
    SSID                   : Office-2.4G
    BSSID                  : 68:ca:e4:12:34:88
    Radio type             : 802.11n
    Authentication         : WPA2-Personal
    Cipher                 : TKIP
    Band                   : 2.4 GHz
    Channel                : 3
    Receive rate (Mbps)    : 54
    Transmit rate (Mbps)   : 54
    Signal                 : 78%`,
    questionPrompt: 'Chỉ ra HAI vấn đề lớn trong output này (một về kênh RF và một về chuẩn mã hóa bảo mật/tốc độ).',
    hint: 'Kiểm tra số Channel (so với AP khu A đang ở Channel 1) và kiểm tra dòng Cipher (TKIP vs CCMP/AES).',
    rootCause:
      '1) Lỗi ACI (Adjacent-Channel Interference): AP khu A dùng Channel 1 còn AP khu B dùng Channel 3 trên 2.4 GHz — hai kênh chồng lấn dải tần gây hỏng frame liên tục. 2) Lỗi bảo mật & tốc độ: Cipher đang cấu hình TKIP (lỗi thời, kém an toàn và theo chuẩn IEEE 802.11n sẽ ép tốc độ tụt xuống mức legacy 54 Mbps thay vì dùng AES-CCMP!).',
    fixCommands: `! 1. Đổi kênh AP khu B từ Channel 3 sang Channel 6 (hoặc 11) trong bộ ba 1-6-11 (hoặc chuyển người dùng sang 5 GHz).
! 2. Đổi mã hóa từ TKIP sang AES-CCMP (WPA2/WPA3-Personal hoặc Enterprise) trên AP/WLC.`,
    verificationCommand: 'netsh wlan show interfaces (kiểm tra Channel = 6/11 và Cipher = CCMP)',
  },
  {
    id: 'ts-1-6',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    title: 'Máy trạm Ubuntu Linux ping được nội bộ nhưng báo "Network is unreachable" khi ra Internet',
    scenario:
      'Kỹ sư gán IP tĩnh cho máy Ubuntu vừa cài đặt ở văn phòng (mạng 192.168.10.0/24, Gateway 192.168.10.1). Máy ping được 192.168.10.1 nhưng khi chạy ping 8.8.8.8 lập tức báo "ping: connect: Network is unreachable".',
    commandUsed: 'ip -br addr (-br = brief, hiển thị gọn) & ip route',
    showOutput: `$ ip -br addr show ens33
ens33            UP             192.168.10.50/24 fe80::20c:29ff:fe11:2233/64

$ ip route
192.168.10.0/24 dev ens33 proto kernel scope link src 192.168.10.50`,
    questionPrompt: 'Đọc output của ip route và chỉ ra chính xác cấu hình bị thiếu trên máy Linux này.',
    hint: 'Trong bảng ip route hiện chỉ có đúng 1 tuyến mạng nội bộ 192.168.10.0/24 — thiếu tuyến nào để đi ra mọi đích khác?',
    rootCause:
      'Máy Linux bị thiếu tuyến mặc định (Default Gateway / default route)! Do không có dòng "default via 192.168.10.1 dev ens33", nhân Linux trả về ngay lỗi Network is unreachable mà không gửi bất kỳ gói nào ra dây.',
    fixCommands: `# Thêm tạm thời Default Gateway để kiểm chứng ngay:
sudo ip route add default via 192.168.10.1 dev ens33
# (Lưu cố định vào file /etc/netplan/*.yaml hoặc nmcli để giữ sau khi reboot)`,
    verificationCommand: 'ip route && ping -c 4 8.8.8.8',
  },
  {
    id: 'ts-1-6-win',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    title: 'Máy Windows ping được 8.8.8.8 nhưng không mở được bất kỳ trang web nào',
    scenario:
      'Một máy tính Windows trong văn phòng vừa được cấu hình lại IP tĩnh. Nhân viên vẫn ping ra 8.8.8.8 bình thường nhưng trình duyệt báo lỗi không tìm thấy trang web.',
    commandUsed: 'ipconfig /all & nslookup cisco.com',
    showOutput: `Ethernet adapter Ethernet0:
   DHCP Enabled. . . . . . . . . . . : No
   IPv4 Address. . . . . . . . . . . : 192.168.10.25(Preferred)
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.10.1
   DNS Servers . . . . . . . . . . . : 192.168.99.53

C:\\> nslookup cisco.com
DNS request timed out.
    timeout was 2 seconds.
Server:  UnKnown
Address:  192.168.99.53
*** Request to UnKnown timed out`,
    questionPrompt: 'Khoanh vùng tầng lỗi (L1/L2/L3 hay DNS) và cách xác minh nhanh ngay trên Windows.',
    hint: 'Nhìn dòng DNS Servers trong ipconfig /all và kết quả timeout của nslookup.',
    rootCause:
      'Kết nối IP (Layer 1–3) ra Internet hoàn toàn bình thường (ping 8.8.8.8 thông), nhưng máy trạm đang trỏ tới máy chủ DNS 192.168.99.53 không phản hồi (sai IP DNS server hoặc tường lửa chặn UDP 53 tới .99.53).',
    fixCommands: `! Bước 1: Thử hỏi trực tiếp một DNS server công cộng để xác nhận:
nslookup cisco.com 8.8.8.8
! Bước 2: Sửa lại IP DNS Server chính xác của doanh nghiệp (hoặc bật lại DHCP) trên card Ethernet0.`,
    verificationCommand: 'nslookup cisco.com',
  },
  {
    id: 'ts-1-7',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    title: 'Các PC mới cắm vào LAN 192.168.30.0/24 đều nhận 169.254.x.x dù DHCP Server hoạt động',
    scenario:
      'Router R1 phục vụ mạng LAN 192.168.30.0/24 qua cổng G0/0 và nối tới DHCP Server tập trung 10.10.50.10 qua cổng G0/1. Tuy nhiên mọi PC trên LAN 30 đều không lấy được IP từ DHCP Server.',
    commandUsed: 'show running-config (trích đoạn interface)',
    showOutput: `R1# show running-config | section interface GigabitEthernet
interface GigabitEthernet0/0
 description LAN-30-Users
 ip address 192.168.30.1 255.255.255.0
 duplex auto
 speed auto
!
interface GigabitEthernet0/1
 description To-Core-and-DHCP-Server
 ip address 10.10.50.1 255.255.255.0
 ip helper-address 10.10.50.10
 duplex auto
 speed auto`,
    questionPrompt: 'Phát hiện ngay lỗi cấu hình sai vị trí trong đoạn running-config trên và viết lệnh khắc phục.',
    hint: 'Gói DHCP Discover từ PC đi vào cổng nào của R1? Lệnh ip helper-address hiện đang nằm ở cổng nào?',
    rootCause:
      'Kỹ sư đã đặt nhầm lệnh ip helper-address 10.10.50.10 lên cổng G0/1 (hướng về Server) thay vì cổng G0/0 (cổng LAN tiếp nhận gói Broadcast DHCP Discover từ các PC)!',
    fixCommands: `R1# configure terminal
R1(config)# interface gigabitEthernet 0/1
R1(config-if)# no ip helper-address 10.10.50.10
R1(config-if)# exit
R1(config)# interface gigabitEthernet 0/0
R1(config-if)# ip helper-address 10.10.50.10
R1(config-if)# end`,
    verificationCommand: 'show ip interface gigabitEthernet 0/0 | include Helper',
  },
  {
    id: 'ts-1-7-pool',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    title: 'Nửa số nhân viên sáng nay cắm máy vào mạng LAN 20 nhận 169.254.x.x dù máy cũ vẫn vào mạng bình thường',
    scenario:
      'Mạng LAN 20 dùng subnet 192.168.20.0/26 (tổng 62 IP khả dụng) do Router R1 làm DHCP Server. Các máy bật từ hôm qua vẫn hoạt động, nhưng mọi laptop mới mở sáng nay đều rớt về APIPA 169.254.x.x.',
    commandUsed: 'show ip dhcp pool & show ip dhcp conflict',
    showOutput: `R1# show ip dhcp pool
Pool LAN-20 :
 Total addresses                : 62
 Leased addresses               : 40
 Excluded addresses             : 20
 Current index        IP address range                    Leased/Excluded/Total
 192.168.20.1         192.168.20.1     - 192.168.20.62     40    / 20    / 62

R1# show ip dhcp conflict
IP address        Detection method   Detection time          VRF
192.168.20.25     Ping               Dec 17 2026 08:12 AM
192.168.20.26     Ping               Dec 17 2026 08:14 AM`,
    questionPrompt: 'Tính toán dòng Leased/Excluded/Total cùng bảng conflict để chỉ ra nguyên nhân máy mới không nhận được IP và cách xử lý.',
    hint: 'Cộng số Leased addresses (40) + Excluded addresses (20) + số IP bị khóa do Conflict (2) rồi so với Total addresses (62).',
    rootCause:
      'DHCP Pool LAN-20 đã cạn sạch 100% địa chỉ khả dụng: 40 IP đang cấp (Leased) + 20 IP loại trừ (Excluded) + 2 IP bị khóa trong bảng conflict (192.168.20.25–26 do có thiết bị tự đặt IP tĩnh trùng vùng pool) = đúng 62/62 Total!',
    fixCommands: `! 1. Giảm dải excluded-address nếu không dùng hết 20 IP tĩnh, hoặc mở rộng subnet /26 lên /25.
! 2. Giảm thời gian lease (ví dụ lease 0 8 0 = 8 giờ) để thu hồi sớm IP của thiết bị di động.
! 3. Xử lý 2 máy đặt IP tĩnh trùng (.25, .26) rồi xóa bảng xung đột:
R1# clear ip dhcp conflict *`,
    verificationCommand: 'show ip dhcp pool',
  },
];

export const DOMAIN1_CLI_DRILLS: CliDrill[] = [
  {
    id: 'cli-1-1',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    title: 'Đưa cổng FastEthernet0/24 về chế độ tự động thương lượng chuẩn để hết Duplex Mismatch',
    promptMode: 'SW1(config)#',
    requirements: [
      'Vào chế độ cấu hình cổng FastEthernet0/24',
      'Đặt tốc độ về chế độ tự động (speed auto)',
      'Đặt song công về chế độ tự động (duplex auto)',
      'Bật tính năng tự đảo dây Auto-MDIX (mdix auto)',
    ],
    expectedLines: [
      'interface fastEthernet 0/24',
      'speed auto',
      'duplex auto',
      'mdix auto',
    ],
    acceptableAliases: {
      'interface fastEthernet 0/24': ['int fa0/24', 'int f0/24', 'interface fa0/24', 'interface fastethernet0/24'],
    },
    explanation:
      'Cấu hình speed auto + duplex auto + mdix auto ở cả hai đầu là chuẩn khuyến nghị của Cisco và IEEE 802.3 để tránh hoàn toàn lỗi lệch duplex và lệch pinout.',
  },
  {
    id: 'cli-1-3',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    title: 'Cấu hình 2 cổng Router theo sơ đồ VLSM (/25 và /26) không bị Overlapping',
    promptMode: 'R1(config)#',
    requirements: [
      'Vào cổng GigabitEthernet0/0, gán IP đầu tiên của mạng 192.168.50.0/25 (192.168.50.1 255.255.255.128) và bật cổng',
      'Vào cổng GigabitEthernet0/1, gán IP đầu tiên của mạng kế tiếp 192.168.50.128/26 (192.168.50.129 255.255.255.192) và bật cổng',
    ],
    expectedLines: [
      'interface gigabitEthernet 0/0',
      'ip address 192.168.50.1 255.255.255.128',
      'no shutdown',
      'interface gigabitEthernet 0/1',
      'ip address 192.168.50.129 255.255.255.192',
      'no shutdown',
    ],
    acceptableAliases: {
      'interface gigabitEthernet 0/0': ['int g0/0', 'int gi0/0', 'interface g0/0', 'interface gi0/0', 'interface gigabitethernet0/0'],
      'ip address 192.168.50.1 255.255.255.128': ['ip add 192.168.50.1 255.255.255.128'],
      'no shutdown': ['no shut'],
      'interface gigabitEthernet 0/1': ['int g0/1', 'int gi0/1', 'interface g0/1', 'interface gi0/1', 'interface gigabitethernet0/1'],
      'ip address 192.168.50.129 255.255.255.192': ['ip add 192.168.50.129 255.255.255.192'],
    },
    explanation:
      'Mạng 192.168.50.0/25 chiếm .0–.127 nên mạng VLSM kế tiếp bắt đầu từ 192.168.50.128/26 (.128–.191), đảm bảo hai cổng hoàn toàn không chồng lấn.',
  },
  {
    id: 'cli-1-4',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    title: 'Bật định tuyến IPv6 và cấu hình GUA theo EUI-64 + Link-Local trên R1 G0/0',
    promptMode: 'R1(config)#',
    requirements: [
      'Bật tính năng định tuyến IPv6 toàn cục (ipv6 unicast-routing)',
      'Vào cổng GigabitEthernet0/0',
      'Gán Global Unicast với prefix 2001:db8:acad:1::/64 sử dụng thuật toán Modified EUI-64',
      'Đặt địa chỉ Link-Local cố định là fe80::1',
      'Bật cổng lên (no shutdown)',
    ],
    expectedLines: [
      'ipv6 unicast-routing',
      'interface gigabitEthernet 0/0',
      'ipv6 address 2001:db8:acad:1::/64 eui-64',
      'ipv6 address fe80::1 link-local',
      'no shutdown',
    ],
    acceptableAliases: {
      'interface gigabitEthernet 0/0': ['int g0/0', 'int gi0/0', 'interface g0/0', 'interface gi0/0', 'interface gigabitethernet0/0'],
      'ipv6 address 2001:db8:acad:1::/64 eui-64': ['ipv6 add 2001:db8:acad:1::/64 eui-64'],
      'ipv6 address fe80::1 link-local': ['ipv6 add fe80::1 link-local'],
      'no shutdown': ['no shut'],
    },
    explanation:
      'Thứ tự này đảm bảo R1 định tuyến IPv6, phát gói Router Advertisement (RA) cho SLAAC, sinh 64-bit Interface ID tự động theo EUI-64 và có Link-Local dễ nhớ fe80::1.',
  },
  {
    id: 'cli-1-7',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    title: 'Cấu hình Router Cisco làm DHCPv4 Server cho mạng 192.168.10.0/24',
    promptMode: 'R1(config)#',
    requirements: [
      'Loại trừ dải IP tĩnh từ 192.168.10.1 đến 192.168.10.10',
      'Tạo DHCP Pool tên là LAN10',
      'Khai báo dải mạng cấp phát 192.168.10.0 255.255.255.0',
      'Khai báo Default Gateway là 192.168.10.1',
      'Khai báo DNS Server là 8.8.8.8',
    ],
    expectedLines: [
      'ip dhcp excluded-address 192.168.10.1 192.168.10.10',
      'ip dhcp pool LAN10',
      'network 192.168.10.0 255.255.255.0',
      'default-router 192.168.10.1',
      'dns-server 8.8.8.8',
    ],
    acceptableAliases: {
      'ip dhcp excluded-address 192.168.10.1 192.168.10.10': ['ip dhcp excluded 192.168.10.1 192.168.10.10'],
      'network 192.168.10.0 255.255.255.0': ['net 192.168.10.0 255.255.255.0', 'network 192.168.10.0 /24'],
      'default-router 192.168.10.1': ['default-r 192.168.10.1'],
      'dns-server 8.8.8.8': ['dns 8.8.8.8'],
    },
    explanation:
      'Chú ý ip dhcp excluded-address luôn chạy ở Global Config Mode (config)#, còn network / default-router / dns-server chạy bên trong (dhcp-config)#.',
  },
  {
    id: 'cli-1-7-relay',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    title: 'Cấu hình DHCPv4 Relay Agent trên cổng LAN G0/0 trỏ về DHCP Server 10.0.99.10',
    promptMode: 'R1(config)#',
    requirements: [
      'Đi vào cổng LAN hướng về máy trạm: GigabitEthernet0/0',
      'Chuyển tiếp yêu cầu DHCP Broadcast sang máy chủ DHCP tập trung tại 10.0.99.10',
    ],
    expectedLines: [
      'interface gigabitEthernet 0/0',
      'ip helper-address 10.0.99.10',
    ],
    acceptableAliases: {
      'interface gigabitEthernet 0/0': ['int g0/0', 'int gi0/0', 'interface g0/0', 'interface gi0/0', 'interface gigabitethernet0/0'],
      'ip helper-address 10.0.99.10': ['ip helper 10.0.99.10'],
    },
    explanation:
      'Lệnh ip helper-address bắt buộc đặt trên cổng LAN tiếp nhận gói DHCP Discover broadcast của Client (G0/0), giúp Router chuyển gói tin thành Unicast gửi tới 10.0.99.10.',
  },
];

export const DOMAIN1_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1-1-1',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    tag: '1.1 Duplex',
    front: 'Triệu chứng phân biệt giữa Speed Mismatch và Duplex Mismatch trên Cisco IOS?',
    back: '• Speed Mismatch: cổng rớt hẳn xuống down/down (notconnect).\n• Duplex Mismatch: cổng vẫn up/up nhưng rất chậm; đầu Full tăng CRC/Runts/Input Errors, đầu Half tăng Collisions & Late Collisions.',
  },
  {
    id: 'fc-1-1-2',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    tag: '1.1 Fiber DOM',
    front: 'Lệnh nào kiểm tra mức công suất quang Tx/Rx (dBm) trên Cisco Switch? Ký hiệu "--" cạnh Rx Power nghĩa là gì?',
    back: 'Lệnh: show interfaces transceiver detail.\n• "--" = Low Alarm (tín hiệu thu quá yếu: đứt/bẩn/gập cáp quang hoặc vượt cự ly).\n• "++" = High Alarm (quá mạnh, cần bộ suy hao).',
  },
  {
    id: 'fc-1-2-1',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    tag: '1.2 Virtualization',
    front: 'So sánh Hypervisor Type 1 vs Type 2 và VM vs Container?',
    back: '• Type 1 (ESXi, KVM, Hyper-V): chạy trực tiếp trên phần cứng.\n• Type 2 (VirtualBox, VMware Workstation): chạy trên Host OS.\n• VM có Guest OS/Kernel riêng; Container chia sẻ Host OS Kernel nên nhẹ và khởi động nhanh hơn.',
  },
  {
    id: 'fc-1-3-1',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    tag: '1.3 IPv4 Ranges',
    front: 'Liệt kê 3 dải IPv4 Private (RFC 1918), dải APIPA (RFC 3927) và dải Loopback?',
    back: '• Private RFC 1918: 10.0.0.0/8 | 172.16.0.0/12 (172.16–172.31) | 192.168.0.0/16\n• APIPA: 169.254.0.0/16\n• Loopback: 127.0.0.0/8',
  },
  {
    id: 'fc-1-3-2',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    tag: '1.3 Subnetting',
    front: 'Công thức tính Block Size và số Host khả dụng của một subnet IPv4?',
    back: '• Block Size = 256 - giá trị Mask ở Interesting Octet.\n• Số Host khả dụng = 2^(32 - CIDR) - 2 (trừ Network ID và Broadcast).',
  },
  {
    id: 'fc-1-4-1',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    tag: '1.4 IPv6 Prefixes',
    front: 'Tiền tố (Prefix) của IPv6 GUA, ULA, Link-Local, Loopback và Multicast?',
    back: '• GUA: 2000::/3\n• ULA: fc00::/7 (thực tế dùng fd00::/8)\n• Link-Local: fe80::/10\n• Loopback: ::1/128\n• Multicast: ff00::/8 (FF02::1 All-Nodes, FF02::2 All-Routers)',
  },
  {
    id: 'fc-1-4-2',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    tag: '1.4 EUI-64',
    front: 'Nêu 2 bước tính Modified EUI-64 từ địa chỉ MAC 48-bit và lệnh bắt buộc bật định tuyến IPv6 trên Cisco IOS?',
    back: '1. Chèn FF:FE vào chính giữa địa chỉ MAC (sau 24 bit đầu).\n2. Đảo bit thứ 7 (U/L bit) của byte đầu tiên (tương đương XOR với 0x02).\n• Lệnh bắt buộc: ipv6 unicast-routing (ở Global Config).',
  },
  {
    id: 'fc-1-5-1',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    tag: '1.5 Wireless RF',
    front: '3 kênh không chồng lấn ở 2.4 GHz là gì? Quy tắc +3 dB và +10 dB trong sóng RF?',
    back: '• 2.4 GHz non-overlapping: Kênh 1, 6, 11.\n• +3 dB = gấp đôi công suất (×2); -3 dB = giảm một nửa (÷2).\n• +10 dB = gấp 10 lần công suất (×10).',
  },
  {
    id: 'fc-1-5-2',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    tag: '1.5 Wi-Fi Security',
    front: 'Khác biệt bảo mật chính giữa WPA2-Personal, WPA3-Personal và WPA2/3-Enterprise?',
    back: '• WPA2-Personal: AES-CCMP + PSK (dễ bị dò mật khẩu offline).\n• WPA3-Personal: SAE (Dragonfly) chống dò offline + bắt buộc PMF (802.11w).\n• Enterprise: xác thực từng người dùng qua 802.1X + EAP + RADIUS server.',
  },
  {
    id: 'fc-1-6-1',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    tag: '1.6 Host CLI',
    front: 'Lệnh xem IP & Default Gateway tương ứng trên Windows, Linux và macOS? Giao thức mặc định của tracert vs traceroute?',
    back: '• Windows: ipconfig /all | route print (tracert dùng ICMP)\n• Linux: ip addr | ip route (traceroute mặc định dùng UDP)\n• macOS: ifconfig | netstat -rn / networksetup (traceroute dùng UDP)',
  },
  {
    id: 'fc-1-7-1',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    tag: '1.7 DHCPv4',
    front: 'Bốn bước DORA, cổng UDP, lease mặc định trên IOS và vị trí đặt lệnh ip helper-address?',
    back: '• DORA: Discover (Bcast) → Offer → Request (Bcast) → ACK.\n• Cổng: UDP 68 (Client) ↔ UDP 67 (Server). Lease mặc định IOS: 1 ngày.\n• ip helper-address đặt ở cổng LAN tiếp nhận Broadcast của Client (điền IP cổng vào trường giaddr).',
  },
];
