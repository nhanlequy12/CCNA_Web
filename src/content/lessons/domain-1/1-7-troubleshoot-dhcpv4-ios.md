---
title: "DHCPv4 Client, Server & Relay Agent (ip helper-address) trên Cisco IOS"
objectiveCode: "1.7"
objectiveTitleEn: "1.7 Troubleshoot DHCPv4 client, server, and relay on IOS devices"
domainId: "domain-1"
order: 13
summary: "Nắm trọn quy trình DORA 4 bước, cấu hình và xử lý sự cố Router Cisco làm DHCPv4 Server, DHCP Client và DHCP Relay Agent (ip helper-address) kèm lab Wireshark."
estimatedMinutes: 55
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["DHCPv4", "DORA", "UDP 67 / 68", "Excluded-Address", "DHCP Pool", "DHCP Relay Agent", "ip helper-address", "giaddr"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `1.7` — *Troubleshoot DHCPv4 client, server, and relay on IOS devices* (Domain 1.0 – 25%).

Học xong bài này, bạn sẽ làm được:
- Trình bày chính xác 4 bước **DORA (Discover – Offer – Request – Acknowledge)**, số cổng **UDP 67/68** và địa chỉ nguồn/đích ở từng bước.
- Cấu hình và kiểm tra thiết bị Cisco IOS đóng cả 3 vai trò: **DHCPv4 Server**, **DHCPv4 Client** (`ip address dhcp`) và **DHCPv4 Relay Agent** (`ip helper-address`).
- Khoanh vùng và sửa ngay 6 lỗi DHCPv4 hay xuất hiện nhất trong đề CCNA v2.0 (quên `excluded-address`, cạn pool/xung đột IP, đặt nhầm cổng `ip helper-address`, thiếu route quay về, tắt dịch vụ `no service dhcp`, hoặc sai `default-router`/`network`).

## 2. Vì sao cần? (Ví dụ thực tế)

Nếu công ty có 500 nhân viên mang laptop đi họp giữa 5 tầng lầu, không ai có thể ngồi gõ tay IP, Subnet Mask, Gateway và DNS cho từng máy. **DHCPv4 (Dynamic Host Configuration Protocol – RFC 2131)** tự động cấp toàn bộ thông số đó trong vòng chưa đầy 1 giây.

Tuy nhiên doanh nghiệp không đặt mỗi tầng 1 máy chủ DHCP — họ đặt **1 máy chủ DHCP tập trung** ở phòng Server (VLAN 99). Vì gói tin xin IP đầu tiên (`DHCP Discover`) là **Broadcast (`255.255.255.255`)** và **Router mặc định chặn Broadcast**, làm thế nào laptop ở tầng 3 xin được IP từ phòng Server? Đó chính là lúc **DHCP Relay Agent (`ip helper-address`)** tỏa sáng!

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Quy trình DORA 4 bước (RFC 2131)

| Bước | Tên gói tin | Chiều truyền | Src / Dst UDP Port | Kiểu gửi (tiêu chuẩn) | Nội dung chính |
|---|---|---|---|---|---|
| **1. D** | **DHCP Discover** | Client → Server | `68 → 67` | **Broadcast** (`0.0.0.0 → 255.255.255.255`) | *"Có DHCP Server nào ở đây không? Cấp IP cho tôi với!"* |
| **2. O** | **DHCP Offer** | Server → Client | `67 → 68` | Unicast hoặc Broadcast (tùy **cờ Broadcast bit** *do Client bật nếu chưa thể nhận Unicast trước khi có IP*) | Server đề xuất 1 IP khả dụng + Mask + Gateway + DNS + Thời hạn thuê (*Lease time*). |
| **3. R** | **DHCP Request** | Client → Server | `68 → 67` | **Broadcast** (`0.0.0.0 → 255.255.255.255`) | Client chấp nhận đề xuất của Server được chọn (gửi Broadcast để các Server khác nếu có biết mà thu hồi Offer!). |
| **4. A** | **DHCP Ack** | Server → Client | `67 → 68` | Unicast hoặc Broadcast | Server chốt cấp phát chính thức và ghi vào bảng Binding. |

*(Mẹo nhớ:* **T1 (50% lease time)** client gửi **Unicast** DHCP Request gia hạn trực tiếp với server cũ; **T2 (87.5% lease time)** nếu server cũ không trả lời, client gửi **Broadcast** DHCP Request xin bất kỳ server nào gia hạn!)

### Cơ chế DHCP Relay Agent (`ip helper-address`)

<svg viewBox="0 0 720 190" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ hoạt động của DHCP Relay Agent ip helper-address chuyển Broadcast thành Unicast">
  <style>
    .dh-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .dh-m { font: 600 11px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .dh-o { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .dh-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- PC -->
  <rect x="8" y="48" width="142" height="74" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="79" y="72" text-anchor="middle" class="dh-t">PC Client</text>
  <text x="79" y="90" text-anchor="middle" class="dh-s">Chưa có IP (0.0.0.0)</text>
  <text x="79" y="108" text-anchor="middle" class="dh-s">192.168.10.0/24</text>

  <!-- Arrow 1: Broadcast -->
  <line x1="150" y1="85" x2="264" y2="85" stroke="var(--status-warn)" stroke-width="2.5"/>
  <text x="207" y="66" text-anchor="middle" class="dh-s">1. DHCP Discover</text>
  <text x="207" y="79" text-anchor="middle" style="font: 700 10px 'JetBrains Mono', monospace; fill: var(--status-warn);">Broadcast .255</text>

  <!-- Router R1 -->
  <rect x="264" y="28" width="176" height="112" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="2"/>
  <text x="352" y="52" text-anchor="middle" class="dh-t">Router R1 (Relay)</text>
  <text x="352" y="72" text-anchor="middle" class="dh-m">G0/0: 192.168.10.1</text>
  <text x="352" y="90" text-anchor="middle" class="dh-o">ip helper-address</text>
  <text x="352" y="106" text-anchor="middle" class="dh-o">10.0.99.10</text>
  <text x="352" y="126" text-anchor="middle" class="dh-s">giaddr = 192.168.10.1</text>

  <!-- Arrow 2: Unicast -->
  <line x1="440" y1="85" x2="564" y2="85" stroke="var(--status-ok)" stroke-width="2.5"/>
  <text x="502" y="66" text-anchor="middle" class="dh-s">2. Unicast tới</text>
  <text x="502" y="79" text-anchor="middle" class="dh-o">10.0.99.10</text>

  <!-- DHCP Server -->
  <rect x="564" y="48" width="148" height="74" rx="8" fill="var(--surface-panel)" stroke="var(--status-ok)"/>
  <text x="638" y="72" text-anchor="middle" class="dh-t">DHCP Server</text>
  <text x="638" y="90" text-anchor="middle" class="dh-m">10.0.99.10/24</text>
  <text x="638" y="108" text-anchor="middle" class="dh-s">Chọn pool theo giaddr</text>

  <text x="360" y="168" text-anchor="middle" class="dh-s">QUAN TRỌNG: ip helper-address PHẢI đặt trên cổng LAN tiếp nhận Broadcast của Client (G0/0)!</text>
</svg>

Khi `R1` nhận `DHCP Discover` trên `G0/0` (nơi cấu hình `ip helper-address 10.0.99.10`):
1. `R1` đổi **Destination IP** từ `255.255.255.255` thành **Unicast `10.0.99.10`**.
2. `R1` đổi **Source IP** thành IP của chính cổng nhận vào (`192.168.10.1`) VÀ điền `192.168.10.1` vào trường **`giaddr` (Gateway IP Address)** bên trong gói DHCP.
3. DHCP Server đọc trường `giaddr` (`192.168.10.1`) nên biết ngay Client đang ở mạng `192.168.10.0/24` và rút đúng IP từ pool `192.168.10.0/24` để gửi Offer về cho `R1` (rồi `R1` chuyển lại cho Client)!

## 4. Câu lệnh Cisco IOS cho cả 3 vai trò & Giải thích output

### A. Router làm DHCPv4 Server (`Global Config` → `DHCP Pool Config`)

```cisco
R1# configure terminal
! 1. Loại trừ dải IP tĩnh (Gateway, Switch, Server, Printer) — chạy ở Global Config!
R1(config)# ip dhcp excluded-address 192.168.10.1 192.168.10.20

! 2. Tạo DHCP Pool và các thông số cấp phát
R1(config)# ip dhcp pool LAN-10
R1(dhcp-config)# network 192.168.10.0 255.255.255.0
R1(dhcp-config)# default-router 192.168.10.1
R1(dhcp-config)# dns-server 8.8.8.8 1.1.1.1
R1(dhcp-config)# domain-name lab.local
! Thời hạn thuê: 1 ngày 0 giờ 0 phút (mặc định của Cisco IOS là 1 ngày = 24 giờ)
R1(dhcp-config)# lease 1 0 0
R1(dhcp-config)# end
```

### B. Router làm DHCPv4 Relay Agent (`Interface Config` trên cổng hướng về Client!)

```cisco
R1(config)# interface gigabitEthernet 0/0
R1(config-if)# ip address 192.168.10.1 255.255.255.0
R1(config-if)# ip helper-address 10.0.99.10
R1(config-if)# no shutdown
```

*(Kiến thức phụ hay hỏi ở CCNA: lệnh `ip helper-address` mặc định không chỉ chuyển tiếp DHCP UDP 67/68 mà còn chuyển tiếp tổng cộng **8 dịch vụ UDP broadcast** gồm: TFTP 69, DNS 53, Time 37, **NetBIOS** Name 137 & Datagram 138 (*giao thức chia sẻ tên/tệp mạng Windows cũ*), **BOOTP** (*tiền thân của DHCP*)/DHCP Server 67 & Client 68, và **TACACS** 49 (*giao thức xác thực quản trị, học ở Domain 4*)!)*

### C. Router làm DHCPv4 Client (thường dùng cho cổng WAN nối ra ISP — `Interface Config`)

```cisco
R1(config)# interface gigabitEthernet 0/1
R1(config-if)# ip address dhcp
R1(config-if)# no shutdown
```

### Lệnh kiểm tra & Troubleshoot DHCPv4 (`Privileged EXEC`)

```cisco
R1# show ip dhcp binding
R1# show ip dhcp pool
R1# show ip dhcp conflict
R1# show ip interface gigabitEthernet 0/0 | include Helper
```

Output mẫu `show ip dhcp binding` & `show ip dhcp pool`:

```ios-output
R1# show ip dhcp binding
IP address       Client-ID/              Lease expiration        Type
                 Hardware address
192.168.10.21    0100.5079.6668.01       Dec 18 2026 09:30 AM    Automatic

R1# show ip dhcp pool
Pool LAN-10 :
 Utilization mark (high/low)    : 100 / 0
 Subnet size (first/next)       : 0 / 0
 Total addresses                : 254
 Leased addresses               : 1
 Excluded addresses             : 20
 Pending event                  : none
 1 subnet is currently in the pool :
 Current index        IP address range                    Leased/Excluded/Total
 192.168.10.22        192.168.10.1     - 192.168.10.254    1     / 20    / 254
```

Giải thích các dòng cần để mắt khi troubleshoot:
- `0100.5079.6668.01`: Tiền tố `01` ở đầu Client-ID biểu thị chuẩn **Ethernet**, theo sau là MAC `0050.7966.6801` của PC nhận IP.
- `Leased / Excluded / Total`: Nếu `Leased + Excluded = Total` (ví dụ `234 + 20 = 254`), nghĩa là **pool đã cạn sạch IP** → máy mới cắm vào sẽ rơi về APIPA `169.254.x.x`!
- `show ip dhcp conflict`: Trước khi cấp một IP, Cisco IOS DHCP Server mặc định gửi **2 gói ICMP Ping** để xem có máy nào đang dùng tĩnh IP đó không; nếu có phản hồi, IOS đánh dấu vào bảng conflict và **không cấp IP đó nữa** cho tới khi bạn xử lý trùng IP và chạy `clear ip dhcp conflict *`.

## 5. Lab thực hành (Packet Tracer + Wireshark)

**Phần A — Lab Packet Tracer (Đầy đủ DHCP Server + Relay Agent):**
- **Topology:** `PC1` ↔ `SW1` ↔ `R1 (G0/0: 192.168.10.1/24)` — `R1 (G0/1: 10.0.12.1/30)` ↔ `R2 (G0/1: 10.0.12.2/30)` | `R2` đóng vai trò **DHCP Server tập trung** cho mạng LAN của `R1`.
- **Bước cấu hình:**
  1. Đặt IP các cổng trên `R1` và `R2`, cấu hình tuyến tĩnh (*static route* — bạn sẽ học chi tiết lệnh `ip route` ở Domain 3, hiện tại chỉ cần gõ sẵn để hai Router nhìn thấy nhau) trên `R2` (`ip route 192.168.10.0 255.255.255.0 10.0.12.1`) và tuyến mặc định trên `R1` (`ip route 0.0.0.0 0.0.0.0 10.0.12.2`).
  2. Trên `R2` tạo pool `LAN-R1` (`network 192.168.10.0 255.255.255.0`, `default-router 192.168.10.1`, `dns-server 8.8.8.8`) và `ip dhcp excluded-address 192.168.10.1 192.168.10.10`.
  3. Trên `R1`, vào **`interface g0/0`** (cổng nối `SW1`) gõ **`ip helper-address 10.0.12.2`**.
  4. Trên `PC1` chuyển sang chế độ **DHCP** → Kiểm tra nhận thành công IP `192.168.10.11/24`, Gateway `192.168.10.1`, DNS `8.8.8.8`!
  5. Kiểm chứng trên `R2` bằng `show ip dhcp binding`.

**Phần B — Bắt trọn 4 gói DORA thật bằng Wireshark (5 phút):**
1. Mở Wireshark trên card Wi-Fi/Ethernet của máy bạn, nhập Display Filter: `dhcp`.
2. Mở PowerShell quyền Administrator, gõ:
   `ipconfig /release` (đợi 2 giây) rồi `ipconfig /renew`.
3. Dừng bắt gói → Nhìn ngay 4 dòng `DHCP Discover` → `DHCP Offer` → `DHCP Request` → `DHCP ACK`, bấm mở rộng `User Datagram Protocol` để xác nhận cổng `68 → 67` và `67 → 68`, mở mục `Dynamic Host Configuration Protocol` để xem `Option 1 (Subnet Mask)`, `Option 3 (Router)`, `Option 6 (DNS)` và `Option 51 (Lease Time)`!

## 6. Lỗi hay gặp và cách troubleshoot

1. **Đặt nhầm `ip helper-address` trên cổng hướng về DHCP Server thay vì cổng LAN hướng về Client:** Lỗi phổ biến nhất! `ip helper-address` phải đặt trên **cổng nhận gói Broadcast Discover của Client**.
2. **Router làm DHCP Server thiếu tuyến định tuyến (Route) quay về subnet của Client:** Gói Discover đã đến được Server qua Relay, nhưng Server không biết đường gửi gói Offer quay lại địa chỉ `giaddr` (`192.168.10.1`)! Luôn kiểm tra `show ip route` trên DHCP Server.
3. **Quên lệnh `ip dhcp excluded-address`:** Router vô tư cấp luôn địa chỉ Default Gateway (`192.168.10.1`) cho PC đầu tiên (hoặc đưa vào bảng conflict) làm rối loạn cả mạng.
4. **Dịch vụ DHCP bị tắt (`no service dhcp`):** Mặc định `service dhcp` được **bật** trên Cisco IOS; nếu ai đó gõ `no service dhcp`, cả tính năng **DHCP Server lẫn DHCP Relay Agent đều ngừng hoạt động**!
5. **Nhập sai Subnet Mask trong lệnh `network` của Pool** hoặc viết nhầm IP trong `default-router` nằm ngoài subnet của Pool.
6. **Gõ `ip address dhcp` trên cổng Router nhưng cổng vẫn đang `administratively down`:** Phải có thêm `no shutdown` thì cổng mới bắt đầu phát DHCP Discover.

## 7. Bài tập

Hoàn thành trắc nghiệm, 2 bài tập troubleshoot `show running-config` / `show ip dhcp pool` và bài điền cấu hình DHCP Server + Relay ở bên dưới.

## 8. Tóm tắt 5 dòng

1. **DHCPv4 DORA**: **Discover** (Broadcast, UDP `68→67`) → **Offer** (`67→68`) → **Request** (Broadcast, `68→67`) → **ACK** (`67→68`).
2. Trên Cisco IOS DHCP Server, **luôn cấu hình `ip dhcp excluded-address` ở Global Config** cho Gateway/Server/Printer; thời hạn thuê mặc định là **1 ngày (24 giờ)**.
3. **DHCP Relay Agent (`ip helper-address <server-ip>`)** bắt buộc đặt trên **cổng LAN tiếp nhận Broadcast của Client**, chuyển Broadcast thành Unicast và điền IP cổng vào trường **`giaddr`**.
4. Muốn Router nhận IP động (cổng WAN), cấu hình `ip address dhcp` và `no shutdown` ở `Interface Config`.
5. Bộ 4 lệnh troubleshoot cốt lõi: `show ip dhcp binding`, `show ip dhcp pool`, `show ip dhcp conflict` và `show ip interface <int>` (kiểm tra `Helper address`).

## 9. Nguồn tham khảo

- IETF RFC 2131 — *Dynamic Host Configuration Protocol (DORA, Lease Timers T1/T2, giaddr)*: [datatracker.ietf.org/doc/html/rfc2131](https://datatracker.ietf.org/doc/html/rfc2131)
- Cisco IOS IP Addressing Services Configuration Guide — *Configuring the Cisco IOS DHCP Server & Relay Agent*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipaddr_dhcp/configuration/15-mt/dhcp-15-mt-book/config-dhcp-server.html)
- Cisco IOS IP Addressing Services Command Reference — *`ip helper-address`, `ip dhcp pool`, `show ip dhcp binding / pool / conflict`*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipaddr/command/ipaddr-cr-book.html)
