---
title: "Khám phá & xác thực sơ đồ mạng với CDP và LLDP"
objectiveCode: "2.3"
objectiveTitleEn: "2.3 Validate the accuracy of network documentation using CDP and LLDP"
domainId: "domain-2"
order: 16
summary: "Sử dụng giao thức khám phá Layer 2 (CDP độc quyền Cisco & LLDP chuẩn mở IEEE 802.1AB) để đối chiếu sơ đồ vật lý, kiểm tra cổng cắm thật, IP quản trị và bảo mật tắt CDP/LLDP hướng ra ngoài."
estimatedMinutes: 35
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["CDP (Cisco Discovery Protocol)", "LLDP (IEEE 802.1AB)", "Hello / Holdtime Timer", "TLV", "Layer 2 Discovery"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `2.3` — *Validate the accuracy of network documentation using CDP and LLDP* (Domain 2.0 – 25%).

Học xong bài này, bạn sẽ làm được:
- So sánh chính xác **CDP (Cisco Discovery Protocol)** và **LLDP (Link Layer Discovery Protocol — IEEE 802.1AB)** về phạm vi hãng, trạng thái mặc định và bộ timer.
- Đọc hiểu hoàn chỉnh bảng `show cdp neighbors`, `show cdp neighbors detail`, `show lldp neighbors` và `show lldp neighbors detail` để phát hiện **sơ đồ mạng bị ghi sai cổng, sai tên thiết bị, sai IP hoặc sai nền tảng phần cứng**.
- Biết bật/tắt CDP và LLDP toàn cục hoặc trên từng cổng cụ thể (đặc biệt tắt chiều gửi ra cổng Internet/khách để chống lộ thông tin phiên bản IOS!).

## 2. Vì sao cần? (Ví dụ thực tế)

Bạn mới tiếp quản mạng công ty cũ: bản vẽ Visio ghi *"SW1 cổng Gi0/1 nối vào Router R1 cổng Gi0/0 (`10.0.0.1`)"*, nhưng khi gõ lệnh cấu hình trên `Gi0/1` lại làm rớt mạng cả khu Wi-Fi! Lý do là nhân viên cũ từng đổi dây nhảy trong tủ rack mà không cập nhật sơ đồ. Chỉ với 1 lệnh `show cdp neighbors detail` (hoặc `show lldp neighbors detail` nếu đầu bên kia là Switch HP/Aruba/Juniper hay máy chủ Linux), bạn sẽ nhìn thấy **sự thật 100%** về thiết bị đang cắm ở đầu dây bên kia mà không cần đi mở tủ rack lần từng sợi dây!

## 3. Giải thích khái niệm & Bảng so sánh CDP vs LLDP

Cả **CDP** và **LLDP** đều là giao thức **Layer 2** gửi khung quảng bá Multicast định kỳ giữa hai thiết bị nối **trực tiếp** với nhau (Router không chuyển tiếp gói CDP/LLDP sang hop tiếp theo!). Thông tin được đóng gói theo cấu trúc **TLV (Type-Length-Value — trường Loại–Độ dài–Giá trị)** gồm: Hostname, cổng cục bộ, cổng đầu bên kia, nền tảng phần cứng (Platform), phiên bản IOS, IP quản trị, Native VLAN và Duplex.

| Tiêu chí | CDP (Cisco Discovery Protocol) | LLDP (IEEE 802.1AB) |
|---|---|---|
| **Chuẩn / Hãng** | Độc quyền **Cisco** | Chuẩn mở **IEEE 802.1AB** (đa hãng: Cisco, Aruba, Juniper, Linux, IP Phone…) |
| **Mặc định trên Cisco IOS** | **BẬT sẵn** toàn cục (`cdp run`) và trên mọi cổng | **TẮT sẵn** toàn cục (phải gõ `lldp run`) |
| **Chu kỳ gửi (Update/Timer)** | **60 giây** | **30 giây** |
| **Thời gian giữ (Holdtime)** | **180 giây** (3 lần chu kỳ) | **120 giây** (4 lần chu kỳ) |
| **MAC đích Multicast** | `01:00:0c:cc:cc:cc` | `01:80:c2:00:00:0e` |
| **Điều khiển chiều gửi/nhận trên cổng** | Chỉ bật/tắt cả 2 chiều (`cdp enable` / `no cdp enable`) | Tách riêng từng chiều: `lldp transmit` và `lldp receive`! |

<svg viewBox="0 0 740 135" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ đối chiếu sơ đồ tài liệu bị sai với kết quả thực tế từ CDP và LLDP">
  <style>
    .c-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .c-m { font: 600 10px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .c-o { font: 600 10px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .c-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="14" y="24" width="170" height="78" rx="10" fill="var(--surface-panel)" stroke="var(--brand-accent)"/>
  <text x="99" y="50" text-anchor="middle" class="c-t">SW1 (Cisco 2960)</text>
  <text x="99" y="70" text-anchor="middle" class="c-m">Local: Gi0/1</text>
  <text x="99" y="88" text-anchor="middle" class="c-s">Local: Gi0/2</text>

  <line x1="184" y1="54" x2="468" y2="38" stroke="var(--brand-accent)" stroke-width="2"/>
  <text x="326" y="34" text-anchor="middle" class="c-m">CDP (60s / Hold 180s)</text>

  <line x1="184" y1="84" x2="468" y2="96" stroke="var(--status-ok)" stroke-width="2"/>
  <text x="326" y="106" text-anchor="middle" class="c-o">LLDP (30s / Hold 120s)</text>

  <rect x="468" y="10" width="256" height="50" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="596" y="31" text-anchor="middle" class="c-t">R1 (Cisco ISR 2911)</text>
  <text x="596" y="48" text-anchor="middle" class="c-m">Port ID: Gig 0/1 (không phải 0/0!)</text>

  <rect x="468" y="72" width="256" height="50" rx="8" fill="var(--surface-panel)" stroke="var(--status-ok)"/>
  <text x="596" y="93" text-anchor="middle" class="c-t">SW-Aruba (Đa hãng)</text>
  <text x="596" y="110" text-anchor="middle" class="c-o">Port ID: 1/1/24 (chỉ thấy qua LLDP)</text>
</svg>

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

**Bật/tắt CDP và LLDP (`Global Config` & `Interface Config`):**

```cisco
! Tắt CDP trên cổng hướng ra ISP/Internet để không lộ thông tin IOS:
R1(config)# interface gigabitEthernet 0/0
R1(config-if)# no cdp enable
R1(config-if)# exit

! Bật LLDP toàn cục (mặc định đang tắt) và chỉ bật gửi/nhận trên cổng nội bộ:
SW1(config)# lldp run
SW1(config)# interface gigabitEthernet 0/2
SW1(config-if)# lldp transmit
SW1(config-if)# lldp receive
```

**Xem bảng láng giềng (`Privileged EXEC`):**

```cisco
SW1# show cdp neighbors
```

Output mẫu:

```ios-output
Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge
                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone

Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R1.lab.local     Gig 0/1            147         R S I     C2911     Gig 0/1
SW2              Fas 0/24           162         S I       WS-C2960  Fas 0/24
```

Giải thích từng cột:
- `Device ID`: tên hostname của thiết bị hàng xóm (`R1.lab.local`, `SW2`).
- `Local Intrfce`: cổng trên **chính thiết bị bạn đang gõ lệnh** (`SW1 Gig 0/1`).
- `Holdtme`: số giây còn lại trước khi xóa mục này nếu không nhận thêm gói CDP (đếm ngược từ `180`, thường dao động trong khoảng `120–180` vì cứ 60 giây lại reset về 180).
- `Capability`: `R` = Router, `S` = Switch, `P` = IP Phone, `B` = Bridge/AP.
- `Platform`: mã phần cứng thật (`C2911`, `WS-C2960`).
- `Port ID`: cổng trên **thiết bị hàng xóm** (`R1 Gig 0/1`).

**Xem chi tiết IP, IOS version, Native VLAN và Duplex (`show cdp neighbors detail` hoặc `show lldp neighbors detail`):**

```cisco
SW1# show cdp neighbors detail
```

```ios-output
-------------------------
Device ID: R1.lab.local
Entry address(es):
  IP address: 10.0.12.2
Platform: Cisco 2911,  Capabilities: Router Switch IGMP
Interface: GigabitEthernet0/1,  Port ID (outgoing port): GigabitEthernet0/1
Holdtime : 138 sec
Version :
Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.1(4)M4
Duplex: full
```

*Ghi chú quan trọng cho mục tiêu 2.3:* `show cdp neighbors` **KHÔNG** hiện địa chỉ IP, phiên bản IOS, Native VLAN hay Duplex — bạn bắt buộc dùng **`show cdp neighbors detail`** (hoặc `show lldp neighbors detail`) để đối chiếu đầy đủ tài liệu mạng!

## 5. Lab thực hành (Packet Tracer)

**Topology:** Tạo 1 sơ đồ 3 thiết bị `R1` — `SW1` — `SW2` (cố tình cắm chéo khác so với ghi chú ban đầu để luyện xác thực).
1. Đặt hostname rõ ràng cho cả 3 thiết bị, gán IP `10.0.12.2/30` cho cổng `R1` nối xuống `SW1` và `no shutdown`.
2. Trên `SW1` và `SW2`, bật `lldp run` ở Global Config.
3. Từ `SW1`, chạy lần lượt:
   - `show cdp neighbors` và `show cdp neighbors detail`
   - `show lldp neighbors` và `show lldp neighbors detail`
4. Đối chiếu và vẽ lại chính xác: cổng nào của `SW1` nối vào cổng nào của `R1` và `SW2`, IP của `R1`, và mã thiết bị.
5. Thử gõ `no cdp enable` trên cổng nối lên `R1`, chờ hoặc chạy `clear cdp table` rồi kiểm tra lại: `R1` biến mất khỏi `show cdp neighbors` (nhưng vẫn thấy nếu `R1` chạy `lldp run`!).

## 6. Lỗi hay gặp và cách troubleshoot

- **Chạy `show lldp neighbors` thấy trống rỗng dù 2 Switch Cisco đang cắm thông với nhau:** Vì LLDP mặc định **TẮT** trên Cisco IOS! Phải chạy `lldp run` trên cả hai đầu.
- **Đọc nhầm cột `Local Intrfce` và cột `Port ID`:** `Local Intrfce` luôn là cổng trên máy **bạn đang đứng**, còn `Port ID` là cổng của **hàng xóm đầu bên kia**.
- **Để bật CDP trên cổng WAN hướng ra ISP hoặc cổng Wi-Fi khách:** Lỗ hổng lộ thông tin (Information Disclosure) — kẻ nghe lén bắt được phiên bản IOS, mã phần cứng, IP quản trị và Native VLAN chỉ bằng Wireshark (`cdp` / `lldp`). Luôn tắt bằng `no cdp enable` và `no lldp transmit` trên các cổng không tin cậy!

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm về CDP/LLDP & bảo mật cổng WAN, 1 bài troubleshooting đối chiếu sơ đồ mạng từ output `show cdp neighbors detail` và 1 flashcard ở bên dưới.

## 8. Tóm tắt 5 dòng

1. **CDP** (độc quyền Cisco, **bật sẵn**, `60s / 180s`) và **LLDP** (chuẩn mở **IEEE 802.1AB**, **tắt sẵn**, `30s / 120s`) là giao thức khám phá láng giềng trực tiếp ở **Layer 2**.
2. `Local Intrfce` = cổng trên máy mình; `Port ID` = cổng trên thiết bị đối diện.
3. Thêm từ khóa **`detail`** (`show cdp/lldp neighbors detail`) để lấy đủ IP quản trị, phiên bản IOS, Native VLAN và Duplex.
4. LLDP hỗ trợ điều khiển tách biệt chiều gửi/nhận trên từng cổng (`lldp transmit` / `lldp receive`).
5. Luôn tắt CDP/LLDP trên các cổng hướng ra ISP hoặc mạng không tin cậy để tránh rò rỉ thông tin hạ tầng.

## 9. Nguồn tham khảo

- IEEE Std 802.1AB — *Station and Media Access Control Connectivity Discovery (LLDP)*: [standards.ieee.org](https://standards.ieee.org/ieee/802.1AB/6047/)
- Cisco IOS Network Management Configuration Guide — *Configuring CDP*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/cdp/configuration/15-mt/cdp-15-mt-book/nm-cdp-discover.html)
- Cisco Catalyst 9300 IOS XE 17.9 Configuration Guide — *Configuring LLDP*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/int_hw/b_179_int_and_hw_9300_cg/configuring_lldp__lldp_med__and_wired_location_service.html)
