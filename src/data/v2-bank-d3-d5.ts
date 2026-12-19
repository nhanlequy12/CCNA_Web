import type { QuizQuestion } from './exercises';

/**
 * CCNA 200-301 v2.0 Expanded Question Bank — Domains 3, 4, and 5
 * - Domain 3 (IP Routing): 30 questions (6 Multi-Select)
 * - Domain 4 (Network Services and Security): 28 questions (6 Multi-Select)
 * - Domain 5 (AI, Network Operations and Management): 20 questions (5 Multi-Select)
 *
 * 100% aligned to official Cisco CCNA 200-301 v2.0 exam topics.
 * All IP examples use RFC 1918, RFC 5737, or RFC 3849 documentation spaces.
 */

export const V2_BANK_D3_QUIZZES: QuizQuestion[] = [
  {
    id: "v2-q-3-1-a",
    objectiveCode: "3.1",
    domainId: "domain-3",
    lessonSlug: "3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric",
    question: "Dựa vào đầu ra `show ip route` của Router R1 dưới đây, khi một gói tin SSH có IP đích `10.10.20.1` đi vào cổng GigabitEthernet0/1, R1 sẽ khớp mục nào trong bảng định tuyến và xử lý ra sao?",
    codeSnippet: `R1# show ip route
Gateway of last resort is 198.51.100.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 198.51.100.1
      10.0.0.0/8 is variably subnetted, 3 subnets, 2 masks
C        10.10.20.0/24 is directly connected, GigabitEthernet0/0
L        10.10.20.1/32 is directly connected, GigabitEthernet0/0
O        10.10.0.0/16 [110/2] via 10.0.12.2, 01:14:08, GigabitEthernet0/1`,
    options: [
      {
        id: "A",
        text: "Khớp `S* 0.0.0.0/0` vì Default Route có dấu sao (*) ưu tiên cao nhất",
        explanation: "Sai! Dấu `*` chỉ đánh dấu tuyến ứng viên mặc định (candidate default), chỉ dùng khi không có bất kỳ prefix cụ thể nào khớp.",
      },
      {
        id: "B",
        text: "Khớp mục `O 10.10.0.0/16` và đẩy ngược ra GigabitEthernet0/1 về `10.0.12.2`",
        explanation: "Sai! `/16` là prefix ngắn hơn cả `/24` lẫn `/32` nên không thể thắng Longest Prefix Match.",
      },
      {
        id: "C",
        text: "Khớp mục `L 10.10.20.1/32` (Local host route) và chuyển gói tin lên CPU của chính R1 để xử lý phiên SSH",
        explanation: "Chính xác! Mã `L` (Local) là tuyến `/32` do IOS XE tự sinh cho IP gắn trực tiếp trên interface. Vì `/32` thắng Longest Prefix Match, R1 nhận diện gói tin dành cho chính mình và đưa lên control plane/CPU.",
      },
      {
        id: "D",
        text: "Khớp mục `C 10.10.20.0/24` và gửi gói tin ra cổng GigabitEthernet0/0 tới mạng LAN",
        explanation: "Sai! Prefix `/24` ngắn hơn `/32`, nên theo quy tắc Longest Prefix Match, R1 phải chọn mục `/32` chứ không chuyển tiếp ra mạng LAN.",
      },
    ],
    correctId: "C",
    sourceNote: "Cisco IOS XE IP Routing Configuration Guide — Local (/32) Routes & RIB Lookup",
  },
  {
    id: "v2-q-3-1-b",
    objectiveCode: "3.1",
    domainId: "domain-3",
    lessonSlug: "3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric",
    question: "Quan sát mục định tuyến OSPF cho mạng `10.40.0.0/22` trên Router R1 dưới đây. Nhận định nào mô tả ĐÚNG hành vi chuyển tiếp mặc định của Cisco IOS XE đối với lưu lượng đi tới mạng này?",
    codeSnippet: `R1# show ip route 10.40.0.0
Routing entry for 10.40.0.0/22
  Known via "ospf 1", distance 110, metric 20, type intra area
  Last update from 10.0.13.2 on GigabitEthernet0/2, 00:08:42 ago
  Routing Descriptor Blocks:
  * 10.0.12.2, from 2.2.2.2, 00:08:42 ago, via GigabitEthernet0/1
      Route metric is 20, traffic share count is 1
    10.0.13.2, from 3.3.3.3, 00:08:42 ago, via GigabitEthernet0/2
      Route metric is 20, traffic share count is 1`,
    options: [
      {
        id: "A",
        text: "R1 nhân đôi mỗi gói tin gửi đồng thời qua cả GigabitEthernet0/1 và GigabitEthernet0/2",
        explanation: "Sai! Cân bằng tải phân chia các luồng gói tin giữa hai đường chứ không sao chép gửi trùng lặp gói tin.",
      },
      {
        id: "B",
        text: "R1 cài đặt cả hai đường vào RIB/CEF và thực hiện cân bằng tải Equal-Cost Multi-Path (ECMP) qua `10.0.12.2` và `10.0.13.2`",
        explanation: "Chính xác! Vì cùng nguồn OSPF (AD 110) và cùng tổng chi phí `metric 20` (`traffic share count is 1`), IOS XE cài cả hai đường (mặc định tối đa 4 đường ECMP) và cân bằng tải bằng CEF.",
      },
      {
        id: "C",
        text: "R1 tự động loại bỏ đường qua `10.0.13.2` vì Router ID `3.3.3.3` lớn hơn `2.2.2.2`",
        explanation: "Sai! OSPF không dùng Router ID để loại bỏ đường bằng chi phí; cả hai đường có tổng cost bằng nhau đều được cài cho ECMP.",
      },
      {
        id: "D",
        text: "R1 chỉ dùng duy nhất `10.0.12.2` vì dòng này có dấu `*`, còn `10.0.13.2` chỉ nằm chờ dự phòng",
        explanation: "Sai! Dấu `*` trong `show ip route <prefix>` chỉ con trỏ vòng lặp hiện tại cho tuyến sẽ dùng kế tiếp; cả hai đường đều đang hoạt động song song (ECMP).",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco IOS XE IP Routing: OSPF Configuration Guide — Equal-Cost Load Balancing",
  },
  {
    id: "v2-q-3-1-c",
    objectiveCode: "3.1",
    domainId: "domain-3",
    lessonSlug: "3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric",
    question: "Dựa trên bảng định tuyến dưới đây của Router R1, gói tin có địa chỉ IP đích `172.20.5.99` sẽ được chuyển tiếp tới Next-Hop nào?",
    codeSnippet: `R1# show ip route
Gateway of last resort is 203.0.113.1 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 203.0.113.1, 02:11:05, GigabitEthernet0/0
      172.20.0.0/16 is variably subnetted, 3 subnets, 3 masks
S        172.20.0.0/21 [1/0] via 10.0.11.2
O        172.20.4.0/23 [110/65] via 10.0.12.2, 00:45:19, GigabitEthernet0/1
O        172.20.5.128/25 [110/10] via 10.0.13.2, 00:45:19, GigabitEthernet0/2`,
    options: [
      {
        id: "A",
        text: "10.0.11.2 (`172.20.0.0/21`, AD 1)",
        explanation: "Sai! Dù Static có AD 1 nhỏ hơn OSPF (110) và `/21` (`.0.0`–`.7.255`) có chứa `172.20.5.99`, nhưng `/21` ngắn hơn `/23` nên thua Longest Prefix Match.",
      },
      {
        id: "B",
        text: "203.0.113.1 (`0.0.0.0/0`, O*E2)",
        explanation: "Sai! Tuyến mặc định `/0` chỉ sử dụng khi không có bất kỳ mạng con cụ thể nào khớp IP đích.",
      },
      {
        id: "C",
        text: "10.0.13.2 (`172.20.5.128/25`, metric 10)",
        explanation: "Sai! Dải `172.20.5.128/25` chỉ chứa từ `.128` đến `.255`, không bao gồm địa chỉ `.99`.",
      },
      {
        id: "D",
        text: "10.0.12.2 (`172.20.4.0/23`, AD 110, metric 65)",
        explanation: "Chính xác! `172.20.4.0/23` phủ từ `172.20.4.0` đến `172.20.5.255`, chứa trọn `172.20.5.99`. Vì `/25` không khớp và `/23` dài hơn `/21` và `/0`, tuyến qua `10.0.12.2` thắng.",
      },
    ],
    correctId: "D",
    sourceNote: "Cisco IOS XE IP Routing Configuration Guide — Longest Prefix Match Evaluation",
  },
  {
    id: "v2-q-3-1-d",
    objectiveCode: "3.1",
    domainId: "domain-3",
    lessonSlug: "3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric",
    question: "Cho bảng định tuyến IPv6 của Router R1 dưới đây. Gói tin IPv6 có địa chỉ đích `2001:db8:acad:1b::50` sẽ đi ra cổng và Next-Hop nào?",
    codeSnippet: `R1# show ipv6 route
S   ::/0 [1/0]
     via 2001:db8:ff::1
S   2001:db8:acad::/48 [1/0]
     via 2001:db8:12::2
O   2001:db8:acad:10::/60 [110/20]
     via FE80::2, GigabitEthernet0/1
S   2001:db8:acad:1a::/64 [1/0]
     via 2001:db8:14::2`,
    options: [
      {
        id: "A",
        text: "via `2001:db8:14::2` (`2001:db8:acad:1a::/64`)",
        explanation: "Sai! Hextet thứ 4 của prefix `/64` là `001a`, không khớp với `001b` của địa chỉ đích.",
      },
      {
        id: "B",
        text: "via `2001:db8:ff::1` (`::/0`)",
        explanation: "Sai! Đã có hai tuyến cụ thể hơn (`/60` và `/48`) khớp địa chỉ đích nên không dùng tuyến mặc định.",
      },
      {
        id: "C",
        text: "via `2001:db8:12::2` (`2001:db8:acad::/48`)",
        explanation: "Sai! `/48` tuy khớp nhưng ngắn hơn `/60` nên thua quy tắc Longest Prefix Match dù AD là 1.",
      },
      {
        id: "D",
        text: "via `FE80::2`, GigabitEthernet0/1 (`2001:db8:acad:10::/60`)",
        explanation: "Chính xác! Prefix `2001:db8:acad:10::/60` cố định 60 bit đầu (tức 12 bit đầu của hextet thứ 4 = `001`, 4 bit cuối chạy từ `0` tới `f`), phủ `0010`–`001f` nên khớp `001b` và thắng `/48` lẫn `::/0`.",
      },
    ],
    correctId: "D",
    sourceNote: "RFC 4291 (IPv6 Addressing) & Cisco IOS XE IPv6 Routing Configuration Guide",
  },
  {
    id: "v2-q-3-1-e",
    objectiveCode: "3.1",
    domainId: "domain-3",
    lessonSlug: "3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric",
    question: "Router R1 nhận một gói tin IPv4 gửi tới `192.0.2.77`. Khi tra bảng `show ip route`, R1 thấy dòng `Gateway of last resort is not set` và không có mục nào khớp `192.0.2.77`. Router sẽ làm gì tiếp theo?",
    options: [
      {
        id: "A",
        text: "Phát quảng bá ARP Request ra tất cả các cổng đang UP để tìm `192.0.2.77`",
        explanation: "Sai! Router không bao giờ phát ARP broadcast ra mọi cổng khi không có mục khớp trong bảng định tuyến.",
      },
      {
        id: "B",
        text: "Gửi gói tin ngược trở lại cổng nó vừa đi vào để Router trước đó định tuyến lại",
        explanation: "Sai! Gửi ngược gói tin lại cổng vào sẽ gây vòng lặp định tuyến ngay lập tức.",
      },
      {
        id: "C",
        text: "Hủy gói tin (drop) và gửi thông điệp ICMP Destination Unreachable về địa chỉ IP nguồn",
        explanation: "Chính xác! Khi không có tuyến khớp và không có Default Route (`Gateway of last resort is not set`), Router hủy gói tin và trả về ICMP Type 3 (Destination Unreachable) cho máy nguồn.",
      },
      {
        id: "D",
        text: "Chuyển gói tin ra cổng có băng thông cao nhất đang ở trạng thái up/up",
        explanation: "Sai! Router chuyển tiếp thuần túy dựa trên bảng định tuyến, không tự ý chọn cổng theo băng thông.",
      },
    ],
    correctId: "C",
    sourceNote: "RFC 792 (ICMP) & Cisco IOS XE IP Routing Fundamentals",
  },
  {
    id: "v2-q-3-1-f",
    objectiveCode: "3.1",
    domainId: "domain-3",
    lessonSlug: "3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric",
    question: "Trong cùng tiến trình OSPFv2 (`router ospf 1`), Router R1 học được mạng `10.60.10.0/24` qua 2 đường: đường qua R2 có tổng Cost = `11`, đường qua R3 có tổng Cost = `21`. Đầu ra `show ip route 10.60.10.0` sẽ hiển thị trạng thái nào?",
    codeSnippet: `! Topo tóm tắt:
! R1 --(Cost 10)-- R2 --(Cost 1)-- 10.60.10.0/24   [Tổng Cost = 11]
! R1 --(Cost 20)-- R3 --(Cost 1)-- 10.60.10.0/24   [Tổng Cost = 21]`,
    options: [
      {
        id: "A",
        text: "Cài cả hai tuyến vào RIB và dùng Administrative Distance để chọn tuyến qua R2",
        explanation: "Sai! Cả hai đường đều học từ cùng giao thức OSPF (cùng AD 110), nên tiêu chí quyết định ở đây là Metric (Cost), không phải AD.",
      },
      {
        id: "B",
        text: "Cài tuyến qua R3 vì tổng Cost 21 lớn hơn cho thấy băng thông cao hơn",
        explanation: "Sai! Trong OSPF, Cost nhỏ hơn mới đại diện cho đường có băng thông tốt hơn và được ưu tiên chọn.",
      },
      {
        id: "C",
        text: "Cài cả hai tuyến vào bảng định tuyến để cân bằng tải không đồng đều theo tỷ lệ 2:1",
        explanation: "Sai! OSPF chỉ hỗ trợ cân bằng tải bằng chi phí (ECMP), KHÔNG hỗ trợ unequal-cost load balancing.",
      },
      {
        id: "D",
        text: "Chỉ cài duy nhất tuyến qua R2 với `[110/11]`; tuyến qua R3 (`[110/21]`) không nằm trong RIB nhưng vẫn lưu trong OSPF LSDB",
        explanation: "Chính xác! Khi cùng một giao thức (OSPF, cùng AD 110) học cùng 1 prefix với Metric khác nhau, chỉ đường có Metric nhỏ nhất (`11`) được cài vào bảng định tuyến (RIB); nếu đường qua R2 đứt, SPF tính lại từ LSDB để cài đường qua R3.",
      },
    ],
    correctId: "D",
    sourceNote: "RFC 2328 (OSPFv2) & Cisco IOS XE OSPF Routing Table Selection",
  },
  {
    id: "v2-q-3-1-g",
    objectiveCode: "3.1",
    domainId: "domain-3",
    lessonSlug: "3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric",
    question: "Dựa trên đầu ra `show ip route` của Cisco IOS XE dưới đây, hai phát biểu nào sau đây là CHÍNH XÁC? (Chọn 2 đáp án)",
    codeSnippet: `R1# show ip route
Codes: L - local, C - connected, S - static, O - OSPF
Gateway of last resort is 203.0.113.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.1
      192.168.10.0/24 is variably subnetted, 2 subnets, 2 masks
C        192.168.10.0/24 is directly connected, GigabitEthernet0/0
L        192.168.10.1/32 is directly connected, GigabitEthernet0/0
O     192.168.20.0/24 [110/2] via 10.0.12.2, 00:32:10, GigabitEthernet0/1`,
    options: [
      {
        id: "A",
        text: "Tuyến `C 192.168.10.0/24` có Administrative Distance bằng 1",
        explanation: "Sai! Tuyến kết nối trực tiếp (`Connected`) có Administrative Distance mặc định bằng `0`, không phải `1`.",
      },
      {
        id: "B",
        text: "Nếu thêm tuyến tĩnh `ip route 192.168.0.0 255.255.0.0 10.0.13.2`, gói tin tới `192.168.20.5` sẽ ưu tiên đi theo tuyến tĩnh vì AD 1 < 110",
        explanation: "Sai! `/24` của OSPF dài hơn `/16` của Static nên Longest Prefix Match luôn ưu tiên OSPF `/24` bất chấp AD.",
      },
      {
        id: "C",
        text: "Nếu cấu hình thêm tuyến tĩnh mặc định `ip route 192.168.20.0 255.255.255.0 10.0.13.2`, tuyến tĩnh (AD 1) sẽ thay thế tuyến OSPF (AD 110) trong bảng định tuyến cho cùng prefix `/24` đó",
        explanation: "Chính xác! Khi hai nguồn khác nhau cùng cung cấp chính xác một prefix `192.168.20.0/24`, nguồn có AD nhỏ hơn (Static = 1 < OSPF = 110) được chọn cài vào RIB.",
      },
      {
        id: "D",
        text: "Tuyến `S* 0.0.0.0/0` có metric bằng 1 và AD bằng 0",
        explanation: "Sai! Bị đảo ngược: trong `[1/0]`, số `1` là Administrative Distance của Static Route và số `0` là Metric.",
      },
      {
        id: "E",
        text: "Giá trị `110` trong `[110/2]` là Administrative Distance mặc định của OSPF, còn `2` là tổng OSPF Cost (Metric) tới mạng `192.168.20.0/24`",
        explanation: "Chính xác! Cặp số trong ngoặc vuông `[AD/Metric]` luôn hiển thị Administrative Distance đứng trước và Metric của giao thức đứng sau.",
      },
    ],
    correctId: "C",
    correctIds: ["C", "E"],
    sourceNote: "Cisco IOS XE IP Routing Configuration Guide — Reading show ip route",
  },
  {
    id: "v2-q-3-2-a",
    objectiveCode: "3.2",
    domainId: "domain-3",
    lessonSlug: "3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6",
    question: "Kỹ sư gõ lệnh `ip route 10.80.0.0 255.255.255.0 10.0.23.2` trên R1 nhưng kiểm tra `show ip route static` hoàn toàn không thấy tuyến này xuất hiện. Dựa vào đầu ra dưới đây, nguyên nhân gốc là gì?",
    codeSnippet: `R1# show running-config | include ip route
ip route 10.80.0.0 255.255.255.0 10.0.23.2

R1# show ip route
C    10.0.12.0/30 is directly connected, GigabitEthernet0/1
L    10.0.12.1/32 is directly connected, GigabitEthernet0/1
C    192.168.10.0/24 is directly connected, GigabitEthernet0/0
L    192.168.10.1/32 is directly connected, GigabitEthernet0/0`,
    options: [
      {
        id: "A",
        text: "Địa chỉ Next-Hop `10.0.23.2` không có đường dẫn hợp lệ trong bảng định tuyến (recursive lookup thất bại) nên IOS XE không cài tuyến tĩnh vào RIB",
        explanation: "Chính xác! Một tuyến tĩnh trỏ qua Next-Hop chỉ được đưa vào bảng định tuyến nếu Router có tuyến hợp lệ tới địa chỉ Next-Hop đó và cổng ra đang `up/up`. R1 hiện chỉ biết `10.0.12.0/30` và `192.168.10.0/24`, không biết đường tới `10.0.23.2`.",
      },
      {
        id: "B",
        text: "Tuyến tĩnh chỉ hiện lên sau khi kỹ sư chạy lệnh `ip routing` trên Switch hoặc gõ `clear ip route *`",
        explanation: "Sai! Trên Router IOS XE `ip routing` bật sẵn và tuyến tĩnh hợp lệ xuất hiện ngay lập tức mà không cần `clear ip route *`.",
      },
      {
        id: "C",
        text: "Cú pháp sai vì thiếu tham số Administrative Distance ở cuối lệnh",
        explanation: "Sai! Tham số AD là tùy chọn; nếu bỏ trống IOS XE mặc định dùng AD = 1.",
      },
      {
        id: "D",
        text: "Mạng `10.80.0.0/24` không được phép định tuyến tĩnh vì thuộc dải Private RFC 1918",
        explanation: "Sai! Các dải IP Private RFC 1918 hoàn toàn định tuyến tĩnh bình thường trong mạng doanh nghiệp.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco IOS XE IP Routing: Static Routing Configuration Guide — Recursive Next-Hop Resolution",
  },
  {
    id: "v2-q-3-2-b",
    objectiveCode: "3.2",
    domainId: "domain-3",
    lessonSlug: "3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6",
    question: "Tại sao Cisco khuyến cáo KHÔNG nên cấu hình tuyến tĩnh IPv4 chỉ ghi mỗi cổng ra trên đường truyền đa truy cập Ethernet (ví dụ `ip route 10.50.0.0 255.255.255.0 GigabitEthernet0/1`)?",
    options: [
      {
        id: "A",
        text: "Vì IOS XE cấm nhập tên cổng Ethernet trong câu lệnh `ip route`",
        explanation: "Sai! IOS XE vẫn chấp nhận câu lệnh kèm cảnh báo hiệu năng, không cấm nhập.",
      },
      {
        id: "B",
        text: "Vì tuyến tĩnh chỉ ghi cổng ra sẽ có Administrative Distance bằng 255 nên không bao giờ được chọn",
        explanation: "Sai! Tuyến tĩnh chỉ ghi cổng ra vẫn có AD mặc định là 1 (không phải 255).",
      },
      {
        id: "C",
        text: "Vì Router coi cả mạng đích như kết nối trực tiếp, phải phát ARP cho từng IP đích trong `10.50.0.0/24` (phụ thuộc Proxy ARP trên Router kế tiếp) gây phình bảng ARP và mất kết nối nếu Proxy ARP bị tắt",
        explanation: "Chính xác! Trên mạng đa truy cập Ethernet, chỉ ghi Exit Interface khiến Router hỏi ARP cho từng IP đích cụ thể thay vì một lần hỏi MAC của Next-Hop, dẫn tới tràn bảng ARP và gãy kết nối ngay khi đầu kia cấu hình `no ip proxy-arp`.",
      },
      {
        id: "D",
        text: "Vì gói tin đi ra cổng Ethernet sẽ mất toàn bộ Ethernet Header",
        explanation: "Sai! Gói tin vẫn cần đóng gói Ethernet Header, nhưng chính vì thiếu địa chỉ Next-Hop nên Router không biết hỏi MAC của ai ngoài việc hỏi ARP trực tiếp cho từng IP đích.",
      },
    ],
    correctId: "C",
    sourceNote: "Cisco Support TechNote — Specifying a Next Hop IP Address for Static Routes",
  },
  {
    id: "v2-q-3-2-c",
    objectiveCode: "3.2",
    domainId: "domain-3",
    lessonSlug: "3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6",
    question: "Router biên R1 học tuyến mặc định IPv6 chính từ OSPFv3 (AD 110) qua ISP1. Kỹ sư cần cấu hình tuyến mặc định dự phòng IPv6 (Floating Static Default Route) qua địa chỉ Global Unicast của ISP2 là `2001:db8:ff::2` với AD bằng `130`. Lệnh nào chính xác?",
    codeSnippet: `! Đường chính: OSPFv3 (AD 110) -> ISP1
! Đường dự phòng mong muốn: ISP2 Next-Hop 2001:db8:ff::2 (AD 130)`,
    options: [
      {
        id: "A",
        text: "ipv6 route ::/128 2001:db8:ff::2 130",
        explanation: "Sai! `::/128` là địa chỉ chưa xác định (Unspecified Address), không phải tuyến mặc định `::/0`.",
      },
      {
        id: "B",
        text: "ipv6 route ::/0 2001:db8:ff::2 130",
        explanation: "Chính xác! `::/0` là IPv6 Default Route, trỏ qua Global Unicast Next-Hop `2001:db8:ff::2` với AD `130` (> 110 của OSPFv3) nên chỉ kích hoạt khi tuyến mặc định OSPFv3 biến mất.",
      },
      {
        id: "C",
        text: "ipv6 route ::/0 2001:db8:ff::2 90",
        explanation: "Sai! Đặt AD `90` (< 110 của OSPFv3) sẽ khiến đường dự phòng ISP2 cướp quyền đường chính OSPFv3 ngay lập tức.",
      },
      {
        id: "D",
        text: "ipv6 route 0.0.0.0/0 2001:db8:ff::2 130",
        explanation: "Sai! `0.0.0.0/0` là ký hiệu Default Route của IPv4; IPv6 phải dùng `::/0`.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco IOS XE IPv6 Configuration Guide — Implementing Static Routes for IPv6",
  },
  {
    id: "v2-q-3-2-d",
    objectiveCode: "3.2",
    domainId: "domain-3",
    lessonSlug: "3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6",
    question: "Kỹ sư cần định tuyến tĩnh lưu lượng gửi tới DUY NHẤT máy chủ DNS IPv6 `2001:db8:99::10` đi qua Next-Hop Global Unicast `2001:db8:12::2` mà không ảnh hưởng các máy khác trong mạng `2001:db8:99::/64`. Câu lệnh nào đúng chuẩn IPv6 Host Route?",
    options: [
      {
        id: "A",
        text: "ipv6 route 2001:db8:99::10/128 2001:db8:12::2",
        explanation: "Chính xác! IPv6 Host Route sử dụng prefix `/128` khớp chính xác duy nhất 1 địa chỉ IPv6 và luôn thắng Longest Prefix Match trước `/64` hay `::/0`.",
      },
      {
        id: "B",
        text: "ipv6 route 2001:db8:99::10/64 2001:db8:12::2",
        explanation: "Sai! Prefix `/64` chỉ định cả mạng con 64-bit và còn sai phần host bit (`.10` không phải network prefix `/64`).",
      },
      {
        id: "C",
        text: "ipv6 route host 2001:db8:99::10 2001:db8:12::2",
        explanation: "Sai! Cú pháp `ipv6 route` không sử dụng từ khóa `host`; phải dùng độ dài prefix `/128`.",
      },
      {
        id: "D",
        text: "ipv6 route 2001:db8:99::10/32 2001:db8:12::2",
        explanation: "Sai! `/32` là độ dài của địa chỉ IPv4 host route, còn với IPv6 thì `/32` là một khối mạng khổng lồ (không phải 1 host).",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco IOS XE IPv6 Configuration Guide — IPv6 Host Static Routes",
  },
  {
    id: "v2-q-3-2-e",
    objectiveCode: "3.2",
    domainId: "domain-3",
    lessonSlug: "3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6",
    question: "PC1 (`192.168.10.10/24`) ping tới PC2 (`192.168.20.10/24`) qua hai Router R1 và R2 nhưng báo `Request timed out`. Wireshark bắt gói trên PC2 cho thấy ICMP Echo Request đã tới và PC2 đã phát ICMP Echo Reply về R2. Dựa vào cấu hình sau, nguyên nhân gốc là gì?",
    codeSnippet: `! R1 (Gi0/0: 192.168.10.1/24, Gi0/1: 10.0.12.1/30)
ip route 192.168.20.0 255.255.255.0 10.0.12.2

! R2 (Gi0/0: 192.168.20.1/24, Gi0/1: 10.0.12.2/30)
! (không có lệnh ip route nào được cấu hình)`,
    options: [
      {
        id: "A",
        text: "Firewall trên PC2 đang chặn hoàn toàn ICMP Echo Request",
        explanation: "Sai! PC2 đã nhận Echo Request và sinh Echo Reply trả về, nên không phải do Firewall PC2 chặn.",
      },
      {
        id: "B",
        text: "R2 thiếu tuyến đường về (return route) tới mạng `192.168.10.0/24` nên R2 hủy gói ICMP Echo Reply từ PC2",
        explanation: "Chính xác! Định tuyến tĩnh là đơn hướng; R2 không có tuyến tới `192.168.10.0/24` nên hủy gói Echo Reply. Khắc phục bằng `ip route 192.168.10.0 255.255.255.0 10.0.12.1` trên R2.",
      },
      {
        id: "C",
        text: "R1 cấu hình sai Next-Hop trên tuyến tới `192.168.20.0/24`",
        explanation: "Sai! Next-Hop `10.0.12.2` của R1 là đúng và đã đưa gói tin sang R2 thành công.",
      },
      {
        id: "D",
        text: "PC1 cấu hình sai Default Gateway nên gói tin không tới được R1",
        explanation: "Sai! Wireshark trên PC2 đã thấy Echo Request đến nơi, chứng tỏ chiều đi từ PC1 → R1 → R2 → PC2 hoàn toàn thông suốt.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco CCNA Troubleshooting Methodology — Bidirectional Static Routing Verification",
  },
  {
    id: "v2-q-3-2-f",
    objectiveCode: "3.2",
    domainId: "domain-3",
    lessonSlug: "3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6",
    question: "Kỹ sư gán địa chỉ IPv6 Global Unicast lên hai cổng của Router R1 (cả hai `up/up`) và cấu hình đúng tuyến tĩnh `ipv6 route 2001:db8:20::/64 2001:db8:12::2`. Tuy nhiên các máy trạm phía LAN vẫn không thể ping sang mạng `2001:db8:20::/64` và R1 không gửi gói Router Advertisement. Nhìn đoạn cấu hình dưới đây, R1 thiếu lệnh nào?",
    codeSnippet: `R1# show running-config
hostname R1
!
interface GigabitEthernet0/0
 ipv6 address 2001:db8:10::1/64
 no shutdown
!
interface GigabitEthernet0/1
 ipv6 address 2001:db8:12::1/64
 no shutdown
!
ipv6 route 2001:db8:20::/64 2001:db8:12::2`,
    options: [
      {
        id: "A",
        text: "Thiếu lệnh toàn cục `ipv6 unicast-routing` nên R1 chưa kích hoạt chức năng chuyển tiếp gói tin IPv6",
        explanation: "Chính xác! Trên Cisco IOS/IOS XE, chuyển tiếp IPv6 tắt mặc định. Phải bật `ipv6 unicast-routing` ở Global Config Mode để Router thực hiện định tuyến IPv6 và gửi ICMPv6 RA.",
      },
      {
        id: "B",
        text: "Thiếu lệnh `ip routing` vì lệnh này bật cả định tuyến IPv4 lẫn IPv6",
        explanation: "Sai! `ip routing` chỉ điều khiển định tuyến IPv4; IPv6 yêu cầu lệnh riêng là `ipv6 unicast-routing`.",
      },
      {
        id: "C",
        text: "Sai vì địa chỉ Next-Hop `2001:db8:12::2` bắt buộc phải viết kèm tên cổng `GigabitEthernet0/1`",
        explanation: "Sai! Chỉ khi Next-Hop là Link-Local (`FE80::`) mới bắt buộc kèm cổng ra; với Global Unicast thì không bắt buộc.",
      },
      {
        id: "D",
        text: "Thiếu lệnh `ipv6 enable` trên từng cổng dù đã có địa chỉ Global Unicast",
        explanation: "Sai! Khi đã cấu hình `ipv6 address <GUA>`, cổng tự động kích hoạt IPv6 và sinh Link-Local, không bắt buộc gõ thêm `ipv6 enable`.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco IOS XE IPv6 Configuration Guide — Enabling IPv6 Routing",
  },
  {
    id: "v2-q-3-2-g",
    objectiveCode: "3.2",
    domainId: "domain-3",
    lessonSlug: "3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6",
    question: "Kỹ sư chạy `traceroute 10.90.0.5` từ một PC sau R1 và thấy đầu ra lặp vô tận giữa hai địa chỉ `10.0.12.2` và `10.0.12.1` cho đến khi hết số hop. Dựa vào cấu hình tĩnh dưới đây, sự cố gì đang xảy ra?",
    codeSnippet: `! R1 (Gi0/1 = 10.0.12.1/30)
ip route 10.90.0.0 255.255.255.0 10.0.12.2

! R2 (Gi0/1 = 10.0.12.2/30)
ip route 10.90.0.0 255.255.255.0 10.0.12.1`,
    options: [
      {
        id: "A",
        text: "Cân bằng tải ECMP đang phân phối gói tin luân phiên giữa R1 và R2",
        explanation: "Sai! ECMP đưa gói tin đi qua hai đường song song tiến tới đích, không bao giờ đẩy ngược gói tin qua lại giữa hai router.",
      },
      {
        id: "B",
        text: "Vòng lặp chuyển mạch Layer 2 do Rapid PVST+ chưa hội tụ trên đường nối R1–R2",
        explanation: "Sai! Vòng lặp Layer 2 không làm thay đổi TTL Layer 3 và không tạo ra chuỗi hop luân phiên hai IP Router trong `traceroute`.",
      },
      {
        id: "C",
        text: "Hành vi bình thường của Floating Static Route khi đường dự phòng đang kiểm tra đường chính",
        explanation: "Sai! Floating Static Route không tạo vòng lặp chuyển tiếp gói tin giữa hai Router.",
      },
      {
        id: "D",
        text: "Vòng lặp định tuyến Layer 3 (Routing Loop): R1 và R2 trỏ tuyến tĩnh `10.90.0.0/24` ngược vào nhau khiến gói tin nảy qua lại cho tới khi TTL về 0",
        explanation: "Chính xác! R1 đẩy gói tin sang R2 (`10.0.12.2`), R2 lại đẩy ngược về R1 (`10.0.12.1`). Mỗi lần đi qua Router, trường TTL giảm 1 cho đến khi chạm 0 và gói bị hủy (kèm ICMP Time Exceeded).",
      },
    ],
    correctId: "D",
    sourceNote: "Cisco IOS XE IP Routing Troubleshooting — Static Routing Loops & TTL Expiration",
  },
  {
    id: "v2-q-3-2-h",
    objectiveCode: "3.2",
    domainId: "domain-3",
    lessonSlug: "3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6",
    question: "Để một tuyến tĩnh dự phòng IPv4 dạng `ip route 172.16.40.0 255.255.255.0 10.0.13.2 125` được Router tự động cài vào bảng định tuyến (RIB) khi đường chính OSPF gặp sự cố, hai điều kiện nào BẮT BUỘC phải đồng thời thỏa mãn? (Chọn 2 đáp án)",
    options: [
      {
        id: "A",
        text: "Router kế tiếp `10.0.13.2` bắt buộc phải thiết lập quan hệ láng giềng OSPF FULL với R1",
        explanation: "Sai! Tuyến tĩnh hoạt động độc lập với OSPF, không cần chạy OSPF trên đường dự phòng.",
      },
      {
        id: "B",
        text: "Kỹ sư phải gõ thủ công lệnh `activate floating-route` sau khi đường chính đứt",
        explanation: "Sai! Không có lệnh này; IOS XE tự động cài tuyến dự phòng ngay khi đường chính biến mất khỏi RIB.",
      },
      {
        id: "C",
        text: "Tuyến chính OSPF (AD 110) hoặc bất kỳ tuyến nào có AD < 125 cho đúng prefix `172.16.40.0/24` phải đã bị gỡ khỏi RIB",
        explanation: "Chính xác! Tuyến dự phòng có AD 125 chỉ được cài vào RIB khi không còn tuyến nào có AD nhỏ hơn cho cùng prefix `/24` đó.",
      },
      {
        id: "D",
        text: "Địa chỉ Next-Hop `10.0.13.2` phải đi tới được (reachable) qua một cổng ra đang ở trạng thái `up/up`",
        explanation: "Chính xác! Nếu cổng nối đường dự phòng đang down hoặc không có tuyến tới `10.0.13.2`, Router không thể cài tuyến tĩnh vào RIB.",
      },
      {
        id: "E",
        text: "Mặt nạ mạng trong lệnh `ip route` phải đổi thành Wildcard Mask `0.0.0.255`",
        explanation: "Sai! Lệnh `ip route` luôn sử dụng Subnet Mask (`255.255.255.0`), không bao giờ dùng Wildcard Mask.",
      },
    ],
    correctId: "C",
    correctIds: ["C", "D"],
    sourceNote: "Cisco IOS XE IP Routing: Static Routing Configuration Guide — Floating Static Routes",
  },
  {
    id: "v2-q-3-3-a",
    objectiveCode: "3.3",
    domainId: "domain-3",
    lessonSlug: "3-3-cau-hinh-single-area-ospfv2-va-ospfv3",
    question: "Mạng lõi doanh nghiệp chạy OSPFv2 với băng thông tham chiếu mặc định (`100 Mbps`) có cả liên kết `1 Gbps` và `10 Gbps`. Nhìn đầu ra `show ip ospf interface` dưới đây, vấn đề định tuyến nào xảy ra và cách khắc phục chuẩn nhất là gì?",
    codeSnippet: `R1# show ip ospf interface brief
Interface    PID   Area    IP Address/Mask    Cost  State Nbrs F/C
Te0/0/0      1     0       10.0.12.1/30       1     P2P   1/1
Gi0/0/1      1     0       10.0.13.1/30       1     P2P   1/1`,
    options: [
      {
        id: "A",
        text: "Đổi giá trị `auto-cost reference-bandwidth 10` (tính bằng Gbps) để 10 Gbps có Cost = 1",
        explanation: "Sai bẫy đơn vị! Tham số của `auto-cost reference-bandwidth` trên Cisco IOS XE tính bằng **Mbps**, nên 10 Gbps phải nhập `10000`, không phải `10`.",
      },
      {
        id: "B",
        text: "Cổng `Te0/0/0` đang lỗi phần cứng nên Cost bị tụt về 1; cần thay module SFP+",
        explanation: "Sai! Cost = 1 là kết quả toán học của công thức mặc định `100 Mbps / Interface BW`, không phải lỗi phần cứng.",
      },
      {
        id: "C",
        text: "Chỉ cần gõ `auto-cost reference-bandwidth 10000` trên duy nhất Router R1 để tránh ảnh hưởng Router khác",
        explanation: "Sai! Cisco yêu cầu cấu hình `auto-cost reference-bandwidth` đồng nhất trên MỌI Router trong cùng miền OSPF để tránh tính toán đường đi bất đối xứng hoặc kém tối ưu.",
      },
      {
        id: "D",
        text: "Cả cổng 10 Gbps và 1 Gbps đều bị gán Cost = 1 do `100/10000` và `100/1000` đều làm tròn lên 1; cần cấu hình `auto-cost reference-bandwidth 10000` đồng nhất trên TẤT CẢ Router OSPF (hoặc tinh chỉnh `ip ospf cost`)",
        explanation: "Chính xác! Với reference bandwidth mặc định 100 Mbps, OSPF không phân biệt được 100M, 1G và 10G (tất cả đều Cost = 1). Đặt `auto-cost reference-bandwidth 10000` (tính bằng Mbps) đồng bộ toàn miền OSPF sẽ cho 10G = Cost 1, 1G = Cost 10, 100M = Cost 100.",
      },
    ],
    correctId: "D",
    sourceNote: "Cisco IOS XE IP Routing: OSPF Configuration Guide — auto-cost reference-bandwidth",
  },
  {
    id: "v2-q-3-3-b",
    objectiveCode: "3.3",
    domainId: "domain-3",
    lessonSlug: "3-3-cau-hinh-single-area-ospfv2-va-ospfv3",
    question: "Trên một phân đoạn Ethernet chung (Broadcast) có 4 Router chạy Single-Area OSPFv2, kỹ sư chạy `show ip ospf neighbor` trên R3 (một DROTHER) và thấy dòng trạng thái với R4 như sau. Nhận định nào CHÍNH XÁC?",
    codeSnippet: `R3# show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
1.1.1.1           1   FULL/DR         00:00:34    10.10.10.1      GigabitEthernet0/0
2.2.2.2           1   FULL/BDR        00:00:37    10.10.10.2      GigabitEthernet0/0
4.4.4.4           1   2WAY/DROTHER    00:00:32    10.10.10.4      GigabitEthernet0/0`,
    options: [
      {
        id: "A",
        text: "R3 không học được bất kỳ tuyến mạng nào đứng sau R4 cho đến khi R3 và R4 lên trạng thái `FULL`",
        explanation: "Sai! R4 gửi LSA về DR (qua `224.0.0.6`), sau đó DR quảng bá lại toàn bộ LSA xuống tất cả các Router trong phân đoạn (qua `224.0.0.5`), nên R3 vẫn học đầy đủ tuyến của R4.",
      },
      {
        id: "B",
        text: "R3 và R4 đang bị lệch MTU nên kẹt vĩnh viễn ở trạng thái `2WAY`",
        explanation: "Sai! Lệch MTU gây kẹt ở trạng thái `EXSTART`/`EXCHANGE`, không phải `2WAY`.",
      },
      {
        id: "C",
        text: "Đây là trạng thái HOÀN TOÀN BÌNH THƯỜNG trên mạng Broadcast: hai Router DROTHER chỉ dừng ở `2WAY` với nhau và chỉ lên `FULL` với DR (`1.1.1.1`) và BDR (`2.2.2.2`)",
        explanation: "Chính xác! Mục đích bầu DR/BDR là giảm số lượng full adjacency trên mạng đa truy cập: DROTHER chỉ trao đổi LSDB đầy đủ (`FULL`) với DR và BDR, còn giữa các DROTHER với nhau dừng ở `2WAY/DROTHER`.",
      },
      {
        id: "D",
        text: "Cần đặt `ip ospf priority 0` trên R1 và R2 để R3 và R4 lên `FULL` với nhau",
        explanation: "Sai! Nếu đặt priority 0 trên DR/BDR thì không giải quyết vấn đề gì mà thậm chí làm rối cấu trúc bầu chọn hiện tại.",
      },
    ],
    correctId: "C",
    sourceNote: "RFC 2328 Section 10 & Cisco IOS XE OSPF — DR/BDR Adjacency States",
  },
  {
    id: "v2-q-3-3-c",
    objectiveCode: "3.3",
    domainId: "domain-3",
    lessonSlug: "3-3-cau-hinh-single-area-ospfv2-va-ospfv3",
    question: "Khi kỹ sư cấu hình `passive-interface GigabitEthernet0/0` (cổng hướng xuống mạng LAN người dùng `192.168.10.0/24`) trong tiến trình `router ospf 1` trên R1, điều gì sẽ xảy ra?",
    options: [
      {
        id: "A",
        text: "Cổng GigabitEthernet0/0 bị đưa về trạng thái `administratively down`",
        explanation: "Sai! `passive-interface` không tắt cổng vật lý và không ảnh hưởng lưu lượng dữ liệu của người dùng LAN.",
      },
      {
        id: "B",
        text: "R1 ngừng gửi và bỏ qua các gói OSPF Hello trên GigabitEthernet0/0, nhưng VẪN quảng bá mạng `192.168.10.0/24` trong LSA tới các láng giềng OSPF khác",
        explanation: "Chính xác! `passive-interface` khóa việc thiết lập láng giềng OSPF trái phép trên cổng LAN và giảm tải lưu lượng Hello không cần thiết, đồng thời vẫn đưa subnet của cổng đó vào OSPF LSA như một stub network.",
      },
      {
        id: "C",
        text: "R1 vẫn gửi OSPF Hello nhưng từ chối nhận gói DBD và LSU từ GigabitEthernet0/0",
        explanation: "Sai! Trên cổng passive, OSPF không gửi Hello và cũng không xử lý Hello đến.",
      },
      {
        id: "D",
        text: "R1 lập tức rút mạng `192.168.10.0/24` khỏi toàn bộ miền OSPF khiến các Router khác mất kết nối tới LAN",
        explanation: "Sai bẫy phổ biến! Cổng passive vẫn quảng bá subnet của nó bình thường; nó chỉ không thiết lập adjacency qua cổng đó.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco IOS XE IP Routing: OSPF Configuration Guide — Passive Interfaces",
  },
  {
    id: "v2-q-3-3-d",
    objectiveCode: "3.3",
    domainId: "domain-3",
    lessonSlug: "3-3-cau-hinh-single-area-ospfv2-va-ospfv3",
    question: "Router biên R1 nối ra ISP và chạy OSPFv2 với các Router nội bộ. Kỹ sư nhập lệnh `default-information originate` (KHÔNG có từ khóa `always`) trong `router ospf 1`, nhưng các Router nội bộ không thấy tuyến `O*E2 0.0.0.0/0`. Nguyên nhân hợp lý nhất là gì?",
    options: [
      {
        id: "A",
        text: "R1 chưa có sẵn một tuyến mặc định `0.0.0.0/0` đang hoạt động trong bảng định tuyến (RIB) của chính nó",
        explanation: "Chính xác! Khi dùng `default-information originate` không có `always`, R1 chỉ quảng bá `0.0.0.0/0` vào OSPF nếu chính RIB của R1 đang có sẵn một tuyến mặc định (ví dụ static default route ra ISP). Thêm từ khóa `always` mới ép quảng bá bất kể RIB có sẵn default route hay chưa.",
      },
      {
        id: "B",
        text: "Lệnh `default-information originate` bắt buộc phải gõ ở Interface Configuration Mode thay vì Router Configuration Mode",
        explanation: "Sai! `default-information originate` luôn được cấu hình bên trong `router ospf <pid>`.",
      },
      {
        id: "C",
        text: "Các Router nội bộ cũng phải gõ `default-information originate` để nhận được tuyến mặc định từ R1",
        explanation: "Sai! Chỉ Router biên (ASBR) mới gõ lệnh này; các Router nội bộ tự động nhận LSA Type 5 và cài `O*E2 0.0.0.0/0`.",
      },
      {
        id: "D",
        text: "Single-Area OSPFv2 (Area 0) không hỗ trợ quảng bá tuyến mặc định `0.0.0.0/0`",
        explanation: "Sai! Single-Area OSPFv2 hoàn toàn hỗ trợ quảng bá tuyến mặc định `O*E2 0.0.0.0/0`.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco IOS XE IP Routing: OSPF Command Reference — default-information originate",
  },
  {
    id: "v2-q-3-3-e",
    objectiveCode: "3.3",
    domainId: "domain-3",
    lessonSlug: "3-3-cau-hinh-single-area-ospfv2-va-ospfv3",
    isNewV2: true,
    question: "Quan sát đầu ra `show ipv6 route ospf` và `show ipv6 ospf neighbor` của Router R1 chạy Single-Area OSPFv3 dưới đây. Giải thích nào ĐÚNG về địa chỉ Next-Hop `FE80::2` và thao tác đổi `router-id` của OSPFv3?",
    codeSnippet: `R1# show ipv6 ospf neighbor
Neighbor ID     Pri   State           Dead Time   Interface ID    Interface
2.2.2.2           0   FULL/  -        00:00:35    4               GigabitEthernet0/1

R1# show ipv6 route ospf
O   2001:DB8:20::/64 [110/2]
     via FE80::2, GigabitEthernet0/1`,
    options: [
      {
        id: "A",
        text: "Giá trị `Pri 0` nghĩa là R2 bị lỗi mất quyền tham gia OSPF nên tuyến `2001:DB8:20::/64` sẽ bị xóa sau 35 giây",
        explanation: "Sai! Trên liên kết `POINT_TO_POINT`, cột Pri hiển thị `0` và vai trò là `-` vì mạng P2P không thực hiện bầu chọn DR/BDR; adjacency `FULL` vẫn hoàn toàn ổn định.",
      },
      {
        id: "B",
        text: "OSPFv3 sử dụng địa chỉ Link-Local (`FE80::2`) làm Next-Hop theo thiết kế chuẩn; ngoài ra trạng thái `FULL/ -` cho thấy liên kết là Point-to-Point (không bầu DR/BDR) và nếu đổi `router-id` thủ công thì cần chạy `clear ipv6 ospf process` để áp dụng ngay",
        explanation: "Chính xác! Cả 3 chi tiết đều chuẩn IOS XE & RFC 5340: Next-Hop Link-Local, ký hiệu `-` ở cột vai trò nghĩa là P2P không có DR/BDR, và đổi `router-id` khi tiến trình đã chạy đòi hỏi `clear ipv6 ospf process` (hoặc reload).",
      },
      {
        id: "C",
        text: "Neighbor ID `2.2.2.2` chứng tỏ R1 đang chạy nhầm OSPFv2 thay vì OSPFv3",
        explanation: "Sai! OSPFv3 vẫn bắt buộc dùng Router ID 32-bit định dạng chấm thập phân như IPv4 (`2.2.2.2`).",
      },
      {
        id: "D",
        text: "R2 đang lỗi cấu hình vì thiếu địa chỉ Global Unicast trên GigabitEthernet0/1 nên tuyến mới hiện `FE80::2`",
        explanation: "Sai! Theo chuẩn RFC 5340, OSPFv3 LUÔN sử dụng địa chỉ IPv6 Link-Local (`FE80::`) làm địa chỉ nguồn gói OSPF và làm Next-Hop trên liên kết trực tiếp, kể cả khi cổng có đủ GUA.",
      },
    ],
    correctId: "B",
    sourceNote: "RFC 5340 (OSPF for IPv6) & Cisco IOS XE OSPFv3 Configuration Guide",
  },
  {
    id: "v2-q-3-3-f",
    objectiveCode: "3.3",
    domainId: "domain-3",
    lessonSlug: "3-3-cau-hinh-single-area-ospfv2-va-ospfv3",
    isNewV2: true,
    question: "R1 và R2 nối trực tiếp trên GigabitEthernet0/1 chạy Single-Area OSPFv3 nhưng `show ipv6 ospf neighbor` hoàn toàn trống. Dựa vào kết quả kiểm tra hai đầu dưới đây, nguyên nhân và lệnh sửa đúng là gì?",
    codeSnippet: `R1# show ipv6 ospf interface gigabitEthernet 0/1 | include Area|Timer
  Process ID 1, Area 0, Instance ID 0, Router ID 1.1.1.1, Network Type POINT_TO_POINT
  Timer intervals configured, Hello 5, Dead 20, Wait 20, Retransmit 5

R2# show ipv6 ospf interface gigabitEthernet 0/1 | include Area|Timer
  Process ID 10, Area 0, Instance ID 0, Router ID 2.2.2.2, Network Type POINT_TO_POINT
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5`,
    options: [
      {
        id: "A",
        text: "Lệch bộ đếm Hello/Dead timer (R1 là `5/20s`, R2 là `10/40s`); cần chỉnh đồng bộ cả hai đầu (ví dụ cấu hình `ipv6 ospf hello-interval 5` và `ipv6 ospf dead-interval 20` trên R2 Gi0/1, hoặc gỡ timer tùy chỉnh trên R1)",
        explanation: "Chính xác! Cả Hello Interval lẫn Dead Interval bắt buộc khớp 100% giữa hai đầu liên kết thì OSPFv3 mới hình thành Neighbor Adjacency.",
      },
      {
        id: "B",
        text: "Khác Process ID (1 trên R1 và 10 trên R2); cần đổi R2 thành `ipv6 ospf 1 area 0`",
        explanation: "Sai! Giống OSPFv2, Process ID của OSPFv3 chỉ có ý nghĩa cục bộ và không cần khớp nhau giữa hai Router.",
      },
      {
        id: "C",
        text: "Instance ID bằng 0 là không hợp lệ trong OSPFv3; phải đổi thành Instance ID 1",
        explanation: "Sai! Instance ID mặc định cho IPv6 unicast trong OSPFv3 chính là `0` và cả hai đầu đã khớp nhau.",
      },
      {
        id: "D",
        text: "Mạng `POINT_TO_POINT` không hỗ trợ OSPFv3; phải chuyển về `BROADCAST`",
        explanation: "Sai! OSPFv3 hỗ trợ đầy đủ `ipv6 ospf network point-to-point` trên liên kết 2 Router.",
      },
    ],
    correctId: "A",
    sourceNote: "RFC 5340 (OSPFv3) & Cisco IOS XE OSPFv3 Troubleshooting Guide",
  },
  {
    id: "v2-q-3-3-g",
    objectiveCode: "3.3",
    domainId: "domain-3",
    lessonSlug: "3-3-cau-hinh-single-area-ospfv2-va-ospfv3",
    isNewV2: true,
    question: "So sánh giữa Single-Area OSPFv3 (cho IPv6) và OSPFv2 (cho IPv4) trên Cisco IOS XE, hai phát biểu nào sau đây là ĐÚNG? (Chọn 2 đáp án)",
    options: [
      {
        id: "A",
        text: "OSPFv3 có Administrative Distance mặc định bằng 115 để phân biệt với OSPFv2 (110)",
        explanation: "Sai! Cả OSPFv2 và OSPFv3 đều có Administrative Distance mặc định bằng `110` trên Cisco IOS XE.",
      },
      {
        id: "B",
        text: "OSPFv3 kích hoạt trực tiếp trên từng cổng bằng lệnh `ipv6 ospf <pid> area <area-id>` (hoặc `ospfv3 <pid> ipv6 area <area-id>`) và KHÔNG sử dụng lệnh `network <prefix> <wildcard>` trong Router Mode",
        explanation: "Chính xác! OSPFv3 vận hành theo mô hình per-link nên được bật trực tiếp ở Interface Mode, không có câu lệnh `network` như OSPFv2 truyền thống.",
      },
      {
        id: "C",
        text: "OSPFv3 sử dụng địa chỉ Multicast IPv6 `FF02::5` (AllSPFRouters) và `FF02::6` (AllDRouters) cùng giao thức IPv6 Next Header 89",
        explanation: "Chính xác! Đây là hai địa chỉ Multicast Link-Local tương đương với `224.0.0.5` và `224.0.0.6` của OSPFv2, cùng dùng protocol 89.",
      },
      {
        id: "D",
        text: "Trên một Router dual-stack, OSPFv2 tự động quảng bá luôn cả các prefix IPv6 mà không cần bật OSPFv3",
        explanation: "Sai! OSPFv2 chỉ định tuyến IPv4; định tuyến IPv6 bắt buộc chạy OSPFv3.",
      },
      {
        id: "E",
        text: "OSPFv3 sử dụng Router ID dài 128-bit lấy từ địa chỉ IPv6 Global Unicast cao nhất",
        explanation: "Sai! OSPFv3 vẫn giữ nguyên Router ID 32-bit định dạng IPv4 (ví dụ `1.1.1.1`).",
      },
    ],
    correctId: "B",
    correctIds: ["B", "C"],
    sourceNote: "RFC 5340 (OSPFv3) & Cisco IOS XE IP Routing: OSPFv3 Configuration Guide",
  },
  {
    id: "v2-q-3-3-h",
    objectiveCode: "3.3",
    domainId: "domain-3",
    lessonSlug: "3-3-cau-hinh-single-area-ospfv2-va-ospfv3",
    question: "Hai Router R1 và R2 nối với nhau qua một Switch trên cùng mạng Ethernet Broadcast `10.0.12.0/29`. Ba tình huống cấu hình nào sau đây sẽ NGĂN CẢN R1 và R2 đạt tới trạng thái láng giềng `FULL` trong OSPFv2? (Chọn 3 đáp án)",
    options: [
      {
        id: "A",
        text: "R1 bật `passive-interface` trên cổng nối sang R2",
        explanation: "Chính xác! Cổng passive ngừng gửi/nhận OSPF Hello nên không bao giờ thiết lập adjacency với R2.",
      },
      {
        id: "B",
        text: "R1 đặt `ip ospf cost 10` còn R2 đặt `ip ospf cost 20` trên cổng nối giữa hai Router",
        explanation: "Sai! Khác OSPF Cost không ngăn cản hai Router đạt trạng thái `FULL` (chỉ tạo chi phí bất đối xứng theo từng chiều).",
      },
      {
        id: "C",
        text: "R1 dùng `router ospf 1` còn R2 dùng `router ospf 2`",
        explanation: "Sai! OSPF Process ID chỉ mang ý nghĩa cục bộ trên từng thiết bị và không ảnh hưởng tới adjacency.",
      },
      {
        id: "D",
        text: "R1 cấu hình `ip ospf 1 area 0` còn R2 cấu hình `ip ospf 1 area 1` trên liên kết chung (Area ID mismatch)",
        explanation: "Chính xác! Hai đầu dây bắt buộc nằm cùng một Area ID mới tạo được Neighbor Adjacency.",
      },
      {
        id: "E",
        text: "Cả R1 lẫn R2 đều đặt `ip ospf priority 0` trên cổng Ethernet Broadcast chung",
        explanation: "Chính xác! `priority 0` loại Router khỏi cuộc bầu DR/BDR. Nếu mọi Router trên phân đoạn Broadcast đều có priority 0 thì không ai làm DR/BDR được và cả hai bị kẹt mãi ở trạng thái `2WAY/DROTHER`, không lên `FULL`.",
      },
    ],
    correctId: "A",
    correctIds: ["A", "D", "E"],
    sourceNote: "RFC 2328 & Cisco IOS XE — Troubleshooting OSPF Neighbor Adjacencies",
  },
  {
    id: "v2-q-3-4-a",
    objectiveCode: "3.4",
    domainId: "domain-3",
    lessonSlug: "3-4-fhrp-hsrp-va-vrrp",
    question: "Quan sát đầu ra `show standby` của Router R1 (đang là Active) dưới đây. Biết Router R2 (Standby) có HSRP Priority cố định là `100` và ĐÃ BẬT `standby 10 preempt`. Điều gì sẽ xảy ra ngay khi đường uplink `GigabitEthernet0/0/0` của R1 bị đứt?",
    codeSnippet: `R1# show standby
GigabitEthernet0/0/1 - Group 10 (version 2)
  State is Active
  Virtual IP address is 10.10.10.1
  Active virtual MAC address is 0000.0c9f.f00a
  Preemption enabled
  Active router is local
  Standby router is 10.10.10.3, priority 100 (expires in 8.432 sec)
  Priority 110 (configured 110)
    Track object 1 state Up decrement 20`,
    options: [
      {
        id: "A",
        text: "Cổng LAN `GigabitEthernet0/0/1` của R1 tự động bị đưa về `err-disabled`",
        explanation: "Sai! HSRP Object Tracking chỉ giảm giá trị Priority chứ không tắt cổng LAN.",
      },
      {
        id: "B",
        text: "R1 vẫn giữ vai trò Active vì Priority cấu hình ban đầu `110` lớn hơn `100` của R2",
        explanation: "Sai! Khi Track object 1 chuyển sang Down, HSRP dùng Priority hiệu dụng sau khi trừ (`90`) để so sánh bầu chọn.",
      },
      {
        id: "C",
        text: "R2 chỉ trở thành Active khi toàn bộ R1 tắt nguồn, không phụ thuộc giá trị Priority",
        explanation: "Sai! Nhờ có `preempt` trên R2 kết hợp `decrement 20` trên R1, failover diễn ra ngay khi uplink của R1 hỏng dù cổng LAN của R1 vẫn còn UP.",
      },
      {
        id: "D",
        text: "Priority hiệu dụng của R1 tụt xuống `90` (`110 - 20`), thấp hơn R2 (`100`), nên R2 lập tức chiếm quyền (preempt) làm Active Gateway và R1 lùi về Standby",
        explanation: "Chính xác! Cơ chế Object Tracking giảm Priority của R1 từ 110 xuống 90. Vì 90 < 100 và R2 có bật `preempt`, R2 lập tức trở thành Active để chuyển tiếp lưu lượng ra đường uplink còn sống.",
      },
    ],
    correctId: "D",
    sourceNote: "Cisco IOS XE First Hop Redundancy Protocols Configuration Guide — HSRP Object Tracking",
  },
  {
    id: "v2-q-3-4-b",
    objectiveCode: "3.4",
    domainId: "domain-3",
    lessonSlug: "3-4-fhrp-hsrp-va-vrrp",
    question: "Dựa vào kết quả `show vrrp brief` trên Router R1 dưới đây, cặp địa chỉ **Virtual MAC** và **địa chỉ Multicast quảng bá** mà VRRP Group 10 đang sử dụng là gì?",
    codeSnippet: `R1# show vrrp brief
Interface          Grp Pri Time  Own Pre State   Master addr     Group addr
Gi0/0              10  110 3570   -   Y  Master  192.168.10.2    192.168.10.1`,
    options: [
      {
        id: "A",
        text: "Virtual MAC `0000.0c9f.f00a` · Multicast `224.0.0.102`",
        explanation: "Sai! `0000.0c9f.fXXX` và `224.0.0.102` là của HSRPv2, không phải VRRP.",
      },
      {
        id: "B",
        text: "Virtual MAC `0000.5e00.0110` · Multicast `224.0.0.18`",
        explanation: "Sai bẫy đổi hệ cơ số! Số nhóm `10` trong thập phân phải đổi sang Hex là `0a`, không ghép thẳng chữ số `10` (vì `0x10` = Group 16).",
      },
      {
        id: "C",
        text: "Virtual MAC `0000.5e00.010a` · Multicast `224.0.0.18`",
        explanation: "Chính xác! VRRP chuẩn IETF (RFC 5798) dùng tiền tố Virtual MAC `0000.5e00.01XX` (Group 10 đổi sang thập lục phân là `0a` → `0000.5e00.010a`) và gửi quảng bá tới Multicast `224.0.0.18`.",
      },
      {
        id: "D",
        text: "Virtual MAC `0000.0c07.ac0a` · Multicast `224.0.0.2`",
        explanation: "Sai! `0000.0c07.acXX` và `224.0.0.2` là của HSRPv1, không phải VRRP.",
      },
    ],
    correctId: "C",
    sourceNote: "RFC 5798 (VRRPv3) & Cisco IOS XE FHRP Configuration Guide — VRRP Verification",
  },
  {
    id: "v2-q-3-4-c",
    objectiveCode: "3.4",
    domainId: "domain-3",
    lessonSlug: "3-4-fhrp-hsrp-va-vrrp",
    question: "Trong giao thức VRRP, cột `Own` (IP Address Owner) hiển thị dấu `Y` khi địa chỉ IP thật cấu hình trên interface của Router trùng khớp với Virtual IP của nhóm VRRP. Giá trị Priority hiệu dụng của Router IP Address Owner này luôn bằng bao nhiêu?",
    options: [
      {
        id: "A",
        text: "254 (mức cấu hình tối đa cho Backup Router)",
        explanation: "Sai! 254 là mức tối đa kỹ sư có thể cấu hình tay cho non-owner; IP Address Owner luôn cao hơn 1 bậc.",
      },
      {
        id: "B",
        text: "100 (bằng mức mặc định)",
        explanation: "Sai! 100 là mức ưu tiên mặc định của Router không sở hữu Virtual IP.",
      },
      {
        id: "C",
        text: "255 (tự động gán mức cao nhất, đảm bảo Router này luôn làm Master khi hoạt động)",
        explanation: "Chính xác! Theo RFC 5798, Router sở hữu trực tiếp Virtual IP (IP Address Owner) tự động nhận Priority `255` — không một Backup Router nào (tối đa 254) có thể tranh ngôi Master khi nó đang UP.",
      },
      {
        id: "D",
        text: "0 (báo hiệu Router ngừng tham gia VRRP)",
        explanation: "Sai! Priority 0 là giá trị đặc biệt mà Master gửi ra khi sắp tắt để yêu cầu Backup tiếp quản ngay lập tức.",
      },
    ],
    correctId: "C",
    sourceNote: "RFC 5798 Section 5.2.4 — VRRP Priority & IP Address Owner",
  },
  {
    id: "v2-q-3-4-d",
    objectiveCode: "3.4",
    domainId: "domain-3",
    lessonSlug: "3-4-fhrp-hsrp-va-vrrp",
    question: "R1 và R2 cùng kết nối VLAN 20 và được cấu hình HSRP Group 20 với Virtual IP `192.168.20.1`, nhưng cả hai Router đều báo `State: Active` và `Standby: unknown` như bên dưới. Nguyên nhân gốc nhiều khả năng nhất là gì?",
    codeSnippet: `R1# show standby brief
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0       20   110 P Active  local           unknown         192.168.20.1

R2# show standby brief
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0       20   100 P Active  local           unknown         192.168.20.1

! Kiểm tra cấu hình:
! R1 Gi0/0: standby version 2 | standby 20 ip 192.168.20.1
! R2 Gi0/0: (mặc định version 1) | standby 20 ip 192.168.20.1`,
    options: [
      {
        id: "A",
        text: "Lệch phiên bản HSRP: R1 chạy HSRPv2 (gửi Hello tới `224.0.0.102`) còn R2 chạy mặc định HSRPv1 (gửi Hello tới `224.0.0.2`), nên hai Router không thấy nhau và cùng tự xưng Active (split-brain)",
        explanation: "Chính xác! HSRPv1 và HSRPv2 dùng định dạng gói tin, Virtual MAC và địa chỉ Multicast khác nhau nên hoàn toàn không tương thích. Cần cấu hình `standby version 2` đồng bộ trên R2.",
      },
      {
        id: "B",
        text: "Group 20 vượt quá giới hạn số nhóm của HSRPv1",
        explanation: "Sai! HSRPv1 hỗ trợ các nhóm từ 0 đến 255 nên Group 20 hoàn toàn hợp lệ với v1.",
      },
      {
        id: "C",
        text: "R1 và R2 bắt buộc phải có cùng giá trị Priority 100 thì mới bầu được Standby",
        explanation: "Sai! Priority khác nhau giúp xác định rõ Active (110) và Standby (100), không gây split-brain.",
      },
      {
        id: "D",
        text: "Bật `preempt` trên cả hai Router khiến cả hai cùng trở thành Active",
        explanation: "Sai! Bật `preempt` trên cả hai Router là cấu hình tiêu chuẩn hoàn toàn hợp lệ; chỉ Router có Priority cao hơn (R1 = 110) làm Active.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco IOS XE First Hop Redundancy Protocols Guide — HSRPv1 vs HSRPv2 Compatibility",
  },
  {
    id: "v2-q-3-4-e",
    objectiveCode: "3.4",
    domainId: "domain-3",
    lessonSlug: "3-4-fhrp-hsrp-va-vrrp",
    question: "Hai Router R1 (`Gi0/0 = 10.20.30.2/24`) và R2 (`Gi0/0 = 10.20.30.3/24`) cùng bật HSRP Group 30 với Priority mặc định (`100`) và khởi động đồng thời. Router nào sẽ thắng bầu chọn làm HSRP Active và trạng thái nào nằm ngay trước khi một Router chuyển lên `Standby`/`Active`?",
    options: [
      {
        id: "A",
        text: "Router có địa chỉ MAC vật lý thấp hơn sẽ thắng theo quy tắc giống STP Root Bridge",
        explanation: "Sai! Khác với STP (chọn MAC nhỏ nhất), HSRP dùng địa chỉ IPv4 interface CAO NHẤT để phân thắng bại khi Priority bằng nhau.",
      },
      {
        id: "B",
        text: "R2 thắng vì có địa chỉ IP interface cao hơn (`10.20.30.3 > 10.20.30.2`), và trạng thái bầu chọn ngay trước `Standby`/`Active` là `Speak`",
        explanation: "Chính xác! Khi bằng Priority (mặc định 100), HSRP bầu Router có địa chỉ IPv4 trên interface cao hơn (`R2`). Chuỗi trạng thái HSRP chuẩn là: `Initial` → `Learn` → `Listen` → `Speak` → `Standby` → `Active`.",
      },
      {
        id: "C",
        text: "R1 thắng vì có địa chỉ IP nhỏ hơn (`10.20.30.2`), đi qua trạng thái `Listen` rồi thẳng lên `Active`",
        explanation: "Sai cả hai ý: HSRP tie-breaker chọn IP CAO HƠN, và Router phải đi qua trạng thái `Speak` (gửi Hello tham gia bầu chọn) trước khi thành Standby/Active.",
      },
      {
        id: "D",
        text: "Không Router nào thắng vì HSRP bắt buộc kỹ sư gán tay Priority khác nhau",
        explanation: "Sai! HSRP tự giải quyết hòa Priority bằng địa chỉ IP interface mà không bắt buộc chỉnh Priority tay.",
      },
    ],
    correctId: "B",
    sourceNote: "RFC 2281 & Cisco IOS XE FHRP Configuration Guide — HSRP States & Active Election",
  },
  {
    id: "v2-q-3-4-f",
    objectiveCode: "3.4",
    domainId: "domain-3",
    lessonSlug: "3-4-fhrp-hsrp-va-vrrp",
    question: "Hai phát biểu nào sau đây phân biệt CHÍNH XÁC giữa HSRPv2 và HSRPv1 trên Cisco IOS XE? (Chọn 2 đáp án)",
    options: [
      {
        id: "A",
        text: "HSRPv2 dùng địa chỉ Multicast IPv4 `224.0.0.102` (IPv6 `FF02::66`) và dải Virtual MAC `0000.0c9f.f000`–`0000.0c9f.ffff`, trong khi HSRPv1 dùng `224.0.0.2` và `0000.0c07.ac00`–`acff`",
        explanation: "Chính xác! Ngoài việc tránh đụng độ Multicast `224.0.0.2` (All-Routers), HSRPv2 còn hỗ trợ IPv6 và mở rộng 3 ký tự Hex cuối cho số nhóm 0–4095.",
      },
      {
        id: "B",
        text: "Khi ghép chung một Router HSRPv1 với một Router HSRPv2, Router v2 tự động hạ cấp xuống v1 để đồng bộ",
        explanation: "Sai! HSRPv1 và HSRPv2 không tự thương lượng hạ phiên bản; chúng không đọc được Hello của nhau.",
      },
      {
        id: "C",
        text: "HSRPv2 bật sẵn Preemption mặc định còn HSRPv1 tắt sẵn Preemption mặc định",
        explanation: "Sai! Cả HSRPv1 và HSRPv2 đều TẮT Preemption mặc định; phải gõ `standby <grp> preempt` nếu muốn chiếm quyền.",
      },
      {
        id: "D",
        text: "HSRPv2 là giao thức chuẩn mở IETF nên có thể chạy cùng nhóm trực tiếp với VRRP của hãng khác",
        explanation: "Sai! Cả HSRPv1 lẫn HSRPv2 đều là giao thức độc quyền của Cisco, không chạy chung nhóm với VRRP.",
      },
      {
        id: "E",
        text: "HSRPv2 mở rộng dải số nhóm (Group Number) từ `0–255` lên `0–4095`, cho phép ánh xạ trực tiếp theo 12-bit VLAN ID",
        explanation: "Chính xác! HSRPv1 chỉ hỗ trợ 256 nhóm (0–255), còn HSRPv2 hỗ trợ tới 4096 nhóm (0–4095) khớp trọn dải VLAN 802.1Q.",
      },
    ],
    correctId: "A",
    correctIds: ["A", "E"],
    sourceNote: "Cisco IOS XE First Hop Redundancy Protocols Guide — HSRP Version 2 Enhancements",
  },
  {
    id: "v2-q-3-4-g",
    objectiveCode: "3.4",
    domainId: "domain-3",
    lessonSlug: "3-4-fhrp-hsrp-va-vrrp",
    question: "Dựa trên đầu ra `show vrrp` của một Router biên Cisco IOS XE dưới đây, hai phát biểu nào về cơ chế vận hành của VRRP là ĐÚNG? (Chọn 2 đáp án)",
    codeSnippet: `R1# show vrrp
GigabitEthernet0/0 - Group 5
  State is Master
  Virtual IP address is 10.5.0.1
  Virtual MAC address is 0000.5e00.0105
  Advertisement interval is 1.000 sec
  Preemption enabled
  Priority is 120
  Master Router is 10.5.0.2 (local), priority is 120
  Master Advertisement interval is 1.000 sec
  Master Down interval is 3.531 sec`,
    options: [
      {
        id: "A",
        text: "Trong trạng thái hoạt động ổn định, chỉ duy nhất Router **Master** phát gói Advertisement định kỳ (mặc định mỗi 1 giây); các Router Backup chỉ lắng nghe và tiếp quản khi hết `Master Down interval`",
        explanation: "Chính xác! Backup Router không gửi Advertisement định kỳ để tiết kiệm băng thông; nó chỉ phát quảng bá khi Master Down Interval (~3 × Adv + Skew time) hết hạn hoặc khi nó có Priority cao hơn và bật Preemption.",
      },
      {
        id: "B",
        text: "Dòng `Preemption enabled` xuất hiện vì kỹ sư bắt buộc phải gõ tay `vrrp 5 preempt` do VRRP mặc định tắt Preemption",
        explanation: "Sai! VRRP BẬT SẴN Preemption theo mặc định (ngược với HSRP).",
      },
      {
        id: "C",
        text: "Địa chỉ Virtual MAC `0000.5e00.0105` chỉ là giá trị nội bộ của Cisco và không tuân theo tiêu chuẩn IETF",
        explanation: "Sai! `0000.5e00.01XX` thuộc khối OUI IANA chuẩn hóa bởi IETF trong RFC 5798 để các hãng thiết bị khác nhau liên thông VRRP.",
      },
      {
        id: "D",
        text: "VRRP chạy trực tiếp trên lớp IP sử dụng số giao thức **IP Protocol 112** và gửi thông điệp Advertisement tới địa chỉ Multicast `224.0.0.18`",
        explanation: "Chính xác! Khác với HSRP dùng UDP 1985, VRRP đóng gói trực tiếp trong IP header với Protocol 112 gửi tới `224.0.0.18` (IPv4) hoặc `FF02::12` (IPv6).",
      },
      {
        id: "E",
        text: "Một nhóm VRRP duy nhất (Group 5) tự động chia tải lưu lượng chiều đi 50/50 giữa Master và tất cả Backup Router",
        explanation: "Sai! Trong một nhóm VRRP chỉ có duy nhất 1 Master xử lý lưu lượng tại một thời điểm; muốn chia tải cần tạo nhiều nhóm VRRP với Master luân phiên trên các Gateway khác nhau.",
      },
    ],
    correctId: "A",
    correctIds: ["A", "D"],
    sourceNote: "RFC 5798 (VRRP) & Cisco IOS XE FHRP Configuration Guide — show vrrp",
  },
];

export const V2_BANK_D4_QUIZZES: QuizQuestion[] = [
  {
    id: "v2-q-4-1-a",
    objectiveCode: "4.1",
    domainId: "domain-4",
    lessonSlug: "4-1-local-user-va-aaa-tacacs-radius",
    question: "Kỹ sư đã đặt `hostname`, `ip domain name corp.local`, tạo khóa RSA 2048-bit và bật `ip ssh version 2` trên Switch IOS XE, nhưng khi thử SSH từ máy quản trị thì nhận lỗi `Connection refused by remote host`. Dựa vào cấu hình VTY bên dưới, nguyên nhân và lệnh sửa chính xác là gì?",
    codeSnippet: `SW1# show running-config | section line vty
line vty 0 4
 login local
 transport input telnet
line vty 5 15
 login local
 transport input none`,
    options: [
      {
        id: "A",
        text: "Lệnh `login local` không hoạt động với SSH mà bắt buộc đổi thành `login` kết hợp `password`",
        explanation: "Sai! SSH trên Cisco IOS XE bắt buộc xác thực theo tài khoản (`login local` hoặc AAA), không thể dùng riêng `login` chỉ có mật khẩu line.",
      },
      {
        id: "B",
        text: "Cổng VTY đang chỉ cho phép `telnet` (0–4) và `none` (5–15); cần vào `line vty 0 15` và cấu hình `transport input ssh`",
        explanation: "Chính xác! Nếu `transport input` không bao gồm `ssh` (hiện đang là `telnet` và `none`), Switch từ chối mọi kết nối TCP 22 vào VTY. Chuyển sang `transport input ssh` vừa mở SSH vừa khóa Telnet chữ rõ.",
      },
      {
        id: "C",
        text: "Khóa RSA 2048-bit quá lớn đối với `ip ssh version 2`; phải hạ xuống 512-bit",
        explanation: "Sai! `ip ssh version 2` yêu cầu khóa RSA tối thiểu 768-bit và khuyến nghị bảo mật chuẩn hiện đại là 2048-bit trở lên.",
      },
      {
        id: "D",
        text: "Cần gỡ bỏ `ip domain name corp.local` vì tên miền cản trở SSH xác thực nội bộ",
        explanation: "Sai! `hostname` khác mặc định và `ip domain name` là điều kiện tiên quyết để sinh cặp khóa RSA phục vụ SSH.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco IOS XE Security Configuration Guide — Configuring Secure Shell (SSHv2)",
  },
  {
    id: "v2-q-4-1-b",
    objectiveCode: "4.1",
    domainId: "domain-4",
    lessonSlug: "4-1-local-user-va-aaa-tacacs-radius",
    question: "Khi tạo tài khoản quản trị cục bộ trên Cisco IOS XE, vì sao lệnh `username netadmin privilege 15 algorithm-type scrypt secret <pass>` (hoặc `secret`) vượt trội hoàn toàn so với `username netadmin password <pass>` kết hợp `service password-encryption`?",
    options: [
      {
        id: "A",
        text: "Vì `service password-encryption` chỉ dùng thuật toán đảo ngược yếu (Type 7) dễ giải mã trong tích tắc, còn `secret` dùng hàm băm mật mã một chiều mạnh (như Type 9 scrypt hoặc Type 8 PBKDF2-SHA256)",
        explanation: "Chính xác! Type 7 của `service password-encryption` chỉ là mã hóa Vigenère che mắt nhìn lướt và giải ngược tức thì; `secret` (Type 8/Type 9) là hàm băm một chiều có salt chống dò mật khẩu ngoại tuyến.",
      },
      {
        id: "B",
        text: "Vì lệnh `username ... password` không cho phép tài khoản đăng nhập qua giao thức SSH",
        explanation: "Sai! Tài khoản dùng `password` vẫn đăng nhập SSH được nhưng mật khẩu lưu trong `running-config` kém an toàn hơn rất nhiều so với `secret`.",
      },
      {
        id: "C",
        text: "Vì `service password-encryption` chỉ áp dụng cho Console chứ không áp dụng cho `username ... password`",
        explanation: "Sai! `service password-encryption` có chuyển đổi `username ... password` sang Type 7, nhưng bản thân thuật toán Type 7 rất yếu và dễ bị đảo ngược.",
      },
      {
        id: "D",
        text: "Vì `secret` tự động đồng bộ tài khoản sang máy chủ TACACS+ mà không cần cấu hình AAA",
        explanation: "Sai! Tài khoản `username ... secret` chỉ lưu cục bộ trong cấu hình thiết bị, không tự đồng bộ lên TACACS+.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco IOS XE Security Configuration Guide — Password Type 8 (PBKDF2) & Type 9 (scrypt)",
  },
  {
    id: "v2-q-4-1-c",
    objectiveCode: "4.1",
    domainId: "domain-4",
    lessonSlug: "4-1-local-user-va-aaa-tacacs-radius",
    question: "Ban An toàn Thông tin yêu cầu mọi kỹ sư thực tập khi SSH vào Router lõi chỉ được chạy các lệnh `show`, bị chặn lệnh `reload` hoặc `configure terminal`, đồng thời hệ thống phải lưu nhật ký chi tiết TỪNG câu lệnh CLI mà mỗi kỹ sư đã gõ. Giao thức và thành phần AAA nào đáp ứng chính xác yêu cầu này?",
    options: [
      {
        id: "A",
        text: "TACACS+ kết hợp **Command Authorization** (kiểm soát từng lệnh CLI) và **Command Accounting** (ghi nhật ký mọi lệnh đã thực thi)",
        explanation: "Chính xác! Nhờ tách riêng 3 thành phần Authentication, Authorization và Accounting, TACACS+ kiểm tra quyền thực thi từng lệnh CLI theo thời gian thực với máy chủ AAA (Cisco ISE) và ghi đầy đủ dấu vết kiểm toán.",
      },
      {
        id: "B",
        text: "SNMPv3 `authPriv` cấu hình Read-Write",
        explanation: "Sai! SNMP dùng cho giám sát/telemetry NMS, không phải cơ chế AAA kiểm soát từng lệnh CLI trên phiên SSH.",
      },
      {
        id: "C",
        text: "RADIUS với Authentication và Accounting phiên đăng nhập",
        explanation: "Sai! RADIUS gộp Authentication + Authorization ở mức phiên truy cập mạng và KHÔNG hỗ trợ phân quyền/ghi nhật ký chi tiết tới từng câu lệnh CLI như TACACS+.",
      },
      {
        id: "D",
        text: "Local Username kèm `aaa authentication login default local` không cần máy chủ AAA",
        explanation: "Sai! Xác thực cục bộ đơn thuần không gửi nhật ký kiểm toán lệnh tập trung và khó quản trị phân quyền chi tiết đồng bộ trên hàng trăm thiết bị.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco IOS XE Security Configuration Guide — TACACS+ Command Authorization & Accounting",
  },
  {
    id: "v2-q-4-1-d",
    objectiveCode: "4.1",
    domainId: "domain-4",
    lessonSlug: "4-1-local-user-va-aaa-tacacs-radius",
    question: "Quan sát đoạn cấu hình AAA trên Router R1 dưới đây. Hai phát biểu nào phân biệt CHÍNH XÁC hoạt động của TACACS+ và RADIUS trong Cisco AAA? (Chọn 2 đáp án)",
    codeSnippet: `aaa new-model
!
tacacs server ISE_PRI
 address ipv4 192.0.2.10
 key 0 LabTacacsKey!
!
aaa group server tacacs+ MGMT_TACACS
 server name ISE_PRI
aaa authentication login default group MGMT_TACACS local`,
    options: [
      {
        id: "A",
        text: "Nếu máy chủ `ISE_PRI` vẫn hoạt động và trả lời sai mật khẩu (REJECT), dòng `group MGMT_TACACS local` sẽ tự động kiểm tra tiếp tài khoản cục bộ",
        explanation: "Sai! Phương thức dự phòng `local` chỉ kích hoạt khi máy chủ TACACS+ không thể liên lạc được (timeout/error), không chạy khi bị máy chủ từ chối mật khẩu.",
      },
      {
        id: "B",
        text: "RADIUS mã hóa toàn bộ thân gói tin bao gồm cả username và mọi thuộc tính IP trả về",
        explanation: "Sai! RADIUS chỉ mã hóa trường mật khẩu (Password) trong gói Access-Request; các trường còn lại trong gói RADIUS truyền ở dạng chữ rõ.",
      },
      {
        id: "C",
        text: "RADIUS chạy trên **UDP port 1812/1813** (cũ 1645/1646), gộp Authentication và Authorization trong gói Access-Accept, thích hợp cho truy cập mạng đầu cuối (802.1X / Wi-Fi)",
        explanation: "Chính xác! RADIUS là chuẩn mở IETF tối ưu cho xác thực truy cập mạng (Network Access) qua UDP và trả về thuộc tính phân quyền ngay trong gói Access-Accept.",
      },
      {
        id: "D",
        text: "TACACS+ chạy trên **TCP port 49** và mã hóa toàn bộ phần thân gói tin (chỉ để lộ phần header chuẩn TACACS+)",
        explanation: "Chính xác! TACACS+ dùng TCP tin cậy và mã hóa toàn bộ payload (username, mật khẩu, câu lệnh, phản hồi), bảo mật hơn mức chỉ mã hóa trường mật khẩu của RADIUS.",
      },
      {
        id: "E",
        text: "Lệnh `aaa new-model` là tùy chọn không bắt buộc nếu kỹ sư đã khai báo `tacacs server ISE_PRI`",
        explanation: "Sai! Phải kích hoạt `aaa new-model` toàn cục trước thì toàn bộ các lệnh `aaa authentication/authorization/accounting` mới hoạt động.",
      },
    ],
    correctId: "C",
    correctIds: ["C", "D"],
    sourceNote: "RFC 2865 (RADIUS), RFC 8907 (TACACS+) & Cisco IOS XE AAA Configuration Guide",
  },
  {
    id: "v2-q-4-2-a",
    objectiveCode: "4.2",
    domainId: "domain-4",
    lessonSlug: "4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp",
    isNewV2: true,
    question: "Kỹ sư cần sao lưu cấu hình đang chạy của Router R1 lên máy chủ lưu trữ nội bộ `198.51.100.50` qua kênh mã hóa bảo mật bằng câu lệnh dưới đây. Lý do chính sách an ninh bắt buộc dùng SCP/SFTP thay vì các giao thức truyền tệp không mã hóa là gì?",
    codeSnippet: `R1# copy running-config scp://netops@198.51.100.50/backups/r1-2026.cfg
Address or name of remote host [198.51.100.50]?
Destination username [netops]?
Destination filename [backups/r1-2026.cfg]?
Writing backups/r1-2026.cfg
Password:
!
4812 bytes copied in 1.421 secs (3386 bytes/sec)`,
    options: [
      {
        id: "A",
        text: "Vì SCP tự động nén tệp cấu hình xuống 10% dung lượng và mã hóa bằng UDP port 69",
        explanation: "Sai! SCP chạy trên TCP port 22 (SSH), không sử dụng UDP port 69.",
      },
      {
        id: "B",
        text: "Vì SCP và SFTP đóng gói cả thông tin xác thực lẫn toàn bộ nội dung tệp `running-config` (chứa ACL, khóa băm, cấu trúc mạng) trong phiên SSH mã hóa trên TCP port 22",
        explanation: "Chính xác! Tệp `running-config` chứa nhiều thông tin nhạy cảm; truyền qua đường hầm SSH (TCP 22) của SCP/SFTP đảm bảo vừa xác thực danh tính, vừa mã hóa chống nghe lén và bảo vệ toàn vẹn dữ liệu.",
      },
      {
        id: "C",
        text: "Vì SCP không cần mật khẩu hay khóa SSH nên sao lưu nhanh hơn",
        explanation: "Sai! SCP bắt buộc xác thực qua SSH (mật khẩu hoặc khóa công khai SSH) như thấy rõ ở dòng `Password:` trong đầu ra.",
      },
      {
        id: "D",
        text: "Vì câu lệnh `copy running-config scp:` tự động lưu luôn `startup-config` vào NVRAM của Router",
        explanation: "Sai! Sao lưu ra máy chủ SCP không ghi vào NVRAM cục bộ; vẫn phải chạy `copy running-config startup-config` (hoặc `write memory`) nếu muốn lưu vào NVRAM.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco IOS XE System Management Configuration Guide — Secure Copy (SCP) & SFTP",
  },
  {
    id: "v2-q-4-2-b",
    objectiveCode: "4.2",
    domainId: "domain-4",
    lessonSlug: "4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp",
    isNewV2: true,
    question: "Kỹ sư đã tải thành công ảnh IOS XE mới `c8000v-universalk9.17.09.04a.SPA.bin` vào `bootflash:` qua SFTP và xác minh mã băm `verify /sha512` hoàn toàn khớp. Tuy nhiên sau khi `reload`, Router vẫn khởi động lại bằng phiên bản cũ `17.06.03`. Nhìn đầu ra dưới đây, bước nào đã bị bỏ sót?",
    codeSnippet: `R1# dir bootflash: | include .bin
   12  -rw-   521442304  Jan 10 2025  c8000v-universalk9.17.06.03.SPA.bin
   18  -rw-   548912128  Oct 02 2026  c8000v-universalk9.17.09.04a.SPA.bin

R1# show running-config | include boot
boot system flash bootflash:c8000v-universalk9.17.06.03.SPA.bin`,
    options: [
      {
        id: "A",
        text: "Lệnh `verify /sha512` đã khóa tệp ảnh mới ở trạng thái chỉ-đọc nên không thể boot được",
        explanation: "Sai! `verify /sha512` chỉ tính toán và đối chiếu mã băm toàn vẹn, không khóa tệp.",
      },
      {
        id: "B",
        text: "Chưa gỡ dòng `boot system` cũ, chưa cấu hình dòng `boot system flash bootflash:c8000v-universalk9.17.09.04a.SPA.bin` mới và lưu cấu hình (`copy running-config startup-config`) trước khi `reload`",
        explanation: "Chính xác! IOS XE đọc biến `boot system` trong `startup-config` theo thứ tự từ trên xuống. Vì dòng trỏ bản `17.06.03` vẫn đứng đầu, Router tiếp tục boot ảnh cũ.",
      },
      {
        id: "C",
        text: "Chưa xóa tệp ảnh cũ `17.06.03` khỏi `bootflash:` vì IOS XE chỉ cho phép lưu đúng 1 tệp `.bin`",
        explanation: "Sai! Bộ nhớ `bootflash:` hoàn toàn chứa được nhiều ảnh `.bin` (thậm chí nên giữ ảnh cũ làm dòng `boot system` dự phòng thứ 2 để rollback an toàn).",
      },
      {
        id: "D",
        text: "SFTP chỉ dùng để chuyển tệp văn bản `.cfg`, không thể dùng để tải ảnh nhị phân `.bin`",
        explanation: "Sai! Cả SFTP lẫn SCP truyền dữ liệu nhị phân an toàn và là phương pháp tiêu chuẩn để tải ảnh IOS XE `.bin`.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco IOS XE Upgrade Guide — Configuring Boot System Variables & Image Verification",
  },
  {
    id: "v2-q-4-2-c",
    objectiveCode: "4.2",
    domainId: "domain-4",
    lessonSlug: "4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp",
    isNewV2: true,
    question: "Kỹ sư muốn biến Router Cisco IOS XE thành **SCP Server** để máy trạm Linux có thể đẩy trực tiếp ảnh phần mềm lên bằng lệnh `scp image.bin netadmin@198.51.100.1:bootflash:/image.bin`. Ngoài việc bật SSHv2, `ip scp server enable` và tài khoản `privilege 15`, cấu hình AAA tối thiểu nào BẮT BUỘC phải có trên Router để SCP Server chấp nhận phiên truyền tệp?",
    options: [
      {
        id: "A",
        text: "Phải tắt hoàn toàn tường lửa và chuyển `transport input all` trên cổng VTY",
        explanation: "Sai! Chỉ cần `transport input ssh` là đủ cho SCP; mở `all` (gồm cả Telnet) làm suy yếu bảo mật.",
      },
      {
        id: "B",
        text: "Phải kích hoạt SNMPv3 Read-Write để SCP ghi tệp vào bộ nhớ flash",
        explanation: "Sai! SCP vận hành hoàn toàn qua ngăn xếp SSH + AAA, không liên quan đến SNMPv3.",
      },
      {
        id: "C",
        text: "Chỉ cần `login local` trên `line vty 0 4`, tuyệt đối không bật `aaa new-model`",
        explanation: "Sai! Trên Cisco IOS/IOS XE, SCP Server yêu cầu AAA đang bật (`aaa new-model`) cùng cả authentication và authorization exec; chỉ `login local` sẽ khiến phiên SCP bị từ chối quyền.",
      },
      {
        id: "D",
        text: "Phải kích hoạt `aaa new-model`, cấu hình xác thực (`aaa authentication login`) VÀ phân quyền thực thi (`aaa authorization exec`) cho tài khoản có `privilege 15`",
        explanation: "Chính xác! Tài liệu chính thức của Cisco quy định SCP Server trên IOS XE bắt buộc cần đủ cả `aaa authentication login` lẫn `aaa authorization exec` (để gán trực tiếp mức đặc quyền 15 khi SCP kết nối, tránh bị chặn quyền truy cập hệ thống tệp).",
      },
    ],
    correctId: "D",
    sourceNote: "Cisco IOS XE Security Configuration Guide — Configuring Secure Copy (SCP) Server Side",
  },
  {
    id: "v2-q-4-2-d",
    objectiveCode: "4.2",
    domainId: "domain-4",
    lessonSlug: "4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp",
    isNewV2: true,
    question: "So sánh SFTP và SCP cùng quy trình quản lý tệp an toàn trên thiết bị Cisco IOS XE, hai phát biểu nào sau đây là CHÍNH XÁC? (Chọn 2 đáp án)",
    options: [
      {
        id: "A",
        text: "SFTP sử dụng giao thức TLS/SSL trên cổng TCP 990 và không liên quan tới SSH",
        explanation: "Sai! TCP 990 với TLS/SSL là FTPS, hoàn toàn khác với SFTP (chạy qua SSH TCP 22).",
      },
      {
        id: "B",
        text: "Chạy `verify /sha512` trên IOS XE sẽ tự động cập nhật dòng `boot system` và khởi động lại Router ngay lập tức",
        explanation: "Sai! `verify /sha512` chỉ tính và so sánh mã băm kiểm tra toàn vẹn tệp, không hề sửa cấu hình boot hay reload thiết bị.",
      },
      {
        id: "C",
        text: "Cả SFTP và SCP đều vận hành trên nền giao thức **SSH (TCP port 22)**, cung cấp mã hóa đầu cuối cho cả thông tin đăng nhập lẫn dữ liệu tệp",
        explanation: "Chính xác! Cả hai đều tận dụng kênh bảo mật SSH TCP 22, tránh lộ mật khẩu và cấu hình trên đường truyền.",
      },
      {
        id: "D",
        text: "SFTP hỗ trợ các thao tác quản lý tệp từ xa phong phú hơn (duyệt thư mục, đổi tên, xóa tệp, nối tiếp khi gián đoạn), trong khi SCP tập trung vào sao chép tệp trực tiếp đơn giản",
        explanation: "Chính xác! SFTP (SSH File Transfer Protocol) là một hệ thống tệp con (subsystem) hoàn chỉnh trên SSH hỗ trợ quản lý thư mục và tiếp tục truyền, còn SCP tối giản chuyên copy.",
      },
      {
        id: "E",
        text: "SCP truyền mật khẩu qua TCP 22 nhưng truyền nội dung tệp ảnh `.bin` qua kênh riêng không mã hóa trên cổng TCP 20",
        explanation: "Sai! Toàn bộ phiên SCP (cả điều khiển lẫn dữ liệu tệp) đều được mã hóa trong duy nhất kết nối SSH TCP 22.",
      },
    ],
    correctId: "C",
    correctIds: ["C", "D"],
    sourceNote: "Cisco IOS XE Configuration Fundamentals — SFTP & SCP Secure File Transfer",
  },
  {
    id: "v2-q-4-3-a",
    objectiveCode: "4.3",
    domainId: "domain-4",
    lessonSlug: "4-3-cau-hinh-nat-pat-ios-xe",
    question: "Chi nhánh có 60 máy nhân viên (`192.168.10.0/24`) nhưng chỉ 4 máy đầu tiên truy cập được Internet, từ máy thứ 5 trở đi đều báo mất kết nối. Dựa vào cấu hình NAT trên Router biên R1 dưới đây, nguyên nhân và cách sửa không cần mua thêm IP Public là gì?",
    codeSnippet: `access-list 10 permit 192.168.10.0 0.0.0.255
ip nat pool PUB_POOL 203.0.113.10 203.0.113.13 netmask 255.255.255.248
ip nat inside source list 10 pool PUB_POOL`,
    options: [
      {
        id: "A",
        text: "Router đang chạy Dynamic NAT ánh xạ 1-đổi-1 với Pool chỉ có 4 IP (`.10`–`.13`) nên cạn kiệt ở máy thứ 5; cần bổ sung từ khóa `overload` ở cuối lệnh `ip nat inside source list 10 pool PUB_POOL overload` để kích hoạt PAT",
        explanation: "Chính xác! Thiếu từ khóa `overload`, Dynamic NAT cấp độc quyền 1 IP Public cho mỗi máy nội bộ nên chỉ phục vụ tối đa 4 máy cùng lúc. Thêm `overload` biến Pool 4 IP thành PAT phục vụ hàng nghìn phiên đồng thời.",
      },
      {
        id: "B",
        text: "Wildcard Mask `0.0.0.255` trong ACL 10 chỉ khớp được 4 máy đầu tiên của mạng `/24`",
        explanation: "Sai! `192.168.10.0 0.0.0.255` khớp toàn bộ 256 địa chỉ trong mạng `192.168.10.0/24`.",
      },
      {
        id: "C",
        text: "Cần đổi `access-list 10` thành Extended ACL số 100 thì Dynamic NAT mới hỗ trợ quá 4 máy",
        explanation: "Sai! Standard ACL hoàn toàn đủ dùng cho NAT/PAT thông thường; đổi sang Extended ACL không giải quyết việc thiếu `overload`.",
      },
      {
        id: "D",
        text: "Netmask `255.255.255.248` không hợp lệ cho Pool có 4 địa chỉ nên IOS XE tự khóa máy thứ 5",
        explanation: "Sai! `/29` (`255.255.255.248`) chứa 6 IP dùng được (`.9`–`.14`), hoàn toàn chứa hợp lệ dải `.10`–`.13`. Nguyên nhân là thiếu `overload`.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco IOS XE IP Addressing: NAT Configuration Guide — Configuring PAT with an Address Pool",
  },
  {
    id: "v2-q-4-3-b",
    objectiveCode: "4.3",
    domainId: "domain-4",
    lessonSlug: "4-3-cau-hinh-nat-pat-ios-xe",
    question: "Một máy chủ ứng dụng nội bộ có địa chỉ Inside Local `192.168.50.10` đang lắng nghe dịch vụ trên cổng **TCP 8080**. Kỹ sư cần cấu hình **Static PAT (Port Forwarding)** trên Router IOS XE để người dùng Internet truy cập vào địa chỉ Inside Global `203.0.113.20` cổng **TCP 443** được chuyển hướng chính xác tới máy chủ này. Lệnh nào đúng?",
    codeSnippet: `! Kỳ vọng trong show ip nat translations:
! Pro  Inside global       Inside local        Outside local  Outside global
! tcp  203.0.113.20:443    192.168.50.10:8080  ---            ---`,
    options: [
      {
        id: "A",
        text: "ip nat outside source static tcp 192.168.50.10 8080 203.0.113.20 443",
        explanation: "Sai hướng dịch! Máy chủ `192.168.50.10` nằm ở miền Inside nên bắt buộc dùng `ip nat inside source static`.",
      },
      {
        id: "B",
        text: "ip nat inside source static 192.168.50.10 203.0.113.20 overload",
        explanation: "Sai cú pháp! Không thể dùng từ khóa `overload` với lệnh Static NAT 1-1 và thiếu hoàn toàn ánh xạ chuyển cổng 8080 ↔ 443.",
      },
      {
        id: "C",
        text: "ip nat inside source static tcp 192.168.50.10 8080 203.0.113.20 443",
        explanation: "Chính xác! Cú pháp chuẩn: `ip nat inside source static {tcp|udp} <local-ip> <local-port> <global-ip> <global-port>`, ánh xạ `192.168.50.10:8080` ra `203.0.113.20:443`.",
      },
      {
        id: "D",
        text: "ip nat inside source static tcp 203.0.113.20 443 192.168.50.10 8080",
        explanation: "Sai thứ tự tham số! Cú pháp Cisco luôn đặt **Inside Local (IP + port nội bộ)** đứng TRƯỚC, rồi mới tới **Inside Global (IP + port công cộng)**.",
      },
    ],
    correctId: "C",
    sourceNote: "Cisco IOS XE IP Addressing: NAT Command Reference — ip nat inside source static",
  },
  {
    id: "v2-q-4-3-c",
    objectiveCode: "4.3",
    domainId: "domain-4",
    lessonSlug: "4-3-cau-hinh-nat-pat-ios-xe",
    question: "VLAN 10 (`192.168.10.0/24`) truy cập Internet bình thường qua PAT trên Router R1. Kỹ sư vừa triển khai thêm VLAN 20 (`192.168.20.0/24`) nối vào cổng subinterface `Gi0/0.20` (đã gán `ip nat inside`), nhưng toàn bộ máy ở VLAN 20 không ra được Internet. Nhìn kết quả kiểm tra sau, nguyên nhân gốc là gì?",
    codeSnippet: `R1# show running-config | include ip nat|access-list
ip nat inside source list NAT_ALLOW interface GigabitEthernet0/1 overload
ip access-list standard NAT_ALLOW
 permit 192.168.10.0 0.0.0.255

R1# show ip nat statistics | include Inside|Outside
Outside interfaces:
  GigabitEthernet0/1
Inside interfaces:
  GigabitEthernet0/0.10, GigabitEthernet0/0.20`,
    options: [
      {
        id: "A",
        text: "Từ khóa `overload` chỉ cho phép dịch tối đa một dải mạng `/24` duy nhất",
        explanation: "Sai! PAT Overload hỗ trợ dịch nhiều subnet nội bộ khác nhau miễn là chúng được phép trong ACL tham chiếu.",
      },
      {
        id: "B",
        text: "Cisco IOS XE không cho phép áp `ip nat inside` lên nhiều hơn một subinterface 802.1Q",
        explanation: "Sai! Một Router hoàn toàn có thể cấu hình `ip nat inside` trên nhiều cổng vật lý hoặc subinterface đồng thời.",
      },
      {
        id: "C",
        text: "Phải gán thêm `ip nat outside` trên subinterface `Gi0/0.20`",
        explanation: "Sai! `Gi0/0.20` hướng về mạng nội bộ VLAN 20 nên đánh dấu `ip nat inside` là hoàn toàn đúng.",
      },
      {
        id: "D",
        text: "ACL `NAT_ALLOW` chỉ có dòng `permit 192.168.10.0 0.0.0.255` mà chưa bổ sung `permit 192.168.20.0 0.0.0.255`, nên lưu lượng từ VLAN 20 không được Router đưa vào dịch NAT",
        explanation: "Chính xác! Cả hai subinterface đã đánh dấu `ip nat inside`, nhưng chỉ những gói tin khớp ACL `NAT_ALLOW` mới được PAT dịch địa chỉ nguồn. Cần thêm `permit 192.168.20.0 0.0.0.255` vào `NAT_ALLOW`.",
      },
    ],
    correctId: "D",
    sourceNote: "Cisco IOS XE IP Addressing: NAT Troubleshooting — ACL Selection & Multi-VLAN Inside Interfaces",
  },
  {
    id: "v2-q-4-3-d",
    objectiveCode: "4.3",
    domainId: "domain-4",
    lessonSlug: "4-3-cau-hinh-nat-pat-ios-xe",
    question: "Trong quá trình bảo trì, kỹ sư chạy lệnh `no ip nat inside source list 1 pool CORP_POOL overload` trên IOS XE nhưng Router trả thông báo lỗi `%Dynamic mapping in use, cannot remove`. Câu lệnh EXEC nào cần chạy trước để xóa các phiên dịch động đang hoạt động mà KHÔNG xóa các bản ghi Static NAT?",
    options: [
      {
        id: "A",
        text: "clear ip nat translation *",
        explanation: "Chính xác! `clear ip nat translation *` xóa toàn bộ các bản ghi NAT/PAT động đang tồn tại trong bảng dịch (và giữ nguyên các bản ghi Static NAT cố định), cho phép gỡ hoặc sửa lệnh cấu hình NAT động.",
      },
      {
        id: "B",
        text: "clear ip route *",
        explanation: "Sai! `clear ip route *` chỉ làm mới bảng định tuyến, không xóa bảng ánh xạ NAT.",
      },
      {
        id: "C",
        text: "erase startup-config",
        explanation: "Sai nghiêm trọng! Xóa `startup-config` sẽ làm mất toàn bộ cấu hình lưu trong NVRAM của Router.",
      },
      {
        id: "D",
        text: "clear ip nat statistics",
        explanation: "Sai! `clear ip nat statistics` chỉ đặt lại bộ đếm Hits/Misses về 0, không xóa các phiên NAT đang hoạt động.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco IOS XE IP Addressing: NAT Command Reference — clear ip nat translation",
  },
  {
    id: "v2-q-4-4-a",
    objectiveCode: "4.4",
    domainId: "domain-4",
    lessonSlug: "4-4-chan-doan-ban-ghi-dns",
    isNewV2: true,
    question: "Người dùng không truy cập được ứng dụng nội bộ `portal.partner-example.com`. Kỹ sư dùng `dig` kiểm tra và nhận kết quả `status: SERVFAIL` bên dưới. Sự khác biệt cốt lõi giữa `SERVFAIL` và `NXDOMAIN` là gì, và nguyên nhân nào phù hợp nhất với đầu ra này?",
    codeSnippet: `$ dig portal.partner-example.com A
;; ->>HEADER<<- opcode: QUERY, status: SERVFAIL, id: 52814
;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 0, ADDITIONAL: 1`,
    options: [
      {
        id: "A",
        text: "`SERVFAIL` khẳng định 100% rằng tên miền `portal.partner-example.com` đã bị xóa và không tồn tại trên hệ thống DNS toàn cầu",
        explanation: "Sai! Mã khẳng định tên miền không tồn tại là `NXDOMAIN`, không phải `SERVFAIL`.",
      },
      {
        id: "B",
        text: "`SERVFAIL` (RCODE 2) cho biết máy chủ DNS đệ quy gặp lỗi khi truy vấn hoặc xác thực máy chủ Authoritative (như ủy quyền NS hỏng, máy chủ Authoritative không phản hồi hoặc lỗi chữ ký DNSSEC), khác với `NXDOMAIN` (RCODE 3) vốn xác nhận chắc chắn tên miền không tồn tại",
        explanation: "Chính xác! `NXDOMAIN` là câu trả lời dứt khoát từ Authoritative DNS rằng tên đó không tồn tại; còn `SERVFAIL` báo hiệu lỗi hạ tầng/phản hồi DNS ở phía resolver hoặc Authoritative server.",
      },
      {
        id: "C",
        text: "`SERVFAIL` xảy ra khi truy vấn `A` trả về quá nhiều địa chỉ IPv4 cho mục đích round-robin",
        explanation: "Sai! Nhiều bản ghi `A` cho cùng một tên miền (DNS round-robin) là hoàn toàn hợp lệ và trả về `status: NOERROR`.",
      },
      {
        id: "D",
        text: "`SERVFAIL` nghĩa là bản ghi `A` đã phân giải thành công nhưng máy chủ Web trên cổng 443 đang bị tắt",
        explanation: "Sai! `dig` chỉ kiểm tra giao thức phân giải tên miền DNS (UDP/TCP 53), hoàn toàn không kiểm tra trạng thái cổng TCP 443 của Web Server.",
      },
    ],
    correctId: "B",
    sourceNote: "RFC 1035 (DNS Response Codes) & Cisco CCNA v2.0 DNS Troubleshooting Guide",
  },
  {
    id: "v2-q-4-4-b",
    objectiveCode: "4.4",
    domainId: "domain-4",
    lessonSlug: "4-4-chan-doan-ban-ghi-dns",
    isNewV2: true,
    question: "Người dùng ở mạng IPv4-only truy cập `shop.example.com` bình thường, nhưng các máy trạm dual-stack (có cả IPv4 và IPv6) bị chậm nghiêm trọng hoặc lỗi kết nối khi mở trang này. Dựa vào kết quả tra cứu DNS bên dưới, bản ghi nào đang cấu hình sai?",
    codeSnippet: `$ dig shop.example.com A +short
lb-east.cloud.example.net.
198.51.100.40        ; IP mới của Load Balancer (đang hoạt động)

$ dig shop.example.com AAAA +short
lb-east.cloud.example.net.
2001:db8:old::99     ; IP IPv6 của Load Balancer cũ đã tháo dỡ`,
    options: [
      {
        id: "A",
        text: "Thiếu bản ghi `MX` cho `shop.example.com` khiến trình duyệt không mở được HTTPS",
        explanation: "Sai! Bản ghi `MX` chỉ phục vụ định tuyến email (SMTP), không ảnh hưởng tới truy cập web HTTPS.",
      },
      {
        id: "B",
        text: "Bản ghi `CNAME` của `shop.example.com` bị lỗi vì CNAME không hỗ trợ IPv6",
        explanation: "Sai! CNAME hoạt động bình thường với cả truy vấn `A` lẫn `AAAA` như thấy trong đầu ra.",
      },
      {
        id: "C",
        text: "Bản ghi `AAAA` của đích `lb-east.cloud.example.net` vẫn trỏ về địa chỉ IPv6 cũ `2001:db8:old::99`; máy dual-stack ưu tiên thử IPv6 trước nên gặp timeout trước khi fallback sang IPv4",
        explanation: "Chính xác! Khi di chuyển máy chủ mà chỉ cập nhật bản ghi `A` nhưng quên cập nhật bản ghi `AAAA` của tên miền đích, client dual-stack ưu tiên kết nối IPv6 (theo RFC 6724) tới địa chỉ đã chết và chịu độ trễ/lỗi.",
      },
      {
        id: "D",
        text: "Cần tạo thêm bản ghi `PTR` cho `shop.example.com` trỏ về `198.51.100.40`",
        explanation: "Sai! `PTR` là tra cứu ngược từ IP sang tên miền, không sửa được bản ghi phân giải xuôi `AAAA` đang trỏ sai địa chỉ IPv6.",
      },
    ],
    correctId: "C",
    sourceNote: "RFC 3596 (DNS Extensions for IPv6) & RFC 6724 (Default Address Selection)",
  },
  {
    id: "v2-q-4-4-c",
    objectiveCode: "4.4",
    domainId: "domain-4",
    lessonSlug: "4-4-chan-doan-ban-ghi-dns",
    isNewV2: true,
    question: "Máy chủ thư điện tử mới `mail.corp.example` (`203.0.113.25`) nhận thư vào bình thường nhưng phần lớn email gửi ra các đối tác lớn đều bị từ chối hoặc rơi vào mục Spam kèm thông báo thiếu xác thực người gửi và thiếu Reverse DNS. Hai loại bản ghi DNS nào cần bổ sung để xử lý dứt điểm?",
    codeSnippet: `$ dig mail.corp.example A +short
203.0.113.25
$ dig -x 203.0.113.25 +short
(trống - NXDOMAIN)
$ dig corp.example TXT +short
(trống)`,
    options: [
      {
        id: "A",
        text: "Bản ghi `PTR` (trong vùng ngược `25.113.0.203.in-addr.arpa` trỏ về `mail.corp.example`) và bản ghi `TXT` (khai báo chính sách SPF/DKIM/DMARC cho `corp.example`)",
        explanation: "Chính xác! Các cổng lọc thư đối tác kiểm tra tra ngược IP → tên (`PTR`) khớp với tên máy chủ gửi thư và đọc bản ghi `TXT` (SPF/DKIM/DMARC) để xác nhận `203.0.113.25` được phép gửi mail đại diện cho `corp.example`.",
      },
      {
        id: "B",
        text: "Bản ghi `CNAME` trỏ `203.0.113.25` sang `mail.corp.example` và bản ghi `AAAA`",
        explanation: "Sai! Tra ngược IP dùng bản ghi `PTR`, không dùng `CNAME`, và bản ghi `AAAA` chỉ thêm IPv6 chứ không cung cấp chính sách SPF/DKIM.",
      },
      {
        id: "C",
        text: "Thêm bản ghi `MX` với Preference `0` trỏ trực tiếp tới địa chỉ IP `203.0.113.25`",
        explanation: "Sai! Bản ghi `MX` dùng cho chiều NHẬN thư vào tên miền (không phải xác thực gửi ra) và chuẩn RFC cấm `MX` trỏ trực tiếp sang địa chỉ IP.",
      },
      {
        id: "D",
        text: "Chỉ cần xóa bản ghi `NS` của vùng `corp.example` để tránh máy chủ đối tác kiểm tra",
        explanation: "Sai! Xóa bản ghi `NS` sẽ làm sập hoàn toàn khả năng phân giải tên miền `corp.example`.",
      },
    ],
    correctId: "A",
    sourceNote: "RFC 1035 (PTR/TXT Records) & RFC 7208 (SPF via DNS TXT)",
  },
  {
    id: "v2-q-4-4-d",
    objectiveCode: "4.4",
    domainId: "domain-4",
    lessonSlug: "4-4-chan-doan-ban-ghi-dns",
    isNewV2: true,
    question: "Xét chức năng và ràng buộc tiêu chuẩn của các loại bản ghi DNS (`NS`, `SOA`, `CNAME`, `MX`, `PTR`), hai phát biểu nào sau đây là ĐÚNG? (Chọn 2 đáp án)",
    options: [
      {
        id: "A",
        text: "Bản ghi `PTR` dùng để ánh xạ một tên miền sang địa chỉ IPv6 128-bit",
        explanation: "Sai! Ánh xạ tên miền sang IPv6 là bản ghi `AAAA`; còn `PTR` thực hiện tra cứu ngược từ IP sang tên miền.",
      },
      {
        id: "B",
        text: "Bản ghi `NS` (Name Server) xác định các máy chủ DNS có thẩm quyền (Authoritative Name Servers) chịu trách nhiệm phân giải cho một vùng tên miền (zone)",
        explanation: "Chính xác! Bản ghi `NS` vừa dùng để ủy quyền vùng từ tên miền cha xuống con, vừa liệt kê các máy chủ DNS chính/phụ của vùng đó.",
      },
      {
        id: "C",
        text: "Bản ghi `SOA` (Start of Authority) lưu thông tin quản trị cốt lõi của vùng DNS, gồm máy chủ tên chính, số phiên bản Serial (đồng bộ zone transfer) và các bộ đếm Refresh/Retry/Expire",
        explanation: "Chính xác! Mỗi vùng DNS hợp lệ có đúng một bản ghi `SOA` ở đỉnh vùng (zone apex) để điều phối đồng bộ giữa Primary và Secondary DNS.",
      },
      {
        id: "D",
        text: "Có thể đặt bản ghi `CNAME` ngay tại đỉnh tên miền (zone apex như `example.com`) song song với `SOA` và `NS`",
        explanation: "Sai! Chuẩn RFC 1034/2181 cấm tuyệt đối một `CNAME` tồn tại cùng bất kỳ bản ghi nào khác (như `SOA`, `NS`, `MX`) trên cùng một tên chủ sở hữu.",
      },
      {
        id: "E",
        text: "Bản ghi `MX` nên trỏ trực tiếp tới một địa chỉ IPv4 để bỏ qua bước phân giải bản ghi `A`",
        explanation: "Sai! Theo RFC 5321, đích của bản ghi `MX` bắt buộc phải là một tên miền chính quy (có bản ghi `A`/`AAAA`), không bao giờ được là địa chỉ IP hay `CNAME`.",
      },
    ],
    correctId: "B",
    correctIds: ["B", "C"],
    sourceNote: "RFC 1034 / RFC 1035 / RFC 2181 (DNS Resource Records Specification)",
  },
  {
    id: "v2-q-4-5-a",
    objectiveCode: "4.5",
    domainId: "domain-4",
    lessonSlug: "4-5-ipsec-remote-access-va-site-to-site-vpn",
    question: "Trong kiến trúc IPsec VPN hiện đại, vai trò chính của giao thức **IKEv2** (RFC 7296) là gì và nó sử dụng cổng truyền tải mặc định nào trước và sau khi phát hiện thiết bị NAT trên đường truyền?",
    options: [
      {
        id: "A",
        text: "IKEv2 chạy trên IP Protocol 51 và chỉ hoạt động ở chế độ Transport Mode",
        explanation: "Sai! IP Protocol 51 là AH (Authentication Header), còn IKEv2 chạy trên UDP 500/4500 và hỗ trợ cả Tunnel lẫn Transport Mode.",
      },
      {
        id: "B",
        text: "IKEv2 chỉ dùng cho xác thực RADIUS trên UDP port 1812 và không tham gia trao đổi khóa mã hóa",
        explanation: "Sai! IKEv2 chịu trách nhiệm cốt lõi cho trao đổi khóa Diffie-Hellman và thương lượng SA của IPsec.",
      },
      {
        id: "C",
        text: "IKEv2 thực hiện xác thực peer, trao đổi khóa Diffie-Hellman và thương lượng tự động các IPsec Security Associations (SAs) trên **UDP port 500** (chuyển sang **UDP port 4500** khi kích hoạt NAT-T)",
        explanation: "Chính xác! IKEv2 là giao thức mặt phẳng điều khiển thiết lập đường hầm an toàn và khóa phiên động cho IPsec, chạy trên UDP 500 và tự chuyển sang UDP 4500 nếu phát hiện NAT-Traversal.",
      },
      {
        id: "D",
        text: "IKEv2 trực tiếp mã hóa toàn bộ gói tin dữ liệu người dùng bằng AES trên TCP port 443",
        explanation: "Sai! Giao thức trực tiếp mã hóa lưu lượng người dùng ở mặt phẳng dữ liệu là ESP (IP Protocol 50), còn TCP 443 là TLS/HTTPS.",
      },
    ],
    correctId: "C",
    sourceNote: "RFC 7296 (IKEv2) & Cisco IOS XE Security: IPsec VPN Architecture Guide",
  },
  {
    id: "v2-q-4-5-b",
    objectiveCode: "4.5",
    domainId: "domain-4",
    lessonSlug: "4-5-ipsec-remote-access-va-site-to-site-vpn",
    question: "Một công ty có 250 nhân viên kinh doanh thường xuyên công tác tại khách sạn và quán cà phê bằng laptop cá nhân cần truy cập an toàn vào máy chủ nội bộ ở trụ sở chính mà không có Router doanh nghiệp đặt sẵn tại địa điểm của họ. Mô hình VPN nào phù hợp nhất?",
    options: [
      {
        id: "A",
        text: "Site-to-Site IPsec VPN vĩnh viễn giữa Router quán cà phê và trụ sở chính",
        explanation: "Sai! Nhân viên di chuyển liên tục và không sở hữu quyền cấu hình Router tại quán cà phê/khách sạn nên không thể dựng Site-to-Site VPN cố định.",
      },
      {
        id: "B",
        text: "Mở Static NAT trực tiếp các cổng SMB/RDP của máy chủ nội bộ ra Internet để nhân viên vào thẳng",
        explanation: "Sai nghiêm trọng về bảo mật! Phơi bày trực tiếp dịch vụ nội bộ ra Internet công cộng tạo bề mặt tấn công cực lớn.",
      },
      {
        id: "C",
        text: "Remote-Access VPN: cài phần mềm VPN Client (như Cisco Secure Client) trên laptop để tạo phiên mã hóa theo yêu cầu (IPsec IKEv2 hoặc TLS/DTLS) kết cuối về VPN Gateway tại trụ sở",
        explanation: "Chính xác! Remote-Access VPN được thiết kế riêng cho người dùng di động/làm việc từ xa kết nối linh hoạt theo nhu cầu từ bất kỳ mạng Internet nào về đầu mối VPN tập trung.",
      },
      {
        id: "D",
        text: "Đường hầm GRE thuần không mã hóa giữa laptop và máy chủ nội bộ",
        explanation: "Sai! GRE thuần không cung cấp mã hóa dữ liệu nên hoàn toàn mất an toàn trên Wi-Fi công cộng.",
      },
    ],
    correctId: "C",
    sourceNote: "Cisco CCNA v2.0 Security Architecture — Remote-Access vs Site-to-Site VPN",
  },
  {
    id: "v2-q-4-5-c",
    objectiveCode: "4.5",
    domainId: "domain-4",
    lessonSlug: "4-5-ipsec-remote-access-va-site-to-site-vpn",
    question: "Tại sao giao thức IPsec **AH (Authentication Header — IP Protocol 51)** bị lỗi xác thực khi gói tin đi qua thiết bị thực hiện NAT/PAT, trong khi **ESP (IP Protocol 50)** vẫn hoạt động trơn tru qua NAT-Traversal (NAT-T)?",
    options: [
      {
        id: "A",
        text: "Vì AH chỉ chạy trên IPv6 còn ESP chỉ chạy trên IPv4",
        explanation: "Sai! Cả AH và ESP đều hoạt động trên cả IPv4 và IPv6.",
      },
      {
        id: "B",
        text: "Vì Router NAT mặc định luôn chặn IP Protocol 50 và cho qua IP Protocol 51",
        explanation: "Sai ngược! ESP (IP 50) mới là giao thức tương thích tốt với NAT nhờ đóng gói UDP 4500 (NAT-T).",
      },
      {
        id: "C",
        text: "Vì AH sử dụng mã hóa AES-256 quá mạnh khiến Router NAT không đọc được cổng TCP",
        explanation: "Sai! AH hoàn toàn KHÔNG cung cấp mã hóa dữ liệu (chỉ cung cấp toàn vẹn và xác thực).",
      },
      {
        id: "D",
        text: "Vì AH tính mã kiểm tra toàn vẹn (ICV) phủ lên cả địa chỉ IP nguồn/đích trong Outer IP Header nên khi NAT sửa IP nguồn thì mã toàn vẹn bị sai lệch; ngược lại ESP không bảo vệ Outer IP Header và đóng gói trong UDP 4500 khi đi qua NAT",
        explanation: "Chính xác! Do AH xác thực cả các trường bất biến của IP Header ngoài (gồm Source/Dest IP), mọi phép dịch địa chỉ NAT đều bị AH coi là gói tin bị giả mạo và hủy bỏ. ESP bỏ qua Outer IP Header khỏi vùng xác thực và dùng NAT-T (UDP 4500) để vượt qua PAT.",
      },
    ],
    correctId: "D",
    sourceNote: "RFC 4302 (AH), RFC 4303 (ESP) & RFC 3948 (UDP Encapsulation of IPsec ESP / NAT-T)",
  },
  {
    id: "v2-q-4-5-d",
    objectiveCode: "4.5",
    domainId: "domain-4",
    lessonSlug: "4-5-ipsec-remote-access-va-site-to-site-vpn",
    question: "Doanh nghiệp triển khai đường hầm **Site-to-Site IPsec VPN** chạy **ESP Tunnel Mode** qua Internet giữa Router chi nhánh R1 và Router trụ sở chính R2. Hai phát biểu nào sau đây mô tả ĐÚNG hoạt động của đường hầm này? (Chọn 2 đáp án)",
    options: [
      {
        id: "A",
        text: "Toàn bộ gói IPv4 gốc (bao gồm cả Header chứa IP Private của máy trạm lẫn dữ liệu tầng trên) được mã hóa và bọc thêm một **New Outer IP Header** mang IP Public của R1 và R2",
        explanation: "Chính xác! Cơ chế Tunnel Mode che giấu hoàn toàn địa chỉ Private nội bộ và định tuyến gói tin mã hóa qua Internet nhờ cặp IP Public của hai VPN Gateway.",
      },
      {
        id: "B",
        text: "Chế độ Transport Mode luôn được dùng thay Tunnel Mode cho Site-to-Site VPN qua Internet để lộ IP Private cho ISP định tuyến",
        explanation: "Sai! ISP trên Internet lọc bỏ dải IP Private RFC 1918; Site-to-Site qua Internet luôn dùng Tunnel Mode (hoặc GRE-over-IPsec).",
      },
      {
        id: "C",
        text: "Các máy tính người dùng trong mạng LAN chi nhánh KHÔNG cần cài phần mềm VPN Client vì việc mã hóa/giải mã được R1 và R2 xử lý trong suốt",
        explanation: "Chính xác! Đặc trưng của Site-to-Site VPN là kết cuối tại VPN Gateway (Router/Firewall), hoàn toàn trong suốt đối với máy trạm hai đầu.",
      },
      {
        id: "D",
        text: "Quá trình trao đổi khóa IKEv2 giữa R1 và R2 bắt buộc dùng giao thức TCP port 500",
        explanation: "Sai! IKEv2 sử dụng **UDP port 500** (và UDP 4500 cho NAT-T), không phải TCP.",
      },
      {
        id: "E",
        text: "ESP Tunnel Mode chỉ bảo vệ tính toàn vẹn chứ không mã hóa nội dung gói tin người dùng",
        explanation: "Sai! ESP cung cấp cả mã hóa (Confidentiality) lẫn toàn vẹn/xác thực nguồn (Integrity & Authentication).",
      },
    ],
    correctId: "A",
    correctIds: ["A", "C"],
    sourceNote: "RFC 4301 (IPsec Security Architecture) & Cisco IOS XE Site-to-Site VPN Guide",
  },
  {
    id: "v2-q-4-6-a",
    objectiveCode: "4.6",
    domainId: "domain-4",
    lessonSlug: "4-6-cau-hinh-ipv4-acl-standard-extended",
    question: "Kỹ sư muốn giới hạn quyền SSH vào Router R1 chỉ cho phép duy nhất mạng quản trị `10.10.99.0/28` (`.0`–`.15`). Dựa vào ACL bên dưới, câu lệnh nào áp dụng chính xác ACL này lên đường VTY và máy trạm nào ĐƯỢC phép đăng nhập?",
    codeSnippet: `ip access-list standard ADMIN_VTY
 10 permit 10.10.99.0 0.0.0.15`,
    options: [
      {
        id: "A",
        text: "Áp `access-class ADMIN_VTY out` dưới `line vty 0 15`; máy `10.10.99.14` được phép đăng nhập",
        explanation: "Sai chiều! Lọc các phiên SSH từ bên ngoài kết nối VÀO Router phải dùng chiều `in` (`out` chỉ lọc các phiên SSH khởi phát từ chính Router đi ra).",
      },
      {
        id: "B",
        text: "Áp `ip access-group ADMIN_VTY in` dưới `line vty 0 15`; máy `10.10.99.16` được phép đăng nhập",
        explanation: "Sai cả hai ý: trên `line vty` phải dùng `access-class` (không phải `ip access-group`), và `.16` nằm ngoài dải `.0`–`.15`.",
      },
      {
        id: "C",
        text: "Áp `ip access-group ADMIN_VTY in` trên cổng `Loopback0`; máy `10.10.99.15` được phép đăng nhập",
        explanation: "Sai! Áp `ip access-group` lên một interface không lọc các kết nối SSH đi vào các cổng vật lý khác; kiểm soát truy cập VTY phải áp `access-class` trên `line vty`.",
      },
      {
        id: "D",
        text: "Áp `access-class ADMIN_VTY in` dưới `line vty 0 15`; máy `10.10.99.14` được phép đăng nhập còn `10.10.99.16` bị chặn",
        explanation: "Chính xác! Đường quản trị VTY luôn dùng lệnh `access-class <name|num> in`. Wildcard `0.0.0.15` (tương ứng `/28`) khớp từ `10.10.99.0` đến `10.10.99.15`, nên `.14` khớp và `.16` bị Implicit Deny chặn.",
      },
    ],
    correctId: "D",
    sourceNote: "Cisco IOS XE Security Configuration Guide — Controlling VTY Access with access-class",
  },
  {
    id: "v2-q-4-6-b",
    objectiveCode: "4.6",
    domainId: "domain-4",
    lessonSlug: "4-6-cau-hinh-ipv4-acl-standard-extended",
    question: "Router R1 có `Gi0/0` nối mạng nhân viên (`10.1.10.0/24`) và `Gi0/1` nối mạng máy chủ (`10.1.20.0/24`). Chính sách yêu cầu: từ `10.1.10.0/24` chỉ cho phép truy cập **HTTPS (TCP 443)** và **DNS (UDP 53)** tới máy chủ `10.1.20.100`, chặn mọi dịch vụ khác tới `10.1.20.100`, nhưng vẫn cho phép đi các địa chỉ khác bình thường. Cấu hình và vị trí áp nào chính xác nhất?",
    codeSnippet: `! Topo: [LAN 10.1.10.0/24] --- (Gi0/0) R1 (Gi0/1) --- [Server 10.1.20.100]`,
    options: [
      {
        id: "A",
        text: "Dùng đúng 2 dòng `permit` (TCP 443 và UDP 53) và bỏ dòng `permit ip any any` rồi áp `in` trên `Gi0/0`",
        explanation: "Sai! Bỏ `permit ip any any` khiến Implicit Deny Any ở cuối ACL chặn sạch toàn bộ lưu lượng của `10.1.10.0/24` đi Internet và các máy chủ khác.",
      },
      {
        id: "B",
        text: "Tạo Extended ACL gồm: `permit tcp 10.1.10.0 0.0.0.255 host 10.1.20.100 eq 443`, `permit udp 10.1.10.0 0.0.0.255 host 10.1.20.100 eq 53`, `deny ip 10.1.10.0 0.0.0.255 host 10.1.20.100`, `permit ip any any` và áp `ip access-group ... in` trên `Gi0/0`",
        explanation: "Chính xác! Cổng đích (`eq 443`, `eq 53`) nằm sau IP đích `host 10.1.20.100`, có dòng chặn riêng lưu lượng còn lại vào `.100`, kết thúc bằng `permit ip any any` cho các đích khác, và áp `in` trên `Gi0/0` (gần nguồn nhất).",
      },
      {
        id: "C",
        text: "Tạo Standard ACL số 10 `deny 10.1.10.0 0.0.0.255` rồi áp `in` trên `Gi0/0`",
        explanation: "Sai! Standard ACL không lọc được theo cổng TCP 443 / UDP 53 hay IP đích `10.1.20.100` và sẽ chặn sạch toàn bộ mạng nhân viên.",
      },
      {
        id: "D",
        text: "Tạo Extended ACL cho `permit tcp 10.1.10.0 0.0.0.255 eq 443 host 10.1.20.100` rồi áp `in` trên `Gi0/0`",
        explanation: "Sai vị trí tham số cổng! Đặt `eq 443` ngay sau địa chỉ nguồn sẽ lọc theo Source Port = 443 thay vì Destination Port = 443 (trình duyệt dùng cổng nguồn động >1023).",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco IOS XE Security Configuration Guide — Extended IPv4 ACL Syntax & Placement",
  },
  {
    id: "v2-q-4-6-c",
    objectiveCode: "4.6",
    domainId: "domain-4",
    lessonSlug: "4-6-cau-hinh-ipv4-acl-standard-extended",
    question: "Kỹ sư muốn xóa RIÊNG dòng số `20` khỏi ACL số `101` đang áp trên cổng WAN sản xuất mà không làm gián đoạn các dòng còn lại. Nhìn đầu ra `show access-lists 101` dưới đây, cách thao tác nào AN TOÀN và CHÍNH XÁC trên Cisco IOS XE?",
    codeSnippet: `R1# show access-lists 101
Extended IP access list 101
    10 permit tcp any host 203.0.113.10 eq 443 (1540 matches)
    20 deny tcp any host 203.0.113.10 eq 8080 (12 matches)
    30 permit icmp any any echo-reply (88 matches)`,
    options: [
      {
        id: "A",
        text: "Ở Global Config Mode, gõ `no access-list 101 deny tcp any host 203.0.113.10 eq 8080`",
        explanation: "Sai nghiêm trọng! Trong Global Config Mode, gõ `no access-list 101 ...` sẽ XÓA SẠCH TOÀN BỘ ACL 101 thay vì xóa riêng 1 dòng, gây mất lọc đột ngột trên cổng WAN.",
      },
      {
        id: "B",
        text: "Vào chế độ chỉnh sửa ACL bằng `ip access-list extended 101` rồi gõ `no 20` để xóa duy nhất mục có Sequence Number 20",
        explanation: "Chính xác! Cisco IOS XE hỗ trợ chỉnh sửa tại chỗ theo Sequence Number cho cả Named ACL lẫn Numbered ACL thông qua chế độ `ip access-list extended <num|name>` → `no 20` (hoặc chèn dòng mới bằng số thứ tự như `15 permit ...`).",
      },
      {
        id: "C",
        text: "Không thể xóa từng dòng trên Numbered ACL; bắt buộc xóa sạch ACL 101 và gõ lại toàn bộ từ đầu",
        explanation: "Sai! Đây là hạn chế của IOS rất cũ; trên IOS 12.3+ và IOS XE hiện đại, Numbered ACL chỉnh sửa được từng dòng theo Sequence Number giống hệt Named ACL.",
      },
      {
        id: "D",
        text: "Chạy `clear access-list counters 101` để xóa dòng 20",
        explanation: "Sai! `clear access-list counters` chỉ đặt lại bộ đếm matches về 0, không xóa bất kỳ dòng ACE nào.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco IOS XE Security Configuration Guide — Editing ACLs Using Sequence Numbers",
  },
  {
    id: "v2-q-4-6-d",
    objectiveCode: "4.6",
    domainId: "domain-4",
    lessonSlug: "4-6-cau-hinh-ipv4-acl-standard-extended",
    question: "Về Wildcard Mask và nguyên tắc áp dụng IPv4 ACL trên Cisco IOS XE, hai phát biểu nào sau đây là ĐÚNG? (Chọn 2 đáp án)",
    options: [
      {
        id: "A",
        text: "Trên một cổng Router IOS XE, mỗi giao thức tầng mạng (IPv4) chỉ cho phép áp tối đa MỘT ACL theo chiều vào (`in`) và MỘT ACL theo chiều ra (`out`)",
        explanation: "Chính xác! Nguyên tắc \"1 ACL / 1 Protocol / 1 Direction / 1 Interface\": áp một ACL mới cùng chiều sẽ ghi đè ACL cũ.",
      },
      {
        id: "B",
        text: "Từ khóa `host 10.1.1.5` tương đương với `10.1.1.5 255.255.255.255`",
        explanation: "Sai! Trong Wildcard Mask, bit `0` nghĩa là phải khớp chính xác, nên `host 10.1.1.5` tương đương `10.1.1.5 0.0.0.0` (còn `255.255.255.255` khớp MỌI địa chỉ).",
      },
      {
        id: "C",
        text: "Standard IPv4 ACL sử dụng dải số `100–199` và lọc được theo cả địa chỉ nguồn lẫn cổng TCP đích",
        explanation: "Sai! `100–199` là dải của Extended ACL; Standard ACL dùng dải `1–99` và `1300–1999`, chỉ lọc theo Source IP.",
      },
      {
        id: "D",
        text: "Cặp `172.16.32.0 0.0.3.255` khớp chính xác toàn bộ dải địa chỉ liên tiếp từ `172.16.32.0` đến `172.16.35.255` (tương đương mạng `172.16.32.0/22`)",
        explanation: "Chính xác! `255.255.255.255 - 255.255.252.0 (/22) = 0.0.3.255`. Octet thứ 3 chạy 4 giá trị (`32, 33, 34, 35`) và octet thứ 4 chạy `0..255`.",
      },
      {
        id: "E",
        text: "Từ khóa `any` là viết tắt của `0.0.0.0 0.0.0.0`",
        explanation: "Sai! `any` là viết tắt của `0.0.0.0 255.255.255.255` (tất cả 32 bit đều bằng 1 = không quan tâm).",
      },
    ],
    correctId: "A",
    correctIds: ["A", "D"],
    sourceNote: "Cisco IOS XE Security Configuration Guide — IPv4 ACL Wildcard Masks & Interface Rules",
  },
  {
    id: "v2-q-4-7-a",
    objectiveCode: "4.7",
    domainId: "domain-4",
    lessonSlug: "4-7-bao-mat-layer-2-switch",
    question: "Ngay sau khi kỹ sư bật `ip dhcp snooping` và `ip dhcp snooping vlan 20` trên Switch truy cập SW1, toàn bộ máy trạm VLAN 20 không còn xin được IP từ DHCP Server hợp lệ nối qua cổng trunk uplink `Gi1/0/24`. Dựa vào đầu ra dưới đây, nguyên nhân gốc và lệnh khắc phục là gì?",
    codeSnippet: `SW1# show ip dhcp snooping
Switch DHCP snooping is enabled
Switch DHCP gleaning is disabled
DHCP snooping is configured on following VLANs:
20
Interface                  Trusted    QoS    Rate limit (pps)
-----------------------    -------    ---    ----------------
(trống - chưa có cổng nào được cấu hình Trusted)`,
    options: [
      {
        id: "A",
        text: "Cần bật `ip dhcp snooping limit rate 1` trên cổng uplink `Gi1/0/24` để mở khóa gói `DHCPOFFER`",
        explanation: "Sai! `limit rate` dùng để chống tấn công DHCP Starvation trên các cổng Untrusted nối người dùng, không thay thế cho `ip dhcp snooping trust` ở uplink.",
      },
      {
        id: "B",
        text: "DHCP Snooping yêu cầu phải tắt Dynamic ARP Inspection trước khi cấp IP",
        explanation: "Sai! DHCP Snooping hoạt động hoàn toàn độc lập và còn là nền tảng cung cấp Binding Table cho DAI.",
      },
      {
        id: "C",
        text: "Thiếu lệnh `ip dhcp snooping trust` trên tất cả các cổng access nối PC người dùng",
        explanation: "Sai nghiêm trọng! Đặt `trust` trên cổng người dùng sẽ vô hiệu hóa hoàn toàn tác dụng chống Rogue DHCP Server của DHCP Snooping.",
      },
      {
        id: "D",
        text: "Mặc định mọi cổng trên Switch đều là **Untrusted**, nên SW1 đang chặn toàn bộ gói `DHCPOFFER`/`DHCPACK` từ máy chủ đi qua `Gi1/0/24`; cần vào `Gi1/0/24` cấu hình `ip dhcp snooping trust`",
        explanation: "Chính xác! Cổng Untrusted chỉ cho phép bản tin phía client (`DISCOVER`/`REQUEST`) đi vào và hủy toàn bộ bản tin phía server (`OFFER`/`ACK`/`NAK`). Bắt buộc gán `ip dhcp snooping trust` cho cổng uplink hướng về DHCP Server/Relay.",
      },
    ],
    correctId: "D",
    sourceNote: "Cisco Catalyst IOS XE Security Configuration Guide — Configuring DHCP Snooping",
  },
  {
    id: "v2-q-4-7-b",
    objectiveCode: "4.7",
    domainId: "domain-4",
    lessonSlug: "4-7-bao-mat-layer-2-switch",
    isNewV2: true,
    question: "Quan sát cấu hình và đầu ra **Storm Control** trên cổng `Gi1/0/12` của Switch Catalyst IOS XE dưới đây. Điều gì sẽ xảy ra khi lưu lượng Broadcast đi vào cổng `Gi1/0/12` tăng vọt lên `24%` băng thông rồi sau đó giảm dần về `14%`, và tiếp tục giảm xuống `8%`?",
    codeSnippet: `interface GigabitEthernet1/0/12
 switchport mode access
 switchport access vlan 10
 storm-control broadcast level 20.00 10.00
 storm-control action trap

SW1# show storm-control broadcast
Interface  Filter State   Upper        Lower        Current
---------  -------------  -----------  -----------  ----------
Gi1/0/12   Forwarding      20.00%       10.00%        1.20%`,
    options: [
      {
        id: "A",
        text: "Khi vượt `20%` (tại 24%), Switch chặn toàn bộ khung Broadcast trên cổng và gửi SNMP trap; ở mức `14%` (vẫn lớn hơn ngưỡng dưới `10%`), Broadcast VẪN tiếp tục bị chặn; chỉ khi tụt xuống dưới `10%` (tại 8%), cổng mới mở chuyển tiếp Broadcast lại bình thường",
        explanation: "Chính xác! Cơ chế trễ (hysteresis) với ngưỡng trên (`Upper 20%`) và ngưỡng dưới (`Lower 10%`) ngăn hiện tượng đóng/mở liên tục (flapping): chặn khi ≥ Upper và chỉ khôi phục khi < Lower.",
      },
      {
        id: "B",
        text: "Ngay khi giảm từ `24%` xuống `14%` (nhỏ hơn `20%`), Switch lập tức cho phép khung Broadcast đi qua trở lại",
        explanation: "Sai! Vì đã cấu hình Falling Threshold (`Lower 10.00%`), Switch tiếp tục lọc bỏ Broadcast cho tới khi lưu lượng giảm xuống dưới `10%`.",
      },
      {
        id: "C",
        text: "Storm Control chỉ lọc lưu lượng Broadcast nhưng sẽ tự động chặn luôn toàn bộ khung Unicast hợp lệ ngay khi Broadcast đạt `10%`",
        explanation: "Sai! Cấu hình chỉ áp dụng cho `broadcast` và chỉ kích hoạt lọc khi vượt ngưỡng trên `20%`, không chặn lưu lượng Unicast bình thường.",
      },
      {
        id: "D",
        text: "Khi chạm ngưỡng trên (`20%`), cổng lập tức bị đưa về trạng thái `err-disabled` vĩnh viễn cho tới khi kỹ sư can thiệp",
        explanation: "Sai! Hành động được cấu hình là `storm-control action trap` (chỉ chặn lưu lượng bão và gửi SNMP trap), không phải `storm-control action shutdown`.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco Catalyst IOS XE Layer 2 Configuration Guide — Configuring Storm Control",
  },
  {
    id: "v2-q-4-7-c",
    objectiveCode: "4.7",
    domainId: "domain-4",
    lessonSlug: "4-7-bao-mat-layer-2-switch",
    isNewV2: true,
    question: "Kỹ sư triển khai **IPv6 RA Guard** trên Switch truy cập SW1 theo đoạn cấu hình dưới đây. Tuy nhiên sau khi áp xong, toàn bộ máy trạm IPv6 ở các cổng `Gi1/0/1-20` không còn tự nhận được địa chỉ SLAAC và mất IPv6 Default Gateway (dù Router hợp lệ vẫn đang gửi RA trên uplink `Gi1/0/24`). Lỗi nằm ở đâu?",
    codeSnippet: `ipv6 nd raguard policy HOST_ROLE
 device-role host
!
ipv6 nd raguard policy ROUTER_ROLE
 device-role router
!
interface range GigabitEthernet1/0/1 - 24
 ipv6 nd raguard attach-policy HOST_ROLE`,
    options: [
      {
        id: "A",
        text: "IPv6 RA Guard không tương thích với SLAAC nên bắt buộc phải chuyển toàn bộ mạng sang IPv6 tĩnh",
        explanation: "Sai! RA Guard được thiết kế để BẢO VỆ SLAAC khỏi Router giả mạo, hoạt động hoàn toàn tương thích khi cổng uplink gắn `device-role router`.",
      },
      {
        id: "B",
        text: "Cần gán `ROUTER_ROLE` lên tất cả 24 cổng để các máy trạm trao đổi RA với nhau",
        explanation: "Sai nghiêm trọng! Gán `device-role router` lên cổng máy trạm sẽ làm mất hoàn toàn khả năng chặn Rogue RA.",
      },
      {
        id: "C",
        text: "Lệnh `interface range GigabitEthernet1/0/1 - 24` đã gán nhầm chính sách `HOST_ROLE` (`device-role host`) lên cả cổng uplink `Gi1/0/24`, làm Switch chặn sạch các gói ICMPv6 Router Advertisement từ Router hợp lệ",
        explanation: "Chính xác! Cổng có `device-role host` sẽ hủy MỌI gói ICMPv6 RA đi vào. Cổng uplink `Gi1/0/24` nối tới Router thật bắt buộc phải gán `ROUTER_ROLE` (`device-role router`) để cho phép RA hợp lệ đi vào VLAN.",
      },
      {
        id: "D",
        text: "Chính sách `HOST_ROLE` thiếu dòng `ipv6 unicast-routing` bên trong nên chặn SLAAC",
        explanation: "Sai! Switch truy cập Layer 2 không cần bật `ipv6 unicast-routing` để chuyển tiếp khung ICMPv6 RA.",
      },
    ],
    correctId: "C",
    sourceNote: "RFC 6105 (IPv6 RA-Guard) & Cisco Catalyst IOS XE — Configuring IPv6 First-Hop Security RA Guard",
  },
  {
    id: "v2-q-4-7-d",
    objectiveCode: "4.7",
    domainId: "domain-4",
    lessonSlug: "4-7-bao-mat-layer-2-switch",
    isNewV2: true,
    question: "Ba cặp ghép nối giữa tính năng bảo mật Layer 2 trên Cisco IOS XE và loại tấn công mà nó trực tiếp ngăn chặn nào sau đây là CHÍNH XÁC? (Chọn 3 đáp án)",
    options: [
      {
        id: "A",
        text: "**Port Security** (`maximum`, `sticky`, `violation`) — ngăn chặn tấn công làm tràn bảng MAC (MAC Flooding / CAM Table Overflow) và cắm thiết bị trái phép vào cổng access",
        explanation: "Chính xác! Port Security giới hạn số lượng địa chỉ MAC được học trên mỗi cổng switch, chặn đứng MAC flooding và kiểm soát phần cứng truy cập.",
      },
      {
        id: "B",
        text: "**Storm Control** — kiểm tra nội dung gói DHCP Offer để chặn máy chủ Rogue DHCP trên các cổng access",
        explanation: "Sai! Chặn Rogue DHCP là chức năng của **DHCP Snooping**; Storm Control chỉ giám sát và giới hạn ngưỡng tỷ lệ lưu lượng bão Broadcast/Multicast/Unknown Unicast.",
      },
      {
        id: "C",
        text: "**IPv6 RA Guard** — ngăn chặn kẻ tấn công trong mạng LAN phát gói ICMPv6 Router Advertisement giả mạo nhằm chiếm quyền làm IPv6 Default Gateway",
        explanation: "Chính xác! RA Guard chặn các gói ICMPv6 RA phát ra từ các cổng access gắn vai trò `device-role host`.",
      },
      {
        id: "D",
        text: "**Dynamic ARP Inspection (DAI)** — ngăn chặn tấn công giả mạo ARP (ARP Spoofing / Man-in-the-Middle) bằng cách đối chiếu gói ARP trên cổng untrusted với DHCP Snooping Binding Table (hoặc ARP ACL tĩnh)",
        explanation: "Chính xác! DAI xác thực tính hợp lệ của cặp ánh xạ IP-MAC trong các gói ARP Request/Reply đến cổng untrusted.",
      },
      {
        id: "E",
        text: "**DHCP Snooping** — ngăn chặn trực tiếp các gói ICMPv6 Neighbor Advertisement giả mạo mà không cần tính năng bảo mật IPv6",
        explanation: "Sai! `ip dhcp snooping` bảo vệ giao thức IPv4 DHCP (UDP 67/68), không kiểm tra bản tin ICMPv6 NDP.",
      },
    ],
    correctId: "A",
    correctIds: ["A", "C", "D"],
    sourceNote: "Cisco Catalyst IOS XE Security Configuration Guide — Layer 2 First-Hop Security Suite",
  },
];

export const V2_BANK_D5_QUIZZES: QuizQuestion[] = [
  {
    id: "v2-q-5-1-a",
    objectiveCode: "5.1",
    domainId: "domain-5",
    lessonSlug: "5-1-vai-tro-agentic-ai-trong-netops",
    isNewV2: true,
    question: "Trong một sự cố mất kết nối chi nhánh, một hệ thống **Agentic AI** vận hành mạng không trả lời phỏng đoán ngay mà tự động gọi các công cụ chỉ-đọc (`get_ospf_neighbors`, `query_syslog`, `get_interface_counters`) trước khi kết luận nguyên nhân gốc. Lợi ích kỹ thuật lớn nhất của cơ chế gọi công cụ (Tool Calling) này là gì?",
    options: [
      {
        id: "A",
        text: "Gắn kết quá trình suy luận của AI với dữ liệu telemetry thời gian thực từ thiết bị mạng (grounding), giảm mạnh nguy cơ suy diễn sai hoặc ảo giác (hallucination)",
        explanation: "Chính xác! Thay vì trả lời dựa trên kiến thức tĩnh cũ, Tool Calling cho phép Agentic AI thu thập bằng chứng trực tiếp từ trạng thái mạng hiện tại rồi mới tổng hợp chẩn đoán.",
      },
      {
        id: "B",
        text: "Cho phép AI bỏ qua phân quyền xác thực SSH và AAA khi kết nối tới Router lõi",
        explanation: "Sai! Mọi lời gọi công cụ của Agentic AI vẫn bắt buộc đi qua xác thực, phân quyền tối thiểu (least privilege) và ghi nhật ký kiểm toán.",
      },
      {
        id: "C",
        text: "Tự động biên dịch lại hệ điều hành Cisco IOS XE trên Router mà không cần khởi động lại",
        explanation: "Sai! Gọi công cụ chẩn đoán chỉ thu thập telemetry và thực thi API/CLI hợp lệ, không biên dịch lại IOS XE.",
      },
      {
        id: "D",
        text: "Loại bỏ hoàn toàn nhu cầu cài đặt giao thức định tuyến OSPF hay Syslog trên Router",
        explanation: "Sai! Công cụ của Agentic AI dựa chính vào dữ liệu thực tế từ OSPF và Syslog để điều tra sự cố.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco CCNA 200-301 v2.0 Exam Topics (5.1) — Agentic AI Tool Use & Grounding in NetOps",
  },
  {
    id: "v2-q-5-1-b",
    objectiveCode: "5.1",
    domainId: "domain-5",
    lessonSlug: "5-1-vai-tro-agentic-ai-trong-netops",
    isNewV2: true,
    question: "Giữa giờ làm việc cao điểm, Agentic AI phát hiện tín hiệu quang thu (DOM Rx Power) trên một đường uplink Switch lõi đang suy giảm và đề xuất phương án chuyển hướng lưu lượng OSPF rồi tắt cổng cáp quang lỗi. Mức độ tự chủ (Autonomy) nào phù hợp nhất với thông lệ an toàn doanh nghiệp?",
    options: [
      {
        id: "A",
        text: "Chỉ cho phép AI gửi lại toàn bộ nhật ký thô chưa phân tích mà không được tổng hợp kế hoạch xử lý",
        explanation: "Sai! Làm vậy bỏ phí thế mạnh cốt lõi của Agentic AI trong việc tương quan telemetry và chuẩn bị bản vá kèm rollback cho kỹ sư duyệt.",
      },
      {
        id: "B",
        text: "Bán tự chủ kèm **Human-in-the-Loop (HITL)**: AI tự động thu thập chẩn đoán, đánh giá phạm vi ảnh hưởng, soạn sẵn thay đổi + kế hoạch rollback, và chờ kỹ sư mạng phê duyệt trước khi thực thi thay đổi lên thiết bị",
        explanation: "Chính xác! Mô hình HITL kết hợp tốc độ điều tra/lập kế hoạch của Agentic AI với thẩm định rủi ro và quyết định cuối cùng của kỹ sư mạng cho các thay đổi tác động cao trên production.",
      },
      {
        id: "C",
        text: "Tự chủ toàn phần không giám sát: AI tự sửa OSPF Cost và chạy `shutdown` ngay lập tức mà không thông báo cho đội NOC",
        explanation: "Sai! Can thiệp vào Switch lõi giữa giờ cao điểm có rủi ro ảnh hưởng diện rộng nếu AI đánh giá thiếu ngữ cảnh bảo trì hoặc đường dự phòng chưa sẵn sàng.",
      },
      {
        id: "D",
        text: "Tắt hoàn toàn Agentic AI và cấm AI đọc thông số công suất quang DOM",
        explanation: "Sai! Giám sát và phân tích chỉ-đọc giúp phát hiện suy hao quang sớm hơn nhiều so với kiểm tra thủ công; không cần tắt khâu điều tra.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco AI in Network Operations — Autonomy Levels & Human-in-the-Loop (HITL) Governance",
  },
  {
    id: "v2-q-5-1-c",
    objectiveCode: "5.1",
    domainId: "domain-5",
    lessonSlug: "5-1-vai-tro-agentic-ai-trong-netops",
    isNewV2: true,
    question: "Khi tích hợp một Agentic AI vào quy trình vận hành mạng doanh nghiệp (NetOps), ba rào chắn an toàn (Guardrails) nào là BẮT BUỘC phải thiết kế? (Chọn 3 đáp án)",
    options: [
      {
        id: "A",
        text: "Nhật ký kiểm toán bất biến (Audit Trail) ghi lại đầy đủ lời gọi công cụ, đề xuất của AI, danh tính người phê duyệt và bản diff cấu hình đã áp dụng",
        explanation: "Chính xác! Audit Trail đảm bảo khả năng truy vết, tuân thủ quy chuẩn (compliance) và phân tích hậu sự cố chính xác.",
      },
      {
        id: "B",
        text: "Tắt AAA Accounting và Syslog cho tài khoản của AI Agent để tránh tăng dung lượng tệp nhật ký",
        explanation: "Sai nghiêm trọng! Tắt ghi nhật ký tài khoản tự động hóa tạo điểm mù an ninh và vi phạm mọi chuẩn kiểm toán vận hành.",
      },
      {
        id: "C",
        text: "Phân quyền tối thiểu (Least-Privilege RBAC / Scoped API Tokens), tách biệt rõ tài khoản chỉ-đọc để điều tra với tài khoản ghi có kiểm soát",
        explanation: "Chính xác! Tách quyền Read-Only cho bước chẩn đoán giúp ngăn chặn mọi thao tác ghi ngoài ý muốn ngay cả khi AI gặp lỗi suy luận.",
      },
      {
        id: "D",
        text: "Kiểm chứng trước khi áp (staging / dry-run) kết hợp cơ chế khôi phục nhanh (Rollback checkpoint) và hậu kiểm trạng thái mạng sau thay đổi",
        explanation: "Chính xác! Mọi thay đổi tự động hoặc bán tự động phải được kiểm chứng trước và có đường lui an toàn nếu chỉ số mạng suy giảm.",
      },
      {
        id: "E",
        text: "Bỏ qua quy trình phê duyệt thay đổi (Change Management) cho mọi cấu hình ACL và định tuyến lõi để tối đa tốc độ phản ứng",
        explanation: "Sai! Thay đổi ACL và định tuyến lõi có mức rủi ro rất cao nên bắt buộc tuân thủ Change Management và cổng duyệt HITL.",
      },
    ],
    correctId: "A",
    correctIds: ["A", "C", "D"],
    sourceNote: "Cisco CCNA 200-301 v2.0 (5.1) — Enterprise Guardrails for Agentic AI in NetOps",
  },
  {
    id: "v2-q-5-2-a",
    objectiveCode: "5.2",
    domainId: "domain-5",
    lessonSlug: "5-2-thiet-ke-prompt-generative-ai-netops",
    isNewV2: true,
    question: "Kỹ sư cần dùng Generative AI trích xuất số lượng lỗi `CRC` và `input errors` từ một đoạn đầu ra `show interfaces` đã ẩn danh để đưa trực tiếp vào kịch bản tự động hóa Python phân tích. Chỉ dẫn **Output Format** nào dưới đây tốt nhất?",
    codeSnippet: `! Mục tiêu: Đưa đầu ra của LLM vào hàm json.loads() trong Python
! không bị lỗi cú pháp do lời chào hay giải thích thừa.`,
    options: [
      {
        id: "A",
        text: "\"Chỉ trả về duy nhất một mảng JSON hợp lệ (không kèm văn bản giải thích bên ngoài) với cấu trúc khóa cố định: `interface`, `status`, `input_errors`, `crc_errors`; nếu trường nào không xuất hiện trong dữ liệu đầu vào thì gán `null`, tuyệt đối không tự bịa số liệu.\"",
        explanation: "Chính xác! Định nghĩa lược đồ JSON chặt chẽ, cấm văn bản thừa ngoài JSON và chỉ dẫn gán `null` khi thiếu dữ liệu vừa giúp mã tự động parse tin cậy vừa hạn chế hallucination.",
      },
      {
        id: "B",
        text: "\"Xuất kết quả đẹp mắt theo ý bạn, nếu không thấy số CRC thì hãy tự ước lượng một con số hợp lý.\"",
        explanation: "Sai nghiêm trọng! Cho phép AI tự ước lượng số liệu thiếu sẽ trực tiếp sinh ra dữ liệu ảo (hallucination) làm sai lệch chẩn đoán mạng.",
      },
      {
        id: "C",
        text: "\"Không cần định dạng đầu ra vì mọi hệ thống Generative AI đều tự động xuất JSON chuẩn.\"",
        explanation: "Sai! Mặc định Generative AI xuất văn bản Markdown tự do kèm lời giải thích trừ khi được chỉ định rõ Output Format.",
      },
      {
        id: "D",
        text: "\"Hãy kể chi tiết bằng một đoạn văn dài xem cổng nào đang bị lỗi và gợi ý cách thay cáp.\"",
        explanation: "Sai! Văn xuôi tự do rất khó để kịch bản Python phân tích ổn định bằng `json.loads()`.",
      },
    ],
    correctId: "A",
    sourceNote: "Cisco CCNA 200-301 v2.0 (5.2) — Prompt Engineering: Output Format & Grounding Constraints",
  },
  {
    id: "v2-q-5-2-b",
    objectiveCode: "5.2",
    domainId: "domain-5",
    lessonSlug: "5-2-thiet-ke-prompt-generative-ai-netops",
    isNewV2: true,
    question: "Trước khi gửi cấu hình NAT/BGP hoặc nhật ký Firewall tới một công cụ Generative AI công cộng, kỹ sư thay thế các địa chỉ IP Public thật của công ty bằng các dải địa chỉ tài liệu chuẩn **RFC 5737** và che toàn bộ khóa bí mật như mẫu dưới đây. Bộ ba dải IPv4 nào được RFC 5737 dành riêng cho mục đích tài liệu/ẩn danh này?",
    codeSnippet: `! Trước khi làm sạch (TUYỆT ĐỐI KHÔNG GỬI):
! crypto isakmp key S3cr3tVPN!2026 address 118.69.xx.xx
!
! Sau khi ẩn danh (AN TOÀN theo Data Classification):
crypto isakmp key <REDACTED_PSK> address 203.0.113.10`,
    options: [
      {
        id: "A",
        text: "`127.0.0.0/8`, `169.254.0.0/16`, và `224.0.0.0/4`",
        explanation: "Sai! Lần lượt là Loopback, Link-Local (APIPA) và Multicast — dùng các dải này sẽ làm sai lệch logic phân tích định tuyến NAT/WAN.",
      },
      {
        id: "B",
        text: "`10.0.0.0/8`, `172.16.0.0/12`, và `192.168.0.0/16`",
        explanation: "Sai! Đây là các dải Private IPv4 thuộc **RFC 1918**, không phải dải tài liệu công cộng của RFC 5737.",
      },
      {
        id: "C",
        text: "`8.8.8.0/24`, `1.1.1.0/24`, và `9.9.9.0/24`",
        explanation: "Sai! Đây là các địa chỉ công cộng thật của các nhà cung cấp DNS (Google, Cloudflare, Quad9), không phải dải tài liệu RFC 5737.",
      },
      {
        id: "D",
        text: "`192.0.2.0/24` (TEST-NET-1), `198.51.100.0/24` (TEST-NET-2), và `203.0.113.0/24` (TEST-NET-3)",
        explanation: "Chính xác! RFC 5737 quy định đúng 3 dải IPv4 này cho tài liệu, kiểm thử và ví dụ kỹ thuật, giúp giữ nguyên logic định tuyến/NAT trong prompt mà không làm lộ IP thật của tổ chức.",
      },
    ],
    correctId: "D",
    sourceNote: "RFC 5737 (IPv4 Address Blocks Reserved for Documentation) & CCNA v2.0 Objective 5.2",
  },
  {
    id: "v2-q-5-2-c",
    objectiveCode: "5.2",
    domainId: "domain-5",
    lessonSlug: "5-2-thiet-ke-prompt-generative-ai-netops",
    isNewV2: true,
    question: "Một công cụ Generative AI đề xuất câu lệnh `ipv6 ospf auto-reference-band 40000` (một lệnh không tồn tại trên Cisco IOS XE) kèm lời khẳng định rất tự tin khi kỹ sư hỏi cách tinh chỉnh Cost OSPFv3. Quy trình xử lý ĐÚNG trước khi áp bất kỳ cấu hình nào do Generative AI sinh ra lên thiết bị mạng là gì?",
    options: [
      {
        id: "A",
        text: "Dán thẳng lên Router sản xuất vì câu lệnh có chứa cụm `ipv6 ospf` nên chắc chắn hợp lệ",
        explanation: "Sai! Mô hình ngôn ngữ lớn có thể sinh lệnh bịa đặt (hallucination) hoặc trộn cú pháp giữa các hệ điều hành khác nhau (IOS XE, NX-OS, ASA).",
      },
      {
        id: "B",
        text: "Coi đầu ra Generative AI là bản nháp chưa tin cậy: đối chiếu cú pháp với tài liệu chính thức của Cisco IOS XE (ví dụ lệnh đúng là `auto-cost reference-bandwidth 40000`), kiểm thử trong môi trường lab/sandbox hoặc chế độ `--check` trước khi phê duyệt triển khai production",
        explanation: "Chính xác! Luôn xác minh cú pháp, đối chiếu tài liệu hãng và kiểm thử trong lab/sandbox để loại trừ triệt để rủi ro ảo giác trước khi chạm vào mạng sản xuất.",
      },
      {
        id: "C",
        text: "Hỏi lại chính Generative AI đó \"bạn có chắc chắn 100% không?\" — nếu AI trả lời \"có\" thì áp thẳng lên Router lõi",
        explanation: "Sai! AI vẫn có thể tự tin khẳng định lại sai lầm (sycophancy/hallucination); việc xác minh bắt buộc thực hiện bằng tài liệu chính thức hoặc kiểm thử trên thiết bị lab.",
      },
      {
        id: "D",
        text: "Chỉ cần dùng nhiệt độ `temperature=1.0` để AI sinh câu lệnh sáng tạo hơn",
        explanation: "Sai! Tăng nhiệt độ (`temperature`) làm đầu ra ngẫu nhiên và dễ bịa lệnh hơn chứ không đảm bảo tính chính xác kỹ thuật.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco CCNA 200-301 v2.0 (5.2) — Mitigating Generative AI Hallucinations in NetOps",
  },
  {
    id: "v2-q-5-2-d",
    objectiveCode: "5.2",
    domainId: "domain-5",
    lessonSlug: "5-2-thiet-ke-prompt-generative-ai-netops",
    isNewV2: true,
    question: "Đọc đoạn prompt NetOps gửi tới dịch vụ Generative AI công cộng dưới đây. Hai nhận xét nào đánh giá CHÍNH XÁC chất lượng và tính an toàn của prompt này? (Chọn 2 đáp án)",
    codeSnippet: `[Prompt gửi tới Generative AI công cộng]
Bạn là kỹ sư mạng chuyên sâu về Cisco IOS XE 17.9.
Dưới đây là đầu ra \`show ip ospf interface\` và \`show ip ospf neighbor\` đã được ẩn danh
(mọi IP thật đã thay bằng dải RFC 5737 198.51.100.0/24, đã xóa hostname thật và mật khẩu).
Hãy phân tích nguyên nhân láng giềng OSPF bị kẹt ở trạng thái EXSTART và trả về một bảng Markdown
gồm 3 cột: Nguyên nhân gốc | Lệnh show xác minh | Lệnh khắc phục trên IOS XE.`,
    options: [
      {
        id: "A",
        text: "Prompt tuân thủ đúng **Data Classification** vì đã loại bỏ thông tin mật/tên định danh tổ chức và thay IP sản xuất bằng dải tài liệu RFC 5737 (`198.51.100.0/24`)",
        explanation: "Chính xác! Dữ liệu nhạy cảm đã được làm sạch trước khi rời khỏi nội bộ doanh nghiệp lên hệ thống AI công cộng.",
      },
      {
        id: "B",
        text: "Nhờ nêu rõ phiên bản `Cisco IOS XE 17.9`, kỹ sư có thể bỏ qua bước kiểm thử trên lab vì kết quả đảm bảo chính xác 100%",
        explanation: "Sai! Chỉ định đúng phiên bản OS giúp giảm sai lệch nhưng không bao giờ đảm bảo 0% hallucination; vẫn phải kiểm chứng trước khi áp dụng.",
      },
      {
        id: "C",
        text: "Việc yêu cầu xuất bảng Markdown sẽ khiến Generative AI tự động SSH vào Router để chạy lệnh xác minh",
        explanation: "Sai! Generative AI công cộng chỉ xử lý văn bản đầu vào và sinh văn bản đầu ra, không có quyền kết nối SSH vào mạng nội bộ.",
      },
      {
        id: "D",
        text: "Prompt này vi phạm Data Classification vì chứa từ khóa `EXSTART` là thông tin mật nội bộ",
        explanation: "Sai! `EXSTART` là tên trạng thái tiêu chuẩn công khai của giao thức OSPF (RFC 2328), không phải dữ liệu bí mật của doanh nghiệp.",
      },
      {
        id: "E",
        text: "Prompt đáp ứng tốt **Persona** (`Cisco IOS XE 17.9`), **Instructions** (chẩn đoán kẹt `EXSTART`) và **Output Format** (bảng Markdown 3 cột cụ thể), giúp đầu ra bám sát nền tảng và dễ kiểm tra",
        explanation: "Chính xác! Bối cảnh nền tảng IOS XE 17.9, nhiệm vụ rõ ràng và cấu trúc bảng 3 cột giúp hạn chế lệch cú pháp OS và dễ thẩm định.",
      },
    ],
    correctId: "A",
    correctIds: ["A", "E"],
    sourceNote: "Cisco CCNA 200-301 v2.0 (5.2) — Prompt Components: Persona, Data Classification, Instructions, Output Format",
  },
  {
    id: "v2-q-5-3-a",
    objectiveCode: "5.3",
    domainId: "domain-5",
    lessonSlug: "5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac",
    isNewV2: true,
    question: "Một chuỗi bán lẻ có 150 cửa hàng nhỏ trên toàn quốc, không có nhân viên IT trực tại chỗ. Họ muốn cắm Switch và Access Point vào đường Internet là thiết bị tự động kết nối bảo mật (HTTPS/TLS) về bảng điều khiển đám mây do nhà cung cấp vận hành để tải cấu hình mẫu và cập nhật phần mềm (Zero-Touch Provisioning). Mô hình quản trị mạng nào phù hợp nhất?",
    options: [
      {
        id: "A",
        text: "Device-based management (cấu hình từng thiết bị qua CLI SSH hoặc Console)",
        explanation: "Sai! Quản trị từng thiết bị bằng CLI đòi hỏi thao tác thủ công trên hàng trăm hộp, không đáp ứng được triển khai Zero-Touch không cần IT tại chỗ.",
      },
      {
        id: "B",
        text: "Quản trị bằng tệp cấu hình sao chép thủ công qua ổ USB tại từng cửa hàng",
        explanation: "Sai! Cắm USB thủ công yêu cầu nhân lực tại chỗ và khó cập nhật đồng bộ.",
      },
      {
        id: "C",
        text: "Cloud-based management (quản trị tập trung trên nền tảng đám mây, ví dụ Cisco Meraki Dashboard)",
        explanation: "Chính xác! Cloud-based management loại bỏ nhu cầu vận hành máy chủ Controller tại chỗ, hỗ trợ Zero-Touch Provisioning qua kết nối đám mây mã hóa, lý tưởng cho hệ thống phân tán nhiều chi nhánh.",
      },
      {
        id: "D",
        text: "Quản trị thuần túy bằng SNMPv2c Trap không cần giao diện cấu hình",
        explanation: "Sai! SNMP chủ yếu dùng để giám sát (monitoring), không phải kiến trúc triển khai cấu hình Zero-Touch cho 150 cửa hàng.",
      },
    ],
    correctId: "C",
    sourceNote: "Cisco CCNA 200-301 v2.0 (5.3) — Cloud-Based vs On-Premises Network Management",
  },
  {
    id: "v2-q-5-3-b",
    objectiveCode: "5.3",
    domainId: "domain-5",
    lessonSlug: "5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac",
    isNewV2: true,
    question: "Hạn chế lớn nhất của mô hình **Device-based management** (quản trị độc lập từng thiết bị qua CLI/WebUI) so với mô hình **Controller-based (SDN)** khi mạng doanh nghiệp mở rộng lên hàng trăm Switch và Access Point là gì?",
    options: [
      {
        id: "A",
        text: "Device-based bắt buộc toàn bộ lưu lượng người dùng phải đi qua bộ điều khiển trung tâm nên gây nghẽn cổ chai",
        explanation: "Sai! Ở mô hình Device-based không hề có bộ điều khiển trung tâm; dữ liệu vẫn chuyển mạch cục bộ trên từng thiết bị.",
      },
      {
        id: "B",
        text: "Controller-based xóa bỏ hoàn toàn phần cứng Switch vật lý trong tủ mạng",
        explanation: "Sai! Mạng SDN/Controller-based vẫn dùng Switch/Router/AP vật lý để chuyển tiếp khung/gói tin ở Data Plane.",
      },
      {
        id: "C",
        text: "Device-based không hỗ trợ giao thức định tuyến OSPFv2 và VLAN 802.1Q",
        explanation: "Sai! Thiết bị quản trị truyền thống hỗ trợ đầy đủ OSPF và 802.1Q.",
      },
      {
        id: "D",
        text: "Mỗi thiết bị vận hành một mặt phẳng quản trị/điều khiển tách biệt nên cấu hình lặp lại thủ công tốn nhiều công sức, rất dễ phát sinh lệch cấu hình (configuration drift) và thiếu tầm nhìn chính sách đồng nhất toàn mạng",
        explanation: "Chính xác! Khi quy mô tăng lên hàng trăm thiết bị, thao tác hộp-theo-hộp làm tăng sai sót con người và configuration drift; kiến trúc Controller-based tập trung hóa chính sách, tự động đồng bộ qua Southbound API và giám sát đảm bảo (assurance) xuyên suốt.",
      },
    ],
    correctId: "D",
    sourceNote: "Cisco Catalyst Center Architecture & CCNA 200-301 v2.0 (5.3) — Device-Based vs Controller-Based",
  },
  {
    id: "v2-q-5-3-c",
    objectiveCode: "5.3",
    domainId: "domain-5",
    lessonSlug: "5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac",
    isNewV2: true,
    question: "Hai phát biểu nào mô tả CHÍNH XÁC mô hình **Automation-based** và **Infrastructure as Code (IaC)** trong quản trị mạng hiện đại? (Chọn 2 đáp án)",
    options: [
      {
        id: "A",
        text: "Device-based management qua SSH thủ công luôn đảm bảo không bao giờ xảy ra configuration drift trên 500 Switch",
        explanation: "Sai! Chỉnh sửa thủ công từng thiết bị chính là nguyên nhân hàng đầu gây ra configuration drift.",
      },
      {
        id: "B",
        text: "Automation-based management sử dụng kịch bản hoặc công cụ tự động (như Ansible, Python/NETCONF/RESTCONF) để đẩy tác vụ đồng loạt lên nhiều thiết bị, giảm thiểu sai sót gõ lệnh thủ công",
        explanation: "Chính xác! Tự động hóa biến các tác vụ lặp lại (backup, kiểm tra tuân thủ, cấp phát VLAN) thành quy trình lập trình nhất quán, nhanh và ít lỗi.",
      },
      {
        id: "C",
        text: "IaC bắt buộc kỹ sư phải cắm cáp Console RS-232 trực tiếp vào từng thiết bị mới đẩy được tệp mã cấu hình",
        explanation: "Sai! IaC triển khai từ xa qua API (RESTCONF/NETCONF) hoặc SSH (Ansible), không dùng cáp Console vật lý.",
      },
      {
        id: "D",
        text: "Cloud-based management yêu cầu khách hàng tự mua máy chủ vật lý đặt trong phòng server nội bộ để cài đặt và tự vá lỗi phần mềm Controller",
        explanation: "Sai! Mô hình phải tự cài đặt và vận hành máy chủ Controller tại chỗ là on-premises Controller-based; Cloud-based do nhà cung cấp vận hành trên đám mây.",
      },
      {
        id: "E",
        text: "Infrastructure as Code (IaC) định nghĩa trạng thái mạng mong muốn bằng các tệp mã khai báo (YAML/JSON/HCL) lưu trong hệ thống quản lý phiên bản Git làm Single Source of Truth, cho phép duyệt thay đổi và tái lập nhất quán",
        explanation: "Chính xác! Git + mã khai báo + quy trình kiểm duyệt Pull Request/CI-CD là nền tảng của IaC giúp kiểm soát phiên bản và chống lệch cấu hình.",
      },
    ],
    correctId: "B",
    correctIds: ["B", "E"],
    sourceNote: "Cisco DevNet & CCNA 200-301 v2.0 (5.3) — Automation-Based Management & IaC",
  },
  {
    id: "v2-q-5-4-a",
    objectiveCode: "5.4",
    domainId: "domain-5",
    lessonSlug: "5-4-giam-sat-mang-voi-snmp",
    question: "Trong hệ thống giám sát SNMP, cơ sở dữ liệu phân cấp định nghĩa cấu trúc các biến quản lý trên thiết bị (như bộ đếm byte vào cổng `ifInOctets` mang định danh số `1.3.6.1.2.1.2.2.1.10.1`) được gọi là gì, và bản tin nào của SNMPv2c/v3 cho phép NMS đọc cả một bảng lớn trong ít vòng hỏi đáp hơn hẳn so với `GetNextRequest`?",
    codeSnippet: `iso(1).org(3).dod(6).internet(1).mgmt(2).mib-2(1).interfaces(2).ifTable(2).ifEntry(1).ifInOctets(10).1
OID: 1.3.6.1.2.1.2.2.1.10.1  (Counter32: số byte đi vào interface index 1)`,
    options: [
      {
        id: "A",
        text: "Cơ sở dữ liệu là **MIB** (Management Information Base), định danh số là **OID** (Object Identifier), và bản tin tối ưu đọc bảng lớn là **GetBulkRequest**",
        explanation: "Chính xác! MIB là cấu trúc cây mô tả các đối tượng quản lý, mỗi đối tượng có một OID duy nhất, và `GetBulkRequest` (bổ sung từ SNMPv2c/v3) giúp truy xuất hàng loạt mục trong một lần gọi thay vì lặp `GetNextRequest` từng dòng.",
      },
      {
        id: "B",
        text: "Cơ sở dữ liệu là **LSDB**, định danh số là **Router ID**, và bản tin đọc bảng lớn là **Trap**",
        explanation: "Sai! LSDB và Router ID thuộc giao thức định tuyến OSPF, còn Trap là thông báo sự kiện bất đồng bộ từ Agent gửi lên NMS.",
      },
      {
        id: "C",
        text: "Cơ sở dữ liệu là **MIB**, và bản tin tối ưu đọc toàn bộ bảng là **SNMP Inform**",
        explanation: "Sai! `Inform` là thông báo sự kiện do Agent gửi lên NMS có xác nhận ACK, không phải lệnh Polling từ Manager xuống Agent.",
      },
      {
        id: "D",
        text: "Cơ sở dữ liệu là **OID**, định danh số là **MIB**, và bản tin đọc bảng lớn là **SetRequest**",
        explanation: "Sai! Đảo ngược giữa MIB và OID, đồng thời `SetRequest` dùng để GHI thay đổi giá trị biến chứ không phải đọc bảng.",
      },
    ],
    correctId: "A",
    sourceNote: "RFC 3416 (SNMP Protocol Operations) & Cisco IOS XE Network Management — SNMP MIB/OID",
  },
  {
    id: "v2-q-5-4-b",
    objectiveCode: "5.4",
    domainId: "domain-5",
    lessonSlug: "5-4-giam-sat-mang-voi-snmp",
    question: "Cả **SNMP Trap** và **SNMP Inform** đều do SNMP Agent trên Router/Switch chủ động gửi tới máy chủ NMS trên cổng **UDP 162** khi xảy ra sự kiện (như đứt cổng `linkDown`). Điểm khác biệt vận hành cốt lõi giữa hai cơ chế này là gì?",
    options: [
      {
        id: "A",
        text: "SNMP Inform dùng để NMS thay đổi cấu hình Router, còn SNMP Trap chỉ dùng để đọc CPU",
        explanation: "Sai! Cả hai đều là cơ chế thông báo sự kiện (notification) từ Agent gửi lên Manager; ghi cấu hình là `SetRequest`.",
      },
      {
        id: "B",
        text: "SNMP Trap chỉ hỗ trợ SNMPv3, còn SNMP Inform chỉ tồn tại trên SNMPv1",
        explanation: "Sai ngược! SNMPv1 chỉ có Trap; Inform được giới thiệu từ SNMPv2c và hỗ trợ đầy đủ trên SNMPv3.",
      },
      {
        id: "C",
        text: "SNMP Inform yêu cầu máy chủ NMS gửi lại gói xác nhận (**Response ACK**) và Agent sẽ gửi lại nếu mất gói (tin cậy hơn, tốn tài nguyên đệm hơn); còn SNMP Trap gửi một chiều không yêu cầu ACK",
        explanation: "Chính xác! Do chạy trên UDP, Trap có thể bị rơi trên mạng mà Agent không biết; Inform (từ SNMPv2c/v3) bổ sung cơ chế ACK tầng ứng dụng và cơ chế phát lại để đảm bảo cảnh báo quan trọng đến tay NMS.",
      },
      {
        id: "D",
        text: "SNMP Trap chạy trên TCP 162 nên tin cậy hơn, còn SNMP Inform chạy trên UDP 161 không cần xác nhận",
        explanation: "Sai! Cả Trap và Inform đều chạy trên **UDP port 162**.",
      },
    ],
    correctId: "C",
    sourceNote: "Cisco IOS XE Network Management Configuration Guide — SNMP Traps vs SNMP Informs",
  },
  {
    id: "v2-q-5-4-c",
    objectiveCode: "5.4",
    domainId: "domain-5",
    lessonSlug: "5-4-giam-sat-mang-voi-snmp",
    question: "Quan sát đoạn cấu hình SNMPv3 trên Router Cisco IOS XE bên dưới. Tài khoản `mon_agent` đang chạy ở cấp độ bảo mật nào, sử dụng thuật toán bảo vệ gì và có quyền đọc/ghi ra sao?",
    codeSnippet: `snmp-server view VIEW_STD iso included
snmp-server group OPS_RO v3 priv read VIEW_STD
snmp-server user mon_agent OPS_RO v3 auth sha S3cureAuth#1 priv aes 128 S3curePriv#2`,
    options: [
      {
        id: "A",
        text: "Cấp độ `authPriv` — vừa xác thực toàn vẹn bằng **SHA**, vừa mã hóa nội dung bằng **AES-128**, và chỉ có quyền **Read-Only** (`read VIEW_STD`)",
        explanation: "Chính xác! Nhóm `OPS_RO` yêu cầu mức `v3 priv` (tức `authPriv`), tài khoản `mon_agent` dùng SHA cho Authentication và AES-128 cho Privacy, và chỉ gắn `read VIEW_STD` (không có quyền `write`).",
      },
      {
        id: "B",
        text: "Cấp độ `authNoPriv` — chỉ xác thực SHA, không mã hóa, quyền Read-Write",
        explanation: "Sai! Cấu hình có đủ cả `priv` ở dòng group lẫn `priv aes 128` ở dòng user, và dòng group chỉ khai báo `read VIEW_STD` (không có `write`).",
      },
      {
        id: "C",
        text: "Cấp độ `noAuthNoPriv` — truyền chữ rõ giống SNMPv2c, quyền Read-Only",
        explanation: "Sai! `v3 priv` kèm `auth sha` và `priv aes 128` là mức bảo mật cao nhất của SNMPv3, hoàn toàn không truyền chữ rõ.",
      },
      {
        id: "D",
        text: "Cấp độ `authPriv` — xác thực AES-128, mã hóa SHA, và mặc định có quyền Read-Write toàn bộ MIB",
        explanation: "Sai! Bị đảo ngược vai trò SHA (hàm băm xác thực) với AES-128 (thuật toán mã hóa), và không có quyền Read-Write khi thiếu tham số `write`.",
      },
    ],
    correctId: "A",
    sourceNote: "RFC 3414 (SNMPv3 USM) & Cisco IOS XE — Configuring SNMPv3 Security Levels",
  },
  {
    id: "v2-q-5-5-a",
    objectiveCode: "5.5",
    domainId: "domain-5",
    lessonSlug: "5-5-tu-dong-hoa-mang-voi-ansible",
    isNewV2: true,
    question: "Trong tệp Ansible Inventory dưới đây dành cho nhóm Router Cisco IOS XE, vì sao kỹ sư phải khai báo `ansible_connection: ansible.netcommon.network_cli` thay vì để kiểu kết nối SSH mặc định dành cho máy chủ Linux?",
    codeSnippet: `all:
  children:
    branch_routers:
      hosts:
        r1-hcm:
          ansible_host: 192.0.2.11
        r2-hn:
          ansible_host: 192.0.2.12
      vars:
        ansible_network_os: cisco.ios.ios
        ansible_connection: ansible.netcommon.network_cli`,
    options: [
      {
        id: "A",
        text: "Vì biến `ansible_host` không thể sử dụng nếu không khai báo `network_cli`",
        explanation: "Sai! `ansible_host` là biến tiêu chuẩn chỉ định IP/hostname kết nối dùng được cho mọi loại thiết bị và plugin kết nối.",
      },
      {
        id: "B",
        text: "Vì `network_cli` tự động cài đặt phần mềm Ansible Agent lên bộ nhớ flash của từng Router",
        explanation: "Sai! Ansible hoàn toàn **Agentless** — không bao giờ cài phần mềm đại lý lên Router hay Switch.",
      },
      {
        id: "C",
        text: "Vì kiểu SSH Linux mặc định sao chép và thực thi mã Python trực tiếp trên máy đích, trong khi Router Cisco IOS XE không chạy module Python theo cách đó; `network_cli` thực thi module trên **Control Node** và gửi/nhận lệnh qua phiên CLI SSH duy trì liên tục tới Router",
        explanation: "Chính xác! Thiết bị mạng IOS XE không phải máy chủ Linux tiêu chuẩn; plugin `ansible.netcommon.network_cli` chạy mã Python ngay trên Control Node và tương tác CLI với thiết bị qua kênh SSH bảo mật (TCP 22).",
      },
      {
        id: "D",
        text: "Vì `network_cli` chuyển giao thức kết nối từ SSH sang Telnet cổng 23 để chạy nhanh hơn",
        explanation: "Sai! `network_cli` sử dụng kết nối mã hóa SSH (TCP 22), không chuyển sang Telnet.",
      },
    ],
    correctId: "C",
    sourceNote: "Ansible Network Automation Docs — network_cli Connection Plugin & cisco.ios Collection",
  },
  {
    id: "v2-q-5-5-b",
    objectiveCode: "5.5",
    domainId: "domain-5",
    lessonSlug: "5-5-tu-dong-hoa-mang-voi-ansible",
    isNewV2: true,
    question: "Kỹ sư chạy Playbook Ansible bên dưới hai lần liên tiếp vào Router `R1`. Lần chạy 1 báo `ok=2 changed=1`, nhưng lần chạy 2 báo `ok=2 changed=0` như kết quả `PLAY RECAP`. Con số `changed=0` ở lần chạy thứ 2 minh họa trực tiếp tính chất cốt lõi nào của Ansible?",
    codeSnippet: `- name: Dong bo may chu NTP doanh nghiep
  hosts: branch_routers
  gather_facts: false
  tasks:
    - name: Dam bao dong cau hinh NTP ton tai
      cisco.ios.ios_config:
        lines:
          - ntp server 198.51.100.123

# Ket qua lan chay thu 2:
# PLAY RECAP ********************************************************
# r1-hcm : ok=2    changed=0    unreachable=0    failed=0`,
    options: [
      {
        id: "A",
        text: "Lỗi kết nối SSH khiến Ansible không đăng nhập được vào `r1-hcm` ở lần chạy 2",
        explanation: "Sai! Nếu lỗi SSH thì cột `unreachable` hoặc `failed` sẽ tăng lên 1; ở đây `ok=2` và `unreachable=0 failed=0` chứng tỏ kết nối thành công hoàn toàn.",
      },
      {
        id: "B",
        text: "Tính **lũy đẳng (Idempotency)**: `cisco.ios.ios_config` đối chiếu `running-config` của Router, thấy dòng `ntp server 198.51.100.123` đã tồn tại đúng trạng thái mong muốn nên không đẩy lại thay đổi thừa",
        explanation: "Chính xác! Tính lũy đẳng (Idempotency) đảm bảo chạy lặp lại Playbook nhiều lần luôn hội tụ về đúng trạng thái mong muốn mà không tạo ra thay đổi trùng lặp hay rủi ro không cần thiết (`changed=0`).",
      },
      {
        id: "C",
        text: "Router đã từ chối dòng lệnh `ntp server` vì cú pháp sai",
        explanation: "Sai! Nếu IOS XE báo lỗi cú pháp lệnh thì tác vụ sẽ trả `failed=1`, không phải `ok=2 changed=0`.",
      },
      {
        id: "D",
        text: "Thuộc tính `gather_facts: false` đã vô hiệu hóa toàn bộ các task bên dưới",
        explanation: "Sai! `gather_facts: false` chỉ tắt bước thu thập thông tin hệ thống mặc định ban đầu (vốn dành cho Linux) để Playbook mạng chạy nhanh hơn; các task trong `tasks:` vẫn chạy bình thường.",
      },
    ],
    correctId: "B",
    sourceNote: "Ansible Documentation — Idempotency & cisco.ios.ios_config Module Behavior",
  },
  {
    id: "v2-q-5-5-c",
    objectiveCode: "5.5",
    domainId: "domain-5",
    lessonSlug: "5-5-tu-dong-hoa-mang-voi-ansible",
    isNewV2: true,
    question: "Kỹ sư chạy Playbook dưới đây kèm hai cờ `ansible-playbook -i inventory.yml uplink.yml --check --diff`. Kết quả thực tế trên Router `r1-hcm` sau khi lệnh kết thúc sẽ là gì?",
    codeSnippet: `- name: Cap nhat mo ta cong uplink
  hosts: r1-hcm
  gather_facts: false
  tasks:
    - name: Gan description cho GigabitEthernet0/1
      cisco.ios.ios_config:
        parents: interface GigabitEthernet0/1
        lines:
          - description UPLINK-CORE-SW1
        save_when: modified`,
    options: [
      {
        id: "A",
        text: "Từ khóa `save_when: modified` ghi đè cờ `--check`, ép Router vẫn áp dụng thay đổi và chạy `write memory`",
        explanation: "Sai! `--check` có hiệu lực toàn cục cho phiên chạy dry-run nên không đẩy cấu hình và cũng không lưu NVRAM.",
      },
      {
        id: "B",
        text: "Ansible ghi dòng `description UPLINK-CORE-SW1` vào `running-config` nhưng không lưu vào `startup-config`",
        explanation: "Sai! Trong chế độ `--check`, Ansible không sửa cả `running-config` lẫn `startup-config`.",
      },
      {
        id: "C",
        text: "Ansible kết nối mô phỏng (dry-run), in ra phần khác biệt cấu hình (`diff`) dự kiến sẽ thêm vào dưới `interface GigabitEthernet0/1`, nhưng **KHÔNG** thay đổi `running-config` hay lưu `startup-config` trên Router",
        explanation: "Chính xác! Cờ `--check` chạy chế độ mô phỏng an toàn (dry-run) và `--diff` hiển thị chính xác dòng nào sẽ được thêm/sửa nếu chạy thật, không hề ghi thay đổi lên thiết bị mạng.",
      },
      {
        id: "D",
        text: "Thuộc tính `parents:` báo lỗi vì `cisco.ios.ios_config` chỉ hỗ trợ lệnh ở Global Configuration Mode",
        explanation: "Sai! Chính thuộc tính `parents: interface GigabitEthernet0/1` là cú pháp chuẩn để `ios_config` đi vào Interface Sub-mode trước khi cấu hình các dòng trong `lines:`.",
      },
    ],
    correctId: "C",
    sourceNote: "Ansible Documentation — Validating Tasks with Check Mode (--check) & Diff Mode (--diff)",
  },
  {
    id: "v2-q-5-5-d",
    objectiveCode: "5.5",
    domainId: "domain-5",
    lessonSlug: "5-5-tu-dong-hoa-mang-voi-ansible",
    isNewV2: true,
    question: "Xem Playbook Ansible thu thập trạng thái OSPF trên 20 Router Cisco IOS XE bên dưới. Hai nhận định nào sau đây là CHÍNH XÁC? (Chọn 2 đáp án)",
    codeSnippet: `- name: Kiem tra lang gieng OSPF tren toan mang
  hosts: core_routers
  gather_facts: false
  tasks:
    - name: Chay lenh show ip ospf neighbor
      cisco.ios.ios_command:
        commands:
          - show ip ospf neighbor
      register: ospf_out

    - name: In ket qua ra man hinh
      ansible.builtin.debug:
        var: ospf_out.stdout_lines`,
    options: [
      {
        id: "A",
        text: "Playbook Ansible bắt buộc viết bằng ngôn ngữ XML chứ không phải YAML",
        explanation: "Sai! Playbook Ansible viết bằng **YAML** (sử dụng thụt lề dấu cách rõ ràng như đoạn mã phía trên).",
      },
      {
        id: "B",
        text: "Mỗi Router trong nhóm `core_routers` bắt buộc phải tự kết nối ngược lên Control Node để kéo Playbook về (Pull-based)",
        explanation: "Sai! Ansible vận hành theo kiến trúc **Push-based** từ Control Node đẩy xuống các thiết bị trong Inventory.",
      },
      {
        id: "C",
        text: "Module `cisco.ios.ios_command` tự động vào Global Configuration Mode (`configure terminal`) để chỉnh sửa ACL và định tuyến",
        explanation: "Sai! `cisco.ios.ios_command` chỉ chạy các lệnh ở mức EXEC (như `show`, `ping`); để đẩy cấu hình phải dùng `cisco.ios.ios_config` hoặc các Resource Modules (như `cisco.ios.ios_acls`).",
      },
      {
        id: "D",
        text: "Từ khóa `register: ospf_out` lưu lại dữ liệu trả về của lệnh `show ip ospf neighbor` vào biến trong bộ nhớ phiên chạy để tác vụ kế tiếp (`ansible.builtin.debug` hoặc xuất báo cáo) xử lý tiếp",
        explanation: "Chính xác! `register:` là cơ chế chuẩn để truyền kết quả đầu ra (`stdout`, `stdout_lines`) giữa các tác vụ trong Playbook.",
      },
      {
        id: "E",
        text: "Ansible chỉ cần cài đặt Python và bộ Ansible trên **Control Node** (Linux/macOS/WSL); 20 Router Cisco IOS XE mục tiêu chỉ cần bật SSH và hoàn toàn không cài thêm phần mềm đại lý (agentless)",
        explanation: "Chính xác! Kiến trúc Agentless + Push-based giúp triển khai nhanh trên thiết bị mạng Cisco vốn không cài được agent tùy ý.",
      },
    ],
    correctId: "D",
    correctIds: ["D", "E"],
    sourceNote: "Ansible cisco.ios Collection Docs — ios_command Module & Registering Variables",
  },
  {
    id: "v2-q-5-6-a",
    objectiveCode: "5.6",
    domainId: "domain-5",
    lessonSlug: "5-6-doc-hieu-syslog-severity-va-facility",
    question: "Quan sát 3 bản tin Syslog ghi nhận trên Router Cisco IOS XE dưới đây. Bản tin nào có mức độ nghiêm trọng (Severity) CAO NHẤT và dấu chấm (`.`) đứng ngay trước mốc thời gian `.Jun 04` biểu thị điều gì?",
    codeSnippet: `.Jun 04 14:22:09.512: %OSPF-5-ADJCHG: Process 1, Nbr 2.2.2.2 on Gi0/1 from FULL to DOWN
.Jun 04 14:22:10.004: %LINEPROTO-5-UPDOWN: Line protocol on Interface Gi0/1, changed state to down
.Jun 04 14:22:11.120: %SYS-2-MALLOCFAIL: Memory allocation of 65536 bytes failed`,
    options: [
      {
        id: "A",
        text: "`%SYS-2-MALLOCFAIL` có mức `2` = Warnings, còn dấu `.` biểu thị múi giờ UTC+0",
        explanation: "Sai! Mức `2` là **Critical** (mức `4` mới là Warnings), và dấu `.` chỉ trạng thái mất đồng bộ NTP chứ không phải ký hiệu múi giờ.",
      },
      {
        id: "B",
        text: "`%OSPF-5-ADJCHG` nghiêm trọng nhất vì số `5` lớn hơn số `2`, và dấu `.` báo hiệu đồng hồ đang đồng bộ chính xác với máy chủ NTP",
        explanation: "Sai cả hai ý! Trong Syslog, số CÀNG NHỎ càng nghiêm trọng (`2` nặng hơn `5`), và dấu `.` nghĩa là mất đồng bộ NTP hiện tại (đồng bộ chuẩn thì không có ký tự tiền tố).",
      },
      {
        id: "C",
        text: "Cả 3 bản tin đều có cùng mức độ nghiêm trọng vì cùng thuộc Facility `SYS`",
        explanation: "Sai! Ba bản tin có 3 Facility khác nhau (`OSPF`, `LINEPROTO`, `SYS`) và hai mức Severity khác nhau (`5` và `2`).",
      },
      {
        id: "D",
        text: "`%SYS-2-MALLOCFAIL` nghiêm trọng nhất (Severity `2` = **Critical**, nặng hơn mức `5` = Notifications), và dấu `.` cho biết đồng hồ từng được cấu hình/đồng bộ trước đó nhưng **hiện tại không còn đồng bộ với nguồn NTP**",
        explanation: "Chính xác! Mức `2` (Critical) nghiêm trọng hơn nhiều so với mức `5` (Notifications). Tiền tố thời gian trên IOS XE gồm: không dấu = đã đồng bộ NTP; `.` = thời gian từng có thẩm quyền nhưng hiện mất đồng bộ NTP; `*` = đồng hồ chưa bao giờ đồng bộ NTP.",
      },
    ],
    correctId: "D",
    sourceNote: "RFC 5424 & Cisco IOS XE System Management Configuration Guide — Syslog Timestamps & Severities",
  },
  {
    id: "v2-q-5-6-b",
    objectiveCode: "5.6",
    domainId: "domain-5",
    lessonSlug: "5-6-doc-hieu-syslog-severity-va-facility",
    question: "Kỹ sư kết nối **SSH** từ xa vào Router R1 và gõ `debug ip ospf adj` để theo dõi quá trình bắt tay OSPF, nhưng màn hình SSH hoàn toàn im lặng không in bất kỳ bản tin debug nào dù `show logging` hiển thị như bên dưới. Kỹ sư cần chạy câu lệnh nào ở Privileged EXEC Mode để nhìn thấy Syslog trực tiếp trên phiên SSH hiện tại?",
    codeSnippet: `R1# show logging | include logging:
Syslog logging: enabled (0 messages dropped)
    Console logging: level debugging, 184 messages logged
    Monitor logging: level debugging, 184 messages logged
    Buffer logging:  level informational, 42 messages logged`,
    options: [
      {
        id: "A",
        text: "logging console debugging",
        explanation: "Sai! `logging console` chỉ áp dụng cho cổng cáp Console vật lý, không hiển thị log lên phiên SSH/VTY từ xa.",
      },
      {
        id: "B",
        text: "terminal monitor",
        explanation: "Chính xác! Trên phiên quản trị từ xa (VTY/SSH), hiển thị Syslog trực tiếp bị TẮT mặc định dù `Monitor logging` đã ở mức `debugging`. Phải gõ `terminal monitor` trong Privileged EXEC Mode để bật hiển thị cho phiên hiện tại (và `terminal no monitor` để tắt).",
      },
      {
        id: "C",
        text: "service timestamps log uptime",
        explanation: "Sai! Lệnh này chỉ đổi định dạng dấu thời gian của bản tin Syslog, không bật hiển thị trên phiên VTY.",
      },
      {
        id: "D",
        text: "logging trap debugging",
        explanation: "Sai! `logging trap` chỉ điều khiển mức log gửi ra Syslog Server bên ngoài (`logging host`), không in log lên cửa sổ SSH của kỹ sư.",
      },
    ],
    correctId: "B",
    sourceNote: "Cisco IOS XE System Management Command Reference — terminal monitor & Monitor Logging",
  },
  {
    id: "v2-q-5-6-c",
    objectiveCode: "5.6",
    domainId: "domain-5",
    lessonSlug: "5-6-doc-hieu-syslog-severity-va-facility",
    question: "Hai phát biểu nào mô tả CHÍNH XÁC cơ chế hoạt động và cấu hình Syslog trên thiết bị mạng Cisco IOS XE? (Chọn 2 đáp án)",
    options: [
      {
        id: "A",
        text: "Cấu hình `logging buffered 32768 informational` lưu các bản tin có mức Severity từ **0 đến 6** (Emergencies tới Informational) vào bộ đệm RAM cục bộ và loại bỏ mức 7 (Debugging)",
        explanation: "Chính xác! Bộ lọc mức Syslog luôn thu nạp mức được chọn (`6 = informational`) và tất cả các mức nghiêm trọng hơn (`0–5`), lưu trong RAM và xem lại bằng `show logging`.",
      },
      {
        id: "B",
        text: "Các bản tin lưu bởi `logging buffered` được ghi trực tiếp vào NVRAM nên vẫn còn nguyên vẹn sau khi Router mất điện hoặc `reload`",
        explanation: "Sai! Bộ đệm `logging buffered` nằm trong bộ nhớ RAM bay hơi (volatile) và sẽ bị xóa sạch khi thiết bị khởi động lại — đó là lý do cần gửi log về Syslog Server tập trung.",
      },
      {
        id: "C",
        text: "Severity mức **7 (Debugging)** là cấp độ nghiêm trọng cao nhất, báo hiệu hệ thống không còn hoạt động được",
        explanation: "Sai đảo ngược! Mức **0 (Emergencies)** mới là nghiêm trọng nhất (hệ thống không thể sử dụng); mức `7` là nhẹ nhất (thông tin gỡ lỗi chi tiết).",
      },
      {
        id: "D",
        text: "Trường **Facility** (như `LINK`, `OSPF`, `SYS`, `LOCAL7`) biểu thị mức độ khẩn cấp từ 0 đến 7 của sự cố",
        explanation: "Sai! **Facility** cho biết phân hệ hoặc tiến trình nào tạo ra thông điệp, còn mức độ khẩn cấp từ 0 đến 7 là trường **Severity**.",
      },
      {
        id: "E",
        text: "Mặc định lệnh `logging host 192.0.2.50` gửi bản tin Syslog qua **UDP port 514**, và khi đặt `logging trap errors` thì Router sẽ đẩy các mức **0, 1, 2 và 3** về máy chủ Syslog",
        explanation: "Chính xác! Cổng Syslog mặc định là UDP 514, và mức `errors` tương ứng Severity `3`, nên ngưỡng bao gồm 0 (Emergencies), 1 (Alerts), 2 (Critical) và 3 (Errors).",
      },
    ],
    correctId: "A",
    correctIds: ["A", "E"],
    sourceNote: "RFC 5424 & Cisco IOS XE Network Management Configuration Guide — Configuring System Message Logging",
  },
];
