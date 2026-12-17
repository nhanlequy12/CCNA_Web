---
title: "Đọc bảng định tuyến: Longest Prefix Match, AD & Metric"
objectiveCode: "3.1"
objectiveTitleEn: "3.1 Interpret a routing table to identify the next hop for a packet (routing protocol, prefix/mask, administrative distance, metric, and default route)"
domainId: "domain-3"
order: 19
summary: "Hiểu chính xác cách Router tra cứu bảng định tuyến (show ip route) để chọn Next-Hop: quy tắc tối thượng Longest Prefix Match, bảng Administrative Distance chuẩn Cisco, Metric và Gateway of Last Resort."
estimatedMinutes: 45
labTools: ["Packet Tracer"]
keyTerms: ["Routing Table", "Longest Prefix Match", "Administrative Distance (AD)", "Metric", "Gateway of Last Resort", "Next-Hop"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `3.1` — *Interpret a routing table to identify the next hop for a packet (routing protocol, prefix/mask, administrative distance, metric, and default route)* (Domain 3.0 – 20%).

Học xong bài này, bạn sẽ làm được:
- Đọc hiểu trôi chảy mọi ký hiệu trong `show ip route` (mã giao thức `C, L, S, S*, O, D, B`, `[AD/Metric]`, `via <next-hop>`, `Gateway of last resort`).
- Áp dụng **chính xác thứ tự ưu tiên chọn đường** khi có nhiều tuyến cùng khớp với địa chỉ IP đích (tránh cái bẫy số 1 của đề thi CCNA: nhầm giữa Longest Prefix Match và Administrative Distance!).
- Thuộc lòng bảng **Administrative Distance (AD)** mặc định của Cisco IOS.

## 2. Vì sao cần? (Ví dụ thực tế)

Một Router doanh nghiệp đồng thời có tuyến Static `10.1.0.0/16` (AD `1`) trỏ sang Router A, một tuyến OSPF `10.1.20.0/24` (AD `110`) trỏ sang Router B, và tuyến Default `0.0.0.0/0` (AD `1`) trỏ ra Internet. Khi có gói tin gửi tới `10.1.20.55`, Router đẩy gói tin đi đâu? Người chưa hiểu rõ sẽ chọn nhầm Static vì thấy AD `1 < 110`. Nhưng thực tế Router chọn **OSPF `10.1.20.0/24`** vì **`/24` dài (chi tiết) hơn `/16`!** Đây là kiến thức chắc chắn xuất hiện trong mọi đề thi CCNA.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Quy tắc vàng 2 giai đoạn của Router (KHÔNG BAO GIỜ NHẦM!)

1. **Giai đoạn A — Nạp tuyến vào bảng định tuyến (Control Plane — mặt phẳng điều khiển tính toán tuyến — dùng AD & Metric):**
   - Nếu hai giao thức khác nhau học được **CÙNG MỘT PREFIX GIỐNG HỆT NHAU** (ví dụ cả Static và OSPF cùng quảng bá `10.1.20.0/24`), Router so **Administrative Distance (AD)** — độ tin cậy của nguồn định tuyến (**nhỏ hơn thắng**) — để quyết định tuyến nào được đưa vào `show ip route`.
   - Nếu **CÙNG MỘT GIAO THỨC** (ví dụ OSPF) có nhiều đường tới cùng 1 prefix `10.1.20.0/24`, Router so **Metric** (ví dụ OSPF Cost — **nhỏ hơn thắng**; nếu Metric bằng nhau, Router cài cả hai để cân bằng tải **ECMP – Equal-Cost Multi-Path**).
2. **Giai đoạn B — Chuyển tiếp gói tin thực tế (Data Plane — mặt phẳng dữ liệu đẩy gói qua cổng — LUÔN dùng Longest Prefix Match!):**
   - Khi gói tin đến, Router tìm tất cả các dòng trong bảng định tuyến khớp với IP đích, rồi **LUÔN LUÔN chọn dòng có Prefix Length (`/n`) dài nhất (cụ thể nhất)** — **bất chấp AD hay Metric của nó là bao nhiêu!**
   - Nếu không có tuyến cụ thể nào khớp, Router dùng **Default Route (`0.0.0.0/0` / `::/0` — Gateway of Last Resort)**; nếu cũng không có Default Route thì **hủy gói tin** và gửi lại `ICMP Destination Unreachable`.

<svg viewBox="0 0 700 175" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ minh họa quy tắc Longest Prefix Match chọn /26 trước /24 và /16 bất chấp AD">
  <style>
    .r3-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .r3-m { font: 600 11px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .r3-o { font: 700 11px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .r3-s { font: 500 10.5px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="14" y="54" width="144" height="64" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.8"/>
  <text x="86" y="80" text-anchor="middle" class="r3-t">Gói tin đích:</text>
  <text x="86" y="100" text-anchor="middle" class="r3-m">10.1.20.55</text>

  <line x1="158" y1="86" x2="210" y2="86" stroke="var(--brand-accent)" stroke-width="2"/>

  <!-- 4 candidate routes -->
  <rect x="210" y="12" width="474" height="32" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="224" y="32" class="r3-s">S*  0.0.0.0/0       [1/0]   via 203.0.113.1   (khớp 0 bit)</text>

  <rect x="210" y="50" width="474" height="32" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="224" y="70" class="r3-s">S   10.1.0.0/16     [1/0]   via 10.0.12.2     (khớp 16 bit)</text>

  <rect x="210" y="88" width="474" height="32" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="224" y="108" class="r3-s">D   10.1.20.0/24    [90/..] via 10.0.13.2     (khớp 24 bit)</text>

  <rect x="210" y="126" width="474" height="36" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)" stroke-width="1.8"/>
  <text x="224" y="149" class="r3-o">O   10.1.20.0/26    [110/2] via 10.0.14.2  ← THẮNG! (khớp 26 bit!)</text>
</svg>

### Bảng Administrative Distance (AD) mặc định chuẩn Cisco (Bắt buộc thuộc lòng!)

| Nguồn tuyến (Route Source) | Mã trong `show ip route` | Giá trị AD mặc định | Metric tiêu biểu |
|---|---|---|---|
| **Connected** (gắn trực tiếp) | `C` / `L` | **`0`** | `0` |
| **Static route** (tĩnh) | `S` | **`1`** | `0` |
| **eBGP** (BGP liên mạng ngoài) | `B` | **`20`** | Path attributes |
| **Internal EIGRP** | `D` | **`90`** | Bandwidth + Delay |
| **OSPF** (OSPFv2 & OSPFv3) | `O` | **`110`** | **Cost** (`RefBW / BW` — Băng thông tham chiếu chia Băng thông cổng) |
| **IS-IS** | `i` | **`115`** | Cost |
| **RIP** | `R` | **`120`** | **Hop count** (số bước nhảy qua Router, tối đa `15`) |
| **External EIGRP** | `D EX` | **`170`** | Bandwidth + Delay |
| **iBGP** (BGP nội bộ) | `B` | **`200`** | Path attributes |
| **Unknown / Không tin cậy** | — | **`255`** | Không bao giờ cài vào bảng định tuyến |

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

```cisco
R1# show ip route
```

Output mẫu chuẩn Cisco IOS:

```ios-output
Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       * - candidate default

Gateway of last resort is 10.0.12.2 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.0.12.2
      10.0.0.0/8 is variably subnetted, 6 subnets, 4 masks
C        10.0.12.0/30 is directly connected, GigabitEthernet0/1
L        10.0.12.1/32 is directly connected, GigabitEthernet0/1
C        10.0.14.0/30 is directly connected, GigabitEthernet0/2
L        10.0.14.1/32 is directly connected, GigabitEthernet0/2
O        10.1.20.0/26 [110/2] via 10.0.14.2, 00:14:22, GigabitEthernet0/2
S        10.1.0.0/16 [1/0] via 10.0.12.2
```

Giải thích từng thành phần quan trọng:
- `C` (**Connected**): mạng con gắn trực tiếp trên cổng Router (`10.0.12.0/30` trên `Gi0/1`, `10.0.14.0/30` trên `Gi0/2`).
- `L` (**Local**): địa chỉ IP **`/32`** của **chính cổng Router đó** (`10.0.12.1/32`) — IOS tạo tự động để nhận diện gói tin gửi đích danh tới bản thân Router.
- Trên dòng `O 10.1.20.0/26 [110/2] via 10.0.14.2, 00:14:22, GigabitEthernet0/2`:
  - `O`: tuyến học qua giao thức **OSPF**.
- `10.1.20.0/26`: mạng đích (**Prefix**) và độ dài mặt nạ (**Prefix Length** `/26` = `255.255.255.192`, bao phủ `10.1.20.0 – 10.1.20.63`).
- `[110/2]`: số trước dấu `/` là **Administrative Distance (`110`)**, số sau dấu `/` là **Metric (`2` — tổng OSPF Cost)**.
- `via 10.0.14.2`: địa chỉ IP **Next-Hop** (cổng của Router kế tiếp).
- `00:14:22`: thời gian tuyến đã tồn tại trong bảng định tuyến.
- `GigabitEthernet0/2`: cổng đẩy gói tin ra khỏi `R1`.
- `S* 0.0.0.0/0`: dấu `*` (*candidate default*) xác nhận đây là **Default Route** — khớp dòng `Gateway of last resort is 10.0.12.2 to network 0.0.0.0`.

Lệnh kiểm tra nhanh Router chọn chính xác tuyến nào cho 1 IP cụ thể (**cực kỳ hữu ích khi troubleshoot!**):

```cisco
R1# show ip route 10.1.20.55
```

## 5. Lab thực hành (Packet Tracer)

**Topology:** `R1` nối song song tới `R2` (`10.0.12.2`) và `R3` (`10.0.13.2`).
1. Trên `R1`, tạo 3 tuyến tĩnh chồng lấn:
   - `ip route 0.0.0.0 0.0.0.0 10.0.12.2`
   - `ip route 172.16.0.0 255.255.0.0 10.0.12.2`
   - `ip route 172.16.10.0 255.255.255.192 10.0.13.2`
2. Chạy `show ip route`, sau đó kiểm tra bằng lệnh `show ip route <ip>`:
   - `show ip route 172.16.10.50` → Router chọn `172.16.10.0/26` qua `10.0.13.2`.
   - `show ip route 172.16.10.70` → Vì `.70` nằm ngoài `.0–.63`, Router chuyển sang tuyến `/16` qua `10.0.12.2`!
   - `show ip route 8.8.8.8` → Khớp Default Route `0.0.0.0/0` qua `10.0.12.2`.

## 6. Lỗi hay gặp và cách troubleshoot

- **Bẫy số 1 — Chọn tuyến có AD nhỏ hơn thay vì Prefix dài hơn:** Nhớ kỹ: **Longest Prefix Match luôn thắng trước!** AD chỉ dùng để chọn tuyến nào được *nạp vào bảng định tuyến* khi 2 giao thức cùng quảng bá **1 prefix giống hệt nhau**.
- **Quên rằng IP phải nằm TRONG phạm vi subnet của tuyến `/26`:** Ví dụ tuyến `10.1.20.0/26` chỉ khớp `.0 – .63`; gói tin tới `10.1.20.65` KHÔNG khớp `/26` này nên phải rơi xuống `/24` hoặc `/16`! (Đó là lý do phải giỏi Subnetting bài 1.3!).
- **Thấy `Gateway of last resort is not set`:** Router chưa có Default Route `0.0.0.0/0` → mọi gói tin tới mạng lạ sẽ bị hủy ngay lập tức.

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm đọc bảng `show ip route` chọn Next-Hop & AD và 2 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. Khi chuyển tiếp gói tin, Router **LUÔN chọn Longest Prefix Match** (độ dài `/n` lớn nhất khớp IP đích) trước tiên — bất chấp AD hay Metric.
2. **Administrative Distance (AD)** quyết định nguồn nào đáng tin hơn khi 2 giao thức quảng bá **cùng 1 prefix** (`Connected 0 < Static 1 < eBGP 20 < EIGRP 90 < OSPF 110 < IS-IS 115 < RIP 120 < iBGP 200`).
3. **Metric** chỉ so sánh các đường do **cùng 1 giao thức định tuyến** tìm ra cho cùng 1 prefix (bằng nhau → cân bằng tải ECMP).
4. Trong `show ip route`, cặp `[AD/Metric]` luôn viết AD trước, Metric sau; `C` là Connected, `L` là Local `/32`, `S*` là Default Static Route.
5. Nếu không tuyến cụ thể nào khớp, Router đẩy theo **Gateway of Last Resort (`0.0.0.0/0`)**; nếu không có sẽ hủy gói.

## 9. Nguồn tham khảo

- Cisco — *Route Selection in Cisco Routers (Longest Match, AD & Metric)*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/ip/enhanced-interior-gateway-routing-protocol-eigrp/8651-21.html)
- Cisco — *What Is Administrative Distance?*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/15986-admin-distance.html)
- Cisco IOS IP Routing Command Reference — *show ip route*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/iproute_pi/command/iri-cr-book.html)
