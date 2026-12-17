---
title: "Chẩn đoán bản ghi DNS (A, AAAA, CNAME, MX, NS, PTR)"
objectiveCode: "4.4"
objectiveTitleEn: "4.4 Diagnose issues with DNS records (A, AAAA, CNAME, MX, NS, and PTR) to support host, web application, and mail server access by name"
domainId: "domain-4"
order: 26
summary: "Hiểu cơ chế phân giải tên miền DNS (UDP/TCP 53), chức năng chi tiết của 6 loại bản ghi A, AAAA, CNAME, MX, NS, PTR và kỹ năng dùng nslookup, dig, Wireshark khoanh vùng lỗi truy cập web và gửi nhận email."
estimatedMinutes: 40
labTools: ["Host CLI", "Wireshark", "Packet Tracer"]
keyTerms: ["DNS (Domain Name System)", "A / AAAA Record", "CNAME (Canonical Name)", "MX (Mail Exchange)", "NS (Name Server)", "PTR (Reverse DNS)"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `4.4` — *Diagnose issues with DNS records (A, AAAA, CNAME, MX, NS, and PTR) to support host, web application, and mail server access by name* (Domain 4.0 – 20%).

Học xong bài này, bạn sẽ làm được:
- Phân biệt chuẩn xác chức năng, định dạng và mối quan hệ giữa 6 bản ghi DNS bắt buộc: **`A`**, **`AAAA`**, **`CNAME`**, **`MX`**, **`NS`**, và **`PTR`**.
- Giải thích luồng phân giải tên miền (Recursive Resolver → Root → **TLD – Top-Level Domain** như `.com`/`.vn` → Authoritative Name Server), vai trò của **TTL (Time to Live)** và khi nào DNS dùng **UDP 53** so với **TCP 53**.
- Chẩn đoán thành thạo các sự cố thực tế (không mở được web dù ping IP thông, không nhận được email, email gửi đi bị rơi vào spam vì thiếu PTR) bằng `nslookup`, `dig` và Wireshark.

## 2. Vì sao cần? (Ví dụ thực tế)

Có câu nói nổi tiếng trong giới kỹ sư hệ thống: *"It's always DNS!"* (Lúc nào sự cố kỳ lạ cũng liên quan tới DNS!). Nhân viên báo *"Web công ty sập rồi, không gửi được email!"* — nhưng khi bạn `ping` trực tiếp địa chỉ IP máy chủ thì vẫn thông 100%, CPU máy chủ rảnh rang! Nguyên nhân hóa ra là ai đó cấu hình sai bản ghi **`A`** của tên miền web, tạo **`CNAME`** trỏ vòng lặp, hoặc xóa nhầm bản ghi **`MX`** nhận thư. Biết đọc từng loại bản ghi DNS giúp bạn bắt bệnh chỉ trong 30 giây thay vì đi mò lỗi Switch hay Firewall vô ích.

## 3. Giải thích khái niệm: Kiến trúc DNS & 6 bản ghi cốt lõi

**DNS (Domain Name System)** là "danh bạ điện thoại phân cấp" của Internet, dịch tên miền dễ nhớ (`www.example.com`) sang địa chỉ IP mà thiết bị mạng hiểu được.
- **Port mặc định:** **UDP port `53`** cho phần lớn truy vấn thông thường; **TCP port `53`** dùng cho đồng bộ vùng (**Zone Transfer** giữa Primary/Secondary DNS) hoặc khi gói phản hồi quá lớn vượt ngưỡng UDP.
- **Recursive Resolver** (máy chủ DNS bạn khai báo trên máy tính, ví dụ `1.1.1.1` hoặc DNS nội bộ): đi hỏi thay bạn từ trên xuống dưới (Root `.` → TLD `.com` → **Authoritative Name Server** quản lý trực tiếp miền `example.com`), rồi lưu vào bộ nhớ đệm (**cache**) theo thời gian **TTL** (giây).

<svg viewBox="0 0 740 185" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ mối liên kết giữa 6 bản ghi DNS: NS, A, AAAA, CNAME, MX và PTR">
  <style>
    .d-t { font: 700 11.5px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .d-m { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .d-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .d-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="14" y="14" width="224" height="68" rx="9" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="126" y="34" text-anchor="middle" class="d-m">NS (Name Server)</text>
  <text x="126" y="52" text-anchor="middle" class="d-t">Máy chủ ủy quyền miền</text>
  <text x="126" y="69" text-anchor="middle" class="d-s">example.com → ns1.example.com</text>

  <rect x="252" y="14" width="236" height="68" rx="9" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="370" y="34" text-anchor="middle" class="d-o">A &amp; AAAA (Host Address)</text>
  <text x="370" y="52" text-anchor="middle" class="d-t">Tên miền → IPv4 / IPv6</text>
  <text x="370" y="69" text-anchor="middle" class="d-s">A: 203.0.113.10 · AAAA: 2001:db8::10</text>

  <rect x="502" y="14" width="224" height="68" rx="9" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="614" y="34" text-anchor="middle" class="d-m">CNAME (Alias)</text>
  <text x="614" y="52" text-anchor="middle" class="d-t">Bí danh → Tên miền khác</text>
  <text x="614" y="69" text-anchor="middle" class="d-s">www.example.com → app.example.com</text>

  <rect x="74" y="100" width="284" height="68" rx="9" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="216" y="120" text-anchor="middle" class="d-o">MX (Mail Exchange)</text>
  <text x="216" y="138" text-anchor="middle" class="d-t">Định tuyến Email (Số nhỏ ưu tiên cao)</text>
  <text x="216" y="155" text-anchor="middle" class="d-s">10 mail1.example.com · 20 mail2</text>

  <rect x="382" y="100" width="284" height="68" rx="9" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="524" y="120" text-anchor="middle" class="d-m">PTR (Reverse DNS)</text>
  <text x="524" y="138" text-anchor="middle" class="d-t">Tra ngược IP → Tên miền</text>
  <text x="524" y="155" text-anchor="middle" class="d-s">10.113.0.203.in-addr.arpa → mail1</text>
</svg>

### Bảng chi tiết 6 bản ghi DNS & Triệu chứng khi sai

| Loại | Tên đầy đủ | Chức năng | Quy tắc & Lỗi kinh điển trong đề thi |
|---|---|---|---|
| **`A`** | Address (IPv4) | Ánh xạ tên miền → địa chỉ **IPv4 32-bit** | Sai IP trong bản ghi `A` khiến người dùng kết nối nhầm máy chủ hoặc timeout; web lỗi dù ping IP thật vẫn thông. |
| **`AAAA`** | Quad-A (IPv6) | Ánh xạ tên miền → địa chỉ **IPv6 128-bit** | Máy trạm ưu tiên IPv6 gặp lỗi truy cập nếu bản ghi `AAAA` trỏ sai IPv6 cũ (dù bản ghi `A` IPv4 vẫn đúng!). |
| **`CNAME`** | Canonical Name | Tạo **bí danh (alias)** trỏ tên miền này sang **một tên miền khác** (không trỏ trực tiếp sang IP!) | **Cấm** đặt CNAME cùng tồn tại với bản ghi khác tại **gốc miền (zone apex như `example.com`)**; `MX` và `NS` **không được** trỏ vào một `CNAME` (RFC 2181). |
| **`MX`** | Mail Exchange | Chỉ định máy chủ nhận thư điện tử (SMTP) cho một tên miền, kèm số **Priority / Preference** | **Số Preference NHỎ HƠN = độ ưu tiên CAO HƠN!** (`10` được thử trước `20`). Bản ghi MX trỏ tới **tên host** (`mail1.example.com`) nên máy chủ đó bắt buộc phải có bản ghi `A`/`AAAA` đi kèm! |
| **`NS`** | Name Server | Khai báo máy chủ DNS có thẩm quyền (**Authoritative**) quản lý vùng tên miền đó | Sai bản ghi `NS` khiến toàn bộ tên miền (cả web lẫn email) mất khả năng phân giải trên Internet (`SERVFAIL`). |
| **`PTR`** | Pointer | Phân giải ngược (**Reverse DNS**): IP → tên miền (`in-addr.arpa` cho IPv4; `ip6.arpa` cho IPv6) | Rất quan trọng cho **Mail Server**: nhiều hệ thống lọc thư rác (anti-spam) từ chối nhận thư nếu IP gửi đi không có bản ghi `PTR` khớp tên miền! |

## 4. Câu lệnh chẩn đoán DNS (Windows, Linux/macOS & Cisco IOS)

### A. Trên Windows (`nslookup`) & Linux/macOS (`dig`)

```bash
# Kiểm tra bản ghi A / AAAA của trang web
nslookup -type=A www.example.com
nslookup -type=AAAA www.example.com

# Kiểm tra bản ghi Mail (MX) và máy chủ ủy quyền (NS)
nslookup -type=MX example.com
dig example.com MX +short
dig example.com NS +short

# Kiểm tra phân giải ngược (PTR) cho IP Mail Server 203.0.113.25
nslookup -type=PTR 203.0.113.25
dig -x 203.0.113.25 +short
```

Output mẫu `dig example.com MX` (rút gọn):

```ios-output
;; QUESTION SECTION:
;example.com.                   IN      MX

;; ANSWER SECTION:
example.com.            3600    IN      MX      10 mail1.example.com.
example.com.            3600    IN      MX      20 mail2.example.com.

;; ADDITIONAL SECTION:
mail1.example.com.      3600    IN      A       203.0.113.25
mail2.example.com.      3600    IN      A       203.0.113.26
```

Giải thích từng dòng:
- `3600`: giá trị **TTL = 3600 giây (1 giờ)** — thời gian tối đa các DNS resolver trung gian được lưu đệm kết quả này.
- `10 mail1.example.com.` và `20 mail2.example.com.`: máy chủ gửi thư luôn thử gửi tới `mail1` trước (`10 < 20`), chỉ chuyển sang `mail2` khi `mail1` không phản hồi.
- `ADDITIONAL SECTION`: đính kèm sẵn bản ghi `A` của `mail1`/`mail2` (gọi là glue/additional records) giúp tiết kiệm một lượt hỏi DNS.

### B. Kiểm tra DNS trên Cisco IOS (`Global Config` & `Privileged EXEC`)

```cisco
R1(config)# ip domain lookup
R1(config)# ip name-server 192.168.100.53
R1(config)# end
R1# show hosts
```

## 5. Lab thực hành (Host CLI + Wireshark + Packet Tracer)

1. **Host CLI + Wireshark (máy thật):** Mở Wireshark bắt gói trên card mạng đang dùng với bộ lọc hiển thị **`dns`**. Mở Terminal chạy lần lượt:
   - `nslookup -type=A cisco.com`
   - `nslookup -type=MX gmail.com`
   - `nslookup -type=PTR 8.8.8.8`
   Quan sát trong Wireshark gói `Standard query` (UDP đích 53) và gói `Standard query response` trả về mã trạng thái `No error` (`0`) hay `No such name / NXDOMAIN` (`3`).
2. **Packet Tracer:** Dựng `PC1` ↔ `SW1` ↔ `DNS-Server (192.168.10.53)` + `Web-Server (192.168.10.80)`. Trong `DNS-Server → Services → DNS`, tạo bản ghi `A` cho `web.lab.local → 192.168.10.80` và `CNAME` cho `portal.lab.local → web.lab.local`. Truy cập `http://portal.lab.local` từ `PC1`, sau đó cố tình sửa sai IP bản ghi `A` thành `192.168.10.99` để quan sát lỗi và dùng `nslookup` trên PC1 bắt bệnh!

## 6. Lỗi hay gặp và cách troubleshoot

1. **Nhận lỗi `NXDOMAIN` (Non-Existent Domain):** Tên miền truy vấn **không tồn tại** trên máy chủ Authoritative (sai chính tả bản ghi, quên tạo bản ghi `A`/`CNAME`, hoặc quên dấu chấm kết thúc **FQDN – Fully Qualified Domain Name**, tên miền đầy đủ có dấu chấm cuối như `web.lab.local.`, trong file zone khiến DNS tự nối thêm tên miền gốc thành `web.lab.local.lab.local`!).
2. **Nhận lỗi `SERVFAIL`:** Máy chủ DNS không liên lạc được với Authoritative Name Server (sai bản ghi **`NS`**, lỗi chữ ký bảo mật **DNSSEC – DNS Security Extensions**, hoặc tường lửa chặn **UDP/TCP 53**).
3. **Trang web vẫn vào bình thường nhưng toàn bộ email gửi tới tên miền bị trả lại (bounce):** Thiếu bản ghi **`MX`**, bản ghi `MX` trỏ sai tên host không có bản ghi `A`, hoặc đặt nhầm số Preference khiến thư đổ về máy chủ dự phòng đang tắt.
4. **Gửi email ra ngoài (Gmail/Outlook) bị từ chối hoặc vào thẳng hộp Thư rác:** IP Public của Mail Server thiếu bản ghi phân giải ngược **`PTR`** (Reverse DNS) hoặc `PTR` không khớp với tên máy chủ SMTP.
5. **Vừa sửa bản ghi DNS xong nhưng máy trạm vẫn ra IP cũ:** Do bộ nhớ đệm **TTL cũ chưa hết hạn** (trên Windows chạy `ipconfig /flushdns` để xóa cache cục bộ và truy vấn trực tiếp vào Authoritative NS bằng `nslookup web.example.com ns1.example.com`).

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm phân biệt 6 bản ghi DNS, 1 bài troubleshooting đọc kết quả `dig`/`nslookup` sửa lỗi Mail Server và 1 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **DNS** chạy trên **UDP 53** (truy vấn chuẩn) và **TCP 53** (Zone Transfer & gói phản hồi lớn), phân giải tên miền thành IP nhờ hệ thống phân cấp Root → TLD → Authoritative NS.
2. **`A`** ánh xạ tên → **IPv4**; **`AAAA`** ánh xạ tên → **IPv6**; **`CNAME`** ánh xạ bí danh → **một tên miền khác** (không trỏ trực tiếp IP).
3. **`MX`** chỉ định máy chủ nhận Email — **số Priority/Preference NHỎ HƠN được ưu tiên CAO HƠN** (`10` trước `20`), và tên đích của MX bắt buộc phải có bản ghi `A`/`AAAA`.
4. **`NS`** xác định máy chủ DNS có thẩm quyền của miền; **`PTR`** thực hiện tra ngược **IP → tên miền** (`in-addr.arpa`), rất quan trọng để chống lỗi spam cho Mail Server.
5. Dùng **`nslookup -type=<A|AAAA|CNAME|MX|NS|PTR>`** hoặc **`dig`** kết hợp kiểm tra mã lỗi `NXDOMAIN`/`SERVFAIL` và cache **TTL** để chẩn đoán nhanh mọi sự cố tên miền.

## 9. Nguồn tham khảo

- IETF RFC 1035 — *Domain Names - Implementation and Specification*: [datatracker.ietf.org/doc/html/rfc1035](https://datatracker.ietf.org/doc/html/rfc1035)
- IETF RFC 3596 — *DNS Extensions to Support IP Version 6 (AAAA Record)*: [datatracker.ietf.org/doc/html/rfc3596](https://datatracker.ietf.org/doc/html/rfc3596)
- IETF RFC 2181 — *Clarifications to the DNS Specification*: [datatracker.ietf.org/doc/html/rfc2181](https://datatracker.ietf.org/doc/html/rfc2181)
- Wireshark Official Display Filter Reference — *DNS*: [wireshark.org/docs/dfref/d/dns.html](https://www.wireshark.org/docs/dfref/d/dns.html)
