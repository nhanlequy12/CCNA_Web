---
title: "Ethernet, địa chỉ MAC, ARP và cơ chế chuyển mạch"
objectiveCode: "0.3"
objectiveTitleEn: "Foundations – Ethernet Frame, MAC Address, ARP, and Switch Learning"
domainId: "stage-0"
order: 3
summary: "Hiểu cấu trúc Ethernet II frame, địa chỉ MAC 48-bit, cách ARP tìm MAC từ IPv4 và 3 hành động cốt lõi của Switch (Learn, Flood, Forward)."
estimatedMinutes: 45
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["Ethernet II Frame", "MAC Address", "OUI", "ARP", "MAC Address Table", "Unknown Unicast Flooding"]
---

## 1. Mục tiêu bài học & Học xong làm được gì

Bài này thuộc **Giai đoạn 0 – Nền tảng**, chuẩn bị trực tiếp cho toàn bộ **Domain 2 (Switching)** và **Domain 1.6 / 1.7**.

Học xong bài này, bạn sẽ làm được:
- Đọc hiểu từng trường trong **Ethernet II Frame** (Destination MAC, Source MAC, EtherType, Payload, FCS).
- Phân biệt địa chỉ **MAC Unicast** (*gửi 1-tới-1*), **Broadcast (`FF:FF:FF:FF:FF:FF`)** (*gửi 1-tới-tất-cả trong LAN*) và **Multicast** (*gửi 1-tới-nhóm thiết bị đăng ký*).
- Trình bày chính xác cơ chế **ARP (Address Resolution Protocol)** khi hai máy trong cùng mạng LAN giao tiếp lần đầu.
- Giải thích cách Switch xây dựng **MAC Address Table** (còn gọi là **bảng CAM** — *Content Addressable Memory, bộ nhớ tra cứu phần cứng siêu tốc*) và phân biệt 3 hành động **Forward, Flood, Filter**.

## 2. Vì sao cần? (Ví dụ thực tế)

Trong mạng văn phòng có 50 máy tính cắm vào một Cisco Switch Catalyst 2960. Khi PC-A muốn gửi file cho PC-B (cùng mạng), tại sao Switch biết chính xác phải đẩy gói tin ra cổng `Fa0/12` thay vì gửi bừa ra cả 49 cổng còn lại? Và nếu PC-A chỉ biết IP của PC-B (`192.168.1.20`) mà chưa biết MAC của PC-B, nó lấy MAC ở đâu ra để đóng khung Ethernet?

Câu trả lời nằm ở hai cơ chế nền tảng: **ARP** và **Switch MAC Learning**.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Cấu trúc Ethernet II Frame (IEEE 802.3)

Một khung Ethernet tiêu chuẩn mang payload từ **46 đến 1500 byte** (gọi là **MTU – Maximum Transmission Unit = 1500 byte**). Tính cả 14 byte Header (Dst MAC 6 + Src MAC 6 + Type 2) và 4 byte FCS Trailer, kích thước khung Ethernet bình thường nằm trong khoảng **64 đến 1518 byte** (hoặc tối đa 1522 byte khi có thêm **thẻ VLAN 802.1Q** dài 4 byte dùng để đánh dấu số VLAN giữa các Switch). Phần **Preamble + SFD** (8 byte đầu trên dây vật lý) dùng để đồng bộ xung nhịp và báo điểm bắt đầu của frame, không tính vào kích thước 64–1518 byte.

<svg viewBox="0 0 700 110" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Cấu trúc khung Ethernet II Frame">
  <style>
    .f-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .f-s { font: 600 11px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .f-m { font: 500 11px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="8" y="18" width="96" height="62" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="56" y="42" text-anchor="middle" class="f-t">Preamble + SFD</text>
  <text x="56" y="64" text-anchor="middle" class="f-m">7 + 1 bytes</text>

  <rect x="108" y="18" width="114" height="62" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="165" y="42" text-anchor="middle" class="f-t">Dst MAC</text>
  <text x="165" y="64" text-anchor="middle" class="f-s">6 bytes (48b)</text>

  <rect x="226" y="18" width="114" height="62" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="283" y="42" text-anchor="middle" class="f-t">Src MAC</text>
  <text x="283" y="64" text-anchor="middle" class="f-s">6 bytes (48b)</text>

  <rect x="344" y="18" width="84" height="62" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="386" y="42" text-anchor="middle" class="f-t">EtherType</text>
  <text x="386" y="64" text-anchor="middle" class="f-s">2 bytes</text>

  <rect x="432" y="18" width="174" height="62" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="519" y="42" text-anchor="middle" class="f-t">Payload (IP Packet)</text>
  <text x="519" y="64" text-anchor="middle" class="f-m">46 – 1500 bytes</text>

  <rect x="610" y="18" width="82" height="62" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="651" y="42" text-anchor="middle" class="f-t">FCS (CRC)</text>
  <text x="651" y="64" text-anchor="middle" class="f-m">4 bytes</text>

  <text x="386" y="99" text-anchor="middle" class="f-m">EtherType tiêu biểu: 0x0800 = IPv4 · 0x0806 = ARP · 0x86DD = IPv6</text>
</svg>

### Địa chỉ MAC (Media Access Control)
- Dài **48 bit = 6 byte = 12 ký tự Hex**, ghi theo kiểu Cisco là 3 nhóm 4 ký tự cách dấu chấm (`000c.29ab.1234`), trên Windows/Linux hay ghi `00-0C-29-AB-12-34` hoặc `00:0c:29:ab:12:34`.
- **24 bit đầu là OUI (Organizationally Unique Identifier):** mã hãng sản xuất do IEEE cấp phát.
- **24 bit sau là NIC Specific:** số định danh riêng của từng card mạng.
- **Broadcast MAC:** `FFFF.FFFF.FFFF` — gửi tới tất cả thiết bị trong cùng **Broadcast Domain** (*miền quảng bá — toàn bộ thiết bị trong cùng một mạng LAN/VLAN không bị ngăn bởi Router*).

### Giao thức ARP (Address Resolution Protocol — RFC 826)
Khi PC-A (`192.168.1.10`) muốn gửi gói tin cho PC-B (`192.168.1.20`) trong cùng mạng LAN:
1. PC-A kiểm tra **ARP Cache** trong RAM xem đã có cặp `192.168.1.20 → MAC` chưa.
2. Nếu chưa có, PC-A gửi gói **ARP Request** (đích Layer 2 là **Broadcast `FFFF.FFFF.FFFF`**): *"Ai có IP `192.168.1.20`? Hãy báo MAC cho `192.168.1.10` (MAC AAAA)"*.
3. Switch nhận frame broadcast → **nhân bản (flood)** ra mọi cổng trừ cổng nhận vào.
4. Mọi máy khác thấy không đúng IP của mình nên bỏ qua. Riêng PC-B khớp IP sẽ trả lời bằng gói **ARP Reply** (gửi **Unicast** thẳng về MAC AAAA): *"Tôi là `192.168.1.20`, MAC của tôi là BBBB"*.
5. Cả hai máy lưu thông tin vào bảng ARP Cache (trên Cisco IOS mặc định hết hạn sau **4 giờ = 14.400 giây**; trên Windows/Linux thường vài chục giây đến vài phút).

### Cơ chế học & chuyển tiếp của Switch Layer 2
Mỗi khi một frame đi vào một cổng Switch:
1. **Learn (Học):** Switch luôn nhìn vào **Source MAC** của frame đến và ghi vào **MAC Address Table** cặp `(VLAN, Source MAC, Cổng vào)`. Thời gian sống mặc định (*aging timer*) của mục động trên Cisco Catalyst là **300 giây (5 phút)**.
2. **Lookup & Forward / Flood (Tra cứu & Chuyển tiếp):** Switch nhìn vào **Destination MAC**:
   - Nếu là **Broadcast (`FFFF.FFFF.FFFF`)** hoặc **Unknown Unicast** (MAC đích chưa có trong bảng): Switch **Flood** ra tất cả các cổng khác trong cùng VLAN (trừ cổng vừa nhận frame).
   - Nếu là **Known Unicast** (đã có trong bảng): Switch **Forward** chính xác ra duy nhất 1 cổng đích. Nếu MAC đích lại nằm trên chính cổng vừa nhận vào, Switch **Filter (Drop)** frame đó.

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

**Mode thực thi:** Privileged EXEC (`Switch#`) — cũng có thể chạy từ User EXEC (`Switch>`). *(Nếu bạn chưa quen các chế độ dấu nhắc `>` / `#` của Cisco IOS, đừng lo — bài 0.6 sẽ dạy chi tiết cách thao tác CLI!)*

```cisco
Switch# show mac address-table dynamic
```

Output mẫu trên Cisco Catalyst IOS:

```ios-output
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
   1    0050.7966.6801    DYNAMIC     Fa0/1
   1    0050.7966.6802    DYNAMIC     Fa0/2
Total Mac Addresses for this criterion: 2
```

Giải thích từng cột:
- `Vlan`: số VLAN nơi địa chỉ MAC được học (mặc định toàn bộ cổng mới khởi động nằm ở VLAN `1`).
- `Mac Address`: địa chỉ MAC 48-bit của thiết bị gửi frame (viết dạng `xxxx.xxxx.xxxx`).
- `Type`: `DYNAMIC` nghĩa là Switch tự học từ lưu lượng đi qua và sẽ tự xóa sau 300 giây không hoạt động (khác với `STATIC` do quản trị viên cấu hình cố định hoặc MAC nội bộ của Switch).
- `Ports`: cổng vật lý (hoặc **Port-Channel** — cổng gộp nhiều dây vật lý làm một, học ở Domain 2) nối tới thiết bị mang địa chỉ MAC đó.

Xem bảng ARP trên Cisco IOS (`Privileged EXEC`) hoặc trên Windows/Linux:

```cisco
Router# show ip arp
```

```ios-output
Protocol  Address          Age (min)  Hardware Addr   Type   Interface
Internet  192.168.1.1             -   000c.2911.aa01  ARPA   GigabitEthernet0/0
Internet  192.168.1.10            4   0050.7966.6801  ARPA   GigabitEthernet0/0
```

Giải thích:
- `Age (min)`: dấu `-` nghĩa là chính địa chỉ IP của cổng Router đó (không bao giờ hết hạn); số `4` nghĩa là mục ARP đã được học cách đây 4 phút.
- `ARPA`: kiểu đóng gói Ethernet II tiêu chuẩn.

## 5. Lab thực hành (Cisco Packet Tracer + Wireshark)

**Topology:** 1 Switch `2960-24TT` nối với 3 máy tính `PC0` (`Fa0/1`), `PC1` (`Fa0/2`), `PC2` (`Fa0/3`) bằng cáp **Copper Straight-Through**.

**Đề bài:**
1. Gán IP tĩnh trên cùng mạng `/24`: `PC0 = 192.168.1.10`, `PC1 = 192.168.1.20`, `PC2 = 192.168.1.30` (Subnet Mask `255.255.255.0`).
2. Trước khi ping, vào CLI của Switch chạy `show mac address-table dynamic` → kiểm tra bảng đang trống.
3. Chuyển sang **Simulation Mode** (chỉ bật filter `ARP` và `ICMP`). Từ `PC0` mở Command Prompt gõ `ping 192.168.1.20`.
4. Bấm **Capture / Forward** từng bước để quan sát:
   - Gói ARP Request đi từ `PC0` đến Switch → Switch nhân bản gửi sang cả `PC1` lẫn `PC2`.
   - `PC2` đánh dấu **X đỏ** (bỏ gói), còn `PC1` trả lời gói ARP Reply **chỉ đi thẳng về `PC0`** (không sang `PC2`).
5. Quay lại CLI của Switch chạy lại `show mac address-table dynamic` và trên `PC0` chạy `arp -a`.

**Kết quả kiểm tra phải đạt:**
- Bảng MAC trên Switch hiện 2 dòng `DYNAMIC` tại `Fa0/1` và `Fa0/2` (chưa có `Fa0/3` vì `PC2` chưa từng phát frame nào!).
- Lệnh `arp -a` trên `PC0` hiển thị đúng ánh xạ `192.168.1.20` → MAC của `PC1`.

## 6. Lỗi hay gặp và cách troubleshoot

- **Hiểu nhầm Switch học MAC từ Destination MAC:** Sai hoàn toàn! Switch **chỉ học từ Source MAC** của frame đi vào cổng, và **tra cứu bằng Destination MAC** để quyết định cổng ra.
- **Lệnh xóa nhầm cấu hình khi muốn xóa bảng MAC/ARP:** Để làm mới bảng MAC động dùng `clear mac address-table dynamic` (ở mode `#`); để xóa bảng ARP dùng `clear arp-cache` (ở mode `#`).
- **Tưởng rằng 1 cổng Switch chỉ học được đúng 1 MAC:** Thực tế nếu cổng Switch nối sang một Switch khác hoặc một máy chủ ảo hóa (Hypervisor chạy nhiều VM), một cổng Switch có thể học **hàng chục hoặc hàng trăm địa chỉ MAC** cùng lúc.

## 7. Bài tập

Hoàn thành phần trắc nghiệm, bài troubleshoot bảng MAC và flashcard ở bên dưới.

## 8. Tóm tắt 5 dòng

1. **Ethernet II Frame** có kích thước chuẩn `64–1518 byte` (MTU payload = `1500 byte`, tối đa `1522 byte` khi có tag 802.1Q).
2. **MAC Address** dài 48 bit (24 bit OUI + 24 bit NIC); địa chỉ Broadcast Layer 2 là `FFFF.FFFF.FFFF`.
3. **ARP** phân giải IPv4 → MAC trong cùng mạng LAN bằng cặp **ARP Request (Broadcast)** và **ARP Reply (Unicast)**.
4. Switch luôn **học bằng Source MAC** và **chuyển tiếp theo Destination MAC** (Known Unicast → Forward; Unknown Unicast/Broadcast → Flood).
5. Lệnh kiểm tra cốt lõi trên Cisco IOS: `show mac address-table dynamic` (aging mặc định 300 giây) và `show ip arp`.

## 9. Nguồn tham khảo

- IEEE Std 802.3 — *Ethernet Standard (Frame format & 64–1518/1522 byte lengths)*: [standards.ieee.org/ieee/802.3](https://standards.ieee.org/ieee/802.3/10422/)
- IETF RFC 826 — *An Ethernet Address Resolution Protocol (ARP)*: [datatracker.ietf.org/doc/html/rfc826](https://datatracker.ietf.org/doc/html/rfc826)
- Cisco IOS LAN Switching Command Reference — *show mac address-table*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960/software/release/12-2_58_se/command/reference/2960cr/cli2.html)
- Cisco IOS IP Addressing Services Command Reference — *show ip arp*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipaddr/command/ipaddr-cr-book.html)
