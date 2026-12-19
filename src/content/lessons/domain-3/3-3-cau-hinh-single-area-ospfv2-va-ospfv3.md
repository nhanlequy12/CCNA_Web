---
title: "Single-Area OSPFv2 (IPv4) & OSPFv3 (IPv6)"
objectiveCode: "3.3"
objectiveTitleEn: "3.3 Configure single area OSPFv2 for IPv4 and OSPFv3 for IPv6 (3.3.a Neighbor adjacencies excluding auth, 3.3.b Point-to-point, 3.3.c Broadcast DR/BDR selection, 3.3.d Router ID)"
domainId: "domain-3"
order: 21
summary: "Cấu hình và chẩn đoán Single-Area OSPFv2 (IPv4) & OSPFv3 (IPv6): điều kiện kết bạn Neighbor Adjacency, mạng Point-to-Point vs Broadcast (bầu DR/BDR), quy tắc chọn Router ID và lệnh show ip/ipv6 ospf."
estimatedMinutes: 65
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["OSPFv2 (RFC 2328)", "OSPFv3 (RFC 5340)", "Area 0 (Backbone)", "Neighbor Adjacency (FULL)", "DR / BDR Election", "Router ID (RID)", "Point-to-Point vs Broadcast", "Passive Interface"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `3.3` — *Configure single area OSPFv2 for IPv4 and OSPFv3 for IPv6* (Domain 3.0 – 20%):
- `3.3.a` Neighbor adjacencies (excluding authentication)
- `3.3.b` Point-to-point
- `3.3.c` Broadcast (DR/BDR selection)
- `3.3.d` Router ID

Học xong bài này, bạn sẽ làm được:
- Cấu hình thành thạo **Single-Area OSPFv2 (Area 0)** cho IPv4 (cả bằng lệnh `network` wildcard lẫn lệnh trực tiếp trên cổng `ip ospf <pid> area 0`) và **OSPFv3** cho IPv6 (`ipv6 ospf <pid> area 0`).
- Nắm chắc **6 điều kiện bắt buộc để hai Router kết bạn OSPF lên trạng thái `FULL`** và chẩn đoán ngay lý do kẹt ở `INIT`, `2WAY` hay `EXSTART`.
- Hiểu rõ quy tắc **bầu chọn DR / BDR** trên mạng Broadcast (Ethernet), tại sao nên đổi link 2 router sang `point-to-point`, và thứ tự 3 bước chọn **Router ID**.

## 2. Vì sao cần? (Ví dụ thực tế)

Nếu mạng công ty có 15 Router kết nối đan xen nhiều đường dự phòng, viết Static Route bằng tay trên cả 15 Router là cơn ác mộng — chỉ cần thêm 1 chi nhánh mới phải vào sửa cả 15 con! **OSPF (Open Shortest Path First)** là giao thức định tuyến động dạng **Link-State** chuẩn mở (dùng thuật toán Dijkstra **SPF** tính đường ngắn nhất theo băng thông). Các Router tự tìm láng giềng qua gói **Hello**, gửi các mảnh thông tin đường nối gọi là **LSA (Link-State Advertisement)** để ghép thành bản đồ toàn mạng giống hệt nhau gọi là **LSDB (Link-State Database)**, rồi tự tính lại đường đi trong vài giây mỗi khi đứt cáp!

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Thông số mặc định cốt lõi của OSPFv2 & OSPFv3

| Thông số | OSPFv2 (IPv4 — RFC 2328) | OSPFv3 (IPv6 — RFC 5340) |
|---|---|---|
| **Administrative Distance** | **`110`** | **`110`** |
| **IP Protocol Number** | **`89`** (chạy trực tiếp trên IP, không dùng TCP/UDP!) | **`89`** (Next Header = 89) |
| **Multicast AllSPFRouters** | **`224.0.0.5`** | **`FF02::5`** |
| **Multicast AllDRouters** | **`224.0.0.6`** | **`FF02::6`** |
| **Hello / Dead Timer (Broadcast & P2P)** | **`10 giây` / `40 giây`** (`4 × Hello`) | **`10 giây` / `40 giây`** |
| **Reference Bandwidth mặc định** | **`100 Mbps`** (`Cost = 100 Mbps / Interface BW`; lưu ý FastEthernet 100M, 1G, 10G đều bị làm tròn Cost = 1 nếu không tăng `auto-cost reference-bandwidth`!) | **`100 Mbps`** |
| **Process ID (`router ospf 1`)** | Chỉ có ý nghĩa **cục bộ** trên từng Router (R1 chạy PID 1 vẫn kết bạn bình thường với R2 chạy PID 99!) | Cục bộ tương tự |

### 3.3.a — 6 điều kiện bắt buộc để hình thành OSPF Neighbor Adjacency (không gồm xác thực)
1. **Cùng Area ID** (ví dụ đều thuộc `Area 0`).
2. **Khớp Hello timer và Dead timer** (`10s / 40s`).
3. **Cùng Subnet và Subnet Mask** (áp dụng cho OSPFv2 trên mạng Broadcast; OSPFv3 giao tiếp bằng Link-Local `fe80::` nên vẫn kết bạn ngay cả khi khác GUA nhưng cần cùng link).
4. **Router ID (RID) phải DUY NHẤT** (trùng RID hai Router không thể tạo adjacency!).
5. **Khớp MTU** (nếu lệch MTU hai đầu, neighbor kẹt mãi ở trạng thái **`EXSTART / EXCHANGE`**!).
6. **Không bị đánh dấu `passive-interface`** trên cổng nối hai Router (lệnh `passive-interface` chỉ nên bật trên cổng LAN hướng về PC để chặn gửi gói Hello ra mạng người dùng!).

**7 trạng thái thiết lập láng giềng OSPF (theo đúng thứ tự):** `Down` (chưa thấy Hello) → `Init` (đã nhận Hello nhưng chưa thấy RID mình trong gói Hello đối diện) → **`2-Way`** (đã thấy nhau hai chiều; bầu DR/BDR tại đây!) → **`ExStart`** (chọn Master/Slave và kiểm tra MTU) → **`Exchange`** (trao đổi mục lục bản đồ DBD) → `Loading` (xin chi tiết các LSA còn thiếu) → **`Full`** (đồng bộ hoàn toàn bản đồ LSDB!).

### 3.3.b & 3.3.c — Mạng Broadcast (DR/BDR) vs Point-to-Point

Trên mạng **Broadcast** (nhiều Router cùng cắm vào 1 Switch Ethernet) hoặc **NBMA (Non-Broadcast Multi-Access)**, nếu cả 10 Router đều đồng bộ bản đồ trực tiếp đôi-một với nhau sẽ sinh ra hàng chục kết nối thừa (`n(n-1)/2`). Vì vậy OSPF bầu ra 1 "trưởng phòng" là **DR (Designated Router)** và 1 "phó phòng" dự phòng là **BDR (Backup Designated Router)**; các Router còn lại gọi là **DROTHER** chỉ cần đồng bộ `FULL` với DR và BDR (và gửi bản tin cập nhật LSA lên địa chỉ Multicast `224.0.0.6` / `FF02::6`), còn giữa hai DROTHER chỉ dừng ở trạng thái **`2WAY/DROTHER`**! Ngược lại, trên đường dây chỉ nối đúng 2 Router với nhau, đổi sang kiểu **`point-to-point`** sẽ bỏ qua bước bầu DR/BDR cho hội tụ nhanh hơn.

<svg viewBox="0 0 700 185" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="So sánh mạng OSPF Broadcast bầu DR BDR với mạng Point-to-Point không cần DR BDR">
  <style>
    .o-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .o-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .o-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .o-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- Left: Broadcast Segment -->
  <rect x="10" y="12" width="380" height="162" rx="10" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="200" y="34" text-anchor="middle" class="o-t">3.3.c Mạng Broadcast (Ethernet nối Switch)</text>
  <rect x="26" y="48" width="106" height="44" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="79" y="67" text-anchor="middle" class="o-t">R1 (DR)</text>
  <text x="79" y="83" text-anchor="middle" class="o-m">Pri 10 · 1.1.1.1</text>
  <rect x="266" y="48" width="106" height="44" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="319" y="67" text-anchor="middle" class="o-t">R2 (BDR)</text>
  <text x="319" y="83" text-anchor="middle" class="o-o">Pri 5 · 2.2.2.2</text>
  <rect x="140" y="116" width="120" height="44" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="200" y="135" text-anchor="middle" class="o-t">R3 (DROTHER)</text>
  <text x="200" y="151" text-anchor="middle" class="o-s">Pri 0 (không bầu)</text>
  <line x1="132" y1="70" x2="266" y2="70" stroke="var(--brand-accent)" stroke-width="1.8"/>
  <line x1="79" y1="92" x2="170" y2="116" stroke="var(--brand-accent)" stroke-width="1.5"/>
  <line x1="319" y1="92" x2="230" y2="116" stroke="var(--status-ok)" stroke-width="1.5"/>
  <text x="200" y="63" text-anchor="middle" class="o-s">FULL/DR ↔ FULL/BDR</text>
  <!-- Right: Point-to-Point -->
  <rect x="406" y="12" width="284" height="162" rx="10" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="548" y="34" text-anchor="middle" class="o-t">3.3.b Mạng Point-to-Point</text>
  <rect x="424" y="66" width="84" height="44" rx="6" fill="var(--surface-panel)" stroke="var(--brand-accent)"/>
  <text x="466" y="92" text-anchor="middle" class="o-t">R1</text>
  <rect x="588" y="66" width="84" height="44" rx="6" fill="var(--surface-panel)" stroke="var(--brand-accent)"/>
  <text x="630" y="92" text-anchor="middle" class="o-t">R2</text>
  <line x1="508" y1="88" x2="588" y2="88" stroke="var(--status-ok)" stroke-width="2.2"/>
  <text x="548" y="79" text-anchor="middle" class="o-o">FULL/ -</text>
  <text x="548" y="132" text-anchor="middle" class="o-m">ip ospf network point-to-point</text>
  <text x="548" y="150" text-anchor="middle" class="o-s">Bỏ bầu DR/BDR → hội tụ nhanh hơn!</text>
</svg>

- **Quy tắc bầu DR / BDR (chỉ có trên mạng Broadcast / NBMA):**
  1. So **OSPF Interface Priority** (**cao hơn thắng**; mặc định là `1`; dải `0–255`; đặt **`0`** nghĩa là **không bao giờ tham gia bầu DR/BDR**, luôn làm DROTHER!).
  2. Hòa Priority → so **Router ID** (**cao hơn thắng**).
  3. **KHÔNG chiếm quyền (Non-Preemptive):** Nếu DR/BDR đã bầu xong rồi mà sau đó bạn cắm thêm Router mới có Priority `255` vào, nó vẫn chỉ làm DROTHER cho tới khi DR/BDR hiện tại khởi động lại hoặc gõ `clear ip ospf process`!
  4. **Lưu ý trạng thái `2WAY/DROTHER`:** Giữa hai Router cùng là DROTHER với nhau, trạng thái `2WAY/DROTHER` là **hoàn toàn bình thường** (chúng chỉ lên `FULL` với DR và BDR để tránh nhân bản LSA dư thừa!).

### 3.3.d — Thứ tự 3 bước chọn OSPF Router ID (32-bit dạng IPv4)
1. **Ưu tiên 1:** Cấu hình thủ công bằng lệnh `router-id <a.b.c.d>` bên trong `router ospf` (hoặc `ipv6 router ospf`). **Khuyên dùng nhất!**
2. **Ưu tiên 2:** Địa chỉ IPv4 **cao nhất** trong các cổng ảo **Loopback** đang `up/up`.
3. **Ưu tiên 3:** Địa chỉ IPv4 **cao nhất** trong các cổng vật lý đang `up/up`.
*(Chú ý với **OSPFv3**: Router ID vẫn là số 32-bit dạng IPv4! Nếu Router chỉ chạy thuần IPv6 không có địa chỉ IPv4 nào, **bắt buộc phải gõ thủ công `router-id <a.b.c.d>`**, nếu không tiến trình OSPFv3 sẽ không khởi chạy được!)*

## 4. Câu lệnh Cisco IOS cho cả OSPFv2 & OSPFv3 + Giải thích output

```cisco
! === A. Cấu hình Single-Area OSPFv2 (IPv4) ===
R1(config)# router ospf 1
R1(config-router)# router-id 1.1.1.1
R1(config-router)# passive-interface gigabitEthernet 0/0
! Cách 1 (dùng lệnh network + Wildcard Mask: đảo ngược Subnet Mask = 255.255.255.255 - 255.255.255.0 = 0.0.0.255; chi tiết ở bài 4.6):
R1(config-router)# network 192.168.10.0 0.0.0.255 area 0
R1(config-router)# exit
! Cách 2 (bật trực tiếp trên interface — gọn, chính xác, khuyên dùng!):
R1(config)# interface gigabitEthernet 0/1
R1(config-if)# ip ospf 1 area 0
R1(config-if)# ip ospf network point-to-point
! (Nếu là mạng Broadcast muốn ép làm DR: ip ospf priority 10)
R1(config-if)# exit

! === B. Cấu hình Single-Area OSPFv3 (IPv6) ===
R1(config)# ipv6 unicast-routing
R1(config)# ipv6 router ospf 1
R1(config-rtr)# router-id 1.1.1.1
R1(config-rtr)# passive-interface gigabitEthernet 0/0
R1(config-rtr)# exit
R1(config)# interface gigabitEthernet 0/0
R1(config-if)# ipv6 ospf 1 area 0
R1(config)# interface gigabitEthernet 0/1
R1(config-if)# ipv6 ospf 1 area 0
R1(config-if)# ipv6 ospf network point-to-point
```

**Kiểm tra láng giềng OSPFv2 & OSPFv3 (`Privileged EXEC`):**

```cisco
R1# show ip ospf neighbor
R1# show ipv6 ospf neighbor
```

Output mẫu:

```ios-output
R1# show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           0   FULL/  -        00:00:36    10.0.12.2       GigabitEthernet0/1
3.3.3.3           1   FULL/DR         00:00:34    10.0.13.3       GigabitEthernet0/2

R1# show ipv6 ospf neighbor

OSPFv3 Router with ID (1.1.1.1) (Process ID 1)
Neighbor ID     Pri   State           Dead Time   Interface ID    Interface
2.2.2.2           0   FULL/  -        00:00:35    4               GigabitEthernet0/1
```

Giải thích từng cột:
- `Neighbor ID`: Router ID của hàng xóm (`2.2.2.2`, `3.3.3.3`).
- `State`: `FULL/ -` (dấu gạch `-` nghĩa là mạng **Point-to-Point** không bầu DR/BDR!); `FULL/DR` nghĩa là mạng Broadcast và hàng xóm `3.3.3.3` đang giữ vai trò **DR**.
- `Dead Time`: đếm ngược từ `00:00:40` (thường nằm giữa `30–40s` do cứ 10s nhận gói Hello lại reset về 40s).
- Trong `show ipv6 ospf neighbor`, cột thứ 5 là **`Interface ID`** (mã số định danh cổng dạng số nguyên 32-bit của Router hàng xóm, ví dụ `4`) chứ không in trực tiếp địa chỉ IPv6; để xem địa chỉ **Link-Local (`FE80::2`)** mà OSPFv3 dùng giao tiếp láng giềng và làm Next-Hop, bạn chạy **`show ipv6 ospf neighbor detail`** hoặc **`show ipv6 route ospf`**!

### Tinh chỉnh OSPF Cost & Quảng bá Default Route (IOS XE)

Mặc định Cisco IOS XE dùng **Reference Bandwidth = `100 Mbps`** (`Cost = 100 Mbps / Interface BW`, kết quả `< 1` đều bị làm tròn thành `1`), khiến cổng FastEthernet `100 Mbps`, Gigabit `1 Gbps` và `10 Gbps` đều có **cùng `Cost = 1`**! Để OSPF phân biệt chính xác tốc độ liên kết, chỉnh theo 3 kỹ thuật sau:

```cisco
! 1) Nâng Reference Bandwidth trong mode router (vd: 10000 Mbps = 10 Gbps)
!    CẢNH BÁO: BẮT BUỘC đặt CÙNG MỘT GIÁ TRỊ trên TẤT CẢ Router trong miền OSPF!
R1(config)# router ospf 1
R1(config-router)# auto-cost reference-bandwidth 10000
% OSPF: Reference bandwidth is changed.
        Please ensure reference bandwidth is consistent across all routers.
R1(config-router)# default-information originate
! (Hoặc dùng `default-information originate always` để ép quảng bá 0.0.0.0/0 ngay cả khi R1 chưa có sẵn default route trong bảng định tuyến)
R1(config-router)# exit

! Tương tự cho OSPFv3 (IPv6) trong mode ipv6 router ospf:
R1(config)# ipv6 router ospf 1
R1(config-rtr)# auto-cost reference-bandwidth 10000
R1(config-rtr)# default-information originate
R1(config-rtr)# exit

! 2) Ghi đè Cost thủ công trên từng cổng cụ thể trong mode interface (dải 1–65535)
!    Cách này ưu tiên cao hơn auto-cost và chỉ ảnh hưởng cục bộ lên cổng đó:
R1(config)# interface gigabitEthernet 0/1
R1(config-if)# ip ospf cost 25
R1(config-if)# ipv6 ospf cost 25
R1(config-if)# exit
```

- **`auto-cost reference-bandwidth <Mbps>`:** Nếu chỉ nâng lên `10000` trên `R1` mà quên đổi trên `R2`, `R1` tính cổng 1G có `Cost = 10` còn `R2` vẫn tính `Cost = 1` → gây chọn đường bất đối xứng (suboptimal/asymmetric routing). Với mạng có đường `10 Gbps`, đặt `10000` giúp `10G = Cost 1`, `1G = Cost 10`, `100M = Cost 100`.
- **`ip ospf cost <1-65535>` / `ipv6 ospf cost <1-65535>`:** Dùng khi muốn ép lưu lượng ưu tiên đường chính hoặc né một đường WAN phụ mà không phải sửa băng thông `bandwidth` của cổng (vì sửa `bandwidth` còn ảnh hưởng tới QoS và SNMP).
- **`default-information originate` vs `always`:** Không có `always`, Router chỉ phát tán tuyến mặc định `0.0.0.0/0` (hoặc `::/0`) dạng **`O*E2`** vào OSPF khi chính nó **đã có sẵn** một default route hợp lệ trong bảng định tuyến (an toàn hơn — tự ngừng quảng bá nếu đường ra ISP đứt!). Thêm `always` sẽ luôn phát tán default route bất kể bảng định tuyến cục bộ có sẵn hay không.

**Kiểm chứng Cost và Default Route (`Privileged EXEC`):**

```cisco
R1# show ip ospf interface gigabitEthernet 0/1
R2# show ip route ospf | include 0.0.0.0
```

Output mẫu:

```ios-output
R1# show ip ospf interface gigabitEthernet 0/1
GigabitEthernet0/1 is up, line protocol is up
  Internet Address 10.0.12.1/30, Area 0, Attached via Interface Enable
  Process ID 1, Router ID 1.1.1.1, Network Type POINT_TO_POINT, Cost: 25
  Topology-MTID    Cost    Disabled    Shutdown      Topology Name
        0           25        no          no            Base
  Transmit Delay is 1 sec, State POINT_TO_POINT
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5

R2# show ip route ospf | include 0.0.0.0
O*E2  0.0.0.0/0 [110/1] via 10.0.12.1, 00:02:18, GigabitEthernet0/1
```

Giải thích nhanh:
- `Network Type POINT_TO_POINT, Cost: 25`: xác nhận lệnh `ip ospf cost 25` trên `Gi0/1` đã ghi đè `Cost: 10` (tính từ `10000 Mbps / 1000 Mbps`). Nếu chưa chỉnh tay trên cổng, dòng này sẽ hiển thị `Cost: 10`.
- `O*E2  0.0.0.0/0 [110/1]`: ký hiệu `O*E2` khẳng định `R2` đã nhận tuyến mặc định quảng bá qua `default-information originate` từ `R1` với AD `110` và External Type-2 metric mặc định là `1`.

## 5. Lab thực hành (Packet Tracer + Wireshark)

**Topology:** 3 Router `2911` (`R1`, `R2`, `R3`) cùng nối vào 1 Switch `2960` trên mạng Broadcast `10.0.0.0/24` (`2001:db8:0::/64`), và `R1` nối trực tiếp sang `R4` qua dây chéo trên mạng `10.0.14.0/30` (`2001:db8:14::/64`).
1. Bật cả **OSPFv2** và **OSPFv3** (Area 0) với Router ID lần lượt `1.1.1.1`, `2.2.2.2`, `3.3.3.3`, `4.4.4.4`.
2. Trên đoạn Broadcast `R1–R2–R3`: đặt `ip ospf priority 10` trên `R1`, `ip ospf priority 5` trên `R2`, và `ip ospf priority 0` trên `R3` → chạy `clear ip ospf process` rồi xác nhận bằng `show ip ospf neighbor` (`R1 = DR`, `R2 = BDR`, `R3 = DROTHER`).
3. Trên link `R1–R4`: cấu hình `ip ospf network point-to-point` & `ipv6 ospf network point-to-point` ở **cả hai đầu** → kiểm tra `show ip ospf neighbor` chuyển sang `FULL/ -`.
4. Kiểm tra bảng định tuyến bằng `show ip route ospf` và `show ipv6 route ospf`.

## 6. Lỗi hay gặp và cách troubleshoot

1. **Một đầu đặt `point-to-point`, đầu kia quên để mặc định `broadcast`:** Hai Router vẫn lên `FULL` (vì cùng timer 10s/40s!), **NHƯNG KHÔNG HỀ cài tuyến OSPF vào bảng định tuyến** vì sai loại LSA giữa mạng có DR và mạng P2P! Luôn kiểm tra `show ip ospf interface brief` ở cả 2 đầu.
2. **Đổi `router-id` nhưng `show ip ospf` vẫn hiện RID cũ:** OSPF chỉ nhận RID mới sau khi chạy **`clear ip ospf process`** (hoặc `clear ipv6 ospf process` / reload router)!
3. **Neighbor kẹt mãi ở `EXSTART/EXCHANGE`:** Gần như chắc chắn là **lệch MTU** giữa hai đầu (kiểm tra `show interfaces | include MTU`).
4. **Cấu hình `passive-interface default` nhưng quên `no passive-interface <cổng nối router>`:** Mọi cổng đều ngừng gửi Hello nên mất sạch neighbor!

## 7. Bài tập

Hoàn thành 4 câu trắc nghiệm OSPFv2/OSPFv3, 1 bài troubleshooting lệch OSPF Network Type, 1 bài điền lệnh cấu hình Single-Area OSPFv2 và 2 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **OSPF** có AD = **`110`**, chạy trực tiếp trên IP Protocol **`89`**, dùng Multicast `224.0.0.5/6` (OSPFv2) và `FF02::5/6` (OSPFv3); timer mặc định Broadcast & P2P là **`10s / 40s`**.
2. Điều kiện kết bạn Neighbor (Area 0): khớp **Area ID, Hello/Dead timer, Subnet/Mask, MTU, khác RID, không passive**.
3. **Router ID (32-bit)** ưu tiên: `router-id` thủ công > Loopback IPv4 cao nhất > cổng vật lý IPv4 cao nhất (bắt buộc cấu hình tay trên Router thuần IPv6!).
4. Bầu **DR/BDR** (chỉ trên Broadcast, không chiếm quyền): Priority cao nhất (`1` mặc định, `0` = không tham gia) → RID cao nhất; `2WAY/DROTHER` giữa hai DROTHER là bình thường.
5. Link chỉ có 2 Router nên đặt **`ip ospf network point-to-point`** (cả 2 đầu!) để bỏ qua bầu DR/BDR (`FULL/ -`).

## 9. Nguồn tham khảo

- IETF RFC 2328 — *OSPF Version 2*: [datatracker.ietf.org/doc/html/rfc2328](https://datatracker.ietf.org/doc/html/rfc2328)
- IETF RFC 5340 — *OSPF for IPv6 (OSPFv3)*: [datatracker.ietf.org/doc/html/rfc5340](https://datatracker.ietf.org/doc/html/rfc5340)
- Cisco IOS IP Routing: OSPF Configuration Guide — *Configuring OSPF (v2 & v3)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/iproute_ospf/configuration/15-mt/iro-15-mt-book/iro-cfg.html)
- Cisco IOS IP Routing: OSPF Command Reference — *auto-cost reference-bandwidth, ip ospf cost & default-information originate*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/iproute_ospf/command/iro-cr-book/ospf-a1.html)
- Cisco — *OSPF Design Guide (OSPF Cost & Reference Bandwidth)*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/7039-1.html)
