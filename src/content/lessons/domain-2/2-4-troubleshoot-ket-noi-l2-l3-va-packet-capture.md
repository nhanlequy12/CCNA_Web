---
title: "Quy trình Troubleshoot L2/L3 chuẩn Cisco (show, extended ping, traceroute, PCAP)"
objectiveCode: "2.4"
objectiveTitleEn: "2.4 Troubleshoot basic Layer 2/Layer 3 connectivity and device operations using show commands (including show logs), ping, extended ping, trace route, and packet capture output"
domainId: "domain-2"
order: 17
summary: "Làm chủ bộ công cụ chẩn đoán L2/L3 trọng tâm đề v2.0: đọc show logging, mã ký hiệu ping/extended ping (! . U Q), traceroute trên Cisco IOS và phân tích file Packet Capture (Wireshark/PCAP)."
estimatedMinutes: 55
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["Extended Ping", "show logging", "ICMP Unreachable (U)", "Packet Capture (PCAP)", "Divide-and-Conquer", "Asymmetric Routing"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `2.4` — *Troubleshoot basic Layer 2/Layer 3 connectivity and device operations using show commands (including show logs), ping, extended ping, trace route, and packet capture output* (Domain 2.0 – 25%).

Học xong bài này, bạn sẽ làm được:
- Vận dụng quy trình khoanh vùng lỗi hệ thống (**Bottom-Up**, **Top-Down**, **Divide-and-Conquer**) kết hợp bộ lệnh `show` chuẩn (`show logging`, `show ip interface brief`, `show interfaces`, `show mac address-table`, `show ip arp`, `show ip route`).
- Đọc hiểu chính xác mọi ký tự phản hồi của Cisco IOS **`ping`** (`!`, `.`, `U`, `Q`, `M`, `&`) và biết khi nào bắt buộc dùng **Extended Ping** (chỉ định rõ địa chỉ **Source IP/Interface**!).
- Đọc kết quả **`traceroute`** trên IOS để phát hiện đứt tuyến hoặc vòng lặp định tuyến (routing loop).
- Đọc kết quả **Packet Capture (Wireshark/PCAP)** để chẩn đoán các lỗi điển hình như sai VLAN tag 802.1Q, không có ARP Reply, TCP bị Reset (`RST`) hay TTL hết hạn (`Time-to-live exceeded`).

## 2. Vì sao cần? (Ví dụ thực tế)

Router `R1` có cổng LAN `G0/0` (`192.168.10.1/24`) và cổng WAN `G0/1` (`10.0.12.1/30`) nối sang `R2`. Nhân viên ở LAN `192.168.10.0/24` báo không vào được mạng bên `R2`, nhưng khi bạn đăng nhập vào `R1` gõ `ping 10.0.20.10` thì lại thấy `!!!!!` thành công 100%! Tại sao? Vì `ping` mặc định lấy **IP cổng ra (`10.0.12.1`) làm địa chỉ nguồn** — mà `R2` biết đường về `10.0.12.0/30` nhưng lại **thiếu route quay về `192.168.10.0/24`** (hoặc gặp lỗi **Asymmetric Routing** — định tuyến bất đối xứng khi chiều đi và chiều về đi 2 đường khác nhau khiến tường lửa chặn gói trả về!). Nếu bạn dùng **Extended Ping** ép nguồn từ `192.168.10.1`, lỗi hiện ra ngay lập tức (`.....`)!

## 3. Giải thích khái niệm & Bảng tra cứu chẩn đoán

### Quy trình xử lý sự cố 6 bước chuẩn Cisco (Structured Troubleshooting Methodology)

Thay vì "đoán mò rồi sửa đại" dễ làm sập thêm dịch vụ khác, kỹ sư mạng tuân thủ đúng vòng lặp **6 bước có cấu trúc chuẩn Cisco**:

1. **Define the Problem (Xác định vấn đề):** Mô tả chính xác triệu chứng (ai bị ảnh hưởng — 1 máy, cả 1 VLAN hay toàn chi nhánh; bắt đầu từ lúc nào; ứng dụng nào lỗi, dịch vụ nào vẫn chạy bình thường).
2. **Gather Information (Thu thập thông tin):** Chạy các lệnh chỉ-đọc (`show logging`, `show ip interface brief`, `show interfaces`, `show mac address-table`, `show ip route`), kiểm tra máy trạm (`ipconfig`/`ip addr`) và bắt gói **PCAP** — tuyệt đối chưa thay đổi cấu hình ở bước này.
3. **Analyze Information (Phân tích dữ liệu):** So sánh dữ liệu thu được với trạng thái hoạt động chuẩn (baseline), sơ đồ CDP/LLDP và lịch sử thay đổi gần nhất.
4. **Eliminate Potential Causes (Loại trừ nguyên nhân không liên quan):** Kết hợp các phương pháp khoanh vùng theo OSI bên dưới để gạt bỏ nhanh những tầng đã chứng minh hoạt động tốt.
5. **Propose a Hypothesis (Đề xuất giả thuyết nguyên nhân gốc):** Chọn 1 nguyên nhân có xác suất cao nhất, lên kế hoạch chỉnh sửa tối thiểu **kèm kế hoạch Rollback** (sao lưu cấu hình trước khi sửa để hoàn tác ngay nếu không đúng bệnh hoặc phát sinh tác dụng phụ).
6. **Test Hypothesis & Document (Kiểm thử giả thuyết & Ghi chép):** Thay đổi **từng yếu tố một** rồi kiểm chứng ngay bằng `ping` / Extended Ping / `show`. Nếu giả thuyết sai → **Rollback lập tức về trạng thái cũ** và quay lại bước 4–5; nếu sửa xong → lưu `copy running-config startup-config` và ghi biên bản nguyên nhân gốc (RCA) vào tài liệu vận hành.

### 3 phương pháp khoanh vùng sự cố theo mô hình OSI
- **Bottom-Up (Từ dưới lên — Layer 1 → Layer 7):** Kiểm tra cáp, đèn link, speed/duplex trước rồi mới tới VLAN, IP, Routing và Ứng dụng — cực hợp khi nghi hỏng vật lý/cáp.
- **Top-Down (Từ trên xuống — Layer 7 → Layer 1):** Kiểm tra trình duyệt/ứng dụng/DNS trước rồi đi xuống TCP, IP, Layer 2 — hợp khi chỉ 1 ứng dụng lỗi nhưng mạng vẫn ping thông.
- **Divide-and-Conquer (Chia để trị — bắt đầu từ giữa Layer 3):** Gõ `ping` ở Layer 3 trước! Nếu ping thông → lỗi nằm phía trên (Layer 4–7 như Firewall/Port/DNS); nếu ping rớt → lỗi nằm phía dưới (Layer 1–3 như cáp/VLAN/ARP/Routing).

### Ý nghĩa các ký tự kết quả `ping` trên Cisco IOS

| Ký tự | Nghĩa kỹ thuật | Dấu hiệu chẩn đoán |
|---|---|---|
| `!` | Nhận được **ICMP Echo Reply** | Thông suốt cả chiều đi lẫn chiều về! |
| `.` | Hết thời gian chờ (**Timeout**) | Gói đi bị rớt, tường lửa chặn im lặng, hoặc **thiếu route chiều về**! |
| `U` | **Destination Unreachable** | Một Router dọc đường (hoặc chính Router nguồn) không có tuyến đến đích, hoặc bị **ACL chặn** (`Administratively prohibited`)! |
| `Q` | Source Quench (lỗi thời) | Đích bị quá tải |
| `M` | Could not fragment | Gói có cờ DF (Don't Fragment) vượt quá **MTU** (*Maximum Transmission Unit* — kích thước gói tối đa không phân mảnh, mặc định Ethernet là `1500 byte`) |
| `&` | TTL exceeded | Có khả năng xảy ra **Routing Loop** (vòng lặp Layer 3)! |

### Đọc nhanh Packet Capture (PCAP / Wireshark) trong đề CCNA v2.0

<svg viewBox="0 0 720 155" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Bảng 4 chữ ký lỗi phổ biến khi đọc Packet Capture Wireshark">
  <style>
    .p-t { font: 700 11.5px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .p-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .p-e { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--status-err); }
    .p-s { font: 500 10px "Be Vietnam Pro", sans-serif; fill: var(--text-muted); }
  </style>
  <rect x="10" y="14" width="166" height="126" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="93" y="36" text-anchor="middle" class="p-t">1. Chỉ có ARP Request</text>
  <text x="93" y="56" text-anchor="middle" class="p-e">Who has .10.1?</text>
  <text x="93" y="72" text-anchor="middle" class="p-e">(Lặp lại, 0 Reply)</text>
  <text x="93" y="96" text-anchor="middle" class="p-s">Đích tắt / sai VLAN /</text>
  <text x="93" y="112" text-anchor="middle" class="p-s">sai Mask / cổng down</text>
  <rect x="188" y="14" width="166" height="126" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="271" y="36" text-anchor="middle" class="p-t">2. ICMP Echo không Reply</text>
  <text x="271" y="56" text-anchor="middle" class="p-e">Echo (ping) request</text>
  <text x="271" y="72" text-anchor="middle" class="p-e">no response found!</text>
  <text x="271" y="96" text-anchor="middle" class="p-s">Firewall chặn ICMP hoặc</text>
  <text x="271" y="112" text-anchor="middle" class="p-s">thiếu route chiều về</text>
  <rect x="366" y="14" width="166" height="126" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="449" y="36" text-anchor="middle" class="p-t">3. TCP SYN → [RST, ACK]</text>
  <text x="449" y="56" text-anchor="middle" class="p-e">51200 → 22 [SYN]</text>
  <text x="449" y="72" text-anchor="middle" class="p-e">22 → 51200 [RST]</text>
  <text x="449" y="96" text-anchor="middle" class="p-s">L3 thông, nhưng dịch vụ</text>
  <text x="449" y="112" text-anchor="middle" class="p-s">cổng 22 (SSH) đóng/tắt</text>
  <rect x="544" y="14" width="166" height="126" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="627" y="36" text-anchor="middle" class="p-t">4. 802.1Q Tag / TTL=0</text>
  <text x="627" y="56" text-anchor="middle" class="p-m">802.1Q ID: 20</text>
  <text x="627" y="72" text-anchor="middle" class="p-e">TTL exceeded loop</text>
  <text x="627" y="96" text-anchor="middle" class="p-s">Kiểm tra Native/Allowed</text>
  <text x="627" y="112" text-anchor="middle" class="p-s">VLAN &amp; vòng lặp L3</text>
</svg>

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

### A. Kiểm tra nhật ký hệ thống (`show logging` — nhấn mạnh trực tiếp ở 2.4!)

```cisco
SW1# show logging
```

Output mẫu (phát hiện ngay 3 sự cố trong 5 giây!):

```ios-output
Syslog logging: enabled (0 messages dropped, 0 messages rate-limited)
    Console logging: level debugging, 48 messages logged
    Buffer logging:  level debugging, 48 messages logged

Log Buffer (4096 bytes):
*Dec 17 09:12:04.118: %CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (99), with SW2 GigabitEthernet0/1 (1).
*Dec 17 09:14:22.402: %PM-4-ERR_DISABLE: bpduguard error detected on Fa0/8, putting Fa0/8 in err-disable state
*Dec 17 09:14:23.405: %LINEPROTO-5-UPDOWN: Line protocol on Interface FastEthernet0/8, changed state to down
```

Giải thích:
- Dòng 1 (`%CDP-4-NATIVE_VLAN_MISMATCH`): Cổng `Gi0/1` trên SW1 đang đặt Native VLAN `99` còn SW2 đối diện để mặc định `1` → cần đồng bộ ngay.
- Dòng 2 (`%PM-4-ERR_DISABLE: bpduguard`): Ai đó vừa cắm trái phép một Switch/Hub lạ vào cổng truy cập `Fa0/8` có bật **BPDU Guard** (cơ chế bảo vệ chống cắm Switch lạ của Spanning Tree — sẽ học sâu ở bài 2.5) khiến cổng tự khóa **`err-disable`** (tắt cổng do vi phạm bảo mật/lỗi).

### B. Extended Ping & Traceroute (`Privileged EXEC` — bắt buộc đứng ở mode `#`!)

Bạn có thể gõ `ping` không tham số rồi Enter để mở chế độ hỏi đáp tương tác, hoặc gõ nhanh 1 dòng:

```cisco
R1# ping 10.0.20.10 source gigabitEthernet 0/0 repeat 5 size 1500 df-bit
```

Hoặc dạng tương tác (**Extended Ping**):

```cisco
R1# ping
Protocol [ip]:
Target IP address: 10.0.20.10
Repeat count [5]: 5
Datagram size [100]: 100
Timeout in seconds [2]: 2
Extended commands [n]: y
Source address or interface: 192.168.10.1
Type of service [0]:
Set DF bit in IP header? [no]:
Validate reply data? [no]:
Data pattern [0xABCD]:
Loose, Strict, Record, Timestamp, Verbose[none]:
Sweep range of sizes [n]:
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.0.20.10, timeout is 2 seconds:
Packet sent with a source address of 192.168.10.1
.....
Success rate is 0 percent (0/5)
```

Giải thích:
- `Source address or interface: 192.168.10.1`: Ép Router gửi gói ping **giả lập lưu lượng đi ra từ LAN `192.168.10.0/24`** (nhờ vậy phát hiện ngay lỗi `R2` thiếu route quay về `192.168.10.0/24` hoặc ACL chặn dải `192.168.10.0/24`!).
- `Set DF bit = yes` kết hợp `size 1500`: dùng để kiểm tra lỗi **MTU** dọc đường (nếu đi qua đường hầm VPN hoặc **GRE – Generic Routing Encapsulation** làm thu nhỏ MTU xuống dưới 1500 byte thì sẽ trả về ký tự `M`).

**Chạy `traceroute` trên Cisco IOS (`Privileged EXEC`):**

```cisco
R1# traceroute 10.0.30.10 source 192.168.10.1 numeric
```

Output mẫu phát hiện **Routing Loop**:

```ios-output
Tracing the route to 10.0.30.10
  1 10.0.12.2 4 msec 2 msec 2 msec
  2 10.0.12.1 4 msec 4 msec 3 msec
  3 10.0.12.2 6 msec 5 msec 4 msec
  4 10.0.12.1 7 msec 6 msec 5 msec
```

Giải thích: Gói tin nảy qua lại giữa `.12.2` (`R2`) và `.12.1` (`R1`) cho tới khi cạn 30 hop → dấu hiệu 100% của **vòng lặp định tuyến (Routing Loop)** do cấu hình static route trỏ ngược về nhau!

### C. 2 Mẫu đọc gói tin Wireshark / PCAP thực tế

Khi các lệnh `show` vẫn chưa đủ khẳng định gói tin bị rơi ở đâu, kỹ sư sẽ thu thập tệp **PCAP** (qua **SPAN / Port Mirroring** trên Switch hoặc trực tiếp trên máy trạm) rồi đọc từng lớp header trong Wireshark:

#### Mẫu 1 — Decode Frame 802.1Q VLAN Tag (`TPID 0x8100`, `VLAN ID 20`) + ARP Request (`ff:ff:ff:ff:ff:ff`)

Display Filter khuyên dùng: `vlan.id == 20 && arp`

```ios-output
No.  Time      Source             Destination        Protocol  Info
1    0.000000  00:50:56:a1:20:15  ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.20.1? Tell 192.168.20.15
2    1.001420  00:50:56:a1:20:15  ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.20.1? Tell 192.168.20.15
3    2.003105  00:50:56:a1:20:15  ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.20.1? Tell 192.168.20.15

▼ Frame 1: 64 bytes on wire
▼ Ethernet II, Src: 00:50:56:a1:20:15, Dst: Broadcast (ff:ff:ff:ff:ff:ff)
    Destination: Broadcast (ff:ff:ff:ff:ff:ff)
    Source: 00:50:56:a1:20:15
    Type: 802.1Q Virtual LAN (0x8100)
▼ 802.1Q Virtual LAN, PRI: 0, DEI: 0, ID: 20
    000. .... .... .... = Priority: Best Effort (default) (0)
    ...0 .... .... .... = DEI: Ineligible (0)
    .... 0000 0001 0100 = ID: 20
    Type: ARP (0x0806)
▼ Address Resolution Protocol (request)
    Opcode: request (1)
    Sender IP address: 192.168.20.15
    Target MAC address: 00:00:00:00:00:00
    Target IP address: 192.168.20.1
```

**Đọc bằng chứng chẩn đoán:**
- Header `Type: 802.1Q Virtual LAN (0x8100)` kèm `ID: 20` xác nhận frame thực sự đang được gắn thẻ **VLAN 20** trên đường Trunk, và `ARP Request` broadcast (`ff:ff:ff:ff:ff:ff`) hỏi Gateway `192.168.20.1` lặp lại 3 lần liên tiếp nhưng **0 ARP Reply**.
- Kết luận khoanh vùng ngay vào **Layer 2 / Inter-VLAN**: kiểm tra `switchport trunk allowed vlan` (thiếu VLAN 20 trên Trunk), **lệch Native VLAN** khiến frame gắn thẻ/không gắn thẻ rơi nhầm VLAN ở đầu đối diện, hoặc giao diện Gateway (SVI `interface vlan 20` / Router subinterface `.20`) đang `down` hay gán nhầm VLAN ID.

#### Mẫu 2 — Decode chuỗi DNS Query → `NXDOMAIN` và TCP `SYN → [RST, ACK]`

Display Filter khuyên dùng: `dns.flags.rcode != 0 || tcp.flags.reset == 1`

```ios-output
# (a) Chuỗi DNS Query -> NXDOMAIN (Rcode = 3)
No.  Time      Source         Destination   Protocol  Info
14   0.112004  192.168.10.25  10.0.0.53     DNS       Standard query 0x4a1f A app-moi.corp.local
15   0.114890  10.0.0.53      192.168.10.25 DNS       Standard query response 0x4a1f No such name A app-moi.corp.local
   └─ Domain Name System (response): Reply code: No such name (3) [NXDOMAIN]

# (b) Chuỗi TCP SYN -> [RST, ACK]
No.  Time      Source         Destination   Protocol  Info
21   1.402110  192.168.10.25  10.0.20.50    TCP       51422 → 443 [SYN] Seq=0 Win=64240 Len=0 MSS=1460
22   1.403655  10.0.20.50     192.168.10.25 TCP       443 → 51422 [RST, ACK] Seq=1 Ack=1 Win=0 Len=0
```

**Đọc bằng chứng chẩn đoán:**
- **Ở chuỗi (a) `DNS → NXDOMAIN`:** Gói trả lời từ `10.0.0.53` về tới máy trạm chỉ sau `2.8 ms` → kết nối L1–L3 và dịch vụ DNS UDP `53` **hoàn toàn thông suốt**; mã lỗi `Reply code: No such name (3)` chứng minh 100% bản ghi `A` của `app-moi.corp.local` chưa được tạo trên DNS Server hoặc người dùng gõ sai chính tả tên miền!
- **Ở chuỗi (b) `TCP SYN → [RST, ACK]`:** Gói `[SYN]` từ cổng nguồn `51422` đi tới `10.0.20.50:443` và nhận ngay phản hồi `[RST, ACK]` sau `1.5 ms` → **định tuyến Layer 3 hai chiều hoàn toàn bình thường**, nhưng tiến trình HTTPS cổng `443` trên máy chủ đích đang tắt/chưa lắng nghe, hoặc Firewall/ACL chủ động phát gói Reset từ chối phiên (phân biệt với ACL/Firewall **drop im lặng**: khi bị drop im lặng sẽ chỉ thấy `SYN` lặp lại kèm dòng `[TCP Retransmission]` mà không có `RST`!).

## 5. Lab thực hành (Packet Tracer + Wireshark)

**Topology:** `PC1 (192.168.10.10/24)` ↔ `R1 (G0/0: .10.1 | G0/1: 10.0.12.1/30)` ↔ `R2 (G0/1: 10.0.12.2/30 | G0/0: 10.0.20.1/24)` ↔ `PC2 (10.0.20.10/24)`.

**Đề bài — Tự tạo & phá giải lỗi định tuyến 1 chiều bằng Extended Ping:**
1. Trên `R1`, thêm static route tới mạng của `R2`: `ip route 10.0.20.0 255.255.255.0 10.0.12.2`. **Cố tình CHƯA cấu hình route quay về `192.168.10.0/24` trên `R2`!**
2. Trên `R1`, chạy:
   - `ping 10.0.20.10` → Thành công `!!!!!` (vì nguồn là `10.0.12.1`, `R2` nối trực tiếp mạng `10.0.12.0/30`!).
   - `ping 10.0.20.10 source 192.168.10.1` → Thất bại `.....` (lập tức tái hiện đúng lỗi của `PC1`!).
3. Bật thêm `logging buffered` trên `R1`, thực hành rút/cắm dây hoặc `shutdown` cổng rồi chạy `show logging` để đọc bản tin `%LINK-3-UPDOWN` và `%LINEPROTO-5-UPDOWN`.
4. Thêm tuyến quay về trên `R2` (`ip route 192.168.10.0 255.255.255.0 10.0.12.1`) và kiểm tra Extended Ping chuyển thành `!!!!!`.

## 6. Lỗi hay gặp và cách troubleshoot

- **Chạy `ping` ở User EXEC (`>`) rồi thắc mắc không thấy hỏi `Extended commands [n]:`:** Extended Ping **chỉ khả dụng ở Privileged EXEC (`#`)**!
- **Quên bật bộ đệm log (`logging buffered`) khi SSH vào thiết bị:** Mặc định log chỉ hiện ra cổng Console, không tự hiện trong cửa sổ SSH trừ khi gõ `terminal monitor` (tạm cho phiên hiện tại) hoặc kiểm tra lại lịch sử qua `show logging` (nếu đã bật `logging buffered`).
- **Thấy `ping` trả về `U.U.U` thay vì `.....`:** `U` rất giá trị — nó chứng tỏ thiết bị **đã nhận được hồi âm ICMP Unreachable** (thường do Router giữa đường không có route hoặc ACL chặn rõ ràng), khác với `.` là hoàn toàn bặt vô âm tín.

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm (Extended Ping, ký hiệu `ping` IOS & phân tích PCAP Wireshark), 1 bài troubleshooting đọc output `show logging` và 1 flashcard ở bên dưới.

## 8. Tóm tắt 5 dòng

1. **Extended Ping** (chỉ chạy ở mode `#`) cho phép chỉ định **Source IP/Interface** để kiểm thử chính xác tuyến đi/về và ACL cho mạng LAN bên dưới Router.
2. Ký tự `ping` IOS: `!` = thành công, `.` = timeout, `U` = Unreachable (thiếu route/ACL chặn), `M` = lỗi MTU (không phân mảnh được), `&` = hết TTL (loop).
3. **`show logging`** là nơi đầu tiên nên nhìn để phát hiện `err-disabled`, `NATIVE_VLAN_MISMATCH`, `DUPLEX_MISMATCH` và **interface flapping** (cổng mạng liên tục lên/xuống chập chờn).
4. `traceroute` nảy qua lại giữa hai IP (`.12.2 → .12.1 → .12.2`) là bằng chứng chắc chắn của **Routing Loop**.
5. Trong **PCAP/Wireshark**: ARP lặp không Reply = lỗi L1/L2/VLAN; TCP `SYN → RST` = L3 thông nhưng dịch vụ đích đóng cổng.

## 9. Nguồn tham khảo

- Cisco — *Troubleshooting Overview & Structured Troubleshooting Methodology*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/ios-nx-os-software/ios-software-releases-121-mainline/12778-troubleshooting-main.html)
- Cisco — *Understand the Extended Ping and Extended Traceroute Commands*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13730-ext-ping-trace.html)
- Cisco IOS System Management Command Reference — *show logging & logging buffered*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/esm/command/esm-cr-book.html)
- Wireshark User's Guide — *Analyzing Packet Captures & Building Display Filter Expressions*: [wireshark.org/docs/wsug_html_chunked](https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html)
