---
title: "Cáp mạng đồng/quang & Thiết bị mạng cốt lõi"
objectiveCode: "0.5"
objectiveTitleEn: "Foundations – Network Cabling (UTP Copper, Fiber) and Core Network Devices"
domainId: "stage-0"
order: 5
summary: "Phân biệt cáp đồng UTP (Cat5e/6/6a, Straight-Through vs Crossover), cáp quang (SMF vs MMF) và vai trò của Switch, Router, Access Point, Firewall."
estimatedMinutes: 35
labTools: ["Packet Tracer"]
keyTerms: ["UTP", "RJ-45", "Straight-Through", "Crossover", "Auto-MDIX", "SMF / MMF", "Collision Domain", "Broadcast Domain"]
---

## 1. Mục tiêu bài học & Học xong làm được gì

Bài này thuộc **Giai đoạn 0 – Nền tảng**, là bước đệm bắt buộc trước khi bước vào **mục tiêu 1.1 (Chẩn đoán lỗi cáp đồng/quang và interface)** của CCNA v2.0.

Học xong bài này, bạn sẽ làm được:
- Phân biệt các loại cáp đồng **UTP (Unshielded Twisted Pair)** phổ biến, chuẩn tốc độ Ethernet và giới hạn cự ly **100 mét**.
- Biết quy tắc chọn **Straight-Through (cáp thẳng)** vs **Crossover (cáp chéo)** và cơ chế **Auto-MDIX**.
- Phân biệt nhanh **Cáp quang Single-Mode (SMF)** và **Multi-Mode (MMF)** về lõi, nguồn sáng và khoảng cách.
- Phân biệt rõ chức năng, tầng OSI, **Collision Domain** và **Broadcast Domain** của Hub, Switch, Router, Access Point và Firewall.

## 2. Vì sao cần? (Ví dụ thực tế)

Khi dựng phòng máy công ty, kéo dây từ tầng 1 lên tầng 6 hết 140 mét cáp đồng Cat6 rồi cắm vào Switch — đèn cổng lúc chớp lúc tắt, tốc độ rớt thê thảm. Tại sao? Vì cáp đồng Ethernet chỉ đảm bảo chuẩn tín hiệu tối đa **100 mét**; vượt quá 100 mét bắt buộc phải chuyển sang **cáp quang** (hoặc đặt thêm Switch trung gian). Chọn sai cáp ngay từ khâu thiết kế là nguyên nhân hàng đầu gây lỗi vật lý.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Cáp đồng xoắn đôi UTP (Unshielded Twisted Pair) & Đầu nối RJ-45

Cáp UTP gồm **4 cặp dây đồng (8 sợi)** xoắn chặt với nhau để triệt tiêu nhiễu xuyên âm (**crosstalk**) và nhiễu điện từ (**EMI – Electromagnetic Interference**).

| Chuẩn IEEE | Tên thương mại | Tốc độ | Số cặp dây dùng | Cáp tối thiểu | Cự ly tối đa |
|---|---|---|---|---|---|
| `802.3u` | `100BASE-TX` (Fast Ethernet) | 100 Mbps | 2 cặp (chân 1-2 & 3-6) | Cat5 | **100 m** |
| `802.3ab` | `1000BASE-T` (Gigabit Ethernet) | 1 Gbps | **Cả 4 cặp** (cả 8 sợi, song công) | Cat5e | **100 m** |
| `802.3an` | `10GBASE-T` (10 Gigabit) | 10 Gbps | Cả 4 cặp | Cat6 (≤ 55m) / **Cat6a** (100m) | **100 m** (Cat6a) |

### Cáp thẳng (Straight-Through) vs Cáp chéo (Crossover)

Trên tốc độ 10/100 Mbps (`10BASE-T` và `100BASE-TX`):
- Nhóm **MDI** (*PC, Router, Server, AP*) phát tín hiệu (TX) trên cặp **chân 1-2** và thu (RX) trên cặp **chân 3-6**.
- Nhóm **MDI-X** (*Switch, Hub*) ngược lại: thu (RX) trên **chân 1-2** và phát (TX) trên **chân 3-6**.

Do đó quy tắc kinh điển khi **chưa có Auto-MDIX** là:
- **Hai thiết bị KHÁC nhóm** (PC ↔ Switch, Router ↔ Switch) → dùng **Cáp thẳng (Straight-Through)** (hai đầu cùng chuẩn T568A–T568A hoặc T568B–T568B).
- **Hai thiết bị CÙNG nhóm** (Switch ↔ Switch, Router ↔ Router, PC ↔ PC, PC ↔ Router) → dùng **Cáp chéo (Crossover)** (một đầu T568A, một đầu T568B, đảo cặp 1-2 sang 3-6).
- **Thực tế hiện đại:** Hầu hết Switch/Router Gigabit Cisco bật sẵn **Auto-MDIX** (tự đảo cặp TX/RX trong phần cứng khi cổng để `speed auto` và `duplex auto`), nên cắm cáp thẳng hay cáp chéo đều thông — tuy nhiên **đề thi CCNA v2.0 mục tiêu 1.1 vẫn kiểm tra sơ đồ chân (pinout) và tình huống tắt Auto-MDIX!**

<svg viewBox="0 0 700 170" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="So sánh sơ đồ đấu dây Straight-Through và Crossover cho 100BASE-TX">
  <style>
    .t1 { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .t2 { font: 600 11px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .t3 { font: 500 11px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- Left: Straight-through -->
  <rect x="12" y="12" width="325" height="146" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="174" y="34" text-anchor="middle" class="t1">Cáp thẳng (Straight-Through: T568B – T568B)</text>
  <rect x="28" y="50" width="84" height="74" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="70" y="72" text-anchor="middle" class="t1">PC / Router</text>
  <text x="70" y="92" text-anchor="middle" class="t2">1,2 TX →</text>
  <text x="70" y="110" text-anchor="middle" class="t3">3,6 RX ←</text>

  <rect x="236" y="50" width="84" height="74" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="278" y="72" text-anchor="middle" class="t1">Switch</text>
  <text x="278" y="92" text-anchor="middle" class="t2">→ 1,2 RX</text>
  <text x="278" y="110" text-anchor="middle" class="t3">← 3,6 TX</text>

  <line x1="112" y1="88" x2="236" y2="88" stroke="var(--brand-accent)" stroke-width="2"/>
  <line x1="112" y1="106" x2="236" y2="106" stroke="var(--status-ok)" stroke-width="2"/>
  <text x="174" y="146" text-anchor="middle" class="t3">Dùng cho thiết bị KHÁC nhóm (PC–SW, Router–SW)</text>

  <!-- Right: Crossover -->
  <rect x="358" y="12" width="330" height="146" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="523" y="34" text-anchor="middle" class="t1">Cáp chéo (Crossover: T568A – T568B)</text>
  <rect x="374" y="50" width="84" height="74" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="416" y="72" text-anchor="middle" class="t1">Switch A</text>
  <text x="416" y="92" text-anchor="middle" class="t3">1,2 RX ←</text>
  <text x="416" y="110" text-anchor="middle" class="t2">3,6 TX →</text>

  <rect x="588" y="50" width="84" height="74" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="630" y="72" text-anchor="middle" class="t1">Switch B</text>
  <text x="630" y="92" text-anchor="middle" class="t2">→ 1,2 RX</text>
  <text x="630" y="110" text-anchor="middle" class="t3">← 3,6 TX</text>

  <line x1="458" y1="88" x2="588" y2="106" stroke="var(--status-ok)" stroke-width="2"/>
  <line x1="458" y1="106" x2="588" y2="88" stroke="var(--brand-accent)" stroke-width="2"/>
  <text x="523" y="146" text-anchor="middle" class="t3">Dùng cho thiết bị CÙNG nhóm (SW–SW, R–R, PC–R)</text>
</svg>

### Cáp quang (Fiber-Optic): Multi-Mode (MMF) vs Single-Mode (SMF)

Cáp quang truyền tín hiệu bằng **xung ánh sáng** nên hoàn toàn miễn nhiễm nhiễu điện từ (EMI) và đi xa hơn cáp đồng rất nhiều:

| Tiêu chí | Multi-Mode Fiber (MMF) | Single-Mode Fiber (SMF) |
|---|---|---|
| Đường kính lõi (Core) | Lớn: `50 µm` hoặc `62.5 µm` | Rất nhỏ: `~9 µm` |
| Nguồn sáng (**Transceiver SFP/SFP+** — *mô-đun thu phát quang rời cắm vào khe quang*) | LED / VCSEL (giá rẻ hơn) | Laser (giá cao hơn) |
| Màu vỏ phổ biến | Cam (OM1/OM2) hoặc Xanh ngọc Aqua (OM3/OM4) | Vàng (OS1/OS2) |
| Cự ly tiêu biểu | Vài trăm mét (ví dụ `1000BASE-SX` đến 550 m; `10GBASE-SR` đến 300–400 m) | Vài km đến hàng chục km (ví dụ `1000BASE-LX` chuẩn IEEE 802.3z đến **5 km** — và lên tới **10 km** với module Cisco `1000BASE-LX/LH`; `10GBASE-LR` đến 10 km) |
| Ứng dụng điển hình | Nối giữa các tầng trong cùng tòa nhà / Data Center | Nối liên tòa nhà trong khuôn viên rộng hoặc liên chi nhánh (WAN/MAN) |

### Thiết bị mạng cốt lõi & Miền đụng độ / Miền quảng bá

Trước khi xem bảng, hãy nắm nhanh 4 khái niệm cực quan trọng:
- **Half-Duplex (bán song công):** Tại một thời điểm chỉ truyền **hoặc** nhận (giống bộ đàm) — nếu hai máy phát cùng lúc sẽ gây **Collision (đụng độ tín hiệu)**.
- **Full-Duplex (song công toàn phần):** Vừa truyền vừa nhận **đồng thời** (giống gọi điện thoại) — không xảy ra collision.
- **Collision Domain (miền đụng độ):** Tập hợp các thiết bị dùng chung đường truyền có thể xảy ra đụng độ tín hiệu nếu cùng phát.
- **Broadcast Domain (miền quảng bá):** Tập hợp các thiết bị cùng nhận được một khung Broadcast (`FFFF.FFFF.FFFF`).

| Thiết bị | Tầng OSI chính | Chức năng cốt lõi | Collision Domain | Broadcast Domain |
|---|---|---|---|---|
| **Hub** (lỗi thời) | Layer 1 | Khuếch đại bit ra mọi cổng, chạy Half-Duplex | Toàn bộ Hub là **1** Collision Domain | **1** Broadcast Domain |
| **Switch L2** | Layer 2 | Chuyển tiếp frame theo MAC Address Table, Full-Duplex | **Mỗi cổng** là 1 Collision Domain riêng | Mặc định cả Switch là 1 (mỗi **VLAN** = 1 Broadcast Domain) |
| **Router** | Layer 3 | Định tuyến gói IP giữa các mạng khác nhau theo Routing Table | **Mỗi cổng** là 1 Collision Domain | **Mỗi cổng Router** chia cắt thành 1 Broadcast Domain riêng |
| **Access Point (AP)** | Layer 2 | Cầu nối giữa thiết bị Wi-Fi (802.11) và mạng dây Ethernet (802.3) | Chia sẻ môi trường vô tuyến qua cơ chế nghe kênh tránh đụng độ (**CSMA/CA**) | Cùng VLAN/Broadcast Domain với cổng Switch kết nối |
| **Firewall** | Layer 3–7 | Kiểm soát truy cập có trạng thái (*stateful inspection*), lọc ứng dụng, VPN | Tùy giao diện L3 | Tách biệt giữa các vùng bảo mật (Inside / **DMZ** — *vùng trung lập đặt máy chủ công khai* / Outside) |

## 4. Câu lệnh Cisco IOS kiểm tra kết nối vật lý & Auto-MDIX

Trên Cisco Catalyst Switch (**Privileged EXEC**):

```cisco
Switch# show interfaces status
```

Output mẫu:

```ios-output
Port      Name               Status       Vlan       Duplex  Speed Type
Fa0/1     PC-KeToan          connected    1          a-full  a-100 10/100BaseTX
Fa0/2     Uplink-SW2         connected    1          a-full  a-100 10/100BaseTX
Fa0/3                        notconnect   1            auto   auto 10/100BaseTX
Gi0/1     Uplink-Core        connected    1          a-full a-1000 1000BaseSX SFP
```

Giải thích:
- `Status`: `connected` (cáp tốt, hai đầu có tín hiệu vật lý), `notconnect` (chưa cắm cáp hoặc cáp đứt/sai chân).
- `a-full` / `a-100` / `a-1000`: chữ `a-` đứng trước nghĩa là thông số đạt được nhờ **Auto-negotiation** (tự thương lượng).
- `Type`: cho biết cổng là đồng (`10/100BaseTX`) hay quang cắm module SFP (`1000BaseSX SFP` = cáp quang đa mode MMF).

## 5. Lab thực hành (Cisco Packet Tracer)

**Đề bài:** Tự dựng mạng văn phòng nhỏ gồm `2 Switch 2960`, `1 Router 2911`, `2 PC`, `1 Access Point (AP-PT)` và `1 Laptop` (lắp card Wi-Fi WPC300N).
1. **Không dùng dây sấm sét tự động (Automatically Choose Connection Type)!** Hãy tự tay chọn đúng từng loại cáp:
   - `PC1` ↔ `SW1` (`Fa0/1`): chọn **Copper Straight-Through**.
   - `SW1` (`Fa0/24`) ↔ `SW2` (`Fa0/24`): chọn **Copper Cross-Over**.
   - `SW1` (`Gi0/1`) ↔ `R1` (`Gi0/0`): chọn **Copper Straight-Through**.
   - `SW2` (`Fa0/2`) ↔ `AP`: chọn **Copper Straight-Through**.
   - `PC1` (cổng `RS 232`) ↔ `R1` (cổng `Console`): chọn dây xanh dương **Console**.
2. Kiểm tra màu đèn các cổng: đèn chuyển xanh lá (sau ~30 giây kiểm tra chống vòng lặp **STP – Spanning Tree Protocol** trên cổng Switch, sẽ học ở Domain 2) nghĩa là kết nối Layer 1 đúng chuẩn. Riêng cổng `R1 Gi0/0` đang đỏ vì mặc định cổng Router bị `shutdown` — bạn sẽ bật ở bài 0.6!

## 6. Lỗi hay gặp và cách troubleshoot

- **Cắm dây đồng dài hơn 100m:** Tín hiệu suy hao mạnh gây tăng liên tục bộ đếm lỗi khung **CRC** (*Cyclic Redundancy Check — mã kiểm tra toàn vẹn frame ở đuôi Ethernet*) và `input errors`, rớt gói tin ngẫu nhiên.
- **Nhầm đầu nối giữa 2 sợi cáp quang (TX nối vào TX thay vì TX nối vào RX):** Với cáp quang hai sợi (*duplex fiber*), đầu phát (TX) bên này phải nối sang đầu thu (RX) bên kia; cắm ngược sẽ khiến cổng luôn ở trạng thái `down/down` dù dây không đứt.
- **Bấm cáp Ethernet bằng đầu Cat5e nhưng thiếu cặp 4-5 / 7-8:** Mạng vẫn chạy được 100 Mbps (vì 100BASE-TX chỉ cần 1-2 & 3-6) nhưng không bao giờ lên được 1 Gbps (vì `1000BASE-T` bắt buộc đủ cả 8 sợi)!

## 7. Bài tập

Hoàn thành trắc nghiệm và bài phân tích topology cáp bên dưới.

## 8. Tóm tắt 5 dòng

1. Cáp đồng Ethernet (`100BASE-TX`, `1000BASE-T`, `10GBASE-T` Cat6a) có giới hạn chiều dài chuẩn **100 mét**; `1000BASE-T` bắt buộc dùng **cả 4 cặp dây (8 sợi)**.
2. Quy tắc cáp truyền thống: khác nhóm (PC/Router ↔ Switch) dùng **Straight-Through**; cùng nhóm (SW ↔ SW, Router ↔ Router, PC ↔ Router) dùng **Crossover** (hoặc nhờ **Auto-MDIX**).
3. **MMF** (lõi 50/62.5 µm, LED/VCSEL, vài trăm mét) dùng nội bộ tòa nhà; **SMF** (lõi ~9 µm, Laser, nhiều km) dùng đường dài.
4. **Switch** tách riêng **Collision Domain** trên từng cổng; **Router** (và VLAN) tách riêng **Broadcast Domain**.
5. Dùng `show interfaces status` trên Switch để xem nhanh trạng thái cáp (`connected`/`notconnect`), tốc độ, duplex và loại module SFP.

## 9. Nguồn tham khảo

- IEEE Std 802.3 — *Physical Layer Specifications (100BASE-TX, 1000BASE-T, 1000BASE-SX/LX, 10GBASE-T/SR/LR)*: [standards.ieee.org/ieee/802.3](https://standards.ieee.org/ieee/802.3/10422/)
- Cisco — *Catalyst 2960-X Switch Interface and Hardware Component Configuration Guide (Auto-MDIX & SFP)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960x/software/15-0_2_EX/int_hw_components/configuration_guide/b_int_152ex_2960-x_cg.html)
- Cisco — *Cabling Guide for Console and AUX Ports*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/routers/1600-series-routers/12223-14.html)
