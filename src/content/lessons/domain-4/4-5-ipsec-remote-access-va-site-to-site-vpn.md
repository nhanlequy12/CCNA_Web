---
title: "IPsec VPN: Remote Access, Site-to-Site, AH/ESP & Tunnel vs Transport"
objectiveCode: "4.5"
objectiveTitleEn: "4.5 Describe IPsec remote access and site-to-site VPNs (protocols and transport modes)"
domainId: "domain-4"
order: 27
summary: "Hiểu kiến trúc VPN IPsec Remote Access và Site-to-Site, vai trò của IKEv1/IKEv2, so sánh giao thức AH (IP 51) với ESP (IP 50), và phân biệt chế độ đóng gói IPsec Tunnel Mode với Transport Mode."
estimatedMinutes: 35
labTools: ["Lý thuyết"]
keyTerms: ["IPsec VPN", "Site-to-Site vs Remote Access", "IKEv2 (UDP 500 / 4500)", "AH (IP Protocol 51)", "ESP (IP Protocol 50)", "Tunnel Mode vs Transport Mode"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `4.5` — *Describe IPsec remote access and site-to-site VPNs (protocols and transport modes)* (Domain 4.0 – 20%).

Học xong bài này, bạn sẽ làm được:
- Phân biệt rõ hai mô hình triển khai VPN doanh nghiệp: **Site-to-Site VPN** (kết nối mạng–mạng thường trực) và **Remote Access VPN** (kết nối máy người dùng từ xa về công ty).
- Nêu đúng vai trò của **IKE (Internet Key Exchange)** trong việc thiết lập đường hầm an toàn và phân biệt giao thức **AH (Authentication Header — IP 51)** với **ESP (Encapsulating Security Payload — IP 50)**.
- So sánh cấu trúc đóng gói của **IPsec Transport Mode** và **IPsec Tunnel Mode**, chọn đúng chế độ cho từng tình huống mạng thực tế.

## 2. Vì sao cần? (Ví dụ thực tế)

Doanh nghiệp của bạn có trụ sở tại TP.HCM và chi nhánh tại Hà Nội. Thuê một đường cáp quang riêng (Leased Line / MPLS) nối thẳng hai thành phố tốn hàng trăm triệu mỗi tháng. Thay vào đó, cả hai văn phòng chỉ cần kéo đường Internet thông thường giá rẻ rồi thiết lập một **đường hầm mã hóa VPN (Virtual Private Network)** đi xuyên qua Internet công cộng! Toàn bộ dữ liệu nội bộ (hóa đơn, ERP, cơ sở dữ liệu) đi qua hạ tầng nhà mạng nhưng được mã hóa chặt chẽ bằng bộ giao thức **IPsec (Internet Protocol Security)** nên kẻ nghe lén bên ngoài hoàn toàn không thể đọc hay chỉnh sửa.

## 3. Giải thích khái niệm: Hai mô hình VPN, Giao thức & Chế độ đóng gói

### A. So sánh Site-to-Site VPN vs Remote Access VPN

| Tiêu chí | Site-to-Site IPsec VPN | Remote Access VPN |
|---|---|---|
| **Mục đích** | Nối toàn bộ mạng LAN của 2 văn phòng/chi nhánh (hoặc kết nối hạ tầng đặt tại công ty — **On-Premises** — lên Cloud) | Cho phép nhân viên làm việc từ xa (nhà, quán cà phê, công tác) truy cập vào mạng nội bộ công ty |
| **Điểm cuối đường hầm** | Hai thiết bị mạng (**VPN Gateway**: Router IOS XE hoặc Firewall ASA/FTD) | Phần mềm **VPN Client** trên laptop/điện thoại (như Cisco Secure Client / AnyConnect) ↔ **VPN Headend** (cổng tập trung tiếp nhận các kết nối VPN tại trụ sở) |
| **Cài đặt trên PC người dùng** | **Không cần** cài gì (hoàn toàn trong suốt với PC trong LAN) | **Bắt buộc** có phần mềm VPN Client (hoặc trình duyệt Clientless SSL) + đăng nhập xác thực người dùng |
| **Tính liên tục** | Thường trực 24/7 (hoặc tự dựng ngay khi có lưu lượng thú vị — *interesting traffic*) | Khởi tạo theo nhu cầu (on-demand) khi nhân viên bấm **Connect** |
| **Giao thức phổ biến** | IPsec (IKEv2 + ESP Tunnel Mode) | IPsec (IKEv2) hoặc **SSL/TLS** (TCP 443) / **DTLS** (*Datagram TLS* chạy UDP 443 giảm trễ cho thoại/video — dễ xuyên tường lửa khách sạn!) |

### B. Bộ 4 dịch vụ bảo mật của IPsec & Vai trò của IKE
IPsec không phải một giao thức đơn lẻ mà là một **khung chuẩn (framework)** bảo vệ gói tin ở **Layer 3** với 4 đảm bảo:
1. **Confidentiality (Bảo mật dữ liệu):** Mã hóa nội dung (ví dụ **AES-256**) để kẻ nghe lén không đọc được.
2. **Integrity (Toàn vẹn):** Băm kiểm tra (**HMAC-SHA-256**) bảo đảm gói tin không bị sửa đổi 1 bit nào trên đường truyền.
3. **Authentication (Xác thực đầu cuối):** Chứng minh đúng đối tác thật thông qua **Pre-Shared Key (PSK)** hoặc **Chứng chỉ số (Digital Certificates / RSA)**.
4. **Anti-Replay (Chống phát lại):** Gắn số thứ tự (Sequence Number) tăng dần để chặn kẻ tấn công thu lại gói cũ rồi phát lặp lại.

Trước khi truyền dữ liệu mã hóa, hai đầu chạy giao thức **IKE (Internet Key Exchange — IKEv1 hoặc chuẩn hiện đại IKEv2)** trên **UDP port `500`** (hoặc **UDP `4500`** nếu đi qua thiết bị NAT — gọi là **NAT-T / NAT Traversal**) qua 2 giai đoạn: **Phase 1** (xác thực hai đầu, trao đổi khóa **Diffie-Hellman** và dựng kênh điều khiển IKE an toàn) rồi **Phase 2** (thương lượng bộ thông số bảo mật **SA – Security Association**, tức "bản hợp đồng" thống nhất thuật toán mã hóa, khóa phiên và giao thức AH/ESP để bảo vệ dữ liệu thật).

### C. So sánh Giao thức AH vs ESP

| Thuộc tính | AH (Authentication Header — RFC 4302) | ESP (Encapsulating Security Payload — RFC 4303) |
|---|---|---|
| **Số giao thức IP (IP Protocol)** | **`51`** | **`50`** |
| **Mã hóa dữ liệu (Confidentiality)** | **KHÔNG!** (Dữ liệu vẫn đi dạng chữ rõ!) | **CÓ!** (Mã hóa toàn bộ payload bằng AES/GCM) |
| **Toàn vẹn & Xác thực (Integrity & Auth)** | **Có** — bảo vệ cả **IP Header bên ngoài** (trừ các trường thay đổi theo từng hop như TTL) | **Có** — bảo vệ phần ESP Header + Payload + Trailer (không băm IP Header ngoài) |
| **Tương thích với NAT** | **Rất kém!** (Vì NAT sửa IP nguồn/đích trong IP Header ngoài làm hỏng ngay mã băm AH!) | **Tương thích tốt** (kết hợp NAT-T UDP 4500) — là chuẩn dùng trong >99% hệ thống VPN thực tế! |

### D. So sánh Transport Mode vs Tunnel Mode

<svg viewBox="0 0 700 215" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="So sánh cấu trúc gói tin IPsec ESP Transport Mode giữ nguyên IP Header gốc và Tunnel Mode bọc toàn bộ gói gốc trong New IP Header">
  <style>
    .v-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .v-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .v-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .v-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- Original packet -->
  <text x="20" y="24" class="v-t">Gói tin IP gốc (chưa bảo vệ):</text>
  <rect x="20" y="34" width="140" height="32" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="90" y="54" text-anchor="middle" class="v-s">Original IP Hdr</text>
  <rect x="164" y="34" width="220" height="32" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="274" y="54" text-anchor="middle" class="v-s">TCP/UDP + Data Payload</text>

  <!-- Transport Mode -->
  <text x="20" y="92" class="v-t">1. ESP Transport Mode (Host-to-Host / GRE over IPsec — giữ nguyên IP gốc):</text>
  <rect x="20" y="102" width="120" height="32" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="80" y="122" text-anchor="middle" class="v-s">Original IP Hdr</text>
  <rect x="144" y="102" width="84" height="32" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="186" y="122" text-anchor="middle" class="v-m">ESP Hdr</text>
  <rect x="232" y="102" width="210" height="32" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="337" y="122" text-anchor="middle" class="v-o">TCP/UDP + Data (Mã hóa)</text>
  <rect x="446" y="102" width="90" height="32" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="491" y="122" text-anchor="middle" class="v-o">ESP Trl</text>
  <rect x="540" y="102" width="88" height="32" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="584" y="122" text-anchor="middle" class="v-m">ESP Auth</text>

  <!-- Tunnel Mode -->
  <text x="20" y="160" class="v-t">2. ESP Tunnel Mode (Site-to-Site VPN mặc định — mã hóa CẢ Original IP Header!):</text>
  <rect x="20" y="170" width="110" height="32" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.6"/>
  <text x="75" y="190" text-anchor="middle" class="v-m">New IP Hdr</text>
  <rect x="134" y="170" width="76" height="32" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="172" y="190" text-anchor="middle" class="v-m">ESP Hdr</text>
  <rect x="214" y="170" width="110" height="32" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="269" y="190" text-anchor="middle" class="v-o">Orig IP (Mã hóa)</text>
  <rect x="328" y="170" width="166" height="32" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="411" y="190" text-anchor="middle" class="v-o">Payload (Mã hóa)</text>
  <rect x="498" y="170" width="80" height="32" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="538" y="190" text-anchor="middle" class="v-o">ESP Trl</text>
  <rect x="582" y="170" width="96" height="32" rx="6" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="630" y="190" text-anchor="middle" class="v-m">ESP Auth</text>
</svg>

- **Transport Mode:** Giữ nguyên **Original IP Header** ở ngoài cùng, chỉ mã hóa phần dữ liệu (Layer 4 trở lên). Tiết kiệm header hơn (overhead nhỏ), dùng cho liên lạc trực tiếp giữa 2 đầu cuối (host-to-host) hoặc bọc thêm **GRE (Generic Routing Encapsulation) over IPsec** (vì bản thân đường hầm GRE đã tạo IP Header ngoài rồi).
- **Tunnel Mode (Mặc định của Site-to-Site IPsec VPN):** Mã hóa **TOÀN BỘ gói IP gốc (gồm cả IP Private nguồn và đích)**, rồi bọc thêm một **New IP Header** mang IP Public của hai VPN Gateway bên ngoài! Nhờ vậy, địa chỉ IP nội bộ công ty được che giấu hoàn toàn trên Internet và gói tin Private có thể định tuyến xuyên qua Internet.

## 4. Câu lệnh đọc trạng thái đường hầm IPsec (`Privileged EXEC`)

*(Mục tiêu 4.5 chỉ yêu cầu **Describe** — mô tả kiến trúc, giao thức và chế độ; nhưng biết đọc 2 lệnh xác minh trạng thái IPsec trên IOS XE giúp bạn hiểu ngay thực tế vận hành.)*

```cisco
R1# show crypto ikev2 sa
R1# show crypto ipsec sa
```

Output mẫu rút gọn của `show crypto ipsec sa`:

```ios-output
interface: GigabitEthernet0/0/1
  Crypto map tag: VPN_MAP, local addr 203.0.113.1
  protected vrf: (none)
  local  ident (addr/mask/prot/port): (192.168.10.0/255.255.255.0/0/0)
  remote ident (addr/mask/prot/port): (192.168.20.0/255.255.255.0/0/0)
  current_peer 198.51.100.1 port 500
    #pkts encaps: 142, #pkts encrypt: 142, #pkts digest: 142
    #pkts decaps: 142, #pkts decrypt: 142, #pkts verify: 142
    inbound esp sas:
      spi: 0x9A2B1C3D(2586516541)
        transform: esp-256-aes esp-sha256-hmac ,
        in use settings ={Tunnel, }
```

Giải thích nhanh từng chỉ số vàng:
- `#pkts encaps` & `#pkts decaps` cùng tăng: xác nhận dữ liệu mã hóa đang chảy thông suốt **cả 2 chiều** qua đường hầm!
- `transform: esp-256-aes esp-sha256-hmac`: đường hầm đang dùng **ESP** với mã hóa **AES-256** và xác thực toàn vẹn **HMAC-SHA256**.
- `in use settings ={Tunnel, }`: xác nhận đang chạy ở chế độ **Tunnel Mode**.

## 5. Lab thực hành (Lý thuyết & Phân tích kịch bản)

Hãy tự đối chiếu 3 kịch bản thiết kế sau rồi kiểm tra với bảng phần 3:
1. **Kịch bản 1:** Nối mạng LAN trụ sở (`10.1.0.0/16`) và chi nhánh (`10.2.0.0/16`) đi qua 2 Router ISP chạy NAT → Chọn **Site-to-Site IPsec**, giao thức **ESP** (IP 50 + NAT-T UDP 4500), chế độ **Tunnel Mode** (không dùng AH vì AH gãy qua NAT và không mã hóa!).
2. **Kịch bản 2:** 150 nhân viên kinh doanh đi công tác cần truy cập máy chủ ERP nội bộ từ laptop ở khách sạn → Chọn **Remote Access VPN** (Cisco Secure Client dùng TLS/DTLS TCP/UDP 443 hoặc IPsec IKEv2).
3. **Kịch bản 3:** Muốn chạy định tuyến động **OSPF** (gửi gói Multicast `224.0.0.5`) giữa 2 chi nhánh qua đường hầm mã hóa → Vì IPsec thuần không hỗ trợ truyền Multicast trực tiếp, ta dùng **GRE over IPsec** (GRE tạo đường hầm mang Multicast OSPF, rồi IPsec **Transport Mode** mã hóa gói GRE!).

## 6. Lỗi hay gặp và cách troubleshoot

1. **Nhầm lẫn AH có mã hóa dữ liệu:** Rất nhiều thí sinh bị bẫy! **AH (IP Protocol 51) KHÔNG HỀ mã hóa** dữ liệu; muốn mã hóa (Confidentiality) bắt buộc phải dùng **ESP (IP Protocol 50)**.
2. **Nhầm IP Protocol Number với TCP/UDP Port:** AH (`51`) và ESP (`50`) là **IP Protocol Numbers** (nằm trong trường Protocol của IPv4 Header, tương tự TCP=6, UDP=17, OSPF=89), **không phải** số cổng TCP/UDP! Còn IKE mới chạy trên **UDP port 500** và **NAT-T UDP port 4500**.
3. **Tường lửa chi nhánh chỉ mở UDP 500 mà quên mở IP Protocol 50 (ESP) hoặc UDP 4500:** Khi đó Phase 1 (IKE) thương lượng xong nhưng lưu lượng thực tế qua đường hầm bị chặn đứng (`#pkts encaps` tăng mà `#pkts decaps = 0`).

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm phân biệt AH/ESP, Tunnel/Transport Mode & Remote Access vs Site-to-Site và 1 flashcard ở khung bên dưới.

## 8. Tóm tắt 5 dòng

1. **Site-to-Site VPN** nối thường trực 2 mạng LAN qua VPN Gateway (trong suốt với PC); **Remote Access VPN** nối từng máy người dùng từ xa về trụ sở bằng phần mềm VPN Client.
2. **IKE (UDP 500; NAT-T UDP 4500)** thương lượng Security Association (SA) và trao đổi khóa Diffie-Hellman trước khi gửi dữ liệu.
3. **AH (IP Protocol 51)** chỉ đảm bảo tính toàn vẹn & xác thực — **KHÔNG mã hóa** và gãy khi đi qua NAT.
4. **ESP (IP Protocol 50)** cung cấp **cả mã hóa (AES) lẫn toàn vẹn/xác thực (SHA-256)** và tương thích tốt với NAT-T.
5. **Transport Mode** giữ nguyên IP Header gốc (chỉ bảo vệ payload, dùng cho host-to-host / GRE over IPsec); **Tunnel Mode** mã hóa cả IP gốc và bọc New IP Header (mặc định của Site-to-Site VPN).

## 9. Nguồn tham khảo

- IETF RFC 4301 — *Security Architecture for the Internet Protocol (IPsec)*: [datatracker.ietf.org/doc/html/rfc4301](https://datatracker.ietf.org/doc/html/rfc4301)
- IETF RFC 4302 — *IP Authentication Header (AH)*: [datatracker.ietf.org/doc/html/rfc4302](https://datatracker.ietf.org/doc/html/rfc4302)
- IETF RFC 4303 — *IP Encapsulating Security Payload (ESP)*: [datatracker.ietf.org/doc/html/rfc4303](https://datatracker.ietf.org/doc/html/rfc4303)
- IETF RFC 7296 — *Internet Key Exchange Protocol Version 2 (IKEv2)*: [datatracker.ietf.org/doc/html/rfc7296](https://datatracker.ietf.org/doc/html/rfc7296)
- Cisco IOS XE 17 Security VPN Configuration Guide — *IPsec Overview*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_conn_vpnips/configuration/xe-17/sec-sec-for-vpns-w-ipsec-xe-17-book.html)
