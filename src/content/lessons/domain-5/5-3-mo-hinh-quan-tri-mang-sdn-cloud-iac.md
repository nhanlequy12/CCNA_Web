---
title: "Các mô hình quản trị mạng: CLI, Cloud, Controller (Catalyst Center), Automation & IaC"
objectiveCode: "5.3"
objectiveTitleEn: "5.3 Describe network management approaches (device-based, cloud-based, controller-based, automation-based, and infrastructure as code)"
domainId: "domain-5"
order: 32
summary: "Hiểu 3 mặt phẳng mạng (Data, Control, Management Plane), kiến trúc SDN với Northbound/Southbound API và so sánh toàn diện 5 mô hình quản trị mạng: Device-based, Cloud-based, Controller-based, Automation-based và Infrastructure as Code (IaC)."
estimatedMinutes: 40
labTools: ["Lý thuyết"]
keyTerms: ["Data / Control / Management Plane", "SDN (Software-Defined Networking)", "Northbound (NBI) & Southbound (SBI) API", "Cisco Catalyst Center & Meraki", "Infrastructure as Code (IaC)", "Configuration Drift"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `5.3` — *Describe network management approaches (device-based, cloud-based, controller-based, automation-based, and infrastructure as code)* (Domain 5.0 – 10%).

Học xong bài này, bạn sẽ làm được:
- Phân biệt rõ 3 mặt phẳng kiến trúc bên trong thiết bị mạng: **Data Plane** (chuyển tiếp dữ liệu), **Control Plane** (tính toán đường đi/bảng chuyển mạch) và **Management Plane** (cấu hình & giám sát).
- Giải thích cơ chế **Northbound Interface (NBI)** và **Southbound Interface (SBI)** trong kiến trúc quản trị tập trung (**Controller-based / SDN**).
- So sánh chính xác ưu nhược điểm và chọn đúng 1 trong **5 mô hình quản trị mạng** theo blueprint v2.0: **Device-based**, **Cloud-based**, **Controller-based**, **Automation-based**, và **Infrastructure as Code (IaC)**.

## 2. Vì sao cần? (Ví dụ thực tế)

Nếu công ty mở thêm 100 chi nhánh bán lẻ trên toàn quốc và mỗi chi nhánh có 1 Router, 2 Switch, 3 Access Point — tổng cộng **600 thiết bị**. Nếu dùng cách truyền thống (SSH gõ lệnh thủ công từng máy một — **Device-based**), chỉ riêng việc đổi 1 dòng mật khẩu Wi-Fi hay thêm 1 VLAN mới sẽ tốn hàng tuần và chắc chắn có máy bị gõ nhầm gây **lệch cấu hình (configuration drift)**.

Mạng doanh nghiệp hiện đại vì thế chuyển dịch mạnh sang **Cloud-based (Meraki)**, **Controller-based (Catalyst Center)**, **Automation (Python/Ansible)** và đỉnh cao là **Infrastructure as Code (IaC)** để triển khai đồng bộ hàng trăm thiết bị trong vài phút với sai số gần bằng 0.

## 3. Giải thích khái niệm: 3 Mặt phẳng mạng & 5 Mô hình quản trị

### A. 3 Mặt phẳng kiến trúc thiết bị mạng (Network Planes)
- **Data Plane (Forwarding Plane — Mặt phẳng dữ liệu):** Chịu trách nhiệm đẩy từng khung/gói tin thực tế của người dùng từ cổng vào sang cổng ra ở tốc độ phần cứng (chip mạch tích hợp chuyên dụng **ASIC**), tra bảng MAC, bảng chuyển tiếp nhanh **CEF (Cisco Express Forwarding)**, lọc ACL và dịch NAT.
- **Control Plane (Mặt phẳng điều khiển):** "Bộ não" chạy các giao thức tính toán để **xây dựng ra các bảng** cho Data Plane sử dụng — ví dụ: OSPF, BGP, STP, ARP, LACP.
- **Management Plane (Mặt phẳng quản trị):** Kênh để kỹ sư hoặc hệ thống quản trị cấu hình và giám sát thiết bị — ví dụ: SSH, SNMP, Syslog, **NETCONF** (giao thức cấu hình mạng chuẩn IETF dùng XML qua SSH) và **RESTCONF** (giao thức quản trị dạng REST API dùng JSON/XML qua HTTPS dựa trên mô hình dữ liệu **YANG**).

<svg viewBox="0 0 700 195" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Kiến trúc Controller-based SDN gồm tầng Ứng dụng, Northbound REST API, Bộ điều khiển tập trung, Southbound NETCONF/SSH và các thiết bị mạng">
  <style>
    .c-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .c-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .c-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .c-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- App Layer -->
  <rect x="120" y="10" width="460" height="36" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="350" y="32" text-anchor="middle" class="c-t">Ứng dụng quản trị, Dashboard, ITSM (ServiceNow), Script tự động</text>

  <!-- NBI -->
  <line x1="350" y1="46" x2="350" y2="74" stroke="var(--brand-accent)" stroke-width="2"/>
  <rect x="175" y="50" width="350" height="20" rx="5" fill="var(--brand-accent-soft)"/>
  <text x="350" y="64" text-anchor="middle" class="c-m">Northbound Interface (NBI): REST API (HTTPS / JSON)</text>

  <!-- Controller -->
  <rect x="150" y="76" width="400" height="44" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.6"/>
  <text x="350" y="96" text-anchor="middle" class="c-t">Controller tập trung (SDN / Cloud)</text>
  <text x="350" y="112" text-anchor="middle" class="c-s">Ví dụ: Cisco Catalyst Center · Meraki Cloud · WLC</text>

  <!-- SBI -->
  <line x1="210" y1="120" x2="150" y2="150" stroke="var(--status-ok)" stroke-width="1.8"/>
  <line x1="350" y1="120" x2="350" y2="150" stroke="var(--status-ok)" stroke-width="1.8"/>
  <line x1="490" y1="120" x2="550" y2="150" stroke="var(--status-ok)" stroke-width="1.8"/>
  <rect x="140" y="126" width="420" height="19" rx="5" fill="var(--status-ok-soft)"/>
  <text x="350" y="139" text-anchor="middle" class="c-o">Southbound Interface (SBI): NETCONF · RESTCONF · SSH · CAPWAP</text>

  <!-- Devices -->
  <rect x="75" y="150" width="150" height="34" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="150" y="171" text-anchor="middle" class="c-t">Router (IOS XE)</text>

  <rect x="275" y="150" width="150" height="34" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="350" y="171" text-anchor="middle" class="c-t">Switch (Catalyst)</text>

  <rect x="475" y="150" width="150" height="34" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="550" y="171" text-anchor="middle" class="c-t">Access Points</text>
</svg>

### B. So sánh chi tiết 5 mô hình quản trị mạng (Blueprint 5.3)

| Mô hình quản trị | Cách thức vận hành | Ví dụ tiêu biểu | Ưu điểm & Hạn chế |
|---|---|---|---|
| **1. Device-based** *(Quản trị từng thiết bị)* | Kết nối trực tiếp vào từng thiết bị (Console, SSH CLI, Web GUI cục bộ); Control/Data/Management Plane nằm phân tán trên từng máy | Gõ CLI SSH vào từng Router/Switch độc lập | **Ưu:** Không cần mua máy chủ điều khiển, phù hợp mạng nhỏ (<10 thiết bị). **Nhược:** Chậm, dễ gõ sai, phát sinh **configuration drift** khi mở rộng. |
| **2. Cloud-based** *(Quản trị đám mây)* | Bộ điều khiển nằm hoàn toàn trên Cloud của hãng; thiết bị cắm dây có Internet là tự tải cấu hình (**Zero-Touch Provisioning – ZTP**) | **Cisco Meraki Dashboard** | **Ưu:** Triển khai hàng trăm chi nhánh siêu nhanh, không phải nuôi server quản trị tại chỗ. **Nhược:** Phụ thuộc kết nối Internet về Cloud và phí thuê bao định kỳ. |
| **3. Controller-based** *(Điều khiển tập trung / SDN)* | Một Controller trung tâm (on-premises hoặc ảo hóa) tập trung hóa điều khiển/chính sách (**Intent-Based Networking**), giao tiếp thiết bị qua **SBI** (NETCONF, RESTCONF, SSH, CAPWAP hoặc **OpenFlow** — giao thức SDN tách biệt Control/Data Plane) và mở **NBI REST API** lên hệ thống quản lý sự cố **ITSM** (như ServiceNow) | **Cisco Catalyst Center** (trước gọi là DNA Center), Cisco WLC, Cisco SD-WAN Manager | **Ưu:** Quản trị tập trung theo ý định (intent), đồng bộ chính sách bảo mật & giám sát sức khỏe mạng (**Assurance**) toàn khuôn viên. **Nhược:** Đầu tư phần cứng/license ban đầu cao hơn. |
| **4. Automation-based** *(Tự động hóa bằng công cụ/script)* | Viết script hoặc dùng phần mềm tự động đẩy tác vụ lặp lại tới hàng loạt thiết bị cùng lúc thông qua SSH/API | Script **Python** (Netmiko/NAPALM), REST API client, **Ansible** ad-hoc/playbook | **Ưu:** Giảm thao tác thủ công, chạy đa hãng (multi-vendor), tận dụng hạ tầng thiết bị có sẵn. **Nhược:** Nếu chỉ chạy script rời rạc không lưu lịch sử phiên bản vẫn có thể lệch cấu hình. |
| **5. Infrastructure as Code (IaC)** *(Hạ tầng dưới dạng mã)* | Khai báo **trạng thái mong muốn (declarative desired state)** của toàn bộ mạng bằng tệp mã nguồn (**YAML / JSON / HCL** — *HashiCorp Configuration Language* của Terraform), lưu trữ trong **Git** (làm **Single Source of Truth** — nguồn sự thật duy nhất), duyệt thay đổi qua Pull Request và chạy tự động qua quy trình tích hợp/triển khai liên tục **CI/CD** | **Ansible + Git**, **Terraform** quản lý hạ tầng mạng & Cloud | **Ưu:** Kiểm soát phiên bản tuyệt đối (biết ai sửa dòng nào, rollback về bản cũ trong 1 phút), tái lập đồng nhất nhiều môi trường, loại bỏ triệt để **configuration drift**! |

## 4. Minh họa so sánh quy trình đổi VLAN trên 50 Switch

- **Device-based:** SSH vào `SW1` gõ 4 dòng → thoát → SSH vào `SW2` → lặp lại **50 lần** (mất ~45 phút, dễ sót 1–2 máy).
- **Cloud / Controller-based:** Vào giao diện web Catalyst Center / Meraki → thêm VLAN vào Network Profile → bấm **Provision** đẩy đồng thời xuống 50 Switch qua SBI.
- **Infrastructure as Code (IaC):** Mở tệp `vlans.yml` trong kho **Git**, thêm 2 dòng khai báo VLAN 50 → tạo Pull Request cho đồng nghiệp duyệt → pipeline CI/CD tự chạy **Ansible** kiểm tra diff và đẩy đồng bộ xuống toàn bộ 50 Switch theo trạng thái khai báo!

*(Kiểm tra hỗ trợ giao thức lập trình trên Cisco IOS XE — `Global Config` tham khảo:)*
```cisco
R1(config)# netconf-yang
R1(config)# restconf
```

## 5. Lab thực hành (Lý thuyết & Phân tích kiến trúc)

Thực hành phân loại 4 giao tiếp sau thuộc **Northbound (NBI)** hay **Southbound (SBI)**:
1. Phần mềm quản lý sự cố ServiceNow gọi HTTPS `GET /dna/intent/api/v1/network-device` lên Cisco Catalyst Center → **Northbound Interface (NBI)** (Ứng dụng ↔ Controller).
2. Cisco Catalyst Center đẩy cấu hình xuống Switch Catalyst 9300 qua NETCONF/SSH → **Southbound Interface (SBI)** (Controller ↔ Thiết bị mạng).
3. Access Point Lightweight tạo đường hầm CAPWAP về Wireless LAN Controller (WLC) → **Southbound Interface (SBI)**.
4. Script Python đọc trạng thái mạng từ Controller qua REST API trả về định dạng JSON → **Northbound Interface (NBI)**.

## 6. Lỗi hay gặp và cách troubleshoot (Phân biệt bẫy phòng thi)

1. **Nhầm lẫn chiều Northbound (NBI) và Southbound (SBI):** Hãy tưởng tượng **Controller đứng ở chính giữa**: hướng lên phía Bắc (**Northbound**) là nối với **ứng dụng/người dùng/script** (chủ yếu dùng **REST API**); hướng xuống phía Nam (**Southbound**) là nối xuống **thiết bị mạng vật lý/ảo** (NETCONF, RESTCONF, SSH, OpenFlow, CAPWAP).
2. **Đánh đồng Automation-based với Infrastructure as Code (IaC):** Chạy một script Python rời trên laptop kỹ sư để đổi mật khẩu là **Automation-based**; chỉ khi trạng thái hạ tầng được mô tả bằng **mã khai báo (code)**, quản lý tập trung bằng **Version Control (Git)** như *Single Source of Truth* và triển khai lặp lại nhất quán thì mới đạt chuẩn **Infrastructure as Code (IaC)**!
3. **Nhầm vị trí lưu cấu hình khi chuyển sang Meraki Cloud:** Với Cloud-based như Cisco Meraki, cấu hình không sửa trực tiếp bằng CLI trên từng hộp mà quản lý tập trung trên Cloud Dashboard rồi tự động đồng bộ xuống thiết bị.

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm phân biệt 5 mô hình quản trị & NBI/SBI và 1 flashcard ở khung bên dưới.

## 8. Tóm tắt 5 dòng

1. Mọi thiết bị mạng gồm 3 mặt phẳng: **Data Plane** (chuyển tiếp gói tốc độ ASIC), **Control Plane** (OSPF/STP/ARP tính bảng) và **Management Plane** (SSH/SNMP/Syslog/API).
2. Trong kiến trúc **Controller-based (SDN)**, **Northbound Interface (NBI)** kết nối Controller với ứng dụng (REST API/JSON), còn **Southbound Interface (SBI)** kết nối Controller xuống thiết bị (NETCONF/RESTCONF/SSH/CAPWAP).
3. **Device-based** cấu hình từng máy (dễ bị *configuration drift*); **Cloud-based** (Meraki) quản trị qua đám mây hỗ trợ Zero-Touch Provisioning; **Controller-based** (Catalyst Center) quản trị tập trung theo ý định (IBN).
4. **Automation-based** dùng script/tool thực thi tác vụ hàng loạt, còn **Infrastructure as Code (IaC)** quản lý toàn bộ cấu hình mạng như mã nguồn trong **Git** (*Single Source of Truth*) với khả năng duyệt đổi và rollback.
5. Mục tiêu chung của việc chuyển dịch từ Device-based sang Controller/Cloud/IaC là tăng tốc độ triển khai, đảm bảo tính đồng nhất và loại bỏ sai sót thủ công.

## 9. Nguồn tham khảo

- Cisco Catalyst Center Documentation (formerly Cisco DNA Center) — *Architecture & APIs*: [cisco.com/c/en/us/support/cloud-systems-management/dna-center](https://www.cisco.com/c/en/us/support/cloud-systems-management/dna-center/tsd-products-support-series-home.html)
- Cisco IOS XE Programmability Configuration Guide — *NETCONF & RESTCONF*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/prog/configuration/179/b_179_programmability_cg.html)
- IETF RFC 6241 — *Network Configuration Protocol (NETCONF)*: [datatracker.ietf.org/doc/html/rfc6241](https://datatracker.ietf.org/doc/html/rfc6241)
- IETF RFC 8040 — *RESTCONF Protocol*: [datatracker.ietf.org/doc/html/rfc8040](https://datatracker.ietf.org/doc/html/rfc8040)
