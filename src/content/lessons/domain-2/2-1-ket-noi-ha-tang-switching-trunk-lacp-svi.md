---
title: "Kết nối Switch-to-Switch & Switch-to-Router (802.1Q, LACP, SVI)"
objectiveCode: "2.1"
objectiveTitleEn: "2.1 Configure network infrastructure connectivity (switch-to-switch and switch-to-router: 2.1.a L2/L3 physical interfaces, 2.1.b L2 802.1Q trunk, 2.1.c L2/L3 LACP EtherChannel, 2.1.d SVI)"
domainId: "domain-2"
order: 14
summary: "Cấu hình đầy đủ 4 kiểu kết nối xương sống giữa Switch và Router: cổng L2/L3 (no switchport), Trunk 802.1Q & Native VLAN, gộp cổng LACP EtherChannel (active/passive) và SVI Inter-VLAN Routing."
estimatedMinutes: 60
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["802.1Q Trunk", "Native VLAN", "Routed Port (no switchport)", "LACP EtherChannel (802.3ad / 802.1AX)", "Port-Channel", "SVI (interface vlan)"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `2.1` — *Configure network infrastructure connectivity (switch-to-switch and switch-to-router)* (Domain 2.0 – 25%):
- `2.1.a` Layer 2/Layer 3 physical interfaces
- `2.1.b` Layer 2 802.1Q trunk interfaces
- `2.1.c` Layer 2/Layer 3 LACP port-channel/EtherChannel
- `2.1.d` Switch virtual interface (SVI)

Học xong bài này, bạn sẽ làm được:
- Phân biệt và cấu hình cổng Switch Layer 2 với **Routed Port Layer 3** (`no switchport`) trên Multilayer Switch (ví dụ Catalyst 3650/9300).
- Cấu hình đường **Trunk chuẩn IEEE 802.1Q**, gán **Native VLAN** an toàn và giới hạn `allowed vlan`.
- Gộp nhiều dây vật lý thành 1 liên kết logic bằng **LACP EtherChannel** (cả Layer 2 và Layer 3) và biết chính xác cặp chế độ nào ghép thành công (`active–active`, `active–passive`).
- Cấu hình **SVI (`interface vlan <id>`)** kèm `ip routing` để Multilayer Switch định tuyến giữa các VLAN (**Inter-VLAN Routing**) ở tốc độ phần cứng.

## 2. Vì sao cần? (Ví dụ thực tế)

Một doanh nghiệp có 3 phòng ban: Kế toán (VLAN 10), Kỹ thuật (VLAN 20) và Nhân sự (VLAN 30) trải khắp 2 tầng lầu (SW1 ở tầng 1, SW2 ở tầng 2). Nếu kéo 3 sợi dây riêng giữa SW1 và SW2 cho 3 VLAN thì vừa lãng phí cổng vừa thiếu dự phòng; ngược lại kéo 2 sợi dây nối song song mà không gộp kênh thì giao thức chống lặp STP sẽ **khóa chết 1 sợi**!

Giải pháp chuẩn doanh nghiệp kết hợp 3 mảnh ghép của mục tiêu `2.1`:
1. Gộp 2 sợi dây thành một đường **LACP EtherChannel** (tăng gấp đôi băng thông + dự phòng tự động khi đứt 1 dây).
2. Bật **802.1Q Trunk** trên `Port-Channel` để gánh đồng thời cả 3 VLAN qua 1 liên kết logic.
3. Tạo **SVI** (`interface vlan 10`, `20`, `30`) trên Switch Layer 3 (Core/Distribution) làm Default Gateway cho từng VLAN, rồi dùng **Routed Port** (`no switchport`) nối lên Router biên.

## 3. Giải thích khái niệm & Sơ đồ minh họa

<svg viewBox="0 0 720 205" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ kết nối Switch L2, Switch L3 qua LACP 802.1Q Trunk, SVI và Routed Port lên Router">
  <style>
    .s2-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .s2-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .s2-o { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .s2-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- Access Switch L2 -->
  <rect x="12" y="42" width="152" height="104" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="88" y="66" text-anchor="middle" class="s2-t">SW1 (Access L2)</text>
  <text x="88" y="86" text-anchor="middle" class="s2-s">VLAN 10 · VLAN 20</text>
  <text x="88" y="106" text-anchor="middle" class="s2-m">Po1: 802.1Q Trunk</text>
  <text x="88" y="124" text-anchor="middle" class="s2-s">G0/1-2 (LACP active)</text>

  <!-- LACP Dual Links -->
  <line x1="164" y1="84" x2="296" y2="84" stroke="var(--brand-accent)" stroke-width="2"/>
  <line x1="164" y1="104" x2="296" y2="104" stroke="var(--brand-accent)" stroke-width="2"/>
  <ellipse cx="230" cy="94" rx="14" ry="22" fill="none" stroke="var(--status-ok)" stroke-width="1.8"/>
  <text x="230" y="60" text-anchor="middle" class="s2-o">LACP Po1</text>
  <text x="230" y="132" text-anchor="middle" class="s2-s">Trunk VLAN 10,20</text>
  <text x="230" y="146" text-anchor="middle" class="s2-s">Native VLAN 99</text>

  <!-- Core Multilayer Switch L3 -->
  <rect x="296" y="22" width="212" height="142" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.8"/>
  <text x="402" y="46" text-anchor="middle" class="s2-t">CORE-SW (Switch L3)</text>
  <text x="402" y="64" text-anchor="middle" class="s2-o">ip routing (bật L3)</text>
  <rect x="312" y="76" width="180" height="44" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="402" y="94" text-anchor="middle" class="s2-m">SVI Vlan10: 10.10.10.1/24</text>
  <text x="402" y="111" text-anchor="middle" class="s2-m">SVI Vlan20: 10.10.20.1/24</text>
  <text x="402" y="142" text-anchor="middle" class="s2-s">G1/0/24: no switchport (L3)</text>
  <text x="402" y="156" text-anchor="middle" class="s2-s">10.0.12.1/30</text>

  <!-- Routed Link to Router -->
  <line x1="508" y1="94" x2="584" y2="94" stroke="var(--status-ok)" stroke-width="2.2"/>
  <text x="546" y="82" text-anchor="middle" class="s2-o">L3 /30</text>

  <!-- Edge Router -->
  <rect x="584" y="48" width="124" height="92" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="646" y="74" text-anchor="middle" class="s2-t">Router R1</text>
  <text x="646" y="94" text-anchor="middle" class="s2-m">G0/0: .12.2/30</text>
  <text x="646" y="116" text-anchor="middle" class="s2-s">WAN / Internet</text>

  <text x="360" y="190" text-anchor="middle" class="s2-s">802.1Q chèn thẻ 4 byte (TPID 0x8100 + 12-bit VLAN ID) vào mọi frame, TRỪ khung thuộc Native VLAN (untagged).</text>
</svg>

### 2.1.a — Layer 2 Switchport vs Layer 3 Routed Port
- **Switchport (Layer 2 — mặc định trên Switch):** Chuyển mạch frame theo MAC/VLAN, không gán IP trực tiếp lên cổng vật lý.
- **Routed Port (Layer 3 trên Multilayer Switch):** Gõ `no switchport` trong `(config-if)#` để biến cổng Switch thành một cổng Router thuần túy, gán trực tiếp `ip address <ip> <mask>` (rất sạch khi nối Switch L3 lên Router biên mà không cần tạo thêm VLAN trung chuyển).

### 2.1.b — 802.1Q Trunk & Native VLAN
- **IEEE 802.1Q** gắn thêm **thẻ 4 byte** (*tag*) ngay sau Source MAC trong Ethernet frame — gồm **TPID** (*Tag Protocol Identifier*, `0x8100` báo hiệu khung 802.1Q), 3 bit **PCP** (*Priority Code Point* phục vụ phân loại ưu tiên **QoS – Quality of Service**), 1 bit **DEI** (*Drop Eligible Indicator* đánh dấu khung có thể loại bỏ khi nghẽn) và **12 bit VLAN ID** cho phép `1–4094`, trong đó `1–1005` là normal-range và `1006–4094` là extended-range.
- **Native VLAN:** VLAN duy nhất gửi frame **không gắn thẻ (untagged)** trên đường Trunk (mặc định là `VLAN 1`). Khuyến nghị bảo mật là đổi Native VLAN sang một VLAN không dùng cho người dùng (ví dụ `VLAN 99`) và **hai đầu Trunk bắt buộc phải khớp cùng một Native VLAN** (nếu lệch sẽ gây lỗi rò rỉ lưu lượng giữa các VLAN và cảnh báo `%CDP-4-NATIVE_VLAN_MISMATCH`).
- **Lưu ý DTP (Dynamic Trunking Protocol):** Nên tắt đàm phán tự động bằng `switchport nonegotiate` sau khi đặt cứng `switchport mode trunk`. *(Lệnh `switchport trunk encapsulation dot1q` chỉ cần gõ trước `switchport mode trunk` trên các Switch đời cũ có hỗ trợ song song chuẩn độc quyền ISL như Catalyst 3560/3750; còn Catalyst 2960, 3650 và 9300 IOS XE chỉ hỗ trợ duy nhất 802.1Q nên KHÔNG dùng lệnh này — nếu gõ sẽ báo `% Invalid input detected`!)*

### 2.1.c — L2 & L3 LACP EtherChannel (IEEE 802.3ad / 802.1AX)
**LACP (Link Aggregation Control Protocol)** là chuẩn mở gộp tối đa **8 cổng hoạt động song song** (cộng thêm tối đa 8 cổng standby trong 16 cổng cấu hình) thành một cổng logic `Port-Channel`.

| Đầu A (`channel-group <n> mode ...`) | Đầu B | Kết quả ghép LACP |
|---|---|---|
| `active` | `active` | **Thành công** (cả hai chủ động gửi gói điều khiển **LACPDU – LACP Data Unit**) |
| `active` | `passive` | **Thành công** (`active` khởi xướng, `passive` đáp lại) |
| `passive` | `passive` | **THẤT BẠI!** (cả hai cùng ngồi chờ nhau) |
| `on` (tĩnh, không chạy LACP) | `active` hoặc `passive` | **THẤT BẠI!** (chế độ `on` không gửi LACPDU; dễ tạo loop!) |

**Điều kiện bắt buộc để các cổng gộp được vào cùng 1 EtherChannel:** Phải khớp nhau hoàn toàn về **Speed, Duplex, chế độ Access/Trunk, Native VLAN và Allowed VLAN list**.

### 2.1.d — Switch Virtual Interface (SVI)
**SVI (`interface vlan <id>`)** là một giao diện Layer 3 logic đại diện cho cả một VLAN bên trong Switch.
- Trên **Switch Layer 2 (2960):** chỉ tạo 1 SVI duy nhất để quản trị từ xa (SSH) kèm lệnh `ip default-gateway <router-ip>`.
- Trên **Switch Layer 3 (3650/9300):** bật `ip routing` ở Global Config rồi tạo nhiều SVI (`vlan 10`, `vlan 20`, …) làm Default Gateway cho từng VLAN.
- **Điều kiện để SVI lên `up/up` (rất hay hỏi thi!):** (1) VLAN đó phải **tồn tại trong VLAN database** (`vlan 10`), (2) SVI không bị `shutdown`, và (3) phải có **ít nhất 1 cổng Access hoặc Trunk** mang VLAN đó đang ở trạng thái `up/up` và đang ở trạng thái chuyển tiếp **STP Forwarding** *(sẽ học chi tiết cơ chế Spanning Tree ở bài 2.5)*!

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

**Cấu hình đầy đủ trên Multilayer Switch (`CORE-SW` — LACP L2 Trunk + SVI + Routed Port L3):**

```cisco
CORE-SW(config)# ip routing
CORE-SW(config)# vlan 10
CORE-SW(config-vlan)# name KeToan
CORE-SW(config-vlan)# vlan 20
CORE-SW(config-vlan)# name KyThuat
CORE-SW(config-vlan)# vlan 99
CORE-SW(config-vlan)# name Native-Unused
CORE-SW(config-vlan)# exit

! 2.1.c + 2.1.b: Gộp LACP L2 (active) rồi cấu hình Trunk trên Port-channel 1
CORE-SW(config)# interface range gigabitEthernet 1/0/1 - 2
CORE-SW(config-if-range)# channel-group 1 mode active
CORE-SW(config-if-range)# exit
CORE-SW(config)# interface port-channel 1
! (Nếu dùng Catalyst 3560 đời cũ có ISL thì thêm: switchport trunk encapsulation dot1q)
CORE-SW(config-if)# switchport mode trunk
CORE-SW(config-if)# switchport trunk native vlan 99
CORE-SW(config-if)# switchport trunk allowed vlan 10,20,99
CORE-SW(config-if)# switchport nonegotiate
CORE-SW(config-if)# exit

! 2.1.d: Cấu hình SVI làm Gateway cho VLAN 10 và VLAN 20
CORE-SW(config)# interface vlan 10
CORE-SW(config-if)# ip address 10.10.10.1 255.255.255.0
CORE-SW(config-if)# no shutdown
CORE-SW(config-if)# interface vlan 20
CORE-SW(config-if)# ip address 10.10.20.1 255.255.255.0
CORE-SW(config-if)# no shutdown
CORE-SW(config-if)# exit

! 2.1.a: Cổng Layer 3 vật lý (Routed Port) nối lên Router R1
CORE-SW(config)# interface gigabitEthernet 1/0/24
CORE-SW(config-if)# no switchport
CORE-SW(config-if)# ip address 10.0.12.1 255.255.255.252
CORE-SW(config-if)# no shutdown
```

*(Lưu ý khi làm **L3 LACP EtherChannel**: gõ `no switchport` trên các cổng vật lý TRƯỚC rồi tạo `channel-group <n> mode active`, sau đó gán `ip address` trên `interface port-channel <n>` — không gán IP trên từng cổng vật lý thành viên!)*

**Kiểm tra LACP và 802.1Q Trunk (`Privileged EXEC`):**

```cisco
CORE-SW# show etherchannel summary
CORE-SW# show interfaces trunk
```

Output mẫu:

```ios-output
Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
        R - Layer3      S - Layer2
        U - in use      f - failed to allocate aggregator

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi1/0/1(P)   Gi1/0/2(P)

Port        Mode         Encapsulation  Status        Native vlan
Po1         on           802.1q         trunking      99

Port        Vlans allowed on trunk
Po1         10,20,99

Port        Vlans in spanning tree forwarding state and not pruned
Po1         10,20,99
```

Giải thích từng ký hiệu quan trọng:
- `Po1(SU)`: `S` = Layer 2 (`R` nếu là Layer 3), `U` = đang hoạt động (*in use*). Nếu thấy `(SD)` nghĩa là Port-Channel đang `Down`.
- `Gi1/0/1(P)` / `Gi1/0/2(P)`: cờ `(P)` = **bundled in port-channel** (gộp thành công!). Nếu thấy `(I)` (*stand-alone*) nghĩa là đầu bên kia chưa bật LACP hoặc để `passive–passive`; nếu thấy `(s)` (*suspended*) nghĩa là thông số VLAN/duplex/speed giữa hai cổng thành viên bị lệch nhau!
- `show interfaces trunk`: xác nhận `Status = trunking`, `Encapsulation = 802.1q`, `Native vlan = 99` và danh sách VLAN đi qua được (`10,20,99`).

## 5. Lab thực hành (Cisco Packet Tracer)

**Topology:** Đúng như sơ đồ mục 3: `PC1 (VLAN 10: 10.10.10.10/24, GW .10.1)` và `PC2 (VLAN 20: 10.10.20.20/24, GW .20.1)` nối vào `SW1 (2960)` → nối **2 dây cáp thẳng** từ `SW1 Gi0/1-2` sang `CORE-SW (3650, nhớ lắp nguồn AC!) Gi1/0/1-2` → nối `CORE-SW Gi1/0/24` lên `R1 (2911) Gi0/0` (`10.0.12.2/30`).

**Đề bài & Kiểm chứng:**
1. Trên `SW1`: tạo `vlan 10`, `vlan 20`, `vlan 99`; gán `Fa0/1` vào VLAN 10 và `Fa0/2` vào VLAN 20 (`switchport mode access`, `switchport access vlan ...`).
2. Gộp `Gi0/1-2` trên `SW1` bằng `channel-group 1 mode passive` và cấu hình `interface port-channel 1` làm Trunk 802.1Q, Native VLAN 99, allowed VLAN `10,20,99`.
3. Trên `CORE-SW`: cấu hình đúng đoạn lệnh ở mục 4 (`mode active` + SVI 10/20 + `ip routing` + Routed Port `G1/0/24`).
4. Kiểm chứng:
   - `show etherchannel summary` trên cả hai Switch hiện `Po1(SU)` và 2 cổng mang cờ `(P)`.
   - Từ `PC1` (`VLAN 10`) `ping 10.10.20.20` (`VLAN 20`) thành công nhờ SVI trên `CORE-SW`!
   - Rút thử 1 trong 2 sợi cáp nối giữa `SW1` và `CORE-SW` → ping liên tục (`ping -t`) **không hề rớt mạng**!

## 6. Lỗi hay gặp và cách troubleshoot

- **Lệnh `switchport trunk allowed vlan 30` ghi đè mất các VLAN cũ (10, 20)!** Phải luôn nhớ từ khóa **`add`**: `switchport trunk allowed vlan add 30` khi muốn bổ sung VLAN lên một đường Trunk đang chạy sản xuất!
- **Quên lệnh `ip routing` trên Switch Layer 3:** SVI 10 và 20 vẫn `up/up`, PC ping được Gateway của chính mình, nhưng không thể ping sang VLAN khác vì Switch L3 mặc định tắt chức năng định tuyến.
- **Tạo SVI `interface vlan 20` nhưng thấy `Vlan20 is up, line protocol is down`:** Do chưa tạo `vlan 20` trong database, HOẶC chưa có cổng vật lý nào thuộc VLAN 20 (hay đường Trunk cho phép VLAN 20) đang kết nối ở trạng thái Forwarding.
- **LACP kẹt ở `passive – passive`:** Hai cổng hiện `(I)` (*stand-alone*) thay vì `(P)`. Đổi tối thiểu một đầu sang `mode active`.

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm, 1 bài troubleshooting đọc output `show etherchannel summary`, 1 bài điền lệnh cấu hình LACP Trunk + Native VLAN và 2 flashcard ở bên dưới.

## 8. Tóm tắt 5 dòng

1. **Routed Port (`no switchport`)** biến cổng vật lý trên Switch L3 thành cổng Router gán IP trực tiếp.
2. **802.1Q Trunk** gắn thẻ 4 byte (`TPID 0x8100`) cho mọi VLAN ngoại trừ **Native VLAN** (untagged, phải khớp 2 đầu); luôn thêm từ khóa **`add`** khi bổ sung `allowed vlan`.
3. **LACP EtherChannel** gộp tối đa 8 cổng hoạt động song song; chỉ ghép thành công với **`active–active`** hoặc **`active–passive`** (`passive–passive` thất bại).
4. Trong `show etherchannel summary`, cờ thành công là `Po1(SU)` (L2) hoặc `Po1(RU)` (L3) và cổng thành viên mang cờ **`(P)`**.
5. **SVI (`interface vlan <id>`)** cần `ip routing` (trên Switch L3), VLAN tồn tại và tối thiểu 1 cổng thuộc VLAN đó đang `up/up` Forwarding để lên `up/up`.

## 9. Nguồn tham khảo

- IEEE Std 802.1Q — *Bridges and Bridged Networks (VLAN Tagging & Native VLAN)*: [standards.ieee.org](https://standards.ieee.org/ieee/802.1Q/10323/)
- Cisco Catalyst 9300 IOS XE 17.9 Configuration Guide — *Configuring VLANs & 802.1Q Trunks*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/vlan/b_179_vlan_9300_cg.html)
- Cisco Catalyst 9300 IOS XE 17.9 Configuration Guide — *Layer 3 Interfaces (SVI & Routed Ports)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/int_hw/b_179_int_and_hw_9300_cg.html)
- Cisco Catalyst 9300 IOS XE 17.9 Configuration Guide — *Configuring EtherChannels (LACP active/passive)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/lyr2/b_179_lyr2_9300_cg/configuring_etherchannels.html)
