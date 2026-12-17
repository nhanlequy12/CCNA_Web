---
title: "Làm chủ Cisco IOS CLI từ con số 0"
objectiveCode: "0.6"
objectiveTitleEn: "Foundations – Navigating Cisco IOS CLI (Modes, Help, Config Files, Console/SSH)"
domainId: "stage-0"
order: 6
summary: "Hiểu hệ thống các chế độ lệnh (User EXEC, Privileged EXEC, Global Config, Interface Config), phím tắt CLI, quy tắc lưu running-config sang startup-config và kết nối Console."
estimatedMinutes: 45
labTools: ["Packet Tracer", "PuTTY/Tera Term"]
keyTerms: ["Cisco IOS", "User EXEC (>)", "Privileged EXEC (#)", "Global Config", "running-config", "startup-config", "NVRAM"]
---

## 1. Mục tiêu bài học & Học xong làm được gì

Bài này kết thúc **Giai đoạn 0 – Nền tảng**. Từ Domain 1 trở đi, bạn sẽ gõ và đọc lệnh **Cisco IOS / IOS XE** liên tục ở mọi bài học.

Học xong bài này, bạn sẽ làm được:
- Phân biệt ngay lập tức đang đứng ở chế độ (**CLI Mode**) nào chỉ qua dấu nhắc (`>`, `#`, `(config)#`, `(config-if)#`, `(config-line)#`).
- Dùng thành thạo trợ giúp ngữ cảnh `?`, phím `Tab`, lệnh `do`, và phím tắt chỉnh sửa lệnh (`Ctrl+A`, `Ctrl+E`, `Ctrl+Z`, `Ctrl+Shift+6`).
- Phân biệt bộ nhớ **RAM (`running-config`)** và **NVRAM (`startup-config`)** để không bao giờ mất trắng cấu hình khi khởi động lại thiết bị.
- Thực hiện cấu hình ban đầu chuẩn bảo mật: đặt `hostname`, `enable secret`, `service password-encryption`, `banner motd` và lưu cấu hình.

## 2. Vì sao cần? (Ví dụ thực tế)

Thiết bị mạng doanh nghiệp (Router ISR, Catalyst Switch) không có màn hình cắm chuột như Windows. Kỹ sư quản trị chúng qua **CLI (Command-Line Interface)** thông qua cáp **Console** (lần cài đặt đầu tiên) hoặc qua mạng bằng **SSH** (khi thiết bị đã có IP). Rất nhiều người mới bị báo lỗi `% Invalid input detected at '^' marker` chỉ vì gõ lệnh của mode `Global Config` lúc đang đứng ở `Privileged EXEC` — hiểu cây phân cấp mode sẽ loại bỏ 90% lỗi gõ lệnh ngay từ ngày đầu.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### Sơ đồ chuyển đổi giữa các Mode trong Cisco IOS CLI

<svg viewBox="0 0 700 220" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ chuyển đổi các mode lệnh trong Cisco IOS CLI">
  <style>
    .m-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .m-p { font: 700 12px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .m-c { font: 600 11px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .m-b { font: 500 10.5px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- User EXEC -->
  <rect x="14" y="22" width="150" height="68" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="89" y="45" text-anchor="middle" class="m-t">User EXEC</text>
  <text x="89" y="65" text-anchor="middle" class="m-p">Router&gt;</text>
  <text x="89" y="81" text-anchor="middle" class="m-b">Chỉ xem cơ bản</text>

  <!-- Arrow 1 -->
  <line x1="164" y1="48" x2="226" y2="48" stroke="var(--status-ok)" stroke-width="2"/>
  <text x="195" y="41" text-anchor="middle" class="m-c">enable</text>
  <line x1="226" y1="68" x2="164" y2="68" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="195" y="82" text-anchor="middle" class="m-b">disable</text>

  <!-- Privileged EXEC -->
  <rect x="228" y="22" width="176" height="68" rx="8" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="316" y="45" text-anchor="middle" class="m-t">Privileged EXEC</text>
  <text x="316" y="65" text-anchor="middle" class="m-p">Router#</text>
  <text x="316" y="81" text-anchor="middle" class="m-b">show, ping, copy, reload</text>

  <!-- Arrow 2 -->
  <line x1="404" y1="48" x2="486" y2="48" stroke="var(--status-ok)" stroke-width="2"/>
  <text x="445" y="41" text-anchor="middle" class="m-c">conf t</text>
  <line x1="486" y1="68" x2="404" y2="68" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="445" y="82" text-anchor="middle" class="m-b">exit / end</text>

  <!-- Global Config -->
  <rect x="488" y="22" width="196" height="68" rx="8" fill="var(--surface-panel)" stroke="var(--brand-accent)"/>
  <text x="586" y="45" text-anchor="middle" class="m-t">Global Configuration</text>
  <text x="586" y="65" text-anchor="middle" class="m-p">Router(config)#</text>
  <text x="586" y="81" text-anchor="middle" class="m-b">hostname, secret, route</text>

  <!-- Sub-modes -->
  <line x1="540" y1="90" x2="540" y2="134" stroke="var(--status-ok)" stroke-width="2"/>
  <line x1="635" y1="90" x2="635" y2="134" stroke="var(--status-ok)" stroke-width="2"/>
  <text x="492" y="118" text-anchor="middle" class="m-c">interface g0/0</text>
  <text x="646" y="118" text-anchor="start" class="m-c">line</text>

  <rect x="372" y="136" width="184" height="66" rx="8" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="464" y="159" text-anchor="middle" class="m-t">Interface Config</text>
  <text x="464" y="179" text-anchor="middle" class="m-p">Router(config-if)#</text>
  <text x="464" y="194" text-anchor="middle" class="m-b">ip address, no shut</text>

  <rect x="568" y="136" width="118" height="66" rx="8" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="627" y="159" text-anchor="middle" class="m-t">Line Config</text>
  <text x="627" y="179" text-anchor="middle" class="m-p">(config-line)#</text>
  <text x="627" y="194" text-anchor="middle" class="m-b">console / vty</text>

  <!-- Ctrl+Z shortcut back to # -->
  <path d="M 372 170 L 316 170 L 316 92" fill="none" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="275" y="152" text-anchor="middle" class="m-b">end hoặc Ctrl+Z</text>
  <text x="275" y="166" text-anchor="middle" class="m-b">(nhảy thẳng về #)</text>
</svg>

### Bộ nhớ quan trọng của thiết bị Cisco
- **RAM (bay hơi – mất khi tắt điện):** Chứa **running-config** (cấu hình đang áp dụng ngay lập tức khi bạn nhấn Enter), bảng định tuyến, bảng MAC, bảng ARP.
- **NVRAM (không bay hơi):** Chứa **startup-config** (cấu hình sẽ nạp vào RAM khi thiết bị khởi động).
- **Flash:** Chứa file hệ điều hành Cisco IOS/IOS XE (`.bin`).
- **ROM:** Chứa chương trình khởi động tối thiểu: **POST** (*tự kiểm tra phần cứng khi bật nguồn*), **Bootstrap** (*tìm và nạp file IOS từ Flash*) và **ROMMON** (*chế độ cứu hộ tối giản khi hỏng hệ điều hành IOS*).

### Các phím tắt cứu cánh khi gõ CLI
- `?`: Liệt kê mọi lệnh hoặc tham số hợp lệ ngay tại vị trí con trỏ (ví dụ `show ?` hoặc `sh?`).
- `Tab`: Tự hoàn thành từ khóa đang gõ dở (miễn là phần đã gõ đủ để không trùng lệnh khác, ví dụ `conf t` = `configure terminal`).
- `do <lệnh show>`: Chạy lệnh của mode `#` ngay khi đang đứng trong `(config)#` hoặc `(config-if)#` mà không cần thoát ra ngoài (ví dụ `R1(config-if)# do show ip int brief`).
- `Ctrl + Shift + 6`: Ngắt khẩn cấp khi lỡ gõ nhầm lệnh khiến IOS treo 30 giây đi tra cứu DNS (`Translating "..."...domain server (255.255.255.255)`). Để tắt hẳn tính năng tra DNS gây phiền này trong lab, gõ `no ip domain-lookup` ở Global Config!

## 4. Câu lệnh khởi tạo thiết bị chuẩn & Giải thích từng dòng

**Cú pháp & Ví dụ cấu hình cơ bản ban đầu (từ User EXEC `>` → Global Config → Privileged EXEC `#`):**

```cisco
Switch> enable
Switch# configure terminal
Switch(config)# hostname SW-Tang1
SW-Tang1(config)# no ip domain-lookup
SW-Tang1(config)# enable secret Cisc0!Admin2027
SW-Tang1(config)# service password-encryption
SW-Tang1(config)# banner motd # Truy cap trai phep bi nghiem cam! #
SW-Tang1(config)# line console 0
SW-Tang1(config-line)# password ConsolePass!
SW-Tang1(config-line)# login
SW-Tang1(config-line)# logging synchronous
SW-Tang1(config-line)# exec-timeout 5 0
SW-Tang1(config-line)# end
SW-Tang1# copy running-config startup-config
```

Giải thích từng câu lệnh quan trọng:
- `hostname SW-Tang1`: đổi dấu nhắc thiết bị để tránh cấu hình nhầm sang Switch/Router khác.
- `enable secret ...`: đặt mật khẩu bảo vệ bước vào Privileged EXEC `#`, sử dụng thuật toán băm mạnh (MD5 type 5 hoặc SHA-256/scrypt type 8/9 tùy phiên bản IOS XE) — **luôn ưu tiên `enable secret` thay vì `enable password`**.
- `service password-encryption`: che mờ các mật khẩu dạng plain-text còn lại (như mật khẩu `line console 0`) bằng mã hóa Type 7 trong `show running-config` (lưu ý: Type 7 chỉ tránh người đứng cạnh nhìn trộm, không phải mã hóa mạnh!).
- `logging synchronous`: ngăn các thông báo log hệ thống chen ngang cắt đôi dòng lệnh bạn đang gõ dở trên Console hoặc **VTY** (*Virtual Teletype — các đường phiên quản trị từ xa qua SSH/Telnet*).
- `exec-timeout 5 0`: tự động đăng xuất phiên Console nếu không thao tác sau 5 phút 0 giây.
- `copy running-config startup-config` (viết tắt `copy run start` hoặc `wr`): sao chép cấu hình từ RAM xuống NVRAM.

Kiểm tra phiên bản hệ điều hành & phần cứng ở mode **Privileged EXEC (`#`)** (ví dụ trên Cisco Router `R1`):

```cisco
R1# show version
```

Output rút gọn:

```ios-output
Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.1(4)M4
R1 uptime is 12 minutes
System image file is "flash0:c2900-universalk9-mz.SPA.151-4.M4.bin"
Cisco CISCO2911/K9 (revision 1.0) with 483328K/40960K bytes of memory.
Configuration register is 0x2102
```

Giải thích:
- `Version 15.1(4)M4`: phiên bản IOS đang chạy (`K9` nghĩa là hỗ trợ mã hóa SSH/crypto).
- `System image file`: đường dẫn file IOS lưu trong bộ nhớ Flash.
- `Configuration register is 0x2102`: giá trị mặc định trên **Router Cisco** cho biết khi khởi động sẽ nạp `startup-config` từ NVRAM (lưu ý: trên Switch Catalyst 2960 không dùng giá trị `0x2102` mà quản lý boot qua biến boot loader, còn Packet Tracer 2960 hiển thị `0xF`).

## 5. Lab thực hành (Packet Tracer + Mô phỏng PuTTY Console)

**Topology:** `1 PC` + `1 Switch 2960` nối bằng cáp **Console** (xanh dương nhạt) từ cổng `RS 232` của PC vào cổng `Console` của Switch.

**Đề bài:**
1. Mở `PC` → tab **Desktop → Terminal** → xác nhận thông số **9600 bps, 8 Data Bits, Parity None, 1 Stop Bit, Flow Control None** → bấm **OK**.
2. Thực hiện đầy đủ 7 cấu hình:
   - Đặt `hostname SW-Lab0`
   - Tắt tra DNS khi gõ nhầm (`no ip domain-lookup`)
   - Đặt `enable secret LabPass#1`
   - Đặt mật khẩu Console là `ConPass#1`, bật `login`, bật `logging synchronous`
   - Mã hóa mật khẩu plain-text (`service password-encryption`)
   - Tạo `banner motd`
   - Lưu cấu hình xuống NVRAM (`copy running-config startup-config`)
3. Kiểm tra bằng `show running-config` để xác nhận `enable secret` đã được băm (Type 5/8/9) còn mật khẩu console hiển thị mã Type 7 (`password 7 ...`).
4. Gõ `reload` → xác nhận khởi động lại → kiểm tra banner hiện ra, yêu cầu mật khẩu Console và `hostname SW-Lab0` vẫn còn nguyên!

## 6. Lỗi hay gặp và cách troubleshoot

- **Gõ đúng lệnh nhưng nhận `% Invalid input detected at '^' marker`:** Kiểm tra ngay dấu nhắc! Dấu `^` chỉ chính xác vị trí từ khóa sai hoặc đang đứng sai mode (ví dụ gõ `ip address` ở `(config)#` thay vì `(config-if)#`).
- **Gõ lệch chính tả ở mode `#` rồi màn hình bị treo 30 giây:** Do IOS tưởng bạn muốn Telnet tới một tên miền; nhấn `Ctrl + Shift + 6` để hủy, rồi vào Global Config gõ `no ip domain-lookup`.
- **Cấu hình xong quên `copy running-config startup-config`:** Mất điện hoặc gõ `reload` là toàn bộ cấu hình biến mất. Luôn kiểm tra bằng `show startup-config` trước khi kết thúc lab.
- **Đặt `line console 0` mật khẩu nhưng quên gõ lệnh `login`:** Thiết bị sẽ **không hỏi mật khẩu** khi cắm Console vì chưa kích hoạt kiểm tra đăng nhập!

## 7. Bài tập

Thực hành trắc nghiệm, đọc thông báo lỗi CLI và điền chuỗi lệnh cấu hình ban đầu ở bên dưới.

## 8. Tóm tắt 5 dòng

1. Dấu nhắc CLI cho biết chính xác quyền hạn: `>` (User EXEC), `#` (Privileged EXEC), `(config)#` (Global Config), `(config-if)#` (Interface Config).
2. Cấu hình đang chạy nằm ở **RAM (`running-config`)**; muốn giữ lại sau khi mất điện phải lưu xuống **NVRAM (`startup-config`)** bằng `copy run start`.
3. Luôn dùng `enable secret` (băm mạnh) thay vì `enable password`, và thêm `logging synchronous` + `no ip domain-lookup` để thao tác mượt.
4. Kết nối Console vật lý dùng PuTTY/Tera Term với thông số chuẩn Cisco: **9600-8-N-1, Flow Control None**.
5. Dùng `?` để xem lệnh hợp lệ, `Tab` để tự điền, `do` để chạy lệnh `show` từ trong mode cấu hình và `end` / `Ctrl+Z` để về thẳng `#`.

## 9. Nguồn tham khảo

- Cisco IOS Configuration Fundamentals Configuration Guide — *Using the Cisco IOS Command-Line Interface*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/fundamentals/configuration/15mt/fundamentals-15-mt-book/cf-cli-basics.html)
- Cisco — *Applying Correct Terminal Emulator Settings for Console Connections*: [cisco.com](https://www.cisco.com/c/en/us/support/docs/dial-access/asynchronous-connections/9321-terminal-settings.html)
- Cisco IOS Security Command Reference — *enable secret & service password-encryption*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/security/d1/sec-d1-cr-book/sec-cr-e1.html)
