---
title: "Rapid PVST+ Spanning Tree & Các cơ chế bảo vệ (PortFast, Guards)"
objectiveCode: "2.5"
objectiveTitleEn: "2.5 Configure operations of the Rapid Per VLAN Spanning Tree Protocol (Rapid PVST+: 2.5.a Root port/root bridge/port names, 2.5.b Port states and roles, 2.5.c PortFast, 2.5.d Root guard, loop guard, and BPDU guard)"
domainId: "domain-2"
order: 18
summary: "Hiểu trọn vẹn bầu chọn Root Bridge, Root Port, Designated & Alternate Port trong Rapid PVST+ (IEEE 802.1w), 3 trạng thái cổng, PortFast và 3 cơ chế bảo vệ Root Guard, Loop Guard, BPDU Guard."
estimatedMinutes: 60
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["Rapid PVST+ (802.1w)", "BPDU", "Root Bridge", "Root Port / Designated / Alternate", "Discarding / Learning / Forwarding", "PortFast", "BPDU Guard", "Root Guard", "Loop Guard"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `2.5` — *Configure operations of the Rapid Per VLAN Spanning Tree Protocol (Rapid PVST+)* (Domain 2.0 – 25%):
- `2.5.a` Root port, root bridge (primary/secondary), and other port names
- `2.5.b` Port states and roles
- `2.5.c` PortFast
- `2.5.d` Root guard, loop guard, and BPDU guard

Học xong bài này, bạn sẽ làm được:
- Tính toán chính xác Switch nào thắng **Root Bridge**, cổng nào là **Root Port (RP)**, **Designated Port (DP)** và **Alternate Port (Altn – bị khóa chặn lặp)** cho từng VLAN.
- Phân biệt 3 trạng thái cổng của **Rapid PVST+ (802.1w)** (`Discarding`, `Learning`, `Forwarding`) với 5 trạng thái cũ của 802.1D.
- Cấu hình điều khiển Root Bridge (`root primary` / `root secondary` / `priority`), kích hoạt **PortFast** đúng chỗ và áp dụng chính xác **BPDU Guard**, **Root Guard** và **Loop Guard**.

## 2. Vì sao cần? (Ví dụ thực tế)

Mạng doanh nghiệp luôn nối dự phòng hình tam giác giữa 3 Switch (SW1 ↔ SW2 ↔ SW3 ↔ SW1) để đứt 1 dây không rớt mạng. Nhưng ở Layer 2, Ethernet frame **không có trường TTL** như gói IP! Nếu không có **Spanning Tree Protocol (STP)**, chỉ cần 1 gói ARP Broadcast đi vào tam giác đó sẽ quay vòng vô hạn, nhân bản cấp số nhân tạo ra **Broadcast Storm (bão quảng bá)** làm treo cứng CPU tất cả Switch trong chưa đầy 5 giây!

**Rapid PVST+** (biến thể Cisco của chuẩn **IEEE 802.1w RSTP** chạy độc lập cho từng VLAN) tự động khóa logic đúng 1 cổng dư thừa để cắt vòng lặp, đồng thời chuyển mạch dự phòng cực nhanh (chỉ vài giây thay vì 30–50 giây như STP 802.1D cũ!).

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Quy tắc 3 bước bầu chọn của Rapid PVST+ (Bắt buộc nhớ theo đúng thứ tự!)

Mỗi Switch phát bản tin **BPDU (Bridge Protocol Data Unit)** mặc định mỗi **2 giây** (Hello timer) để trao đổi **Bridge ID (BID)** gồm: `Priority (mặc định 32768 + VLAN ID — Extended System ID)` + `MAC Address`. **Luôn ưu tiên GIÁ TRỊ NHỎ HƠN!**

1. **Bước 1 — Bầu chọn duy nhất 1 Root Bridge cho mỗi VLAN:** Switch có **BID nhỏ nhất** thắng (so Priority trước, phải là bội số của `4096`; nếu hòa Priority thì MAC nhỏ hơn thắng!). *Mọi cổng trên Root Bridge đều là **Designated Port (DP)** ở trạng thái Forwarding!*
2. **Bước 2 — Mỗi Non-Root Switch chọn đúng 1 Root Port (RP):** Cổng có đường đi ngắn nhất về Root Bridge theo thứ tự ưu tiên:
   1) Tổng **Root Path Cost** thấp nhất (chuẩn IEEE 802.1D ngắn dùng phổ biến trong CCNA: `10 Mbps = 100`, `100 Mbps = 19`, `1 Gbps = 4`, `10 Gbps = 2`).
   2) **Sender BID** của Switch hàng xóm nhỏ nhất.
   3) **Sender Port ID** (`Port Priority 128 + Port Number`) của hàng xóm nhỏ nhất.
3. **Bước 3 — Trên mỗi đoạn dây còn lại, chọn 1 Designated Port (DP), đầu kia thành Alternate Port (Altn – Discarding):**
   - Switch có **Root Path Cost tới Root Bridge thấp hơn** thắng làm DP (nếu hòa thì BID nhỏ hơn thắng). Đầu còn lại chuyển sang vai trò **Alternate Port** và khóa ở trạng thái **Discarding** để cắt vòng lặp!

<svg viewBox="0 0 700 218" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ 3 Switch bầu chọn Root Bridge, Root Port, Designated Port và Alternate Port trong Rapid PVST+">
  <style>
    .st-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .st-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .st-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .st-e { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-err); }
    .st-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- SW1 Root Bridge -->
  <rect x="240" y="10" width="220" height="54" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="2"/>
  <text x="350" y="32" text-anchor="middle" class="st-t">SW1 (ROOT BRIDGE — VLAN 10)</text>
  <text x="350" y="50" text-anchor="middle" class="st-m">Pri 24576+10 · MAC 0001.1111</text>

  <!-- Links from SW1 -->
  <line x1="275" y1="64" x2="145" y2="128" stroke="var(--status-ok)" stroke-width="2.2"/>
  <line x1="425" y1="64" x2="555" y2="128" stroke="var(--status-ok)" stroke-width="2.2"/>
  <text x="238" y="84" class="st-o">DP (FWD)</text>
  <text x="155" y="118" class="st-m">RP (FWD)</text>
  <text x="430" y="84" class="st-o">DP (FWD)</text>
  <text x="488" y="118" class="st-m">RP (FWD)</text>
  <text x="180" y="96" class="st-s">1G (Cost 4)</text>
  <text x="515" y="96" class="st-s">1G (Cost 4)</text>

  <!-- SW2 -->
  <rect x="44" y="128" width="204" height="54" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="146" y="150" text-anchor="middle" class="st-t">SW2 (Non-Root)</text>
  <text x="146" y="168" text-anchor="middle" class="st-s">Pri 32768+10 · MAC 0002.2222</text>

  <!-- SW3 -->
  <rect x="452" y="128" width="204" height="54" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="554" y="150" text-anchor="middle" class="st-t">SW3 (Non-Root)</text>
  <text x="554" y="168" text-anchor="middle" class="st-s">Pri 32768+10 · MAC 0003.3333</text>

  <!-- Bottom link SW2-SW3 -->
  <line x1="248" y1="155" x2="452" y2="155" stroke="var(--status-err)" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="256" y="145" class="st-o">DP (FWD)</text>
  <text x="444" y="145" text-anchor="end" class="st-e">Altn (BLK)</text>
  <text x="350" y="204" text-anchor="middle" class="st-s">SW2 có MAC nhỏ hơn SW3 → SW2 thắng DP (FWD); SW3 chặn Altn (Discarding)!</text>
</svg>

### 2.5.b — So sánh 3 Trạng thái & 4 Vai trò cổng trong Rapid PVST+ (802.1w)

| Trạng thái Rapid PVST+ (802.1w) | Tương ứng 802.1D cũ | Chuyển tiếp dữ liệu? | Học địa chỉ MAC? | Nhận BPDU? |
|---|---|---|---|---|
| **Discarding** | Disabled, Blocking, Listening | Không | Không | Có (trừ Disabled) |
| **Learning** | Learning | Không | **Có** | Có |
| **Forwarding** | Forwarding | **Có** | **Có** | Có |

*(Lưu ý trên CLI Cisco `show spanning-tree`: trạng thái Discarding vẫn thường hiển thị nhãn viết tắt **`BLK`** — Blocking — để tương thích ngược giao diện cũ!)*

**4 vai trò cổng (Port Roles):**
- **Root Port (`Root`):** 1 cổng duy nhất trên mỗi Non-Root Switch hướng về Root Bridge (`Forwarding`).
- **Designated Port (`Desg`):** Cổng chuyển tiếp chính trên mỗi đoạn dây (`Forwarding`).
- **Alternate Port (`Altn`):** Đường dự phòng cho Root Port (nhận BPDU tốt hơn từ Switch khác — `Discarding`).
- **Backup Port (`Back`):** Đường dự phòng cho Designated Port (chỉ xảy ra khi 2 cổng của cùng 1 Switch cắm vào cùng 1 Hub — `Discarding`).

### 2.5.c & 2.5.d — PortFast và 3 cơ chế bảo vệ Spanning Tree (Rất hay hỏi thi!)

| Tính năng | Cắm ở cổng nào? | Cơ chế hoạt động | Khi xảy ra vi phạm |
|---|---|---|---|
| **PortFast** | Cổng **Edge / Access** nối PC, Printer, Server (KHÔNG bật trên cổng nối Switch!) | Nhảy thẳng từ Discarding → **Forwarding ngay lập tức** (bỏ qua 30s chờ = 2 × **Forward Delay** 15s), không phát thông báo thay đổi sơ đồ **TCN (Topology Change Notification)** khi PC bật/tắt | Nếu nhận BPDU, cổng mất trạng thái PortFast và chạy STP thường (trừ khi có BPDU Guard!) |
| **BPDU Guard** | Đi cặp với **PortFast** trên cổng Access nối PC | Bảo vệ không cho ai cắm trộm Switch lạ vào cổng người dùng | Ngay khi nhận bất kỳ BPDU nào → đưa cổng vào **`err-disabled`** ngay lập tức! |
| **Root Guard** | Cổng **Designated Port** trên Switch Core/Distribution nối xuống Switch Access/khách | Ngăn Switch lạ có Priority thấp hơn chiếm quyền Root Bridge | Khi nhận **Superior BPDU** (BID tốt hơn Root hiện tại) → khóa cổng ở **`root-inconsistent`** (chặn dữ liệu); tự phục hồi khi ngừng nhận Superior BPDU! |
| **Loop Guard** | Cổng **Root Port / Alternate Port** (đặc biệt uplink cáp quang) | Chống vòng lặp khi lỗi đứt 1 sợi quang (*unidirectional link*) khiến cổng bị chặn ngừng nhận BPDU và định chuyển sang Forwarding | Hết **Max-Age** (thời gian tối đa giữ thông tin BPDU, mặc định `20s`) mà mất BPDU → khóa cổng ở **`loop-inconsistent`** (Discarding) thay vì Forwarding! |

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

**Cấu hình Rapid PVST+, bầu Root Bridge, PortFast và các cơ chế Guard (`Global Config` & `Interface Config`):**

```cisco
! 1. Bật chế độ Rapid PVST+ và chọn SW1 làm Root Primary cho VLAN 10, Secondary cho VLAN 20
SW1(config)# spanning-tree mode rapid-pvst
SW1(config)# spanning-tree vlan 10 root primary
SW1(config)# spanning-tree vlan 20 root secondary
! Hoặc đặt Priority thủ công (bội số của 4096): spanning-tree vlan 10 priority 4096

! 2. Bật PortFast + BPDU Guard mặc định cho MỌI cổng Access (hoặc cấu hình riêng từng cổng)
SW1(config)# spanning-tree portfast default
SW1(config)# spanning-tree portfast bpduguard default

! Cấu hình chi tiết trên 1 cổng Access cụ thể:
SW1(config)# interface fastEthernet 0/1
SW1(config-if)# switchport mode access
SW1(config-if)# spanning-tree portfast
SW1(config-if)# spanning-tree bpduguard enable

! 3. Bật Root Guard (trên cổng DP hướng xuống Switch Access) & Loop Guard (trên uplink):
SW1(config)# interface gigabitEthernet 0/1
SW1(config-if)# spanning-tree guard root
SW2(config)# interface gigabitEthernet 0/2
SW2(config-if)# spanning-tree guard loop
```

*(Lưu ý về lệnh `root primary`: đây là macro tự động tính toán — nếu Root hiện tại có Priority `> 24576`, nó đặt Priority của Switch này thành **`24576`**; nếu Root hiện tại có Priority `≤ 24576`, nó đặt thấp hơn `4096` so với Root hiện tại. Macro `root secondary` đặt Priority thành **`28672`**.)*

**Kiểm tra toàn bộ cây Spanning Tree (`Privileged EXEC`):**

```cisco
SW3# show spanning-tree vlan 10
```

Output mẫu:

```ios-output
VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0001.1111.1111
             Cost        4
             Port        25 (GigabitEthernet0/1)
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec

  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     0003.3333.3333

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi0/1               Root FWD 4         128.25   P2p
Gi0/2               Altn BLK 4         128.26   P2p
Fa0/1               Desg FWD 19        128.1    P2p Edge
```

Giải thích từng dòng cốt lõi:
- `protocol rstp`: xác nhận đang chạy **Rapid PVST+** (`ieee` nếu vẫn để PVST+ cũ).
- `Root ID Priority 24586`: bằng `24576 + 10` (VLAN 10) → đây là `SW1` (không phải chính `SW3`; nếu chính máy này là Root sẽ hiện thêm dòng `This bridge is the root`).
- `Gi0/1 Root FWD`: Root Port hướng về SW1, đang chuyển tiếp.
- `Gi0/2 Altn BLK`: Alternate Port hướng sang SW2, đang bị chặn (Discarding) cắt vòng lặp.
- `Fa0/1 Desg FWD ... P2p Edge`: cổng nối PC đã bật **PortFast** (ký hiệu `Edge`; còn **`P2p`** nghĩa là liên kết **Point-to-Point** Full-Duplex hỗ trợ chuyển mạch nhanh của Rapid PVST+).

## 5. Lab thực hành (Packet Tracer)

**Topology:** Nối 3 Switch `2960` (`SW1`, `SW2`, `SW3`) thành hình tam giác bằng cáp Cross-Over trên các cổng `Gi0/1` và `Gi0/2`, cắm `PC1` vào `SW3 Fa0/1`.
1. Tạo `vlan 10` trên cả 3 Switch, đặt các link giữa 3 Switch làm `switchport mode trunk`, `SW3 Fa0/1` làm `switchport mode access` + `switchport access vlan 10`.
2. Trên cả 3 Switch bật `spanning-tree mode rapid-pvst`.
3. Trên `SW1` cấu hình `spanning-tree vlan 10 root primary`; trên `SW2` cấu hình `spanning-tree vlan 10 root secondary`.
4. Trên `SW3`, bật `spanning-tree portfast` và `spanning-tree bpduguard enable` cho `Fa0/1`.
5. Chạy `show spanning-tree vlan 10` trên cả 3 Switch: xác nhận `SW1` hiện `This bridge is the root`, tất cả cổng `SW1` là `Desg FWD`, và một cổng giữa `SW2–SW3` hiện `Altn BLK` (đèn màu cam trên Packet Tracer!).
6. Thử nghiệm BPDU Guard: cắm tạm 1 dây từ `SW3 Fa0/1` sang một Switch phụ bất kỳ → lập tức thấy log `%PM-4-ERR_DISABLE: bpduguard` và `Fa0/1` tắt đỏ (`err-disabled`)! Tháo Switch phụ rồi khôi phục bằng `shutdown` → `no shutdown`.

## 6. Lỗi hay gặp và cách troubleshoot

- **Bật nhầm `spanning-tree guard root` và `spanning-tree guard loop` cùng lúc trên một cổng:** Hai tính năng này **loại trừ lẫn nhau** (Root Guard đặt ở DP hướng xuống dưới, Loop Guard đặt ở RP/Altn hướng lên trên).
- **Quên rằng BPDU Guard đưa cổng vào `err-disabled` KHÔNG tự bật lại (mặc định):** Khác với Root Guard và Loop Guard tự phục hồi khi hết sự cố, cổng bị BPDU Guard khóa bắt buộc phải rút thiết bị vi phạm rồi chạy `shutdown` + `no shutdown` (trừ khi đã cấu hình `errdisable recovery cause bpduguard`).
- **Gán `priority` không chia hết cho `4096`:** Cisco IOS từ chối ngay (`% Bridge Priority must be in increments of 4096`).

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm bầu chọn Root/RP/Altn, 1 bài troubleshooting `show spanning-tree`, 1 bài điền lệnh Rapid PVST+ và 1 flashcard ở bên dưới.

## 8. Tóm tắt 5 dòng

1. **Rapid PVST+ (802.1w)** chống bão Broadcast bằng cách bầu **1 Root Bridge** (BID nhỏ nhất: Priority bội số `4096` + VLAN ID + MAC), **1 Root Port** trên mỗi Non-Root Switch và chặn cổng thừa thành **Alternate Port**.
2. 3 trạng thái của Rapid PVST+: **Discarding** (hiển thị `BLK`), **Learning**, **Forwarding**; chi phí cổng phổ biến: `100M = 19`, `1G = 4`, `10G = 2`.
3. `root primary` đặt Priority `24576` (hoặc thấp hơn Root hiện tại 4096); `root secondary` đặt `28672`.
4. **PortFast** đưa cổng Access (nối PC) lên Forwarding tức thì; luôn đi kèm **BPDU Guard** (nhận BPDU → **`err-disabled`**).
5. **Root Guard** chống chiếm quyền Root (`root-inconsistent`, tự phục hồi); **Loop Guard** chống mất BPDU 1 chiều (`loop-inconsistent`, tự phục hồi).

## 9. Nguồn tham khảo

- IEEE Std 802.1w / 802.1D-2004 *(sau này tích hợp vào IEEE 802.1Q)* — *Rapid Spanning Tree Protocol (RSTP)*: [standards.ieee.org](https://standards.ieee.org/ieee/802.1D/3342/)
- Cisco Catalyst 9300 IOS XE 17.9 Configuration Guide — *Configuring Spanning Tree Protocol (Rapid PVST+, PortFast, BPDU/Root/Loop Guard)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/lyr2/b_179_lyr2_9300_cg/configuring_spanning_tree_protocol.html)
- Cisco — *Understand Spanning Tree PortFast and BPDU Guard Features*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/10586-65.html)
