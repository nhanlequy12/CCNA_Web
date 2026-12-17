---
title: "Sao lưu cấu hình & nâng cấp IOS an toàn qua SCP/SFTP"
objectiveCode: "4.2"
objectiveTitleEn: "4.2 Manage device configuration and software files using secure file transfer operations with SFTP/SCP"
domainId: "domain-4"
order: 24
summary: "So sánh truyền file bảo mật SCP/SFTP (TCP 22) với TFTP/FTP truyền thống, cấu hình IOS XE làm SCP Server, sao lưu running-config, chép file hệ điều hành và kiểm tra hàm băm MD5/SHA512 trước khi nạp khởi động."
estimatedMinutes: 35
labTools: ["Packet Tracer", "Host CLI"]
keyTerms: ["SCP (Secure Copy Protocol)", "SFTP (SSH File Transfer Protocol)", "TCP Port 22", "Flash File System", "verify /md5 & /sha512", "boot system"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `4.2` — *Manage device configuration and software files using secure file transfer operations with SFTP/SCP* (Domain 4.0 – 20%).

Học xong bài này, bạn sẽ làm được:
- Giải thích vì sao **SCP** và **SFTP** (đều chạy trên **SSH – TCP port 22**) thay thế hoàn toàn **TFTP** (UDP 69) và **FTP** (TCP 20/21) trong vận hành mạng hiện đại.
- Quản lý bộ nhớ thiết bị Cisco IOS XE (`show file systems`, `dir flash:`, `copy running-config startup-config`).
- Bật **SCP Server** trên thiết bị Cisco IOS XE, thực hành sao lưu file cấu hình (`running-config`) và tải file ảnh phần mềm IOS (`.bin`) bằng lệnh `copy scp:` / `copy sftp:`.
- Kiểm tra tính toàn vẹn file phần mềm bằng **`verify /md5`** hoặc **`verify /sha512`** và trỏ lệnh **`boot system`** trước khi khởi động lại.

## 2. Vì sao cần? (Ví dụ thực tế)

File `running-config` của một Router lõi chứa toàn bộ cấu trúc mạng nội bộ, danh sách lọc gói tin ACL, khóa chia sẻ (shared key) của VPN/AAA và mật khẩu băm. Nếu bạn sao lưu file đó bằng **TFTP** hay **FTP**, toàn bộ dữ liệu đi qua mạng dưới dạng **chữ rõ (plaintext)** — bất kỳ ai bắt gói tin ở giữa đều đọc trọn vẹn cấu hình công ty. Hơn nữa, TFTP chạy trên UDP không mã hóa và không có cơ chế xác thực người dùng nên rất dễ bị chèn file hệ điều hành giả mạo khi nâng cấp firmware.

**SCP** và **SFTP** đóng gói toàn bộ phiên truyền tệp vào trong đường hầm **SSHv2 (TCP 22)** — vừa bắt buộc xác thực người dùng, vừa mã hóa đầu-cuối, vừa có kiểm soát độ tin cậy của TCP.

## 3. Giải thích khái niệm & So sánh các giao thức truyền tệp

<svg viewBox="0 0 700 186" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Quy trình nâng cấp và sao lưu tệp an toàn qua đường hầm SSH TCP 22 dùng SCP và SFTP">
  <style>
    .s-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .s-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .s-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .s-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="20" y="24" width="180" height="82" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="110" y="48" text-anchor="middle" class="s-t">Backup / File Server</text>
  <text x="110" y="67" text-anchor="middle" class="s-m">192.168.100.50</text>
  <text x="110" y="85" text-anchor="middle" class="s-s">OpenSSH (SCP / SFTP)</text>
  <text x="110" y="99" text-anchor="middle" class="s-s">c9300-iosxe-17.9.bin</text>

  <rect x="224" y="42" width="252" height="46" rx="23" fill="var(--status-ok-soft)" stroke="var(--status-ok)" stroke-width="1.6"/>
  <text x="350" y="62" text-anchor="middle" class="s-o">Đường hầm mã hóa SSHv2 (TCP 22)</text>
  <text x="350" y="78" text-anchor="middle" class="s-s">SCP (chép thẳng) · SFTP (tương tác)</text>

  <line x1="200" y1="65" x2="224" y2="65" stroke="var(--status-ok)" stroke-width="2"/>
  <line x1="476" y1="65" x2="500" y2="65" stroke="var(--status-ok)" stroke-width="2"/>

  <rect x="500" y="24" width="180" height="82" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.6"/>
  <text x="590" y="48" text-anchor="middle" class="s-t">Cisco IOS XE Device</text>
  <text x="590" y="67" text-anchor="middle" class="s-m">flash: / bootflash:</text>
  <text x="590" y="85" text-anchor="middle" class="s-s">1. copy scp:/sftp: flash:</text>
  <text x="590" y="99" text-anchor="middle" class="s-s">2. verify /sha512 → boot</text>

  <rect x="20" y="124" width="660" height="44" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="350" y="142" text-anchor="middle" class="s-s">Chế độ Client: Router chủ động kéo/đẩy tệp tới Server bằng copy scp: hoặc copy sftp:</text>
  <text x="350" y="158" text-anchor="middle" class="s-s">Chế độ Server: bật ip scp server enable để PC dùng lệnh scp đẩy thẳng tệp vào flash Router</text>
</svg>

### Bảng so sánh TFTP, FTP, SCP và SFTP

| Giao thức | Transport & Port | Xác thực | Mã hóa dữ liệu | Đặc điểm chính trong quản trị Cisco |
|---|---|---|---|---|
| **TFTP** (Trivial FTP) | **UDP 69** | Không | Không (chữ rõ) | Rất nhẹ nhưng mất an toàn; chỉ nên dùng trong mạng lab cô lập hoặc cứu hộ ROMMON. |
| **FTP** (File Transfer Protocol) | **TCP 21** (điều khiển) & **TCP 20** (dữ liệu) | Có (chữ rõ!) | Không (chữ rõ) | Tin cậy hơn TFTP nhờ TCP nhưng gửi username/password và dữ liệu không mã hóa. |
| **SCP** (Secure Copy) | **TCP 22** (chạy trên SSH) | Có (mã hóa) | **Có (SSHv2)** | Sao chép tệp nhanh, đơn giản, không có menu duyệt thư mục tương tác; được hỗ trợ rộng rãi trên Cisco IOS & IOS XE (cả Client lẫn Server). |
| **SFTP** (SSH File Transfer Protocol) | **TCP 22** (chạy trên SSH) | Có (mã hóa) | **Có (SSHv2)** | Giàu tính năng hơn SCP: hỗ trợ liệt kê thư mục, tiếp tục truyền khi đứt giữa chừng (resume), quản lý quyền tệp; IOS XE hỗ trợ tốt ở vai trò Client (`copy sftp:`). |

> **Phân biệt hai khái niệm hay nhầm:** **SFTP** (*SSH File Transfer Protocol*, TCP 22) hoàn toàn **KHÁC** với **FTPS** (*FTP over TLS/SSL*, TCP 990 hoặc explicit trên TCP 21). CCNA 200-301 v2.0 mục tiêu `4.2` tập trung vào **SCP và SFTP** (đều dùng nền tảng SSH TCP 22).

## 4. Câu lệnh: Quản lý tệp & Truyền tệp an toàn (Cisco IOS XE)

### A. Kiểm tra dung lượng trống trước khi chép ảnh IOS (`Privileged EXEC`)

```cisco
R1# show file systems
R1# dir flash:
```

Output mẫu `dir flash:` (rút gọn):

```ios-output
Directory of bootflash:/

   11  -rw-    518422112  Jan 15 2026 09:12:04 +00:00  c8000v-universalk9.17.09.04a.SPA.bin
   12  -rw-         4218  Feb 02 2026 14:20:11 +00:00  backup-r1.cfg

5242880000 bytes total (4112945152 bytes free)
```

Giải thích: luôn kiểm tra cột **`bytes free`** ở dòng cuối để chắc chắn còn đủ chỗ cho file ảnh IOS XE mới (thường nặng 500 MB – 1.2 GB) trước khi chép!

### B. Sao lưu cấu hình & Tải ảnh phần mềm ở vai trò Client (`Privileged EXEC`)

```cisco
! 1. Sao lưu running-config lên máy chủ SCP (hoặc SFTP)
R1# copy running-config scp://netops@192.168.100.50/backups/R1-2026.cfg

! 2. Tải ảnh IOS XE mới từ máy chủ SFTP về bộ nhớ flash:
R1# copy sftp://netops@192.168.100.50/images/c8000v-17.12.02.bin flash:
```

### C. Bật thiết bị Cisco IOS XE làm SCP Server (`Global Config`)

Để máy tính quản trị (Linux/macOS/Windows OpenSSH) chủ động đẩy tệp thẳng vào Router bằng lệnh `scp local.cfg admin@192.168.100.1:flash:/`, Router cần đủ 4 điều kiện: **SSHv2**, **AAA authentication & authorization exec**, tài khoản **Privilege 15**, và lệnh **`ip scp server enable`**:

```cisco
R1(config)# aaa new-model
R1(config)# aaa authentication login default local
R1(config)# aaa authorization exec default local
R1(config)# username admin privilege 15 secret StrongPass!2027
R1(config)# ip scp server enable
R1(config)# end
```

### D. Xác minh toàn vẹn file (Hash Verification) & Trỏ file khởi động (`Privileged EXEC` & `Global Config`)

```cisco
! Kiểm tra hàm băm SHA-512 (hoặc MD5) đối chiếu với mã Cisco công bố trên software.cisco.com
R1# verify /sha512 flash:c8000v-17.12.02.bin
! Hoặc trên IOS cũ hơn:
R1# verify /md5 flash:c2900-universalk9-mz.SPA.157-3.M8.bin
```

Output mẫu:

```ios-output
............................................................................Done!
verify /md5 (flash:c2900-universalk9-mz.SPA.157-3.M8.bin) = 8f4e2b91c0d4a7e35b219f6a0e3d11c4
```

Sau khi mã băm khớp **100%** với website Cisco, tiến hành trỏ file khởi động, lưu cấu hình rồi mới `reload`:

```cisco
R1(config)# no boot system
R1(config)# boot system flash:c8000v-17.12.02.bin
R1(config)# end
R1# copy running-config startup-config
R1# show boot
R1# reload
```

## 5. Lab thực hành (Host CLI + Packet Tracer)

*(Lưu ý: Packet Tracer hiện chỉ mô phỏng giao thức TFTP/FTP trong lệnh `copy`; bạn dùng máy thật Windows PowerShell / Linux để thực hành cú pháp `scp`/`sftp` thật, đồng thời làm quy trình `dir flash:` → `copy` → `boot system` → `reload` trong Packet Tracer.)*

1. **Trong Packet Tracer:** Dựng `R1 (2911)` nối với `Server0`. Chạy `dir flash:` ghi lại tên file `.bin` hiện có, sao lưu `running-config` ra server, kiểm tra lệnh `show version` xem dòng `System image file is "..."`.
2. **Trên máy tính thật (Windows PowerShell / Linux Terminal):** Kiểm tra công cụ OpenSSH Client có sẵn bằng lệnh `scp` và `sftp` (cú pháp đẩy tệp vào Router IOS XE đã bật SCP Server):
```bash
scp -O ./R1-new.cfg admin@192.168.100.1:flash:/R1-new.cfg
```
*(Cờ `-O` trên OpenSSH 9.x ép dùng giao thức SCP truyền thống khi thiết bị Cisco cũ chỉ bật SCP Server mà chưa bật SFTP Server!)*

## 6. Lỗi hay gặp và cách troubleshoot

1. **Bật `ip scp server enable` rồi nhưng vẫn bị `Privilege denied` khi chép file:** Nguyên nhân kinh điển là thiếu **`aaa authorization exec default local`** hoặc tài khoản đăng nhập **không có `privilege 15`**! SCP Server trên IOS XE bắt buộc tài khoản phải đạt mức quyền 15 mới cho phép đọc/ghi hệ thống file.
2. **Lỗi `OpenSSH 9.0+` từ máy tính chạy lệnh `scp` báo `subsystem request failed on channel 0`:** Từ bản OpenSSH 9.0, lệnh `scp` mặc định chuyển sang dùng giao thức SFTP ngầm bên dưới; nếu thiết bị Cisco chỉ bật `ip scp server enable` thì cần thêm cờ **`scp -O`** để ép dùng đúng giao thức SCP.
3. **Nâng cấp IOS xong gõ `reload` nhưng quên kiểm tra hàm băm hoặc quên `copy running-config startup-config`:** File bị lỗi bit giữa chừng sẽ khiến Router rơi vào chế độ cứu hộ **ROMMON (`rommon 1 >`)**; quên lưu startup-config sẽ mất lệnh `boot system` mới trỏ.

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm về SCP/SFTP & hàm băm, 1 bài điền cấu hình bật SCP Server trên Cisco IOS XE (AAA + `ip scp server enable`) và 1 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **SCP** và **SFTP** đều chạy trên đường hầm mã hóa **SSHv2 (TCP port 22)**, thay thế cho TFTP (UDP 69) và FTP (TCP 20/21) vốn truyền chữ rõ kém an toàn.
2. **SFTP** hỗ trợ thao tác tương tác trên thư mục và nối tiếp khi đứt mạng (resume), trong khi **SCP** tập trung vào sao chép tệp trực tiếp, gọn nhẹ.
3. Để IOS XE làm **SCP Server**, cần đủ: SSHv2 + `aaa new-model` + `aaa authorization exec` + tài khoản **`privilege 15`** + lệnh **`ip scp server enable`**.
4. Trước khi nâng cấp phần mềm IOS, luôn làm đúng 4 bước: kiểm tra trống bộ nhớ (`dir flash:`) → sao chép bằng `copy scp:`/`sftp:` → xác minh toàn vẹn **`verify /md5` hoặc `/sha512`** → trỏ **`boot system`** + lưu `startup-config`.
5. Lệnh `copy running-config startup-config` (hoặc `wr`) là bắt buộc sau khi đặt `boot system`, nếu không thiết bị sẽ khởi động lại ảnh cũ.

## 9. Nguồn tham khảo

- Cisco IOS XE 17 Security Configuration Guide — *Configuring Secure Copy (SCP)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_usr_ssh/configuration/xe-17/sec-usr-ssh-xe-17-book.html)
- Cisco IOS Configuration Fundamentals Command Reference — *copy, dir, verify, boot system*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/fundamentals/command/cf_command_ref.html)
- IETF RFC 4251 — *The Secure Shell (SSH) Protocol Architecture*: [datatracker.ietf.org/doc/html/rfc4251](https://datatracker.ietf.org/doc/html/rfc4251)
