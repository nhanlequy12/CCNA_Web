---
title: "Bảo mật quản trị thiết bị: Local User, SSH & AAA (TACACS+/RADIUS)"
objectiveCode: "4.1"
objectiveTitleEn: "4.1 Configure network devices with local usernames and as an AAA client (TACACS+ and RADIUS) for management"
domainId: "domain-4"
order: 23
summary: "Thiết lập tài khoản cục bộ mã hóa scrypt, bật SSHv2 an toàn thay cho Telnet, phân biệt sâu TACACS+ và RADIUS, và cấu hình thiết bị Cisco IOS XE làm AAA client kèm cơ chế fallback local tránh tự khóa cửa."
estimatedMinutes: 45
labTools: ["Packet Tracer", "PuTTY/Tera Term"]
keyTerms: ["AAA (Authentication, Authorization, Accounting)", "TACACS+ (TCP 49)", "RADIUS (UDP 1812/1813)", "SSHv2", "Local Fallback", "Method List"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `4.1` — *Configure network devices with local usernames and as an AAA client (TACACS+ and RADIUS) for management* (Domain 4.0 – 20%).

Học xong bài này, bạn sẽ làm được:
- Cấu hình tài khoản cục bộ (**local username**) với thuật toán băm an toàn và truy cập quản trị mã hóa qua **SSHv2** (thay vì Telnet truyền chữ rõ).
- Phân biệt rõ 3 trụ cột **AAA** (**Authentication** – xác thực, **Authorization** – phân quyền, **Accounting** – ghi vết) và so sánh chi tiết giao thức **TACACS+** với **RADIUS** (cổng TCP/UDP, phạm vi mã hóa, khả năng phân quyền theo từng câu lệnh).
- Cấu hình Router/Switch Cisco IOS XE làm **AAA client** kết nối tới máy chủ TACACS+ hoặc RADIUS kèm cơ chế dự phòng **`local`** (fallback) để không bị khóa quyền quản trị khi máy chủ AAA gặp sự cố.

## 2. Vì sao cần? (Ví dụ thực tế)

Khi công ty chỉ có 2 cái Switch, tạo chung một mật khẩu `enable secret` hay 1 tài khoản cục bộ trên từng máy còn quản lý được. Nhưng khi hạ tầng phình lên **300 Switch và Router**, một kỹ sư nghỉ việc hoặc làm lộ mật khẩu thì bạn sẽ phải đăng nhập thủ công vào cả 300 thiết bị để đổi mật khẩu — và hoàn toàn không biết **ai đã gõ lệnh gì vào lúc mấy giờ** gây sập mạng!

Giải pháp chuẩn doanh nghiệp là **AAA tập trung**: toàn bộ thiết bị mạng (đóng vai trò **AAA client**, còn gọi là **NAS – Network Access Server**, khác hoàn toàn với ổ lưu trữ NAS!) đẩy yêu cầu đăng nhập về một máy chủ trung tâm (như **Cisco ISE – Identity Services Engine**) thông qua giao thức **TACACS+** hoặc **RADIUS**. Tài khoản cục bộ vẫn được giữ lại làm phương án dự phòng khẩn cấp (**local fallback**) phòng khi đường truyền tới máy chủ AAA bị đứt.

## 3. Giải thích khái niệm & So sánh TACACS+ vs RADIUS

### Ba trụ cột của AAA
- **Authentication (Xác thực — "Bạn là ai?"):** Kiểm tra tên đăng nhập và mật khẩu (hoặc khóa SSH, chứng chỉ) trước khi cho phép vào thiết bị.
- **Authorization (Phân quyền — "Bạn được làm gì?"):** Quy định sau khi đăng nhập, người dùng được quyền mức nào (ví dụ: nhân viên trực **NOC – Network Operations Center**, trung tâm vận hành mạng, chỉ được chạy lệnh `show`, còn kỹ sư Senior mới được vào `configure terminal`).
- **Accounting (Ghi vết kiểm toán — "Bạn đã làm gì?"):** Ghi lại nhật ký ai đăng nhập lúc nào, từ IP nào, gõ lệnh gì và thoát ra lúc mấy giờ.
- **Method List (Danh sách thứ tự phương thức AAA):** Danh sách quy định thứ tự thiết bị sẽ hỏi xác thực từ đâu trước, từ đâu sau (ví dụ `group TACACS_GRP local` nghĩa là hỏi nhóm TACACS+ trước, chỉ rơi về `local` khi nhóm này không phản hồi).

<svg viewBox="0 0 700 198" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Luồng xác thực quản trị từ kỹ sư qua SSH tới thiết bị Cisco AAA Client và máy chủ TACACS+ hoặc RADIUS">
  <style>
    .a-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .a-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .a-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .a-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="18" y="34" width="154" height="72" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="95" y="58" text-anchor="middle" class="a-t">Kỹ sư quản trị</text>
  <text x="95" y="76" text-anchor="middle" class="a-m">PuTTY / OpenSSH</text>
  <text x="95" y="94" text-anchor="middle" class="a-s">SSHv2 (TCP 22)</text>

  <line x1="172" y1="70" x2="252" y2="70" stroke="var(--brand-accent)" stroke-width="2"/>
  <text x="212" y="61" text-anchor="middle" class="a-m">1. Login</text>

  <rect x="252" y="24" width="196" height="92" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.6"/>
  <text x="350" y="47" text-anchor="middle" class="a-t">Router / Switch IOS XE</text>
  <text x="350" y="65" text-anchor="middle" class="a-m">AAA Client (NAS)</text>
  <text x="350" y="84" text-anchor="middle" class="a-s">Method List: group → local</text>
  <text x="350" y="102" text-anchor="middle" class="a-s">Local DB (chỉ dùng khi mất AAA)</text>

  <line x1="448" y1="70" x2="528" y2="70" stroke="var(--status-ok)" stroke-width="2"/>
  <text x="488" y="56" text-anchor="middle" class="a-o">2. TACACS+</text>
  <text x="488" y="87" text-anchor="middle" class="a-s">hoặc RADIUS</text>

  <rect x="528" y="28" width="154" height="84" rx="10" fill="var(--status-ok-soft)" stroke="var(--status-ok)" stroke-width="1.6"/>
  <text x="605" y="52" text-anchor="middle" class="a-t">AAA Server</text>
  <text x="605" y="70" text-anchor="middle" class="a-o">Cisco ISE / FreeRADIUS</text>
  <text x="605" y="88" text-anchor="middle" class="a-s">TACACS+ TCP 49</text>
  <text x="605" y="102" text-anchor="middle" class="a-s">RADIUS UDP 1812/1813</text>

  <rect x="18" y="138" width="664" height="44" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="350" y="156" text-anchor="middle" class="a-s">Quy tắc vàng: Local fallback CHỈ kích hoạt khi AAA Server KHÔNG PHẢN HỒI (timeout),</text>
  <text x="350" y="172" text-anchor="middle" class="a-s">tuyệt đối KHÔNG chạy khi máy chủ AAA vẫn sống và trả lời từ chối (sai mật khẩu)!</text>
</svg>

### Bảng so sánh TACACS+ vs RADIUS (Trọng tâm đề thi 200-301 v2.0)

| Tiêu chí | TACACS+ (Terminal Access Controller Access-Control System Plus) | RADIUS (Remote Authentication Dial-In User Service) |
|---|---|---|
| **Nguồn gốc / Chuẩn** | Do Cisco phát triển, đã chuẩn hóa thông tin trong **RFC 8907** | Chuẩn mở **IETF** (**RFC 2865** xác thực & **RFC 2866** ghi vết) |
| **Giao thức truyền tải & Port** | **TCP port `49`** (tin cậy nhờ bắt tay 3 bước TCP) | **UDP port `1812`** (Auth) & **`1813`** (Acct) *(cũ: `1645`/`1646`)* |
| **Phạm vi mã hóa gói tin** | Mã hóa **TOÀN BỘ phần thân (body)** của gói tin (trừ header 12 byte) | Chỉ mã hóa **trường mật khẩu (password)** trong gói Access-Request; username & dữ liệu còn lại đi dạng chữ rõ! |
| **Cấu trúc A-A-A** | **Tách riêng** Authentication, Authorization, Accounting | **Gộp chung** Authentication và Authorization vào một quy trình; tách riêng Accounting |
| **Phân quyền từng lệnh CLI** | **Hỗ trợ mạnh** (có thể cấm riêng lệnh `reload` hoặc `no router ospf`) | **Hạn chế** (chủ yếu gán mức `privilege` tổng quát khi vào phiên) |
| **Trường hợp dùng chuẩn** | **Quản trị thiết bị mạng** (Device Administration — SSH/Console vào Router/Switch) | **Truy cập mạng người dùng** (Network Access — Wi-Fi 802.1X, VPN, xác thực cổng Switch) |

> **Lưu ý về cơ chế Fallback (`group TACACS_GRP local`):** Nếu máy chủ AAA **vẫn sống** và trả về `REJECT` (vì bạn gõ sai mật khẩu), Router sẽ **KHÔNG** thử sang tài khoản `local`! Nó chỉ rơi về `local` khi máy chủ AAA **không thể liên lạc được (unreachable / timeout)**.

## 4. Câu lệnh: Local User, SSHv2 & AAA Client (Cisco IOS XE)

### A. Tạo tài khoản cục bộ & bật SSHv2 (`Global Config` & `Line Config`)

```cisco
R1(config)# hostname R1
R1(config)# ip domain name lab.local
R1(config)# username admin privilege 15 algorithm-type scrypt secret StrongPass!2027
R1(config)# crypto key generate rsa modulus 2048
R1(config)# ip ssh version 2
R1(config)# line vty 0 4
R1(config-line)# transport input ssh
R1(config-line)# login local
R1(config-line)# end
```

Giải thích:
- `algorithm-type scrypt secret`: băm mật khẩu bằng **Type 9 (`scrypt`)** — thuật toán mạnh nhất trên IOS XE (trên Packet Tracer phiên bản cũ chưa hỗ trợ `algorithm-type scrypt`, bạn dùng `username admin privilege 15 secret StrongPass!2027` — Type 5 MD5).
- `crypto key generate rsa modulus 2048`: tạo cặp khóa RSA 2048-bit (bắt buộc phải đặt `hostname` khác mặc định và `ip domain name` trước khi sinh khóa).
- `transport input ssh`: **cấm hoàn toàn Telnet**, chỉ nhận phiên SSHv2 mã hóa.

### B. Cấu hình AAA Client với TACACS+ (`Global Config` — chuẩn IOS XE hiện đại)

```cisco
R1(config)# aaa new-model
R1(config)# tacacs server ISE-PRIMARY
R1(config-server-tacacs)# address ipv4 192.168.100.10
R1(config-server-tacacs)# key CiscoTacacsKey99
R1(config-server-tacacs)# exit
R1(config)# aaa group server tacacs+ TACACS_GRP
R1(config-sg-tacacs+)# server name ISE-PRIMARY
R1(config-sg-tacacs+)# exit
R1(config)# aaa authentication login default group TACACS_GRP local
R1(config)# aaa authorization exec default group TACACS_GRP local
R1(config)# aaa accounting exec default start-stop group TACACS_GRP
```

*(Với máy chủ RADIUS, thay khối máy chủ bằng:)*
```cisco
R1(config)# radius server RAD-PRIMARY
R1(config-radius-server)# address ipv4 192.168.100.20 auth-port 1812 acct-port 1813
R1(config-radius-server)# key CiscoRadiusKey99
R1(config-radius-server)# exit
R1(config)# aaa group server radius RAD_GRP
R1(config-sg-radius)# server name RAD-PRIMARY
R1(config-sg-radius)# exit
R1(config)# aaa authentication login VTY_LIST group RAD_GRP local
R1(config)# line vty 0 4
R1(config-line)# login authentication VTY_LIST
```

### C. Lệnh kiểm tra (`Privileged EXEC`)

```cisco
R1# show aaa servers
R1# show ip ssh
! Kiểm thử đăng nhập trực tiếp tới máy chủ TACACS+ (từ khóa legacy dùng cú pháp kiểm thử 1 dòng chuẩn IOS)
R1# test aaa group TACACS_GRP netops Pass1234 legacy
```

Output mẫu `show ip ssh`:

```ios-output
SSH Enabled - version 2.0
Authentication methods:publickey,keyboard-interactive,password
Authentication Publickey Algorithms:x509v3-ssh-rsa,rsa-sha2-512,rsa-sha2-256,ssh-rsa
Authentication timeout: 120 secs; Authentication retries: 3
Minimum expected Diffie Hellman key size : 2048 bits
```

Giải thích output:
- `SSH Enabled - version 2.0`: xác nhận Router đã chặn SSHv1 yếu kém và chỉ nhận SSHv2.
- `Authentication timeout: 120 secs; Authentication retries: 3`: tối đa 3 lần thử sai mật khẩu trong 120 giây trước khi ngắt kết nối.

## 5. Lab thực hành (Packet Tracer + PuTTY/Tera Term)

**Topology:** `Admin-PC (192.168.100.5/24)` ↔ `SW1 (2960)` ↔ `R1 (G0/0: 192.168.100.1/24)` + `AAA-Server (192.168.100.10/24)`.
1. Trên `AAA-Server` (Packet Tracer → tab **Services → AAA**): bật **Service On**, thêm Client Name `R1`, Client IP `192.168.100.1`, Secret `CiscoTacacsKey99`, Server Type `TACACS`, rồi tạo user `netops` / `LabPass123`.
2. Trên `R1`: cấu hình `hostname`, `ip domain-name`, RSA 2048-bit, `ip ssh version 2`, tài khoản local dự phòng `admin` / `LocalBackup!`, rồi bật `aaa new-model`, trỏ `tacacs server` về `192.168.100.10` và gán `aaa authentication login default group TACACS_GRP local`.
3. Từ `Admin-PC` (Command Prompt hoặc PuTTY trên máy thật nếu lab CML/GNS3): chạy `ssh -l netops 192.168.100.1` → xác nhận đăng nhập thành công bằng tài khoản trên AAA Server.
4. **Thử nghiệm Fallback:** Tắt dịch vụ AAA trên `AAA-Server` → SSH lại từ `Admin-PC` bằng tài khoản `admin` / `LocalBackup!` → xác nhận cơ chế `local` cứu hộ hoạt động trơn tru!

## 6. Lỗi hay gặp và cách troubleshoot

1. **Bật `aaa new-model` xong quên tạo tài khoản `local` hoặc quên thêm từ khóa `local` ở cuối Method List:** Ngay khi mất mạng tới AAA Server, mọi kỹ sư đều bị **khóa ngoài (lockout)** kể cả qua cổng Console! *Mẹo an toàn:* luôn tạo `username ... privilege 15 secret ...` **trước** khi gõ `aaa new-model` và luôn kết thúc Method List bằng `local`.
2. **Lệch Shared Secret (`key`) giữa Router và AAA Server:** Gói tin tới được máy chủ nhưng máy chủ giải mã sai nên từ chối đăng nhập. Dùng `debug tacacs` hoặc kiểm tra log trên AAA Server để phát hiện lỗi mismatch key.
3. **Không dùng được `login local` sau khi bật `aaa new-model`:** Khi `aaa new-model` đã bật, lệnh cũ `login local` trên `line vty` bị thay thế bằng **`login authentication <list-name | default>`**.

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm phân biệt TACACS+/RADIUS & Fallback, 1 bài troubleshooting khóa quyền đăng nhập AAA, 1 bài điền cấu hình CLI Local User + AAA TACACS+ và 2 flashcard ở khung luyện tập bên dưới.

## 8. Tóm tắt 5 dòng

1. **AAA** gồm 3 trụ cột độc lập: **Authentication** (xác thực danh tính), **Authorization** (phân quyền lệnh/mức độ) và **Accounting** (ghi nhật ký kiểm toán).
2. **TACACS+** chạy **TCP port 49**, mã hóa **toàn bộ phần thân gói**, tách riêng 3 chữ A nên là lựa chọn số 1 cho **quản trị thiết bị mạng** (phân quyền tới từng lệnh CLI).
3. **RADIUS** là chuẩn mở IETF chạy **UDP 1812/1813**, **chỉ mã hóa mật khẩu**, gộp Authentication + Authorization — phù hợp cho **truy cập mạng người dùng** (802.1X, Wi-Fi, VPN).
4. Phương thức dự phòng **`local`** ở cuối Method List **chỉ kích hoạt khi AAA Server không phản hồi (timeout/unreachable)**, tuyệt đối không chạy khi người dùng nhập sai mật khẩu.
5. Luôn tạo tài khoản cục bộ mã hóa (`secret`), bật **SSHv2** (`transport input ssh`) và kiểm thử đăng nhập trong phiên thứ 2 trước khi đóng phiên cấu hình hiện tại.

## 9. Nguồn tham khảo

- Cisco IOS XE 17 Security Configuration Guide — *Configuring TACACS+ & RADIUS*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_usr_aaa/configuration/xe-17/sec-usr-aaa-xe-17-book.html)
- IETF RFC 8907 — *The Terminal Access Controller Access-Control System Plus (TACACS+) Protocol*: [datatracker.ietf.org/doc/html/rfc8907](https://datatracker.ietf.org/doc/html/rfc8907)
- IETF RFC 2865 — *Remote Authentication Dial In User Service (RADIUS)*: [datatracker.ietf.org/doc/html/rfc2865](https://datatracker.ietf.org/doc/html/rfc2865)
- IETF RFC 2866 — *RADIUS Accounting*: [datatracker.ietf.org/doc/html/rfc2866](https://datatracker.ietf.org/doc/html/rfc2866)
