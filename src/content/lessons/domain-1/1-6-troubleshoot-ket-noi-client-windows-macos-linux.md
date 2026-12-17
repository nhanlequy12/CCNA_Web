---
title: "Troubleshoot kết nối Client (Windows, macOS, Linux)"
objectiveCode: "1.6"
objectiveTitleEn: "1.6 Troubleshoot wired and wireless client connectivity (IP configuration, network reachability, and wireless security parameters on Windows, MacOS, and Linux)"
domainId: "domain-1"
order: 12
summary: "Quy trình chuẩn chẩn đoán sự cố máy trạm có dây & Wi-Fi trên cả 3 hệ điều hành Windows, macOS và Linux: đọc output ipconfig/ip/ifconfig, ping, tracert/traceroute, nslookup/dig và thông số bảo mật Wi-Fi."
estimatedMinutes: 50
labTools: ["Host CLI", "Packet Tracer", "Wireshark"]
keyTerms: ["ipconfig /all", "ip addr / ip route", "ifconfig", "ping / tracert / traceroute", "nslookup / dig", "netsh wlan", "APIPA"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `1.6` — *Troubleshoot wired and wireless client connectivity (IP configuration, network reachability, and wireless security parameters on Windows, MacOS, and Linux)* (Domain 1.0 – 25%).

Học xong bài này, bạn sẽ làm được:
- Thực hiện quy trình chẩn đoán 5 bước từ dưới lên khi một máy trạm mất mạng (cả mạng dây Ethernet lẫn Wi-Fi).
- Đọc hiểu chính xác output của các lệnh chẩn đoán trên **Windows** (`ipconfig /all`, `ping`, `tracert`, `nslookup`, `netsh wlan`), **macOS** (`ifconfig`, `networksetup`, `ping`, `traceroute`, `dig`) và **Linux** (`ip addr`, `ip route`, `ping`, `traceroute`, `dig`, `nmcli`).
- Khoanh vùng nhanh 6 nguyên nhân gốc rễ phổ biến nhất trên máy trạm: **APIPA (`169.254.x.x`)**, **sai Subnet Mask/Gateway**, **lỗi DNS** (ping được `8.8.8.8` nhưng không ping được `cisco.com`), **lỗi định tuyến ngoài LAN**, **lệch thông số bảo mật Wi-Fi (WPA2/WPA3/802.1X)** và **Media Disconnected**.

## 2. Vì sao cần? (Ví dụ thực tế)

Trong doanh nghiệp thật, 70% ticket gửi tới bộ phận mạng xuất phát từ câu nói *"Máy em không vào được mạng!"* — và người dùng có thể dùng Windows laptop, MacBook hoặc máy chủ Ubuntu Linux. Biết đọc chính xác output của cả 3 hệ điều hành giúp bạn tách bạch trong 60 giây: lỗi nằm ở máy tính người dùng (sai IP tĩnh, sai mật khẩu Wi-Fi, hỏng DNS) hay lỗi nằm ở hạ tầng Switch/Router/DHCP!

## 3. Giải thích khái niệm & Sơ đồ quy trình Troubleshoot 5 bước

<svg viewBox="0 0 700 130" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Quy trình 5 bước chẩn đoán kết nối máy trạm từ Layer 1 đến Layer 7">
  <style>
    .s-t { font: 700 11.5px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .s-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .s-s { font: 500 10px "Be Vietnam Pro", sans-serif; fill: var(--text-muted); }
  </style>
  <!-- Step 1 -->
  <rect x="8" y="18" width="124" height="92" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="70" y="38" text-anchor="middle" class="s-m">Bước 1 · L1/L2</text>
  <text x="70" y="57" text-anchor="middle" class="s-t">Cáp / Wi-Fi</text>
  <text x="70" y="75" text-anchor="middle" class="s-s">Media state,</text>
  <text x="70" y="90" text-anchor="middle" class="s-s">SSID, WPA2/3</text>

  <line x1="132" y1="64" x2="148" y2="64" stroke="var(--brand-accent)" stroke-width="2"/>

  <!-- Step 2 -->
  <rect x="148" y="18" width="124" height="92" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="210" y="38" text-anchor="middle" class="s-m">Bước 2 · L3 IP</text>
  <text x="210" y="57" text-anchor="middle" class="s-t">Kiểm tra IP</text>
  <text x="210" y="75" text-anchor="middle" class="s-s">IP/Mask/GW,</text>
  <text x="210" y="90" text-anchor="middle" class="s-s">tránh 169.254!</text>

  <line x1="272" y1="64" x2="288" y2="64" stroke="var(--brand-accent)" stroke-width="2"/>

  <!-- Step 3 -->
  <rect x="288" y="18" width="124" height="92" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="350" y="38" text-anchor="middle" class="s-m">Bước 3 · Local</text>
  <text x="350" y="57" text-anchor="middle" class="s-t">Ping Gateway</text>
  <text x="350" y="75" text-anchor="middle" class="s-s">127.0.0.1 →</text>
  <text x="350" y="90" text-anchor="middle" class="s-s">Default GW</text>

  <line x1="412" y1="64" x2="428" y2="64" stroke="var(--brand-accent)" stroke-width="2"/>

  <!-- Step 4 -->
  <rect x="428" y="18" width="124" height="92" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="490" y="38" text-anchor="middle" class="s-m">Bước 4 · Remote</text>
  <text x="490" y="57" text-anchor="middle" class="s-t">Ping / Trace IP</text>
  <text x="490" y="75" text-anchor="middle" class="s-s">Ping IP ngoài</text>
  <text x="490" y="90" text-anchor="middle" class="s-s">dò hop bị đứt</text>

  <line x1="552" y1="64" x2="568" y2="64" stroke="var(--brand-accent)" stroke-width="2"/>

  <!-- Step 5 -->
  <rect x="568" y="18" width="124" height="92" rx="8" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="630" y="38" text-anchor="middle" class="s-m">Bước 5 · L7 DNS</text>
  <text x="630" y="57" text-anchor="middle" class="s-t">Phân giải tên</text>
  <text x="630" y="75" text-anchor="middle" class="s-s">nslookup / dig</text>
  <text x="630" y="90" text-anchor="middle" class="s-s">test tên miền</text>
</svg>

### Quy tắc loại trừ cực nhanh khi gặp tình huống thi CCNA 1.6
- **Ping `127.0.0.1` (hoặc `::1`) thất bại:** Hỏng TCP/IP stack hoặc driver mạng trên chính máy tính.
- **Thấy IP `169.254.x.x` (Mask `255.255.0.0`, không có Default Gateway):** Máy bật DHCP nhưng không nhận được phản hồi DHCP Server (APIPA).
- **Ping được Default Gateway, NHƯNG không ping được IP bên ngoài (ví dụ `8.8.8.8`):** Dùng `tracert` (Windows) / `traceroute` (macOS/Linux) xem gói tin dừng lại ở hop nào — lỗi nằm ở **Routing / NAT / ACL** (*Access Control List — danh sách lọc/chặn gói tin trên Router/Firewall*) / **ISP** chứ không phải ở LAN nội bộ!
- **Ping được IP `8.8.8.8`, NHƯNG không ping được `cisco.com` và mở web báo lỗi "DNS_PROBE_FINISHED":** Kết nối IP thông suốt hoàn toàn — lỗi 100% nằm ở **DNS Server** cấu hình sai hoặc Firewall chặn UDP/TCP cổng `53`!
- **Không kết nối được Wi-Fi doanh nghiệp (Wireless Security Parameters):** Kiểm tra 4 thông số phải khớp giữa Client và AP/WLC:
  1. Tên **SSID** (phân biệt chữ HOA / thường!).
  2. Chế độ bảo mật (**WPA2-Personal / WPA3-Personal / WPA2-Enterprise** — ví dụ laptop cũ không hỗ trợ WPA3-only hoặc thiếu PMF).
  3. Chuẩn mã hóa (**AES-CCMP** vs TKIP).
  4. Với **Enterprise (802.1X)**: đúng phương thức EAP (như PEAP / EAP-TLS), đúng username/password và máy client có tin tưởng **CA Certificate** (*chứng chỉ số của tổ chức cấp phát để xác minh danh tính máy chủ RADIUS thật*) hay không.

### Cơ chế hoạt động của `tracert` / `traceroute` (TTL là gì?)
Mỗi gói tin IP mang một bộ đếm gọi là **TTL (Time to Live)** — số lần tối đa gói tin được phép đi qua Router để tránh lặp vô tận. Mỗi khi đi qua 1 Router, TTL bị **trừ đi 1**; khi TTL giảm về `0`, Router đó hủy gói tin và gửi ngược về cho máy nguồn một thông điệp **ICMP Time Exceeded** kèm địa chỉ IP của chính nó. Lệnh `tracert`/`traceroute` lợi dụng cơ chế này bằng cách gửi các gói thăm dò tăng dần `TTL = 1`, rồi `TTL = 2`, `TTL = 3`… để lập bản đồ từng hop Router dọc đường tới đích!

## 4. Câu lệnh thực tế trên Windows, macOS & Linux + Giải thích output

### A. Trên Windows (`ipconfig /all`, `tracert`, `nslookup`)

```powershell
ipconfig /all
```

Output mẫu có lỗi tiềm ẩn:

```text
Ethernet adapter Ethernet0:
   Physical Address. . . . . . . . . : 00-50-56-A1-B2-C3
   DHCP Enabled. . . . . . . . . . . : Yes
   Autoconfiguration IPv4 Address. . : 169.254.42.19(Preferred)
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . :
```

Giải thích:
- `DHCP Enabled: Yes` nhưng dòng dưới hiện **`Autoconfiguration IPv4 Address: 169.254.42.19`** và `Default Gateway` bỏ trống → máy đã rớt về **APIPA** vì không liên lạc được DHCP Server! (Cách thử lại từ phía máy: `ipconfig /release` rồi `ipconfig /renew`).

### B. Trên Linux (`ip addr`, `ip route`, `dig`, `nmcli`)

```bash
ip addr show ens33
ip route show
dig @8.8.8.8 cisco.com A +short
nmcli dev wifi list
```

Output mẫu (`ip addr`, `ip route`, `dig`):

```text
2: ens33: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP
    link/ether 00:0c:29:7a:11:22 brd ff:ff:ff:ff:ff:ff
    inet 192.168.10.25/24 brd 192.168.10.255 scope global dynamic ens33
    inet6 fe80::20c:29ff:fe7a:1122/64 scope link

default via 192.168.10.1 dev ens33 proto dhcp metric 100
192.168.10.0/24 dev ens33 proto kernel scope link src 192.168.10.25

72.163.4.185
```

Giải thích từng dòng:
- `<BROADCAST,MULTICAST,UP,LOWER_UP>`: `UP` là giao diện đã bật về mặt quản trị, **`LOWER_UP`** xác nhận có tín hiệu vật lý Layer 1 (nếu thấy `NO-CARRIER` và thiếu `LOWER_UP` nghĩa là đứt/rút cáp!).
- `inet 192.168.10.25/24 ... dynamic`: địa chỉ IPv4 nhận qua DHCP (`dynamic`).
- `default via 192.168.10.1 dev ens33`: chính là **Default Gateway** của máy Linux! (Nếu thiếu dòng `default via ...`, máy chỉ ping được trong LAN và báo `Network is unreachable` khi đi ra ngoài).
- `dig @8.8.8.8 cisco.com A +short`: hỏi trực tiếp DNS server `8.8.8.8` **bản ghi `A`** (*bản ghi ánh xạ tên miền sang địa chỉ IPv4*) của `cisco.com`. Lệnh `nmcli dev wifi list` (trên Linux dùng NetworkManager) liệt kê danh sách SSID, kênh, cường độ sóng và chuẩn bảo mật Wi-Fi xung quanh.

### C. Trên macOS (`ifconfig`, `netstat -rn`, `networksetup`, `traceroute`)

```bash
ifconfig en0
netstat -rn | head -n 6
networksetup -getinfo "Wi-Fi"
traceroute -n 8.8.8.8
```

Output mẫu (`networksetup -getinfo "Wi-Fi"` & `netstat -rn`):

```text
DHCP Configuration
IP address: 192.168.1.45
Subnet mask: 255.255.255.0
Router: 192.168.1.1
Wi-Fi ID: a4:83:e7:11:22:33

Destination        Gateway            Flags               Netif
default            192.168.1.1        UGScg                 en0
```

Giải thích:
- Trên macOS, cổng Wi-Fi thường là `en0`; dòng `Router:` (trong `networksetup`) và dòng `default 192.168.1.1` (trong `netstat -rn`) chính là **Default Gateway**; dòng `status: active` trong `ifconfig en0` xác nhận kết nối Layer 1/2 đang hoạt động.
- *Khác biệt quan trọng giữa `tracert` (Windows) và `traceroute` (macOS/Linux):* Mặc định `tracert` trên Windows gửi gói **ICMP Echo Request** tăng dần TTL (1, 2, 3…), còn `traceroute` trên Linux/macOS mặc định gửi gói **UDP cổng cao (33434+)** (có thể thêm cờ `-I` để chuyển sang ICMP nếu firewall chặn UDP!).

## 5. Lab thực hành (Ngay trên máy tính của bạn + Packet Tracer)

**Phần A — Chẩn đoán thực tế trên máy tính cá nhân (10 phút):**
Mở PowerShell (Windows) hoặc Terminal (macOS/Linux) và chạy tuần tự 5 lệnh sau, ghi chép lại kết quả:
1. Kiểm tra IP, Subnet Mask, Default Gateway và DNS Server (`ipconfig /all` hoặc `ip addr` + `ip route` + `cat /etc/resolv.conf`).
2. `ping` Default Gateway của nhà bạn (lưu ý trên macOS/Linux nhớ thêm `-c 4` vì mặc định chạy vô hạn!).
3. `ping` ra IP công cộng `1.1.1.1` hoặc `8.8.8.8`.
4. Chạy `tracert -d 1.1.1.1` (Windows) hoặc `traceroute -n 1.1.1.1` (macOS/Linux) để xem từng hop Router từ nhà bạn ra ISP (cờ `-d` / `-n` tắt phân giải tên ngược giúp chạy nhanh gấp nhiều lần!).
5. Chạy `nslookup cisco.com` (hoặc `dig cisco.com`) và đối chiếu xem có khớp địa chỉ IP khi hỏi trực tiếp `nslookup cisco.com 8.8.8.8` không.

**Phần B — Packet Tracer (Bắt lỗi DNS vs Gateway):**
Trên topology bài 0.4, mở `PC-A → Command Prompt`, thử 2 kịch bản:
- Xóa trắng DNS Server, gán `Server` làm Web + DNS → thử `ping` bằng IP thành công nhưng mở trình duyệt gõ tên miền thất bại.
- Đổi Default Gateway của `PC-A` thành `192.168.10.254` (không tồn tại) → chạy `tracert 192.168.20.20` thấy `* * * Request timed out` ngay từ hop 1!

## 6. Lỗi hay gặp và cách troubleshoot

- **Thấy dấu `* * *` ở một hop giữa đường trong `tracert`/`traceroute` rồi tưởng mạng bị đứt tại đó:** Nếu các hop phía sau vẫn tiếp tục trả lời và cuối cùng tới đích, dấu `* * *` ở hop trung gian đơn giản chỉ là Router đó **chặn trả lời ICMP Time Exceeded** vì lý do bảo mật — không phải sự cố!
- **Quên rằng `ping` trên Linux/macOS chạy vô hạn:** Khác với Windows mặc định chỉ gửi 4 gói, Linux/macOS chạy mãi cho tới khi bạn bấm `Ctrl + C` (hoặc dùng `ping -c 4 <ip>`).
- **Máy trạm Linux không truy cập được Internet dù `ip addr` có đúng IP:** Kiểm tra ngay `ip route` xem có dòng `default via <gateway>` hay không, và kiểm tra `/etc/resolv.conf` (hoặc `resolvectl status`) xem đã có địa chỉ `nameserver` hợp lệ chưa.

## 7. Bài tập

Hoàn thành trắc nghiệm và 2 tình huống đọc output Windows/Linux troubleshoot ngay bên dưới.

## 8. Tóm tắt 5 dòng

1. Quy trình troubleshoot máy trạm 5 bước từ dưới lên: **L1/Wi-Fi → IP/Mask/GW → Ping Gateway → Ping/Trace IP ngoài → Test DNS**.
2. Ba bộ lệnh xem IP cốt lõi: **Windows** (`ipconfig /all`), **Linux** (`ip addr` & `ip route`), **macOS** (`ifconfig` & `networksetup -getinfo`).
3. Thấy IP `169.254.x.x` = **APIPA** (lỗi DHCP); ping được `8.8.8.8` nhưng không vào được theo tên miền = **lỗi DNS** (`nslookup`/`dig`).
4. Windows `tracert` mặc định dùng **ICMP**; Linux/macOS `traceroute` mặc định dùng **UDP** (dùng `-I` để đổi sang ICMP).
5. Lỗi kết nối Wi-Fi thường do lệch **SSID (hoa/thường)**, lệch **WPA2/WPA3**, lệch **AES vs TKIP**, hoặc sai **EAP/CA Certificate** trên 802.1X Enterprise.

## 9. Nguồn tham khảo

- Microsoft Learn — *Windows Networking Commands (`ipconfig`, `ping`, `tracert`, `nslookup`, `netsh wlan`)*: [learn.microsoft.com](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig)
- Linux `iproute2` Man Pages — *ip-address(8) & ip-route(8)*: [man7.org/linux/man-pages/man8/ip.8.html](https://man7.org/linux/man-pages/man8/ip.8.html)
- Apple Support — *Terminal User Guide for macOS* (tra cứu chi tiết lệnh bằng `man networksetup` và `man ifconfig` trên macOS): [support.apple.com/guide/terminal](https://support.apple.com/guide/terminal/welcome/mac)
- Cisco — *Understand the Extended Ping and Extended Traceroute Commands*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13730-ext-ping-trace.html)
