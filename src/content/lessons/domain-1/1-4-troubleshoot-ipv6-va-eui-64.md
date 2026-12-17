---
title: "Địa chỉ IPv6, Prefix Sizing, SLAAC & Modified EUI-64"
objectiveCode: "1.4"
objectiveTitleEn: "1.4 Troubleshoot IPv6 address configuration, assignment, and prefix sizing (unicast and modified EUI 64)"
domainId: "domain-1"
order: 10
summary: "Quy tắc rút gọn IPv6 chuẩn RFC 5952, phân loại Unicast (GUA, ULA, Link-Local, Loopback), kích thước prefix /48-/56-/64, tính Modified EUI-64 và troubleshoot IPv6 trên Cisco IOS."
estimatedMinutes: 60
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["IPv6 (128-bit)", "RFC 5952", "GUA (2000::/3)", "ULA (fc00::/7)", "Link-Local (fe80::/10)", "Modified EUI-64", "SLAAC", "NDP"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `1.4` — *Troubleshoot IPv6 address configuration, assignment, and prefix sizing (unicast and modified EUI 64)* (Domain 1.0 – 25%).

Học xong bài này, bạn sẽ làm được:
- Rút gọn và bung đầy đủ bất kỳ địa chỉ IPv6 128-bit nào đúng chuẩn **RFC 5952**.
- Phân biệt chính xác mọi loại địa chỉ IPv6 **Unicast** (**GUA**, **ULA**, **Link-Local**, **Loopback**, **Unspecified**) và địa chỉ **Multicast** cơ bản (IPv6 **không có Broadcast!**).
- Hiểu kiến trúc chia mạng con IPv6 (**Prefix Sizing**: `/48`, `/56`, `/64`) và lý do `/64` là kích thước chuẩn cho mạng LAN.
- Tự tính tay chính xác **Modified EUI-64** từ địa chỉ MAC 48-bit và cấu hình/troubleshoot IPv6 trên Cisco IOS (bao gồm lỗi kinh điển quên `ipv6 unicast-routing`).

## 2. Vì sao cần? (Ví dụ thực tế)

Không gian IPv4 chỉ có `2^32 ≈ 4,3 tỷ` địa chỉ đã cạn kiệt từ lâu. **IPv6** mở rộng lên **128 bit** (`3,4 × 10^38` địa chỉ), loại bỏ nhu cầu NAT phức tạp, hỗ trợ tự cấu hình **SLAAC** không cần DHCP Server, và dùng **NDP (Neighbor Discovery Protocol trên ICMPv6)** thay cho ARP broadcast. Đề thi CCNA v2.0 có cả IPv6 ở Domain 1 (1.4), Domain 3 (3.2 Static IPv6, 3.3 OSPFv3) và Domain 4 (4.7.d RA Guard) — nắm chắc bài 1.4 là bạn thắng một nửa chặng đường IPv6!

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Cấu trúc IPv6 & Hai quy tắc rút gọn chuẩn RFC 5952

Một địa chỉ IPv6 dài **128 bit = 32 ký tự Hex**, chia thành **8 nhóm 16-bit (hextet / quartet)** ngăn cách bởi dấu hai chấm `:`.

**Quy tắc 1 — Bỏ các số `0` đứng đầu (Leading Zeros) trong mỗi nhóm:**
- `0db8` → `db8` | `0000` → `0` | `0010` → `10` (chú ý: **không** bỏ số `0` đứng cuối như `10` thành `1`!).

**Quy tắc 2 — Thay chuỗi liên tiếp nhiều nhóm toàn `0` bằng `::` (chỉ được dùng ĐÚNG 1 LẦN trong cả địa chỉ):**
- Nếu dùng `::` hai lần sẽ không biết mỗi bên đại diện cho bao nhiêu nhóm `0` → địa chỉ sai cú pháp!
- **Chuẩn RFC 5952 (cách viết ngắn gọn nhất):** dùng chữ thường; chọn chuỗi toàn `0` **dài nhất** (nếu hòa nhau thì rút chuỗi bên trái trước); **không** dùng `::` để thay thế cho duy nhất 1 nhóm `0` đơn lẻ.

*Ví dụ:* `2001:0db8:0000:0000:0001:0000:0000:00a0` → B1: `2001:db8:0:0:1:0:0:a0` → B2 (hai chuỗi dài bằng nhau gồm 2 nhóm 0, chọn bên trái): **`2001:db8::1:0:0:a0`**.

### Phân loại các địa chỉ IPv6 Unicast & Multicast quan trọng

| Loại địa chỉ | Tiền tố (Prefix) | Dải nhận diện nhanh | Vai trò & Đặc điểm |
|---|---|---|---|
| **Global Unicast (GUA)** | `2000::/3` | Bắt đầu bằng `2` hoặc `3` (ví dụ `2001:...`) | Tương đương IPv4 Public — định tuyến toàn cầu trên Internet (RFC 4291). *(Ghi chú: `2001:db8::/32` dành riêng cho tài liệu/lab theo RFC 3849).* |
| **Unique Local (ULA)** | `fc00::/7` | Thực tế luôn dùng **`fd00::/8`** (`fd...`) | Tương đương IPv4 Private (RFC 4193) — dùng nội bộ doanh nghiệp, không định tuyến trên Internet công cộng. |
| **Link-Local (LLA)** | `fe80::/10` | `fe80:` đến `febf:` (thường thấy `fe80::`) | **Bắt buộc tồn tại trên mọi giao diện bật IPv6!** Chỉ hoạt động trong cùng một phân đoạn mạng (Router KHÔNG chuyển tiếp). Dùng làm **Default Gateway** cho host và làm **Next-Hop** của OSPFv3! |
| **Loopback** | `::1/128` | `::1` | Tương đương `127.0.0.1` ở IPv4. |
| **Unspecified** | `::/128` | `::` | Tương đương `0.0.0.0` (chưa có IP, dùng trong quá trình DAD — phát hiện trùng địa chỉ). |
| **Multicast** | `ff00::/8` | Bắt đầu bằng `ff` | Thay thế hoàn toàn Broadcast! Ví dụ: `ff02::1` (All Nodes), `ff02::2` (All Routers), `ff02::5` / `ff02::6` (OSPFv3). |

### Prefix Sizing (Thiết kế kích thước mạng con IPv6)

Khác với IPv4 phải tính từng bit tiết kiệm host, IPv6 chia đôi cực kỳ gọn gàng theo chuẩn **RFC 4291 / RFC 6177**:
- **64 bit đầu = Network Prefix** (4 nhóm hex đầu): gồm **Global Routing Prefix** (thường `/48` cho doanh nghiệp hoặc `/56` cho chi nhánh/hộ gia đình) + **Subnet ID** (16 bit nếu có `/48` → tạo được ngay `2^16 = 65.536` mạng con `/64`!).
- **64 bit sau = Interface ID** (4 nhóm hex cuối): định danh từng thiết bị.
- **Tại sao mạng LAN hầu như luôn dùng `/64`?** Vì cơ chế tự cấp IP **SLAAC** (RFC 4862) và **Modified EUI-64** **bắt buộc tiền tố phải là `/64`**. (Với link điểm-điểm giữa 2 Router có thể dùng `/64` hoặc `/127` theo RFC 6164, hoặc `/126`).

### Thuật toán Modified EUI-64 (Tạo Interface ID 64-bit từ MAC 48-bit)

<svg viewBox="0 0 700 185" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ 3 bước tính Modified EUI-64 từ địa chỉ MAC 00:0C:29:45:67:89">
  <style>
    .e-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .e-m { font: 700 13px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .e-h { font: 700 13px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .e-s { font: 500 11px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <text x="16" y="24" class="e-t">Bước 0 — MAC 48-bit gốc:</text>
  <rect x="210" y="6" width="240" height="28" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="330" y="25" text-anchor="middle" class="e-m">00:0C:29 : 45:67:89</text>

  <text x="16" y="72" class="e-t">Bước 1 — Chèn FF:FE vào giữa:</text>
  <rect x="210" y="54" width="108" height="28" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="264" y="73" text-anchor="middle" class="e-m">00:0C:29</text>
  <rect x="324" y="54" width="84" height="28" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="366" y="73" text-anchor="middle" class="e-h">FF:FE</text>
  <rect x="414" y="54" width="108" height="28" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="468" y="73" text-anchor="middle" class="e-m">45:67:89</text>

  <text x="16" y="122" class="e-t">Bước 2 — Đảo bit thứ 7 (U/L):</text>
  <rect x="210" y="102" width="465" height="32" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="442" y="123" text-anchor="middle" class="e-s">Byte đầu 0x00 = 0000 00<tspan fill="var(--status-err)" font-weight="700">0</tspan>0  →  đảo bit thứ 7  →  0000 00<tspan fill="var(--status-ok)" font-weight="700">1</tspan>0 = 0x02</text>

  <text x="16" y="168" class="e-t">Bước 3 — Ghép &amp; rút gọn:</text>
  <rect x="210" y="149" width="465" height="28" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="442" y="168" text-anchor="middle" class="e-h">020c:29ff:fe45:6789  →  20c:29ff:fe45:6789</text>
</svg>

### Cách gán địa chỉ IPv6 (Assignment)
1. **Static (Tĩnh):** Quản trị viên gõ trọn địa chỉ hoặc dùng `eui-64`.
2. **SLAAC (Stateless Address Autoconfiguration – RFC 4862):** Host gửi **RS (Router Solicitation)** tới `ff02::2` → Router trả lời bằng **RA (Router Advertisement)** chứa prefix `/64` và địa chỉ Link-Local của Router làm Gateway → Host tự sinh Interface ID (ngẫu nhiên bảo mật riêng tư theo RFC 8981 hoặc EUI-64) và kiểm tra trùng lặp bằng **DAD (Duplicate Address Detection)**.
3. **Stateful DHCPv6** (*máy chủ DHCPv6 cấp trọn bộ địa chỉ IPv6 + DNS và theo dõi trạng thái cấp phát*) hoặc **Stateless DHCPv6** (*kết hợp SLAAC để host tự sinh địa chỉ IPv6, còn DHCPv6 chỉ cấp thêm DNS server*).

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

**Bật định tuyến IPv6 toàn cục và cấu hình GUA (tĩnh & EUI-64) + Link-Local tùy chỉnh:**

```cisco
R1# configure terminal
! BẮT BUỘC: Bật định tuyến IPv6 (và bật gửi Router Advertisement cho SLAAC!)
R1(config)# ipv6 unicast-routing
R1(config)# interface gigabitEthernet 0/0
R1(config-if)# ipv6 address 2001:db8:acad:1::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown
R1(config-if)# exit
R1(config)# interface gigabitEthernet 0/1
! Dùng từ khóa eui-64 để Router tự tính 64 bit cuối từ MAC cổng G0/1
R1(config-if)# ipv6 address 2001:db8:acad:2::/64 eui-64
R1(config-if)# no shutdown
R1(config-if)# end
```

**Kiểm tra nhanh toàn bộ địa chỉ IPv6 trên các cổng (`Privileged EXEC`):**

```cisco
R1# show ipv6 interface brief
```

Output mẫu:

```ios-output
GigabitEthernet0/0     [up/up]
    FE80::1
    2001:DB8:ACAD:1::1
GigabitEthernet0/1     [up/up]
    FE80::20C:29FF:FE45:6789
    2001:DB8:ACAD:2:20C:29FF:FE45:6789
```

Giải thích từng dòng:
- Mỗi cổng chạy IPv6 luôn có **tối thiểu 2 địa chỉ**: một **Link-Local (`FE80::...`)** và một (hoặc nhiều) **GUA/ULA**.
- Trên `G0/0`, Link-Local được đặt gọn là `FE80::1` giúp quản trị viên dễ nhớ khi dùng làm Default Gateway.
- Trên `G0/1`, cả Link-Local lẫn GUA đều có phần đuôi `20C:29FF:FE45:6789` — nhìn thấy chuỗi `FF:FE` nằm ở giữa chính là dấu hiệu nhận biết ngay lập tức địa chỉ sinh bằng **Modified EUI-64**!
- Khi troubleshoot, bạn có thể chạy thêm `show ipv6 interface g0/0` để xem mục `Joined group address(es)`: nếu Router đã bật `ipv6 unicast-routing`, cổng sẽ tham gia cả nhóm `FF02::1` (All-Nodes) lẫn **`FF02::2` (All-Routers)**; nếu thiếu `FF02::2` nghĩa là chưa bật định tuyến IPv6!

## 5. Lab thực hành (Packet Tracer + Wireshark)

**Topology:** `PC1` ↔ `SW1 (2960)` ↔ `R1 (2911, G0/0)` | `R1 (G0/1)` ↔ `SW2 (2960)` ↔ `PC2`.

**Đề bài:**
1. Trên `R1`, cấu hình giống hệt mục 4 (nhưng **thử cố tình CHƯA gõ `ipv6 unicast-routing` trước**).
2. Trên `PC1` vào **Desktop → IP Configuration → IPv6 Configuration**, chọn **Automatic (SLAAC)**. Quan sát thấy `PC1` **KHÔNG nhận được địa chỉ `2001:db8:acad:1::...`**!
3. Quay lại `R1(config)#` gõ `ipv6 unicast-routing`. Chuyển qua lại Static → Automatic trên `PC1` và `PC2`:
   - `PC1` lập tức nhận GUA thuộc `2001:db8:acad:1::/64` và Default Gateway là `FE80::1`!
   - `PC2` nhận GUA thuộc `2001:db8:acad:2::/64` và Default Gateway là Link-Local của `R1 G0/1`.
4. Từ `PC1` chạy `ping` sang địa chỉ GUA của `PC2` → Thành công!
5. *(Tùy chọn Wireshark trên máy thật nếu mạng có IPv6)*: lọc `icmpv6.type == 133 || icmpv6.type == 134` để xem trực tiếp gói **Router Solicitation (Type 133)** và **Router Advertisement (Type 134)**.

## 6. Lỗi hay gặp và cách troubleshoot

- **Quên lệnh `ipv6 unicast-routing` ở Global Config:** Đây là lỗi số 1 trên Cisco IOS! Thiếu lệnh này, Router vẫn cho gán IPv6 lên cổng và ping được láng giềng trực tiếp, nhưng **không định tuyến gói IPv6 giữa các cổng** và **không phát Router Advertisement (RA)** khiến SLAAC thất bại.
- **Đặt prefix khác `/64` trên mạng LAN chạy SLAAC (ví dụ `/65` hoặc `/80`):** Máy trạm SLAAC sẽ từ chối tự cấu hình địa chỉ (hoặc hoạt động lỗi) vì chuẩn SLAAC yêu cầu đúng `/64`.
- **Quên đảo bit thứ 7 khi tính tay EUI-64:** Rất nhiều người chỉ chèn `FF:FE` mà quên đảo bit **U/L (Universal/Local)**! Mẹo kiểm tra nhanh cho ký tự Hex thứ 2 của byte đầu tiên: `0 ↔ 2`, `1 ↔ 3`, `4 ↔ 6`, `5 ↔ 7`, `8 ↔ A`, `9 ↔ B`, `C ↔ E`, `D ↔ F` (chỉ cần XOR với `2`!).
- **Dùng `::` hai lần trong một địa chỉ IPv6:** Cisco IOS báo lỗi ngay `% Invalid IPv6 address`.

## 7. Bài tập

Hoàn thành trắc nghiệm, bài troubleshoot output `show ipv6 interface` và bài điền lệnh cấu hình IPv6 bên dưới. Sau đó luyện thêm ở [Luyện Subnetting IPv6](/subnetting) (3 chế độ: Rút gọn RFC 5952, Modified EUI-64, Phân loại địa chỉ).

## 8. Tóm tắt 5 dòng

1. **IPv6** dài 128 bit (8 nhóm 16-bit hex); rút gọn bằng cách bỏ số `0` đầu mỗi nhóm và thay chuỗi dài nhất gồm ≥ 2 nhóm `0` bằng `::` (chỉ dùng 1 lần, chuẩn RFC 5952).
2. Unicast chính: **GUA** (`2000::/3`), **ULA** (`fc00::/7`, thực tế `fd00::/8`), **Link-Local** (`fe80::/10`), **Loopback** (`::1/128`); **không có Broadcast** (dùng Multicast `ff00::/8`).
3. Mạng LAN IPv6 chuẩn dùng prefix **`/64`** để hỗ trợ **SLAAC** và **Modified EUI-64**.
4. **Modified EUI-64**: tách MAC 48-bit làm đôi → chèn `FF:FE` vào giữa → đảo bit thứ 7 (XOR byte đầu với `0x02`).
5. Trên Cisco IOS, **bắt buộc bật `ipv6 unicast-routing`** để Router chuyển tiếp gói IPv6 và phát gói RA; kiểm tra bằng `show ipv6 interface brief`.

## 9. Nguồn tham khảo

- IETF RFC 4291 — *IP Version 6 Addressing Architecture (Unicast, Multicast, Modified EUI-64)*: [datatracker.ietf.org/doc/html/rfc4291](https://datatracker.ietf.org/doc/html/rfc4291)
- IETF RFC 5952 — *A Recommendation for IPv6 Address Text Representation*: [datatracker.ietf.org/doc/html/rfc5952](https://datatracker.ietf.org/doc/html/rfc5952)
- IETF RFC 4193 — *Unique Local IPv6 Unicast Addresses (ULA)*: [datatracker.ietf.org/doc/html/rfc4193](https://datatracker.ietf.org/doc/html/rfc4193)
- IETF RFC 4862 — *IPv6 Stateless Address Autoconfiguration (SLAAC)*: [datatracker.ietf.org/doc/html/rfc4862](https://datatracker.ietf.org/doc/html/rfc4862)
- Cisco IOS IPv6 Configuration Guide — *Implementing Addressing and Basic Connectivity for IPv6*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipv6_basic/configuration/15-mt/ip6b-15-mt-book/ip6-add-basic-conn-cg.html)
