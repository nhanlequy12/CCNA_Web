---
title: "IPv4 Public/Private, Chia mạng con (Subnetting/VLSM) & Troubleshoot"
objectiveCode: "1.3"
objectiveTitleEn: "1.3 Troubleshoot IPv4 address configuration, assignment, and subnetting (public and private)"
domainId: "domain-1"
order: 9
summary: "Làm chủ dải IPv4 Public/Private (RFC 1918), địa chỉ đặc biệt (APIPA, Loopback, CGNAT), phương pháp tính nhẩm Subnetting/VLSM siêu tốc và chẩn đoán 5 lỗi IPv4 kinh điển."
estimatedMinutes: 65
labTools: ["Packet Tracer", "Host CLI"]
keyTerms: ["RFC 1918 Private IPv4", "APIPA (169.254.0.0/16)", "VLSM", "Interesting Octet", "Block Size", "Overlapping Subnet"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `1.3` — *Troubleshoot IPv4 address configuration, assignment, and subnetting (public and private)* (Domain 1.0 – 25%).

Học xong bài này, bạn sẽ làm được:
- Phân biệt chính xác 3 dải **IPv4 Private (RFC 1918)**, địa chỉ **Public**, **APIPA**, **Loopback** và **CGNAT**.
- Tính nhẩm trong dưới 45 giây: **Network ID, Broadcast, First Host, Last Host và số Host khả dụng** của bất kỳ địa chỉ IPv4/CIDR nào bằng phương pháp **Bước nhảy (Block Size)**.
- Thiết kế chia mạng con **VLSM (Variable Length Subnet Mask)** không bị trùng lấn (overlapping).
- Phát hiện và sửa ngay 5 lỗi IPv4 phổ biến nhất trong đề thi CCNA v2.0 (sai Subnet Mask, trùng IP, gán nhầm Network/Broadcast ID, Gateway ngoài subnet, và Overlapping Subnet trên Router).

## 2. Vì sao cần? (Ví dụ thực tế)

Một công ty được cấp dải `192.168.50.0/24` cho văn phòng mới gồm 4 phòng ban: Kinh doanh (100 máy), Kỹ thuật (50 máy), Quản trị (20 máy) và đường nối WAN giữa 2 Router (chỉ cần 2 IP). Nếu chia đều 4 phần `/26` (mỗi phần 62 host) thì phòng Kinh doanh 100 máy sẽ **thiếu IP ngay lập tức**, còn đường WAN chỉ cần 2 IP lại bỏ phí tới 60 IP! **VLSM** giải quyết triệt để bài toán này — và trong đề thi CCNA, chỉ cần tính lệch 1 bit subnet là bạn có thể chọn sai toàn bộ câu hỏi định tuyến.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Các dải địa chỉ IPv4 đặc biệt bắt buộc thuộc lòng

| Loại địa chỉ | Dải địa chỉ (CIDR) | Phạm vi cụ thể | Chuẩn RFC | Ghi chú thi CCNA |
|---|---|---|---|---|
| **Private (Class A)** | `10.0.0.0/8` | `10.0.0.0 – 10.255.255.255` | RFC 1918 | Dùng nội bộ doanh nghiệp lớn, không định tuyến trực tiếp trên Internet |
| **Private (Class B)** | `172.16.0.0/12` | `172.16.0.0 – 172.31.255.255` | RFC 1918 | **Bẫy kinh điển:** `172.32.x.x` là **Public**, KHÔNG phải Private! |
| **Private (Class C)** | `192.168.0.0/16` | `192.168.0.0 – 192.168.255.255` | RFC 1918 | Phổ biến nhất ở văn phòng nhỏ & gia đình |
| **Loopback** | `127.0.0.0/8` | `127.0.0.0 – 127.255.255.255` | RFC 1122 | Kiểm tra TCP/IP stack nội bộ trên chính máy tính (hay dùng `127.0.0.1`) |
| **APIPA / Link-Local** | `169.254.0.0/16` | `169.254.0.0 – 169.254.255.255` | RFC 3927 | Máy trạm tự cấp khi không nhận được phản hồi từ DHCP Server |
| **Shared / CGNAT** | `100.64.0.0/10` | `100.64.0.0 – 100.127.255.255` | RFC 6598 | Nhà mạng ISP dùng cho Carrier-Grade **NAT** (*dịch nhiều IP nội bộ dùng chung IP công cộng*) |
| **Multicast** | `224.0.0.0/4` | `224.0.0.0 – 239.255.255.255` | RFC 5771 | Dùng cho các giao thức định tuyến & dự phòng học ở Domain 3: **OSPF** (`224.0.0.5/6`), **HSRP** (`224.0.0.2/102`), **VRRP** (`224.0.0.18`) |

### Phương pháp tính nhẩm Subnetting trong 3 bước (Block Size / Magic Number)

Cho bất kỳ IP/CIDR nào — ví dụ tìm thông tin mạng của **`172.16.75.130/26`**:

1. **Bước 1 — Đổi CIDR sang Mask & xác định "Octet thú vị" (Interesting Octet):**
   - `/26` = `8 + 8 + 8 + 2` bit 1 → Mask là `255.255.255.192`.
   - Octet không phải `255` và không phải `0` (hoặc octet cuối có bit mạng) là **octet thứ 4** (giá trị mask = `192`).
2. **Bước 2 — Tính bước nhảy (Block Size):**
   - `Block Size = 256 - 192 = 64`.
   - Các mạng con chạy theo bội số của `64` ở octet thứ 4: `0, 64, 128, 192`.
3. **Bước 3 — Xác định khoảng chứa số `130`:**
   - Số `130` nằm giữa `128` và `192` →
     - **Network ID:** `172.16.75.128/26`
     - **Mạng kế tiếp:** `172.16.75.192` → **Broadcast** = mạng kế tiếp trừ 1 = `172.16.75.191`
     - **Dải Host khả dụng:** `172.16.75.129` đến `172.16.75.190` (`2^6 - 2 = 62` host).

### Bảng tra nhanh Magic Number, Subnet Mask & Wildcard Mask (`/24–/32`)

| CIDR | Subnet Mask | Wildcard Mask | Magic Number (Block Size) | Host khả dụng | Ứng dụng thực tế |
|---|---|---|---|---|---|
| `/24` | `255.255.255.0` | `0.0.0.255` | `256` *(octet 3 nhảy `1`)* | `254` | Mạng LAN văn phòng tiêu chuẩn (1 VLAN cỡ vừa) |
| `/25` | `255.255.255.128` | `0.0.0.127` | `128` | `126` | Phòng ban lớn (~65–120 máy trạm) |
| `/26` | `255.255.255.192` | `0.0.0.63` | `64` | `62` | Phòng ban vừa (~35–60 máy), tầng làm việc nhỏ |
| `/27` | `255.255.255.224` | `0.0.0.31` | `32` | `30` | Nhóm làm việc nhỏ, dải IP quản trị Switch/AP |
| `/28` | `255.255.255.240` | `0.0.0.15` | `16` | `14` | Cụm máy chủ DMZ nhỏ, dải Public IP thuê ISP |
| `/29` | `255.255.255.248` | `0.0.0.7` | `8` | `6` | Đoạn nối Router/Firewall biên cần 3–6 IP |
| `/30` | `255.255.255.252` | `0.0.0.3` | `4` | `2` | Liên kết điểm-điểm (Point-to-Point) giữa 2 Router (chuẩn CCNA) |
| `/31` | `255.255.255.254` | `0.0.0.1` | `2` | `2` *(RFC 3021)* | Liên kết Point-to-Point tiết kiệm IP (dùng cả 2 địa chỉ) |
| `/32` | `255.255.255.255` | `0.0.0.0` | `1` | `1` *(Host/Loopback)* | Giao diện Loopback, Router ID, Host Route & ACL khớp đúng 1 IP |

**Mẹo dùng Magic Number tìm Network ID & Broadcast trong 5 giây:**
- **Tìm Network ID:** Lấy bội số lớn nhất của **Magic Number** mà nhỏ hơn hoặc bằng giá trị octet thú vị của IP (ví dụ `192.168.1.77/27` có Magic Number `32` → bội gần nhất `<= 77` là `64` → **Network ID là `.64`**).
- **Tìm Broadcast & Wildcard:** Lấy `Network ID + Magic Number - 1` ra ngay **Broadcast** (`64 + 32 - 1 = 95` → **`.95`**, dải host khả dụng `.65 – .94`); đồng thời **Wildcard Mask ở octet thú vị = `Magic Number - 1`** (`31`), áp dụng thẳng cho OSPF `network` và IPv4 ACL!

### Minh họa thiết kế VLSM (Chia từ lớn đến nhỏ!)

**Quy tắc vàng của VLSM:** Luôn sắp xếp các phòng ban theo số lượng host **từ lớn nhất xuống nhỏ nhất** rồi cấp phát nối tiếp để không bao giờ bị trùng dải (overlap).

<svg viewBox="0 0 700 135" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ phân bổ không gian địa chỉ VLSM trên dải 192.168.50.0/24">
  <style>
    .vl-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .vl-m { font: 600 11px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .vl-s { font: 500 10.5px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <text x="14" y="20" class="vl-t">Khối gốc: 192.168.50.0/24 (256 địa chỉ: .0 – .255)</text>
  <!-- /25: 0-127 (half = 336px) -->
  <rect x="14" y="34" width="334" height="66" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="181" y="56" text-anchor="middle" class="vl-t">Kinh doanh (100 máy → /25)</text>
  <text x="181" y="74" text-anchor="middle" class="vl-m">.0 – .127 (126 host)</text>
  <text x="181" y="90" text-anchor="middle" class="vl-s">Mask: 255.255.255.128</text>
  <!-- /26: 128-191 (quarter = 167px) -->
  <rect x="352" y="34" width="166" height="66" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="435" y="56" text-anchor="middle" class="vl-t">Kỹ thuật (50 → /26)</text>
  <text x="435" y="74" text-anchor="middle" class="vl-m">.128 – .191 (62)</text>
  <text x="435" y="90" text-anchor="middle" class="vl-s">.255.192</text>
  <!-- /27: 192-223 (eighth = 83px) -->
  <rect x="522" y="34" width="84" height="66" rx="6" fill="var(--status-warn-soft)" stroke="var(--status-warn)"/>
  <text x="564" y="56" text-anchor="middle" class="vl-t">QT (20)</text>
  <text x="564" y="74" text-anchor="middle" class="vl-m">/27</text>
  <text x="564" y="90" text-anchor="middle" class="vl-s">.192–.223</text>
  <!-- /30: 224-227 -->
  <rect x="610" y="34" width="38" height="66" rx="6" fill="var(--surface-panel)" stroke="var(--brand-accent)"/>
  <text x="629" y="60" text-anchor="middle" class="vl-m">WAN</text>
  <text x="629" y="78" text-anchor="middle" class="vl-s">/30</text>
  <!-- Free: 228-255 -->
  <rect x="652" y="34" width="38" height="66" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)" stroke-dasharray="3 2"/>
  <text x="671" y="69" text-anchor="middle" class="vl-s">Trống</text>
  <text x="14" y="122" class="vl-s">WAN /30 dùng .224 – .227 (2 host: .225 &amp; .226) · Còn dư .228 – .255 để mở rộng sau này!</text>
</svg>

*Lưu ý chuẩn RFC 3021:* Trên các liên kết point-to-point giữa hai Router đời mới, ta còn có thể dùng **`/31`** (không có Network/Broadcast, dùng luôn cả 2 địa chỉ) để tiết kiệm IP; tuy nhiên trong đề CCNA truyền thống, **`/30` (2 host khả dụng)** vẫn là chuẩn phổ biến nhất cho link Router-to-Router.

## 4. Câu lệnh Cisco IOS & Chẩn đoán lỗi IPv4

Kiểm tra IP kèm **Subnet Mask đầy đủ** (nhớ rằng `show ip interface brief` KHÔNG hiện Subnet Mask!; dấu gạch đứng `| include ...` là bộ lọc output trên Cisco IOS để chỉ hiển thị các dòng chứa từ khóa mong muốn):

```cisco
R1# show ip interface gigabitEthernet 0/0 | include Internet address|Broadcast
```

Output mẫu:

```ios-output
  Internet address is 192.168.50.1/25
  Broadcast address is 255.255.255.255
```

*(Lưu ý cho người mới: dòng `Broadcast address is 255.255.255.255` hiển thị địa chỉ **limited broadcast** mặc định của giao diện Router, khác với địa chỉ **directed broadcast của subnet** `192.168.50.127`.)*

Hoặc xem nhanh toàn bộ subnet gắn trực tiếp trong bảng định tuyến (**Privileged EXEC**):

```cisco
R1# show ip route connected
```

```ios-output
C    192.168.50.0/25 is directly connected, GigabitEthernet0/0
L    192.168.50.1/32 is directly connected, GigabitEthernet0/0
C    192.168.50.128/26 is directly connected, GigabitEthernet0/1
L    192.168.50.129/32 is directly connected, GigabitEthernet0/1
```

Giải thích khi gặp lỗi **Overlapping Subnet** ngay lúc gõ lệnh cấu hình trên Router:

```cisco
R1(config)# interface gigabitEthernet 0/1
R1(config-if)# ip address 192.168.50.100 255.255.255.192
% 192.168.50.64 overlaps with GigabitEthernet0/0
```

Giải thích dòng thông báo lỗi của Cisco IOS:
- Cổng `G0/0` đang giữ dải `192.168.50.0/25` (bao phủ từ `.0` đến `.127`).
- Khi bạn gán `192.168.50.100/26` (dải `.64 – .127`) cho `G0/1`, Cisco IOS **từ chối ngay lập tức** vì hai cổng khác nhau trên cùng một Router không được phép thuộc hai subnet chồng lấn nhau!

## 5. Lab thực hành (Packet Tracer + Công cụ Luyện Subnetting)

**Phần A — Packet Tracer (VLSM 3 mạng):**
1. Dựng 1 Router `2911` (`R1`) nối 2 Switch `2960` (`SW-KD` gắn vào `G0/0`, `SW-KT` gắn vào `G0/1`), mỗi Switch cắm 2 PC.
2. Cấu hình VLSM theo sơ đồ mục 3:
   - `R1 G0/0`: `192.168.50.1 255.255.255.128` (`/25`), `PC-KD1`: `192.168.50.10/25`, GW `.50.1`.
   - `R1 G0/1`: `192.168.50.129 255.255.255.192` (`/26`), `PC-KT1`: `192.168.50.140/26`, GW `.50.129`.
3. **Thử nghiệm lỗi thực tế:** Đổi Subnet Mask trên `PC-KT1` từ `255.255.255.192` (`/26`) thành `255.255.255.0` (`/24`). Thử ping từ `PC-KT1` sang `PC-KD1` (`192.168.50.10`) → Quan sát lỗi xảy ra: `PC-KT1` tưởng `.50.10` nằm **cùng mạng** nên gửi ARP thẳng thay vì gửi qua Gateway `.50.129` → ping thất bại!
4. Sửa lại mask chuẩn `/26` và kiểm chứng ping thành công hai chiều.

**Phần B — Luyện phản xạ Subnetting không giới hạn:**
Mở ngay trang [Luyện Subnetting IPv4/IPv6](/subnetting) trên website này và hoàn thành ít nhất **15 câu IPv4 đúng liên tiếp** ở cả 4 chế độ (`Network/Broadcast/Host`, `CIDR ↔ Mask`, `Số Host`, `Public/Private/APIPA`).

## 6. Lỗi hay gặp và cách troubleshoot

1. **Gán nhầm địa chỉ Network ID hoặc Broadcast cho PC/Router:** Ví dụ gán `192.168.1.64/26` (là Network ID) hoặc `192.168.1.127/26` (là Broadcast) cho host. Luôn kiểm tra bội số của Block Size!
2. **Lệch Subnet Mask giữa PC và Gateway:** PC dùng `/24` trong khi Router dùng `/26` → PC tưởng các host ở subnet kế cận là "cùng LAN" nên không gửi gói tin tới Gateway.
3. **Trùng địa chỉ IP (Duplicate IP Address):** Hai máy cùng mạng gán trùng IP tĩnh gây rớt kết nối chập chờn; trên Windows/Cisco IOS sẽ báo `%IP-4-DUPADDR`.
4. **Dải `172.x.x.x` dễ bị bẫy:** Chỉ `172.16.x.x` đến `172.31.x.x` là Private (RFC 1918). `172.15.x.x` và `172.32.x.x` đều là **Public IP**!
5. **Thấy IP `169.254.x.x` trên máy người dùng:** Không phải lỗi subnetting thủ công — đây là **APIPA**, dấu hiệu máy tính không nhận được IP từ DHCP Server (kiểm tra cáp, VLAN, dịch vụ DHCP hoặc `ip helper-address` ở bài 1.7).

## 7. Bài tập

Thực hành trắc nghiệm, tình huống troubleshoot IPv4 và điền lệnh cấu hình VLSM ngay bên dưới.

## 8. Tóm tắt 5 dòng

1. Ba dải **Private IPv4 (RFC 1918)**: `10.0.0.0/8`, `172.16.0.0/12` (`172.16–172.31`), `192.168.0.0/16`; **APIPA** là `169.254.0.0/16`; **Loopback** là `127.0.0.0/8`.
2. Công thức tính nhẩm nhanh: `Block Size = 256 - Mask_Octet`; số host khả dụng = `2^(32 - CIDR) - 2`.
3. Thiết kế **VLSM** luôn chia từ mạng cần nhiều host nhất xuống nhỏ nhất để tránh **Overlapping Subnet**.
4. Hai nguyên nhân hàng đầu khiến máy tính không liên lạc được qua Router là **sai Subnet Mask** (hiểu nhầm cùng/khác mạng) và **Default Gateway nằm ngoài subnet**.
5. Dùng `show ip interface <int>` hoặc `show ip route connected` để kiểm tra chính xác cả IP lẫn Subnet Mask trên Router Cisco.

## 9. Nguồn tham khảo

- IETF RFC 1918 — *Address Allocation for Private Internets*: [datatracker.ietf.org/doc/html/rfc1918](https://datatracker.ietf.org/doc/html/rfc1918)
- IETF RFC 3927 — *Dynamic Configuration of IPv4 Link-Local Addresses (APIPA 169.254.0.0/16)*: [datatracker.ietf.org/doc/html/rfc3927](https://datatracker.ietf.org/doc/html/rfc3927)
- IETF RFC 6598 — *IANA-Reserved IPv4 Prefix for Shared Address Space (100.64.0.0/10)*: [datatracker.ietf.org/doc/html/rfc6598](https://datatracker.ietf.org/doc/html/rfc6598)
- Cisco — *IP Addressing and Subnetting for New Users*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13788-3.html)
