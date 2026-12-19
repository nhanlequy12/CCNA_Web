import type { QuizQuestion } from './exercises';

/**
 * CCNA 200-301 v2.0 Expanded Practice Bank — Domain 1 (1.1–1.7) & Domain 2 (2.1–2.5).
 * 100% original scenario, CLI-output, host-OS, and PCAP troubleshooting items strictly
 * aligned to Cisco 200-301 CCNA v2.0 Exam Topics (effective 03/02/2027).
 */

export const V2_BANK_D1_QUIZZES: QuizQuestion[] = [
  // =========================================================================
  // 1.1 Interface & Cable Diagnostics (6 questions, 1 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-1-1-a',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    question:
      'Một máy chủ sao lưu mới cắm vào cổng Gi1/0/12 của Switch Catalyst 9300 gặp lỗi truyền dữ liệu lớn liên tục bị rớt dù ping gói nhỏ thành công. Dựa vào kết quả show interfaces dưới đây, nguyên nhân gốc rễ chính xác nhất là gì?',
    codeSnippet: `SW-ACC1# show interfaces gigabitEthernet 1/0/12
GigabitEthernet1/0/12 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 40a6.b712.880c (bia 40a6.b712.880c)
  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec,
  Full-duplex, 1000Mb/s, media type is 10/100/1000BaseTX
     482910 packets input, 512904118 bytes, 0 no buffer
     0 runts, 1482 giants, 0 throttles
     1482 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored
     479102 packets output, 498112004 bytes, 0 underruns
     0 output errors, 0 collisions, 0 interface resets`,
    options: [
      {
        id: 'A',
        text: 'Lỗi Duplex Mismatch giữa máy chủ và cổng Gi1/0/12',
        explanation:
          'Duplex Mismatch ở 10/100 Mbps sinh Collisions/Late Collisions và CRC; ở đây cổng chạy Full-duplex 1000Mb/s với 0 collisions và 0 CRC.',
      },
      {
        id: 'B',
        text: 'Cáp mạng đồng bị nhiễu điện từ (EMI) nặng làm hỏng bit trên đường truyền',
        explanation:
          'Nhiễu EMI hoặc lỗi vật lý cáp sẽ làm tăng bộ đếm CRC và Frame errors; ở đây CRC = 0 và Frame = 0.',
      },
      {
        id: 'C',
        text: 'Lệch MTU (Jumbo Frames): máy chủ đang gửi khung lớn hơn 1518 byte trong khi cổng Switch chỉ cấu hình MTU 1500 byte',
        explanation:
          'Chính xác! Bộ đếm giants (1482) khớp chính xác với input errors (1482) trong khi CRC = 0 chứng tỏ các frame đến có FCS hợp lệ nhưng vượt quá kích thước tối đa 1518 byte (MTU 1500) của cổng Switch — điển hình khi máy chủ bật Jumbo Frames (MTU 9000) mà Switch chưa bật.',
      },
      {
        id: 'D',
        text: 'Bộ đệm nhận (input buffer) của Switch bị tràn do tốc độ máy chủ vượt quá 1 Gbps',
        explanation:
          'Tràn bộ đệm phần cứng sẽ làm tăng bộ đếm overruns hoặc no buffer/ignored; tất cả các chỉ số đó đều đang bằng 0.',
      },
    ],
    correctId: 'C',
    sourceNote: 'Cisco IOS XE 17 — Interface and Hardware Component Configuration Guide (Troubleshooting Ethernet Counters)',
  },
  {
    id: 'v2-q-1-1-b',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    question:
      'Kỹ sư đấu nối đường trục quang giữa hai tòa nhà cách nhau 1.800 mét (1,8 km) bằng cặp module SFP 1000BASE-SX (850 nm) trên cáp quang Multi-Mode OM3. Đường kết nối không thể lên ổn định và công suất thu quang rơi vào ngưỡng báo động thấp. Phương án khắc phục chuẩn xác nhất về mặt vật lý là gì?',
    codeSnippet: `SW-BLD-A# show interfaces gi1/0/49 transceiver detail
           Optical   Optical
           High Alarm  High Warn  Low Warn   Low Alarm
Port       Tx Power    Rx Power   Threshold  Threshold
---------  ----------  ---------  ---------  ---------
Gi1/0/49   -5.2 dBm    -24.8--    -17.0 dBm  -21.0 dBm
Media type: 1000BaseSX SFP (850 nm, MMF)`,
    options: [
      {
        id: 'A',
        text: 'Chuyển sang sử dụng cặp module 1000BASE-LX/LH (1310 nm) cùng cáp quang Single-Mode (SMF 9/125 µm)',
        explanation:
          'Chính xác! 1000BASE-SX (850 nm) trên cáp Multi-Mode chỉ đáp ứng cự ly tối đa 550 m theo chuẩn IEEE 802.3z (không thể chạy 1,8 km). Cáp Single-Mode (SMF) kết hợp 1000BASE-LX/LH (1310 nm) hỗ trợ tới 10 km nên khắc phục triệt để lỗi vượt khoảng cách.',
      },
      {
        id: 'B',
        text: 'Lắp thêm bộ suy hao quang (optical attenuator) 10 dB vào đầu nhận Rx trên Gi1/0/49',
        explanation:
          'Tín hiệu thu đang bị suy hao quá yếu (-24.8-- dBm, Low Alarm); lắp thêm bộ suy hao sẽ làm tín hiệu càng yếu hơn (âm hơn).',
      },
      {
        id: 'C',
        text: 'Thay cáp quang OM3 bằng cáp đồng Cat6A chống nhiễu S/FTP để kéo dài 1.800 mét',
        explanation:
          'Cáp đồng xoắn đôi Ethernet (Cat5e/Cat6/Cat6A) có giới hạn chiều dài tối đa chỉ 100 mét, không thể kéo 1.800 mét.',
      },
      {
        id: 'D',
        text: 'Cấu hình lệnh speed 1000 và duplex full cứng trên cả hai cổng quang để tăng tầm phát laser',
        explanation:
          'Cấu hình CLI speed/duplex không làm thay đổi công suất quang vật lý hay giới hạn tán sắc của sợi quang Multi-Mode.',
      },
    ],
    correctId: 'A',
    sourceNote: 'IEEE 802.3z / Cisco Gigabit Ethernet Transceiver Modules Compatibility Matrix',
  },
  {
    id: 'v2-q-1-1-c',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    question:
      'Một máy trạm mới trang bị card mạng 1000BASE-T cắm vào cổng GigabitEthernet1/0/7 (để speed auto, duplex auto) qua sợi cáp Cat6 đi âm tường dài 45 mét. Cổng lên trạng thái connected nhưng tốc độ chỉ đạt 100Mb/s (a-100) thay vì 1000Mb/s. Khi đo bằng máy test dây, kỹ thuật viên thấy cặp dây chân 4-5 bị hở mạch (open). Giải thích kỹ thuật nào chính xác?',
    options: [
      {
        id: 'A',
        text: 'Cáp Cat6 chỉ hỗ trợ tối đa 100 Mbps nếu chiều dài vượt quá 30 mét',
        explanation:
          'Cáp Cat6 hỗ trợ chuẩn 1000BASE-T (1 Gbps) ở khoảng cách lên tới 100 mét (thậm chí 10GBASE-T tới 55 mét).',
      },
      {
        id: 'B',
        text: 'Cặp chân 4-5 chỉ dùng để cấp nguồn PoE và không ảnh hưởng tới tốc độ 1000BASE-T',
        explanation:
          'Trong 1000BASE-T, cả 4 cặp dây (bao gồm 4-5 và 7-8) đều mang dữ liệu Gigabit; hở cặp 4-5 chắc chắn làm mất khả năng chạy 1 Gbps.',
      },
      {
        id: 'C',
        text: 'Cổng Switch bị tắt tính năng Auto-MDIX nên không thể đạt 1000 Mbps',
        explanation:
          'Lỗi hở mạch cặp chân 4-5 là lỗi đứt dây vật lý; Auto-MDIX chỉ tự động đảo cặp phát/thu chứ không sửa được dây bị đứt.',
      },
      {
        id: 'D',
        text: '1000BASE-T yêu cầu cả 4 cặp dây (1-2, 3-6, 4-5, 7-8) còn nguyên vẹn, còn 100BASE-TX chỉ cần 2 cặp (1-2 và 3-6) nên cổng tự lùi tốc độ về 100 Mbps',
        explanation:
          'Chính xác! Chuẩn IEEE 802.3ab (1000BASE-T) truyền song công đồng thời trên cả 4 cặp dây. Khi cặp 4-5 hoặc 7-8 bị đứt/bấm hở nhưng cặp 1-2 và 3-6 vẫn thông, quá trình Auto-Negotiation sẽ tự hạ tốc độ xuống 100BASE-TX.',
      },
    ],
    correctId: 'D',
    sourceNote: 'IEEE 802.3ab (1000BASE-T) / ANSI/TIA-568 Structured Cabling Standard',
  },
  {
    id: 'v2-q-1-1-d',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    question:
      'Một cổng FastEthernet0/12 nối tới bộ điều khiển nhà xưởng chạy dọc theo máng cáp động lực 3 pha xuất hiện kết quả show interfaces như bên dưới. Bộ đếm runts và CRC tăng liên tục cho biết điều gì?',
    codeSnippet: `SW-PLANT# show interfaces fastEthernet 0/12
FastEthernet0/12 is up, line protocol is up (connected)
  Full-duplex, 100Mb/s, media type is 10/100BaseTX
     245110 packets input, 168904210 bytes, 0 no buffer
     946 runts, 0 giants, 0 throttles
     1892 input errors, 1892 CRC, 412 frame, 0 overrun, 0 ignored
     210440 packets output, 149220110 bytes, 0 underruns
     0 output errors, 0 collisions, 0 interface resets`,
    options: [
      {
        id: 'A',
        text: 'Cổng đang nhận các frame bị cụt dưới 64 byte (runts) kèm lỗi kiểm tra toàn vẹn FCS (CRC), nhiều khả năng do nhiễu điện từ EMI mạnh, cáp/đầu bấm RJ-45 kém hoặc card mạng đầu bên kia lỗi',
        explanation:
          'Chính xác! Runts là các frame nhỏ hơn kích thước tối thiểu 64 byte của Ethernet; kết hợp với CRC và Frame errors tăng mạnh trên link Full-duplex (0 collisions) chỉ thẳng vào lỗi tầng vật lý (nhiễu EMI từ cáp động lực chạy sát cáp UTP không chống nhiễu, cáp hỏng hoặc NIC lỗi).',
      },
      {
        id: 'B',
        text: 'Thiết bị đầu bên kia đang gửi Jumbo Frames có kích thước 9000 byte',
        explanation:
          'Jumbo Frames lớn hơn 1518 byte sẽ làm tăng bộ đếm giants (ở đây giants = 0), không làm tăng runts.',
      },
      {
        id: 'C',
        text: 'Switch bị lỗi tràn bộ đệm CPU khi xử lý quá nhiều gói tin định tuyến',
        explanation:
          'Tràn bộ đệm nhận sẽ tăng overruns/ignored/no buffer, không tạo ra runts và CRC errors.',
      },
      {
        id: 'D',
        text: 'Mất đồng bộ tốc độ (Speed Mismatch) giữa hai đầu kết nối',
        explanation:
          'Speed Mismatch khiến liên kết rớt hoàn toàn xuống down/down chứ không duy trì up/up với hàng trăm nghìn gói tin đã truyền.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco IOS XE 17 — Interface and Hardware Component Config Guide (show interfaces Field Descriptions)',
  },
  {
    id: 'v2-q-1-1-e',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    question:
      'Trong phòng máy chủ, kỹ sư dùng tạm hai module quang đường dài 10GBASE-ER (tầm xa 40 km) nối hai Switch đặt cạnh nhau trên cùng một tủ rack bằng dây nhảy quang SMF dài 3 mét. Kết quả kiểm tra quang học hiển thị như dưới đây. Bạn đánh giá tình huống này ra sao và cần xử lý thế nào?',
    codeSnippet: `SW-CORE1# show interfaces tenGigabitEthernet 1/1/1 transceiver detail
           Optical   Optical
           High Alarm  High Warn  Low Warn   Low Alarm
Port       Tx Power    Rx Power   Threshold  Threshold
---------  ----------  ---------  ---------  ---------
Te1/1/1    +2.4 dBm    +1.9++     -15.8 dBm  -19.8 dBm
High Alarm Rx Threshold: -1.0 dBm`,
    options: [
      {
        id: 'A',
        text: 'Sợi quang bị gập góc quá nhỏ làm suy hao tín hiệu thu xuống mức nguy hiểm',
        explanation:
          'Gập cáp quang làm suy hao mạnh dẫn đến Low Alarm (dấu -- và số dBm rất âm), không tạo ra High Alarm (++).',
      },
      {
        id: 'B',
        text: 'Đầu thu quang (Rx) đang bị quá tải công suất sáng (+1.9++ dBm vượt ngưỡng High Alarm -1.0 dBm), cần lắp bộ suy hao quang (attenuator) hoặc thay bằng module cự ly phù hợp như 10GBASE-SR/LR hoặc cáp DAC',
        explanation:
          'Chính xác! Dấu ++ báo hiệu High Alarm: module 10GBASE-ER phát công suất rất mạnh cho cự ly 40 km; khi nối thẳng qua dây 3 mét sẽ gây bão hòa (hoặc cháy hỏng) bộ thu quang. Giải pháp là gắn bộ suy hao quang phù hợp hoặc đổi sang cáp DAC / module SR/LR.',
      },
      {
        id: 'C',
        text: 'Công suất thu càng dương thì tốc độ truyền càng nhanh, có thể bỏ qua cảnh báo ++',
        explanation:
          'Vượt ngưỡng High Alarm Rx có thể gây lỗi bit nặng, mất link và hư hại vĩnh viễn photodiode thu quang.',
      },
      {
        id: 'D',
        text: 'Cổng Te1/1/1 bị cấu hình nhầm chế độ Half-Duplex nên công suất tăng bất thường',
        explanation:
          'Ethernet 10 Gbps chỉ vận hành Full-Duplex và chế độ duplex không liên quan đến công suất quang dBm.',
      },
    ],
    correctId: 'B',
    sourceNote: 'Cisco 10GBASE SFP+ Modules Data Sheet / IOS XE 17 DOM Transceiver Monitoring Guide',
  },
  {
    id: 'v2-q-1-1-f',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    question:
      'Hai Switch Catalyst 9300 kết nối với nhau qua cổng quang SFP+ 10 Gbps nhưng liên kết vẫn ở trạng thái down/down (notconnect). HAI nguyên nhân vật lý nào sau đây có thể trực tiếp gây ra tình trạng này? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Đấu sai cực tính sợi quang (đầu phát Tx nối thẳng vào đầu phát Tx thay vì đảo chéo Tx-to-Rx)',
        explanation:
          'Chính xác! Cáp quang song công (duplex LC) bắt buộc phải đảo chéo Tx đầu này vào Rx đầu kia; nếu nối thẳng Tx–Tx và Rx–Rx thì cả hai đầu đều không nhận được ánh sáng nên link ở trạng thái down/down.',
      },
      {
        id: 'B',
        text: 'Tắt tính năng Auto-MDIX (no mdix auto) trên cổng quang SFP+',
        explanation:
          'Sai: Auto-MDIX chỉ áp dụng cho giao diện cáp đồng xoắn đôi RJ-45, không hoạt động trên module quang SFP+.',
      },
      {
        id: 'C',
        text: 'Một đầu cắm module 10GBASE-SR (850 nm) trong khi đầu đối diện cắm module 10GBASE-LR (1310 nm)',
        explanation:
          'Chính xác! Lệch bước sóng quang (850 nm vs 1310 nm) và loại module (SR vs LR) khiến bộ thu quang không giải mã được tín hiệu của nhau, làm link không thể lên.',
      },
      {
        id: 'D',
        text: 'Dùng cáp quang Single-Mode OS2 (9/125 µm) dài 2 km cho cặp module 10GBASE-LR',
        explanation:
          'Sai: 10GBASE-LR trên sợi quang Single-Mode OS2 hỗ trợ cự ly lên đến 10 km nên 2 km hoàn toàn hợp lệ.',
      },
      {
        id: 'E',
        text: 'Cả hai cổng quang đều không cấu hình lệnh speed 1000 thủ công',
        explanation:
          'Sai: Module SFP+ 10G hoạt động ở tốc độ 10 Gbps; không cần (và không nên) ép speed 1000.',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'C'],
    sourceNote: 'IEEE 802.3ae (10GBASE-SR / 10GBASE-LR) / Cisco IOS XE 17 Interface Config Guide',
  },

  // =========================================================================
  // 1.2 Hypervisors, Virtual Machines, and Containers (5 questions, 1 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-1-2-a',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    isNewV2: true,
    question:
      'Một máy chủ ứng dụng web chạy dưới dạng Virtual Machine (VM) trên máy chủ ảo hóa cần nhận địa chỉ IP trực tiếp từ DHCP Server của mạng VLAN 20 doanh nghiệp và cho phép các máy trạm trong mạng LAN truy cập trực tiếp không cần Port Forwarding. Chế độ kết nối mạng ảo (vSwitch) nào phải được cấu hình cho vNIC của VM?',
    options: [
      {
        id: 'A',
        text: 'Host-Only networking',
        explanation:
          'Host-Only chỉ cho phép VM giao tiếp với máy chủ vật lý (host) và các VM khác trong cùng mạng cô lập, hoàn toàn không ra được mạng vật lý VLAN 20.',
      },
      {
        id: 'B',
        text: 'NAT networking',
        explanation:
          'Ở chế độ NAT, VM dùng dải IP riêng nội bộ của hypervisor và đi ra ngoài bằng IP của host; các thiết bị trên VLAN 20 không thể kết nối trực tiếp vào VM nếu không cấu hình Port Forwarding.',
      },
      {
        id: 'C',
        text: 'Internal Loopback-Only interface',
        explanation:
          'Giao diện Loopback chỉ phục vụ kiểm thử nội bộ bên trong chính Guest OS, không thể kết nối tới Switch hay DHCP Server bên ngoài.',
      },
      {
        id: 'D',
        text: 'Bridged (External vSwitch gắn với cổng pNIC nối vào VLAN 20)',
        explanation:
          'Chính xác! Chế độ Bridged / External vSwitch bắc cầu trực tiếp vNIC của VM vào miền broadcast Layer 2 của mạng vật lý VLAN 20, giúp VM nhận IP trực tiếp từ DHCP Server doanh nghiệp và giao tiếp ngang hàng với các thiết bị LAN khác.',
      },
    ],
    correctId: 'D',
    sourceNote: 'Cisco CCNA 200-301 v2.0 Official Blueprint (1.2) — Virtualization & vSwitch Networking',
  },
  {
    id: 'v2-q-1-2-b',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    isNewV2: true,
    question:
      'Trên máy chủ Linux chạy Docker Engine, hai container ứng dụng Web và API đang gắn vào mạng bridge mặc định (docker0) như đầu ra bên dưới. Lưu lượng giữa hai container đi qua thành phần nào và cách phổ biến để máy trạm bên ngoài mạng LAN truy cập cổng 80 của container Web là gì?',
    codeSnippet: `$ ip -br addr show docker0
docker0          UP             172.17.0.1/16 fe80::42:9eff:fe11:2233/64

$ docker ps --format "table {{.Names}}\\t{{.Ports}}"
NAMES     PORTS
web-app   0.0.0.0:8080->80/tcp
api-svc   5000/tcp`,
    options: [
      {
        id: 'A',
        text: 'Hai container trao đổi trực tiếp qua cầu nối phần mềm ảo docker0 (thông qua các cặp veth trong từng network namespace); máy bên ngoài truy cập vào IP của Linux Host ở cổng TCP 8080 nhờ cơ chế Port Mapping (NAT)',
        explanation:
          'Chính xác! Trong mô hình container bridge mặc định, mỗi container có network namespace riêng nối vào switch ảo docker0 qua giao diện veth; để lộ dịch vụ ra ngoài host, runtime ánh xạ cổng host 8080 sang cổng 80 của container bằng NAT/iptables.',
      },
      {
        id: 'B',
        text: 'Mọi gói tin giữa web-app và api-svc bắt buộc phải đi ra ngoài Switch vật lý rồi vòng lại cổng eth0 của máy chủ Linux',
        explanation:
          'Hai container cùng mạng bridge docker0 trao đổi trực tiếp trong bộ nhớ nhân Linux qua cầu nối ảo docker0, không cần đẩy ra Switch vật lý.',
      },
      {
        id: 'C',
        text: 'Các máy trạm bên ngoài mạng LAN có thể kết nối thẳng tới 172.17.0.2:80 mà không cần định tuyến hay ánh xạ cổng',
        explanation:
          'Dải 172.17.0.0/16 của docker0 là mạng nội bộ phía sau NAT trên Linux Host; mạng LAN bên ngoài mặc định không biết đường định tuyến trực tiếp tới 172.17.0.2.',
      },
      {
        id: 'D',
        text: 'Docker tự tạo một Type 1 Hypervisor riêng cho mỗi container để cấp card mạng vật lý độc lập',
        explanation:
          'Docker là Container Runtime chạy trên Host OS Kernel, không tạo Type 1 Hypervisor hay card mạng vật lý riêng.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Docker Engine Networking Reference (Bridge Driver) / Linux Kernel Network Namespaces & veth',
  },
  {
    id: 'v2-q-1-2-c',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    question:
      'Một doanh nghiệp cần triển khai thiết bị định tuyến ảo (Cisco Catalyst 8000V) phục vụ lưu lượng sản xuất (production) với độ trễ thấp và tính sẵn sàng cao. Vì sao kiến trúc Type 1 (Bare-Metal) Hypervisor được ưu tiên thay vì Type 2 (Hosted) Hypervisor?',
    options: [
      {
        id: 'A',
        text: 'Type 2 Hypervisor hoàn toàn không hỗ trợ gán địa chỉ IPv4/IPv6 cho máy ảo',
        explanation:
          'Type 2 Hypervisor (VirtualBox, VMware Workstation) vẫn hỗ trợ đầy đủ TCP/IP IPv4/IPv6 cho máy ảo.',
      },
      {
        id: 'B',
        text: 'Type 1 Hypervisor cài trực tiếp lên phần cứng vật lý mà không cần Host OS trung gian, giảm hao phí tài nguyên lập lịch/driver, giảm bề mặt tấn công và tối ưu hiệu năng I/O mạng',
        explanation:
          'Chính xác! Việc loại bỏ lớp Host OS đa dụng (Windows/macOS/desktop Linux) giúp Type 1 Hypervisor phân bổ trực tiếp CPU, RAM và truy cập phần cứng mạng ổn định, an toàn và hiệu năng cao hơn cho môi trường Data Center.',
      },
      {
        id: 'C',
        text: 'Type 1 Hypervisor cho phép mọi máy ảo dùng chung duy nhất một nhân hệ điều hành nên không cần Guest OS',
        explanation:
          'Dùng chung nhân Host OS là đặc trưng của Container, KHÔNG phải máy ảo chạy trên Type 1 Hypervisor (mỗi VM trên Type 1 vẫn có Guest OS Kernel độc lập).',
      },
      {
        id: 'D',
        text: 'Type 1 Hypervisor bắt buộc phải chạy trên laptop cá nhân có sẵn Windows 11',
        explanation:
          'Ngược lại — Type 2 Hypervisor mới chạy bên trên Windows 11/macOS của laptop cá nhân.',
      },
    ],
    correctId: 'B',
    sourceNote: 'Cisco CCNA 200-301 v2.0 Official Blueprint (1.2) — Type 1 vs Type 2 Hypervisors',
  },
  {
    id: 'v2-q-1-2-d',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    isNewV2: true,
    question:
      'Một nhóm kỹ sư muốn chạy trực tiếp một container đóng gói ứng dụng nhân Windows (native Windows container image) trên máy chủ Linux Ubuntu đang cài Docker Engine mà không dùng máy ảo trung gian. Vì sao việc này không thực hiện được?',
    options: [
      {
        id: 'A',
        text: 'Vì Docker không hỗ trợ hệ điều hành Linux',
        explanation:
          'Docker ra đời và hoạt động nguyên bản tốt nhất trên nhân Linux.',
      },
      {
        id: 'B',
        text: 'Vì máy chủ Linux thiếu giao diện đồ họa (GUI) để chạy container',
        explanation:
          'Container chạy hoàn toàn qua CLI/API và không yêu cầu GUI trên máy chủ.',
      },
      {
        id: 'C',
        text: 'Vì container phụ thuộc và chia sẻ trực tiếp nhân hệ điều hành (OS Kernel) của máy chủ Host; một Windows container đòi hỏi lời gọi hệ thống (syscalls) của nhân Windows nên không thể chạy nguyên bản trên nhân Linux',
        explanation:
          'Chính xác! Khác với VM (chứa trọn bộ Guest OS Kernel riêng nên có thể chạy Windows VM trên Linux KVM), Container chia sẻ trực tiếp Host OS Kernel qua cơ chế namespaces và cgroups nên bắt buộc phải tương thích cùng họ nhân OS với Host.',
      },
      {
        id: 'D',
        text: 'Vì container chỉ dùng để chạy máy chủ web tĩnh, không chạy được ứng dụng nhị phân',
        explanation:
          'Container chạy được mọi loại tiến trình/nhị phân tương thích với nhân Host OS (database, API, proxy, agent mạng...).',
      },
    ],
    correctId: 'C',
    sourceNote: 'OCI Runtime Specification / Cisco CCNA 200-301 v2.0 (1.2) — VM vs Container Architecture',
  },
  {
    id: 'v2-q-1-2-e',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    isNewV2: true,
    question:
      'HAI phát biểu nào sau đây mô tả ĐÚNG về kết nối mạng của Virtual Machine (VM) và Container trên hạ tầng máy chủ hiện đại? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Virtual Switch (vSwitch) trong Hypervisor có thể chuyển mạch lưu lượng nội bộ giữa các VM trên cùng máy chủ vật lý mà không cần gửi frame ra Switch vật lý bên ngoài',
        explanation:
          'Chính xác! vSwitch duy trì bảng chuyển mạch Layer 2 ngay trong Hypervisor nên lưu lượng giữa hai VM cùng Port Group/VLAN trên cùng host đi thẳng qua RAM với độ trễ cực thấp.',
      },
      {
        id: 'B',
        text: 'Mỗi Container trên Linux có thể sở hữu bảng định tuyến, giao diện ảo (veth) và địa chỉ IP riêng nhờ cơ chế cô lập Network Namespace',
        explanation:
          'Chính xác! Dù dùng chung nhân Linux, mỗi container được cấp một Network Namespace riêng biệt với giao diện loopback, veth, IP và bảng định tuyến độc lập.',
      },
      {
        id: 'C',
        text: 'Một máy chủ ảo hóa chạy 12 VM thuộc 4 VLAN khác nhau bắt buộc phải lắp tối thiểu 12 card mạng vật lý (pNIC) riêng biệt',
        explanation:
          'Sai: Chỉ cần 1–2 pNIC (khuyến nghị 2 pNIC ghép dự phòng) chạy đường 802.1Q Trunk nối lên Switch vật lý, bên trong vSwitch tạo 4 Port Group gắn thẻ VLAN tương ứng.',
      },
      {
        id: 'D',
        text: 'Container khởi động chậm hơn VM vì phải nạp lại BIOS ảo và khởi động toàn bộ Guest OS Kernel từ đầu',
        explanation:
          'Sai hoàn toàn! Container khởi động trong vài mili-giây đến vài giây chính vì KHÔNG phải khởi động BIOS hay Guest OS Kernel như VM.',
      },
      {
        id: 'E',
        text: 'Container không thể chạy bên trong một Virtual Machine vì xảy ra xung đột phần cứng',
        explanation:
          'Sai: Trên thực tế đám mây (AWS/Azure/Data Center), chạy Container bên trong Linux VM là mô hình triển khai cực kỳ phổ biến để kết hợp tính cô lập của VM và tốc độ đóng gói của Container.',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'B'],
    sourceNote: 'Cisco CCNA 200-301 v2.0 (1.2) — Hypervisor vSwitch & Linux Container Networking',
  },

  // =========================================================================
  // 1.3 IPv4 Configuration, Assignment, and Subnetting (6 questions, 1 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-1-3-a',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    question:
      'Theo thiết kế VLSM, cổng Gi0/0 phục vụ 50 người dùng (dải 10.20.4.64/26) và cổng Gi0/1 phục vụ 100 người dùng (dải 10.20.4.128/25). Khi kỹ sư gán IP cho Gi0/1 thì Router báo lỗi chồng lấn như bên dưới. Nguyên nhân và cách sửa chính xác nhất là gì?',
    codeSnippet: `R1# show running-config interface gigabitEthernet 0/0
interface GigabitEthernet0/0
 ip address 10.20.4.65 255.255.255.0

R1(config)# interface gigabitEthernet 0/1
R1(config-if)# ip address 10.20.4.129 255.255.255.128
% 10.20.4.128 overlaps with GigabitEthernet0/0`,
    options: [
      {
        id: 'A',
        text: 'Gi0/1 bị gõ sai IP vì 10.20.4.129 là địa chỉ Broadcast của mạng /25',
        explanation:
          'Với mạng 10.20.4.128/25 (dải .128 – .255), 10.20.4.129 là địa chỉ First Usable Host hoàn toàn hợp lệ; Broadcast là .255.',
      },
      {
        id: 'B',
        text: 'Cổng Gi0/0 đang bị cấu hình sai Subnet Mask là /24 (255.255.255.0, bao trùm toàn bộ .0–.255); cần sửa mask của Gi0/0 thành 255.255.255.192 (/26) rồi cấu hình lại Gi0/1',
        explanation:
          'Chính xác! Vì Gi0/0 dùng mask /24 nên chiếm trọn 10.20.4.0–10.20.4.255, đè lên 10.20.4.128/25. Sửa Gi0/0 thành 10.20.4.65 255.255.255.192 (/26, dải .64–.127, 62 host) sẽ khớp thiết kế 50 người dùng và hết chồng lấn với Gi0/1 (.128–.255).',
      },
      {
        id: 'C',
        text: 'Router Cisco không cho phép dùng hai độ dài Subnet Mask khác nhau trên cùng một thiết bị',
        explanation:
          'Cisco IOS hỗ trợ đầy đủ VLSM (nhiều độ dài mask khác nhau trên các cổng của cùng một Router).',
      },
      {
        id: 'D',
        text: 'Đổi Subnet Mask của Gi0/1 thành 255.255.255.240 (/28) để hết chồng lấn',
        explanation:
          '10.20.4.128/28 vẫn nằm lọt bên trong 10.20.4.0/24 của Gi0/0 nên vẫn báo lỗi overlap, đồng thời /28 chỉ có 14 host không đủ cho 100 người dùng.',
      },
    ],
    correctId: 'B',
    sourceNote: 'RFC 4632 (CIDR) / Cisco IOS XE 17 — IP Addressing Services Configuration Guide',
  },
  {
    id: 'v2-q-1-3-b',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    question:
      'Một mạng Wi-Fi khách dùng subnet 172.20.16.0/22. Kỹ thuật viên thử gán địa chỉ IP tĩnh 172.20.19.255 với Subnet Mask 255.255.252.0 cho một máy chủ quản trị cổng chào (Captive Portal) nhưng hệ điều hành từ chối. Lý do chính xác là gì?',
    options: [
      {
        id: 'A',
        text: 'Mọi địa chỉ kết thúc bằng .255 đều bị cấm tuyệt đối trong mọi mạng con IPv4',
        explanation:
          'Không chính xác! Trong chính mạng 172.20.16.0/22 này, các địa chỉ như 172.20.16.255, 172.20.17.255 và 172.20.18.255 đều là địa chỉ host khả dụng hợp lệ.',
      },
      {
        id: 'B',
        text: '172.20.19.255 nằm ngoài dải Private RFC 1918',
        explanation:
          '172.20.x.x nằm trọn trong dải Private 172.16.0.0/12 (172.16.0.0 – 172.31.255.255).',
      },
      {
        id: 'C',
        text: '172.20.19.255 là địa chỉ Directed Broadcast của subnet 172.20.16.0/22 (dải host hợp lệ từ 172.20.16.1 đến 172.20.19.254)',
        explanation:
          'Chính xác! Mask /22 (255.255.252.0) có bước nhảy ở octet thứ 3 là 256 - 252 = 4. Subnet bắt đầu tại 172.20.16.0 và kết thúc trước 172.20.20.0 → Broadcast là 172.20.19.255, không thể gán cho host.',
      },
      {
        id: 'D',
        text: '172.20.19.255 thuộc về subnet kế tiếp 172.20.19.0/22',
        explanation:
          '19 không chia hết cho bước nhảy 4 nên 172.20.19.0 không phải Network ID của mạng /22; subnet kế tiếp là 172.20.20.0/22.',
      },
    ],
    correctId: 'C',
    sourceNote: 'RFC 1918 / RFC 4632 — Classless Inter-Domain Routing (CIDR) Subnet Boundaries',
  },
  {
    id: 'v2-q-1-3-c',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    question:
      'Kỹ sư được cấp dải 10.10.250.0/24 để quy hoạch các đường nối điểm-điểm (point-to-point) giữa các Router chi nhánh. Nếu áp dụng chuẩn truyền thống cấp mỗi liên kết đúng 2 địa chỉ host khả dụng (gồm Network ID + 2 Host + Broadcast), cần dùng prefix nào và tối đa tạo được bao nhiêu liên kết từ dải /24 này?',
    options: [
      {
        id: 'A',
        text: 'Prefix /29 (255.255.255.248) — tối đa 32 liên kết',
        explanation:
          '/29 cấp tới 6 host khả dụng (tốn 8 địa chỉ mỗi link), gây lãng phí 4 địa chỉ trên mỗi liên kết point-to-point.',
      },
      {
        id: 'B',
        text: 'Prefix /32 (255.255.255.255) — tối đa 256 liên kết',
        explanation:
          '/32 là host route đại diện cho duy nhất 1 địa chỉ (thường dùng cho Loopback), không thể tạo subnet cho 2 đầu router.',
      },
      {
        id: 'C',
        text: 'Prefix /30 (255.255.255.252) — tối đa 32 liên kết',
        explanation:
          'Sai phép tính số lượng subnet: 256 / 4 = 64 subnet /30, không phải 32.',
      },
      {
        id: 'D',
        text: 'Prefix /30 (255.255.255.252) — tối đa 64 liên kết',
        explanation:
          'Chính xác! /30 có 2 bit host → 2^2 - 2 = 2 host khả dụng (khối 4 địa chỉ). Từ dải /24 (256 địa chỉ), số subnet /30 là 2^(30-24) = 2^6 = 64 liên kết.',
      },
    ],
    correctId: 'D',
    sourceNote: 'RFC 4632 / Cisco CCNA 200-301 v2.0 (1.3) — Point-to-Point IPv4 Subnetting',
  },
  {
    id: 'v2-q-1-3-d',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    question:
      'Một máy trạm kế toán đặt IP tĩnh như bên dưới có thể ping các đồng nghiệp mang IP 10.50.8.66 và 10.50.8.90 nhưng KHÔNG thể ping máy chủ ở mạng 10.50.99.10 và cũng không ping được địa chỉ Gateway đang cấu hình. Nguyên nhân chính xác là gì?',
    codeSnippet: `Ethernet adapter LAN-Accounting:
   IPv4 Address. . . . . . . . . . . : 10.50.8.70
   Subnet Mask . . . . . . . . . . . : 255.255.255.224
   Default Gateway . . . . . . . . . : 10.50.8.62`,
    options: [
      {
        id: 'A',
        text: 'Địa chỉ 10.50.8.70 là địa chỉ Broadcast của subnet /27',
        explanation:
          'Với /27 (bước nhảy 32), subnet chứa .70 là 10.50.8.64/27 (dải khả dụng .65–.94, Broadcast .95) nên .70 hoàn toàn hợp lệ.',
      },
      {
        id: 'B',
        text: 'Subnet Mask 255.255.255.224 bị sai cú pháp IPv4',
        explanation:
          '255.255.255.224 là mask /27 hợp lệ (nhị phân 11100000 ở octet cuối).',
      },
      {
        id: 'C',
        text: 'Default Gateway 10.50.8.62 nằm khác subnet (thuộc 10.50.8.32/27) so với IP của máy trạm (thuộc 10.50.8.64/27)',
        explanation:
          'Chính xác! Bước nhảy /27 là 32: khối .32–.63 có Last Usable là .62, còn máy trạm .70 nằm trong khối kế tiếp 10.50.8.64/27 (.65–.94). Do Default Gateway nằm ngoài subnet của máy trạm, máy không thể ARP tới Gateway để ra mạng ngoài (cần đổi về Gateway thực tế của khối .64/27, ví dụ 10.50.8.65).',
      },
      {
        id: 'D',
        text: 'Máy trạm thiếu địa chỉ DNS Server nên không ping được bằng địa chỉ IP 10.50.99.10',
        explanation:
          'Ping trực tiếp bằng địa chỉ IP không hề sử dụng DNS.',
      },
    ],
    correctId: 'C',
    sourceNote: 'RFC 4632 / Cisco CCNA 200-301 v2.0 (1.3) — Troubleshooting IPv4 Host Gateway Misconfiguration',
  },
  {
    id: 'v2-q-1-3-e',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    question:
      'Từ khối địa chỉ 192.168.100.0/24, kỹ sư chia VLSM liên tiếp theo thứ tự từ phòng lớn nhất đến nhỏ nhất cho 4 phòng ban: Kinh doanh (100 host), Kỹ thuật (50 host), Nhân sự (20 host) và Quản trị (10 host). Mạng con dành cho phòng Nhân sự và phòng Quản trị lần lượt là gì?',
    options: [
      {
        id: 'A',
        text: 'Nhân sự: 192.168.100.192/27 — Quản trị: 192.168.100.224/28',
        explanation:
          'Chính xác! Kinh doanh (100 host → /25): .0–.127; Kỹ thuật (50 host → /26): .128–.191; Nhân sự (20 host → /27, 30 host khả dụng): 192.168.100.192/27 (.192–.223); Quản trị (10 host → /28, 14 host khả dụng): 192.168.100.224/28 (.224–.239).',
      },
      {
        id: 'B',
        text: 'Nhân sự: 192.168.100.192/28 — Quản trị: 192.168.100.208/28',
        explanation:
          '/28 chỉ có 14 host khả dụng, không đáp ứng đủ yêu cầu 20 host của phòng Nhân sự.',
      },
      {
        id: 'C',
        text: 'Nhân sự: 192.168.100.160/27 — Quản trị: 192.168.100.192/28',
        explanation:
          '192.168.100.160 nằm đè lên dải của phòng Kỹ thuật (192.168.100.128/26 chiếm từ .128 đến .191).',
      },
      {
        id: 'D',
        text: 'Nhân sự: 192.168.100.192/26 — Quản trị: 192.168.100.224/27',
        explanation:
          'Phòng Nhân sự chỉ cần /27 (không cần lãng phí /26), đồng thời nếu Nhân sự dùng /26 (.192–.255) thì không còn dải cho Quản trị.',
      },
    ],
    correctId: 'A',
    sourceNote: 'RFC 4632 — Variable Length Subnet Masking (VLSM) Design Principles',
  },
  {
    id: 'v2-q-1-3-f',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    question:
      'Cho mạng con 192.168.75.160/28. HAI địa chỉ IPv4 nào sau đây có thể gán hợp lệ cho máy trạm (usable host) thuộc đúng mạng con này? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: '192.168.75.160',
        explanation:
          'Sai: 192.168.75.160 là địa chỉ Network ID của subnet 192.168.75.160/28 (160 chia hết cho bước nhảy 16).',
      },
      {
        id: 'B',
        text: '192.168.75.161',
        explanation:
          'Chính xác! Với /28 (bước nhảy 16, dải .160–.175), 192.168.75.161 là First Usable Host hợp lệ.',
      },
      {
        id: 'C',
        text: '192.168.75.174',
        explanation:
          'Chính xác! 192.168.75.174 là Last Usable Host (ngay trước Broadcast .175) của subnet 192.168.75.160/28.',
      },
      {
        id: 'D',
        text: '192.168.75.175',
        explanation:
          'Sai: 192.168.75.175 là địa chỉ Broadcast của subnet 192.168.75.160/28.',
      },
      {
        id: 'E',
        text: '192.168.75.177',
        explanation:
          'Sai: 192.168.75.177 thuộc subnet kế tiếp 192.168.75.176/28 (.176–.191).',
      },
    ],
    correctId: 'B',
    correctIds: ['B', 'C'],
    sourceNote: 'RFC 4632 — IPv4 Subnet Host Range Calculation (/28)',
  },

  // =========================================================================
  // 1.4 IPv6 Configuration, Assignment, and Prefix Sizing (5 questions, 1 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-1-4-a',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    isNewV2: true,
    question:
      'Sau khi cấu hình địa chỉ IPv6 tĩnh trên cổng Gi0/0 của Router R2, kết nối IPv6 trên cổng này không hoạt động và lệnh show ipv6 interface hiển thị nhãn [DUP] như dưới đây. Ý nghĩa của nhãn [DUP] và cơ chế nào đã phát hiện ra nó?',
    codeSnippet: `R2# show ipv6 interface gigabitEthernet 0/0
GigabitEthernet0/0 is up, line protocol is up
  IPv6 is enabled, link-local address is FE80::2
  Global unicast address(es):
    2001:DB8:10::1, subnet is 2001:DB8:10::/64 [DUP]
  ND DAD is enabled, number of DAD attempts: 1`,
    options: [
      {
        id: 'A',
        text: 'Địa chỉ 2001:DB8:10::1 đang chạy chế độ Dual-Stack (IPv4 + IPv6) bình thường',
        explanation:
          '[DUP] là viết tắt của Duplicate (trùng địa chỉ), hoàn toàn không liên quan tới Dual-Stack.',
      },
      {
        id: 'B',
        text: 'Cổng Gi0/0 bị lỗi Duplex Mismatch ở Layer 1 nên IPv6 tạm khóa',
        explanation:
          'Duplex Mismatch ở Layer 1 không tạo nhãn [DUP] trên địa chỉ Global Unicast IPv6.',
      },
      {
        id: 'C',
        text: 'Địa chỉ này đang được DHCPv6 Server cấp trùng lặp vì thiếu lệnh ipv6 dhcp excluded-address',
        explanation:
          'Đây là địa chỉ tĩnh cấu hình trên cổng Router và cơ chế phát hiện trực tiếp trên link là ICMPv6 NDP DAD (không dùng lệnh excluded-address như DHCPv4).',
      },
      {
        id: 'D',
        text: 'Cơ chế NDP DAD (Duplicate Address Detection) phát hiện đã có một thiết bị khác trên cùng liên kết sử dụng trùng địa chỉ 2001:DB8:10::1 nên địa chỉ này bị vô hiệu hóa',
        explanation:
          'Chính xác! Khi gán IPv6, R2 gửi gói ICMPv6 Neighbor Solicitation (nguồn ::) tới Solicited-Node Multicast (FF02::1:FF00:1) để kiểm tra trùng lặp; khi nhận được Neighbor Advertisement đáp lại, IOS đánh dấu [DUP] và ngừng dùng địa chỉ đó cho tới khi đổi địa chỉ duy nhất.',
      },
    ],
    correctId: 'D',
    sourceNote: 'RFC 4862 (IPv6 Stateless Address Autoconfiguration — DAD) / Cisco IOS XE 17 IPv6 Config Guide',
  },
  {
    id: 'v2-q-1-4-b',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    isNewV2: true,
    question:
      'Router R1 đã bật ipv6 unicast-routing ở Global Config và cổng Gi0/0 đang ở trạng thái up/up. Tuy nhiên các máy trạm Windows và Linux cắm vào Gi0/0 chỉ có địa chỉ Link-Local FE80:: mà không tự cấu hình được Global Unicast qua SLAAC. Dựa vào cấu hình dưới đây, nguyên nhân chính xác là gì?',
    codeSnippet: `R1# show running-config | include ipv6 unicast
ipv6 unicast-routing

R1# show running-config interface gigabitEthernet 0/0
interface GigabitEthernet0/0
 ipv6 address 2001:DB8:CAFE:10::1/80
 ipv6 address FE80::1 link-local
 no shutdown`,
    options: [
      {
        id: 'A',
        text: 'Vì địa chỉ Link-Local được gán thủ công là FE80::1 thay vì tự sinh theo EUI-64',
        explanation:
          'Gán tĩnh FE80::1 link-local là thực hành tốt (best practice) giúp làm Default Gateway ổn định, không cản trở SLAAC.',
      },
      {
        id: 'B',
        text: 'Vì prefix gán trên Gi0/0 đang là /80 thay vì /64; chuẩn SLAAC (RFC 4862) yêu cầu prefix quảng bá trong Router Advertisement phải dài đúng 64 bit để host ghép Interface ID 64 bit',
        explanation:
          'Chính xác! Khi prefix khác /64 (như /80), host nhận Router Advertisement sẽ bỏ qua prefix đó khi chạy SLAAC vì không đủ 64 bit cho Interface ID. Sửa lại thành 2001:DB8:CAFE:10::1/64 sẽ giúp SLAAC hoạt động ngay.',
      },
      {
        id: 'C',
        text: 'Vì thiếu lệnh ip helper-address trỏ về DHCPv6 Server',
        explanation:
          'ip helper-address là lệnh cho DHCPv4; với SLAAC không cần DHCP Server (và DHCPv6 Relay dùng lệnh ipv6 dhcp relay destination).',
      },
      {
        id: 'D',
        text: 'Vì dải 2001:DB8::/32 không được phép dùng chung với FE80::1 trên cùng một interface',
        explanation:
          'Mọi cổng IPv6 bắt buộc có một địa chỉ Link-Local song hành cùng một hoặc nhiều Global Unicast Address.',
      },
    ],
    correctId: 'B',
    sourceNote: 'RFC 4862 (SLAAC Prefix Length Requirement) / RFC 4291 — IPv6 Addressing Architecture',
  },
  {
    id: 'v2-q-1-4-c',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    question:
      'Một cổng GigabitEthernet0/1 có địa chỉ MAC là CA:01:12:34:56:78 và được cấu hình lệnh ipv6 address 2001:db8:abcd:5::/64 eui-64. Địa chỉ IPv6 Global Unicast đầy đủ được sinh ra theo thuật toán Modified EUI-64 là gì?',
    options: [
      {
        id: 'A',
        text: '2001:db8:abcd:5:ca01:12ff:fe34:5678',
        explanation:
          'Sai vì quên đảo bit thứ 7 (U/L bit) của byte đầu tiên 0xCA.',
      },
      {
        id: 'B',
        text: '2001:db8:abcd:5:cc01:12ff:fe34:5678',
        explanation:
          'Sai phép đảo bit: 0xCA = 1100 1010 có bit thứ 7 đang bằng 1 nên đảo thành 0 (1100 1000 = 0xC8), KHÔNG phải cộng thêm 2 thành 0xCC.',
      },
      {
        id: 'C',
        text: '2001:db8:abcd:5:c801:12ff:fe34:5678',
        explanation:
          'Chính xác! Tách MAC thành CA01:12 và 34:5678, chèn FF:FE vào giữa thành CA01:12FF:FE34:5678, sau đó đảo bit thứ 7 của byte đầu 0xCA (11001010 → 11001000 = 0xC8) → kết quả 2001:db8:abcd:5:c801:12ff:fe34:5678.',
      },
      {
        id: 'D',
        text: '2001:db8:abcd:5:c801:12fe:ff34:5678',
        explanation:
          'Sai vì chèn ngược FE:FF thay vì FF:FE vào giữa địa chỉ MAC.',
      },
    ],
    correctId: 'C',
    sourceNote: 'RFC 4291 Appendix A — Creating Modified EUI-64 Format Interface Identifiers',
  },
  {
    id: 'v2-q-1-4-d',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    isNewV2: true,
    question:
      'Một doanh nghiệp được ISP phân bổ khối địa chỉ IPv6 2001:db8:4200::/48 và quy hoạch chuẩn mỗi VLAN một mạng /64. Khối /48 này tạo được tối đa bao nhiêu subnet /64, và nếu cần cấp riêng cho một chi nhánh đúng 16 subnet /64 thì prefix phù hợp nhất cho chi nhánh đó là gì?',
    options: [
      {
        id: 'A',
        text: '65.536 subnet /64; cấp cho chi nhánh prefix /60',
        explanation:
          'Chính xác! Giữa /48 và /64 có 16 bit Subnet ID → 2^16 = 65.536 subnet /64. Để cấp đúng 16 subnet /64 (2^4 = 16), cần 4 bit Subnet ID (64 - 4 = 60) nên prefix của chi nhánh là /60 (đúng ranh giới 1 ký tự hex/nibble).',
      },
      {
        id: 'B',
        text: '256 subnet /64; cấp cho chi nhánh prefix /56',
        explanation:
          '256 subnet /64 tương ứng với 8 bit Subnet ID (từ /56 đến /64), không phải từ /48 đến /64; và /56 chứa tới 256 subnet chứ không phải 16.',
      },
      {
        id: 'C',
        text: '4.096 subnet /64; cấp cho chi nhánh prefix /62',
        explanation:
          '4.096 là 2^12 (từ /52 đến /64), còn /62 chỉ tạo được 2^2 = 4 subnet /64.',
      },
      {
        id: 'D',
        text: '65.536 subnet /64; cấp cho chi nhánh prefix /48',
        explanation:
          'Cấp nguyên /48 cho một chi nhánh 16 VLAN sẽ chiếm hết toàn bộ dải địa chỉ của doanh nghiệp.',
      },
    ],
    correctId: 'A',
    sourceNote: 'RFC 6177 (IPv6 Address Assignment to End Sites) / Cisco CCNA 200-301 v2.0 (1.4)',
  },
  {
    id: 'v2-q-1-4-e',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    isNewV2: true,
    question:
      'Trong quá trình rà soát bảng địa chỉ và hoạt động định tuyến IPv6 trên Router Cisco, BA phát biểu nào sau đây là CHÍNH XÁC? (Chọn BA đáp án)',
    options: [
      {
        id: 'A',
        text: 'Dải FC00::/7 (thực tế sinh cục bộ ở FD00::/8) là Unique Local Address (ULA), dùng cho mạng nội bộ và không định tuyến trên Internet công cộng',
        explanation:
          'Chính xác! Theo RFC 4193, ULA tương đương khái niệm mạng riêng (private) nội bộ trong IPv6 và không được quảng bá ra Internet toàn cầu.',
      },
      {
        id: 'B',
        text: 'Dải FE80::/10 là Link-Local Unicast, chỉ có giá trị trong phạm vi một liên kết (single link) và thường được dùng làm địa chỉ next-hop trong định tuyến và giao thức NDP',
        explanation:
          'Chính xác! Router không chuyển tiếp gói tin mang đích/nguồn FE80:: ra khỏi liên kết cục bộ, và Link-Local được tự động tạo trên mọi cổng bật IPv6.',
      },
      {
        id: 'C',
        text: 'Địa chỉ FF02::2 là Solicited-Node Multicast dùng để thay thế ARP khi tìm địa chỉ MAC của một host duy nhất',
        explanation:
          'Sai: FF02::2 là All-Routers Link-Local Multicast; Solicited-Node Multicast dùng dải FF02::1:FF00:0/104 ghép với 24 bit cuối của địa chỉ đích.',
      },
      {
        id: 'D',
        text: 'Dải 2000::/3 là Global Unicast Address (GUA), định tuyến toàn cầu trên Internet',
        explanation:
          'Chính xác! IANA phân bổ toàn bộ địa chỉ IPv6 Global Unicast công cộng hiện nay từ tiền tố 2000::/3 (từ 2000:: đến 3FFF:FFFF:...).',
      },
      {
        id: 'E',
        text: 'Địa chỉ ::1/128 là địa chỉ Unspecified mà máy trạm dùng làm địa chỉ nguồn trong gói kiểm tra DAD',
        explanation:
          'Sai: ::1/128 là địa chỉ Loopback của IPv6; địa chỉ Unspecified là ::/128 (toàn bit 0).',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'B', 'D'],
    sourceNote: 'RFC 4291 / RFC 4193 — IPv6 Addressing Architecture & Unique Local Addresses',
  },

  // =========================================================================
  // 1.5 Wireless Principles (5 questions, 1 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-1-5-a',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    question:
      'Một văn phòng mật độ cao gần sân bay triển khai 35 Access Point ở băng tần 5 GHz với độ rộng kênh 80 MHz, dẫn tới nhiễu đồng kênh (CCI) nặng và các máy trạm thường xuyên bị ngắt kết nối tạm thời khi AP buộc phải đổi kênh vì phát hiện tín hiệu radar thời tiết. Giải pháp tối ưu nhất cho quy hoạch kênh 5 GHz là gì?',
    options: [
      {
        id: 'A',
        text: 'Tăng độ rộng kênh từ 80 MHz lên 160 MHz để các máy trạm truyền xong dữ liệu nhanh hơn',
        explanation:
          'Ghép kênh 160 MHz giảm số kênh độc lập xuống chỉ còn 1–2 kênh trên toàn băng tần 5 GHz (và bắt buộc đi qua dải DFS), làm CCI và sự cố radar nghiêm trọng hơn rất nhiều.',
      },
      {
        id: 'B',
        text: 'Chuyển toàn bộ 35 AP xuống chỉ dùng băng tần 2.4 GHz kênh 1, 6, 11',
        explanation:
          'Băng tần 2.4 GHz chỉ có 3 kênh không chồng lấn nên không thể đáp ứng mật độ cao 35 AP mà không bị CCI cực nặng.',
      },
      {
        id: 'C',
        text: 'Thu hẹp độ rộng kênh xuống 20 MHz để tăng số kênh không chồng lấn cho kế hoạch tái sử dụng tần số, đồng thời ưu tiên các kênh không thuộc DFS (UNII-1: 36–48 và UNII-3: 149–165) nếu khu vực bị ảnh hưởng radar thường xuyên',
        explanation:
          'Chính xác! Trong môi trường doanh nghiệp mật độ cao, dùng kênh 20 MHz tối đa hóa số kênh độc lập để giảm CCI, và tránh các kênh DFS (52–144) gần sân bay/trạm radar giúp loại bỏ hiện tượng gián đoạn khi AP buộc phải rời kênh theo quy định DFS.',
      },
      {
        id: 'D',
        text: 'Tăng công suất phát Tx Power của cả 35 AP lên mức tối đa 100% để lấn át tín hiệu radar',
        explanation:
          'Tăng tối đa công suất phát làm phình rộng vùng phủ, tăng nặng CCI giữa các AP gần nhau và vi phạm quy định bắt buộc nhường kênh cho radar (DFS).',
      },
    ],
    correctId: 'C',
    sourceNote: 'Cisco Enterprise Wireless Design Guide (5 GHz Channel Planning & DFS) / IEEE 802.11h',
  },
  {
    id: 'v2-q-1-5-b',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    question:
      'Trong một hành lang dài ốp nhiều tấm kim loại và kính phủ ánh kim, sóng Wi-Fi từ Access Point dội vào các bề mặt và đi đến ăng-ten máy trạm theo nhiều đường có thời gian trễ lệch nhau, gây triệt tiêu pha và giảm thông lượng. Đặc tính RF và hệ quả này gọi là gì?',
    options: [
      {
        id: 'A',
        text: 'Reflection (phản xạ) dẫn tới hiện tượng Multipath (đa đường truyền)',
        explanation:
          'Chính xác! Kim loại và kính phủ ánh kim phản xạ mạnh sóng RF (Reflection), tạo ra nhiều bản sao tín hiệu đến máy thu lệch pha (Multipath) làm suy hao/méo tín hiệu.',
      },
      {
        id: 'B',
        text: 'Absorption (hấp thụ) do độ ẩm không khí thấp',
        explanation:
          'Absorption là hiện tượng năng lượng sóng RF bị vật liệu (nước, bê tông, cơ thể người) chuyển thành nhiệt và tắt dần, không tạo ra nhiều tia dội lại.',
      },
      {
        id: 'C',
        text: 'Free Space Path Loss (suy hao không gian tự do)',
        explanation:
          'FSPL là sự suy giảm tự nhiên của sóng khi lan truyền rộng dần theo khoảng cách trong không gian trống, không phải do phản xạ vào bề mặt kim loại.',
      },
      {
        id: 'D',
        text: 'Adjacent-Channel Interference (nhiễu kênh liền kề)',
        explanation:
          'ACI là nhiễu do hai AP lân cận đặt ở các kênh chồng lấn tần số, không phải đặc tính lan truyền RF trên bề mặt kim loại.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco CCNA 200-301 v2.0 (1.5.b) — RF Characteristics & Propagation Behavior',
  },
  {
    id: 'v2-q-1-5-c',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    question:
      'Trong kiến trúc bảo mật Wi-Fi doanh nghiệp WPA3-Enterprise sử dụng chuẩn IEEE 802.1X, ba thành phần Supplicant, Authenticator và Authentication Server lần lượt tương ứng với những thiết bị nào?',
    options: [
      {
        id: 'A',
        text: 'Supplicant: Access Point/WLC — Authenticator: Laptop người dùng — Authentication Server: DHCP Server',
        explanation:
          'Sai vai trò giữa Supplicant và Authenticator, đồng thời DHCP Server không phải máy chủ xác thực 802.1X.',
      },
      {
        id: 'B',
        text: 'Supplicant: Máy chủ RADIUS — Authenticator: Access Point/WLC — Authentication Server: Laptop người dùng',
        explanation:
          'Đảo ngược vai trò của Supplicant và Authentication Server.',
      },
      {
        id: 'C',
        text: 'Supplicant: Laptop người dùng — Authenticator: Máy chủ RADIUS — Authentication Server: Access Point/WLC',
        explanation:
          'AP/WLC mới là Authenticator (người gác cổng), còn máy chủ RADIUS đóng vai trò Authentication Server.',
      },
      {
        id: 'D',
        text: 'Supplicant: Laptop/điện thoại người dùng — Authenticator: Access Point / WLC — Authentication Server: Máy chủ RADIUS (như Cisco ISE)',
        explanation:
          'Chính xác! Supplicant là phần mềm client trên máy trạm gửi thông tin định danh EAP; Authenticator (AP/WLC) kiểm soát cổng truy cập và chuyển tiếp bản tin sang Authentication Server (RADIUS) để xác thực.',
      },
    ],
    correctId: 'D',
    sourceNote: 'IEEE 802.1X-2020 / Cisco Wireless LAN Controller Security Configuration Guide',
  },
  {
    id: 'v2-q-1-5-d',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    question:
      'Tại khu vực phòng ăn trưa của công ty chỉ đặt duy nhất một Access Point phát kênh 6 (2.4 GHz), mạng Wi-Fi hoạt động êm ái cả buổi sáng nhưng cứ đúng 12:00–13:00 lại mất gói nghiêm trọng. Máy phân tích phổ RF ghi nhận nền nhiễu tăng vọt lên -68 dBm phủ rộng khắp dải 2.4 GHz mà không có thêm SSID lạ nào. Nguyên nhân và giải pháp hiệu quả nhất là gì?',
    options: [
      {
        id: 'A',
        text: 'Nhiễu đồng kênh (CCI) từ các laptop; đổi sang kênh 4 trên 2.4 GHz để khắc phục',
        explanation:
          'Chỉ có 1 AP, số client không tăng, và nhiễu phủ rộng không có SSID lạ là dấu hiệu nhiễu ngoài 802.11; ngoài ra kênh 4 không nằm trong bộ kênh chuẩn 1-6-11.',
      },
      {
        id: 'B',
        text: 'Nhiễu không phải 802.11 (Non-802.11 interference) từ lò vi sóng hoặc thiết bị dải ISM 2.4 GHz; chuyển người dùng sang băng tần 5 GHz (hoặc 6 GHz)',
        explanation:
          'Chính xác! Lò vi sóng thương mại hoạt động gần tần số 2.45 GHz làm bùng phát nhiễu Non-802.11 phủ rộng dải 2.4 GHz vào giờ ăn trưa, phá hỏng SNR. Chuyển sang 5 GHz/6 GHz tránh hoàn toàn nguồn nhiễu này.',
      },
      {
        id: 'C',
        text: 'Bật ẩn SSID (Hide SSID) để các nguồn nhiễu không tìm thấy Access Point',
        explanation:
          'Ẩn SSID chỉ bỏ tên mạng khỏi gói Beacon, hoàn toàn không ảnh hưởng đến sóng nhiễu RF vật lý.',
      },
      {
        id: 'D',
        text: 'Giảm chuẩn bảo mật từ WPA3 xuống WPA2-TKIP để xuyên qua nhiễu tốt hơn',
        explanation:
          'Chuẩn mã hóa bảo mật không giúp chống nhiễu vật lý RF; hơn nữa TKIP rất yếu và kéo tụt tốc độ Wi-Fi.',
      },
    ],
    correctId: 'B',
    sourceNote: 'Cisco CCNA 200-301 v2.0 (1.5.d) — Sources of Wireless Interference (Non-802.11)',
  },
  {
    id: 'v2-q-1-5-e',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    question:
      'HAI đặc điểm nào sau đây là CHÍNH XÁC về băng tần 6 GHz (Wi-Fi 6E / IEEE 802.11ax) và cơ chế bảo mật WPA3? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Băng tần 6 GHz bắt buộc sử dụng WPA3 (hoặc OWE — Enhanced Open cho mạng khách) và Protected Management Frames (PMF / 802.11w), không hỗ trợ WPA2/TKIP',
        explanation:
          'Chính xác! Wi-Fi Alliance quy định băng tần 6 GHz loại bỏ hoàn toàn các cơ chế bảo mật cũ yếu hơn, bắt buộc WPA3 hoặc OWE kèm PMF.',
      },
      {
        id: 'B',
        text: 'Sóng 6 GHz có khả năng xuyên tường bê tông tốt hơn và phủ xa hơn sóng 2.4 GHz ở cùng mức công suất phát',
        explanation:
          'Sai: Tần số càng cao thì bước sóng càng ngắn và suy hao qua không gian/vật cản càng lớn → vùng phủ 6 GHz hẹp hơn 5 GHz và 2.4 GHz.',
      },
      {
        id: 'C',
        text: 'Băng tần 6 GHz cung cấp thêm rất nhiều kênh không chồng lấn và hoàn toàn sạch thiết bị legacy 802.11a/b/g/n',
        explanation:
          'Chính xác! Phổ tần 6 GHz (lên tới 1200 MHz tại Mỹ / 500 MHz tại EU) chỉ dành cho thiết bị Wi-Fi 6E/7 trở lên, giúp giảm mạnh nghẽn kênh và overhead tương thích ngược.',
      },
      {
        id: 'D',
        text: 'Băng tần 6 GHz chỉ có đúng 3 kênh không chồng lấn là kênh 1, 6 và 11',
        explanation:
          'Sai: Kênh 1, 6, 11 là đặc trưng của băng tần 2.4 GHz.',
      },
      {
        id: 'E',
        text: 'WPA3-Personal yêu cầu mọi hộ gia đình và văn phòng phải dựng máy chủ RADIUS riêng',
        explanation:
          'Sai: RADIUS chỉ dùng cho chế độ Enterprise (802.1X); WPA3-Personal dùng bắt tay SAE dựa trên mật khẩu dùng chung.',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'C'],
    sourceNote: 'Wi-Fi Alliance WPA3 Specification v3.x / IEEE 802.11ax (Wi-Fi 6E 6 GHz Band)',
  },

  // =========================================================================
  // 1.6 Troubleshoot Wired & Wireless Client Connectivity (6 questions, 1 Multi-Select, ALL isNewV2)
  // =========================================================================
  {
    id: 'v2-q-1-6-a',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    isNewV2: true,
    question:
      'Một nhân viên cắm laptop Windows vào ổ mạng bàn làm việc nhưng không truy cập được mạng nội bộ lẫn Internet. Dựa vào kết quả ipconfig /all dưới đây, nhận định nào là CHÍNH XÁC nhất?',
    codeSnippet: `Ethernet adapter Ethernet0:
   Media State . . . . . . . . . . . : Connected
   DHCP Enabled. . . . . . . . . . . : Yes
   Autoconfiguration Enabled . . . . : Yes
   Autoconfiguration IPv4 Address. . : 169.254.142.88(Preferred)
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . :`,
    options: [
      {
        id: 'A',
        text: 'Cáp mạng Layer 1 chưa cắm hoặc bị đứt hoàn toàn',
        explanation:
          'Nếu đứt cáp hoàn toàn, Windows sẽ hiển thị "Media State: Media disconnected" thay vì nhận địa chỉ Autoconfiguration.',
      },
      {
        id: 'B',
        text: 'Kết nối Layer 1 đã thông nhưng máy Windows không nhận được hồi âm từ DHCPv4 Server nên tự gán địa chỉ APIPA (169.254.0.0/16); cần kiểm tra VLAN cổng Switch, DHCP Relay/Server hoặc hết pool rồi thử ipconfig /renew',
        explanation:
          'Chính xác! Địa chỉ 169.254.142.88/16 không có Default Gateway là APIPA (RFC 3927), chứng tỏ tiến trình DHCP DORA thất bại trong khi tín hiệu vật lý đã có.',
      },
      {
        id: 'C',
        text: 'Máy tính đã nhận IP hợp lệ từ DHCP Server nhưng chỉ bị thiếu cấu hình DNS Server',
        explanation:
          '169.254.x.x là địa chỉ link-local tự cấu hình khi KHÔNG liên lạc được với DHCP Server, không phải IP cấp bởi DHCP Server doanh nghiệp.',
      },
      {
        id: 'D',
        text: 'Tường lửa Windows chặn giao thức HTTPS cổng 443',
        explanation:
          'Tường lửa chặn TCP 443 không khiến card mạng mất địa chỉ IP từ DHCP và rơi về 169.254.x.x.',
      },
    ],
    correctId: 'B',
    sourceNote: 'RFC 3927 (IPv4 Link-Local / APIPA) / Microsoft Windows ipconfig Reference',
  },
  {
    id: 'v2-q-1-6-b',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    isNewV2: true,
    question:
      'Người dùng MacBook kết nối Wi-Fi (giao diện en0) báo ping tới Default Gateway 10.20.30.254 và tới 1.1.1.1 đều thành công, nhưng mở Safari hay chạy curl https://cisco.com đều báo lỗi không phân giải được tên miền. Dựa vào 3 lệnh kiểm tra trên macOS dưới đây, lỗi nằm ở đâu?',
    codeSnippet: `$ ifconfig en0 | grep -E "inet |status"
	inet 10.20.30.45 netmask 0xffffff00 broadcast 10.20.30.255
	status: active

$ route -n get default | grep -E "gateway|interface"
    gateway: 10.20.30.254
  interface: en0

$ scutil --dns | grep nameserver
  nameserver[0] : 127.0.0.1`,
    options: [
      {
        id: 'A',
        text: 'Card Wi-Fi en0 đang bị tắt (inactive) nên không gửi được gói tin',
        explanation:
          'ifconfig en0 hiển thị status: active và máy vẫn ping ra được 1.1.1.1.',
      },
      {
        id: 'B',
        text: 'Subnet Mask 0xffffff00 (/24) không khớp với Default Gateway 10.20.30.254',
        explanation:
          '10.20.30.45/24 và 10.20.30.254 cùng nằm trong mạng 10.20.30.0/24 và ping Gateway đã thành công.',
      },
      {
        id: 'C',
        text: 'Hệ thống phân giải tên miền DNS của macOS đang trỏ tĩnh về địa chỉ loopback 127.0.0.1 (không có dịch vụ DNS cục bộ lắng nghe); cần xóa cấu hình DNS tĩnh sai hoặc trỏ về DNS Server hợp lệ',
        explanation:
          'Chính xác! scutil --dns cho thấy nameserver[0] = 127.0.0.1 (thường do phần mềm VPN/proxy cũ để lại sau khi gỡ). Khi xóa DNS tĩnh (ví dụ networksetup -setdnsservers Wi-Fi Empty để nhận từ DHCP), phân giải tên miền sẽ hoạt động lại.',
      },
      {
        id: 'D',
        text: 'macOS bị thiếu tuyến mặc định (default route) ra Internet',
        explanation:
          'route -n get default đã hiển thị rõ gateway: 10.20.30.254 qua interface en0.',
      },
    ],
    correctId: 'C',
    sourceNote: 'Apple macOS Network CLI Reference (ifconfig, route, scutil, networksetup) / CCNA v2.0 (1.6)',
  },
  {
    id: 'v2-q-1-6-c',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    isNewV2: true,
    question:
      'Kỹ sư kiểm tra một máy chủ Ubuntu Linux bị mất kết nối mạng bằng lệnh ip link show eth0 và nhận được đầu ra như bên dưới. Phân tích chính xác trạng thái của giao diện eth0 là gì?',
    codeSnippet: `$ ip link show eth0
2: eth0: <NO-CARRIER,BROADCAST,MULTICAST,UP> mtu 1500 qdisc fq_codel state DOWN mode DEFAULT group default qlen 1000
    link/ether 52:54:00:ab:cd:12 brd ff:ff:ff:ff:ff:ff`,
    options: [
      {
        id: 'A',
        text: 'Giao diện eth0 đã được bật về mặt quản trị (UP), nhưng KHÔNG có tín hiệu vật lý Layer 1 (NO-CARRIER, thiếu cờ LOWER_UP) do chưa cắm cáp, cáp hỏng hoặc cổng Switch đầu bên kia đang tắt',
        explanation:
          'Chính xác! Trong Linux iproute2, cờ UP trong ngoặc nhọn chỉ trạng thái quản trị (admin up), còn NO-CARRIER và state DOWN (thiếu LOWER_UP) khẳng định mất kết nối vật lý ở Layer 1.',
      },
      {
        id: 'B',
        text: 'Giao diện eth0 đang bị quản trị viên tắt bằng lệnh ip link set eth0 down',
        explanation:
          'Nếu bị tắt về mặt quản trị, cờ UP sẽ KHÔNG xuất hiện bên trong cặp ngoặc nhọn <...>.',
      },
      {
        id: 'C',
        text: 'Cáp mạng và Layer 1 hoàn toàn bình thường, máy chỉ thiếu cấu hình địa chỉ IP tĩnh',
        explanation:
          'Thiếu IP không bao giờ gây ra cờ NO-CARRIER; NO-CARRIER là tín hiệu mất sóng mang vật lý Layer 1.',
      },
      {
        id: 'D',
        text: 'Giao diện eth0 bị xung đột địa chỉ MAC với cổng Switch',
        explanation:
          'Trùng MAC không tạo trạng thái NO-CARRIER trên giao diện Ethernet của Linux.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Linux iproute2 Manual (ip-link) / Cisco CCNA 200-301 v2.0 (1.6)',
  },
  {
    id: 'v2-q-1-6-d',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    isNewV2: true,
    question:
      'Sau khi đội mạng chuyển SSID doanh nghiệp Corp-WiFi sang bắt buộc WPA3-Enterprise (yêu cầu PMF/802.11w Mandatory), toàn bộ laptop đời mới hoạt động ổn định nhưng một lô máy quét kho và laptop Windows cũ (driver chỉ hỗ trợ WPA2-Enterprise, không có PMF) nhìn thấy SSID nhưng luôn thất bại khi kết nối. Nguyên nhân và hướng khắc phục phù hợp là gì?',
    options: [
      {
        id: 'A',
        text: 'Không tương thích tham số bảo mật không dây (WPA3-only và PMF Required loại bỏ client chỉ hỗ trợ WPA2); cấu hình WPA2/WPA3 Transition Mode (PMF Optional) hoặc tách riêng SSID/VLAN cho nhóm thiết bị cũ đến khi nâng cấp driver/phần cứng',
        explanation:
          'Chính xác! Đây là tình huống troubleshoot tham số bảo mật không dây rất điển hình trong CCNA v2.0 (1.6): thiết bị cũ không đàm phán được PMF Mandatory / WPA3-only sẽ bị AP từ chối ngay giai đoạn Association/Authentication.',
      },
      {
        id: 'B',
        text: 'Máy quét kho bị hết dải IP trên DHCP Server của VLAN Wi-Fi',
        explanation:
          'Hết DHCP pool chỉ xảy ra SAU khi kết nối Wi-Fi (802.11 Association & 802.1X Authentication) đã thành công; ở đây thiết bị cũ không vượt qua được bước kết nối Wi-Fi.',
      },
      {
        id: 'C',
        text: 'Tên SSID Corp-WiFi chứa dấu gạch ngang (-) nên Windows cũ không đọc được',
        explanation:
          'Dấu gạch ngang là ký tự ASCII hoàn toàn hợp lệ trong tên SSID ở mọi phiên bản Windows.',
      },
      {
        id: 'D',
        text: 'Tăng kích thước MTU của card Wi-Fi lên 9000 byte trên các máy cũ',
        explanation:
          'MTU không liên quan tới quá trình bắt tay xác thực WPA2/WPA3 và PMF.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Wi-Fi Alliance WPA3 Transition Mode Guidelines / Cisco CCNA 200-301 v2.0 (1.6)',
  },
  {
    id: 'v2-q-1-6-e',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    isNewV2: true,
    question:
      'Người dùng máy Windows (192.168.50.25/24) không truy cập được máy chủ ứng dụng nội bộ 10.99.5.10. Dựa vào kết quả arp -a và tracert -d bên dưới, bạn khoanh vùng sự cố nằm ở phân đoạn nào?',
    codeSnippet: `C:\\> arp -a
Interface: 192.168.50.25 --- 0x6
  Internet Address      Physical Address      Type
  192.168.50.1          00-1c-73-aa-bb-01     dynamic
  192.168.50.255        ff-ff-ff-ff-ff-ff     static

C:\\> tracert -d 10.99.5.10
  1     1 ms     1 ms     1 ms  192.168.50.1
  2     3 ms     2 ms     3 ms  172.16.0.2
  3     *        *        *     Request timed out.
  4     *        *        *     Request timed out.`,
    options: [
      {
        id: 'A',
        text: 'Lỗi cáp mạng Layer 1 hoặc sai VLAN giữa máy Windows và Switch tầng',
        explanation:
          'Bảng ARP đã học được MAC của Default Gateway 192.168.50.1 và hop 1 phản hồi 1 ms → Layer 1 và Layer 2 nội bộ hoạt động tốt.',
      },
      {
        id: 'B',
        text: 'Máy Windows cấu hình sai Default Gateway',
        explanation:
          'Gói tin đi qua đúng hop 1 (192.168.50.1) và tiếp tục sang hop 2 (172.16.0.2) → Default Gateway đúng.',
      },
      {
        id: 'C',
        text: 'Lỗi phân giải tên miền DNS trên máy Windows',
        explanation:
          'Lệnh tracert -d chạy trực tiếp tới địa chỉ IP 10.99.5.10 và tắt tra cứu DNS ngược (-d), nên không liên quan đến DNS.',
      },
      {
        id: 'D',
        text: 'Kết nối tới Default Gateway (192.168.50.1) và hop kế tiếp (172.16.0.2) đều thông; sự cố mất tuyến, tường lửa chặn hoặc đích offline xảy ra từ sau Router 172.16.0.2 trở đi',
        explanation:
          'Chính xác! Việc phân tích kết hợp bảng ARP và tracert giúp loại trừ ngay toàn bộ sự cố phía máy trạm/LAN cục bộ và tập trung kiểm tra định tuyến/ACL trên Router 172.16.0.2 cũng như mạng đích 10.99.5.10.',
      },
    ],
    correctId: 'D',
    sourceNote: 'Microsoft Windows Network Troubleshooting Tools (arp, tracert) / CCNA 200-301 v2.0 (1.6)',
  },
  {
    id: 'v2-q-1-6-f',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    isNewV2: true,
    question:
      'Kỹ sư cần kiểm tra bảng định tuyến cục bộ (routing table) và kiểm tra phân giải tên miền DNS trên các máy trạm thuộc nhiều hệ điều hành khác nhau. HAI cặp lệnh nào sau đây khớp ĐÚNG với hệ điều hành tương ứng? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Linux: ip route (xem bảng định tuyến) và dig cisco.com (kiểm tra DNS)',
        explanation:
          'Chính xác! Trên Linux hiện đại, ip route (iproute2) hiển thị bảng định tuyến và dig (hoặc nslookup/resolvectl) dùng để truy vấn bản ghi DNS.',
      },
      {
        id: 'B',
        text: 'macOS: ipconfig /all (xem bảng định tuyến) và netsh wlan show profiles (kiểm tra DNS)',
        explanation:
          'Sai: Cả ipconfig /all và netsh đều là tiện ích dòng lệnh của Windows (trên macOS dùng netstat -nr / route -n get default và dig / scutil --dns).',
      },
      {
        id: 'C',
        text: 'Windows: route print (xem bảng định tuyến) và nslookup cisco.com (kiểm tra DNS)',
        explanation:
          'Chính xác! Trên Windows Command Prompt/PowerShell, route print (hoặc Get-NetRoute) xem bảng định tuyến và nslookup (hoặc Resolve-DnsName) kiểm tra DNS.',
      },
      {
        id: 'D',
        text: 'Linux: tracert (xem bảng định tuyến) và arp -a (kiểm tra DNS)',
        explanation:
          'Sai: tracert là lệnh dò đường của Windows (Linux dùng traceroute), còn arp -a xem bảng ánh xạ IP–MAC chứ không kiểm tra DNS.',
      },
      {
        id: 'E',
        text: 'Windows: ifconfig -a (xem bảng định tuyến) và ss -tulnp (kiểm tra DNS)',
        explanation:
          'Sai: ifconfig và ss là công cụ của Linux/Unix và cũng không dùng để kiểm tra bảng định tuyến hay truy vấn DNS.',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'C'],
    sourceNote: 'Cisco CCNA 200-301 v2.0 (1.6) — Multi-OS Host CLI Diagnostics (Windows, macOS, Linux)',
  },

  // =========================================================================
  // 1.7 Troubleshoot DHCPv4 Client, Server, and Relay on IOS (5 questions, 1 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-1-7-a',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    question:
      'Router chi nhánh R1 được cấu hình nhận địa chỉ IP WAN động từ nhà mạng trên cổng Gi0/0 bằng lệnh ip address dhcp. Tuy nhiên khi kiểm tra kết quả bên dưới, Gi0/0 vẫn chưa có IP. Nhận định nào phù hợp nhất với đầu ra này?',
    codeSnippet: `R1# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     unassigned      YES DHCP   up                    up
GigabitEthernet0/1     192.168.10.1    YES manual up                    up

R1# show dhcp lease
(không có kết quả hiển thị)`,
    options: [
      {
        id: 'A',
        text: 'Cổng Gi0/0 chưa được gõ lệnh ip address dhcp',
        explanation:
          'Cột Method đã ghi rõ "DHCP" chứng tỏ lệnh ip address dhcp đã được cấu hình trên Gi0/0 (nếu chưa cấu hình, Method sẽ là unset).',
      },
      {
        id: 'B',
        text: 'Cổng Gi0/0 đang ở trạng thái shutdown nên không thể gửi gói DHCP Discover',
        explanation:
          'Cả Status và Protocol của Gi0/0 đều đang là up/up, chứng tỏ cổng đã bật và liên kết L1/L2 đã thông.',
      },
      {
        id: 'C',
        text: 'R1 đã bật DHCP client trên Gi0/0 (up/up) nhưng không nhận được DHCP Offer/ACK từ DHCP Server phía đối diện (do Server hỏng/hết pool, sai VLAN hoặc ACL/bảo mật L2 chặn UDP 67/68)',
        explanation:
          'Chính xác! Method = DHCP cùng Status/Protocol = up/up nhưng IP = unassigned và show dhcp lease trống cho thấy tiến trình DORA chưa hoàn tất do không nhận được phản hồi hợp lệ từ máy chủ DHCP.',
      },
      {
        id: 'D',
        text: 'Thiếu lệnh ip dhcp pool WAN trên chính Router R1',
        explanation:
          'ip dhcp pool biến R1 thành DHCP Server; ở đây R1 đang đóng vai trò DHCP Client nhận IP từ bên ngoài.',
      },
    ],
    correctId: 'C',
    sourceNote: 'Cisco IOS XE 17 — IP Addressing: DHCP Configuration Guide (DHCP Client Troubleshooting)',
  },
  {
    id: 'v2-q-1-7-b',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    question:
      'Trên mạng LAN 192.168.10.0/24, các máy in và camera được đặt IP tĩnh từ 192.168.10.2 đến 192.168.10.20. Sau khi bật DHCP Server trên R1 với cấu hình bên dưới, nhiều thiết bị liên tục bị xung đột IP và xuất hiện trong bảng conflict. Nguyên nhân gốc rễ là gì?',
    codeSnippet: `R1# show running-config | section dhcp
ip dhcp pool VLAN10
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 10.1.1.53

R1# show ip dhcp conflict
IP address        Detection method   Detection time
192.168.10.5      Ping               Dec 18 2026 09:04 AM
192.168.10.6      Gratuitous ARP     Dec 18 2026 09:05 AM`,
    options: [
      {
        id: 'A',
        text: 'Thiếu lệnh ip dhcp excluded-address 192.168.10.1 192.168.10.20 ở Global Configuration Mode để loại trừ dải IP tĩnh khỏi pool cấp phát',
        explanation:
          'Chính xác! Vì không khai báo excluded-address, R1 bắt đầu cấp từ các địa chỉ thấp (.2, .3, .4, .5...) trùng thẳng vào dải IP tĩnh của máy in/camera; các IP trùng chỉ dừng cấp sau khi R1 tự phát hiện xung đột bằng Ping hoặc client báo bằng Gratuitous ARP.',
      },
      {
        id: 'B',
        text: 'Dòng dns-server 10.1.1.53 nằm khác subnet với 192.168.10.0/24 nên sinh xung đột IP',
        explanation:
          'DNS Server hoàn toàn có thể nằm ở một subnet khác (miễn có định tuyến tới được) và không bao giờ gây xung đột IP trong LAN.',
      },
      {
        id: 'C',
        text: 'Thiếu lệnh ip helper-address 192.168.10.1 trên cổng LAN của R1',
        explanation:
          'R1 nằm trực tiếp trong mạng LAN 192.168.10.0/24 và làm DHCP Server cục bộ nên không cần DHCP Relay (ip helper-address).',
      },
      {
        id: 'D',
        text: 'Cần đổi Subnet Mask trong pool VLAN10 thành 255.255.255.255',
        explanation:
          'Subnet Mask /32 không hợp lệ cho một DHCP pool mạng LAN nhiều máy trạm.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco IOS XE 17 — IP Addressing: DHCP Configuration Guide (DHCP Address Conflicts)',
  },
  {
    id: 'v2-q-1-7-c',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    question:
      'Router R1 làm DHCP Relay cho VLAN 40 (192.168.40.0/24) trỏ về máy chủ DHCP tập trung 10.0.100.10 (nối sau Router R2). Khi bắt gói trên máy chủ 10.0.100.10, kỹ sư thấy gói DHCP Discover Unicast từ R1 (giaddr = 192.168.40.1) đã đến nơi và máy chủ đã gửi trả gói DHCP Offer hướng tới 192.168.40.1, nhưng máy trạm VLAN 40 vẫn nhận APIPA. Nguyên nhân có khả năng cao nhất là gì?',
    codeSnippet: `R1 (Relay Agent):
interface GigabitEthernet0/0
 ip address 192.168.40.1 255.255.255.0
 ip helper-address 10.0.100.10

Wireshark @ DHCP Server (10.0.100.10):
10.0.12.1 -> 10.0.100.10  DHCP Discover (Relay agent IP / giaddr: 192.168.40.1)
10.0.100.10 -> 192.168.40.1  DHCP Offer (Offered IP: 192.168.40.25)`,
    options: [
      {
        id: 'A',
        text: 'Lệnh ip helper-address trên R1 bị cấu hình nhầm cổng nên gói Discover không tới được DHCP Server',
        explanation:
          'Wireshark tại 10.0.100.10 đã ghi nhận rõ gói DHCP Discover có giaddr = 192.168.40.1 đến nơi, chứng tỏ ip helper-address trên R1 đã hoạt động.',
      },
      {
        id: 'B',
        text: 'DHCP Server chưa tạo scope cho dải 192.168.40.0/24',
        explanation:
          'Wireshark cho thấy DHCP Server đã chọn đúng scope và phát ra gói DHCP Offer mang IP 192.168.40.25.',
      },
      {
        id: 'C',
        text: 'Máy trạm trên VLAN 40 chưa gõ lệnh ip routing',
        explanation:
          'Máy trạm đầu cuối không cần (và không chạy) lệnh ip routing để xin IP qua DHCP.',
      },
      {
        id: 'D',
        text: 'Router R2 (hoặc mạng trung gian) thiếu tuyến định tuyến quay về 192.168.40.0/24, hoặc ACL trên đường về đang chặn gói UDP cổng 67 từ 10.0.100.10 tới 192.168.40.1',
        explanation:
          'Chính xác! Vì gói Discover dùng IP nguồn cổng ra (10.0.12.1) nhưng DHCP Server gửi trả Offer Unicast tới địa chỉ giaddr (192.168.40.1, UDP dst port 67), nên nếu R2 thiếu route về 192.168.40.0/24 hoặc ACL chặn chiều về thì gói Offer sẽ rơi mất dọc đường.',
      },
    ],
    correctId: 'D',
    sourceNote: 'RFC 2131 / Cisco IOS XE 17 — DHCP Relay Agent Operation (giaddr & Return Routing)',
  },
  {
    id: 'v2-q-1-7-d',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    question:
      'Các máy trạm trên VLAN 20 (10.10.20.0/24, cổng Gateway R1 Gi0/0 là 10.10.20.1/24) đều nhận được IP dạng 10.10.20.x từ R1, ping được nhau và ping được 10.10.20.1, nhưng KHÔNG thể truy cập bất kỳ VLAN nào khác hoặc Internet. Dựa vào cấu hình DHCP trên R1 dưới đây, lỗi sai nằm ở dòng nào?',
    codeSnippet: `R1# show running-config | section dhcp
ip dhcp excluded-address 10.10.20.1 10.10.20.10
ip dhcp pool STAFF-20
 network 10.10.20.0 255.255.255.0
 default-router 10.10.21.1
 dns-server 8.8.8.8`,
    options: [
      {
        id: 'A',
        text: 'Dòng ip dhcp excluded-address 10.10.20.1 10.10.20.10 đã chặn mất Gateway',
        explanation:
          'Loại trừ địa chỉ Gateway (.1) khỏi vùng cấp phát là hoàn toàn đúng và bắt buộc để không cấp trùng IP của Router.',
      },
      {
        id: 'B',
        text: 'Dòng default-router 10.10.21.1 cấp sai Default Gateway (nhầm sang mạng .21.0/24 thay vì 10.10.20.1)',
        explanation:
          'Chính xác! Mọi máy trạm trong VLAN 20 nhận Option 3 (Default Gateway) là 10.10.21.1 nằm ngoài subnet của chúng, nên chỉ giao tiếp được trong nội bộ 10.10.20.0/24 và mất hoàn toàn kết nối ra mạng ngoài. Cần sửa thành default-router 10.10.20.1.',
      },
      {
        id: 'C',
        text: 'Dòng network 10.10.20.0 255.255.255.0 sai cú pháp vì Cisco IOS chỉ nhận /24',
        explanation:
          'Cisco IOS chấp nhận cả định dạng dotted-decimal (255.255.255.0) lẫn prefix (/24) trong lệnh network.',
      },
      {
        id: 'D',
        text: 'Dòng dns-server 8.8.8.8 không cho phép máy trạm ping sang VLAN khác bằng IP',
        explanation:
          'DNS không liên quan tới khả năng định tuyến Layer 3 bằng địa chỉ IP giữa các VLAN.',
      },
    ],
    correctId: 'B',
    sourceNote: 'Cisco IOS XE 17 — IP Addressing: DHCP Server Configuration Guide',
  },
  {
    id: 'v2-q-1-7-e',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    question:
      'HAI phát biểu nào sau đây mô tả CHÍNH XÁC hoạt động của DHCPv4 Server và DHCPv4 Relay Agent trên thiết bị Cisco IOS XE? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Khi nhận Broadcast DHCP Discover từ client, cổng cấu hình ip helper-address sẽ chèn địa chỉ IP của chính cổng đó vào trường giaddr trước khi gửi Unicast tới DHCP Server',
        explanation:
          'Chính xác! Nhờ trường giaddr (Gateway IP Address), DHCP Server tập trung biết chính xác yêu cầu đến từ subnet nào để chọn đúng DHCP Pool cấp phát.',
      },
      {
        id: 'B',
        text: 'Lệnh ip dhcp excluded-address phải được gõ bên trong từng chế độ cấu hình ip dhcp pool <name>',
        explanation:
          'Sai: ip dhcp excluded-address luôn là lệnh ở Global Configuration Mode, không phải bên trong dhcp-config mode.',
      },
      {
        id: 'C',
        text: 'Lệnh no service dhcp ở Global Configuration Mode sẽ tắt đồng thời cả dịch vụ DHCP Server lẫn tính năng DHCP Relay Agent trên thiết bị Cisco IOS',
        explanation:
          'Chính xác! Theo tài liệu chính thức Cisco IOS XE, service dhcp (bật mặc định) điều khiển cả DHCP Server và DHCP Relay; nếu gõ no service dhcp thì ip helper-address cũng ngừng chuyển tiếp DHCP.',
      },
      {
        id: 'D',
        text: 'Gói DHCP Offer từ DHCP Server gửi về cho DHCP Relay Agent luôn là gói Broadcast 255.255.255.255',
        explanation:
          'Sai: DHCP Server gửi gói Offer dưới dạng Unicast về thẳng địa chỉ giaddr của Relay Agent (UDP 67 → 67).',
      },
      {
        id: 'E',
        text: 'Lệnh ip helper-address chỉ có thể cấu hình trên cổng vật lý của Router, không cấu hình được trên SVI (interface vlan) của Multilayer Switch',
        explanation:
          'Sai: Trong mạng doanh nghiệp dùng Multilayer Switch làm Default Gateway cho các VLAN, ip helper-address rất thường được cấu hình trực tiếp trên từng SVI (interface vlan).',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'C'],
    sourceNote: 'Cisco IOS XE 17 — IP Addressing: DHCP Command Reference (service dhcp & ip helper-address)',
  },
];

export const V2_BANK_D2_QUIZZES: QuizQuestion[] = [
  // =========================================================================
  // 2.1 Switching Infrastructure: L2/L3 Ports, 802.1Q Trunk, LACP, SVI (8 questions, 2 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-2-1-a',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question:
      'Trên đường Trunk 802.1Q nối giữa SW1 và SW2, giao diện điều khiển liên tục xuất hiện cảnh báo sau. Hậu quả trực tiếp nào xảy ra đối với lưu lượng đi qua đường Trunk này?',
    codeSnippet: `*Dec 18 08:40:12.402: %CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (99), with SW2 GigabitEthernet0/1 (1).`,
    options: [
      {
        id: 'A',
        text: 'Cổng Gi0/1 trên cả SW1 và SW2 lập tức bị tắt xuống trạng thái err-disabled',
        explanation:
          'Native VLAN mismatch chỉ phát cảnh báo CDP/STP và gây rò rỉ lưu lượng chứ KHÔNG tự động đưa cổng vào err-disabled.',
      },
      {
        id: 'B',
        text: 'Toàn bộ các VLAN được gắn thẻ 802.1Q (như VLAN 10, 20, 30) đều bị chặn và không thể đi qua đường Trunk',
        explanation:
          'Các frame gắn thẻ 802.1Q (tagged) mang rõ VLAN ID trong header 4 byte vẫn được SW2 giải mã đúng VLAN; chỉ lưu lượng untagged của hai Native VLAN mới bị trộn lẫn.',
      },
      {
        id: 'C',
        text: 'LACP tự động đổi Native VLAN trên SW2 sang 99 để khớp với SW1',
        explanation:
          'LACP không có chức năng tự động đồng bộ hay sửa đổi cấu hình Native VLAN.',
      },
      {
        id: 'D',
        text: 'Frame không gắn thẻ (untagged) xuất phát từ VLAN 99 bên SW1 sẽ bị SW2 tiếp nhận và chuyển vào VLAN 1 (và ngược lại), gây rò rỉ lưu lượng xuyên VLAN và nguy cơ lỗi Spanning Tree',
        explanation:
          'Chính xác! Vì Native VLAN truyền không gắn thẻ 802.1Q, SW1 gửi untagged từ VLAN 99 còn SW2 lại coi mọi frame untagged đến là thuộc Native VLAN 1 của nó, tạo ra sự rò rỉ xuyên miền broadcast giữa hai VLAN khác nhau.',
      },
    ],
    correctId: 'D',
    sourceNote: 'IEEE 802.1Q / Cisco Catalyst 9300 IOS XE 17 — Layer 2 Configuration Guide (Native VLAN)',
  },
  {
    id: 'v2-q-2-1-b',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question:
      'Trên Multilayer Switch MLS1 (chưa cấu hình đường Trunk nào cho VLAN 20), kỹ sư đã tạo VLAN 20 và bật SVI interface vlan 20 (no shutdown), nhưng đầu ra bên dưới vẫn hiển thị Vlan20 ở trạng thái up/down. Nguyên nhân chính xác là gì?',
    codeSnippet: `MLS1# show ip interface brief | include Vlan
Vlan10                 10.10.10.1      YES manual up                    up
Vlan20                 10.10.20.1      YES manual up                    down

MLS1# show vlan brief
VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
10   SALES                            active    Gi1/0/1, Gi1/0/2
20   FINANCE                          active    Gi1/0/5

MLS1# show interfaces status | include Gi1/0/5
Gi1/0/5   Finance-PC     notconnect   20           auto   auto 10/100/1000BaseTX`,
    options: [
      {
        id: 'A',
        text: 'Chưa cấu hình lệnh ip routing trên MLS1',
        explanation:
          'Lệnh ip routing cho phép định tuyến giữa các SVI, nhưng ngay cả khi chưa gõ ip routing thì một SVI đủ điều kiện Layer 2 vẫn lên trạng thái up/up (như Vlan10 đang up/up).',
      },
      {
        id: 'B',
        text: 'Cổng duy nhất gán cho VLAN 20 (Gi1/0/5) đang ở trạng thái notconnect và không có cổng Trunk nào đang hoạt động cho phép VLAN 20',
        explanation:
          'Chính xác! Để một SVI lên up/up, cần đồng thời 3 điều kiện: (1) VLAN tồn tại và ở trạng thái active, (2) SVI không bị shutdown, và (3) có ít nhất một cổng Access hoặc Trunk thuộc VLAN đó ở trạng thái up/up (STP Forwarding).',
      },
      {
        id: 'C',
        text: 'Cần gõ thêm lệnh no switchport bên trong interface vlan 20',
        explanation:
          'SVI vốn là giao diện Layer 3 logic; lệnh no switchport chỉ dùng trên cổng vật lý (hoặc Port-Channel), không tồn tại trên interface vlan.',
      },
      {
        id: 'D',
        text: 'Địa chỉ IP 10.10.20.1 bị trùng lặp với Vlan10 (10.10.10.1)',
        explanation:
          '10.10.10.1 và 10.10.20.1 thuộc hai mạng con khác nhau (nếu là /24) và không gây trạng thái up/down cho SVI.',
      },
    ],
    correctId: 'B',
    sourceNote: 'Cisco IOS XE 17 — Layer 2 Configuration Guide (Configuring Switch Virtual Interfaces)',
  },
  {
    id: 'v2-q-2-1-c',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question:
      'Kỹ sư cần cấu hình một Layer 3 LACP EtherChannel (Port-Channel 2) nối giữa hai Multilayer Switch với IP 10.255.1.1/30 để đạt đúng trạng thái Po2(RU) như đầu ra dưới đây. Bộ lệnh nào sau đây là CHÍNH XÁC?',
    codeSnippet: `MLS1# show etherchannel summary
Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
2      Po2(RU)         LACP      Gi1/0/23(P) Gi1/0/24(P)`,
    options: [
      {
        id: 'A',
        text: 'Cấu hình no switchport trên cả hai cổng vật lý Gi1/0/23–24 trước khi gõ channel-group 2 mode active, rồi vào interface port-channel 2 đặt no switchport và ip address 10.255.1.1 255.255.255.252',
        explanation:
          'Chính xác! Để tạo Layer 3 EtherChannel (cờ R = Layer 3, U = in use), cả các cổng thành viên lẫn cổng logic Port-Channel đều phải tắt chức năng switchport (no switchport), sau đó gán IP duy nhất trên interface port-channel 2 (không gán IP lẻ trên từng cổng vật lý).',
      },
      {
        id: 'B',
        text: 'Gán địa chỉ IP 10.255.1.1/30 trực tiếp lên từng cổng vật lý Gi1/0/23 và Gi1/0/24 rồi mới gõ channel-group 2 mode active',
        explanation:
          'Cisco IOS không cho phép hai cổng Layer 3 vật lý mang trùng IP và không gán IP trên cổng thành viên của Layer 3 EtherChannel.',
      },
      {
        id: 'C',
        text: 'Để Gi1/0/23–24 ở chế độ switchport mode trunk rồi gán ip address 10.255.1.1 255.255.255.252 lên interface port-channel 2',
        explanation:
          'Cổng Trunk là Layer 2 (Po2(SU)) nên không chấp nhận lệnh ip address trực tiếp trên interface port-channel.',
      },
      {
        id: 'D',
        text: 'Cấu hình channel-group 2 mode on trên MLS1 và channel-group 2 mode active trên MLS2 để tạo LACP Layer 3',
        explanation:
          'Trộn mode on (tĩnh, không gửi LACPDU) với mode active (chờ LACPDU) sẽ làm EtherChannel thất bại.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco IOS XE 17 — Layer 2 Configuration Guide (Configuring Layer 3 EtherChannels)',
  },
  {
    id: 'v2-q-2-1-d',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question:
      'Kỹ sư gộp hai cổng Gi0/1 và Gi0/2 vào LACP Port-Channel 1 nhưng đầu ra kiểm tra cho thấy chỉ có Gi0/1 được gộp (P), còn Gi0/2 bị treo ở trạng thái suspended (s). Dựa vào hai lệnh show dưới đây, nguyên nhân trực tiếp là gì?',
    codeSnippet: `SW1# show etherchannel summary
Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi0/1(P)    Gi0/2(s)

SW1# show interfaces status | include Gi0/1|Gi0/2
Gi0/1     Uplink-SW2     connected    trunk      a-full a-1000 10/100/1000BaseTX
Gi0/2     Uplink-SW2     suspended    trunk      a-full  a-100 10/100/1000BaseTX`,
    options: [
      {
        id: 'A',
        text: 'Vì Port-Channel 1 đang chạy ở Layer 2 (SU) nên chỉ hỗ trợ tối đa 1 cổng vật lý',
        explanation:
          'LACP Port-Channel Layer 2 hỗ trợ lên tới 8 cổng active đồng thời (và 8 cổng standby).',
      },
      {
        id: 'B',
        text: 'Vì cả hai cổng đều đang ở chế độ trunk thay vì access',
        explanation:
          'EtherChannel hoạt động hoàn toàn bình thường ở cả chế độ Access lẫn chế độ Trunk miễn tất cả cổng thành viên đồng nhất với nhau.',
      },
      {
        id: 'C',
        text: 'Vì Gi0/2 đang đàm phán tốc độ 100 Mb/s (a-100) khác với tốc độ 1000 Mb/s (a-1000) của Gi0/1 nên vi phạm điều kiện đồng nhất tham số thành viên EtherChannel',
        explanation:
          'Chính xác! Mọi cổng trong cùng một EtherChannel phải đồng nhất Speed, Duplex, chế độ Access/Trunk, Native VLAN và Allowed VLANs. Lệch tốc độ 100 vs 1000 (thường do lỗi cáp đứt cặp 4-5/7-8 hoặc đặt cứng speed) khiến Gi0/2 bị suspended.',
      },
      {
        id: 'D',
        text: 'Vì Spanning Tree đã chặn Gi0/2 để chống vòng lặp giữa Gi0/1 và Gi0/2',
        explanation:
          'Spanning Tree coi toàn bộ Port-Channel 1 là một liên kết logic duy nhất và không đánh dấu cổng thành viên là (s) suspended trong bảng EtherChannel.',
      },
    ],
    correctId: 'C',
    sourceNote: 'IEEE 802.1AX / Cisco IOS XE 17 — EtherChannel Configuration Guidelines',
  },
  {
    id: 'v2-q-2-1-e',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question:
      'Trên Switch Catalyst 9300 (MLS1), kỹ sư đã tạo hai SVI Vlan10 (10.1.10.1/24) và Vlan20 (10.1.20.1/24), cả hai đều ở trạng thái up/up. PC ở VLAN 10 ping được 10.1.10.1 và PC ở VLAN 20 ping được 10.1.20.1, nhưng PC giữa hai VLAN KHÔNG thể ping sang nhau. Nhìn kết quả show ip route dưới đây, nguyên nhân là gì?',
    codeSnippet: `MLS1# show ip route
Default gateway is 10.1.1.254

Host               Gateway           Last Use    Total Uses  Interface
ICMP redirect cache is empty`,
    options: [
      {
        id: 'A',
        text: 'Thiếu đường Trunk 802.1Q nối từ MLS1 ra Router ngoài',
        explanation:
          'Catalyst 9300 là Multilayer Switch có thể tự thực hiện Inter-VLAN Routing giữa các SVI mà không cần Router ngoài.',
      },
      {
        id: 'B',
        text: 'Các PC trên VLAN 10 và VLAN 20 cấu hình sai Subnet Mask',
        explanation:
          'Mỗi PC đều ping được SVI tương ứng; vấn đề hiển thị rõ ngay trong đầu ra show ip route của MLS1.',
      },
      {
        id: 'C',
        text: 'Cần xóa lệnh ip default-gateway 10.1.1.254 rồi khởi động lại Switch',
        explanation:
          'Chỉ xóa ip default-gateway sẽ không tự kích hoạt tiến trình định tuyến Layer 3 trên Switch.',
      },
      {
        id: 'D',
        text: 'Chưa bật tính năng định tuyến Layer 3 bằng lệnh ip routing ở Global Configuration Mode trên MLS1',
        explanation:
          'Chính xác! Khi show ip route chỉ hiển thị định dạng "Default gateway is..." thay vì bảng định tuyến chứa các tuyến Connected (C) và Local (L), điều đó khẳng định Switch đang vận hành ở chế độ Layer 2 thuần túy và thiếu lệnh ip routing.',
      },
    ],
    correctId: 'D',
    sourceNote: 'Cisco Catalyst 9300 IOS XE 17 — IP Routing Configuration Guide (Enabling IP Routing)',
  },
  {
    id: 'v2-q-2-1-f',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question:
      'Kỹ sư triển khai Router-on-a-Stick giữa Switch và Router R1 bằng đoạn cấu hình bên dưới. Dù đã gõ no shutdown bên trong cả Gi0/0.10 và Gi0/0.20, lệnh show ip interface brief vẫn báo cả hai subinterface ở trạng thái administratively down/down. Lỗi nằm ở đâu?',
    codeSnippet: `interface GigabitEthernet0/0
 no ip address
 shutdown
!
interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
!
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0`,
    options: [
      {
        id: 'A',
        text: 'Vì chưa gán một địa chỉ IP lên cổng vật lý cha GigabitEthernet0/0',
        explanation:
          'Trong Router-on-a-Stick, cổng vật lý cha nên giữ no ip address (mọi IP gateway đặt trên subinterface), nên việc không gán IP trên Gi0/0 là hoàn toàn đúng.',
      },
      {
        id: 'B',
        text: 'Vì cổng vật lý cha GigabitEthernet0/0 vẫn đang ở trạng thái shutdown, kéo toàn bộ subinterface con xuống administratively down; cần vào interface Gi0/0 và gõ no shutdown',
        explanation:
          'Chính xác! Subinterface kế thừa trạng thái hành chính/vật lý từ cổng vật lý cha; nếu cổng cha Gi0/0 bị shutdown thì mọi subinterface Gi0/0.x đều không thể lên được.',
      },
      {
        id: 'C',
        text: 'Vì số subinterface (.10, .20) bắt buộc phải khác với số VLAN ID trong encapsulation dot1Q',
        explanation:
          'Đặt số subinterface trùng VLAN ID (.10 cho VLAN 10) là thực hành chuẩn giúp dễ quản trị, không gây lỗi.',
      },
      {
        id: 'D',
        text: 'Vì Router Cisco yêu cầu gõ switchport mode trunk trên cổng GigabitEthernet0/0',
        explanation:
          'Cổng Router là Layer 3 thuần túy nên không dùng lệnh switchport mode trunk; Router dùng encapsulation dot1Q <vlan> trên từng subinterface.',
      },
    ],
    correctId: 'B',
    sourceNote: 'Cisco IOS XE 17 — Routing Between VLANs (Router-on-a-Stick IEEE 802.1Q Subinterfaces)',
  },
  {
    id: 'v2-q-2-1-g',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question:
      'HAI phát biểu nào sau đây là CHÍNH XÁC về chuẩn Trunking IEEE 802.1Q trên Switch Cisco IOS XE? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Thẻ IEEE 802.1Q chèn thêm 4 byte vào giữa trường Source MAC và EtherType/Length của Ethernet frame (gồm TPID 0x8100, PCP, DEI và 12-bit VLAN ID)',
        explanation:
          'Chính xác! Header 4 byte của 802.1Q chèn trực tiếp vào Ethernet frame nguyên bản (sau đó tính lại FCS) và dùng 12 bit VLAN ID hỗ trợ dải VLAN 1–4094.',
      },
      {
        id: 'B',
        text: 'Lệnh switchport trunk allowed vlan remove 20 sẽ xóa vĩnh viễn VLAN 20 khỏi cơ sở dữ liệu vlan.dat của Switch',
        explanation:
          'Sai: Lệnh này chỉ loại VLAN 20 khỏi danh sách được phép đi qua riêng cổng Trunk đó, không hề xóa VLAN 20 khỏi database của Switch.',
      },
      {
        id: 'C',
        text: 'Chuẩn IEEE 802.1Q chỉ hỗ trợ tối đa 256 VLAN do trường VLAN ID dài 8 bit',
        explanation:
          'Sai: Trường VLAN ID của 802.1Q dài 12 bit (4.096 giá trị từ 0–4095, sử dụng hợp lệ 1–4094).',
      },
      {
        id: 'D',
        text: 'Mọi frame thuộc Native VLAN trên cổng Trunk 802.1Q mặc định được truyền không gắn thẻ (untagged), trừ khi bật tính năng vlan dot1q tag native',
        explanation:
          'Chính xác! Đây là đặc tính cốt lõi của Native VLAN trong 802.1Q (và cũng là lý do hai đầu Trunk bắt buộc phải khớp Native VLAN).',
      },
      {
        id: 'E',
        text: 'Đường Trunk 802.1Q chỉ chạy được trên cáp quang 10 Gbps, không chạy được trên cáp đồng RJ-45',
        explanation:
          'Sai: 802.1Q hoạt động độc lập với loại môi trường truyền dẫn Ethernet (chạy tốt trên cả cáp đồng 100M/1G/10G lẫn cáp quang).',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'D'],
    sourceNote: 'IEEE 802.1Q-2018 / Cisco IOS XE 17 — Layer 2 VLAN Trunking Configuration Guide',
  },
  {
    id: 'v2-q-2-1-h',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    question:
      'Khi triển khai LACP EtherChannel (IEEE 802.1AX) giữa hai Switch hạ tầng, BA khẳng định nào sau đây là ĐÚNG? (Chọn BA đáp án)',
    options: [
      {
        id: 'A',
        text: 'Một nhóm LACP EtherChannel hỗ trợ tối đa 8 cổng active truyền dữ liệu đồng thời và tối đa 8 cổng dự phòng nóng (standby), tổng cộng 16 cổng',
        explanation:
          'Chính xác! Theo IEEE 802.1AX và Cisco IOS XE, LACP cho phép gán tối đa 16 cổng vào một channel-group (8 active + 8 hot-standby dựa theo LACP system/port priority).',
      },
      {
        id: 'B',
        text: 'Cấu hình channel-group 1 mode on ở cả hai đầu sẽ kích hoạt đàm phán LACP tự động phát hiện đấu nhầm dây',
        explanation:
          'Sai: mode on tạo EtherChannel tĩnh không dùng giao thức LACP và hoàn toàn không gửi LACPDU để kiểm tra đầu đối diện.',
      },
      {
        id: 'C',
        text: 'Các cổng thành viên trong cùng một Port-Channel phải có cùng cấu hình Speed, Duplex, chế độ Access/Trunk, Native VLAN và danh sách Allowed VLAN',
        explanation:
          'Chính xác! Sai lệch bất kỳ thuộc tính L1/L2 thiết yếu nào đều khiến cổng bị đưa vào trạng thái suspended hoặc không thể gộp vào bundle.',
      },
      {
        id: 'D',
        text: 'LACP chỉ dùng được cho cổng Layer 2 Trunk, hoàn toàn không hỗ trợ cổng Layer 3 Routed Port',
        explanation:
          'Sai: LACP hỗ trợ cả Layer 2 EtherChannel (SU) lẫn Layer 3 Routed EtherChannel (RU).',
      },
      {
        id: 'E',
        text: 'Khi một dây cáp thành viên trong LACP Port-Channel bị đứt (vẫn còn các dây khác up), lưu lượng sẽ chuyển sang các cổng còn lại mà Spanning Tree không phải hội tụ lại cổng logic Port-Channel',
        explanation:
          'Chính xác! STP quản lý Port-Channel như một liên kết logic duy nhất, giúp tăng mạnh độ ổn định và giảm thời gian hội tụ khi hỏng một liên kết vật lý thành viên.',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'C', 'E'],
    sourceNote: 'IEEE 802.1AX (LACP) / Cisco Catalyst IOS XE 17 — Configuring EtherChannels',
  },

  // =========================================================================
  // 2.2 Configure Layer 2 Switch Port Attributes for Edge-Host Connectivity (7 questions, 1 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-2-2-a',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question:
      'Một kỹ sư vô tình chạy lệnh no vlan 50 trên Switch SW1. Ngay lập tức toàn bộ cảm biến IoT cắm vào các cổng thuộc VLAN 50 mất mạng hoàn toàn và đầu ra kiểm tra cổng Gi1/0/14 hiển thị như dưới đây. Hành vi mặc định của Cisco IOS XE đối với cổng Access khi VLAN của nó bị xóa là gì?',
    codeSnippet: `SW1# show interfaces gigabitEthernet 1/0/14 switchport
Name: Gi1/0/14
Switchport: Enabled
Administrative Mode: static access
Operational Mode: down
Access Mode VLAN: 50 (Inactive)`,
    options: [
      {
        id: 'A',
        text: 'Switch tự động chuyển toàn bộ cổng thuộc VLAN 50 về VLAN 1 để duy trì kết nối',
        explanation:
          'Sai! Vì lý do bảo mật tránh đưa thiết bị sang VLAN mặc định không mong muốn, Cisco IOS KHÔNG tự động chuyển cổng về VLAN 1.',
      },
      {
        id: 'B',
        text: 'Switch tự động biến cổng Gi1/0/14 thành cổng Trunk cho phép mọi VLAN',
        explanation:
          'Xóa VLAN không bao giờ đổi Administrative Mode từ static access sang trunk.',
      },
      {
        id: 'C',
        text: 'Cổng Gi1/0/14 giữ nguyên cấu hình VLAN 50 nhưng rơi vào trạng thái Inactive (ngừng chuyển tiếp mọi lưu lượng) cho tới khi tạo lại vlan 50 hoặc gán cổng sang VLAN hợp lệ khác',
        explanation:
          'Chính xác! Khi xóa một VLAN đang có cổng Access sử dụng, tất cả cổng đó trở nên Inactive (mồ côi) và rớt lưu lượng cho tới khi quản trị viên tạo lại vlan 50 hoặc đổi switchport access vlan sang VLAN đang tồn tại.',
      },
      {
        id: 'D',
        text: 'Switch tự động xóa sạch cấu hình trên interface Gi1/0/14 và đặt cổng thành shutdown',
        explanation:
          'Cấu hình trên cổng vẫn còn nguyên (switchport access vlan 50) và không bị gán lệnh shutdown.',
      },
    ],
    correctId: 'C',
    sourceNote: 'Cisco Catalyst IOS XE 17 — VLAN Configuration Guide (Deleting a VLAN)',
  },
  {
    id: 'v2-q-2-2-b',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question:
      'Một hệ thống camera PTZ ngoài trời tích hợp bộ sưởi kính yêu cầu công suất tiêu thụ thực tế tại thiết bị nhận nguồn (PD) là 48 W thông qua cáp đồng Cat6A (cấp nguồn trên cả 4 cặp dây). Chuẩn PoE IEEE TỐI THIỂU nào trên Switch (PSE) đáp ứng được yêu cầu này?',
    options: [
      {
        id: 'A',
        text: 'IEEE 802.3at (PoE+ / Type 2)',
        explanation:
          '802.3at chỉ cung cấp tối đa 30.0 W tại cổng Switch (25.5 W khả dụng tại PD) trên 2 cặp dây — không đủ cho 48 W.',
      },
      {
        id: 'B',
        text: 'IEEE 802.3bt Type 3 (4PPoE / Cisco UPOE)',
        explanation:
          'Chính xác! IEEE 802.3bt Type 3 cấp nguồn qua cả 4 cặp dây (4PPoE) với công suất tối đa 60.0 W tại cổng Switch (PSE) và 51.0 W tại thiết bị nhận (PD) — đáp ứng vừa đủ và tối thiểu cho camera 48 W.',
      },
      {
        id: 'C',
        text: 'IEEE 802.3bt Type 4 (Cisco UPOE+)',
        explanation:
          '802.3bt Type 4 cấp tới 90 W tại PSE (71.3 W tại PD) — vượt mức tối thiểu cần thiết vì Type 3 (51 W PD) đã đáp ứng đủ 48 W.',
      },
      {
        id: 'D',
        text: 'IEEE 802.3af (PoE / Type 1)',
        explanation:
          '802.3af chỉ cấp tối đa 15.4 W tại PSE (12.95 W tại PD) — thiếu rất xa so với 48 W.',
      },
    ],
    correctId: 'B',
    sourceNote: 'IEEE 802.3bt-2018 (4-Pair Power over Ethernet Type 3 & Type 4) / Cisco Catalyst PoE Config Guide',
  },
  {
    id: 'v2-q-2-2-c',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question:
      'Nhân viên cắm một điện thoại Cisco IP Phone 8841 (không dùng adapter nguồn ngoài) vào cổng Gi1/0/8 của Switch Catalyst 9200. Switch vẫn còn dư 260 W ngân sách PoE nhưng màn hình điện thoại tối hoàn toàn. Dựa vào cấu hình cổng bên dưới, cần chạy lệnh nào trên Gi1/0/8?',
    codeSnippet: `SW1# show running-config interface gigabitEthernet 1/0/8
interface GigabitEthernet1/0/8
 switchport access vlan 10
 switchport mode access
 switchport voice vlan 150
 power inline never`,
    options: [
      {
        id: 'A',
        text: 'power inline auto',
        explanation:
          'Chính xác! Dòng power inline never đã tắt hoàn toàn cơ chế phát hiện và cấp nguồn PoE trên cổng Gi1/0/8. Chạy power inline auto (hoặc no power inline never) đưa cổng về chế độ tự động cấp nguồn PoE cho IP Phone.',
      },
      {
        id: 'B',
        text: 'switchport mode trunk',
        explanation:
          'Đổi sang trunk không bật lại nguồn điện PoE và không phải cấu hình chuẩn cho cổng IP Phone + PC.',
      },
      {
        id: 'C',
        text: 'no switchport voice vlan 150',
        explanation:
          'Xóa Voice VLAN sẽ làm mất phân tách VLAN thoại và cũng không giải quyết việc cổng đang tắt nguồn PoE.',
      },
      {
        id: 'D',
        text: 'power inline consumption 0',
        explanation:
          'Lệnh consumption không tắt cờ power inline never và đặt mức tiêu thụ 0 W sẽ không cấp được nguồn cho điện thoại.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco Catalyst 9200 IOS XE 17 — Interface and Hardware Component Config Guide (Configuring PoE)',
  },
  {
    id: 'v2-q-2-2-d',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question:
      'Một máy chủ ảo hóa (Virtualized Host) chạy 30 máy ảo phân bổ trên 4 VLAN (10, 20, 30, 40) và kết nối lên Switch Catalyst 9300 bằng 2 card mạng vật lý 10 Gbps (đã cấu hình LACP trên Distributed vSwitch phía máy chủ). Cấu hình cổng Switch nào chuẩn xác nhất cho máy chủ ảo hóa này?',
    options: [
      {
        id: 'A',
        text: 'Cấu hình cả hai cổng là switchport mode access thuộc VLAN 10 và bật Port Security giới hạn tối đa 1 địa chỉ MAC',
        explanation:
          'Access port chỉ mang được 1 VLAN (mất VLAN 20, 30, 40) và giới hạn 1 MAC sẽ lập tức khóa cổng khi 30 máy ảo gửi frame với 30 địa chỉ MAC khác nhau!',
      },
      {
        id: 'B',
        text: 'Cấu hình no switchport trên cả hai cổng và đặt hai địa chỉ IP thuộc hai subnet khác nhau',
        explanation:
          'Máy chủ ảo hóa cần chuyển mạch Layer 2 nhiều VLAN xuống vSwitch (Trunk), không dùng cổng Layer 3 Routed Port rời rạc.',
      },
      {
        id: 'C',
        text: 'Tạo LACP Port-Channel ở chế độ passive và tắt hoàn toàn VLAN 10, 20, 30, 40 trên Trunk',
        explanation:
          'Chặn VLAN 10, 20, 30, 40 sẽ cắt đứt toàn bộ 30 máy ảo.',
      },
      {
        id: 'D',
        text: 'Gộp hai cổng bằng LACP (channel-group <n> mode active), cấu hình Port-Channel thành 802.1Q Trunk với switchport trunk allowed vlan 10,20,30,40 và bật spanning-tree portfast trunk',
        explanation:
          'Chính xác! Máy chủ ảo hóa nối đa VLAN cần LACP EtherChannel (tăng băng thông & dự phòng), 802.1Q Trunk chỉ mở đúng các VLAN cần thiết, và portfast trunk vì máy chủ ảo hóa không chạy STP.',
      },
    ],
    correctId: 'D',
    sourceNote: 'Cisco CCNA 200-301 v2.0 (2.2.d) — Virtualized Host Switchport Design (Trunk + LACP)',
  },
  {
    id: 'v2-q-2-2-e',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question:
      'Một chi nhánh kết nối qua đường WAN về WLC trung tâm triển khai Cisco Lightweight AP ở chế độ FlexConnect (Local Switching): AP lấy IP quản trị và dựng đường hầm điều khiển CAPWAP trên VLAN 10 (không gắn thẻ), đồng thời thả trực tiếp lưu lượng SSID Nhân viên (VLAN 20) và SSID Khách (VLAN 30) có gắn thẻ 802.1Q xuống Switch chi nhánh. Cổng Switch nối với AP này phải cấu hình thế nào?',
    options: [
      {
        id: 'A',
        text: 'Cổng Access thuộc VLAN 10 (switchport mode access, switchport access vlan 10)',
        explanation:
          'Cổng Access chỉ dùng cho Controller-based AP ở chế độ Local Mode (đóng gói toàn bộ lưu lượng vào CAPWAP về WLC); FlexConnect Local Switching thả nhiều VLAN gắn thẻ ngay tại cổng AP nên cần Trunk.',
      },
      {
        id: 'B',
        text: 'Cổng 802.1Q Trunk (switchport mode trunk) với Native VLAN 10 (switchport trunk native vlan 10) và switchport trunk allowed vlan 10,20,30',
        explanation:
          'Chính xác! Trong chế độ FlexConnect Local Switching, AP gửi gói quản trị/CAPWAP không gắn thẻ trên Native VLAN 10 và gắn thẻ 802.1Q cho các VLAN người dùng (20, 30) chuyển mạch cục bộ tại Switch chi nhánh.',
      },
      {
        id: 'C',
        text: 'Cổng Access với switchport access vlan 20 và switchport voice vlan 30',
        explanation:
          'Voice VLAN dành cho IP Phone, không phải mô hình cấp đa VLAN SSID cho AP FlexConnect (và còn thiếu VLAN quản trị 10).',
      },
      {
        id: 'D',
        text: 'Cổng Routed Layer 3 (no switchport) với địa chỉ IP 10.10.10.1/24',
        explanation:
          'AP FlexConnect không đấu nối vào cổng Routed Layer 3 của Switch vì cần chuyển mạch frame Layer 2 cho nhiều VLAN.',
      },
    ],
    correctId: 'B',
    sourceNote: 'Cisco Catalyst 9800 Wireless Controller — FlexConnect Deployment Guide / CCNA v2.0 (2.2.b)',
  },
  {
    id: 'v2-q-2-2-f',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question:
      'Một văn phòng mua lô điện thoại IP hãng thứ ba (non-Cisco) cắm vào các cổng Switch Catalyst đã cấu hình chuẩn switchport mode access, switchport access vlan 10 và switchport voice vlan 150. Các điện thoại vẫn lên nguồn PoE nhưng lại lấy IP thuộc Data VLAN 10 thay vì Voice VLAN 150. Bước cấu hình nào trên Switch Cisco thường bị thiếu trong tình huống này?',
    options: [
      {
        id: 'A',
        text: 'Thiếu lệnh no cdp run ở Global Configuration Mode',
        explanation:
          'Tắt CDP không giúp điện thoại hãng thứ ba học được Voice VLAN 150.',
      },
      {
        id: 'B',
        text: 'Thiếu lệnh switchport mode trunk trên các cổng cắm điện thoại',
        explanation:
          'Cổng cắm IP Phone vẫn giữ Multi-VLAN Access Port (access vlan + voice vlan); vấn đề nằm ở giao thức quảng bá Voice VLAN ID.',
      },
      {
        id: 'C',
        text: 'Chưa bật LLDP (lldp run ở Global Config) để Switch gửi thông tin Voice VLAN 150 qua chuẩn mở LLDP-MED cho điện thoại hãng thứ ba',
        explanation:
          'Chính xác! Điện thoại Cisco dùng CDP (bật sẵn), nhưng điện thoại IP hãng thứ ba sử dụng chuẩn mở LLDP-MED để tự động học Voice VLAN ID. Vì Cisco IOS tắt LLDP mặc định nên phải gõ lldp run.',
      },
      {
        id: 'D',
        text: 'Thiếu lệnh power inline static trên từng cổng điện thoại',
        explanation:
          'Đề bài đã nêu rõ điện thoại lên nguồn PoE bình thường; sự cố là điện thoại không học được Voice VLAN ID.',
      },
    ],
    correctId: 'C',
    sourceNote: 'ANSI/TIA-1057 (LLDP-MED) / Cisco IOS XE 17 — Configuring Voice VLANs',
  },
  {
    id: 'v2-q-2-2-g',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    question:
      'HAI nguyên tắc cấu hình cổng Layer 2 cho thiết bị đầu cuối (edge-host) nào sau đây là ĐÚNG theo khuyến nghị thực tế của Cisco? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Mọi cổng cắm máy tính để bàn không cần PoE bắt buộc phải gõ power inline never nếu không Switch PoE sẽ làm cháy card mạng máy tính',
        explanation:
          'Sai: Chuẩn IEEE 802.3af/at/bt luôn kiểm tra điện trở/dấu hiệu nhận dạng PD ở điện áp thấp trước khi cấp nguồn; cổng ở chế độ power inline auto sẽ cấp 0.0 W và hoàn toàn an toàn cho máy tính/máy in thường.',
      },
      {
        id: 'B',
        text: 'Các cổng cắm máy tính bàn, máy in và thiết bị IoT nên được cấu hình cứng switchport mode access và gán vào các VLAN tách biệt khỏi VLAN 1 mặc định',
        explanation:
          'Chính xác! Đặt tường minh switchport mode access (tắt nguy cơ thương lượng trunk) và phân tách người dùng/máy in/IoT ra khỏi VLAN 1 là chuẩn mực bảo mật và vận hành Layer 2.',
      },
      {
        id: 'C',
        text: 'Một thiết bị tường lửa (Firewall appliance) cần xử lý lưu lượng của 6 VLAN khác nhau qua một giao diện vật lý duy nhất nên cắm vào cổng Access của Switch',
        explanation:
          'Sai: Cổng Access chỉ mang được 1 Data VLAN; tường lửa xử lý đa VLAN qua một giao diện vật lý (subinterfaces) cần cắm vào cổng 802.1Q Trunk.',
      },
      {
        id: 'D',
        text: 'Cổng cắm IP Phone nối tiếp PC dùng cấu hình switchport access vlan <data> kết hợp switchport voice vlan <voice>, trong đó frame của PC không gắn thẻ còn frame của IP Phone gắn thẻ 802.1Q',
        explanation:
          'Chính xác! Cơ chế này cho phép dùng chung một dây cáp mạng tới bàn làm việc mà vẫn tách biệt hoàn toàn miền broadcast giữa dữ liệu máy tính và thoại VoIP.',
      },
      {
        id: 'E',
        text: 'Chuẩn IEEE 802.3af (PoE) có thể cấp tối đa 30 W tại cổng Switch cho các Access Point Wi-Fi 6',
        explanation:
          'Sai: 802.3af chỉ cấp tối đa 15.4 W tại cổng Switch; mức 30 W là chuẩn IEEE 802.3at (PoE+).',
      },
    ],
    correctId: 'B',
    correctIds: ['B', 'D'],
    sourceNote: 'Cisco Catalyst IOS XE 17 — Layer 2 Edge Port & PoE Configuration Best Practices',
  },

  // =========================================================================
  // 2.3 Validate Accuracy of Network Documentation using CDP and LLDP (7 questions, 1 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-2-3-a',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question:
      'Dựa vào đầu ra lệnh show cdp neighbors trên SW-ACCESS dưới đây, mô tả nào phản ánh CHÍNH XÁC nhất sơ đồ kết nối thực tế?',
    codeSnippet: `SW-ACCESS# show cdp neighbors
Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge
                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone

Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
DIST-SW1         Gig 0/1           145         R S I      C9300-24  Gig 1/0/12
SEP001BD5AABB11  Fas 0/5           162          H P       IP Phone  Port 1
AP-FLOOR2        Fas 0/10          138          T B       AIR-AP28  Gig 0`,
    options: [
      {
        id: 'A',
        text: 'Cổng Gig 0/1 của SW-ACCESS nối tới cổng Gig 1/0/12 của Multilayer Switch DIST-SW1 (có khả năng định tuyến R và chuyển mạch S), còn cổng Fas 0/5 nối tới một IP Phone',
        explanation:
          'Chính xác! Cột Local Intrfce là cổng trên thiết bị cục bộ (SW-ACCESS), cột Port ID là cổng ở thiết bị hàng xóm (DIST-SW1 Gig 1/0/12), và mã Capability R S I xác nhận DIST-SW1 là Switch Layer 3.',
      },
      {
        id: 'B',
        text: 'Cổng Gig 1/0/12 của SW-ACCESS nối tới cổng Gig 0/1 của DIST-SW1',
        explanation:
          'Nhầm lẫn hai cột: Local Intrfce (Gig 0/1) thuộc SW-ACCESS, còn Port ID (Gig 1/0/12) thuộc DIST-SW1.',
      },
      {
        id: 'C',
        text: 'AP-FLOOR2 đang làm nhiệm vụ định tuyến Layer 3 chính cho mạng LAN',
        explanation:
          'Capability của AP-FLOOR2 là T B (Trans Bridge / Source Route Bridge), không có mã R (Router).',
      },
      {
        id: 'D',
        text: 'Thời gian giữ (Holdtme) 145 giây chứng tỏ DIST-SW1 đã ngắt kết nối 145 giây trước',
        explanation:
          'Holdtime đếm ngược từ 180 giây về 0 mỗi khi nhận bản tin CDP mới (cứ 60 giây nhận lại một lần nên giá trị bình thường luôn dao động trong khoảng 120–180 giây).',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco IOS XE 17 — Network Management Config Guide (Configuring CDP)',
  },
  {
    id: 'v2-q-2-3-b',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question:
      'Sơ đồ tài liệu mạng bàn giao ghi: "SW1 Gi1/0/24 nối tới CORE-CISCO-01 cổng Gi1/0/48, IP quản trị 10.255.0.1". Sau khi đối chiếu thực tế bằng lệnh show lldp neighbors detail bên dưới, tập hợp các điểm sai lệch nào trên tài liệu cần cập nhật lại?',
    codeSnippet: `SW1# show lldp neighbors detail
------------------------------------------------
Local Intf: Gi1/0/24
Chassis id: 3820.56ab.1100
Port id: Eth1/1/48
Port Description: Uplink-to-Access-SW1
System Name: CORE-EDGE-01
System Description: Arista Networks EOS version 4.30.2F
Time remaining: 108 seconds
System Capabilities: B,R
Enabled Capabilities: B,R
Management Addresses:
    IP: 10.255.0.10`,
    options: [
      {
        id: 'A',
        text: 'Tài liệu hoàn toàn chính xác, chỉ cần đổi cổng cục bộ trên SW1 thành Eth1/1/48',
        explanation:
          'Cổng cục bộ trên SW1 vẫn là Gi1/0/24 (Local Intf); các thông tin sai nằm ở thiết bị đối diện (tên, hãng, cổng và IP quản trị).',
      },
      {
        id: 'B',
        text: 'Thiết bị đối diện là một Switch Layer 2 thuần túy (chỉ bật B, không bật R) tên CORE-EDGE-01',
        explanation:
          'Dòng Enabled Capabilities: B,R cho thấy thiết bị đang bật đồng thời cả Bridge (L2) lẫn Router (L3).',
      },
      {
        id: 'C',
        text: 'Thiết bị đầu bên kia thực tế là Switch Arista chạy EOS tên CORE-EDGE-01 (có cả L2 Bridge & L3 Router), cổng đấu nối là Eth1/1/48 và IP quản trị là 10.255.0.10',
        explanation:
          'Chính xác! Mục show lldp neighbors detail xác thực chính xác 4 trường cốt lõi trong tài liệu mạng đa hãng: System Name (CORE-EDGE-01), System Description (Arista EOS), Port id (Eth1/1/48) và Management IP (10.255.0.10).',
      },
      {
        id: 'D',
        text: 'Chỉ cần cập nhật IP quản trị sang 10.255.0.10, vì thiết bị đối diện vẫn là Cisco IOS chạy cổng Gi1/0/48',
        explanation:
          'System Description ghi rõ Arista Networks EOS và Port id là Eth1/1/48, không phải Cisco IOS hay Gi1/0/48.',
      },
    ],
    correctId: 'C',
    sourceNote: 'IEEE 802.1AB (LLDP) / Cisco IOS XE 17 — Configuring LLDP (show lldp neighbors detail)',
  },
  {
    id: 'v2-q-2-3-c',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question:
      'Ba thiết bị Cisco đấu nối tuần tự R1 --- SW1 --- R2 và tất cả đều bật sẵn CDP trên mọi cổng. Khi chạy show cdp neighbors trên R1, kỹ sư chỉ thấy SW1 mà không thấy R2. Lý do kỹ thuật nào giải thích đúng hành vi này?',
    options: [
      {
        id: 'A',
        text: 'CDP chỉ hoạt động giữa Router với Switch, không hoạt động giữa Router với Router',
        explanation:
          'Hai Router nối trực tiếp với nhau hoàn toàn khám phá được nhau qua CDP.',
      },
      {
        id: 'B',
        text: 'CDP và LLDP đều là giao thức Layer 2 cục bộ trên liên kết (dùng địa chỉ multicast không định tuyến và không được Switch chuyển tiếp sang cổng khác), nên chỉ phát hiện thiết bị nối trực tiếp 1 hop',
        explanation:
          'Chính xác! CDP gửi tới MAC multicast 01:00:0c:cc:cc:cc (LLDP gửi tới 01:80:c2:00:00:0e); các thiết bị hỗ trợ giao thức sẽ tiêu thụ frame ở tầng 2 mà không flood qua các cổng khác, đảm bảo độ chính xác của sơ đồ đấu dây vật lý 1-hop.',
      },
      {
        id: 'C',
        text: 'Vì chưa chạy giao thức định tuyến OSPF giữa R1 và R2 nên CDP chưa học được R2',
        explanation:
          'CDP chạy độc lập hoàn toàn ở Layer 2, không cần địa chỉ IP hay giao thức định tuyến Layer 3.',
      },
      {
        id: 'D',
        text: 'Vì CDP trên SW1 đã đạt giới hạn tối đa 1 hàng xóm trên toàn thiết bị',
        explanation:
          'Một Switch có thể lưu thông tin của hàng chục tới hàng trăm hàng xóm CDP đồng thời trên các cổng khác nhau.',
      },
    ],
    correctId: 'B',
    sourceNote: 'IEEE 802.1AB / Cisco IOS XE 17 — Discovery Protocols (Link-Local Layer 2 Scope)',
  },
  {
    id: 'v2-q-2-3-d',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question:
      'Cả SW1 và SW2 đều đã bật lldp run ở Global Config và nối trực tiếp qua Gi1/0/2. Tuy nhiên SW1 nhìn thấy SW2 trong bảng LLDP còn SW2 lại hiển thị 0 hàng xóm. Dựa vào đầu ra dưới đây, nguyên nhân và lệnh sửa trên SW1 là gì?',
    codeSnippet: `SW1# show running-config interface gigabitEthernet 1/0/2
interface GigabitEthernet1/0/2
 switchport mode trunk
 no lldp transmit

SW1# show lldp neighbors
Device ID           Local Intf     Hold-time  Capability      Port ID
SW2                 Gi1/0/2        115        B,R             Gi1/0/2

SW2# show lldp neighbors
Total entries displayed: 0`,
    options: [
      {
        id: 'A',
        text: 'Cổng Gi1/0/2 của SW2 đang bị shutdown nên không nhận được gói LLDP',
        explanation:
          'Nếu Gi1/0/2 của SW2 shutdown thì SW1 cũng không thể nhận được gói LLDP từ SW2.',
      },
      {
        id: 'B',
        text: 'LLDP không thể chạy đồng thời trên cổng đang cấu hình switchport mode trunk',
        explanation:
          'LLDP hoạt động bình thường trên cả cổng Access, Trunk và Routed Port.',
      },
      {
        id: 'C',
        text: 'Cần vào SW1 Global Config và gõ lại lệnh lldp run',
        explanation:
          'LLDP toàn cục đã chạy trên SW1 (bằng chứng là SW1 đang nhận được bản tin từ SW2); sự cố nằm ở cấu hình riêng của interface Gi1/0/2.',
      },
      {
        id: 'D',
        text: 'Cổng Gi1/0/2 của SW1 đang cấu hình no lldp transmit nên chỉ nhận chứ không gửi bản tin LLDP sang SW2; cần vào interface Gi1/0/2 trên SW1 và gõ lldp transmit',
        explanation:
          'Chính xác! LLDP cho phép bật/tắt tách biệt chiều gửi (transmit) và chiều nhận (receive) theo từng cổng. Khi SW1 có no lldp transmit, SW2 sẽ không bao giờ nhận được LLDPDU từ SW1.',
      },
    ],
    correctId: 'D',
    sourceNote: 'Cisco IOS XE 17 — Network Management Command Reference (lldp transmit / lldp receive)',
  },
  {
    id: 'v2-q-2-3-e',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question:
      'Khi kiểm tra nhật ký trên Switch SW1 đang kết nối trực tiếp tới Router R1, kỹ sư thấy thông điệp: "%CDP-4-DUPLEX_MISMATCH: duplex mismatch discovered on FastEthernet0/24 (not half duplex), with R1 FastEthernet0/0 (half duplex)". Thông điệp này cung cấp bằng chứng gì khi xác thực trạng thái kết nối?',
    options: [
      {
        id: 'A',
        text: 'Cổng SW1 Fa0/24 đang vận hành ở Full-Duplex còn cổng R1 Fa0/0 đang vận hành ở Half-Duplex — CDP phát hiện sự lệch pha này thông qua trường TLV chế độ Duplex trong bản tin CDP trao đổi trực tiếp',
        explanation:
          'Chính xác! "not half duplex" có nghĩa là Full-Duplex trên cổng cục bộ SW1 Fa0/24, còn đầu kia R1 Fa0/0 quảng bá trạng thái half duplex trong gói CDP.',
      },
      {
        id: 'B',
        text: 'Cả hai cổng SW1 Fa0/24 và R1 Fa0/0 đều đang chạy Half-Duplex',
        explanation:
          'Log ghi rõ SW1 Fa0/24 là "(not half duplex)" tức là Full-Duplex, chỉ có R1 Fa0/0 là half duplex.',
      },
      {
        id: 'C',
        text: 'Đường nối giữa SW1 và R1 đang bị lệch Native VLAN giữa VLAN 1 và VLAN 24',
        explanation:
          'Mã lỗi là DUPLEX_MISMATCH, không phải NATIVE_VLAN_MISMATCH.',
      },
      {
        id: 'D',
        text: 'Giao thức CDP đã bị lỗi và cần tắt bằng no cdp run để hết lệch duplex',
        explanation:
          'Tắt CDP chỉ làm mất thông báo cảnh báo chứ hoàn toàn không sửa được lỗi Duplex Mismatch thực sự ở Layer 1/2.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco IOS XE 17 — CDP System Messages (%CDP-4-DUPLEX_MISMATCH)',
  },
  {
    id: 'v2-q-2-3-f',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question:
      'Switch SW1 kết nối với Router Cisco R1 qua cổng GigabitEthernet0/1 (cả hai đầu đều up/up và R1 bật sẵn CDP). Tuy nhiên show cdp neighbors trên SW1 không hiển thị R1. Dựa vào kết quả kiểm tra bên dưới, cần chạy lệnh gì trên SW1?',
    codeSnippet: `SW1# show cdp
Global CDP information:
    Sending CDP packets every 60 seconds
    Sending a holdtime value of 180 seconds
    Sending CDPv2 advertisements is enabled

SW1# show cdp interface gigabitEthernet 0/1
% CDP is not enabled on interface GigabitEthernet0/1`,
    options: [
      {
        id: 'A',
        text: 'Gõ cdp run ở Global Configuration Mode trên SW1',
        explanation:
          'show cdp đã xác nhận CDP toàn cục đang bật sẵn; gõ cdp run không bật lại cổng đã bị đặt cứng no cdp enable.',
      },
      {
        id: 'B',
        text: 'Gõ lldp run ở Global Configuration Mode trên SW1',
        explanation:
          'Bật LLDP không kích hoạt lại CDP trên cổng Gi0/1.',
      },
      {
        id: 'C',
        text: 'Vào interface GigabitEthernet0/1 trên SW1 và gõ lệnh cdp enable',
        explanation:
          'Chính xác! Cổng Gi0/1 trước đó đã bị tắt CDP cục bộ bằng no cdp enable, nên cần bật lại trực tiếp trong Interface Configuration Mode bằng cdp enable.',
      },
      {
        id: 'D',
        text: 'Đổi cdp timer xuống 30 giây ở Global Configuration Mode',
        explanation:
          'Giảm timer không kích hoạt CDP trên một cổng đang bị tắt CDP cục bộ.',
      },
    ],
    correctId: 'C',
    sourceNote: 'Cisco IOS XE 17 — Network Management Command Reference (cdp enable / show cdp interface)',
  },
  {
    id: 'v2-q-2-3-g',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    question:
      'HAI nhóm thông tin nào sau đây có thể xác thực được qua show cdp neighbors detail / show lldp neighbors detail, đồng thời cũng là lý do cần tắt CDP/LLDP trên các cổng hướng ra mạng không tin cậy (như ISP hoặc cổng khách)? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Địa chỉ IP quản trị (Management IP) và phiên bản hệ điều hành phần mềm (IOS / EOS version) của thiết bị hàng xóm',
        explanation:
          'Chính xác! Kẻ tấn công ở vùng không tin cậy có thể nghe lén CDP/LLDP để thu thập IP quản trị và phiên bản phần mềm nhằm tìm kiếm lỗ hổng CVE tương ứng.',
      },
      {
        id: 'B',
        text: 'Chuỗi băm mật khẩu enable secret và khóa riêng SSH của thiết bị hàng xóm',
        explanation:
          'Sai: CDP và LLDP không bao giờ truyền thông tin xác thực hay khóa mã hóa.',
      },
      {
        id: 'C',
        text: 'Toàn bộ bảng định tuyến OSPF và danh sách câu lệnh Access Control List (ACL)',
        explanation:
          'Sai: CDP/LLDP chỉ mang thông tin định danh và thuộc tính liên kết Layer 2, không chứa bảng định tuyến hay ACL.',
      },
      {
        id: 'D',
        text: 'Tên thiết bị (Device ID / System Name), dòng phần cứng (Platform) và mã cổng kết nối thực tế ở đầu bên kia (Port ID)',
        explanation:
          'Chính xác! Đây là những trường dữ liệu cốt lõi để đối chiếu sơ đồ đấu dây thực tế và cũng là thông tin trinh sát sơ đồ mạng mà kẻ tấn công muốn khai thác.',
      },
      {
        id: 'E',
        text: 'Danh sách toàn bộ thiết bị nằm cách xa từ 3 đến 5 hop Router trong mạng lõi',
        explanation:
          'Sai: CDP và LLDP chỉ phát hiện được các thiết bị nối trực tiếp cách 1 hop Layer 2.',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'D'],
    sourceNote: 'Cisco Hardening Guide (Disabling CDP/LLDP on Untrusted Edges) / IEEE 802.1AB',
  },

  // =========================================================================
  // 2.4 Troubleshoot Basic L2/L3 Connectivity & Device Operations (8 questions, 2 Multi-Select, ALL isNewV2)
  // =========================================================================
  {
    id: 'v2-q-2-4-a',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    isNewV2: true,
    question:
      'Máy trạm 192.168.10.25/24 không thể ping tới Default Gateway 192.168.10.1. File bắt gói (PCAP) thu trên card mạng máy trạm khi chạy ping 192.168.10.1 chỉ ghi nhận 4 khung tin dưới đây và hoàn toàn không có gói ICMP Echo Request nào. Kết luận chẩn đoán chính xác nhất là gì?',
    codeSnippet: `No.  Time     Source             Destination        Protocol  Info
1    0.000    aa:bb:cc:00:01:10  Broadcast          ARP       Who has 192.168.10.1? Tell 192.168.10.25
2    1.002    aa:bb:cc:00:01:10  Broadcast          ARP       Who has 192.168.10.1? Tell 192.168.10.25
3    2.004    aa:bb:cc:00:01:10  Broadcast          ARP       Who has 192.168.10.1? Tell 192.168.10.25
4    3.005    aa:bb:cc:00:01:10  Broadcast          ARP       Who has 192.168.10.1? Tell 192.168.10.25`,
    options: [
      {
        id: 'A',
        text: 'Tường lửa trên Router Gateway 192.168.10.1 đang chặn riêng giao thức ICMP Echo',
        explanation:
          'Máy trạm thậm chí chưa gửi được gói ICMP nào vì quá trình phân giải MAC (ARP) đã thất bại ngay từ Layer 2.',
      },
      {
        id: 'B',
        text: 'Máy trạm không nhận được ARP Reply từ 192.168.10.1 nên không thể đóng gói Ethernet frame để gửi ICMP; lỗi nằm ở kết nối Layer 2 tới Gateway (sai VLAN trên cổng Switch, VLAN bị thiếu trên Trunk, hoặc cổng Gateway down/sai IP)',
        explanation:
          'Chính xác! Trước khi đóng gói ICMP tới IP cùng subnet, máy trạm phải biết MAC đích qua ARP. Khi ARP Request broadcast liên tục không có hồi âm, cần kiểm tra ngay VLAN cổng Access, đường Trunk lên Router và trạng thái cổng/SVI 192.168.10.1.',
      },
      {
        id: 'C',
        text: 'Máy chủ DNS bị lỗi không phân giải được địa chỉ 192.168.10.1',
        explanation:
          'Ping bằng địa chỉ IP không dùng DNS, và gói bắt được đang dừng ở bước ARP.',
      },
      {
        id: 'D',
        text: 'Router 192.168.10.1 thiếu Default Route 0.0.0.0/0 ra Internet',
        explanation:
          'Giao tiếp giữa máy trạm 192.168.10.25 và Gateway 192.168.10.1 nằm trên cùng một mạng trực tiếp (directly connected), không cần Default Route.',
      },
    ],
    correctId: 'B',
    sourceNote: 'RFC 826 (ARP) / Cisco CCNA 200-301 v2.0 (2.4) — Packet Capture L2 Troubleshooting',
  },
  {
    id: 'v2-q-2-4-b',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    isNewV2: true,
    question:
      'Người dùng ở mạng 10.10.10.50 báo không truy cập được trang web nội bộ HTTPS (TCP 443) trên máy chủ 10.20.20.80. Kỹ sư bắt gói PCAP tại máy trạm và thấy dấu hiệu lặp lại như bên dưới (hoàn toàn không có gói SYN, ACK và cũng không có gói RST). Nguyên nhân có khả năng cao nhất là gì?',
    codeSnippet: `No.  Time     Source         Destination    Protocol  Info
1    0.000    10.10.10.50    10.20.20.80    TCP       54120 -> 443 [SYN] Seq=0 Win=64240
2    1.001    10.10.10.50    10.20.20.80    TCP       [TCP Retransmission] 54120 -> 443 [SYN] Seq=0
3    3.005    10.10.10.50    10.20.20.80    TCP       [TCP Retransmission] 54120 -> 443 [SYN] Seq=0
4    7.010    10.10.10.50    10.20.20.80    TCP       [TCP Retransmission] 54120 -> 443 [SYN] Seq=0`,
    options: [
      {
        id: 'A',
        text: 'Chứng chỉ TLS/SSL của máy chủ web 10.20.20.80 đã hết hạn',
        explanation:
          'Quá trình bắt tay TLS chỉ diễn ra SAU khi bắt tay 3 bước TCP (SYN → SYN,ACK → ACK) hoàn tất; ở đây TCP còn chưa qua được bước 1.',
      },
      {
        id: 'B',
        text: 'Định tuyến L3 thông suốt nhưng dịch vụ web trên cổng 443 của máy chủ 10.20.20.80 đang tắt (không bị tường lửa chặn)',
        explanation:
          'Nếu L3 thông suốt và không bị tường lửa âm thầm drop mà chỉ có dịch vụ trên cổng 443 tắt, nhân hệ điều hành máy chủ sẽ lập tức trả về gói TCP [RST, ACK] chứ không im lặng.',
      },
      {
        id: 'C',
        text: 'Gói TCP SYN (hoặc gói SYN, ACK chiều về) đang bị tường lửa/ACL âm thầm loại bỏ (silent drop), thiếu tuyến định tuyến chiều về, hoặc máy chủ đích 10.20.20.80 đang offline',
        explanation:
          'Chính xác! Trong phân tích PCAP, chuỗi TCP SYN phát lại theo cấp số nhân (1s, 2s, 4s...) mà không nhận được SYN,ACK hay RST là dấu hiệu kinh điển của silent drop (firewall/ACL), lỗi định tuyến bất đối xứng hoặc đích ngừng hoạt động.',
      },
      {
        id: 'D',
        text: 'Trình duyệt người dùng gửi sai tên miền cho DNS Server',
        explanation:
          'Máy trạm đã có sẵn IP đích 10.20.20.80 và đã gửi trực tiếp gói TCP SYN tới địa chỉ đó.',
      },
    ],
    correctId: 'C',
    sourceNote: 'RFC 9293 (TCP) / Cisco CCNA 200-301 v2.0 (2.4) — Analyzing TCP Handshake Failures in PCAP',
  },
  {
    id: 'v2-q-2-4-c',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    isNewV2: true,
    question:
      'Kỹ sư chạy lệnh traceroute từ Router R1 tới máy chủ 10.99.99.10 và thu được đầu ra lặp lại như bên dưới. Sự cố nào đang diễn ra trong mạng?',
    codeSnippet: `R1# traceroute 10.99.99.10
Tracing the route to 10.99.99.10
  1 10.1.12.2 2 msec 1 msec 1 msec
  2 10.1.23.3 4 msec 3 msec 3 msec
  3 10.1.23.2 5 msec 4 msec 5 msec
  4 10.1.23.3 6 msec 6 msec 7 msec
  5 10.1.23.2 8 msec 7 msec 8 msec
  6 10.1.23.3 9 msec 9 msec 9 msec`,
    options: [
      {
        id: 'A',
        text: 'Đang xảy ra vòng lặp định tuyến Layer 3 (Routing Loop) giữa hai Router 10.1.23.2 và 10.1.23.3 đối với đích 10.99.99.10',
        explanation:
          'Chính xác! Việc gói tin bật qua bật lại liên tục giữa 10.1.23.2 và 10.1.23.3 ở các hop 2–3–4–5–6 là dấu hiệu rõ rệt của Routing Loop (thường do static route hoặc redistribution cấu hình trỏ ngược nhau), khiến gói tin chỉ dừng khi TTL giảm về 0.',
      },
      {
        id: 'B',
        text: 'Đang xảy ra vòng lặp Layer 2 (Switching Loop) do chưa bật Rapid PVST+',
        explanation:
          'Switch Layer 2 không giảm TTL và không xuất hiện dưới dạng các hop IP trong traceroute; vòng lặp hiển thị giữa hai IP Router là vòng lặp định tuyến Layer 3.',
      },
      {
        id: 'C',
        text: 'Cân bằng tải đa đường (ECMP) đang hoạt động bình thường qua hai tuyến dự phòng',
        explanation:
          'Trong ECMP bình thường, gói tin sẽ tiến về các hop kế tiếp rồi chạm tới đích 10.99.99.10, không bao giờ đi giật lùi lặp vô hạn giữa đúng hai IP.',
      },
      {
        id: 'D',
        text: 'Gói tin bị chặn bởi ACL trên cổng ra của R1',
        explanation:
          'Nếu bị chặn ngay trên R1, hop 1 và hop 2 sẽ không phản hồi thành công (hoặc báo !A ngay tại hop 1).',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco IOS XE 17 — Troubleshooting IP Connectivity (Using traceroute)',
  },
  {
    id: 'v2-q-2-4-d',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    isNewV2: true,
    question:
      'Kết nối giữa hai chi nhánh qua đường hầm WAN gặp tình trạng ping thường thông nhưng các ứng dụng truyền tệp lớn và tải trang web bị treo. Kỹ sư chạy hai lệnh Extended Ping dưới đây từ R1. Ký tự MMMMM khẳng định điều gì?',
    codeSnippet: `R1# ping 10.50.1.2 size 1500 df-bit
Type escape sequence to abort.
Sending 5, 1500-byte ICMP Echos to 10.50.1.2, timeout is 2 seconds:
Packet sent with the DF bit set
MMMMM
Success rate is 0 percent (0/5)

R1# ping 10.50.1.2 size 1400 df-bit
!!!!!
Success rate is 100 percent (5/5)`,
    options: [
      {
        id: 'A',
        text: 'Đường truyền bị mất đồng bộ địa chỉ MAC trên Switch trung gian',
        explanation:
          'Ký tự M trong Cisco IOS ping không liên quan tới địa chỉ MAC.',
      },
      {
        id: 'B',
        text: 'Router dọc đường đã cạn bộ nhớ RAM (Memory full)',
        explanation:
          'Trong Cisco IOS ping, M không phải viết tắt của Memory full mà là "Could not fragment" (MTU exceeded).',
      },
      {
        id: 'C',
        text: 'Đích 10.50.1.2 đang chặn hoàn toàn mọi gói ICMP Echo từ R1',
        explanation:
          'Lần chạy thứ hai với size 1400 df-bit đạt 100% (!!!!!) chứng tỏ đích không chặn ICMP.',
      },
      {
        id: 'D',
        text: 'Có một liên kết dọc đường có MTU nhỏ hơn 1500 byte; khi gửi gói 1500 byte bật cờ Don\'t Fragment (df-bit), Router không thể phân mảnh nên trả về ICMP Fragmentation Needed (hiển thị M)',
        explanation:
          'Chính xác! Đây là kỹ thuật dò Path MTU kinh điển bằng Extended Ping + df-bit: size 1500 trả về M (Unable to fragment) còn size 1400 thành công (!!!!!), chứng tỏ Path MTU nằm trong khoảng 1400–1499 byte (rất điển hình trên đường hầm GRE/IPsec hoặc PPPoE).',
      },
    ],
    correctId: 'D',
    sourceNote: 'Cisco IOS XE 17 — Extended Ping Reference (DF-bit & ICMP Status Characters)',
  },
  {
    id: 'v2-q-2-4-e',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    isNewV2: true,
    question:
      'Mạng văn phòng tầng 1 đột ngột chậm nghiêm trọng, CPU Switch SW1 tăng cao và lệnh show logging liên tục xuất hiện bản tin sau. Đây là dấu hiệu cảnh báo sự cố gì ở Layer 2?',
    codeSnippet: `SW1# show logging | include MACFLAP
*Dec 18 11:14:02.118: %SW_MATM-4-MACFLAP_NOTIF: Host 0050.568a.4412 in vlan 10 is flapping between port Gi1/0/1 and port Gi1/0/2
*Dec 18 11:14:03.220: %SW_MATM-4-MACFLAP_NOTIF: Host 0050.568a.4412 in vlan 10 is flapping between port Gi1/0/2 and port Gi1/0/1`,
    options: [
      {
        id: 'A',
        text: 'Hết địa chỉ IP trong DHCP Pool của VLAN 10',
        explanation:
          'Hết DHCP pool không làm một địa chỉ MAC nhảy liên tục qua lại giữa hai cổng Switch.',
      },
      {
        id: 'B',
        text: 'Cùng một địa chỉ MAC trong VLAN 10 liên tục xuất hiện luân phiên trên hai cổng Gi1/0/1 và Gi1/0/2 — dấu hiệu điển hình của vòng lặp Layer 2 (Switching Loop) hoặc cấu hình EtherChannel / NIC Teaming bị lệch giữa hai đầu',
        explanation:
          'Chính xác! Thông điệp %SW_MATM-4-MACFLAP_NOTIF báo bảng MAC đang bị ghi đè liên tục giữa Gi1/0/1 và Gi1/0/2. Cần kiểm tra ngay khả năng vòng lặp STP/hub nối sai dây hoặc lỗi gộp cổng LACP/NIC teaming trên máy chủ ảo hóa (0050.56 là OUI phổ biến của VMware).',
      },
      {
        id: 'C',
        text: 'Cổng Gi1/0/1 và Gi1/0/2 bị lệch tốc độ 100 Mbps và 1000 Mbps',
        explanation:
          'Lệch tốc độ giữa hai cổng độc lập không tạo ra hiện tượng MAC flapping giữa hai cổng.',
      },
      {
        id: 'D',
        text: 'Switch đã đầy bộ nhớ Flash lưu tệp hệ điều hành IOS XE',
        explanation:
          'SW_MATM là tiến trình quản lý MAC Address Table (bảng chuyển mạch Layer 2), không liên quan đến dung lượng Flash.',
      },
    ],
    correctId: 'B',
    sourceNote: 'Cisco Catalyst IOS XE 17 — System Message Guide (%SW_MATM-4-MACFLAP_NOTIF)',
  },
  {
    id: 'v2-q-2-4-f',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    isNewV2: true,
    question:
      'Đội bảo mật báo máy tính mang IP 10.10.20.55 đang phát sinh lưu lượng bất thường và yêu cầu tìm chính xác cổng Switch vật lý đang cắm máy tính đó. Sau khi chạy hai lệnh bên dưới trên Switch lõi CORE-SW, bước truy vết tiếp theo ĐÚNG chuẩn là gì?',
    codeSnippet: `CORE-SW# show ip arp 10.10.20.55
Protocol  Address          Age (min)  Hardware Addr   Type   Interface
Internet  10.10.20.55             2   001a.4b99.cc12  ARPA   Vlan20

CORE-SW# show mac address-table address 001a.4b99.cc12
          Mac Address Table
-------------------------------------------
Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
  20    001a.4b99.cc12    DYNAMIC     Po1`,
    options: [
      {
        id: 'A',
        text: 'Tắt ngay interface port-channel 1 (shutdown) trên CORE-SW vì máy tính 10.10.20.55 đang cắm trực tiếp vào Po1',
        explanation:
          'Rất nguy hiểm! Po1 là đường uplink EtherChannel nối sang một Switch khác (đang phục vụ nhiều người dùng); tắt Po1 sẽ làm mất mạng cả tầng/khu vực.',
      },
      {
        id: 'B',
        text: 'Chạy clear arp-cache trên CORE-SW để tìm ra số cổng Access',
        explanation:
          'Xóa bảng ARP chỉ làm mất tạm thời bản ghi IP–MAC, không cho biết máy tính cắm ở cổng Switch Access nào.',
      },
      {
        id: 'C',
        text: 'Xem các cổng vật lý thành viên của Po1 (show etherchannel summary), tra Switch hàng xóm nối vào các cổng đó bằng show cdp/lldp neighbors, đăng nhập vào Switch hàng xóm và chạy tiếp show mac address-table address 001a.4b99.cc12',
        explanation:
          'Chính xác! Đây là quy trình truy vết MAC hop-by-hop chuẩn của kỹ sư mạng Cisco: ARP lấy MAC → bảng MAC tìm cổng đi ra → nếu cổng đó là uplink/Port-Channel thì dùng CDP/LLDP nhảy sang Switch kế tiếp cho tới khi thấy cổng Access đích.',
      },
      {
        id: 'D',
        text: 'Chạy traceroute 10.10.20.55 từ CORE-SW để liệt kê từng Switch Layer 2 dọc đường',
        explanation:
          'Vì 10.10.20.55 nằm trong VLAN 20 kết nối trực tiếp với CORE-SW (Vlan20), traceroute chỉ hiển thị 1 hop duy nhất là chính 10.10.20.55 và không bao giờ hiển thị Switch Layer 2.',
      },
    ],
    correctId: 'C',
    sourceNote: 'Cisco CCNA 200-301 v2.0 (2.4) — End-to-End L2/L3 Host Tracing Workflow',
  },
  {
    id: 'v2-q-2-4-g',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    isNewV2: true,
    question:
      'HAI phát biểu nào sau đây mô tả CHÍNH XÁC nguyên lý hoạt động và cách đọc ký hiệu của lệnh traceroute / tracert khi chẩn đoán kết nối Layer 3? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Nếu hop 2 hiển thị dấu sao (* * *) nhưng hop 3, hop 4 và đích cuối vẫn phản hồi bình thường, chắc chắn Router tại hop 2 đã bị hỏng hoàn toàn không chuyển tiếp gói tin',
        explanation:
          'Sai: Router hop 2 vẫn định tuyến gói tin bình thường sang hop 3; dấu * chỉ nghĩa là Router hop 2 không trả lời bản tin ICMP Time Exceeded (ví dụ bị chính sách chặn ICMP control-plane).',
      },
      {
        id: 'B',
        text: 'Lệnh traceroute trên Cisco IOS và Linux mặc định gửi gói thăm dò UDP (cổng đích bắt đầu từ 33434) với TTL tăng dần từ 1, còn tracert trên Windows mặc định gửi ICMP Echo Request',
        explanation:
          'Chính xác! Sự khác biệt về giao thức thăm dò (UDP trên IOS/Linux vs ICMP trên Windows) rất quan trọng khi tường lửa chỉ cho phép một trong hai loại đi qua.',
      },
      {
        id: 'C',
        text: 'traceroute dựa vào trường 802.1Q VLAN Tag nên có thể hiển thị từng Switch Layer 2 dọc đường đi',
        explanation:
          'Sai: traceroute vận hành hoàn toàn ở Layer 3 dựa vào trường TTL trong header IP (Switch Layer 2 không giảm TTL nên vô hình với traceroute).',
      },
      {
        id: 'D',
        text: 'Khi bị tường lửa chặn trên Cisco IOS traceroute, hop đó sẽ hiển thị ký tự MMMMM',
        explanation:
          'Sai: M là ký hiệu lỗi không thể phân mảnh MTU trong lệnh ping, không phải ký hiệu ACL trong traceroute.',
      },
      {
        id: 'E',
        text: 'Trong đầu ra traceroute của Cisco IOS, ký hiệu !A (Administratively prohibited) cho biết gói tin bị một ACL hoặc chính sách tường lửa trên Router từ chối và gửi trả ICMP unreachable',
        explanation:
          'Chính xác! Các mã phản hồi chuẩn của Cisco IOS traceroute gồm !H (host unreachable), !N (network unreachable), !P (protocol unreachable) và !A (administratively prohibited — bị ACL/firewall chặn).',
      },
    ],
    correctId: 'B',
    correctIds: ['B', 'E'],
    sourceNote: 'Cisco IOS XE 17 — IP Application Services Command Reference (traceroute Symbols)',
  },
  {
    id: 'v2-q-2-4-h',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    isNewV2: true,
    question:
      'Khi phân tích đầu ra Packet Capture (Wireshark / PCAP) để khoanh vùng sự cố mạng, BA nhận định nào sau đây khớp ĐÚNG với dấu hiệu gói tin tương ứng? (Chọn BA đáp án)',
    options: [
      {
        id: 'A',
        text: 'Gói ICMP Type 3 Code 3 (Destination Unreachable — Port Unreachable) trả về từ máy chủ đích sau gói UDP chứng tỏ định tuyến L3 thông suốt nhưng không có dịch vụ UDP nào lắng nghe ở cổng đích đó',
        explanation:
          'Chính xác! Tương đương với TCP RST đối với TCP, ICMP Port Unreachable (Type 3, Code 3) là phản hồi tiêu chuẩn của hệ điều hành khi gói UDP đến nơi nhưng cổng UDP đích đóng.',
      },
      {
        id: 'B',
        text: 'Thấy đầy đủ chuỗi bắt tay TCP [SYN] → [SYN, ACK] → [ACK] rồi mới ngắt kết nối ở tầng TLS chứng tỏ cáp mạng Layer 1 bị đứt',
        explanation:
          'Sai: Hoàn tất bắt tay 3 bước TCP khẳng định tầng 1, 2, 3 và 4 đã thông suốt hai chiều; lỗi nằm ở tầng phiên/ứng dụng (ví dụ TLS handshake/chứng chỉ).',
      },
      {
        id: 'C',
        text: 'Xuất hiện nhiều gói ICMP Type 11 Code 0 (Time-to-live exceeded in transit) xen kẽ từ hai Router khác nhau cho cùng một đích là dấu hiệu mạnh của vòng lặp định tuyến Layer 3',
        explanation:
          'Chính xác! Khi gói tin bị đẩy qua lại giữa hai Router, trường TTL giảm dần về 0 và kích hoạt gói ICMP Type 11 Code 0 gửi trả về nguồn.',
      },
      {
        id: 'D',
        text: 'Gói DNS Standard query A erp.corp.local nhận lại phản hồi No such name (NXDOMAIN) chứng tỏ kết nối tới DNS Server thông suốt nhưng bản ghi tên miền đó không tồn tại trên DNS Server',
        explanation:
          'Chính xác! Việc nhận được mã NXDOMAIN (RCODE 3) loại trừ lỗi mạng/UDP 53 và khoanh vùng trực tiếp lỗi sai chính tả tên miền hoặc thiếu bản ghi A trên DNS.',
      },
      {
        id: 'E',
        text: 'Gói DHCP Discover từ 0.0.0.0 tới 255.255.255.255 không nhận được DHCP Offer chứng tỏ 100% lỗi nằm ở bản ghi MX của DNS Server',
        explanation:
          'Sai: Quá trình cấp IP DHCPv4 không phụ thuộc vào bản ghi MX hay hệ thống DNS.',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'C', 'D'],
    sourceNote: 'RFC 792 (ICMP) / RFC 1035 (DNS) / Cisco CCNA 200-301 v2.0 (2.4) — PCAP Analysis',
  },

  // =========================================================================
  // 2.5 Configure Operations of Rapid PVST+ (8 questions, 1 Multi-Select)
  // =========================================================================
  {
    id: 'v2-q-2-5-a',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question:
      'Dựa vào đầu ra lệnh show spanning-tree vlan 10 trên SW3 bên dưới, khẳng định nào sau đây là CHÍNH XÁC nhất?',
    codeSnippet: `SW3# show spanning-tree vlan 10
VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     001c.5800.1111
             Cost        8
             Port        2 (GigabitEthernet0/2)

  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     001c.5800.3333

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi0/1               Altn BLK 4         128.1    P2p
Gi0/2               Root FWD 4         128.2    P2p
Fa0/10              Desg FWD 19        128.10   P2p Edge`,
    options: [
      {
        id: 'A',
        text: 'SW3 đang là Root Bridge của VLAN 10 và Gi0/1 đang chuyển tiếp dữ liệu bình thường',
        explanation:
          'Root ID (24586 / 001c.5800.1111) khác với Bridge ID của SW3 (32778 / 001c.5800.3333) nên SW3 không phải Root Bridge; hơn nữa Gi0/1 là Alternate Port đang chặn (BLK / Discarding).',
      },
      {
        id: 'B',
        text: 'SW3 không phải Root Bridge; Gi0/2 là Root Port đi về Root Bridge với tổng chi phí đường dẫn Cost = 8, Gi0/1 là Alternate Port ở trạng thái Discarding (hiển thị BLK trên CLI), và Fa0/10 đã bật PortFast (Edge)',
        explanation:
          'Chính xác! Mọi thông tin đều khớp đầu ra: SW3 có Root Port là Gi0/2 (tổng cost về Root = 8, tức qua 2 chặng Gigabit 4+4), Gi0/1 là Altn BLK (Cisco IOS hiển thị trạng thái Discarding của RSTP bằng ký hiệu BLK), và Fa0/10 mang nhãn P2p Edge (PortFast).',
      },
      {
        id: 'C',
        text: 'SW3 kết nối trực tiếp 1 hop Gigabit tới Root Bridge qua cổng Gi0/2',
        explanation:
          'Nếu nối trực tiếp 1 hop Gigabit tới Root Bridge thì tổng Root Path Cost phải bằng 4, không phải 8 (Cost = 8 cho thấy có ít nhất một Switch trung gian nữa trên đường về Root).',
      },
      {
        id: 'D',
        text: 'Cổng Fa0/10 đang bị BPDU Guard khóa lỗi nên hiển thị nhãn P2p Edge',
        explanation:
          'Nhãn P2p Edge + Desg FWD cho thấy cổng Fa0/10 đang hoạt động bình thường với PortFast và chuyển tiếp dữ liệu (FWD).',
      },
    ],
    correctId: 'B',
    sourceNote: 'IEEE 802.1w / Cisco IOS XE 17 — Spanning Tree Configuration Guide (show spanning-tree)',
  },
  {
    id: 'v2-q-2-5-b',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question:
      'Switch SW-ACC kết nối trực tiếp tới Root Bridge SW-CORE bằng HAI đường cáp Gigabit song song (không dùng EtherChannel): SW-ACC Gi0/1 nối vào SW-CORE Gi1/0/2, còn SW-ACC Gi0/2 nối vào SW-CORE Gi1/0/1. Tất cả Port Priority đều giữ mặc định (128). Cổng nào trên SW-ACC được bầu làm Root Port và dựa theo tiêu chí tie-breaker nào?',
    options: [
      {
        id: 'A',
        text: 'SW-ACC Gi0/1 thắng vì có Local Port ID (128.1) nhỏ hơn Gi0/2 (128.2)',
        explanation:
          'Bẫy kinh điển của STP! Khi hai đường nối trực tiếp cùng một Switch hàng xóm (hòa Cost và hòa Sender Bridge ID), STP so sánh Sender Port ID (cổng phía SW-CORE gửi BPDU) TRƯỚC khi xét đến Local Port ID!',
      },
      {
        id: 'B',
        text: 'Cả Gi0/1 và Gi0/2 trên SW-ACC đều trở thành Root Port để cân bằng tải',
        explanation:
          'Nếu không gộp EtherChannel, mỗi Non-Root Switch chỉ được phép có DUY NHẤT một Root Port cho mỗi VLAN; cổng còn lại phải rơi vào Alternate (Discarding).',
      },
      {
        id: 'C',
        text: 'SW-ACC Gi0/2 thắng làm Root Port vì nhận BPDU từ cổng có Sender Port ID nhỏ hơn trên SW-CORE (Gi1/0/1 = 128.1 nhỏ hơn Gi1/0/2 = 128.2)',
        explanation:
          'Chính xác! Thứ tự bầu Root Port: (1) Root Path Cost thấp nhất (hòa: đều 4) → (2) Sender Bridge ID thấp nhất (hòa: cùng SW-CORE) → (3) Sender Port ID thấp nhất (SW-CORE Gi1/0/1 = 128.1 < Gi1/0/2 = 128.2) → do đó SW-ACC Gi0/2 trở thành Root Port.',
      },
      {
        id: 'D',
        text: 'Không cổng nào được chọn cho tới khi cấu hình spanning-tree cost thủ công',
        explanation:
          'STP luôn có chuỗi tie-breaker xác định hoàn toàn tự động mà không cần chỉnh cost thủ công.',
      },
    ],
    correctId: 'C',
    sourceNote: 'IEEE 802.1w / Cisco IOS XE 17 — Rapid PVST+ Root Port Election Tie-Breakers',
  },
  {
    id: 'v2-q-2-5-c',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question:
      'Trong mạng toàn bộ Switch đang chạy Rapid PVST+ cho VLAN 20 với priority mặc định (32768). Kỹ sư cấu hình lệnh spanning-tree vlan 20 root primary trên SW-DIST1 và spanning-tree vlan 20 root secondary trên SW-DIST2. Giá trị Bridge Priority tổng (đã bao gồm Extended System ID của VLAN 20) hiển thị trên SW-DIST1 và SW-DIST2 lần lượt là bao nhiêu?',
    options: [
      {
        id: 'A',
        text: 'SW-DIST1: 24596 (24576 + 20) — SW-DIST2: 28692 (28672 + 20)',
        explanation:
          'Chính xác! Khi Root hiện tại đang ở mức mặc định 32768 (> 24576), macro root primary đặt Base Priority = 24576 và macro root secondary đặt Base Priority = 28672. Cộng thêm Extended System ID = VLAN 20 cho ra 24596 và 28692.',
      },
      {
        id: 'B',
        text: 'SW-DIST1: 0 — SW-DIST2: 4096',
        explanation:
          'Macro root primary/secondary không đặt về 0 và 4096 khi mạng đang ở mức mặc định 32768 (và cũng thiếu cộng Extended System ID = 20).',
      },
      {
        id: 'C',
        text: 'SW-DIST1: 28692 — SW-DIST2: 24596',
        explanation:
          'Bị đảo ngược: Priority càng nhỏ càng được ưu tiên làm Root Primary nên SW-DIST1 (24596) phải nhỏ hơn SW-DIST2 (28692).',
      },
      {
        id: 'D',
        text: 'SW-DIST1: 24576 — SW-DIST2: 28672 (không cộng VLAN ID trong Rapid PVST+)',
        explanation:
          'Cisco Rapid PVST+ luôn bật Extended System ID (cộng số VLAN vào bội số của 4096) nên giá trị hiển thị ở mục Bridge ID Priority luôn là 24596 và 28692.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco IOS XE 17 — Spanning Tree Command Reference (spanning-tree vlan root primary/secondary)',
  },
  {
    id: 'v2-q-2-5-d',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question:
      'Theo bảng chi phí đường dẫn mặc định (Short Path Cost) của Rapid PVST+ trên Cisco Catalyst, đường đi từ SW-ACC về Root Bridge đi qua một liên kết 100 Mbps nối tiếp một liên kết 1 Gbps sẽ có tổng Root Path Cost bằng bao nhiêu? Và nếu nâng cấp đoạn 1 Gbps đó thành LACP EtherChannel gồm 2 dây 1 Gbps, chi phí đoạn đó thay đổi thế nào?',
    options: [
      {
        id: 'A',
        text: 'Tổng Cost = 104 (100 + 4); gộp 2 dây 1 Gbps làm tăng Cost lên 8',
        explanation:
          '100 là cost của liên kết 10 Mbps (không phải 100 Mbps = 19), và gộp EtherChannel làm tăng băng thông nên Cost phải GIẢM chứ không tăng.',
      },
      {
        id: 'B',
        text: 'Tổng Cost = 21 (19 + 2); gộp 2 dây 1 Gbps giữ nguyên Cost = 2',
        explanation:
          'Cost = 2 là của liên kết 10 Gbps; liên kết 1 Gbps có Short Path Cost = 4.',
      },
      {
        id: 'C',
        text: 'Tổng Cost = 23 (19 + 4); gộp 2 dây 1 Gbps giữ nguyên Cost = 4',
        explanation:
          'Tổng 19 + 4 = 23 đúng, nhưng Cisco IOS tự động hạ Short Path Cost của Port-Channel 2×1 Gbps từ 4 xuống 3 để ưu tiên đường băng thông cao hơn.',
      },
      {
        id: 'D',
        text: 'Tổng Cost = 23 (19 + 4); gộp 2 dây 1 Gbps giúp giảm Cost của đoạn đó từ 4 xuống 3',
        explanation:
          'Chính xác! Trong chuẩn Short Path Cost mặc định trên Cisco IOS: 100 Mbps = 19, 1 Gbps = 4 (tổng = 23), và khi gộp 2 liên kết 1 Gbps thành Port-Channel 2 Gbps, chi phí STP của Port-Channel giảm từ 4 xuống 3.',
      },
    ],
    correctId: 'D',
    sourceNote: 'IEEE 802.1D-1998 / Cisco Catalyst IOS XE 17 — Default STP Short Path Costs & EtherChannel Cost',
  },
  {
    id: 'v2-q-2-5-e',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question:
      'Một liên kết quang nối giữa SW2 (cổng Alternate Gi1/0/24) và SW1 bất ngờ kích hoạt cảnh báo trong show logging và trạng thái cổng như dưới đây. Cơ chế Loop Guard đã ngăn chặn rủi ro nào?',
    codeSnippet: `SW2# show spanning-tree inconsistentports
Name                 Interface                Inconsistency
-------------------- ------------------------ ------------------
VLAN0010             GigabitEthernet1/0/24    Loop Inconsistent

SW2# show logging | include LOOPGUARD
*Dec 18 14:22:09.110: %SPANTREE-2-LOOPGUARD_BLOCK: Loop guard blocking port GigabitEthernet1/0/24 on VLAN0010.`,
    options: [
      {
        id: 'A',
        text: 'Ngăn một Switch lạ cắm vào cổng người dùng chiếm quyền Root Bridge',
        explanation:
          'Chống Switch lạ giành quyền Root Bridge là nhiệm vụ của Root Guard (root-inconsistent), không phải Loop Guard.',
      },
      {
        id: 'B',
        text: 'Khi cổng Alternate/Root Gi1/0/24 đột ngột ngừng nhận BPDU từ SW1 (ví dụ do lỗi cáp quang 1 chiều đứt sợi Rx) nhưng link vẫn up/up, Loop Guard khóa cổng ở trạng thái Loop Inconsistent (Discarding) thay vì để nó tự chuyển sang Designated Forwarding gây vòng lặp Layer 2',
        explanation:
          'Chính xác! Nếu không có Loop Guard, khi mất BPDU 1 chiều trên cổng đang Blocking/Alternate, hết Max Age SW2 sẽ tưởng đầu kia không còn Switch và mở cổng sang Forwarding → tạo ngay bão broadcast Layer 2.',
      },
      {
        id: 'C',
        text: 'Ngăn người dùng cắm dây từ cổng Access này sang cổng Access khác trên cùng SW2',
        explanation:
          'Phát hiện BPDU bất ngờ trên cổng Access là vai trò của BPDU Guard (err-disabled); Loop Guard dùng trên các cổng non-designated (Root/Alternate) giữa các Switch.',
      },
      {
        id: 'D',
        text: 'Tự động đưa cổng Gi1/0/24 sang err-disabled vĩnh viễn và tắt nguồn laser SFP',
        explanation:
          'Loop Guard đưa cổng vào trạng thái loop-inconsistent (blocking) và sẽ tự động khôi phục ngay khi nhận lại được BPDU hợp lệ từ SW1, không khóa vĩnh viễn err-disabled.',
      },
    ],
    correctId: 'B',
    sourceNote: 'Cisco Catalyst IOS XE 17 — Spanning Tree Configuration Guide (Configuring Loop Guard)',
  },
  {
    id: 'v2-q-2-5-f',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question:
      'Một cổng Access Gi1/0/7 trên Switch chỉ cấu hình spanning-tree portfast nhưng KHÔNG bật spanning-tree bpduguard. Nếu ai đó cắm nhầm một chiếc Switch khác (có gửi gói BPDU) vào Gi1/0/7, hành vi thực tế của Rapid PVST+ trên cổng này là gì?',
    options: [
      {
        id: 'A',
        text: 'Cổng Gi1/0/7 lập tức chuyển sang trạng thái err-disabled để chặn Switch lạ',
        explanation:
          'Chỉ khi bật thêm BPDU Guard thì nhận BPDU mới đưa cổng vào err-disabled; riêng PortFast không hề khóa cổng.',
      },
      {
        id: 'B',
        text: 'Cổng Gi1/0/7 bỏ qua mọi gói BPDU nhận được (BPDU Filter) và giữ nguyên trạng thái Forwarding mãi mãi',
        explanation:
          'Bỏ qua BPDU là hành vi của BPDU Filter ở mức interface, không phải của PortFast.',
      },
      {
        id: 'C',
        text: 'Cổng Gi1/0/7 lập tức mất trạng thái hoạt động PortFast (operational Edge = false) và chuyển về vận hành như một cổng STP bình thường tham gia bầu chọn cây Spanning Tree',
        explanation:
          'Chính xác! Theo chuẩn 802.1w, một cổng Edge (PortFast) khi nhận được BPDU sẽ tự động tước bỏ trạng thái Edge để quay về quy trình STP chuẩn nhằm phòng tránh vòng lặp (nhưng vẫn có nguy cơ gây thay đổi topology nếu không bật kèm BPDU Guard).',
      },
      {
        id: 'D',
        text: 'Cổng Gi1/0/7 chuyển sang trạng thái Root Inconsistent',
        explanation:
          'Root Inconsistent chỉ xuất hiện khi cổng có cấu hình Root Guard và nhận được Superior BPDU.',
      },
    ],
    correctId: 'C',
    sourceNote: 'IEEE 802.1w (Operational Edge Port) / Cisco IOS XE 17 — PortFast & BPDU Guard Interaction',
  },
  {
    id: 'v2-q-2-5-g',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question:
      'Kỹ sư bật spanning-tree guard root trên cổng Gi1/0/10 của Switch Phân phối (DIST-SW) nối xuống Switch Tầng 2. Khi Switch Tầng 2 bị cấu hình nhầm priority 4096 cho VLAN 20, DIST-SW ghi nhận trạng thái như dưới đây. Sau khi Switch Tầng 2 được sửa lại priority về 32768, quản trị viên cần làm gì trên DIST-SW để cổng Gi1/0/10 chuyển tiếp lại VLAN 20?',
    codeSnippet: `DIST-SW# show spanning-tree inconsistentports
Name                 Interface                Inconsistency
-------------------- ------------------------ ------------------
VLAN0020             GigabitEthernet1/0/10    Root Inconsistent`,
    options: [
      {
        id: 'A',
        text: 'Không cần thao tác shutdown / no shutdown trên DIST-SW; ngay khi ngừng nhận Superior BPDU từ Switch Tầng 2, Root Guard sẽ tự động khôi phục cổng Gi1/0/10 về trạng thái bình thường',
        explanation:
          'Chính xác! Khác với BPDU Guard (đưa vào err-disabled cần can thiệp shutdown/no shutdown hoặc errdisable recovery), cả Root Guard và Loop Guard đều tự động phục hồi ngay khi nguyên nhân vi phạm chấm dứt.',
      },
      {
        id: 'B',
        text: 'Bắt buộc phải gõ shutdown rồi no shutdown trên Gi1/0/10 hoặc khởi động lại DIST-SW',
        explanation:
          'Đó là quy trình khôi phục của err-disabled (ví dụ do BPDU Guard), không cần thiết cho Root Inconsistent của Root Guard.',
      },
      {
        id: 'C',
        text: 'Phải gõ lệnh no spanning-tree guard root rồi lưu cấu hình để mở khóa cổng',
        explanation:
          'Gỡ Root Guard sẽ làm mất lớp bảo vệ Root Bridge cho các sự cố sau này và cũng không cần thiết vì Root Guard tự động phục hồi.',
      },
      {
        id: 'D',
        text: 'Phải xóa VLAN 20 trên DIST-SW rồi tạo lại từ đầu',
        explanation:
          'Xóa VLAN 20 sẽ làm gián đoạn toàn bộ người dùng VLAN 20 và hoàn toàn không phải cách xử lý Root Inconsistent.',
      },
    ],
    correctId: 'A',
    sourceNote: 'Cisco Catalyst IOS XE 17 — Spanning Tree Configuration Guide (Root Guard Recovery)',
  },
  {
    id: 'v2-q-2-5-h',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    question:
      'HAI phát biểu nào sau đây mô tả CHÍNH XÁC vai trò cổng và cơ chế hội tụ nhanh của Rapid PVST+ (IEEE 802.1w)? (Chọn HAI đáp án)',
    options: [
      {
        id: 'A',
        text: 'Alternate Port là đường dự phòng thay thế cho Root Port (nhận BPDU tốt hơn từ một Switch khác), còn Backup Port là cổng dự phòng cho Designated Port trên cùng một phân đoạn mạng dùng chung (như hai cổng cùng một Switch cắm vào một Hub)',
        explanation:
          'Chính xác! 802.1w tách rõ vai trò Alternate Port (dự phòng cho Root Port) và Backup Port (dự phòng cho Designated Port khi nhận BPDU của chính Switch mình trên shared segment), cả hai đều ở trạng thái Discarding.',
      },
      {
        id: 'B',
        text: 'Trong Rapid PVST+, các Switch Non-Root chỉ được gửi BPDU khi nhận được BPDU từ Root Bridge chuyển tiếp xuống, và mất 50 giây để hội tụ',
        explanation:
          'Sai: Cơ chế relay-only và chờ 30–50 giây là của 802.1D cũ. Trong Rapid PVST+, mọi Switch tự phát BPDU mỗi 2 giây và coi hàng xóm mất liên lạc sau 3 lần Hello (6 giây).',
      },
      {
        id: 'C',
        text: 'Trên các liên kết Full-Duplex điểm-điểm (P2p), Rapid PVST+ dùng cơ chế bắt tay đồng bộ Proposal/Agreement để chuyển thẳng sang Forwarding trong vài giây mà không phải chờ hai chu kỳ Forward Delay 15 giây',
        explanation:
          'Chính xác! Cơ chế Proposal/Agreement trên liên kết P2p (Full-Duplex) là bí quyết giúp Rapid PVST+ hội tụ cực nhanh so với bộ đếm Listening/Learning 30 giây của 802.1D.',
      },
      {
        id: 'D',
        text: 'Rapid PVST+ sử dụng duy nhất một cây Spanning Tree chung cho tất cả các VLAN trên Switch nên không thể cân bằng tải VLAN giữa hai Switch phân phối',
        explanation:
          'Sai: Rapid Per-VLAN Spanning Tree+ (Rapid PVST+) chạy một cây STP riêng cho từng VLAN, cho phép đặt DIST1 làm Root cho VLAN chẵn và DIST2 làm Root cho VLAN lẻ.',
      },
      {
        id: 'E',
        text: 'Nên bật spanning-tree portfast trên tất cả đường Trunk nối giữa hai Switch để tăng tốc độ hội tụ Rapid PVST+',
        explanation:
          'Sai: Tuyệt đối không bật PortFast trên liên kết Switch-to-Switch vì bỏ qua bước đồng bộ Proposal/Agreement có thể tạo vòng lặp tạm thời (chỉ dùng portfast trunk cho máy chủ ảo hóa hoặc Router-on-a-Stick).',
      },
    ],
    correctId: 'A',
    correctIds: ['A', 'C'],
    sourceNote: 'IEEE 802.1w (RSTP) / Cisco Catalyst IOS XE 17 — Rapid PVST+ Operations Guide',
  },
];
