---
title: "First Hop Redundancy Protocols: HSRP & VRRP"
objectiveCode: "3.4"
objectiveTitleEn: "3.4 Interpret the operational status of First Hop Redundancy Protocols (HSRP and VRRP)"
domainId: "domain-3"
order: 22
summary: "Hiểu cơ chế dự phòng Default Gateway (FHRP), so sánh chi tiết HSRP (Cisco) và VRRP (chuẩn mở RFC 5798) về vai trò, Virtual MAC, Priority, Preemption, Timer và cách đọc show standby / show vrrp."
estimatedMinutes: 40
labTools: ["Packet Tracer"]
keyTerms: ["FHRP", "HSRP (Active / Standby)", "VRRP (Master / Backup)", "Virtual IP & Virtual MAC", "Preemption", "Interface Tracking"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `3.4` — *Interpret the operational status of First Hop Redundancy Protocols (HSRP and VRRP)* (Domain 3.0 – 20%).

Học xong bài này, bạn sẽ làm được:
- Giải thích cách **FHRP (First Hop Redundancy Protocol)** loại bỏ điểm lỗi đơn (single point of failure) tại Default Gateway bằng **Virtual IP** và **Virtual MAC**.
- So sánh chính xác mọi thông số mặc định của **HSRP** (v1 & v2) và **VRRP** (vai trò, Virtual MAC, Multicast IP, Priority, **Preemption** — quyền chiếm lại vai trò Active/Master khi có Priority cao hơn — và Hello/Hold timer).
- Đọc hiểu hoàn chỉnh output của `show standby brief`, `show standby`, `show vrrp brief` và `show vrrp` để xác định ngay Router nào đang chuyển tiếp lưu lượng (Active/Master), lý do chưa chiếm lại quyền (Preemption tắt), hoặc lỗi tracking giảm priority.

## 2. Vì sao cần? (Ví dụ thực tế)

Mỗi PC trong văn phòng chỉ được gán **duy nhất 1 Default Gateway** (ví dụ `192.168.10.1`). Dù bạn mua 2 Router dự phòng `R1` (`.10.2`) và `R2` (`.10.3`) nhưng nếu PC trỏ thẳng về `.10.2` thì lúc `R1` cháy nguồn, toàn bộ 200 máy tính mất kết nối ra ngoài dù `R2` vẫn đang chạy khỏe re!

**HSRP** và **VRRP** gộp `R1` và `R2` thành một **Router ảo (Virtual Router)** chia sẻ chung một **Virtual IP (`192.168.10.1`)** và một **Virtual MAC**. Khi `R1` gặp sự cố, `R2` lập tức tiếp quản đúng Virtual IP & Virtual MAC đó trong vài giây — các PC hoàn toàn không cần đổi Default Gateway!

## 3. Giải thích khái niệm & Bảng so sánh HSRP vs VRRP

<svg viewBox="0 0 700 185" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ hoạt động dự phòng Gateway HSRP và VRRP chia sẻ Virtual IP 192.168.10.1">
  <style>
    .f-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .f-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .f-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .f-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- R1 Active -->
  <rect x="64" y="12" width="186" height="62" rx="10" fill="var(--status-ok-soft)" stroke="var(--status-ok)" stroke-width="1.8"/>
  <text x="157" y="34" text-anchor="middle" class="f-t">R1 (Active / Master)</text>
  <text x="157" y="52" text-anchor="middle" class="f-o">G0/0: 192.168.10.2 · Pri 110</text>
  <text x="157" y="66" text-anchor="middle" class="f-s">Đang giữ VIP .10.1</text>

  <!-- Virtual Router badge center -->
  <rect x="276" y="20" width="148" height="46" rx="8" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-dasharray="4 3"/>
  <text x="350" y="40" text-anchor="middle" class="f-t">Virtual Gateway</text>
  <text x="350" y="56" text-anchor="middle" class="f-m">VIP: 192.168.10.1</text>

  <!-- R2 Standby -->
  <rect x="450" y="12" width="186" height="62" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="543" y="34" text-anchor="middle" class="f-t">R2 (Standby / Backup)</text>
  <text x="543" y="52" text-anchor="middle" class="f-s">G0/0: 192.168.10.3 · Pri 100</text>
  <text x="543" y="66" text-anchor="middle" class="f-s">Sẵn sàng tiếp quản .10.1</text>

  <!-- Lines down to Switch & PC -->
  <line x1="157" y1="74" x2="310" y2="122" stroke="var(--status-ok)" stroke-width="2.2"/>
  <line x1="543" y1="74" x2="390" y2="122" stroke="var(--border-line)" stroke-width="1.8" stroke-dasharray="5 4"/>

  <rect x="255" y="116" width="190" height="54" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="350" y="138" text-anchor="middle" class="f-t">LAN Switch &amp; PC Clients</text>
  <text x="350" y="156" text-anchor="middle" class="f-m">Default GW = 192.168.10.1</text>
</svg>

### Bảng so sánh chuẩn Cisco & RFC (Bắt buộc nhớ kỹ từng ô!)

| Thuộc tính | HSRP v1 | HSRP v2 | VRRP (v2/v3 — RFC 5798) |
|---|---|---|---|
| **Tiêu chuẩn** | Độc quyền **Cisco** | Độc quyền **Cisco** | Chuẩn mở **IETF** (đa hãng) |
| **Tên vai trò (Roles)** | **Active** / **Standby** / Listen | **Active** / **Standby** / Listen | **Master** / **Backup** |
| **Virtual MAC** (`X` = mã nhóm Hex) | `0000.0c07.acXX` (nhóm `0–255`) | `0000.0c9f.fXXX` (nhóm `0–4095`) | `0000.5e00.01XX` (nhóm `1–255`) |
| **Multicast IPv4** | `224.0.0.2` (UDP `1985`) | `224.0.0.102` (UDP `1985`) | `224.0.0.18` (IP Protocol **`112`**) |
| **Priority mặc định** | **`100`** (cao hơn thắng; hòa → IP cổng cao hơn thắng!) | **`100`** | **`100`** (cao hơn thắng; nếu Virtual IP trùng IP thật của cổng thì Priority tự thành `255`!) |
| **Preemption mặc định** *(chiếm lại quyền khi Priority cao hơn)* | **TẮT (Disabled)** — phải gõ `standby <g> preempt` | **TẮT (Disabled)** | **BẬT sẵn (Enabled)**! |
| **Timers mặc định** | Hello **`3 giây`** · Hold **`10 giây`** | Hello **`3 giây`** · Hold **`10 giây`** | Advertisement **`1 giây`** · Master Down **`3 × Adv + Skew (~3.6s)`** *(Skew = độ trễ nhỏ `(256 − Priority)/256` giây giúp Router ưu tiên cao hơn tiếp quản trước)* |

## 4. Câu lệnh đọc trạng thái HSRP & VRRP (`Privileged EXEC`)

### A. Đọc trạng thái HSRP (`show standby brief` & `show standby`)

```cisco
R1# show standby brief
```

Output mẫu:

```ios-output
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0       10   110 P Active  local           192.168.10.3    192.168.10.1
```

Và xem chi tiết phiên bản, Virtual MAC, Timer và Tracking:

```cisco
R1# show standby gigabitEthernet 0/0
```

```ios-output
GigabitEthernet0/0 - Group 10 (version 2)
  State is Active
    4 state changes, last state change 01:22:15
  Virtual IP address is 192.168.10.1
  Active virtual MAC address is 0000.0c9f.f00a
    Local virtual MAC address is 0000.0c9f.f00a (v2 default)
  Hello time 3 sec, hold time 10 sec
    Next hello sent in 1.420 secs
  Preemption enabled
  Active router is local
  Standby router is 192.168.10.3, priority 100 (expires in 8.612 sec)
  Priority 110 (configured 110)
    Track object 1 state Up decrement 20
```

Giải thích từng dòng (trọng tâm kỹ năng *Interpret* của mục tiêu 3.4!):
- `Group 10 (version 2)` → số `10` hệ thập phân đổi sang Hex là `00a`, nên `Active virtual MAC address` là **`0000.0c9f.f00a`**!
- `P` (trong `show standby brief`) / `Preemption enabled`: nếu `R1` bị sập rồi bật lại (Priority 110 > 100), `R1` sẽ **chiếm lại vai trò Active** từ `R2`! (Nếu không có chữ `P`, `R1` bật lại vẫn đứng làm Standby dù Priority cao hơn!).
- `Track object 1 state Up decrement 20`: Nếu cổng WAN bị theo dõi rớt (`state Down`), Priority của `R1` sẽ tự trừ đi `20` (`110 - 20 = 90 < 100`) → nhường quyền Active sang cho `R2` (với điều kiện `R2` có bật `preempt`!).

### B. Đọc trạng thái VRRP (`show vrrp brief`)

```cisco
R1# show vrrp brief
```

```ios-output
Interface          Grp Pri Time  Own Pre State   Master addr     Group addr
Gi0/0              10  110 3570       Y  Master  192.168.10.2    192.168.10.1
```

Giải thích:
- `Pre = Y`: Preemption đang bật (mặc định của VRRP!).
- `State = Master` và `Master addr = 192.168.10.2` (chính R1 đang làm Master cho Virtual IP `Group addr = 192.168.10.1`).
- `Time = 3570` (mili-giây = `3.57 giây` — chính là Master Down Interval `3 × 1s + (256 - 110)/256 s`!).

*(Cấu hình HSRP nhanh tham khảo cho Lab Packet Tracer — `Interface Config`)*:
```cisco
R1(config-if)# standby version 2
R1(config-if)# standby 10 ip 192.168.10.1
R1(config-if)# standby 10 priority 110
R1(config-if)# standby 10 preempt
```

## 5. Lab thực hành (Packet Tracer)

**Topology:** `PC1 (192.168.10.10/24, GW 192.168.10.1)` ↔ `SW1 (2960)` ↔ nối đồng thời lên `R1 (G0/0: 192.168.10.2/24)` và `R2 (G0/0: 192.168.10.3/24)`.
1. Trên `R1 G0/0`: cấu hình HSRP v2 nhóm `10`, Virtual IP `192.168.10.1`, Priority `110`, bật `standby 10 preempt`.
2. Trên `R2 G0/0`: cấu hình HSRP v2 nhóm `10`, Virtual IP `192.168.10.1` (giữ Priority mặc định `100`).
3. Kiểm tra `show standby brief` trên cả hai Router → xác nhận `R1 = Active`, `R2 = Standby`.
4. Từ `PC1` chạy `ping -t 192.168.10.1` rồi vào `R1 G0/0` gõ `shutdown` → quan sát `R2` nhảy lên `Active` trong vài giây và ping tự thông lại! Chạy `arp -a` trên `PC1` để thấy MAC của `192.168.10.1` chính là **`0000.0c9f.f00a`**!

## 6. Lỗi hay gặp và cách troubleshoot

1. **Cả R1 và R2 cùng hiển thị `State = Active` (Split-Brain — lỗi "chia đôi não bộ" khi hai Router cùng tự nhận là Gateway chính!):** Nguyên nhân kinh điển là hai Router bị **lệch HSRP Version** (1 bên v1 gửi `224.0.0.2`, 1 bên v2 gửi `224.0.0.102`), **lệch số Group**, hoặc đứt kết nối Layer 2/sai VLAN giữa hai Router nên chúng không nghe được Hello của nhau!
2. **R1 có Priority `110` cao hơn R2 (`100`) nhưng R1 vẫn ở trạng thái `Standby`:** Do `R1` **chưa bật `standby <g> preempt`** (vì HSRP mặc định tắt Preemption!).
3. **Bật Interface Tracking giảm Priority trên R1 từ 110 xuống 90 nhưng R2 (Pri 100) không chịu lên Active:** Do **R2 quên bật `preempt`**! Muốn chuyển mạch mượt hai chiều, nên bật `preempt` trên **cả R1 lẫn R2**.

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm so sánh HSRP/VRRP, 1 bài troubleshooting đọc output `show standby brief` và 1 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **FHRP (HSRP & VRRP)** tạo bộ đôi **Virtual IP + Virtual MAC** dùng chung giữa nhiều Router để dự phòng Default Gateway minh bạch với người dùng.
2. **HSRP** (Cisco): **Active/Standby**, Priority `100`, **Preempt TẮT mặc định**, Hello/Hold `3s / 10s`, v1 MAC `0000.0c07.acXX` (`224.0.0.2`), v2 MAC `0000.0c9f.fXXX` (`224.0.0.102`).
3. **VRRP** (chuẩn mở RFC 5798): **Master/Backup**, Priority `100`, **Preempt BẬT mặc định**, Adv `1s`, MAC `0000.5e00.01XX` (`224.0.0.18`, IP proto `112`).
4. Hai Router cùng báo `Active` thường do **lệch version HSRP (v1 vs v2)**, lệch số nhóm hoặc đứt kết nối L2 ở giữa.
5. Dùng **`show standby brief`** / **`show standby`** và **`show vrrp brief`** / **`show vrrp`** để kiểm tra vai trò, chữ `P`/`Pre`, Virtual MAC và trạng thái Tracking.

## 9. Nguồn tham khảo

- IETF RFC 5798 — *Virtual Router Redundancy Protocol (VRRP) Version 3*: [datatracker.ietf.org/doc/html/rfc5798](https://datatracker.ietf.org/doc/html/rfc5798)
- Cisco IOS First Hop Redundancy Protocols Configuration Guide — *Configuring HSRP & VRRP*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipapp_fhrp/configuration/15-mt/fhp-15-mt-book/fhp-hsrp.html)
- Cisco IOS FHRP Command Reference — *show standby & show vrrp*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipapp_fhrp/command/fhp-cr-book.html)
