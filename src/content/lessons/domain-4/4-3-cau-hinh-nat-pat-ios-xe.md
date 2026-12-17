---
title: "NAT tĩnh, NAT động và PAT (Overload) trên Cisco IOS XE"
objectiveCode: "4.3"
objectiveTitleEn: "4.3 Configure NAT/PAT on IOS XE routers"
domainId: "domain-4"
order: 25
summary: "Nắm chắc 4 thuật ngữ địa chỉ NAT (Inside/Outside × Local/Global), cấu hình chuẩn Static NAT, Dynamic NAT Pool và PAT (Overload) trên Router Cisco IOS XE cùng kỹ năng đọc bảng show ip nat translations."
estimatedMinutes: 45
labTools: ["Packet Tracer"]
keyTerms: ["NAT (Network Address Translation)", "PAT / NAT Overload", "Inside Local / Inside Global", "Outside Local / Outside Global", "ip nat inside / outside"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `4.3` — *Configure NAT/PAT on IOS XE routers* (Domain 4.0 – 20%).

Học xong bài này, bạn sẽ làm được:
- Phân biệt rành mạch 4 loại địa chỉ trong NAT: **Inside Local**, **Inside Global**, **Outside Local**, và **Outside Global**.
- Cấu hình thành thạo cả 3 chế độ NAT trên Cisco IOS XE: **Static NAT** (1-đổi-1 cho máy chủ), **Dynamic NAT** (pool nhiều-đổi-nhiều), và **PAT / NAT Overload** (nhiều-đổi-1 dùng số cổng TCP/UDP).
- Đọc hiểu output của `show ip nat translations` và `show ip nat statistics` để chẩn đoán lỗi quên khai báo `ip nat inside/outside`, sai ACL hoặc thiếu từ khóa `overload`.

## 2. Vì sao cần? (Ví dụ thực tế)

Không gian địa chỉ IPv4 công cộng (**Public IPv4**) trên toàn cầu đã cạn kiệt từ lâu. Các công ty và hộ gia đình dùng địa chỉ nội bộ **Private IPv4 (RFC 1918)** như `192.168.10.0/24` hay `10.0.0.0/8` — nhưng các Router ngoài Internet **cấm định tuyến địa chỉ Private**!

Nhờ **NAT (Network Address Translation)** — đặc biệt là biến thể **PAT (Port Address Translation / NAT Overload)** — một văn phòng 500 máy tính dùng IP Private chỉ cần thuê **duy nhất 1 địa chỉ IP Public** từ nhà mạng ISP là cả 500 máy có thể cùng lúc lướt web mượt mà. Ngược lại, khi muốn khách hàng từ Internet truy cập vào Web Server nội bộ, kỹ sư dùng **Static NAT** để ánh xạ cố định 1-1.

## 3. Giải thích khái niệm: 4 địa chỉ NAT & 3 loại NAT

### Quy tắc nhớ nhanh 4 thuật ngữ địa chỉ NAT (Chuẩn RFC 3022 & Cisco)
Hãy tách làm 2 vế cực kỳ dễ nhớ:
- **Inside** = thiết bị thuộc mạng **nội bộ của bạn**; **Outside** = thiết bị nằm **ngoài Internet**.
- **Local** = địa chỉ nhìn thấy khi đứng **bên trong mạng nội bộ**; **Global** = địa chỉ nhìn thấy khi đứng **bên ngoài Internet**.

| Thuật ngữ | Ý nghĩa trực quan | Ví dụ thực tế |
|---|---|---|
| **Inside Local** | Địa chỉ **Private thật** của máy nội bộ | `192.168.10.10` (PC1 trong văn phòng) |
| **Inside Global** | Địa chỉ **Public** đại diện cho máy nội bộ khi bước ra ngoài Internet | `203.0.113.1` (IP cổng WAN của Router sau khi NAT) |
| **Outside Global** | Địa chỉ **Public thật** của máy chủ ngoài Internet | `8.8.8.8` (Google DNS Server) |
| **Outside Local** | Địa chỉ của máy chủ ngoài Internet nhìn từ phía trong *(thường **giống hệt** Outside Global, trừ trường hợp hiếm khi chạy **Destination NAT** — dịch địa chỉ đích)* | `8.8.8.8` |

<svg viewBox="0 0 700 190" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ dịch địa chỉ PAT Overload từ Inside Local 192.168.10.10 và .11 sang Inside Global 203.0.113.1 với số cổng nguồn khác nhau">
  <style>
    .n-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .n-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .n-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .n-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="16" y="16" width="166" height="58" rx="9" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="99" y="37" text-anchor="middle" class="n-t">PC1 (Inside Local)</text>
  <text x="99" y="57" text-anchor="middle" class="n-m">192.168.10.10:50123</text>

  <rect x="16" y="96" width="166" height="58" rx="9" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="99" y="117" text-anchor="middle" class="n-t">PC2 (Inside Local)</text>
  <text x="99" y="137" text-anchor="middle" class="n-m">192.168.10.11:50123</text>

  <line x1="182" y1="45" x2="254" y2="75" stroke="var(--brand-accent)" stroke-width="1.8"/>
  <line x1="182" y1="125" x2="254" y2="95" stroke="var(--brand-accent)" stroke-width="1.8"/>

  <rect x="254" y="28" width="194" height="114" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.7"/>
  <text x="351" y="51" text-anchor="middle" class="n-t">Router NAT (IOS XE)</text>
  <text x="351" y="70" text-anchor="middle" class="n-s">G0/0: ip nat inside</text>
  <text x="351" y="86" text-anchor="middle" class="n-s">G0/1: ip nat outside</text>
  <text x="351" y="106" text-anchor="middle" class="n-o">PAT Overload Table:</text>
  <text x="351" y="122" text-anchor="middle" class="n-m">.10 → 203.0.113.1:50123</text>
  <text x="351" y="135" text-anchor="middle" class="n-m">.11 → 203.0.113.1:50124</text>

  <line x1="448" y1="85" x2="518" y2="85" stroke="var(--status-ok)" stroke-width="2.2"/>

  <rect x="518" y="45" width="166" height="80" rx="10" fill="var(--status-ok-soft)" stroke="var(--status-ok)" stroke-width="1.6"/>
  <text x="601" y="68" text-anchor="middle" class="n-t">Web Server (Internet)</text>
  <text x="601" y="88" text-anchor="middle" class="n-o">Outside Global</text>
  <text x="601" y="107" text-anchor="middle" class="n-m">93.184.216.34:443</text>

  <text x="350" y="176" text-anchor="middle" class="n-s">Khi PC1 và PC2 trùng cổng nguồn 50123, PAT tự đổi cổng của PC2 thành 50124 để phân biệt khi gói trả lời quay về!</text>
</svg>

### Ba chế độ NAT trên IOS XE
1. **Static NAT (1-to-1 cố định):** Ánh xạ vĩnh viễn 1 Inside Local ↔ 1 Inside Global. Cho phép kết nối khởi tạo từ **cả trong ra ngoài lẫn từ ngoài Internet vào trong** (chuyên dùng cho Web/Mail Server).
2. **Dynamic NAT (Pool nhiều-đổi-nhiều, không `overload`):** Cấp tạm một IP Public còn trống từ một dải (`pool`) theo kiểu ai đến trước lấy trước (FCFS). Nếu pool chỉ có 5 IP Public thì máy thứ 6 phải chờ!
3. **PAT / NAT Overload (Nhiều-đổi-1):** Giống Dynamic NAT (hoặc dùng thẳng IP của cổng WAN) nhưng thêm từ khóa **`overload`**. Router gắn thêm **số cổng nguồn TCP/UDP duy nhất** (tối đa hàng chục nghìn phiên đồng thời trên cùng **1 IP Public**!).

## 4. Câu lệnh cấu hình NAT/PAT (Cisco IOS XE)

### Bước bắt buộc cho mọi loại NAT: đánh dấu cổng Inside & Outside (`Interface Config`)

```cisco
R1(config)# interface gigabitEthernet 0/0/0
R1(config-if)# ip nat inside
R1(config-if)# interface gigabitEthernet 0/0/1
R1(config-if)# ip nat outside
R1(config-if)# exit
```

### A. Static NAT (1-to-1 cho Web Server `192.168.10.100` → `203.0.113.10`) (`Global Config`)

```cisco
R1(config)# ip nat inside source static 192.168.10.100 203.0.113.10
```

### B. Dynamic NAT (Pool không Overload) (`Global Config`)

```cisco
! ACL dùng Wildcard Mask (đảo ngược Subnet Mask: 255.255.255.255 - 255.255.255.0 = 0.0.0.255; sẽ học sâu ở bài 4.6)
R1(config)# access-list 1 permit 192.168.10.0 0.0.0.255
R1(config)# ip nat pool PUB_POOL 203.0.113.20 203.0.113.30 netmask 255.255.255.0
R1(config)# ip nat inside source list 1 pool PUB_POOL
```

### C. PAT / NAT Overload (Phổ biến nhất thực tế — dùng thẳng IP cổng WAN) (`Global Config`)

```cisco
R1(config)# ip access-list standard NAT_LAN
R1(config-std-nacl)# permit 192.168.10.0 0.0.0.255
R1(config-std-nacl)# exit
R1(config)# ip nat inside source list NAT_LAN interface gigabitEthernet 0/0/1 overload
```
*(Nếu dùng PAT với 1 dải pool nhiều IP công cộng, thêm chữ `overload` ở cuối: `ip nat inside source list NAT_LAN pool PUB_POOL overload`.)*

### D. Lệnh kiểm tra & Giải thích từng cột (`Privileged EXEC`)

```cisco
R1# show ip nat translations
R1# show ip nat statistics
```

Output mẫu `show ip nat translations`:

```ios-output
Pro  Inside global         Inside local          Outside local         Outside global
tcp  203.0.113.1:50123     192.168.10.10:50123   93.184.216.34:443     93.184.216.34:443
tcp  203.0.113.1:50124     192.168.10.11:50123   93.184.216.34:443     93.184.216.34:443
---  203.0.113.10          192.168.10.100        ---                   ---
```

Giải thích:
- Dòng 1 & 2 (`Pro = tcp`): các phiên **PAT (Overload)** đang hoạt động; để ý `192.168.10.11:50123` đã được đổi cổng thành `203.0.113.1:50124` để không đụng với `PC1`.
- Dòng 3 (`Pro = ---`, Outside `---`): bản ghi **Static NAT** tồn tại thường trực trong bảng ngay cả khi chưa có lưu lượng.

## 5. Lab thực hành (Packet Tracer)

**Topology:** `PC1 (192.168.10.10/24)` + `WebSrv (192.168.10.100/24)` ↔ `SW1` ↔ `R1 (G0/0: 192.168.10.1/24, G0/1: 203.0.113.1/30)` ↔ `ISP-Router (203.0.113.2/30)` ↔ `Internet-PC (8.8.8.8/24)`.
1. Trên `R1`, đặt Default Route `ip route 0.0.0.0 0.0.0.0 203.0.113.2`. Không cấu hình tuyến về `192.168.10.0/24` trên `ISP-Router` (mô phỏng Internet thật không biết IP Private!).
2. Cấu hình `ip nat inside` trên `G0/0`, `ip nat outside` trên `G0/1`, bật **PAT Overload** cho mạng `192.168.10.0/24` ra cổng `G0/1`.
3. Từ `PC1`, chạy `ping 8.8.8.8` → thành công! Chạy `show ip nat translations` trên `R1` để quan sát bản ghi `icmp` được tạo động.
4. Thêm **Static NAT** ánh xạ `192.168.10.100` ↔ `203.0.113.10` (và trên `ISP-Router` thêm tuyến cho `203.0.113.0/24` về R1), rồi từ `Internet-PC` mở trình duyệt truy cập `http://203.0.113.10` → tải thành công trang web nội bộ!

## 6. Lỗi hay gặp và cách troubleshoot

1. **Bảng `show ip nat translations` hoàn toàn trống (hoặc `misses` tăng không đổi):** 80% do **quên đặt `ip nat inside` / `ip nat outside`** trên cổng, hoặc **đặt ngược** hai cổng với nhau! Chạy `show ip nat statistics` để kiểm tra đúng dòng `Inside interfaces:` và `Outside interfaces:`.
2. **Viết nhầm Subnet Mask thay vì Wildcard Mask trong ACL khớp NAT:** ACL dùng **Wildcard Mask** (`0.0.0.255` cho `/24`), trong khi lệnh `ip nat pool` lại dùng **Subnet Mask** (`netmask 255.255.255.0`).
3. **Chỉ 1 hoặc vài máy đầu tiên ra được Internet, máy sau bị rớt:** Quên thêm từ khóa **`overload`** ở cuối lệnh `ip nat inside source list ...` khiến Router chạy Dynamic NAT (1-1 tạm thời) thay vì PAT!
4. **Sửa cấu hình NAT xong nhưng bảng cũ vẫn kẹt:** Chạy lệnh **`clear ip nat translation *`** ở Privileged EXEC Mode để xóa các phiên dịch động cũ (bản ghi Static NAT sẽ không bị xóa).

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm về 4 thuật ngữ địa chỉ NAT và các loại NAT/PAT, 1 bài troubleshooting đọc `show ip nat statistics`, 1 bài điền cấu hình PAT Overload và 2 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **Inside Local** = IP Private thật của máy nội bộ; **Inside Global** = IP Public đại diện máy nội bộ ngoài Internet; **Outside Global** = IP Public thật của máy đích.
2. **Static NAT** ánh xạ cố định 1-1 (hỗ trợ kết nối đi vào từ Internet); **Dynamic NAT** mượn tạm IP Public từ pool (1-1); **PAT (Overload)** chia sẻ **1 IP Public cho hàng nghìn máy** bằng số cổng TCP/UDP.
3. Mọi cấu hình NAT đều **bắt buộc** khai báo đúng hướng **`ip nat inside`** (cổng phía LAN) và **`ip nat outside`** (cổng phía WAN/Internet).
4. Lệnh PAT chuẩn phổ biến nhất: `ip nat inside source list <ACL> interface <outside-if> overload`.
5. Dùng **`show ip nat translations`** để xem từng phiên đang dịch, **`show ip nat statistics`** để kiểm tra cổng inside/outside và **`clear ip nat translation *`** để làm sạch phiên động.

## 9. Nguồn tham khảo

- Cisco IOS XE 17 IP Addressing Services Configuration Guide — *Configuring Network Address Translation (NAT)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipaddr_nat/configuration/xe-17/nat-xe-17-book.html)
- Cisco IOS IP Addressing Services Command Reference — *ip nat inside source, show ip nat translations*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipaddr/command/ipaddr-cr-book.html)
- IETF RFC 3022 — *Traditional IP Network Address Translator (Traditional NAT)*: [datatracker.ietf.org/doc/html/rfc3022](https://datatracker.ietf.org/doc/html/rfc3022)
- IETF RFC 1918 — *Address Allocation for Private Internets*: [datatracker.ietf.org/doc/html/rfc1918](https://datatracker.ietf.org/doc/html/rfc1918)
