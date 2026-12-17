---
title: "Mô hình OSI & TCP/IP — Đường đi của một gói tin"
objectiveCode: "0.2"
objectiveTitleEn: "Foundations – OSI 7-Layer Model and TCP/IP Suite (Encapsulation & PDUs)"
domainId: "stage-0"
order: 2
summary: "Hiểu bản chất 7 tầng OSI, 4/5 tầng TCP/IP, cơ chế đóng gói (Encapsulation), phân biệt TCP vs UDP và tên PDU ở từng tầng."
estimatedMinutes: 40
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["OSI Model", "TCP/IP", "Encapsulation", "PDU", "TCP vs UDP", "Port Number"]
---

## 1. Mục tiêu bài học & Học xong làm được gì

Bài này thuộc **Giai đoạn 0 – Nền tảng**, tạo "bản đồ tư duy" để bạn phân loại mọi giao thức và khoanh vùng lỗi mạng theo từng tầng (Layer 1 → Layer 7).

Học xong bài này, bạn sẽ làm được:
- Thuộc tên, thứ tự và vai trò cốt lõi của **7 tầng OSI** và ánh xạ sang **mô hình TCP/IP**.
- Phân biệt chính xác tên **PDU (Protocol Data Unit – đơn vị dữ liệu)** tại mỗi tầng: Data → Segment/Datagram → Packet → Frame → Bits.
- Hiểu rõ quá trình **Encapsulation** (đóng gói khi gửi) và **Decapsulation** (mở gói khi nhận).
- Phân biệt khi nào ứng dụng dùng **TCP** (có bắt tay 3 bước, truyền tin cậy) và khi nào dùng **UDP** (nhẹ, không kết nối).

## 2. Vì sao cần? (Ví dụ thực tế)

Khi nhân viên công ty báo *"Em không vào được trang web nội bộ!"*, người không nắm mô hình phân tầng sẽ đoán mò. Ngược lại, kỹ sư mạng kiểm tra tuần tự từ dưới lên (Bottom-Up):
- **Layer 1 (Physical):** Dây mạng có cắm chắc không? Đèn cổng có sáng không?
- **Layer 2 (Data Link):** Cổng Switch có đang đúng **VLAN** (*Virtual LAN — mạng LAN ảo tách một Switch vật lý thành nhiều mạng độc lập*) không? Có học được địa chỉ MAC không?
- **Layer 3 (Network):** Máy có IP đúng không? Ping được Default Gateway không?
- **Layer 4–7 (Transport → Application):** Firewall có chặn cổng TCP 443 không? DNS có phân giải ra IP không?

Gần như toàn bộ câu hỏi troubleshoot của đề **CCNA 200-301 v2.0** đều xoay quanh tư duy phân tầng này.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Ánh xạ Mô hình OSI (7 tầng) và TCP/IP

**Mô hình OSI (Open Systems Interconnection)** do tổ chức ISO chuẩn hóa chia việc truyền thông mạng thành 7 tầng để dễ học và dễ troubleshoot. **Bộ giao thức TCP/IP** (do IETF phát triển) là mô hình chạy thực tế trên Internet ngày nay (thường trình bày theo 4 tầng RFC 1122 hoặc 5 tầng trong sách Cisco Press OCG).

<svg viewBox="0 0 700 295" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ đối chiếu 7 tầng OSI, 4 tầng TCP/IP, PDU và giao thức tiêu biểu">
  <style>
    .h { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .s { font: 500 11.5px "Be Vietnam Pro", sans-serif; fill: var(--text-muted); }
    .m { font: 600 11.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .k { font: 700 11.5px "JetBrains Mono", monospace; fill: var(--text-ink); }
  </style>
  <!-- Headers -->
  <text x="105" y="20" text-anchor="middle" class="h">Mô hình OSI (7 tầng)</text>
  <text x="295" y="20" text-anchor="middle" class="h">TCP/IP (4 tầng)</text>
  <text x="445" y="20" text-anchor="middle" class="h">Tên PDU</text>
  <text x="600" y="20" text-anchor="middle" class="h">Giao thức / Thiết bị</text>

  <!-- L7 -->
  <rect x="14" y="32" width="182" height="30" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="24" y="51" class="k">L7</text><text x="48" y="51" class="h">Application</text>
  <!-- L6 -->
  <rect x="14" y="66" width="182" height="30" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="24" y="85" class="k">L6</text><text x="48" y="85" class="h">Presentation</text>
  <!-- L5 -->
  <rect x="14" y="100" width="182" height="30" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="24" y="119" class="k">L5</text><text x="48" y="119" class="h">Session</text>
  <!-- TCP/IP Application -->
  <rect x="212" y="32" width="166" height="98" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="295" y="85" text-anchor="middle" class="h">Application</text>
  <text x="445" y="85" text-anchor="middle" class="m">Data</text>
  <text x="515" y="75" class="s">HTTP/HTTPS, DNS,</text>
  <text x="515" y="92" class="s">DHCP, SSH, SNMP, SCP</text>

  <!-- L4 -->
  <rect x="14" y="138" width="182" height="32" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="24" y="158" class="k">L4</text><text x="48" y="158" class="h">Transport</text>
  <rect x="212" y="138" width="166" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="295" y="158" text-anchor="middle" class="h">Transport</text>
  <text x="445" y="158" text-anchor="middle" class="m">Segment / Datagram</text>
  <text x="515" y="158" class="s">TCP, UDP (Port numbers)</text>

  <!-- L3 -->
  <rect x="14" y="176" width="182" height="32" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="24" y="196" class="k">L3</text><text x="48" y="196" class="h">Network</text>
  <rect x="212" y="176" width="166" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="295" y="196" text-anchor="middle" class="h">Internet</text>
  <text x="445" y="196" text-anchor="middle" class="m">Packet</text>
  <text x="515" y="196" class="s">IPv4, IPv6, ICMP, OSPF · Router</text>

  <!-- L2 -->
  <rect x="14" y="214" width="182" height="32" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="24" y="234" class="k">L2</text><text x="48" y="234" class="h">Data Link</text>
  <!-- L1 -->
  <rect x="14" y="250" width="182" height="32" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="24" y="270" class="k">L1</text><text x="48" y="270" class="h">Physical</text>
  <!-- TCP/IP Network Access -->
  <rect x="212" y="214" width="166" height="68" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="295" y="252" text-anchor="middle" class="h">Network Access</text>
  <text x="445" y="234" text-anchor="middle" class="m">Frame</text>
  <text x="445" y="270" text-anchor="middle" class="m">Bits</text>
  <text x="515" y="234" class="s">Ethernet 802.3, Wi-Fi · Switch</text>
  <text x="515" y="270" class="s">Cáp đồng, cáp quang, sóng RF</text>
</svg>

### Encapsulation (Đóng gói) và Decapsulation (Mở gói)

Hãy tưởng tượng bạn gửi một bức thư tay qua bưu điện:
1. **L7–L5 (Data):** Nội dung bức thư bạn viết (ví dụ yêu cầu `GET /index.html`).
2. **L4 (Segment/Datagram):** Cho vào phong bì ghi **cổng (Port)** người nhận (ví dụ TCP đích `443` cho HTTPS) và cổng nguồn ngẫu nhiên (ephemeral port, ví dụ `51422`).
3. **L3 (Packet):** Bọc thêm phong bì ghi **địa chỉ IP nguồn và IP đích** — địa chỉ cuối cùng trên toàn mạng (end-to-end).
4. **L2 (Frame):** Bọc thêm **Ethernet Header** (MAC nguồn, MAC đích của thiết bị kế tiếp trên cùng đường truyền — hop-by-hop) **và Ethernet Trailer (FCS – Frame Check Sequence)** ở đuôi để phát hiện lỗi bit! *(Lưu ý thi CCNA: chỉ duy nhất Layer 2 gắn cả Header và Trailer).*
5. **L1 (Bits):** Chuyển toàn bộ thành tín hiệu điện / xung ánh sáng / sóng radio truyền đi.

Ở đầu nhận, thiết bị bóc ngược từng lớp từ Layer 1 lên Layer 7 (**Decapsulation**).

### TCP vs UDP & Các cổng (Port) bắt buộc nhớ cho CCNA

- **TCP (Transmission Control Protocol – RFC 9293):** Hướng kết nối (*connection-oriented*), thiết lập phiên bằng **3-Way Handshake** (`SYN` → `SYN-ACK` → `ACK`), đảm bảo thứ tự dữ liệu, có kiểm soát luồng (*flow control / windowing*) và truyền lại gói bị mất.
- **UDP (User Datagram Protocol – RFC 768):** Không kết nối (*connectionless*), không bắt tay, không tự truyền lại gói mất → độ trễ cực thấp, phù hợp cho thoại/video thời gian thực, DNS query, DHCP, SNMP, Syslog.

| Giao thức | Transport | Số Port chuẩn (IANA) | Công dụng |
|---|---|---|---|
| FTP | TCP | `20` (Data), `21` (Control) | Truyền file không mã hóa |
| SSH / SCP / SFTP | TCP | `22` | Quản trị từ xa & truyền file mã hóa |
| Telnet | TCP | `23` | Quản trị từ xa không mã hóa (tránh dùng) |
| SMTP | TCP | `25` | Gửi email giữa mail server |
| DNS | UDP & TCP | `53` | Phân giải tên miền (UDP cho truy vấn thường, TCP cho gói lớn/zone transfer) |
| DHCPv4 | UDP | `67` (Server), `68` (Client) | Cấp phát IPv4 động |
| TFTP | UDP | `69` | Truyền file đơn giản không xác thực |
| HTTP / HTTPS | TCP | `80` / `443` | Truy cập web thường / mã hóa TLS |
| SNMP | UDP | `161` (Agent), `162` (Trap/Inform) | Giám sát mạng |
| Syslog | UDP | `514` | Gửi nhật ký sự kiện tập trung |

## 4. Câu lệnh quan sát Encapsulation & kết nối TCP/UDP

Trên máy tính cá nhân (Windows/Linux/macOS), bạn có thể xem ngay các phiên TCP/UDP đang mở ở Layer 4:

```powershell
# Windows: xem các kết nối TCP/UDP đang hoạt động kèm cổng số (không phân giải tên)
netstat -ano | Select-Object -First 15
```

Output mẫu:

```text
  Proto  Local Address          Foreign Address        State           PID
  TCP    192.168.1.15:52314     142.250.199.78:443     ESTABLISHED     8412
  TCP    192.168.1.15:52318     172.64.155.209:443     TIME_WAIT       0
  UDP    0.0.0.0:68             *:*                                    1940
```

Giải thích từng dòng output:
- `Proto`: giao thức tầng 4 (`TCP` hoặc `UDP`).
- `192.168.1.15:52314`: IP nguồn + **ephemeral port** (cổng tạm ngẫu nhiên do hệ điều hành chọn).
- `142.250.199.78:443`: IP đích + cổng dịch vụ HTTPS (`443`).
- `ESTABLISHED`: quá trình bắt tay 3 bước TCP (`SYN → SYN-ACK → ACK`) đã hoàn tất và hai bên đang truyền dữ liệu.
- `UDP 0.0.0.0:68`: dịch vụ DHCP Client trên máy đang lắng nghe trên cổng UDP 68.

## 5. Lab thực hành (Wireshark + Packet Tracer)

### Phần A — Bắt gói thật bằng Wireshark (10 phút)
1. Mở **Wireshark**, chọn card mạng đang có Internet (Wi-Fi hoặc Ethernet).
2. Nhập Display Filter: `tcp.port == 443 || dns` rồi bấm Enter.
3. Mở trình duyệt truy cập một trang bất kỳ (ví dụ `cisco.com`), sau 5 giây bấm nút **Stop** (hình vuông đỏ).
4. Bấm vào một gói `TCP` đầu tiên có chữ `[SYN]` ở cột Info, rồi mở rộng khung giữa (Packet Details) — bạn sẽ nhìn thấy tận mắt 4 tầng đóng gói xếp từ dưới lên:
   - `Frame ...` (Layer 1 — tổng số byte truyền trên dây)
   - `Ethernet II, Src: ..., Dst: ...` (Layer 2 — MAC nguồn & đích)
   - `Internet Protocol Version 4, Src: ..., Dst: ...` (Layer 3 — IP nguồn & đích)
   - `Transmission Control Protocol, Src Port: ..., Dst Port: 443` (Layer 4 — cờ `SYN = 1`)
5. Kiểm tra 2 gói tiếp theo trong cùng luồng (chuột phải → **Follow → TCP Stream** hoặc lọc theo `tcp.stream eq 0`) để xác nhận đủ 3 bước `SYN` → `SYN, ACK` → `ACK`.

### Phần B — Quan sát PDU trên Packet Tracer (5 phút)
1. Kéo `1 PC` và `1 Server`, nối trực tiếp bằng cáp **Copper Cross-Over** (cáp chéo — hoặc dùng 1 Switch 2960 ở giữa với 2 cáp thẳng; bạn sẽ học quy tắc chọn cáp ở bài 0.5).
2. Gán IP cho PC `192.168.1.10` và Server `192.168.1.20` (Subnet Mask cùng là `255.255.255.0`, viết gọn là `/24`).
3. Chuyển góc dưới bên phải sang **Simulation Mode**, bấm **Edit Filters** chỉ giữ `HTTP` và `TCP`.
4. Trên PC vào **Desktop → Web Browser**, gõ `http://192.168.1.20` rồi bấm nút **Capture / Forward** từng bước; nhấp vào phong bì màu trên màn hình để xem tab **OSI Model** hiển thị chính xác 7 tầng Out Layers & In Layers.

## 6. Lỗi hay gặp và cách troubleshoot

- **Nhầm địa chỉ MAC thay đổi vs IP thay đổi khi đi qua Router:** Địa chỉ **IP nguồn & IP đích** giữ nguyên từ đầu đến cuối (trừ khi đi qua **NAT** — *Network Address Translation, cơ chế dịch IP nội bộ sang IP công cộng sẽ học ở Domain 4*), còn địa chỉ **MAC nguồn & MAC đích bị viết lại ở mỗi chặng Router** (Layer 2 hop-by-hop).
- **Nhầm cổng DHCP 67 và 68:** Mẹo nhớ theo thứ tự chữ cái hoặc vai trò: **S**erver đến trước (`67`), **C**lient dùng `68`.
- **Quên rằng DNS dùng cả UDP 53 và TCP 53:** Truy vấn thông thường dùng UDP 53; khi gói trả lời vượt giới hạn hoặc đồng bộ vùng (zone transfer), DNS chuyển sang TCP 53.

## 7. Bài tập

Hoàn thành bộ câu hỏi trắc nghiệm và tình huống phân tích gói tin ngay bên dưới bài học để ghi nhận tiến độ.

## 8. Tóm tắt 5 dòng

1. **Mô hình OSI** có 7 tầng (Physical → Data Link → Network → Transport → Session → Presentation → Application), giúp khoanh vùng lỗi mạng có hệ thống.
2. Tên **PDU** lần lượt từ trên xuống: **Data → Segment (TCP)/Datagram (UDP) → Packet (L3) → Frame (L2) → Bits (L1)**.
3. Duy nhất **Layer 2** gắn cả **Header** lẫn **Trailer (FCS)** để phát hiện lỗi khung truyền.
4. **TCP** (bắt tay 3 bước `SYN → SYN-ACK → ACK`, tin cậy) dùng cho SSH, HTTPS, BGP; **UDP** (nhẹ, không kết nối) dùng cho DHCP, DNS query, SNMP, Syslog.
5. IP giữ nguyên suốt hành trình (end-to-end), trong khi MAC thay đổi sau mỗi Router (hop-by-hop).

## 9. Nguồn tham khảo

- IETF RFC 1122 — *Requirements for Internet Hosts – Communication Layers (TCP/IP 4-layer model)*: [datatracker.ietf.org/doc/html/rfc1122](https://datatracker.ietf.org/doc/html/rfc1122)
- IETF RFC 9293 — *Transmission Control Protocol (TCP)*: [datatracker.ietf.org/doc/html/rfc9293](https://datatracker.ietf.org/doc/html/rfc9293)
- IETF RFC 768 — *User Datagram Protocol (UDP)*: [datatracker.ietf.org/doc/html/rfc768](https://datatracker.ietf.org/doc/html/rfc768)
- IANA Service Name and Transport Protocol Port Number Registry: [iana.org/assignments/service-names-port-numbers](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml)
- Wireshark User's Guide — *Packet Details Pane*: [wireshark.org/docs/wsug_html_chunked](https://www.wireshark.org/docs/wsug_html_chunked/)
