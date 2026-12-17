---
title: "Địa chỉ IP, Subnet Mask & Default Gateway"
objectiveCode: "0.4"
objectiveTitleEn: "Foundations – IPv4 Basics, Subnet Mask, Default Gateway, and Routing Logic"
domainId: "stage-0"
order: 4
summary: "Hiểu cấu trúc địa chỉ IPv4 32-bit, cách Subnet Mask tách Network ID và Host ID, cùng cơ chế Default Gateway khi gửi gói tin ra ngoài mạng LAN."
estimatedMinutes: 40
labTools: ["Packet Tracer", "Host CLI"]
keyTerms: ["IPv4", "Subnet Mask", "CIDR", "Network ID", "Broadcast Address", "Default Gateway"]
---

## 1. Mục tiêu bài học & Học xong làm được gì

Bài này thuộc **Giai đoạn 0 – Nền tảng**, xây cầu nối trực tiếp sang **1.3 (IPv4 Subnetting)** và **3.1 (IP Routing)**.

Học xong bài này, bạn sẽ làm được:
- Phân biệt phần **Network** (tên đường phố) và phần **Host** (số nhà) trong địa chỉ IPv4 dựa vào **Subnet Mask** hoặc ký hiệu **CIDR** (như `/24`).
- Xác định 2 địa chỉ không bao giờ được gán cho máy tính trong một subnet: **Network ID** (đầu dải) và **Broadcast Address** (cuối dải).
- Giải thích rành mạch cách máy tính quyết định: *"Đích nằm cùng mạng (ARP thẳng cho đích) hay khác mạng (ARP cho Default Gateway)?"*.

## 2. Vì sao cần? (Ví dụ thực tế)

Địa chỉ MAC ở bài 0.3 giống như **số Căn cước công dân** — duy nhất trên toàn thế giới nhưng không chứa thông tin địa lý (nhìn MAC bạn không biết thiết bị ở Hà Nội hay TP.HCM). Nếu Internet chỉ dùng MAC, mỗi Router sẽ phải lưu bảng gồm hàng chục tỷ thiết bị!

Ngược lại, địa chỉ **IP (Internet Protocol)** có tính phân cấp giống **địa chỉ bưu chính** (`Quận/Phường` = Network ID, `Số nhà` = Host ID). Nhờ đó Router chỉ cần biết đường tới từng khu vực mạng (Network) mà không cần biết từng chiếc điện thoại bên trong.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Cấu trúc IPv4 và phép toán AND với Subnet Mask

Một địa chỉ **IPv4** gồm **32 bit** chia làm 4 octet (`0–255`). Bản thân con số `192.168.10.25` đứng một mình **chưa cho biết ranh giới mạng ở đâu** — nó luôn phải đi kèm **Subnet Mask** (ví dụ `255.255.255.0`, viết gọn theo chuẩn **CIDR – Classless Inter-Domain Routing** là `/24`):

- Bit `1` trong Subnet Mask đánh dấu phần **Network ID** (tất cả thiết bị cùng mạng phải giống hệt nhau ở phần này).
- Bit `0` trong Subnet Mask đánh dấu phần **Host ID** (mỗi thiết bị trong mạng phải mang một giá trị khác nhau).

**Phép toán Bitwise AND là gì?** Để tìm Network ID, máy tính so từng cặp bit giữa địa chỉ IP và Subnet Mask theo quy tắc rất đơn giản: **chỉ khi CẢ HAI bit đều là `1` thì kết quả mới là `1`** (`1 AND 1 = 1`); mọi trường hợp có ít nhất một bit `0` đều ra `0`.
*Ví dụ nhanh 1 octet:* Host `.25` (`00011001`) AND với Mask `.0` (`00000000`) = `00000000` (`0`); còn `.192` (`11000000`) AND với Mask `.255` (`11111111`) = `11000000` (`192`). Nhờ đó `192.168.10.25` AND `255.255.255.0` cho ra ngay Network ID `192.168.10.0`!

**Hai địa chỉ đặc biệt trong mọi subnet:**
1. **Network ID (Địa chỉ mạng):** Toàn bộ bit phần Host bằng `0` (ví dụ `192.168.10.0/24`) — dùng để định danh cả mạng trong bảng định tuyến, không gán cho PC.
2. **Directed Broadcast Address:** Toàn bộ bit phần Host bằng `1` (ví dụ `192.168.10.255/24`) — gửi tới mọi thiết bị trong subnet đó, không gán cho PC.
3. **Host khả dụng:** Từ `Network ID + 1` đến `Broadcast - 1` (`192.168.10.1` đến `192.168.10.254` → tổng `2^8 - 2 = 254` địa chỉ).

### Tư duy Same Subnet vs Different Subnet (Vai trò Default Gateway)

<svg viewBox="0 0 700 200" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ hai mạng LAN kết nối qua Router R1 làm Default Gateway">
  <style>
    .t1 { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .t2 { font: 600 11px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .t3 { font: 500 11px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- LAN A box -->
  <rect x="14" y="14" width="246" height="170" rx="10" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="137" y="34" text-anchor="middle" class="t1">LAN A: 192.168.10.0/24</text>
  <rect x="34" y="52" width="110" height="54" rx="7" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="89" y="74" text-anchor="middle" class="t1">PC-A</text>
  <text x="89" y="92" text-anchor="middle" class="t2">192.168.10.10</text>
  <text x="89" y="126" text-anchor="middle" class="t3">GW: 192.168.10.1</text>
  <rect x="174" y="64" width="68" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="208" y="85" text-anchor="middle" class="t1">SW1</text>
  <line x1="144" y1="80" x2="174" y2="80" stroke="var(--text-muted)" stroke-width="2"/>

  <!-- Router center -->
  <circle cx="350" cy="81" r="34" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="2"/>
  <text x="350" y="78" text-anchor="middle" class="t1">Router R1</text>
  <text x="350" y="94" text-anchor="middle" class="t2">L3 Routing</text>

  <!-- Links to Router -->
  <line x1="242" y1="81" x2="316" y2="81" stroke="var(--brand-accent)" stroke-width="2.5"/>
  <text x="279" y="71" text-anchor="middle" class="t3">G0/0</text>
  <text x="279" y="100" text-anchor="middle" class="t2">.10.1</text>

  <line x1="384" y1="81" x2="458" y2="81" stroke="var(--brand-accent)" stroke-width="2.5"/>
  <text x="421" y="71" text-anchor="middle" class="t3">G0/1</text>
  <text x="421" y="100" text-anchor="middle" class="t2">.20.1</text>

  <!-- LAN B box -->
  <rect x="440" y="14" width="246" height="170" rx="10" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="563" y="34" text-anchor="middle" class="t1">LAN B: 192.168.20.0/24</text>
  <rect x="458" y="64" width="68" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="492" y="85" text-anchor="middle" class="t1">SW2</text>
  <rect x="556" y="52" width="110" height="54" rx="7" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="611" y="74" text-anchor="middle" class="t1">PC-B</text>
  <text x="611" y="92" text-anchor="middle" class="t2">192.168.20.20</text>
  <text x="611" y="126" text-anchor="middle" class="t3">GW: 192.168.20.1</text>
  <line x1="526" y1="80" x2="556" y2="80" stroke="var(--text-muted)" stroke-width="2"/>

  <text x="350" y="156" text-anchor="middle" class="t3">PC-A gửi tới .20.20 → khác mạng → Dst IP = 192.168.20.20, nhưng Dst MAC = MAC của R1 G0/0!</text>
</svg>

Hãy theo dõi từng bước khi **PC-A (`192.168.10.10/24`)** ping **PC-B (`192.168.20.20/24`)**:
1. PC-A lấy IP đích `192.168.20.20` AND với mask `/24` của chính nó → ra mạng `192.168.20.0`, **khác** mạng `192.168.10.0` của PC-A.
2. PC-A hiểu rằng không thể gửi trực tiếp ở Layer 2 được; nó phải nhờ **Default Gateway** (`192.168.10.1`, tức cổng `G0/0` của R1).
3. PC-A gửi **ARP Request hỏi MAC của `192.168.10.1`** (chú ý: **không hỏi MAC của PC-B**, vì ARP là broadcast không đi qua được Router!).
4. PC-A đóng gói Packet có `Src IP = 192.168.10.10`, `Dst IP = 192.168.20.20`, còn Ethernet Frame có `Dst MAC = MAC của R1 G0/0`.
5. R1 nhận frame ở `G0/0`, bóc lớp Ethernet cũ, tra bảng định tuyến thấy mạng `192.168.20.0/24` gắn trực tiếp ở `G0/1`, ARP tìm MAC của `PC-B`, rồi bọc lớp Ethernet mới (`Src MAC = R1 G0/1`, `Dst MAC = PC-B`) và gửi sang LAN B!

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

Gán địa chỉ IPv4 và bật cổng trên Router Cisco (`Global Config` → `Interface Config`):

```cisco
R1# configure terminal
R1(config)# interface gigabitEthernet 0/0
R1(config-if)# description LAN-A-Gateway
R1(config-if)# ip address 192.168.10.1 255.255.255.0
R1(config-if)# no shutdown
R1(config-if)# exit
R1(config)# interface gigabitEthernet 0/1
R1(config-if)# description LAN-B-Gateway
R1(config-if)# ip address 192.168.20.1 255.255.255.0
R1(config-if)# no shutdown
R1(config-if)# end
```

Kiểm tra nhanh trạng thái cổng và IP ở **Privileged EXEC (`R1#`)**:

```cisco
R1# show ip interface brief
```

Output mẫu:

```ios-output
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     192.168.10.1    YES manual up                    up
GigabitEthernet0/1     192.168.20.1    YES manual up                    up
Vlan1                  unassigned      YES unset  administratively down down
```

Giải thích từng cột:
- `IP-Address`: địa chỉ IPv4 gắn trên interface (lệnh `show ip interface brief` không hiện Subnet Mask — muốn xem mask phải dùng `show interfaces` hoặc `show ip interface g0/0`).
- `Method`: `manual` nghĩa là cấu hình tĩnh bằng tay (nếu nhận tự động qua DHCP sẽ hiện `DHCP`).
- `Status` (Layer 1): `up` nghĩa là cổng đang bật và có tín hiệu vật lý; `administratively down` nghĩa là quản trị viên chưa gõ `no shutdown` (cổng Router Cisco mặc định bị `shutdown`!).
- `Protocol` (Layer 2): `up` nghĩa là lớp Data Link đang hoạt động bình thường.
- `Vlan1`: giao diện quản trị ảo mặc định có sẵn trên một số mẫu Router/Switch (khi chưa dùng tới sẽ để `unassigned` và `administratively down`).

## 5. Lab thực hành (Cisco Packet Tracer)

**Topology:** Đúng như sơ đồ ở mục 3: `PC-A` ↔ `SW1 (2960)` ↔ `R1 (2911, G0/0)` | `R1 (G0/1)` ↔ `SW2 (2960)` ↔ `PC-B`.

**Đề bài & Kiểm chứng:**
1. Nối tất cả thiết bị bằng cáp **Copper Straight-Through**.
2. Cấu hình IP cho `R1` theo đúng đoạn lệnh ở mục 4.
3. Gán IP cho `PC-A`: IP `192.168.10.10`, Mask `255.255.255.0`, **nhưng cố tình để trống Default Gateway**. Gán đủ IP + Gateway `192.168.20.1` cho `PC-B`.
4. Từ `PC-A`:
   - Gõ `ping 192.168.10.1` → **Thành công** (vì cùng subnet `192.168.10.0/24`, không cần gateway!).
   - Gõ `ping 192.168.20.20` → **Thất bại** (PC-A không biết gửi gói tin ra khỏi mạng bằng đường nào).
5. Điền Default Gateway `192.168.10.1` cho `PC-A`, ping lại `192.168.20.20` → gói đầu có thể `Request timed out` (trong lúc R1 đang chạy ARP tìm PC-B), 3 gói sau `Reply from 192.168.20.20` thành công!
6. Trên `R1` gõ `show ip route connected` để thấy 2 tuyến **`C` (Connected — mạng gắn trực tiếp)** là `192.168.10.0/24` và `192.168.20.0/24`, cùng 2 tuyến **`L` (Local — đúng địa chỉ `/32` của chính cổng Router)** là `192.168.10.1/32` và `192.168.20.1/32`.

## 6. Lỗi hay gặp và cách troubleshoot

- **Quên lệnh `no shutdown` trên cổng Router:** Cổng Switch Cisco mặc định bật (`up`), nhưng cổng Router Cisco mặc định **tắt (`administratively down`)**. Luôn kiểm tra cột `Status` trong `show ip interface brief`.
- **Gán Default Gateway nằm khác subnet với máy tính:** Ví dụ PC-A có IP `192.168.10.10/24` nhưng gõ nhầm Gateway là `192.168.20.1` → PC-A không bao giờ gửi ARP tới được Gateway này! Default Gateway **bắt buộc phải nằm cùng subnet** với máy trạm.
- **Đặt nhầm Network ID hoặc Broadcast làm IP cho cổng Router:** Cisco IOS sẽ báo lỗi ngay: `% Bad mask /24 for address 192.168.10.0` hoặc `Bad mask` cho `.255`.

## 7. Bài tập

Hoàn thành trắc nghiệm, bài troubleshoot `show ip interface brief` và bài điền lệnh cấu hình cổng Router ở khung bên dưới.

## 8. Tóm tắt 5 dòng

1. **IPv4** dài 32 bit; **Subnet Mask** (hay tiền tố CIDR như `/24`) tách IP thành phần **Network** (bit 1) và **Host** (bit 0).
2. Mọi subnet đều dành riêng địa chỉ đầu làm **Network ID** và địa chỉ cuối làm **Broadcast** → số host khả dụng = `2^h - 2`.
3. Khi gửi gói tin tới IP **cùng subnet**, máy trạm ARP thẳng cho IP đích; khi **khác subnet**, máy trạm ARP cho **Default Gateway**.
4. **Default Gateway** phải nằm trong cùng subnet với máy trạm.
5. Trên Router Cisco, cổng mặc định bị `administratively down` — cần `ip address <ip> <mask>` và `no shutdown`, kiểm tra bằng `show ip interface brief`.

## 9. Nguồn tham khảo

- IETF RFC 791 — *Internet Protocol (IPv4)*: [datatracker.ietf.org/doc/html/rfc791](https://datatracker.ietf.org/doc/html/rfc791)
- IETF RFC 4632 — *Classless Inter-Domain Routing (CIDR)*: [datatracker.ietf.org/doc/html/rfc4632](https://datatracker.ietf.org/doc/html/rfc4632)
- Cisco IOS Interface and Hardware Component Command Reference — *show ip interface brief*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/command/ir-cr-book.html)
- Wendell Odom — *CCNA 200-301 Official Cert Guide, Vol. 1* (Cisco Press)
