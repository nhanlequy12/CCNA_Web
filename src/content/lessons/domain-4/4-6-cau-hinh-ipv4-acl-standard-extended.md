---
title: "IPv4 Access Control Lists (Standard, Extended, Numbered & Named)"
objectiveCode: "4.6"
objectiveTitleEn: "4.6 Configure IPv4 access control lists (standard, extended, numbered, and named ACLs)"
domainId: "domain-4"
order: 28
summary: "Thành thạo Wildcard Mask, quy tắc khớp tuần tự top-down và Implicit Deny Any, phân biệt dải số & vị trí đặt Standard vs Extended ACL, cấu hình Numbered/Named ACL, chỉnh sửa theo Sequence Number và áp lên interface/VTY."
estimatedMinutes: 50
labTools: ["Packet Tracer"]
keyTerms: ["ACL (Access Control List)", "Wildcard Mask", "Standard vs Extended ACL", "Implicit Deny Any", "Sequence Number", "ip access-group / access-class"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `4.6` — *Configure IPv4 access control lists (standard, extended, numbered, and named ACLs)* (Domain 4.0 – 20%).

Học xong bài này, bạn sẽ làm được:
- Quy đổi tức thì giữa Subnet Mask và **Wildcard Mask** (và hiểu từ khóa rút gọn `host` và `any`).
- Phân biệt đầy đủ **Standard ACL** với **Extended ACL** (dải số, tiêu chí lọc và quy tắc vàng về **vị trí đặt gần Đích hay gần Nguồn**).
- Cấu hình thành thạo cả **Numbered ACL** lẫn **Named ACL**, biết chèn/xóa từng dòng lệnh (**ACE – Access Control Entry**) bằng **Sequence Number** mà không làm sập toàn bộ danh sách.
- Áp ACL chính xác vào cổng mạng (`ip access-group <id> in|out`) hoặc đường quản trị SSH (`access-class <id> in`) và kiểm chứng bộ đếm gói khớp (`show access-lists`).

## 2. Vì sao cần? (Ví dụ thực tế)

Mặc định, Router là thiết bị "rất hiền": hễ có tuyến trong bảng định tuyến là nó cho mọi mạng nói chuyện tự do với nhau. Nhưng trong công ty thật, mạng **Khách (Guest VLAN 30)** chỉ được phép ra Internet (HTTP/HTTPS), tuyệt đối **không được kết nối tới máy chủ Kế toán (`10.10.20.50`)** hay SSH vào cổng quản trị Router!

**ACL (Access Control List — Danh sách kiểm soát truy cập)** giống như một người bảo vệ đứng ngay cửa cổng Router, cầm một danh sách các điều luật (**ACE**) để quyết định cho phép (**`permit`**) hay chặn bỏ (**`deny`**) từng gói tin đi qua theo chiều vào (**`in`**) hoặc chiều ra (**`out`**).

## 3. Giải thích khái niệm: Nguyên lý vàng & Bảng so sánh

### Ba nguyên lý bất biến của Cisco IPv4 ACL
1. **Xử lý tuần tự từ trên xuống dưới (Top-Down, First Match Wins):** Router so sánh gói tin với dòng 10, nếu chưa khớp thì xuống dòng 20... Hễ khớp dòng nào đầu tiên là **thực thi ngay (`permit` hoặc `deny`) và DỪNG kiểm tra các dòng phía dưới!** → Vì vậy luôn đặt **luật cụ thể (`host`) ở TRÊN, luật tổng quát (`subnet`/`any`) ở DƯỚI**!
2. **Dòng ẩn `deny any` ở cuối cùng (Implicit Deny Any):** Cuối mọi ACL luôn tồn tại một dòng chặn tất cả vô hình (không hiện trong `show running-config`). Nếu bạn chỉ viết 1 dòng `deny` mà quên thêm dòng `permit` ở dưới, **toàn bộ lưu lượng sẽ bị chặn sạch**!
3. **Quy tắc 1-1-1 trên mỗi cổng:** Trên mỗi cổng Router, tại một thời điểm chỉ gắn được tối đa **1 ACL / 1 chiều (`in` hoặc `out`) / 1 giao thức Layer 3 (IPv4 hoặc IPv6)**. Ngoài ra, ACL chiều **`out`** trên cổng Router **KHÔNG lọc lưu lượng do chính bản thân Router đó tự sinh ra** (router-generated traffic).

### Wildcard Mask (Mặt nạ ký tự đại diện)
Ngược với Subnet Mask, trong **Wildcard Mask**:
- Bit **`0`** = **BẮT BUỘC KHỚP** chính xác bit địa chỉ IP.
- Bit **`1`** = **BỎ QUA** (không quan tâm bit đó là 0 hay 1).
- **Mẹo tính nhanh trong 2 giây:** Lấy `255.255.255.255` trừ đi Subnet Mask!
  - `/24` (`255.255.255.0`) → Wildcard = **`0.0.0.255`**
  - `/26` (`255.255.255.192`) → Wildcard = **`0.0.0.63`**
  - `/32` (1 máy duy nhất) → Wildcard = `0.0.0.0` (viết gọn: **`host 192.168.10.5`**)
  - `/0` (mọi địa chỉ) → Wildcard = `255.255.255.255` (viết gọn: **`any`**)

### Bảng so sánh Standard ACL vs Extended ACL

| Tiêu chí | Standard IPv4 ACL | Extended IPv4 ACL |
|---|---|---|
| **Dải số (Numbered)** | **`1 – 99`** và **`1300 – 1999`** | **`100 – 199`** và **`2000 – 2699`** |
| **Tiêu chí lọc** | **CHỈ lọc theo IP Nguồn (Source IP)** | Lọc đầy đủ: **Giao thức** (`ip`, `tcp`, `udp`, `icmp`), **Source IP/Port**, **Destination IP/Port** |
| **Vị trí đặt khuyến nghị** | **GẦN ĐÍCH (Destination) nhất!** *(vì nó chỉ nhìn IP nguồn — nếu đặt gần nguồn sẽ chặn nhầm toàn bộ kết nối của máy đó tới mọi nơi khác!)* | **GẦN NGUỒN (Source) nhất!** *(vì nó lọc đích danh dịch vụ/IP đích → chặn rác ngay từ đầu, đỡ tốn băng thông chạy xuyên mạng!)* |
| **Ứng dụng đặc trưng** | Lọc IP được phép SSH vào `line vty` (`access-class`), chọn mạng chạy NAT | Chặn/mở chính xác cổng ứng dụng (HTTP 80, HTTPS 443, SSH 22, DNS 53, Ping ICMP) giữa các VLAN |

<svg viewBox="0 0 700 170" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ vị trí đặt Extended ACL gần nguồn R1 G0/0 inbound và Standard ACL gần đích R2 G0/1 outbound">
  <style>
    .l-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .l-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .l-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .l-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="16" y="34" width="128" height="64" rx="9" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="80" y="58" text-anchor="middle" class="l-t">Guest LAN</text>
  <text x="80" y="78" text-anchor="middle" class="l-s">192.168.30.0/24</text>

  <line x1="144" y1="66" x2="218" y2="66" stroke="var(--brand-accent)" stroke-width="2"/>
  <rect x="218" y="34" width="106" height="64" rx="9" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.6"/>
  <text x="271" y="58" text-anchor="middle" class="l-t">R1</text>
  <text x="271" y="78" text-anchor="middle" class="l-m">G0/0 (IN)</text>

  <line x1="324" y1="66" x2="394" y2="66" stroke="var(--border-line)" stroke-width="2"/>
  <rect x="394" y="34" width="106" height="64" rx="9" fill="var(--status-ok-soft)" stroke="var(--status-ok)" stroke-width="1.6"/>
  <text x="447" y="58" text-anchor="middle" class="l-t">R2</text>
  <text x="447" y="78" text-anchor="middle" class="l-o">G0/1 (OUT)</text>

  <line x1="500" y1="66" x2="556" y2="66" stroke="var(--status-ok)" stroke-width="2"/>
  <rect x="556" y="34" width="128" height="64" rx="9" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="620" y="58" text-anchor="middle" class="l-t">Server LAN</text>
  <text x="620" y="78" text-anchor="middle" class="l-s">10.10.20.0/24</text>

  <rect x="165" y="114" width="206" height="40" rx="8" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="268" y="132" text-anchor="middle" class="l-m">Đặt Extended ACL tại đây</text>
  <text x="268" y="147" text-anchor="middle" class="l-s">Gần nguồn (R1 G0/0 in)</text>

  <rect x="386" y="114" width="212" height="40" rx="8" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="492" y="132" text-anchor="middle" class="l-o">Đặt Standard ACL tại đây</text>
  <text x="492" y="147" text-anchor="middle" class="l-s">Gần đích (R2 G0/1 out)</text>
</svg>

## 4. Câu lệnh cấu hình Numbered & Named IPv4 ACL (Cisco IOS)

### A. Numbered Standard ACL & Giới hạn SSH vào VTY (`Global Config` & `Line Config`)

```cisco
! Chỉ cho phép Subnet quản trị 192.168.100.0/24 SSH vào Router
R1(config)# access-list 10 permit 192.168.100.0 0.0.0.255
R1(config)# line vty 0 4
R1(config-line)# access-class 10 in
R1(config-line)# exit
```
*(Chú ý: Áp ACL lên cổng vật lý/SVI dùng **`ip access-group`**, còn áp lên đường VTY bắt buộc dùng **`access-class`**!)*

### B. Named Extended ACL (Khuyên dùng trong mọi hệ thống thực tế) (`Global Config`)

*Yêu cầu:* Mạng `192.168.30.0/24` **chỉ được phép** truy cập HTTPS (TCP 443) tới Web Server `10.10.20.50`, **chặn** SSH (TCP 22) tới mạng `10.10.20.0/24`, và cho phép mọi lưu lượng ra Internet còn lại:

```cisco
R1(config)# ip access-list extended GUEST_FILTER
R1(config-ext-nacl)# permit tcp 192.168.30.0 0.0.0.255 host 10.10.20.50 eq 443
R1(config-ext-nacl)# deny tcp 192.168.30.0 0.0.0.255 10.10.20.0 0.0.0.255 eq 22 log
R1(config-ext-nacl)# deny ip 192.168.30.0 0.0.0.255 10.10.20.0 0.0.0.255
R1(config-ext-nacl)# permit ip any any
R1(config-ext-nacl)# exit

! Áp vào cổng gần nguồn nhất (chiều IN của cổng Guest LAN)
R1(config)# interface gigabitEthernet 0/0
R1(config-if)# ip access-group GUEST_FILTER in
R1(config-if)# end
```

### C. Chèn / Xóa từng dòng theo Sequence Number (Ưu điểm lớn của Named ACL)

```cisco
R1(config)# ip access-list extended GUEST_FILTER
R1(config-ext-nacl)# 15 permit tcp 192.168.30.0 0.0.0.255 host 10.10.20.50 eq 80
R1(config-ext-nacl)# no 20
R1(config-ext-nacl)# end
```

### D. Kiểm tra & Đọc bộ đếm Match (`Privileged EXEC`)

```cisco
R1# show access-lists
R1# show ip interface gigabitEthernet 0/0 | include access list
```

Output mẫu `show access-lists`:

```ios-output
Extended IP access list GUEST_FILTER
    10 permit tcp 192.168.30.0 0.0.0.255 host 10.10.20.50 eq 443 (48 matches)
    15 permit tcp 192.168.30.0 0.0.0.255 host 10.10.20.50 eq www
    30 deny ip 192.168.30.0 0.0.0.255 10.10.20.0 0.0.0.255 (12 matches)
    40 permit ip any any (310 matches)
```

Giải thích từng dòng:
- `10, 15, 30, 40`: số thứ tự (**Sequence Number**), IOS tự đánh bước nhảy 10 (`10, 20, 30...`) để chừa chỗ cho bạn chèn thêm dòng `15` ở giữa sau này!
- `(48 matches)` / `(12 matches)`: số gói tin thực tế đã khớp từng luật — cực kỳ hữu ích khi troubleshoot xem gói tin đang bị luật nào chặn. *(Lưu ý: `eq 80` tự hiển thị thành `eq www` trong IOS!)*

## 5. Lab thực hành (Packet Tracer)

**Topology:** `Guest-PC (192.168.30.10/24)` ↔ `R1 (G0/0: .30.1, G0/1: 10.10.20.1/24)` ↔ `WebSrv (10.10.20.50/24)` + `Admin-PC (10.10.20.10/24)`.
1. Kiểm tra ban đầu từ `Guest-PC`: ping `10.10.20.50` thành công và mở trình duyệt vào `http://10.10.20.50` thành công.
2. Trên `R1`, tạo Named Extended ACL `GUEST_IN`: cho phép `tcp 192.168.30.0 0.0.0.255 host 10.10.20.50 eq 80`, chặn `icmp any host 10.10.20.50`, và cho phép `permit ip any any` ở cuối.
3. Gắn `ip access-group GUEST_IN in` trên `R1 G0/0`.
4. Kiểm thử lại từ `Guest-PC`: mở `http://10.10.20.50` **vẫn vào được**, nhưng `ping 10.10.20.50` bị báo `Destination host unreachable`! Chạy `show access-lists` trên `R1` xem bộ đếm `matches` tăng ở cả 2 dòng!

## 6. Lỗi hay gặp và cách troubleshoot

1. **Tạo xong ACL nhưng lọc không có tác dụng gì cả (`0 matches`):** Quên áp ACL lên cổng bằng `ip access-group <name> in|out`, hoặc áp **nhầm chiều** (`out` thay vì `in`, khiến chiều nguồn/đích bị ngược!).
2. **Mất sạch mọi kết nối qua cổng ngay sau khi gắn ACL:** Viết luật `deny` xong **quên viết `permit ip any any`** (hoặc `permit any` với Standard ACL) ở cuối, khiến dòng ẩn **Implicit Deny Any** chặn toàn bộ lưu lượng hợp lệ!
3. **Lỗi bóng mờ (`Rule Shadowing`) — luật chặn riêng một máy ở dưới bị vô hiệu hóa hoàn toàn (`0 matches`):** Đặt dòng tổng quát `permit 192.168.30.0 0.0.0.255 any` **nằm phía trên** dòng cụ thể `deny host 192.168.30.99 any`! Do nguyên tắc *First Match Wins*, gói tin từ `.30.99` đã khớp ngay dòng `permit` ở trên và đi qua luôn.
4. **Dùng nhầm `ip access-group` trên `line vty`:** VTY chỉ nhận lệnh **`access-class <id|name> in`** (và chuẩn nhất là dùng Standard ACL).

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm về Wildcard Mask, thứ tự xử lý ACE & vị trí đặt ACL, 1 bài troubleshooting lỗi bóng mờ (shadowing) / Implicit Deny, 1 bài điền cấu hình Named Extended ACL và 2 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **ACL** kiểm tra từng dòng **từ trên xuống dưới** (*First Match Wins*) và luôn có một dòng **`deny any` ẩn (Implicit Deny)** ở cuối cùng.
2. **Wildcard Mask** đảo ngược Subnet Mask (`0` = bắt buộc khớp, `1` = bỏ qua); tính nhanh bằng `255.255.255.255 - Subnet Mask` (`host` = `0.0.0.0`, `any` = `255.255.255.255`).
3. **Standard ACL (`1–99`, `1300–1999`)** chỉ lọc theo **Source IP** → đặt **gần Đích** nhất; **Extended ACL (`100–199`, `2000–2699`)** lọc cả Protocol/Source/Dest/Port → đặt **gần Nguồn** nhất.
4. **Named ACL** cho phép chèn hoặc xóa chính xác từng dòng bằng **Sequence Number** (`10, 15, 20...`) mà không phải xóa lại toàn bộ danh sách.
5. Gắn ACL lên cổng bằng **`ip access-group <id|name> in|out`**, lên VTY bằng **`access-class <id|name> in`**, và kiểm tra bộ đếm gói khớp bằng **`show access-lists`**.

## 9. Nguồn tham khảo

- Cisco IOS XE 17 Security Configuration Guide — *Access Control Lists (ACLs)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_data_acl/configuration/xe-17/sec-data-acl-xe-17-book.html)
- Cisco IOS Security Command Reference (Commands A to C) — *access-list, access-class*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/security/a1/sec-a1-cr-book.html)
- Cisco IOS XE 17 Command Reference Index — *ip access-list, ip access-group, show access-lists*: [cisco.com](https://www.cisco.com/c/en/us/support/ios-nx-os-software/ios-xe-17/products-command-reference-list.html)
