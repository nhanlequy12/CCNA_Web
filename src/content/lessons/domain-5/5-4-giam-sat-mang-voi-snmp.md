---
title: "Giám sát mạng với SNMP (Manager, Agent, MIB, OID, Trap/Inform, v2c vs v3)"
objectiveCode: "5.4"
objectiveTitleEn: "5.4 Describe the function of SNMP in network operations"
domainId: "domain-5"
order: 33
summary: "Nắm chắc kiến trúc giám sát mạng SNMP (NMS Manager, Agent, MIB, OID), phân biệt cổng UDP 161 và UDP 162, cơ chế Polling (Get/Set) vs Trap/Inform, và so sánh bảo mật giữa SNMPv1, SNMPv2c và SNMPv3 (authPriv)."
estimatedMinutes: 35
labTools: ["Wireshark"]
keyTerms: ["SNMP (Simple Network Management Protocol)", "NMS Manager & Agent", "MIB & OID", "UDP 161 vs UDP 162", "Trap vs Inform", "SNMPv3 (noAuthNoPriv / authNoPriv / authPriv)"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `5.4` — *Describe the function of SNMP in network operations* (Domain 5.0 – 10%).

Học xong bài này, bạn sẽ làm được:
- Giải thích mối quan hệ giữa **SNMP Manager (NMS)**, **SNMP Agent**, **MIB (Management Information Base)** và **OID (Object Identifier)**.
- Phân biệt rõ lưu lượng **Polling** (**UDP port `161`** — `Get`, `GetNext`, `GetBulk`, `Set`) với thông báo sự kiện bất thường (**UDP port `162`** — **`Trap`** không xác nhận vs **`Inform`** có xác nhận ACK).
- So sánh chính xác 3 phiên bản **SNMPv1**, **SNMPv2c** và **SNMPv3** — đặc biệt là 3 mức bảo mật của SNMPv3 (`noAuthNoPriv`, `authNoPriv`, **`authPriv`**).

## 2. Vì sao cần? (Ví dụ thực tế)

Làm sao phòng trực mạng NOC có thể nhìn lên một màn hình duy nhất (Zabbix, PRTG, SolarWinds, LibreNMS) và biết ngay lập tức: *Switch tầng 4 đang dùng CPU 92%, đường cáp quang lên ISP đang nghẽn 98% băng thông, hay nguồn điện phụ PSU-2 của Router lõi vừa cháy?*

Họ không ngồi SSH gõ `show processes cpu` hay `show interfaces` mỗi 5 phút trên 300 thiết bị! Họ dùng **SNMP (Simple Network Management Protocol)** — giao thức chuẩn IETF giúp máy chủ giám sát tự động thu thập số liệu hiệu năng theo chu kỳ (**polling**) và nhận cảnh báo tức thì (**trap/inform**) ngay khi phần cứng hay cổng mạng gặp sự cố.

## 3. Giải thích khái niệm: Kiến trúc SNMP, Cổng UDP & Các phiên bản

### A. 4 thành phần cốt lõi của hệ thống SNMP
- **SNMP Manager (NMS — Network Management System):** Máy chủ giám sát trung tâm (ví dụ PRTG, Zabbix, Cisco Catalyst Center) chủ động hỏi thông số, vẽ đồ thị băng thông/CPU và nhận cảnh báo.
- **SNMP Agent:** Tiến trình phần mềm chạy sẵn bên trong Router, Switch, Firewall, Access Point hoặc máy chủ, lắng nghe yêu cầu từ Manager và đẩy cảnh báo khi có sự kiện.
- **MIB (Management Information Base):** Cơ sở dữ liệu có cấu trúc hình cây (giống mục lục thư viện) lưu trữ danh sách tất cả các biến trạng thái có thể đo được trên thiết bị (nhiệt độ, lưu lượng in/out của cổng, thời gian hoạt động `sysUpTime`, tên thiết bị `sysName`).
- **OID (Object Identifier):** Địa chỉ số duy nhất trỏ tới đúng một biến cụ thể trong cây MIB — ví dụ `1.3.6.1.2.1.1.3.0` chính là `sysUpTime` (thời gian thiết bị đã chạy kể từ lần khởi động gần nhất).

<svg viewBox="0 0 700 185" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Kiến trúc giao tiếp SNMP giữa NMS Manager và Router SNMP Agent dùng UDP 161 cho Get/Set và UDP 162 cho Trap/Inform">
  <style>
    .m-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .m-m { font: 600 10px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .m-o { font: 700 10px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .m-w { font: 700 10px "JetBrains Mono", monospace; fill: var(--status-warn); }
    .m-s { font: 500 9.5px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="12" y="20" width="168" height="102" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.6"/>
  <text x="96" y="44" text-anchor="middle" class="m-t">SNMP Manager (NMS)</text>
  <text x="96" y="64" text-anchor="middle" class="m-m">192.168.100.50</text>
  <text x="96" y="84" text-anchor="middle" class="m-s">Zabbix / PRTG</text>
  <text x="96" y="104" text-anchor="middle" class="m-s">Nghe cảnh báo UDP 162</text>

  <!-- Arrow 1: Polling UDP 161 -->
  <line x1="180" y1="50" x2="520" y2="50" stroke="var(--brand-accent)" stroke-width="2"/>
  <text x="350" y="34" text-anchor="middle" class="m-m">Polling: Get / GetNext / GetBulk / Set →</text>
  <text x="350" y="45" text-anchor="middle" class="m-s">(Gửi tới đích UDP 161)</text>

  <!-- Arrow 2: Trap/Inform UDP 162 -->
  <line x1="520" y1="98" x2="180" y2="98" stroke="var(--status-warn)" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="350" y="88" text-anchor="middle" class="m-w">← Cảnh báo: Trap (no ACK) / Inform (ACK)</text>
  <text x="350" y="112" text-anchor="middle" class="m-s">(Agent đẩy lên đích UDP 162)</text>

  <rect x="520" y="20" width="168" height="102" rx="10" fill="var(--status-ok-soft)" stroke="var(--status-ok)" stroke-width="1.6"/>
  <text x="604" y="44" text-anchor="middle" class="m-t">SNMP Agent (Router)</text>
  <text x="604" y="64" text-anchor="middle" class="m-o">Nghe Polling UDP 161</text>
  <text x="604" y="84" text-anchor="middle" class="m-s">Cây MIB &amp; OID nội bộ</text>
  <text x="604" y="104" text-anchor="middle" class="m-s">1.3.6.1.2.1.1.3.0</text>

  <rect x="40" y="138" width="620" height="32" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="350" y="158" text-anchor="middle" class="m-s">Mẹo nhớ cổng: 161 (Manager hỏi Agent) · 162 (Agent chủ động báo Trap/Inform lên Manager)</text>
</svg>

### B. Các bản tin SNMP chính (Messages)
- **GetRequest / GetNextRequest:** Manager đọc giá trị 1 OID (hoặc OID kế tiếp trong bảng MIB).
- **GetBulkRequest** *(từ v2c trở lên)*: Manager đọc **một loạt nhiều OID** trong 1 lần hỏi (rất hiệu quả khi kéo bảng 48 cổng Switch).
- **SetRequest:** Manager **thay đổi** một tham số trên thiết bị (yêu cầu quyền Read-Write `RW` — thực tế ít dùng vì bảo mật kém hơn SSH/NETCONF).
- **Trap (UDP 162):** Agent tự gửi cảnh báo khi sự cố xảy ra (ví dụ link down) — **KHÔNG yêu cầu NMS xác nhận lại** (nếu rớt gói trên đường UDP là mất luôn cảnh báo!).
- **Inform (UDP 162)** *(từ v2c trở lên)*: Giống Trap nhưng **CÓ yêu cầu NMS gửi lại bản tin xác nhận (ACK)**; nếu không thấy ACK, Agent sẽ gửi lại → **tin cậy hơn Trap**!

### C. So sánh bảo mật SNMPv1, SNMPv2c và SNMPv3 (Trọng tâm phòng thi!)

| Phiên bản | Cơ chế xác thực | Mã hóa dữ liệu? | Tính năng & Khuyến nghị |
|---|---|---|---|
| **SNMPv1** | **Community String** (`RO` / `RW`) gửi dạng **CHỮ RÕ (plaintext)** | **Không** | Lỗi thời; chỉ hỗ trợ bộ đếm 32-bit (dễ tràn số trên cổng 10 Gbps!). |
| **SNMPv2c** | **Community String** vẫn gửi dạng **CHỮ RÕ (plaintext)**! | **Không** | Bổ sung **`GetBulk`**, **`Inform`** và bộ đếm **64-bit**; nhưng **không an toàn** nếu chạy ngoài mạng quản trị cô lập. |
| **SNMPv3** *(Khuyến nghị chuẩn)* | **Tài khoản người dùng + Nhóm (USM – User-based Security Model)** kèm thuật toán băm (**SHA / SHA-256**) | **Có (AES-128 / 256)** | Hỗ trợ 3 mức bảo mật linh hoạt:<br>• **`noAuthNoPriv`**: không xác thực mật mã, không mã hóa (chỉ khớp username).<br>• **`authNoPriv`**: có xác thực toàn vẹn (SHA), **không mã hóa**.<br>• **`authPriv`**: **vừa xác thực (SHA) vừa mã hóa toàn bộ gói (AES)** — tiêu chuẩn bắt buộc cho doanh nghiệp! |

## 4. Câu lệnh tham khảo & Kiểm tra SNMP trên Cisco IOS XE

*(Mục tiêu 5.4 là **Describe**, nhưng biết đọc cấu hình và output `show snmp` giúp bạn đối chiếu ngay câu hỏi thực hành.)*

### A. Cấu hình mẫu SNMPv3 `authPriv` chuẩn bảo mật (`Global Config`)

```cisco
! 1. Tạo nhóm SNMPv3 bắt buộc xác thực + mã hóa (priv = authPriv)
R1(config)# snmp-server group NETOPS_GRP v3 priv

! 2. Tạo user thuộc nhóm, xác thực SHA và mã hóa AES 128-bit
R1(config)# snmp-server user nms_user NETOPS_GRP v3 auth sha AuthPass!2027 priv aes 128 PrivPass!2027

! 3. Cấu hình gửi thông báo SNMPv3 Inform (có ACK) tới NMS 192.168.100.50
R1(config)# snmp-server host 192.168.100.50 informs version 3 priv nms_user
R1(config)# snmp-server enable traps snmp linkdown linkup
```

### B. Lệnh kiểm tra (`Privileged EXEC`)

```cisco
R1# show snmp
R1# show snmp user
R1# show snmp group
```

Output mẫu rút gọn của `show snmp user`:

```ios-output
User name: nms_user
Engine ID: 800000090300AABBCC000100
storage-type: nonvolatile        active
Authentication Protocol: SHA
Privacy Protocol: AES128
Group-name: NETOPS_GRP
```

Giải thích:
- `Engine ID`: mã định danh duy nhất của thực thể SNMP Agent trên Router (giúp SNMPv3 nhận diện đúng thiết bị và chống tấn công phát lại).
- `Authentication Protocol: SHA` + `Privacy Protocol: AES128`: khẳng định user đang hoạt động ở mức bảo mật cao nhất **`authPriv`**!

## 5. Lab thực hành (Wireshark — Nhìn tận mắt sự khác biệt chữ rõ vs mã hóa)

1. Tải một tệp bắt gói SNMP mẫu công khai từ trang tài liệu Wireshark Sample Captures (hoặc tự tạo truy vấn `snmpwalk -v2c -c public <ip>` trong mạng lab/GNS3/CML).
2. Mở trên **Wireshark** và lọc bằng bộ lọc hiển thị **`snmp`**.
3. **Với gói SNMPv2c:** Mở phần `Simple Network Management Protocol` → nhìn thấy nguyên văn chuỗi `community: public` (chữ rõ!), tên lệnh `get-request` / `get-response` và dãy số `OID` (`1.3.6.1.2.1.1.1.0`) chạy trên **UDP port 161**!
4. **Với gói SNMPv3 (`authPriv`):** Quan sát trường `msgFlags` đánh dấu cả `Auth` và `Priv` bật, còn toàn bộ phần `msgData` đã biến thành `encryptedPDU` (chuỗi byte mã hóa không thể đọc lén!).

## 6. Lỗi hay gặp và cách troubleshoot

1. **Nhầm lẫn cổng UDP 161 và UDP 162:** Ghi nhớ ngắn gọn: **161** đứng trước là lúc NMS **hỏi** Agent (Get/Set); **162** đứng sau là lúc Agent **báo ngược** về NMS (Trap/Inform). Tường lửa chỉ mở UDP 161 sẽ vẽ được đồ thị nhưng **không bao giờ nhận được cảnh báo Trap/Inform**!
2. **Dùng SNMPv2c với Community String mặc định (`public` / `private`) mà không gắn ACL giới hạn IP NMS:** Kẻ tấn công trong mạng nội bộ có thể đọc trọn bảng định tuyến/ARP/MAC (với `public` RO) hoặc thậm chí sửa cấu hình (nếu bật `RW`)! Luôn ưu tiên **SNMPv3 `authPriv`**.
3. **Nhầm `Trap` có cơ chế xác nhận tin cậy như `Inform`:** Nếu đề hỏi loại bản tin cảnh báo SNMP nào gửi lại gói xác nhận (**acknowledgement / ACK**) để đảm bảo NMS đã nhận được, đáp án luôn là **SNMP Inform** (xuất hiện từ SNMPv2c trở lên).

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm về cổng UDP 161/162, Trap/Inform & SNMPv3, 1 bài tình huống phân tích cấu hình SNMP bảo mật và 2 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **SNMP** giúp hệ thống giám sát tập trung (**NMS Manager**) theo dõi hiệu năng và nhận cảnh báo lỗi từ các **SNMP Agent** dựa trên cây thông số **MIB** và mã định danh **OID**.
2. **UDP port `161`** dùng cho Manager truy vấn/đặt cấu hình Agent (`Get`, `GetNext`, `GetBulk`, `Set`); **UDP port `162`** dùng cho Agent chủ động gửi sự kiện lên Manager (`Trap` / `Inform`).
3. **`Trap`** là cảnh báo một chiều không cần xác nhận; **`Inform`** (từ v2c+) yêu cầu NMS gửi lại **ACK** nên tin cậy hơn.
4. **SNMPv1** và **SNMPv2c** đều gửi **Community String dạng chữ rõ (plaintext)** và không mã hóa dữ liệu.
5. **SNMPv3** là tiêu chuẩn bảo mật khuyến nghị với 3 cấp độ: `noAuthNoPriv`, `authNoPriv` (chỉ xác thực) và **`authPriv`** (cả xác thực SHA lẫn mã hóa AES).

## 9. Nguồn tham khảo

- IETF RFC 3411 — *An Architecture for Describing Simple Network Management Protocol (SNMP) Management Frameworks*: [datatracker.ietf.org/doc/html/rfc3411](https://datatracker.ietf.org/doc/html/rfc3411)
- Cisco Catalyst 9300 IOS XE 17.9 Network Management Configuration Guide — *Configuring SNMP*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/nm/b_179_nm_9300_cg.html)
- Wireshark Official Display Filter Reference — *SNMP*: [wireshark.org/docs/dfref/s/snmp.html](https://www.wireshark.org/docs/dfref/s/snmp.html)
