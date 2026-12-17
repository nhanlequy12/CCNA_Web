---
title: "Nguyên lý mạng không dây (Băng tần, Kênh, RF, Bảo mật & Nhiễu)"
objectiveCode: "1.5"
objectiveTitleEn: "1.5 Describe wireless principles (1.5.a Band and channel selection, 1.5.b RF characteristics, 1.5.c Security protocols, 1.5.d Cause of interference)"
domainId: "domain-1"
order: 11
summary: "Hiểu trọn vẹn 4 trụ cột Wi-Fi (IEEE 802.11): băng tần 2.4/5/6 GHz & kênh 1-6-11, đặc tính sóng RF (RSSI/SNR/dBm), bảo mật WPA2/WPA3 Personal & Enterprise (802.1X) và các nguồn gây nhiễu."
estimatedMinutes: 50
labTools: ["Packet Tracer"]
keyTerms: ["2.4 / 5 / 6 GHz", "Non-Overlapping Channels (1-6-11)", "RSSI / SNR", "Absorption / Reflection / Refraction", "WPA2 / WPA3", "802.1X / EAP", "CCI vs ACI"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `1.5` — *Describe wireless principles* (Domain 1.0 – 25%):
- `1.5.a` Band and channel selection (Chọn băng tần và kênh)
- `1.5.b` RF characteristics (Đặc tính sóng vô tuyến RF)
- `1.5.c` Security protocols (Giao thức bảo mật Wi-Fi)
- `1.5.d` Cause of interference (Nguyên nhân gây nhiễu)

Học xong bài này, bạn sẽ làm được:
- Chọn đúng băng tần (`2.4 GHz`, `5 GHz`, `6 GHz`) và lập kế hoạch kênh không chồng lấn (**1, 6, 11** ở 2.4 GHz; kênh 20/40/80 MHz & **DFS** ở 5 GHz).
- Phân biệt các hiện tượng sóng RF (**Absorption, Reflection, Refraction, Diffraction, Scattering, Free-Space Path Loss**) và đánh giá chất lượng tín hiệu qua **RSSI (dBm)** và **SNR (dB)**.
- So sánh chính xác **WPA2 vs WPA3**, **Personal (PSK/SAE) vs Enterprise (802.1X/RADIUS)**, **AES-CCMP vs GCMP** và **PMF (802.11w)**.
- Phân biệt rõ **Co-Channel Interference (CCI)**, **Adjacent-Channel Interference (ACI)** và **Non-802.11 Interference**.

## 2. Vì sao cần? (Ví dụ thực tế)

Văn phòng lắp 4 bộ phát Wi-Fi (Access Point) cạnh nhau nhưng nhân viên than phiền *"Sóng đầy 4 vạch mà vẫn xoay vòng vòng không load được web!"*. Khi khảo sát RF mới phát hiện: 3 AP cùng phát trên băng tần 2.4 GHz ở kênh 1, 2 và 3 (chồng lấn chéo gây nhiễu nặng), và ngay sát vách là lò vi sóng + thiết bị Bluetooth! Hiểu nguyên lý RF và phân bổ kênh giúp bạn thiết kế Wi-Fi ổn định thay vì "mua AP đắt hơn mà vẫn lag".

## 3. Giải thích khái niệm & Sơ đồ minh họa

### 1.5.a — Băng tần (Band) và Chọn kênh (Channel Selection)

| Băng tần | Ưu điểm | Nhược điểm | Số kênh không chồng lấn (20 MHz) |
|---|---|---|---|
| **2.4 GHz** (`802.11b/g/n/ax`) | Bước sóng dài → **xuyên tường tốt, tầm phủ xa** | Băng thông hẹp, rất đông đúc & dễ nhiễu (Bluetooth, lò vi sóng, điện thoại không dây 2.4 GHz) | Chỉ **3 kênh**: **`1`, `6`, `11`** (kênh 802.11b DSSS rộng 22 MHz; 802.11g/n/ax OFDM rộng 20 MHz, tâm kênh chỉ cách nhau 5 MHz!) |
| **5 GHz** (`802.11a/n/ac/ax`) | Băng thông rộng, ít nhiễu hơn, hỗ trợ gộp kênh 40/80 MHz | Xuyên tường kém hơn 2.4 GHz; một số kênh yêu cầu **DFS** (tránh radar thời tiết/sân bay) | Lên tới **20–25 kênh** không chồng lấn (tùy quy định quốc gia) |
| **6 GHz** (`Wi-Fi 6E / 802.11ax` & `Wi-Fi 7 / 802.11be`) | Cực kỳ thông thoáng (chỉ thiết bị mới, bắt buộc WPA3), hỗ trợ kênh tới 160/320 MHz | Tầm phủ ngắn nhất, suy hao nhanh qua tường bê tông | Rất nhiều (tới 59 kênh 20 MHz tại Mỹ / 24 kênh tại EU) |

<svg viewBox="0 0 700 165" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ 3 kênh không chồng lấn 1, 6, 11 trên băng tần 2.4 GHz">
  <style>
    .w-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .w-m { font: 700 12px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .w-s { font: 500 11px "JetBrains Mono", monospace; fill: var(--text-muted); }
    .w-e { font: 600 11px "JetBrains Mono", monospace; fill: var(--status-err); }
  </style>
  <text x="350" y="20" text-anchor="middle" class="w-t">Băng tần 2.4 GHz: Kênh 1, 6, 11 KHÔNG chồng lấn (Non-Overlapping)</text>
  <!-- Baseline -->
  <line x1="28" y1="126" x2="672" y2="126" stroke="var(--border-line)" stroke-width="2"/>
  <!-- Channel 1 -->
  <path d="M 48 126 Q 140 26 232 126" fill="var(--brand-accent-soft)" fill-opacity="0.7" stroke="var(--brand-accent)" stroke-width="2.5"/>
  <text x="140" y="92" text-anchor="middle" class="w-m">Ch 1</text>
  <text x="140" y="109" text-anchor="middle" class="w-s">2.412 GHz</text>

  <!-- Channel 3 overlapping warning (dashed) -->
  <path d="M 140 126 Q 232 45 324 126" fill="none" stroke="var(--status-err)" stroke-width="1.6" stroke-dasharray="5 4"/>
  <text x="235" y="54" text-anchor="middle" class="w-e">Ch 3 (ACI!)</text>

  <!-- Channel 6 -->
  <path d="M 258 126 Q 350 26 442 126" fill="var(--status-ok-soft)" fill-opacity="0.7" stroke="var(--status-ok)" stroke-width="2.5"/>
  <text x="350" y="92" text-anchor="middle" class="w-m" style="fill: var(--status-ok)">Ch 6</text>
  <text x="350" y="109" text-anchor="middle" class="w-s">2.437 GHz</text>

  <!-- Channel 11 -->
  <path d="M 468 126 Q 560 26 652 126" fill="var(--brand-accent-soft)" fill-opacity="0.7" stroke="var(--brand-accent)" stroke-width="2.5"/>
  <text x="560" y="92" text-anchor="middle" class="w-m">Ch 11</text>
  <text x="560" y="109" text-anchor="middle" class="w-s">2.462 GHz</text>

  <text x="350" y="150" text-anchor="middle" class="w-s">Nếu đặt AP cạnh nhau ở Ch 1 và Ch 3 → gây Adjacent-Channel Interference (nhiễu kênh liền kề, rất có hại!)</text>
</svg>

*Lưu ý về **DFS (Dynamic Frequency Selection)** ở băng tần 5 GHz:* Các dải con **UNII** (*Unlicensed National Information Infrastructure — các phân vùng tần số 5 GHz không cần cấp phép*, cụ thể UNII-2 / UNII-2 Extended, kênh 52–144) dùng chung với radar thời tiết/hàng không. Nếu AP phát hiện xung radar, nó bắt buộc ngắt kênh đó và chuyển sang kênh khác trong vòng 10 giây.

### 1.5.b — Đặc tính sóng vô tuyến RF (RF Characteristics)

- **RSSI (Received Signal Strength Indicator – đo bằng dBm):** Độ mạnh tín hiệu thu được. Là số âm, càng gần `0` càng mạnh (`-50 dBm` cực tốt; `-67 dBm` là ngưỡng khuyến nghị của Cisco cho thoại VoIP/video; `-85 dBm` rất yếu).
- **Quy tắc 3 dB và 10 dB (Logarit):** Tăng `+3 dB` = **gấp đôi** công suất (`×2`); giảm `-3 dB` = **giảm một nửa** (`÷2`). Tăng `+10 dB` = **gấp 10 lần** (`×10`); giảm `-10 dB` = **còn 1/10**.
- **SNR (Signal-to-Noise Ratio – đo bằng dB):** Khoảng cách giữa tín hiệu mong muốn và nền nhiễu (*Noise Floor*). Ví dụ tín hiệu `-65 dBm` và nền nhiễu `-95 dBm` → `SNR = (-65) - (-95) = 30 dB` (rất tốt; tối thiểu cho dữ liệu ổn định là `≥ 20 dB`, thoại `≥ 25 dB`).
- **6 hành vi vật lý của sóng RF khi gặp vật cản:**
  1. **Free-Space Path Loss (FSPL):** Suy hao tự nhiên theo khoảng cách ngay cả trong không gian trống (tần số càng cao, FSPL càng lớn).
  2. **Absorption (Hấp thụ):** Vật liệu như bê tông, tường gạch, bể nước, cơ thể người hấp thụ năng lượng sóng làm giảm biên độ.
  3. **Reflection (Phản xạ):** Sóng dội lại khi gặp bề mặt kim loại, gương, kính tráng phủ → tạo ra **Multipath** (nhiều bản sao tín hiệu đến lệch pha).
  4. **Refraction (Khúc xạ):** Sóng bị bẻ cong hướng truyền khi đi qua môi trường có mật độ khác nhau (như không khí → kính/nước).
  5. **Diffraction (Nhiễu xạ):** Sóng bẻ cong vòng qua mép góc cạnh sắc của tòa nhà hoặc cột.
  6. **Scattering (Tán xạ):** Sóng vỡ ra nhiều hướng nhỏ khi va vào bề mặt gồ ghề hoặc vật thể có kích thước nhỏ hơn bước sóng (như hàng rào lưới, lá cây).

### 1.5.c — Giao thức bảo mật Wi-Fi (Security Protocols)

| Chuẩn | Mã hóa dữ liệu | Xác thực | Trạng thái & Điểm nhấn thi CCNA |
|---|---|---|---|
| **WEP** | RC4 (yếu) | Open / Shared Key | Đã bị bẻ khóa trong vài phút — **cấm dùng**. |
| **WPA** | TKIP (RC4 tạm) | PSK / 802.1X | Lỗi thời — chỉ để nhận diện lịch sử. |
| **WPA2** (`802.11i`) | **AES-CCMP** | **Personal (PSK)** hoặc **Enterprise (802.1X + EAP + RADIUS)** | Rất phổ biến. Personal dễ bị tấn công dò từ điển offline nếu bắt được **4-Way Handshake** (*quy trình trao đổi 4 gói tin xác lập khóa phiên giữa Client và AP*). |
| **WPA3** | **AES-CCMP (128-bit)** hoặc **GCMP-256** (Enterprise 192-bit) | **Personal: SAE** (*Simultaneous Authentication of Equals / Dragonfly*) · **Enterprise: 802.1X** | Chống tấn công dò mật khẩu offline, có **Forward Secrecy** (*dù lộ mật khẩu về sau vẫn không giải mã được phiên đã ghi lại trước đó*), và **bắt buộc PMF (Protected Management Frames – 802.11w)** chống tấn công **deauthentication** (*giả mạo gói ngắt kết nối đẩy người dùng văng khỏi Wi-Fi*)! |

*Lưu ý về **WPA2/WPA3-Enterprise (802.1X)**:* Gồm 3 vai trò bắt buộc nhớ:
- **Supplicant:** Thiết bị người dùng (laptop/điện thoại).
- **Authenticator:** Access Point / **WLC** (*Wireless LAN Controller — bộ điều khiển tập trung hàng chục/hàng trăm AP*) hoặc Switch có dây.
- **Authentication Server:** Máy chủ **RADIUS** (*Remote Authentication Dial-In User Service — máy chủ xác thực tập trung*, ví dụ Cisco ISE) xác thực tên đăng nhập + mật khẩu hoặc chứng chỉ số của từng nhân viên thông qua giao thức khung xác thực **EAP** (*Extensible Authentication Protocol*, như PEAP, EAP-TLS).

### 1.5.d — Các nguyên nhân gây nhiễu (Cause of Interference)

1. **Co-Channel Interference (CCI – Nhiễu đồng kênh / Contention):** Hai AP ở gần nhau chạy **cùng một kênh** (ví dụ cùng kênh 1). Hai AP hiểu giao thức 802.11 nên chúng lịch sự "xếp hàng chờ nhau" bằng cơ chế **CSMA/CA** (*Carrier Sense Multiple Access with Collision Avoidance — lắng nghe kênh rảnh trước khi phát để tránh đụng độ*) → không hỏng gói nhưng **chia đôi băng thông** và tăng độ trễ.
2. **Adjacent-Channel Interference (ACI – Nhiễu kênh chồng lấn/liền kề):** Hai AP gần nhau chạy trên hai kênh có dải tần cắt nhau (ví dụ **kênh 1 và kênh 3** ở 2.4 GHz). Vì không cùng tâm kênh nên chúng **không hiểu khung 802.11 của nhau** → truyền đè lên nhau gây hỏng frame (CRC), phải truyền lại liên tục — **ACI gây hại nặng hơn CCI nhiều lần!**
3. **Non-802.11 Interference (Nhiễu phi Wi-Fi):** Lò vi sóng (phát mạnh ở ~2.45 GHz), thiết bị Bluetooth, camera không dây analog, **điện thoại bàn không dây 2.4 GHz / 5.8 GHz** *(lưu ý: điện thoại chuẩn DECT 6.0 chạy ở băng tần 1.9 GHz nên không gây nhiễu Wi-Fi 2.4 GHz)*, cảm biến chuyển động, đèn huỳnh quang hỏng.

## 4. Câu lệnh kiểm tra thông số RF & Bảo mật Wi-Fi (Windows / Linux)

Trên máy Windows đang kết nối Wi-Fi, chạy ngay lệnh sau để xem trực tiếp băng tần, kênh, chuẩn bảo mật và tín hiệu:

```powershell
netsh wlan show interfaces
```

Output mẫu:

```text
    Name                   : Wi-Fi
    SSID                   : Corp-WiFi-5G
    BSSID                  : 68:ca:e4:12:34:50
    Radio type             : 802.11ax
    Authentication         : WPA3-Personal
    Cipher                 : CCMP
    Band                   : 5 GHz
    Channel                : 36
    Receive rate (Mbps)    : 866.7
    Transmit rate (Mbps)   : 866.7
    Signal                 : 84%
```

Giải thích các trường quan trọng:
- `BSSID`: địa chỉ MAC của bộ phát radio trên AP mà máy đang bám vào (1 SSID có thể có nhiều BSSID ứng với nhiều AP).
- `Radio type: 802.11ax`: Wi-Fi 6.
- `Authentication: WPA3-Personal` + `Cipher: CCMP`: dùng SAE + mã hóa AES-CCMP.
- `Band: 5 GHz` + `Channel: 36`: đang ở kênh 36 (kênh không DFS thuộc UNII-1).

## 5. Lab thực hành (Cisco Packet Tracer)

**Topology:** `1 Switch 2960` nối tới `3 Access Point (AP-PT)` đặt cạnh nhau (`AP1`, `AP2`, `AP3`) và `3 Laptop` đã thay card mạng sang `WPC300N` (tắt nguồn Laptop trước khi tháo card dây và kéo card Wi-Fi vào!).

**Đề bài:**
1. Cấu hình cùng tên mạng `SSID = Office-WLAN` trên cả 3 AP (để hỗ trợ chuyển vùng *roaming*), nhưng phân bổ kênh không chồng lấn ở băng tần 2.4 GHz:
   - `AP1` (Config → Port 1): **Channel 1**, Authentication **WPA2-PSK**, Passphrase `CiscoCCNA2027!`, Encryption **AES**.
   - `AP2`: **Channel 6**, cùng SSID và bảo mật WPA2-PSK.
   - `AP3`: **Channel 11**, cùng SSID và bảo mật WPA2-PSK.
2. Trên mỗi Laptop: vào **Desktop → PC Wireless → Connect**, chọn `Office-WLAN`, nhập mật khẩu `CiscoCCNA2027!` (chọn đúng WPA2-PSK / AES).
3. Thử nghiệm lỗi bảo mật: đổi mật khẩu hoặc đổi chuẩn mã hóa trên `Laptop3` sang `TKIP` → quan sát kết nối lập tức bị từ chối! Sửa lại `AES` để xác nhận kết nối thành công.

## 6. Lỗi hay gặp và cách troubleshoot

- **Đặt kênh 2, 3, 4 hoặc 7, 8, 9 ở băng tần 2.4 GHz vì nghĩ "khác số là không trùng":** Sai lầm kinh điển! Mỗi kênh 2.4 GHz rộng 22 MHz nên kênh 3 đè lên cả kênh 1 lẫn kênh 6 gây **ACI**. Ở 2.4 GHz chỉ được dùng bộ ba **1 – 6 – 11**.
- **Nhầm WPA2-PSK với WPA2-Enterprise khi câu hỏi nhắc tới RADIUS / 802.1X:** Hễ có **RADIUS**, **802.1X**, **EAP** hoặc mỗi nhân viên có username/password riêng → chắc chắn là **Enterprise**. Dùng chung 1 mật khẩu (Pre-Shared Key / SAE) → là **Personal**.
- **Hiểu nhầm sóng `-75 dBm` mạnh hơn `-55 dBm`:** Vì đây là số âm nên `-55 dBm` lớn hơn `-75 dBm` tới `20 dB`, tức công suất tín hiệu **mạnh hơn gấp 100 lần** (`10 × 10`)!

## 7. Bài tập

Hoàn thành trắc nghiệm 4 phần (1.5.a–1.5.d), bài phân tích output `netsh wlan` và flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **2.4 GHz** đi xa/xuyên tường tốt nhưng chỉ có **3 kênh không chồng lấn: 1, 6, 11**; **5 GHz** và **6 GHz** nhiều kênh hơn, băng thông cao hơn nhưng tầm phủ ngắn hơn.
2. **RSSI (dBm)** càng gần `0` càng mạnh (`+3 dB = ×2`, `+10 dB = ×10`); **SNR = Signal - Noise Floor** nên đạt `≥ 20–25 dB`.
3. **WPA2** dùng **AES-CCMP**; **WPA3** nâng cấp **SAE** (chống dò mật khẩu offline) và bắt buộc **PMF (802.11w)**; bản **Enterprise** dùng **802.1X/EAP/RADIUS**.
4. **ACI** (kênh chồng lấn như 1 & 3) làm hỏng frame và gây hại nặng hơn **CCI** (cùng kênh 1 & 1 phải xếp hàng chờ CSMA/CA).
5. Nguồn nhiễu **Non-802.11** (lò vi sóng, Bluetooth, camera không dây) chủ yếu đánh phá băng tần 2.4 GHz.

## 9. Nguồn tham khảo

- IEEE Std 802.11 — *Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications*: [standards.ieee.org](https://standards.ieee.org/ieee/802.11/7028/)
- Wi-Fi Alliance — *WPA3 Specification & Security Overview (SAE, PMF, 192-bit)*: [wi-fi.org/security](https://www.wi-fi.org/security)
- Cisco — *Enterprise Mobility 8.5 Design Guide (RF Principles, Channel Planning 1-6-11, SNR & RSSI, 802.1X Wireless Security)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/wireless/controller/8-5/Enterprise-Mobility-8-5-Design-Guide/Enterprise_Mobility_8-5_Deployment_Guide.html)
- IETF RFC 3748 — *Extensible Authentication Protocol (EAP)*: [datatracker.ietf.org/doc/html/rfc3748](https://datatracker.ietf.org/doc/html/rfc3748)
