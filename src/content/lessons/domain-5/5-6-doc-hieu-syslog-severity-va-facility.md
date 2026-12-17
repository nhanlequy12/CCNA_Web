---
title: "Syslog: Cấu trúc bản tin, 8 cấp độ Severity (0–7) và Facility"
objectiveCode: "5.6"
objectiveTitleEn: "5.6 Interpret syslog message content, severity levels, and facilities"
domainId: "domain-5"
order: 35
summary: "Giải phẫu từng thành phần trong thông điệp Syslog Cisco IOS (%FACILITY-SEVERITY-MNEMONIC), thuộc lòng 8 cấp độ Severity từ 0 đến 7, cách lọc ngưỡng logging trap, gửi log qua UDP 514 và đồng bộ thời gian NTP."
estimatedMinutes: 35
labTools: ["Packet Tracer", "Wireshark"]
keyTerms: ["Syslog (UDP 514)", "Facility", "Severity Levels (0–7)", "Mnemonic", "logging trap / logging buffered", "terminal monitor"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `5.6` — *Interpret syslog message content, severity levels, and facilities* (Domain 5.0 – 10%).

Học xong bài này, bạn sẽ làm được:
- Đọc hiểu chính xác mọi thành phần của một dòng thông điệp Syslog trên Cisco IOS: dấu thời gian (**Timestamp**), **Facility** (phân hệ phát sinh), **Severity** (cấp độ nghiêm trọng `0–7`), **Mnemonic** (mã sự kiện) và phần mô tả chi tiết.
- Thuộc lòng cả tên, số thứ tự và quy tắc lọc ngưỡng của **8 cấp độ Severity (0–7)** — biết rõ số **càng nhỏ thì càng nghiêm trọng**.
- Cấu hình lưu log tập trung về **Syslog Server (UDP port `514`)**, bộ đệm RAM (`logging buffered`), bật hiển thị log thời gian thực trên phiên SSH (`terminal monitor`) và gắn mốc thời gian chính xác (`service timestamps log datetime msec`).

## 2. Vì sao cần? (Ví dụ thực tế)

3 giờ sáng, một cổng uplink trên Switch lõi chập chờn mất tín hiệu 10 giây rồi tự lên lại, làm rớt toàn bộ phiên giao dịch ngân hàng nhưng đến 8 giờ sáng khi kỹ sư đi làm thì mọi đèn đều đang xanh bình thường! Nếu không có **Syslog** lưu lại lịch sử sự kiện tập trung trên máy chủ bên ngoài (kèm mốc giờ chuẩn đồng bộ từ giao thức **NTP – Network Time Protocol**, chạy UDP port `123`), bạn hoàn toàn mù tịt không biết chuyện gì đã xảy ra lúc 3 giờ sáng.

Đọc hiểu nhanh dòng Syslog kiểu `%LINK-3-UPDOWN` hay `%OSPF-5-ADJCHG` là kỹ năng tối thiểu giúp kỹ sư trực mạng khoanh vùng sự cố chỉ trong vài giây.

## 3. Giải thích khái niệm: Giải phẫu bản tin Syslog & 8 cấp độ Severity

### A. Giải phẫu một dòng Syslog chuẩn Cisco IOS

<svg viewBox="0 0 700 168" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Giải phẫu thông điệp Syslog Cisco: Timestamp, Facility LINK, Severity 3 Error, Mnemonic UPDOWN và Description">
  <style>
    .y-t { font: 700 11.5px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .y-m { font: 700 11px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .y-w { font: 700 11px "JetBrains Mono", monospace; fill: var(--status-warn); }
    .y-o { font: 700 11px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .y-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- Raw syslog bar -->
  <rect x="16" y="14" width="668" height="44" rx="9" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="350" y="40" text-anchor="middle" class="y-m">*May 12 08:41:22.104:  %LINK - 3 - UPDOWN:  Interface GigabitEthernet0/1, changed state to down</text>

  <!-- Callouts -->
  <rect x="16" y="84" width="144" height="68" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="88" y="105" text-anchor="middle" class="y-t">Timestamp</text>
  <text x="88" y="123" text-anchor="middle" class="y-s">Ngày &amp; giờ ms</text>
  <text x="88" y="140" text-anchor="middle" class="y-s">(* = chưa đồng bộ NTP!)</text>

  <rect x="172" y="84" width="114" height="68" rx="8" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="229" y="105" text-anchor="middle" class="y-m">Facility</text>
  <text x="229" y="123" text-anchor="middle" class="y-t">LINK</text>
  <text x="229" y="140" text-anchor="middle" class="y-s">Phân hệ sinh log</text>

  <rect x="298" y="84" width="116" height="68" rx="8" fill="var(--status-warn-soft)" stroke="var(--status-warn)"/>
  <text x="356" y="105" text-anchor="middle" class="y-w">Severity</text>
  <text x="356" y="123" text-anchor="middle" class="y-t">3 (Error)</text>
  <text x="356" y="140" text-anchor="middle" class="y-s">0 nặng → 7 nhẹ</text>

  <rect x="426" y="84" width="118" height="68" rx="8" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="485" y="105" text-anchor="middle" class="y-o">Mnemonic</text>
  <text x="485" y="123" text-anchor="middle" class="y-t">UPDOWN</text>
  <text x="485" y="140" text-anchor="middle" class="y-s">Mã nhận dạng lỗi</text>

  <rect x="556" y="84" width="128" height="68" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="620" y="105" text-anchor="middle" class="y-t">Description</text>
  <text x="620" y="123" text-anchor="middle" class="y-s">Chi tiết sự kiện</text>
  <text x="620" y="140" text-anchor="middle" class="y-s">(cổng Gi0/1 down)</text>
</svg>

- **Dấu đầu mốc thời gian cực tinh tế trên Cisco IOS:**
  - Ký tự **`*`** đứng trước ngày giờ (`*May 12...`): đồng hồ hệ thống **chưa có nguồn tin cậy** (chưa đồng bộ NTP!).
  - Ký tự **`.`** đứng trước ngày giờ (`.May 12...`): đã từng cấu hình NTP nhưng hiện **mất đồng bộ** với NTP Server.
  - **Không có ký tự** (`May 12...`): đồng hồ đã **đồng bộ chuẩn xác với NTP**!
- **Facility (Phân hệ):** Cho biết thành phần nào trên thiết bị tạo ra thông điệp — ví dụ: `LINK` (tầng vật lý cổng), `LINEPROTO` (tầng Data Link), `OSPF` (định tuyến OSPF), `SYS` (hệ điều hành IOS), `SEC` / `PORT_SECURITY` (bảo mật), `DHCP_SNOOPING`, `SPANTREE`.
- **Mnemonic:** Chuỗi chữ in hoa ngắn gọn mô tả sự kiện (`UPDOWN`, `CONFIG_I`, `ADJCHG`, `PSECURE_VIOLATION`, `RELOAD`).

### B. Bảng 8 cấp độ Severity (RFC 5424 & Cisco IOS — Bắt buộc thuộc 100%!)
**Câu thần chú tiếng Anh cực dễ thuộc (theo đúng thứ tự `0 → 7`):**
> **E**very **A**wesome **C**isco **E**ngineer **W**ill **N**eed **I**cecream **D**aily!

| Mức (Level) | Từ khóa (Keyword) | Ý nghĩa mức độ nghiêm trọng | Ví dụ sự kiện Cisco thực tế |
|---|---|---|---|
| **`0`** | **Emergencies** | Hệ thống tê liệt không thể sử dụng (nặng nhất!) | Lỗi nghiêm trọng khiến thiết bị sập/treo hoàn toàn |
| **`1`** | **Alerts** | Cần can thiệp xử lý **ngay lập tức** | Quá nhiệt nghiêm trọng, hỏng nguồn chính |
| **`2`** | **Critical** | Tình trạng tới hạn | Lỗi phần cứng nặng, tràn bộ nhớ hệ thống |
| **`3`** | **Errors** | Điều kiện lỗi ảnh hưởng vận hành | `%LINK-3-UPDOWN` (cổng vật lý vừa rớt xuống `down`) |
| **`4`** | **Warnings** | Cảnh báo nguy cơ tiềm ẩn | `%CDP-4-NATIVE_VLAN_MISMATCH` (lệch Native VLAN!) |
| **`5`** | **Notifications** | Sự kiện bình thường nhưng **quan trọng cần chú ý** | `%LINEPROTO-5-UPDOWN`, `%SYS-5-CONFIG_I` (có người vừa sửa config), `%OSPF-5-ADJCHG` |
| **`6`** | **Informational** | Thông tin hoạt động thường nhật | `%SEC-6-IPACCESSLOGP` (ACL khớp dòng có `log`), đăng nhập SSH thành công |
| **`7`** | **Debugging** | Thông tin gỡ lỗi chi tiết nhất (sinh rất nhiều log!) | Kết quả khi bật lệnh `debug ip ospf events` |

> **Quy tắc lọc ngưỡng vàng (Rất hay hỏi trong CCNA!):** Khi bạn cấu hình `logging trap <level>` (ví dụ `logging trap warnings` — mức **`4`**), thiết bị sẽ gửi **cả mức `4` LẪN TẤT CẢ CÁC MỨC SỐ NHỎ HƠN (nghiêm trọng hơn)**: tức là gửi mức **`0, 1, 2, 3, 4`** — và **bỏ qua** mức `5, 6, 7`! *(Mặc định của `logging trap` là **`informational` (6)** — gửi `0` tới `6`, không gửi `7 Debugging`.)*

## 4. Câu lệnh cấu hình & Đọc Syslog (Cisco IOS)

### A. Cấu hình Syslog đầy đủ chuẩn vận hành (`Global Config`)

```cisco
! 1. Bật gắn ngày giờ chính xác đến mili-giây trên mọi dòng log
R1(config)# service timestamps log datetime msec

! 2. Chỉ định địa chỉ IP của Syslog Server (mặc định gửi qua UDP port 514)
R1(config)# logging host 192.168.100.50

! 3. Chọn mức ngưỡng log gửi về Syslog Server (warnings = gửi 0, 1, 2, 3, 4)
R1(config)# logging trap warnings

! 4. Bật lưu log vào bộ đệm RAM cục bộ (dung lượng 16384 byte, mức 0..6)
R1(config)# logging buffered 16384 informational

! 5. Tránh chữ Syslog nhảy đè lên dòng lệnh bạn đang gõ ở Console/VTY
R1(config)# line console 0
R1(config-line)# logging synchronous
R1(config-line)# line vty 0 4
R1(config-line)# logging synchronous
R1(config-line)# end
```

### B. Bật xem log trực tiếp trên phiên SSH & Đọc log đã lưu (`Privileged EXEC`)

```cisco
! Mặc định phiên SSH/VTY KHÔNG tự in Syslog ra màn hình — phải gõ lệnh này!
R1# terminal monitor

! Xem toàn bộ cấu hình logging và các bản tin lưu trong RAM buffer
R1# show logging
```

Output mẫu `show logging` (rút gọn):

```ios-output
Syslog logging: enabled (0 messages dropped, 0 messages rate-limited)
    Console logging: level debugging, 42 messages logged
    Monitor logging: level debugging, 0 messages logged
    Buffer logging:  level informational, 42 messages logged
    Trap logging: level warnings, 18 message lines logged
        Logging to 192.168.100.50  (udp port 514, audit disabled, link up), 18 message lines logged

Log Buffer (16384 bytes):
May 12 08:41:22.104: %LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down
May 12 08:41:23.104: %LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/1, changed state to down
May 12 08:42:05.311: %SYS-5-CONFIG_I: Configured from console by admin on vty0 (192.168.100.5)
```

Giải thích từng chi tiết cực giá trị:
- `Trap logging: level warnings ... Logging to 192.168.100.50 (udp port 514)`: chỉ gửi các dòng mức `0–4` về Syslog Server; do đó dòng `%LINK-3-UPDOWN` (mức 3) **được gửi đi**, còn dòng `%SYS-5-CONFIG_I` (mức 5) chỉ lưu trong RAM buffer chứ **không gửi** về Syslog Server!
- `Configured from console by admin on vty0 (192.168.100.5)`: cho biết chính xác ai (`admin`) từ IP nào (`192.168.100.5`) vừa vào sửa cấu hình!

## 5. Lab thực hành (Packet Tracer + Wireshark)

**Topology:** `R1 (G0/0: 192.168.100.1/24)` ↔ `SW1` ↔ `Syslog-Server (192.168.100.50/24)`.
1. Trên `Syslog-Server` (Packet Tracer → tab **Services → SYSLOG**): bật **Service On**.
2. Trên `R1`: cấu hình `service timestamps log datetime msec`, `logging host 192.168.100.50`, và `logging trap notifications` (mức `0–5`).
3. Vào `interface loopback 0` gõ `ip address 1.1.1.1 255.255.255.255` rồi thoát về Privileged EXEC (`end`).
4. Mở tab **SYSLOG** trên `Syslog-Server`: quan sát ngay 3 bản tin vừa bay sang (`%LINK-3-UPDOWN`, `%LINEPROTO-5-UPDOWN`, `%SYS-5-CONFIG_I`)! Đổi sang `logging trap errors` (mức `0–3`), thử vào/ra `conf t` lại → xác nhận `%SYS-5-CONFIG_I` (mức 5) không còn được đẩy sang server nữa!

## 6. Lỗi hay gặp và cách troubleshoot

1. **Đăng nhập SSH vào Router chạy `debug` nhưng màn hình hoàn toàn im lặng không hiện dòng log nào:** Do mặc định Cisco chỉ in Syslog ra **Console**, còn phiên VTY (SSH) tắt sẵn Monitor Logging! Chỉ cần chạy lệnh **`terminal monitor`** ở Privileged EXEC Mode là log hiện ngay (tắt bằng `terminal no monitor`).
2. **Syslog Server không nhận được dòng `%SYS-5-CONFIG_I` dù `show logging` vẫn thấy:** Do cấu hình `logging trap warnings` (mức 4) hoặc `errors` (mức 3) đã chặn mất mức `5` (`Notifications`)! Nâng lên `logging trap notifications` (5) hoặc `informational` (6).
3. **Log giữa 2 Router lệch nhau 7 tiếng không thể ghép mốc sự cố:** Quên cấu hình **NTP** đồng bộ đồng hồ (dấu hiệu: có dấu `*` đứng đầu dòng timestamp trong `show logging`) hoặc quên đặt múi giờ (`clock timezone ICT 7`).

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm đọc hiểu bản tin Syslog & quy tắc lọc 0–7, 1 bài troubleshooting `show logging` thiếu log về Server, 1 bài điền cấu hình Syslog và 2 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **Syslog** gửi bản tin sự kiện tập trung từ thiết bị mạng về máy chủ qua **UDP port `514`** với cấu trúc chuẩn `%FACILITY-SEVERITY-MNEMONIC: description`.
2. Thuộc lòng **8 mức độ Severity (`0–7`)** — số càng nhỏ càng nghiêm trọng: `0 Emergencies`, `1 Alerts`, `2 Critical`, `3 Errors`, `4 Warnings`, `5 Notifications`, `6 Informational`, `7 Debugging`.
3. Lệnh **`logging trap <level>`** gửi mức được chọn **và mọi mức số nhỏ hơn (nghiêm trọng hơn)** (mặc định là `6 informational` = gửi `0..6`).
4. Để thấy Syslog/Debug trực tiếp trong phiên SSH, gõ **`terminal monitor`** ở Privileged EXEC; để tránh log nhảy đè dòng gõ lệnh, dùng **`logging synchronous`** trên line Console/VTY.
5. Luôn bật **`service timestamps log datetime msec`** kết hợp **NTP** để mốc thời gian nhật ký đồng bộ tuyệt đối giữa mọi thiết bị mạng.

## 9. Nguồn tham khảo

- IETF RFC 5424 — *The Syslog Protocol*: [datatracker.ietf.org/doc/html/rfc5424](https://datatracker.ietf.org/doc/html/rfc5424)
- Cisco Catalyst 9300 IOS XE 17.9 System Management Configuration Guide — *Configuring System Message Logging (Syslog)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/sys_mgmt/b_179_sys_mgmt_9300_cg.html)
- Cisco IOS System Management Command Reference — *logging host, logging trap, show logging*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/esm/command/esm-cr-book.html)
