---
title: "Hệ nhị phân, thập phân & thập lục phân"
objectiveCode: "0.1"
objectiveTitleEn: "Foundations – Binary, Decimal, and Hexadecimal Number Systems"
domainId: "stage-0"
order: 1
summary: "Làm chủ nền tảng số học mạng máy tính: quy đổi giữa thập phân (IPv4), nhị phân (bit/octet/subnet mask) và thập lục phân (MAC, IPv6)."
estimatedMinutes: 35
labTools: ["Host CLI"]
keyTerms: ["Bit", "Byte / Octet", "Binary", "Hexadecimal", "Nibble"]
---

## 1. Mục tiêu bài học & Học xong làm được gì

Bài này thuộc **Giai đoạn 0 – Nền tảng** (kiến thức nền bắt buộc trước khi vào mục tiêu **1.3 IPv4** và **1.4 IPv6** trong blueprint CCNA 200-301 v2.0).

Học xong bài này, bạn sẽ làm được:
- Đổi thành thạo bất kỳ số thập phân nào từ `0` đến `255` sang **nhị phân 8-bit** và ngược lại mà không cần máy tính bỏ túi.
- Ghi nhớ nhanh 9 giá trị đặc biệt của **Subnet Mask** (*mặt nạ mạng con dùng để tách phần mạng và phần máy, sẽ học kỹ ở bài 0.4*): `0, 128, 192, 224, 240, 248, 252, 254, 255`.
- Quy đổi trôi chảy giữa **thập lục phân (Hexadecimal)** và nhị phân 4-bit để đọc địa chỉ **MAC** (48-bit) và địa chỉ **IPv6** (128-bit).

## 2. Vì sao cần? (Ví dụ thực tế)

Con người nhìn thấy địa chỉ máy tính là `192.168.10.25` hoặc địa chỉ card mạng là `00:1A:2B:3C:4D:5E`. Nhưng bên trong dây đồng hay sợi cáp quang, Router và Switch **không hề hiểu số 192 hay chữ A** — phần cứng chỉ hiểu chuỗi tín hiệu điện/ánh sáng gồm hai trạng thái `0` và `1`.

Nếu bạn không đọc được nhị phân, khi gặp bài thi CCNA hỏi *"Hai máy `192.168.1.62/26` và `192.168.1.65/26` có ping được nhau trực tiếp không?"* hay *"Tính Modified EUI-64 từ MAC `02:0C:29:11:22:33`"*, bạn sẽ buộc phải học vẹt và rất dễ sập bẫy. Nắm chắc bài 0.1 giúp toàn bộ phần chia mạng con IPv4/IPv6 sau này trở nên cực kỳ logic.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Các thuật ngữ gốc cần nhớ ngay
- **Bit (Binary Digit)**: đơn vị thông tin nhỏ nhất, chỉ nhận giá trị `0` hoặc `1`.
- **Byte / Octet**: một nhóm đúng **8 bit**. Trong kỹ thuật mạng (và các tài liệu RFC), người ta thích dùng từ **octet** để nhấn mạnh chắc chắn là 8 bit. Một địa chỉ IPv4 gồm 4 octet = 32 bit.
- **Nibble**: nửa byte, tức đúng **4 bit** — ứng với đúng 1 ký tự hệ thập lục phân (Hexadecimal).

### Bảng trọng số 8-bit (Chìa khóa của toàn bộ IPv4)

Mỗi vị trí trong 1 octet mang một giá trị lũy thừa của 2, tính từ phải sang trái (`2^0` đến `2^7`):

<svg viewBox="0 0 680 155" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Bảng trọng số 8 bit đổi số 192 và 168 sang nhị phân">
  <style>
    .t-head { font: 600 12px "JetBrains Mono", monospace; fill: var(--text-muted); }
    .t-val { font: 700 14px "JetBrains Mono", monospace; fill: var(--text-ink); }
    .t-bit1 { font: 700 15px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .t-bit0 { font: 500 15px "JetBrains Mono", monospace; fill: var(--text-muted); }
    .t-lbl { font: 600 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
  </style>
  <text x="16" y="24" class="t-lbl">Trọng số (2^n)</text>
  <text x="16" y="72" class="t-lbl">Ví dụ: 192</text>
  <text x="16" y="122" class="t-lbl">Ví dụ: 168</text>
  <g transform="translate(135, 0)">
    <rect x="0" y="6" width="64" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
    <text x="32" y="27" text-anchor="middle" class="t-val">128</text>
    <rect x="68" y="6" width="64" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
    <text x="100" y="27" text-anchor="middle" class="t-val">64</text>
    <rect x="136" y="6" width="64" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
    <text x="168" y="27" text-anchor="middle" class="t-val">32</text>
    <rect x="204" y="6" width="64" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
    <text x="236" y="27" text-anchor="middle" class="t-val">16</text>
    <rect x="272" y="6" width="64" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
    <text x="304" y="27" text-anchor="middle" class="t-val">8</text>
    <rect x="340" y="6" width="64" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
    <text x="372" y="27" text-anchor="middle" class="t-val">4</text>
    <rect x="408" y="6" width="64" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
    <text x="440" y="27" text-anchor="middle" class="t-val">2</text>
    <rect x="476" y="6" width="64" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
    <text x="508" y="27" text-anchor="middle" class="t-val">1</text>

    <!-- 192 = 128 + 64 -->
    <rect x="0" y="50" width="64" height="34" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
    <text x="32" y="72" text-anchor="middle" class="t-bit1">1</text>
    <rect x="68" y="50" width="64" height="34" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
    <text x="100" y="72" text-anchor="middle" class="t-bit1">1</text>
    <rect x="136" y="50" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="168" y="72" text-anchor="middle" class="t-bit0">0</text>
    <rect x="204" y="50" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="236" y="72" text-anchor="middle" class="t-bit0">0</text>
    <rect x="272" y="50" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="304" y="72" text-anchor="middle" class="t-bit0">0</text>
    <rect x="340" y="50" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="372" y="72" text-anchor="middle" class="t-bit0">0</text>
    <rect x="408" y="50" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="440" y="72" text-anchor="middle" class="t-bit0">0</text>
    <rect x="476" y="50" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="508" y="72" text-anchor="middle" class="t-bit0">0</text>

    <!-- 168 = 128 + 32 + 8 -->
    <rect x="0" y="100" width="64" height="34" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
    <text x="32" y="122" text-anchor="middle" class="t-bit1">1</text>
    <rect x="68" y="100" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="100" y="122" text-anchor="middle" class="t-bit0">0</text>
    <rect x="136" y="100" width="64" height="34" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
    <text x="168" y="122" text-anchor="middle" class="t-bit1">1</text>
    <rect x="204" y="100" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="236" y="122" text-anchor="middle" class="t-bit0">0</text>
    <rect x="272" y="100" width="64" height="34" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
    <text x="304" y="122" text-anchor="middle" class="t-bit1">1</text>
    <rect x="340" y="100" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="372" y="122" text-anchor="middle" class="t-bit0">0</text>
    <rect x="408" y="100" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="440" y="122" text-anchor="middle" class="t-bit0">0</text>
    <rect x="476" y="100" width="64" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
    <text x="508" y="122" text-anchor="middle" class="t-bit0">0</text>
  </g>
</svg>

**Cách đổi Thập phân → Nhị phân (phương pháp trừ dần từ trái sang phải):**
Ví dụ đổi `168`:
1. `168 >= 128` → ghi `1`, còn lại `168 - 128 = 40`.
2. `40 < 64` → ghi `0`.
3. `40 >= 32` → ghi `1`, còn lại `40 - 32 = 8`.
4. `8 < 16` → ghi `0`.
5. `8 >= 8` → ghi `1`, còn lại `0` → các bit `4, 2, 1` đều là `0`.
6. Kết quả: `10101000`.

### 9 giá trị đặc biệt của Subnet Mask (bắt buộc thuộc lòng)

Một octet trong Subnet Mask hợp lệ luôn gồm các bit `1` đứng liền nhau bên trái, theo sau là các bit `0` bên phải:

| Số bit 1 liên tiếp | Nhị phân 8-bit | Giá trị thập phân |
|---|---|---|
| 0 bit | `00000000` | `0` |
| 1 bit | `10000000` | `128` |
| 2 bit | `11000000` | `192` |
| 3 bit | `11100000` | `224` |
| 4 bit | `11110000` | `240` |
| 5 bit | `11111000` | `248` |
| 6 bit | `11111100` | `252` |
| 7 bit | `11111110` | `254` |
| 8 bit | `11111111` | `255` |

### Hệ thập lục phân (Hexadecimal — cơ số 16)

Địa chỉ IPv6 dài tới 128 bit; viết bằng `0` và `1` quá dài, nên chuẩn mạng gom **4 bit (1 nibble) = 1 ký tự Hex** (`0–9` và `A–F`, không phân biệt hoa thường):

| Hex | Thập phân | Nhị phân 4-bit | Hex | Thập phân | Nhị phân 4-bit |
|---|---|---|---|---|---|
| `0` | 0 | `0000` | `8` | 8 | `1000` |
| `1` | 1 | `0001` | `9` | 9 | `1001` |
| `2` | 2 | `0010` | `A` | 10 | `1010` |
| `3` | 3 | `0011` | `B` | 11 | `1011` |
| `4` | 4 | `0100` | `C` | 12 | `1100` |
| `5` | 5 | `0101` | `D` | 13 | `1101` |
| `6` | 6 | `0110` | `E` | 14 | `1110` |
| `7` | 7 | `0111` | `F` | 15 | `1111` |

Ví dụ đổi 1 byte Hex `0xAC` sang nhị phân và thập phân:
- Tách hai ký tự: `A = 1010`, `C = 1100` → ghép lại thành `10101100`.
- Đổi sang thập phân: `128 + 32 + 8 + 4 = 172` (đây chính là octet đầu của dải IP Private `172.16.0.0/12` — ký hiệu `/12` cho biết 12 bit đầu làm phần mạng, bạn sẽ học ở bài 0.4!).

## 4. Câu lệnh kiểm chứng nhanh trên máy tính

Vì bài này là nền tảng toán học (chưa dùng Cisco IOS CLI), bạn có thể kiểm chứng phép đổi nhị phân/hex ngay trên **PowerShell (Windows)** hoặc **Python (macOS/Linux)**:

```powershell
# Windows PowerShell: đổi 192 sang nhị phân 8-bit, 172 sang hex, và nhị phân về thập phân
[Convert]::ToString(192, 2).PadLeft(8, '0')
[Convert]::ToString(172, 16).ToUpper()
[Convert]::ToInt32('11100000', 2)
```

```bash
# macOS / Linux (Python 3): lệnh tương đương
python3 -c "print(f'{192:08b}'); print(f'{172:X}'); print(int('11100000', 2))"
```

Output mẫu:

```text
11000000
AC
224
```

Giải thích từng dòng output:
- `11000000`: biểu diễn nhị phân 8-bit của `192` (`128 + 64`).
- `AC`: biểu diễn hệ 16 của `172` (`10×16 + 12 = 172`).
- `224`: giá trị thập phân của `11100000` (`128 + 64 + 32`), chính là octet mask của `/27`.

## 5. Lab thực hành (Tự luyện đổi tay & đối chiếu máy)

**Đề bài:** Không dùng máy tính, hãy viết ra giấy kết quả cho 5 phép đổi sau, sau đó dùng PowerShell/Python ở mục 4 để kiểm tra lại:
1. Đổi `172.16.254.1` sang 4 octet nhị phân.
2. Đổi chuỗi nhị phân `11000000.10101000.00001010.00111100` sang IPv4 thập phân.
3. Đổi `255.255.255.240` sang nhị phân và đếm tổng số bit `1`.
4. Đổi byte đầu của địa chỉ MAC `00` sau khi **đảo bit thứ 7** (từ trái sang phải) thành Hex (kỹ năng cốt lõi cho IPv6 Modified EUI-64 ở bài 1.4).
5. Đổi `0xFE80` sang nhị phân 16-bit.

**Đáp án kiểm chứng:**
1. `10101100.00010000.11111110.00000001`
2. `192.168.10.60`
3. `11111111.11111111.11111111.11110000` → có đúng `28` bit `1` (ký hiệu mạng `/28`).
4. `00` = `00000000` → đảo bit thứ 7 thành `00000010` = `02` (Hex).
5. `11111110 10000000` (10 bit đầu `1111111010` chính là phần tiền tố `fe80::/10` của địa chỉ nội bộ Link-Local IPv6 bạn sẽ gặp ở bài 1.4).

## 6. Lỗi hay gặp và cách tránh

- **Nhầm giá trị tối đa của 1 octet là 256 thay vì 255:** 8 bit có `2^8 = 256` tổ hợp khác nhau, nhưng vì đếm từ `0` nên giá trị lớn nhất là `255` (`11111111`). Mọi địa chỉ IPv4 có số `256` trở lên (ví dụ `192.168.256.1`) đều không hợp lệ.
- **Nhầm thứ tự bit khi đảo bit thứ 7 (EUI-64):** Trong quy ước mạng (big-endian / network byte order), bit thứ 1 là bit ngoài cùng bên trái (trọng số `128`), nên **bit thứ 7 là bit có trọng số `2`** (cách bên phải 1 bit).
- **Quên cộng đủ 4 bit cho mỗi ký tự Hex:** Ví dụ `0x0A` phải viết đủ 8 bit là `0000 1010`, không bỏ các số `0` ở giữa.

## 7. Bài tập

Hãy cuộn xuống phần **Bài tập tương tác** bên dưới để làm bộ câu hỏi trắc nghiệm và mở công cụ [Luyện Subnetting](/subnetting) sau khi hoàn thành bài 0.4 và 1.3.

## 8. Tóm tắt 5 dòng

1. **1 octet = 8 bit**, biểu diễn số nguyên từ `0` đến `255` bằng tổng trọng số `128, 64, 32, 16, 8, 4, 2, 1`.
2. Thuộc lòng 9 giá trị subnet mask (`0, 128, 192, 224, 240, 248, 252, 254, 255`) giúp tăng tốc độ làm bài IPv4 gấp nhiều lần.
3. **1 ký tự Hex = 4 bit (1 nibble)**, nhận giá trị `0–9` và `A–F` (`10–15`).
4. Địa chỉ **MAC** dài 48 bit (12 ký tự Hex); địa chỉ **IPv6** dài 128 bit (32 ký tự Hex).
5. Đảo bit thứ 7 của 1 byte tương đương phép **XOR** (*phép toán đảo bit `0↔1` tại vị trí có bit `1`*) với `0x02` (`00000010`) — nền tảng trực tiếp của Modified EUI-64.

## 9. Nguồn tham khảo

- Cisco Networking Academy — *Introduction to Networks (ITN) – Number Systems Module*: [netacad.com](https://www.netacad.com/)
- IETF RFC 791 — *Internet Protocol (IPv4 32-bit address representation)*: [datatracker.ietf.org/doc/html/rfc791](https://datatracker.ietf.org/doc/html/rfc791)
- IETF RFC 4291 — *IP Version 6 Addressing Architecture (128-bit hex & Modified EUI-64)*: [datatracker.ietf.org/doc/html/rfc4291](https://datatracker.ietf.org/doc/html/rfc4291)
- Tham khảo bổ trợ — Jeremy's IT Lab (*Free CCNA 200-301 Complete Course – Binary & Hexadecimal*): [youtube.com/@JeremysITLab](https://www.youtube.com/@JeremysITLab)
