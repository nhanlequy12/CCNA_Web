---
title: "Chẩn đoán lỗi Interface & Cáp đồng/quang (Duplex, Speed, CRC, Fiber)"
objectiveCode: "1.1"
objectiveTitleEn: "1.1 Diagnose interface and cable (copper and fiber) issues such as collisions, errors, mismatched duplex, speed, distance, interface, signal levels, pin out, and cable types"
domainId: "domain-1"
order: 7
summary: "Đọc hiểu bảng bộ đếm show interfaces, chẩn đoán lệch duplex/speed, lỗi cáp đồng/quang, mức tín hiệu quang dBm (DOM), sơ đồ bấm chân T568A/B và trạng thái cổng Cisco IOS."
estimatedMinutes: 55
labTools: ["Packet Tracer"]
keyTerms: ["Duplex Mismatch", "Late Collisions", "CRC Errors", "Runts / Giants", "err-disabled", "DOM (dBm)", "T568A / T568B"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `1.1` — *Diagnose interface and cable (copper and fiber) issues such as collisions, errors, mismatched duplex, speed, distance, interface, signal levels, pin out, and cable types* (Domain 1.0 – 25%).

Học xong bài này, bạn sẽ làm được:
- Đọc nhanh 4 tổ hợp trạng thái `Status / Protocol` của cổng Cisco IOS (`up/up`, `down/down`, `administratively down/down`, `up/down`, `err-disabled`).
- Khoanh vùng chính xác lỗi **Duplex Mismatch** (lệch song công), **Speed Mismatch** (lệch tốc độ), cáp hỏng/nhiễu EMI hay vượt quá cự ly chỉ bằng bộ đếm trong `show interfaces`.
- Đọc mức công suất quang thu/phát (**Tx/Rx Optical Power tính bằng dBm**) từ lệnh `show interfaces transceiver detail` để phát hiện cáp quang bẩn, gập gãy hoặc sai loại SFP.
- Nắm chắc sơ đồ bấm chân (**Pinout**) T568A/T568B và nguyên nhân gây đứt link khi bấm sai dây.

## 2. Vì sao cần? (Ví dụ thực tế)

Một đường nối uplink giữa Switch tầng 2 và Router trung tâm vừa sáng đèn xanh (`up/up`), ping vẫn chạy nhưng tải file chỉ đạt vài trăm KB/s thay vì 100 Mbps, thỉnh thoảng mất gói liên tục! Người mới tưởng Router yếu hoặc bị nghẽn băng thông. Nhưng kỹ sư CCNA chỉ cần gõ `show interfaces gigabitEthernet 0/1` là thấy ngay: một đầu chạy `Full-duplex`, đầu kia chạy `Half-duplex`, kèm hàng nghìn **Late Collisions** và **CRC errors** tăng từng giây.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Ma trận chẩn đoán trạng thái Interface (`Status / Protocol`)

| Status (Layer 1) | Line Protocol (Layer 2) | Nguyên nhân điển hình |
|---|---|---|
| `administratively down` | `down` | Cổng đang bị cấu hình `shutdown` (mặc định trên Router). Sửa bằng `no shutdown`. |
| `down` | `down` | Lỗi **Layer 1**: chưa cắm cáp, cáp đứt/bấm sai pinout, đầu bên kia tắt, lệch tốc độ cứng (`speed 100` vs `speed 1000`), hoặc module SFP quang không khớp/cắm ngược TX-RX. |
| `up` | `down` | Layer 1 có tín hiệu nhưng lỗi **Layer 2**: sai kiểu đóng gói (encapsulation), mất tín hiệu duy trì kết nối (**keepalive** — thường trên link Serial WAN) hoặc lỗi cấu hình L2. |
| `down` (`err-disabled`) | `down` | Switch tự ngắt bảo vệ cổng do vi phạm tính năng bảo mật/chống lặp (**Port Security** giới hạn MAC hoặc **BPDU Guard** chống cắm Switch lạ — sẽ học ở Domain 2 & 4) hoặc lỗi phần cứng. Khôi phục bằng `shutdown` → `no shutdown` sau khi đã xử lý nguyên nhân. |
| `up` | `up` | Cổng hoạt động bình thường cả Layer 1 và Layer 2 (vẫn có thể bị suy giảm hiệu năng nếu lệch duplex hoặc cáp kém!). |

### Cơ chế gây ra Duplex Mismatch (Kinh điển trong đề CCNA!)

Khi một đầu đặt **cứng** (`speed 100` + `duplex full`) còn đầu kia để **tự động** (`speed auto` + `duplex auto`):
1. Đầu đặt cứng **tắt hoàn toàn tiến trình Auto-Negotiation (IEEE 802.3u FLP — Fast Link Pulse, chuỗi xung thương lượng tốc độ/song công)**.
2. Đầu để `auto` nhận thấy tốc độ 100 Mbps nhờ kỹ thuật cảm biến song song (*parallel detection*), nhưng **không thương lượng được duplex** → theo chuẩn IEEE 802.3u, ở tốc độ `10/100 Mbps`, đầu `auto` bắt buộc lùi về **Half-Duplex**!
3. Kết quả: Đầu A gửi bất cứ lúc nào (Full-Duplex), đầu B vừa truyền vừa nghe đụng độ (Half-Duplex) → xảy ra hàng loạt **Collisions / Late Collisions** bên đầu Half-Duplex và **CRC / Input Errors / Runts** bên đầu Full-Duplex!

<svg viewBox="0 0 700 175" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ lỗi Duplex Mismatch giữa đầu đặt cứng Full-Duplex và đầu để Auto tụt về Half-Duplex">
  <style>
    .d-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .d-m { font: 600 11px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .d-e { font: 600 11px "JetBrains Mono", monospace; fill: var(--status-err); }
    .d-w { font: 600 11px "JetBrains Mono", monospace; fill: var(--status-warn); }
  </style>
  <rect x="16" y="18" width="218" height="138" rx="10" fill="var(--surface-panel)" stroke="var(--brand-accent)"/>
  <text x="125" y="42" text-anchor="middle" class="d-t">Switch A (Đặt cứng)</text>
  <text x="125" y="62" text-anchor="middle" class="d-m">speed 100 · duplex full</text>
  <text x="125" y="84" text-anchor="middle" class="d-e">Tắt Auto-Negotiation</text>
  <text x="125" y="112" text-anchor="middle" class="d-e">Triệu chứng trên SW-A:</text>
  <text x="125" y="130" text-anchor="middle" class="d-e">↑ CRC · ↑ Runts · ↑ Input Errors</text>

  <line x1="234" y1="84" x2="466" y2="84" stroke="var(--status-err)" stroke-width="2.5" stroke-dasharray="6 4"/>
  <rect x="266" y="64" width="168" height="40" rx="6" fill="var(--status-err-soft)" stroke="var(--status-err)"/>
  <text x="350" y="81" text-anchor="middle" class="d-e">DUPLEX MISMATCH</text>
  <text x="350" y="96" text-anchor="middle" class="d-w">Cổng vẫn UP/UP nhưng cực chậm!</text>

  <rect x="466" y="18" width="218" height="138" rx="10" fill="var(--surface-panel)" stroke="var(--status-warn)"/>
  <text x="575" y="42" text-anchor="middle" class="d-t">Switch B (Để mặc định)</text>
  <text x="575" y="62" text-anchor="middle" class="d-w">speed auto · duplex auto</text>
  <text x="575" y="84" text-anchor="middle" class="d-w">Parallel detect → a-100 / a-half</text>
  <text x="575" y="112" text-anchor="middle" class="d-e">Triệu chứng trên SW-B:</text>
  <text x="575" y="130" text-anchor="middle" class="d-e">↑ Late Collisions · ↑ Collisions</text>
</svg>

### Giải nghĩa các bộ đếm lỗi (Error Counters) trên Cisco IOS
- **Runts:** Frame nhỏ hơn kích thước tối thiểu `64 byte` và có CRC xấu — dấu hiệu kinh điển của **collisions** hoặc nhiễu đường truyền.
- **Giants:** Frame lớn hơn kích thước tối đa `1518 byte` (hoặc `1522 byte` với 802.1Q) và có CRC xấu (hoặc lỗi lệch cấu hình **Jumbo Frame** — khung mở rộng >1500 byte / MTU).
- **CRC (Cyclic Redundancy Check):** Giá trị FCS ở cuối frame không khớp — do cáp đứt ngầm, đầu RJ-45 bấm kém, vượt 100m, nhiễu EMI, đầu quang bẩn hoặc lệch duplex (ở phía Full-Duplex).
- **Frame errors:** Số frame nhận có CRC sai VÀ kết thúc không chẵn byte (lỗi đồng bộ bit vật lý).
- **Collisions:** Số lần đụng độ thông thường trong 64 byte đầu của frame trên link Half-Duplex.
- **Late Collisions:** Đụng độ xảy ra **sau** 64 byte đầu tiên — nguyên nhân gần như chắc chắn là **Duplex Mismatch** hoặc **chiều dài cáp vượt quá chuẩn 100m**!
- **Input / Output Errors:** **Input Errors** tổng hợp các lỗi ở chiều nhận (gồm runts, giants, CRC, frame, **overrun** — bộ đệm nhận quá tải); **Output Errors** tổng hợp các lỗi làm thất bại ở chiều gửi (gồm **late collisions**, **excessive collisions**, **underruns**, **aborts** — lưu ý các `collisions` bình thường và `deferred` *trì hoãn phát bình thường khi đường truyền bận* trên Half-Duplex KHÔNG làm tăng `output errors`).

### Sơ đồ bấm chân RJ-45 (Pinout T568A & T568B)

| Chân (Pin) | T568A | T568B (Phổ biến nhất) | Chức năng trên 100BASE-TX |
|---|---|---|---|
| 1 | Trắng – Xanh lá | Trắng – Cam | TX+ (MDI) / RX+ (MDI-X) |
| 2 | Xanh lá | Cam | TX- (MDI) / RX- (MDI-X) |
| 3 | Trắng – Cam | Trắng – Xanh lá | RX+ (MDI) / TX+ (MDI-X) |
| 4 | Xanh dương | Xanh dương | Dùng trong 1000BASE-T & **PoE** (*Power over Ethernet — cấp điện qua dây mạng*) |
| 5 | Trắng – Xanh dương | Trắng – Xanh dương | Dùng trong 1000BASE-T & PoE |
| 6 | Cam | Xanh lá | RX- (MDI) / TX- (MDI-X) |
| 7 | Trắng – Nâu | Trắng – Nâu | Dùng trong 1000BASE-T & PoE |
| 8 | Nâu | Nâu | Dùng trong 1000BASE-T & PoE |

*Lưu ý quan trọng về "Split Pair" (bấm sai cặp xoắn):* Nếu giữ đúng màu ở hai đầu nhưng ghép sai cặp xoắn (ví dụ chân 3 và chân 6 không nằm trong cùng một cặp dây xoắn), máy đo thông mạch đơn giản vẫn báo thông 1–8 nhưng tín hiệu bị xuyên âm đầu gần (**NEXT** — *Near-End Crosstalk*) nặng khiến CRC tăng vọt!

### Chẩn đoán cáp quang & Mức tín hiệu (Fiber Signal Levels — DOM)

Module quang hiện đại hỗ trợ **DOM (Digital Optical Monitoring)** đo công suất phát (`Tx`) và công suất thu (`Rx`) theo đơn vị **dBm** (decibel-milliwatt). Lưu ý dBm thường là số âm: `-5 dBm` **mạnh hơn** `-18 dBm`!
- Nếu `Rx Power` quá thấp (ví dụ `-30 dBm` đến `-40 dBm` — dưới ngưỡng *Low Alarm* của SFP): cáp quang bị đứt, gập vượt bán kính uốn cong, đầu nối quang **LC/SC** (hai chuẩn đầu cắm vuông phổ biến của cáp quang) bị bẩn, suy hao vượt cự ly hoặc cắm nhầm cáp MMF vào module SMF.
- Nếu `Rx Power` quá cao (vượt ngưỡng *High Alarm*): cắm module quang đường dài công suất mạnh (như `10GBASE-ER`/`ZR`) bằng dây nhảy quá ngắn mà không có bộ suy hao (*optical attenuator*), có thể làm chói/hỏng cảm biến thu!

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

**Cấu hình Speed / Duplex & Reset bộ đếm:**

```cisco
Switch# configure terminal
Switch(config)# interface fastEthernet 0/1
Switch(config-if)# speed auto
Switch(config-if)# duplex auto
Switch(config-if)# mdix auto
Switch(config-if)# end
Switch# clear counters fastEthernet 0/1
```

**Kiểm tra bộ đếm lỗi chi tiết (`Privileged EXEC`):**

```cisco
Switch# show interfaces fastEthernet 0/1
```

Output mẫu có lỗi Duplex Mismatch:

```ios-output
FastEthernet0/1 is up, line protocol is up (connected)
  Hardware is Fast Ethernet, address is 0019.e84a.1b01 (bia 0019.e84a.1b01)
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 100 usec,
     reliability 255/255, txload 1/255, rxload 1/255
  Encapsulation ARPA, loopback not set
  Full-duplex, 100Mb/s, media type is 10/100BaseTX
  input flow-control is off, output flow-control is unsupported
  5 minute input rate 124000 bits/sec, 145 packets/sec
  5 minute output rate 98000 bits/sec, 112 packets/sec
     482190 packets input, 312940210 bytes, 0 no buffer
     1428 input errors, 1390 CRC, 38 frame, 0 overrun, 0 ignored
     0 watchdog, 1204 multicast, 0 pause input
     391042 packets output, 289104512 bytes, 0 underruns
     0 output errors, 0 collisions, 1 interface resets
     0 babbles, 0 late collision, 0 deferred
```

Giải thích các dòng then chốt:
- `FastEthernet0/1 is up, line protocol is up (connected)`: Cả L1 và L2 đều đang bật — **chứng tỏ không đứt cáp hoàn toàn**.
- `Full-duplex, 100Mb/s`: Cổng này đang chạy **Full-duplex 100 Mbps** (không có chữ `Auto` — dấu hiệu bị đặt cứng hoặc chỉ cấu hình một đầu).
- `1428 input errors, 1390 CRC, 38 frame` nhưng `0 collisions, 0 late collision`: Chính là chữ ký kinh điển ở **phía Full-duplex** của một liên kết bị lệch Duplex (đầu đối diện sẽ thấy `Half-duplex` cùng hàng nghìn `collisions` và `late collision`)!

**Kiểm tra mức tín hiệu cáp quang trên Catalyst IOS / IOS XE (`Privileged EXEC`):**

```cisco
Switch# show interfaces transceiver
```

```ios-output
                                           Optical   Optical
           Temperature  Voltage  Current   Tx Power  Rx Power
Port       (Celsius)    (Volts)  (mA)      (dBm)     (dBm)
---------  -----------  -------  --------  --------  --------
Gi1/0/49     34.2        3.29     14.8      -4.8      -29.5--
```

*(Thêm từ khóa `detail` — `show interfaces transceiver detail` — để xem đầy đủ bảng ngưỡng `High Alarm / High Warn / Low Warn / Low Alarm` của từng thông số.)*

Giải thích:
- `Tx Power = -4.8 dBm`: Cổng này phát tín hiệu quang hoàn toàn bình thường.
- `Rx Power = -29.5-- dBm`: Hai dấu `--` báo hiệu **Low Alarm** (tín hiệu thu quá yếu!) — cần kiểm tra sợi quang chiều nhận (RX), vệ sinh đầu nối LC/SC, kiểm tra suy hao chiều dài cáp hoặc đầu phát (TX) của thiết bị bên kia. *(Ghi chú: `--` = Low Alarm, `-` = Low Warning, `+` = High Warning, `++` = High Alarm).*

## 5. Lab thực hành (Cisco Packet Tracer)

**Topology:** `SW1 (2960, Fa0/1)` ↔ `SW2 (2960, Fa0/1)` nối bằng cáp **Copper Cross-Over**, thêm `PC1` vào `SW1 Fa0/2` (`10.1.1.10/24`) và `PC2` vào `SW2 Fa0/2` (`10.1.1.20/24`).

**Đề bài:**
1. **Bài thử 1 — Tạo lỗi Speed Mismatch:**
   - Trên `SW1 Fa0/1`: cấu hình `speed 100` và `duplex full`.
   - Trên `SW2 Fa0/1`: cấu hình `speed 10` và `duplex full`.
   - Kiểm tra `show interfaces status` trên cả hai switch → Quan sát cổng lập tức rớt về `notconnect` (`down/down`) và ping từ `PC1` sang `PC2` thất bại hoàn toàn!
2. **Bài thử 2 — Tạo lỗi Duplex Mismatch:**
   - Đổi `SW2 Fa0/1` về `speed auto` và `duplex auto`, giữ nguyên `SW1 Fa0/1` là `speed 100` và `duplex full`.
   - Chạy `show interfaces fa0/1` trên cả hai switch để xem thông số duplex hai đầu (một đầu `Full-duplex`, một đầu `Half-duplex` trên thiết bị thật; *lưu ý: Packet Tracer mô phỏng cảnh báo `%CDP-4-DUPLEX_MISMATCH` do giao thức khám phá láng giềng **CDP — Cisco Discovery Protocol** phát hiện trên console!*).
3. **Khắc phục chuẩn:** Đặt cả hai đầu `speed auto` và `duplex auto`, chạy `clear counters`, kiểm tra lại `show interfaces status` thấy `a-full a-100` và ping thông suốt.

## 6. Lỗi hay gặp và cách troubleshoot

- **Sửa lỗi xong nhưng nhìn `show interfaces` vẫn thấy số CRC cao nên tưởng chưa hết lỗi:** Bộ đếm lỗi trên Cisco IOS **tích lũy liên tục từ khi khởi động thiết bị**! Sau khi thay cáp hoặc sửa duplex, phải chạy `clear counters <interface>` rồi theo dõi trong 2–5 phút xem bộ đếm có **tiếp tục tăng nữa không**.
- **Nhầm Speed Mismatch với Duplex Mismatch:** **Speed Mismatch** (khác tốc độ cứng, ví dụ `100` vs `10`) khiến link **rớt hẳn (`down/down`)**; còn **Duplex Mismatch** khiến link **vẫn `up/up`** nhưng hiệu năng rất tệ và tăng `CRC` / `Late collisions`.
- **Chỉ tắt Auto-negotiation ở một đầu:** Theo khuyến nghị của IEEE 802.3 và Cisco, **luôn để `speed auto` và `duplex auto` ở CẢ HAI ĐẦU** (đặc biệt `1000BASE-T` yêu cầu auto-negotiation để đồng bộ clock Master/Slave); nếu buộc phải cấu hình cứng, phải cấu hình cứng giống hệt nhau ở **cả hai đầu**.

## 7. Bài tập

Hoàn thành trắc nghiệm, bài đọc output `show interfaces` / `show interfaces transceiver detail` và bài điền lệnh CLI bên dưới.

## 8. Tóm tắt 5 dòng

1. `administratively down/down` = quên `no shutdown`; `down/down` = lỗi Layer 1 (cáp, pinout, speed mismatch, SFP); `up/down` = lỗi Layer 2.
2. **Speed Mismatch** làm link rớt hẳn (`down/down`); **Duplex Mismatch** giữ link `up/up` nhưng sinh **CRC/Runts** (đầu Full) và **Late Collisions** (đầu Half).
3. **CRC** & **Input Errors** báo hiệu cáp hỏng, nhiễu EMI, vượt 100m, đầu bấm lỗi (split pair) hoặc lệch duplex.
4. Dùng `show interfaces transceiver detail` để đọc công suất quang `Tx/Rx Power (dBm)`; ký hiệu `--` báo Low Alarm (cáp quang đứt/bẩn/suy hao quá mức).
5. Luôn dùng `clear counters` sau khi sửa lỗi để kiểm tra xem bộ đếm lỗi có ngừng tăng hay chưa.

## 9. Nguồn tham khảo

- Cisco — *Troubleshooting Switch Port and Interface Problems*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)
- Cisco — *Configuring and Troubleshooting Ethernet 10/100/1000Mb Half/Full Duplex Auto-Negotiation*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/10561-3.html)
- Cisco IOS XE Catalyst 9300 Configuration Guide — *Interface and Hardware Components (Monitoring Transceivers / DOM)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/int_hw/b_179_int_and_hw_9300_cg.html)
- IEEE Std 802.3 — *Auto-Negotiation (Clause 28) & Twisted-Pair Pinouts*: [standards.ieee.org/ieee/802.3](https://standards.ieee.org/ieee/802.3/10422/)
