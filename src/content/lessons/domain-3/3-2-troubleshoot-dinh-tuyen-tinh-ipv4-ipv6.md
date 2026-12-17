---
title: "Định tuyến tĩnh IPv4 & IPv6 (Default, Network, Host, Floating)"
objectiveCode: "3.2"
objectiveTitleEn: "3.2 Troubleshoot IPv4 and IPv6 static routing (3.2.a Default route, 3.2.b Network route, 3.2.c Host route, 3.2.d Floating static)"
domainId: "domain-3"
order: 20
summary: "Cấu hình và xử lý sự cố 4 loại Static Route cho cả IPv4 và IPv6 (Default, Network, Host /32-/128, Floating Static), kèm bẫy IPv6 Link-Local Next-Hop và lỗi định tuyến bất đối xứng."
estimatedMinutes: 50
labTools: ["Packet Tracer"]
keyTerms: ["Default Route (0.0.0.0/0, ::/0)", "Network Route", "Host Route (/32, /128)", "Floating Static Route", "Recursive Lookup", "Fully Specified Static Route"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `3.2` — *Troubleshoot IPv4 and IPv6 static routing* (Domain 3.0 – 20%):
- `3.2.a` Default route
- `3.2.b` Network route
- `3.2.c` Host route
- `3.2.d` Floating static

Học xong bài này, bạn sẽ làm được:
- Viết và kiểm tra cú pháp chuẩn cả **IPv4 (`ip route`)** và **IPv6 (`ipv6 route`)** cho đủ 4 loại tuyến: **Default, Network, Host và Floating Static**.
- Thiết kế và troubleshoot **Floating Static Route** (đặt AD lớn hơn giao thức định tuyến động như OSPF `110`, ví dụ `115` hoặc `120`) để tự động chuyển sang đường dự phòng khi đường chính đứt.
- Nhận diện và sửa ngay 5 lỗi Static Routing kinh điển trong đề CCNA v2.0 (sai Next-Hop, sai AD trên Floating Static, quên cổng ra khi Next-Hop IPv6 là Link-Local `fe80::`, thiếu tuyến chiều về, và Routing Loop).

## 2. Vì sao cần? (Ví dụ thực tế)

Chi nhánh nhỏ chỉ có 1 đường chính cáp quang chạy OSPF về trụ sở và 1 đường dự phòng 4G/ISP phụ. Bạn không cần chạy OSPF phức tạp trên đường dự phòng — chỉ cần 1 dòng **Floating Static Route** có AD `120` (cao hơn OSPF `110`). Bình thường tuyến tĩnh này "ẩn mình" không xuất hiện trong `show ip route`; ngay khoảnh khắc đường quang chính đứt (OSPF rút tuyến), Floating Static lập tức nổi lên bảng định tuyến giữ cho chi nhánh không gián đoạn giao dịch!

## 3. Giải thích khái niệm & Bảng 4 loại Static Route (IPv4 & IPv6)

| Loại tuyến | Mục đích sử dụng | Cú pháp IPv4 (`Global Config`) | Cú pháp IPv6 (`Global Config` — nhớ `ipv6 unicast-routing`!) |
|---|---|---|---|
| **3.2.a Default Route** | Mọi đích lạ / đi ra Internet (Gateway of Last Resort) | `ip route 0.0.0.0 0.0.0.0 10.0.12.2` | `ipv6 route ::/0 2001:db8:12::2` |
| **3.2.b Network Route** | Đi tới 1 mạng con cụ thể | `ip route 192.168.20.0 255.255.255.0 10.0.12.2` | `ipv6 route 2001:db8:20::/64 2001:db8:12::2` |
| **3.2.c Host Route** | Ép đường đi riêng cho **đúng 1 máy chủ duy nhất** (`/32` hoặc `/128`) | `ip route 10.50.50.5 255.255.255.255 10.0.12.2` | `ipv6 route 2001:db8:50::5/128 2001:db8:12::2` |
| **3.2.d Floating Static** | Tuyến dự phòng tự kích hoạt khi đường chính (AD nhỏ hơn) bị đứt | `ip route 192.168.20.0 255.255.255.0 10.0.13.2 120` | `ipv6 route 2001:db8:20::/64 2001:db8:13::2 120` |

<svg viewBox="0 0 700 165" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ hoạt động Floating Static Route với đường chính OSPF AD 110 và đường dự phòng Static AD 120">
  <style>
    .fs-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .fs-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .fs-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .fs-w { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--status-warn); }
    .fs-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="16" y="48" width="128" height="66" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.8"/>
  <text x="80" y="76" text-anchor="middle" class="fs-t">Chi nhánh R1</text>
  <text x="80" y="96" text-anchor="middle" class="fs-s">LAN 192.168.10/24</text>

  <!-- Primary OSPF path -->
  <path d="M 144 68 C 250 18, 450 18, 556 68" fill="none" stroke="var(--status-ok)" stroke-width="2.5"/>
  <text x="350" y="24" text-anchor="middle" class="fs-o">Đường chính: OSPF (AD 110) — ĐANG CHẠY</text>
  <text x="350" y="40" text-anchor="middle" class="fs-s">10.0.12.0/30 (G0/1 → 10.0.12.2)</text>

  <!-- Backup Floating Static path -->
  <path d="M 144 96 C 250 146, 450 146, 556 96" fill="none" stroke="var(--status-warn)" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="350" y="138" text-anchor="middle" class="fs-w">Đường dự phòng: Floating Static (AD 120 &gt; 110)</text>
  <text x="350" y="154" text-anchor="middle" class="fs-s">ip route 192.168.20.0 255.255.255.0 10.0.13.2 120</text>

  <rect x="556" y="48" width="128" height="66" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="620" y="76" text-anchor="middle" class="fs-t">Trụ sở R2</text>
  <text x="620" y="96" text-anchor="middle" class="fs-s">LAN 192.168.20/24</text>
</svg>

### Quy tắc chọn Exit Interface vs Next-Hop IP & Recursive Lookup (Bẫy kinh điển trên Ethernet & IPv6!)
1. **Recursive Lookup (Tra cứu đệ quy 2 lần):** Khi bạn chỉ cấu hình **Next-Hop IP** (`ip route 192.168.20.0 255.255.255.0 10.0.12.2`), Router phải tra bảng định tuyến **2 lần**: lần 1 tìm mạng đích `192.168.20.0/24` → ra Next-Hop `10.0.12.2`; lần 2 tra tiếp xem `10.0.12.2` nằm ở cổng vật lý nào (`Gi0/1`). Để bỏ bước tra cứu lần 2, bạn có thể viết **Fully Specified Static Route** (ghi đủ cả cổng ra lẫn Next-Hop: `gigabitEthernet 0/1 10.0.12.2`).
2. **Trên liên kết Ethernet (Broadcast multi-access):** Khuyến nghị ghi **Next-Hop IP** hoặc **Fully Specified**. Tránh chỉ ghi mỗi cổng ra (`ip route 192.168.20.0 ... gigabitEthernet 0/1`) vì Router sẽ phải gửi ARP tìm MAC cho *từng IP đích* ở mạng xa và phụ thuộc vào **Proxy ARP** (cơ chế Router kế tiếp trả lời ARP hộ cho mạng phía sau nó — thường bị tắt vì lý do bảo mật)!
3. **Bắt buộc với IPv6 Link-Local Next-Hop (`fe80::...`):** Vì địa chỉ `fe80::2` có thể xuất hiện trên *nhiều cổng khác nhau*, Cisco IOS **BẮT BUỘC phải ghi cả Exit Interface lẫn Link-Local Next-Hop**:
   `ipv6 route 2001:db8:20::/64 gigabitEthernet 0/1 fe80::2` (nếu thiếu `gigabitEthernet 0/1`, IOS báo lỗi ngay!).

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

```cisco
R1(config)# ipv6 unicast-routing
! IPv4: Default, Network, Host (/32) và Floating Static (AD 120 dự phòng cho OSPF)
R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.2
R1(config)# ip route 192.168.20.0 255.255.255.0 10.0.12.2
R1(config)# ip route 10.99.99.5 255.255.255.255 10.0.12.2
R1(config)# ip route 192.168.20.0 255.255.255.0 10.0.13.2 120

! IPv6: Default (::/0), Network (Link-Local next-hop kèm cổng ra!), Host (/128) & Floating (AD 120)
R1(config)# ipv6 route ::/0 2001:db8:12::2
R1(config)# ipv6 route 2001:db8:20::/64 gigabitEthernet 0/1 fe80::2
R1(config)# ipv6 route 2001:db8:99::5/128 2001:db8:12::2
R1(config)# ipv6 route 2001:db8:20::/64 2001:db8:13::2 120
```

Kiểm tra bảng định tuyến tĩnh (`Privileged EXEC`):

```cisco
R1# show ip route static
R1# show ipv6 route static
```

Output mẫu `show ipv6 route static`:

```ios-output
IPv6 Routing Table - default - 6 entries
S   ::/0 [1/0]
     via 2001:DB8:12::2
S   2001:DB8:20::/64 [1/0]
     via FE80::2, GigabitEthernet0/1
S   2001:DB8:99::5/128 [1/0]
     via 2001:DB8:12::2
```

Giải thích:
- Tuyến Floating Static `[120/0]` **không xuất hiện** trong `show ipv6 route static` chừng nào tuyến chính `[1/0]` (hoặc OSPF `[110/...]`) còn đang hoạt động! Muốn kiểm tra tuyến dự phòng đã cấu hình hay chưa, phải dùng `show running-config | include ip route|ipv6 route`.

## 5. Lab thực hành (Packet Tracer)

**Topology:** `R1` nối `R2` bằng **2 đường song song**: đường chính `G0/1` (`10.0.12.0/30` & `2001:db8:12::/64`) và đường dự phòng `G0/2` (`10.0.13.0/30` & `2001:db8:13::/64`). Đằng sau `R2` là mạng `192.168.20.0/24` (`2001:db8:20::/64`).
1. Trên `R1`, cấu hình tuyến chính `ip route 192.168.20.0 255.255.255.0 10.0.12.2` (AD mặc định `1`) và Floating Static `ip route 192.168.20.0 255.255.255.0 10.0.13.2 5` (AD `5`). Làm tương tự tuyến quay về trên `R2`!
2. Chạy `show ip route static` → thấy tuyến qua `10.0.12.2 [1/0]`. Chạy `traceroute 192.168.20.1` đi qua `10.0.12.2`.
3. Vào `R1 G0/1` gõ `shutdown` để giả lập đứt cáp quang chính → lập tức chạy lại `show ip route static`: tuyến `[5/0] via 10.0.13.2` tự động hiện lên và `ping 192.168.20.1` vẫn thông suốt!
4. Bật lại `no shutdown` trên `G0/1` → lưu lượng tự quay về đường chính `[1/0]`.

## 6. Lỗi hay gặp và cách troubleshoot

1. **Đặt AD Floating Static NHỎ HƠN đường chính:** Ví dụ muốn dự phòng cho OSPF (AD `110`) nhưng gõ AD `100` (hoặc quên không nhập AD nên mặc định là `1`) → tuyến dự phòng lại **cướp luôn** đường chính! Nhớ nguyên tắc: **AD Floating Static phải LỚN HƠN AD đường chính**.
2. **Next-Hop IP viết nhầm sang chính IP cục bộ của cổng Router mình** (ví dụ trên R1 gõ `via 10.0.12.1` thay vì `10.0.12.2`): Tuyến sẽ bị IOS bỏ qua hoặc không hoạt động.
3. **Cổng đi tới Next-Hop bị `down/down`:** Khi cổng vật lý rớt, Cisco IOS tự rút các tuyến static đi qua Next-Hop thuộc subnet đó ra khỏi bảng định tuyến (đây chính là cơ chế giúp Floating Static hoạt động!).
4. **Định tuyến bất đối xứng hoặc thiếu tuyến chiều về:** Gói đi tới đích được nhưng Router đích không có tuyến quay về nguồn → `ping` báo timeout `.....`.
5. **Tạo Static Route IPv6 nhưng quên `ipv6 unicast-routing`:** Bảng định tuyến không định tuyến gói IPv6 dù cấu hình cú pháp không báo lỗi.

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm, 1 bài troubleshooting Floating Static IPv4, 1 bài điền lệnh CLI Static IPv4/IPv6 Link-Local và 1 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. Bốn loại Static Route: **Default** (`0.0.0.0/0`, `::/0`), **Network**, **Host** (`/32`, `/128`) và **Floating Static** (AD tùy chỉnh ở cuối lệnh).
2. **Floating Static Route** phải có **AD cao hơn đường chính** (ví dụ AD `115–120` để dự phòng cho OSPF `110`, AD `5` để dự phòng cho Static `1`).
3. Bình thường Floating Static ẩn khỏi `show ip route` — kiểm tra bằng `show running-config | include route`.
4. Với IPv6 Static Route dùng **Link-Local Next-Hop (`fe80::...`)**, **bắt buộc ghi kèm Exit Interface** (Fully Specified: `ipv6 route <prefix> <int> fe80::...`).
5. Luôn kiểm tra tuyến đi lẫn tuyến về trên CẢ hai đầu Router để tránh lỗi timeout một chiều hoặc Routing Loop.

## 9. Nguồn tham khảo

- Cisco IOS IP Routing: Protocol-Independent Configuration Guide — *Configuring Static Routing (IPv4 & IPv6 Floating Static)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/iproute_pi/configuration/15-mt/iri-15-mt-book.html)
- Cisco IOS IPv6 Configuration Guide — *IPv6 Addressing and Basic Connectivity*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipv6_basic/configuration/15-mt/ip6b-15-mt-book.html)
