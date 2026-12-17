---
title: "Bảo mật Layer 2: DHCP Snooping, DAI, Storm Control, RA Guard & Port Security"
objectiveCode: "4.7"
objectiveTitleEn: "4.7 Configure Layer 2 security features (DHCP snooping, DAI, Storm control, RA guard, Port security)"
domainId: "domain-4"
order: 29
summary: "Bảo vệ toàn diện tầng chuyển mạch Access Switch trước 5 kiểu tấn công mạng nội bộ kinh điển: DHCP Snooping, Dynamic ARP Inspection (DAI), Storm Control, IPv6 RA Guard và Port Security."
estimatedMinutes: 55
labTools: ["Packet Tracer"]
keyTerms: ["DHCP Snooping (Trust/Untrusted)", "Dynamic ARP Inspection (DAI)", "Storm Control", "IPv6 RA Guard", "Port Security (Protect/Restrict/Shutdown)", "Sticky MAC"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `4.7` — *Configure Layer 2 security features* (`4.7.a` DHCP snooping, `4.7.b` Dynamic ARP inspection, `4.7.c` Storm control, `4.7.d` RA guard, `4.7.e` Port security) (Domain 4.0 – 20%).

Học xong bài này, bạn sẽ làm được:
- Giải thích kiểu tấn công Layer 2 tương ứng và cấu hình đúng cả **5 cơ chế phòng vệ** trên Switch Cisco Catalyst IOS/IOS XE.
- Hiểu mối liên kết chặt chẽ giữa **DHCP Snooping Binding Table** và **Dynamic ARP Inspection (DAI)** cùng nguyên tắc cổng **Trusted vs Untrusted**.
- Phân biệt chính xác 3 chế độ xử lý vi phạm của **Port Security** (`protect`, `restrict`, `shutdown`) và cách khôi phục cổng bị `err-disabled`.
- Cấu hình **Storm Control** chống bão broadcast/multicast và **IPv6 RA Guard** chặn gói Router Advertisement giả mạo.

## 2. Vì sao cần? (Ví dụ thực tế)

Tường lửa đặt ở cổng Internet mạnh đến mấy cũng bó tay nếu kẻ tấn công (hoặc nhân viên cắm nhầm một cục Wi-Fi gia đình vào ổ cắm tường!) tấn công từ **bên trong mạng LAN** ở Layer 2:
- Cắm cục router Wi-Fi nhà mang lên công ty → phát DHCP giả (**Rogue DHCP**) cấp sai Default Gateway khiến cả tầng mất mạng!
- Chạy công cụ **ARP Spoofing** → lừa toàn bộ PC gửi lưu lượng đi qua máy kẻ tấn công để nghe lén mật khẩu (**Man-in-the-Middle**)!
- Chạy công cụ **MAC Flooding** → bơm 10.000 MAC giả làm tràn bảng MAC của Switch, biến Switch thành Hub phát tràn mọi gói tin!
- Phát gói **IPv6 Router Advertisement giả** → lừa mọi máy Windows/macOS cấu hình IPv6 trỏ Default Gateway sang máy kẻ tấn công!

Mục tiêu `4.7` trang bị đúng **5 lớp khiên bảo vệ** ngay trên Switch truy cập để khóa chặt toàn bộ các lỗ hổng trên.

## 3. Giải thích khái niệm: 5 lớp bảo vệ Layer 2 trên Switch

<svg viewBox="0 0 700 205" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Kiến trúc 5 lớp bảo vệ Layer 2 trên Switch: cổng uplink Trusted nối Router/DHCP và cổng access Untrusted bật Port Security, DHCP Snooping, DAI, Storm Control và RA Guard">
  <style>
    .k-t { font: 700 11.5px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .k-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .k-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .k-w { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-warn); }
    .k-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- Uplink Trusted -->
  <rect x="180" y="10" width="340" height="46" rx="9" fill="var(--status-ok-soft)" stroke="var(--status-ok)" stroke-width="1.6"/>
  <text x="350" y="30" text-anchor="middle" class="k-t">Router / Core Switch / DHCP Server</text>
  <text x="350" y="46" text-anchor="middle" class="k-o">Uplink: Gi0/1 (TRUSTED · device-role router)</text>

  <line x1="350" y1="56" x2="350" y2="82" stroke="var(--status-ok)" stroke-width="2.2"/>

  <!-- Access Switch -->
  <rect x="50" y="82" width="600" height="58" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.6"/>
  <text x="350" y="104" text-anchor="middle" class="k-t">Access Switch (SW1) — DHCP Snooping Binding Table (MAC ↔ IP ↔ VLAN ↔ Port)</text>
  <text x="350" y="124" text-anchor="middle" class="k-m">DHCP Snooping  ·  DAI  ·  Storm Control  ·  IPv6 RA Guard  ·  Port Security</text>

  <!-- Access Untrusted ports -->
  <line x1="180" y1="140" x2="180" y2="160" stroke="var(--status-warn)" stroke-width="2"/>
  <line x1="520" y1="140" x2="520" y2="160" stroke="var(--status-warn)" stroke-width="2"/>

  <rect x="16" y="160" width="326" height="36" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="179" y="182" text-anchor="middle" class="k-w">Fa0/1–24: UNTRUSTED (Chặn Rogue DHCP / ARP / RA)</text>

  <rect x="358" y="160" width="326" height="36" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="521" y="182" text-anchor="middle" class="k-s">Port Security (max MAC) + Storm Control (%)</text>
</svg>

### A. DHCP Snooping (`4.7.a`)
- **Mục tiêu:** Chặn máy chủ **Rogue DHCP** và giới hạn tấn công **DHCP Starvation** (gửi ồ ạt hàng nghìn yêu cầu xin IP).
- **Cơ chế:** Khi bật, **MỌI cổng Switch mặc định là `untrusted`**. Cổng `untrusted` chỉ cho phép gói từ Client đi vào (`Discover`, `Request`) và **lập tức hủy (drop)** mọi gói phản hồi máy chủ (`Offer`, `Ack`, `Nak`) đi vào từ cổng người dùng! Chỉ những cổng uplink nối tới DHCP Server thật (hoặc tới Switch khác) mới được đánh dấu **`ip dhcp snooping trust`**.
- **Thành quả quý giá:** Switch tự động xây dựng bảng **DHCP Snooping Binding Database** ghi nhớ chính xác bộ 4 **`(MAC – IP – Lease – VLAN – Interface)`** của từng máy hợp lệ.

### B. Dynamic ARP Inspection — DAI (`4.7.b`)
- **Mục tiêu:** Chặn tấn công **ARP Spoofing / ARP Poisoning (Man-in-the-Middle)**.
- **Cơ chế:** Kiểm tra mọi gói ARP đi vào cổng **`untrusted`** bằng cách đối chiếu cặp `(Source MAC, Source IP)` trong gói ARP với bảng **DHCP Snooping Binding Table** (với máy chủ đặt IP tĩnh không qua DHCP, kỹ sư khai báo thêm **ARP ACL** tĩnh!). Nếu sai lệch → **drop ngay lập tức**!
- **Lưu ý sống còn:** Giống DHCP Snooping, mọi cổng mặc định là `untrusted`, nên bạn **phải** gõ `ip arp inspection trust` trên các cổng uplink/trunk nối Switch hoặc Router! *(Cổng untrusted còn bị giới hạn tốc độ mặc định **`15 gói ARP / giây`** — vượt quá sẽ vào `err-disabled`!)*

### C. Storm Control (`4.7.c`)
- **Mục tiêu:** Chống **bão lưu lượng (Broadcast / Multicast / Unicast Storm)** do lỗi vòng lặp hoặc card mạng hỏng gửi tràn khung dữ liệu làm liệt CPU Switch.
- **Cơ chế:** Đo lưu lượng từng loại (Broadcast, Multicast, hoặc Unicast) đi vào cổng theo % băng thông, bit/giây (`bps`) hoặc gói/giây (`pps`). Khi vượt ngưỡng trên (**rising threshold**), Switch mặc định **lọc/drop** lưu lượng loại đó cho đến khi tụt xuống dưới ngưỡng dưới (**falling threshold**); có thể cấu hình thêm hành động **`action shutdown`** (khóa `err-disabled`) hoặc **`action trap`** (gửi cảnh báo SNMP).

### D. IPv6 RA Guard (`4.7.d`)
- **Mục tiêu:** Chặn kẻ tấn công trên mạng LAN gửi gói **ICMPv6 Router Advertisement (Type 134)** giả mạo để chiếm quyền Default Gateway IPv6 (hoặc lừa cấp prefix SLAAC độc hại).
- **Cơ chế:** Tạo một **RA Guard Policy** đặt vai trò `device-role host` (cấm tuyệt đối gói RA đi vào cổng) rồi áp lên toàn bộ các cổng người dùng; các cổng uplink nối Router thật đặt `device-role router` (hoặc không áp policy host).

### E. Port Security (`4.7.e`)
- **Mục tiêu:** Giới hạn số lượng địa chỉ MAC được học trên một cổng access, chặn tấn công **MAC Flooding** và ngăn nhân viên tự ý cắm Switch mini/AP lạ.
- **Thông số mặc định bắt buộc nhớ:** Số MAC tối đa mặc định = **`1`**, chế độ vi phạm mặc định = **`shutdown`**, và cổng **bắt buộc** phải đặt tĩnh **`switchport mode access`** (không bật được trên cổng `dynamic auto/desirable`!).
- **So sánh 3 Violation Modes:**

| Chế độ vi phạm | Drop gói tin MAC lạ? | Tăng bộ đếm Violation Counter? | Gửi Syslog & SNMP Trap? | Trạng thái cổng |
|---|---|---|---|---|
| **`protect`** | Có | **Không** | **Không** | Vẫn UP (im lặng drop) |
| **`restrict`** | Có | **Có** | **Có** | Vẫn UP |
| **`shutdown`** *(mặc định)* | Có | **Có** | **Có** | Khóa cứng **`err-disabled`**! |

- **Sticky MAC (`switchport port-security mac-address sticky`):** Tự động học động địa chỉ MAC đầu tiên cắm vào cổng và **chuyển nó thành cấu hình tĩnh ngay trong `running-config`** (khi lưu `copy running-config startup-config`, MAC đó sẽ tồn tại mãi qua các lần khởi động lại!).

## 4. Câu lệnh cấu hình trọn bộ 5 tính năng Layer 2 (Cisco IOS / IOS XE)

### A. DHCP Snooping + Dynamic ARP Inspection (`Global Config` & `Interface Config`)

```cisco
! 1. Bật DHCP Snooping toàn cục và trên VLAN 10, 20
SW1(config)# ip dhcp snooping
SW1(config)# ip dhcp snooping vlan 10,20
SW1(config)# no ip dhcp snooping information option

! 2. Bật Dynamic ARP Inspection trên VLAN 10, 20 (dùng bảng binding ở trên)
SW1(config)# ip arp inspection vlan 10,20

! 3. Đánh dấu cổng Uplink Gi0/1 hướng về Router/DHCP Server là TRUSTED cho cả 2
SW1(config)# interface gigabitEthernet 0/1
SW1(config-if)# ip dhcp snooping trust
SW1(config-if)# ip arp inspection trust
SW1(config-if)# exit

! 4. Giới hạn tốc độ gói DHCP trên các cổng Access (chống DHCP Starvation)
SW1(config)# interface range fastEthernet 0/1 - 24
SW1(config-if-range)# ip dhcp snooping limit rate 15
```
*(Ghi chú: lệnh `no ip dhcp snooping information option` cần thiết khi Switch L2 đứng trung gian cùng VLAN với DHCP Server/Relay để tránh chèn **Option 82** — trường thông tin định danh cổng Switch trong gói DHCP — cùng trường địa chỉ Relay **`giaddr = 0.0.0.0`** khiến Cisco Router làm DHCP Server hủy gói!)*

### B. Storm Control + IPv6 RA Guard + Port Security (`Global Config` & `Interface Config`)

```cisco
! 5. Tạo Policy IPv6 RA Guard chặn gói RA từ cổng người dùng (IOS XE / Catalyst)
SW1(config)# ipv6 nd raguard policy HOST_ONLY
SW1(config-nd-raguard)# device-role host
SW1(config-nd-raguard)# exit

! 6. Áp đồng thời Port Security, Storm Control và RA Guard lên cổng nhân viên Fa0/5
SW1(config)# interface fastEthernet 0/5
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10
SW1(config-if)# switchport port-security
SW1(config-if)# switchport port-security maximum 2
SW1(config-if)# switchport port-security violation restrict
SW1(config-if)# switchport port-security mac-address sticky
SW1(config-if)# storm-control broadcast level 20.00 10.00
SW1(config-if)# storm-control action trap
SW1(config-if)# ipv6 nd raguard attach-policy HOST_ONLY
SW1(config-if)# end
```

### C. Lệnh kiểm tra (`Privileged EXEC`)

```cisco
SW1# show ip dhcp snooping
SW1# show ip dhcp snooping binding
SW1# show ip arp inspection vlan 10
SW1# show port-security interface fastEthernet 0/5
SW1# show storm-control broadcast
SW1# show ipv6 nd raguard policy HOST_ONLY
```

Output mẫu `show port-security interface fastEthernet 0/5`:

```ios-output
Port Security              : Enabled
Port Status                : Secure-up
Violation Mode             : Restrict
Aging Time                 : 0 mins
Maximum MAC Addresses      : 2
Total MAC Addresses        : 2
Configured MAC Addresses   : 0
Sticky MAC Addresses       : 2
Last Source Address:Vlan   : 0050.7966.6801:10
Security Violation Count   : 3
```

Giải thích từng dòng:
- `Port Status: Secure-up`: cổng đang hoạt động bình thường (nếu bị vi phạm ở chế độ `shutdown` sẽ đổi thành **`Secure-shutdown`** và `show interfaces status` báo **`err-disabled`**!).
- `Violation Mode: Restrict` + `Security Violation Count: 3`: cổng đã học đủ `2/2` MAC hợp lệ nên đã phát hiện và drop 3 khung dữ liệu từ MAC thứ 3 lạ mặt mà không khóa cổng.
- `Sticky MAC Addresses: 2`: đã tự động học và khóa đủ 2 MAC hợp lệ đầu tiên vào `running-config`.

## 5. Lab thực hành (Packet Tracer)

**Topology:** `PC1` (`Fa0/1`), `Rogue-Server` (`Fa0/2`) ↔ `SW1 (2960)` ↔ (`Gi0/1`) `R1 (DHCP Server cho 192.168.10.0/24)`.
1. Trên `SW1`: bật `ip dhcp snooping`, `ip dhcp snooping vlan 1`, và đặt `ip dhcp snooping trust` **chỉ trên `Gi0/1`**. Bật dịch vụ DHCP giả trên `Rogue-Server` (dải `10.99.99.0/24`) rồi cho `PC1` xin IP DHCP → xác nhận `PC1` vẫn nhận đúng IP `192.168.10.x` từ `R1`, và chạy `show ip dhcp snooping binding` thấy bản ghi của `PC1`!
2. Bật `switchport mode access` + `switchport port-security` (mặc định `maximum 1`, `violation shutdown`) + `switchport port-security mac-address sticky` trên `Fa0/1`.
3. Rút dây `PC1` khỏi `Fa0/1` và cắm một `PC2` khác vào `Fa0/1`, rồi ping thử → quan sát đèn cổng `Fa0/1` lập tức chuyển đỏ (**`err-disabled`**)! Chạy `show port-security interface fa0/1` xác nhận `Secure-shutdown`. Khôi phục cổng bằng cặp lệnh **`shutdown`** rồi **`no shutdown`** (sau khi cắm lại PC1 đúng!).

## 6. Lỗi hay gặp và cách troubleshoot

1. **Bật DHCP Snooping hoặc DAI xong toàn bộ mạng mất IP / không ping được Gateway:** 99% do **quên lệnh `ip dhcp snooping trust` / `ip arp inspection trust` trên cổng Uplink nối lên Router/DHCP Server!**
2. **Gõ `switchport port-security` báo lỗi `Command rejected: FastEthernet0/5 is a dynamic port`:** Vì cổng Switch mặc định ở chế độ DTP `dynamic auto`. Phải gõ **`switchport mode access`** trước rồi mới bật được Port Security!
3. **Bật DAI cho VLAN có máy chủ đặt IP tĩnh (không dùng DHCP) khiến máy chủ mất mạng:** Vì máy chủ không xin IP qua DHCP nên không có trong bảng DHCP Snooping Binding! Phải tạo **`arp access-list`** tĩnh rồi gán bằng `ip arp inspection filter <acl-name> vlan <id>`.
4. **Cổng Port Security có cắm thêm Cisco IP Phone mà đặt `maximum 1` bị khóa liên tục:** Cổng có IP Phone + PC cần tối thiểu **`maximum 2`** (hoặc **`3`** vì IP Phone có thể gửi lưu lượng trên cả Data VLAN lẫn Voice VLAN trong quá trình khởi động!).

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm về DHCP Snooping/DAI, 3 chế độ Port Security & RA Guard/Storm Control, 1 bài troubleshooting đọc cổng bị `err-disabled`, 1 bài điền cấu hình bảo mật Layer 2 và 2 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **DHCP Snooping** chặn Rogue DHCP (mặc định mọi cổng `untrusted`, chỉ `trust` cổng uplink) và tạo **Binding Table** làm dữ liệu gốc cho DAI.
2. **Dynamic ARP Inspection (DAI)** chống ARP Spoofing bằng cách đối chiếu gói ARP trên cổng `untrusted` với DHCP Snooping Binding Table (hoặc ARP ACL tĩnh) — nhớ `ip arp inspection trust` ở uplink!
3. **Storm Control** chặn bão Broadcast/Multicast/Unicast theo ngưỡng `%`/`bps`/`pps` (hành động: drop mặc định, `trap`, hoặc `shutdown`).
4. **IPv6 RA Guard** chặn gói ICMPv6 Router Advertisement giả mạo từ cổng người dùng (`device-role host`).
5. **Port Security** yêu cầu cổng tĩnh `switchport mode access`; mặc định **`maximum 1`** và violation **`shutdown`** (`err-disabled`); `restrict` drop + log/counter; `protect` chỉ drop im lặng; `sticky` tự ghi MAC học được vào `running-config`.

## 9. Nguồn tham khảo

- Cisco Catalyst 9000 IOS XE 17 Security Configuration Guide — *DHCP Snooping, DAI, Storm Control, IPv6 RA Guard & Port Security*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/sec/b_179_sec_9300_cg.html)
- IETF RFC 6105 — *IPv6 Router Advertisement Guard (RA-Guard)*: [datatracker.ietf.org/doc/html/rfc6105](https://datatracker.ietf.org/doc/html/rfc6105)
