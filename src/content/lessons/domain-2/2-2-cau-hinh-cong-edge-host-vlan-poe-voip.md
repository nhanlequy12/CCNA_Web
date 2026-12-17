---
title: "Cấu hình cổng Edge-Host (Access, Voice VLAN, PoE, AP, VM Host)"
objectiveCode: "2.2"
objectiveTitleEn: "2.2 Configure Layer 2 switch port attributes for edge-host connectivity (VLAN, PoE, port channel, and LACP: 2.2.a Desktop/printer/IoT, 2.2.b Wireless APs, 2.2.c VoIP phone, 2.2.d Virtualized hosts, 2.2.e Network appliances)"
domainId: "domain-2"
order: 15
summary: "Cách chọn đúng cấu hình cổng Switch Access, Voice VLAN + PoE (802.3af/at/bt), Trunk cho AP & máy chủ ảo hóa ESXi/KVM, và LACP cho thiết bị mạng đầu cuối."
estimatedMinutes: 50
labTools: ["Packet Tracer"]
keyTerms: ["Access Port", "Voice VLAN", "PoE (802.3af / 802.3at / 802.3bt)", "Autonomous vs Lightweight AP", "NIC Teaming (LACP)", "Edge Port"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `2.2` — *Configure Layer 2 switch port attributes for edge-host connectivity (VLAN, PoE, port channel, and LACP)* (Domain 2.0 – 25%):
- `2.2.a` Desktop, printer, and IOT appliances
- `2.2.b` Wireless access points (standalone and controller based)
- `2.2.c` Voice over IP phone
- `2.2.d` Virtualized hosts
- `2.2.e` Network appliances

Học xong bài này, bạn sẽ làm được:
- Chọn và viết chính xác cấu hình cổng Switch cho từng nhóm thiết bị đầu cuối (`Access`, `Data + Voice VLAN`, `PoE`, `Trunk`, `LACP`).
- Phân biệt rõ cách cấu hình cổng cho **Standalone/Autonomous AP** (AP chạy độc lập, tự chuyển mạch nhiều VLAN SSID nên cần Trunk) với **Controller-based Lightweight AP** (AP mỏng quản lý qua bộ điều khiển tập trung **WLC – Wireless LAN Controller**: chế độ Local mode chỉ cần 1 Access port vì gói tin chạy qua đường hầm CAPWAP về WLC; còn chế độ **FlexConnect** chuyển mạch cục bộ tại chi nhánh vẫn cần Trunk!).
- Nắm chắc 3 chuẩn cấp nguồn qua dây mạng **PoE** (`802.3af`, `802.3at`, `802.3bt`) và lệnh kiểm tra `show power inline`.

## 2. Vì sao cần? (Ví dụ thực tế)

Trên cùng một tầng văn phòng, Switch Access Catalyst 48 cổng không chỉ cắm máy tính bàn! Cổng 1 cắm PC kế toán, cổng 10 cắm điện thoại bàn Cisco IP Phone (và phía sau IP Phone lại cắm nối tiếp ra PC nhân viên!), cổng 20 cắm Access Point Wi-Fi treo trần không có ổ điện 220V gần đó, còn cổng 45–46 cắm 2 dây mạng về máy chủ VMware ESXi chạy 15 máy ảo ở 4 VLAN khác nhau. Nếu cấu hình tất cả giống hệt nhau là `access vlan 10`, điện thoại không có nguồn/chất lượng thoại kém, AP không phát được Wi-Fi khách, còn 12 máy ảo mất kết nối hoàn toàn!

## 3. Giải thích khái niệm & Bảng mẫu cấu hình cho 5 nhóm thiết bị (2.2.a – 2.2.e)

<svg viewBox="0 0 720 185" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Sơ đồ 5 nhóm thiết bị đầu cuối kết nối vào Switch Access với các thuộc tính VLAN, Voice, PoE, Trunk và LACP">
  <style>
    .e2-t { font: 700 11.5px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .e2-m { font: 600 10px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .e2-o { font: 600 10px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .e2-s { font: 500 9.5px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <!-- Top Switch -->
  <rect x="210" y="10" width="300" height="40" rx="8" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.8"/>
  <text x="360" y="34" text-anchor="middle" class="e2-t">Access Switch (Catalyst PoE+)</text>

  <!-- 5 drop lines -->
  <line x1="236" y1="50" x2="72" y2="92" stroke="var(--border-line)" stroke-width="1.8"/>
  <line x1="295" y1="50" x2="216" y2="92" stroke="var(--status-ok)" stroke-width="1.8"/>
  <line x1="360" y1="50" x2="360" y2="92" stroke="var(--brand-accent)" stroke-width="1.8"/>
  <line x1="425" y1="50" x2="504" y2="92" stroke="var(--brand-accent)" stroke-width="2.2"/>
  <line x1="484" y1="50" x2="648" y2="92" stroke="var(--status-warn)" stroke-width="1.8"/>

  <!-- Box 1: 2.2.a -->
  <rect x="8" y="92" width="128" height="82" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="72" y="112" text-anchor="middle" class="e2-t">2.2.a PC / IoT</text>
  <text x="72" y="130" text-anchor="middle" class="e2-m">mode access</text>
  <text x="72" y="146" text-anchor="middle" class="e2-s">VLAN 10 (Data)</text>
  <text x="72" y="162" text-anchor="middle" class="e2-s">IoT → VLAN riêng</text>

  <!-- Box 2: 2.2.c -->
  <rect x="150" y="92" width="132" height="82" rx="8" fill="var(--surface-panel)" stroke="var(--status-ok)"/>
  <text x="216" y="112" text-anchor="middle" class="e2-t">2.2.c VoIP + PC</text>
  <text x="216" y="130" text-anchor="middle" class="e2-o">access vlan 10</text>
  <text x="216" y="146" text-anchor="middle" class="e2-o">voice vlan 150</text>
  <text x="216" y="162" text-anchor="middle" class="e2-s">PoE 802.3af/at</text>

  <!-- Box 3: 2.2.b -->
  <rect x="296" y="92" width="128" height="82" rx="8" fill="var(--surface-panel)" stroke="var(--brand-accent)"/>
  <text x="360" y="112" text-anchor="middle" class="e2-t">2.2.b Wi-Fi AP</text>
  <text x="360" y="130" text-anchor="middle" class="e2-m">WLC: Access</text>
  <text x="360" y="146" text-anchor="middle" class="e2-m">Standalone: Trunk</text>
  <text x="360" y="162" text-anchor="middle" class="e2-o">PoE+ / UPOE</text>

  <!-- Box 4: 2.2.d -->
  <rect x="438" y="92" width="132" height="82" rx="8" fill="var(--surface-panel)" stroke="var(--brand-accent)"/>
  <text x="504" y="112" text-anchor="middle" class="e2-t">2.2.d VM Host</text>
  <text x="504" y="130" text-anchor="middle" class="e2-m">LACP Po + Trunk</text>
  <text x="504" y="146" text-anchor="middle" class="e2-s">vSwitch đa VLAN</text>
  <text x="504" y="162" text-anchor="middle" class="e2-s">allowed 10,20,30</text>

  <!-- Box 5: 2.2.e -->
  <rect x="584" y="92" width="128" height="82" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="648" y="112" text-anchor="middle" class="e2-t">2.2.e Appliance</text>
  <text x="648" y="130" text-anchor="middle" class="e2-m">WLC / Firewall</text>
  <text x="648" y="146" text-anchor="middle" class="e2-s">LACP Trunk hoặc</text>
  <text x="648" y="162" text-anchor="middle" class="e2-s">Access / DMZ</text>
</svg>

### Chuẩn PoE (Power over Ethernet) bắt buộc nhớ cho CCNA

PoE cấp nguồn DC trực tiếp qua cáp đồng UTP (Cat5e/6) tới thiết bị đầu cuối (**PD – Powered Device** như IP Phone, Access Point, Camera IP) từ Switch (**PSE – Power Sourcing Equipment**):

| Chuẩn IEEE | Tên thương mại | Công suất tối đa tại cổng Switch (PSE) | Công suất tối đa tới thiết bị (PD) | Ứng dụng điển hình |
|---|---|---|---|---|
| **802.3af** | PoE | `15.4 W` | `12.95 W` | Điện thoại VoIP cơ bản, cảm biến IoT |
| **802.3at** | PoE+ | `30.0 W` | `25.5 W` | Access Point Wi-Fi 5/6, Camera quay quét PTZ |
| **802.3bt Type 3** | 4PPoE / Cisco UPOE | `60.0 W` | `51.0 W` | AP Wi-Fi 6E/7 công suất cao, thiết bị hội nghị |
| **802.3bt Type 4** | 4PPoE / UPOE+ | `90.0 W` (Cisco tới `90 W`) | `71.3 W` | Đèn LED thông minh, màn hình kỹ thuật số, thin client |

### Chi tiết từng nhóm Edge-Host
1. **2.2.a Desktop, Printer & IoT:** Luôn đặt cứng `switchport mode access` + `switchport access vlan <id>`. Máy in và thiết bị **IoT** (camera, cảm biến, máy chấm công) nên tách sang **VLAN riêng** để cô lập bảo mật (không nằm chung VLAN với dữ liệu nhân viên). Với camera IP/cảm biến cần điện, giữ mặc định `power inline auto`.
2. **2.2.b Wireless Access Points:**
   - **Standalone (Autonomous — chạy độc lập) AP** hoặc **FlexConnect AP (chuyển mạch cục bộ tại chi nhánh):** phát nhiều SSID tương ứng nhiều VLAN ngay tại Switch → cổng Switch phải là **802.1Q Trunk** (đặt Native VLAN cho IP quản trị của AP, `allowed vlan` cho các SSID).
   - **Controller-based (Lightweight — AP mỏng) ở chế độ Local Mode:** toàn bộ lưu lượng Wi-Fi được đóng gói qua đường hầm **CAPWAP** (*Control and Provisioning of Wireless Access Points*, UDP `5246/5247`) về **WLC (Wireless LAN Controller)** trung tâm → cổng Switch nối tới AP **chỉ cần là Access Port** thuộc VLAN quản trị AP + cấp nguồn **PoE+**!
3. **2.2.c Voice over IP (VoIP) Phone:** Cisco IP Phone có tích hợp 1 mini-switch 3 cổng bên trong (1 nối Switch, 1 nối PC phía sau, 1 cho phần cứng thoại). Cấu hình cả `switchport access vlan 10` (PC — **untagged**) lẫn `switchport voice vlan 150` (thoại — **tagged 802.1Q** nhận thông tin VLAN qua CDP hoặc **LLDP-MED** — phần mở rộng LLDP cho thiết bị thoại!). Switch vẫn xem cổng này là *Access Port* (gọi là *multi-VLAN access port*), giúp tách biệt thoại khỏi dữ liệu để ưu tiên QoS và bảo mật.
4. **2.2.d Virtualized Hosts (ESXi / KVM / Hyper-V):** Một máy chủ chạy hàng chục VM thuộc nhiều VLAN → cấu hình **LACP Port-Channel (`mode active`)** ghép với **NIC Teaming** (gộp nhiều card mạng vật lý trên máy chủ ảo hóa) + **802.1Q Trunk** (`allowed vlan` chỉ gồm các VLAN của VM).
5. **2.2.e Network Appliances (WLC, Firewall, IDS/IPS — hệ thống phát hiện/ngăn chặn xâm nhập, NAC/ISE — máy chủ kiểm soát truy cập mạng):** Tùy vai trò — WLC thường dùng **LACP Trunk** (gọi là **LAG – Link Aggregation Group** trên WLC) mang tất cả các VLAN người dùng + quản trị; máy chủ RADIUS/Syslog đơn lẻ dùng Access port thuộc Server VLAN (có thể ghép LACP dự phòng).

## 4. Câu lệnh Cisco IOS & Giải thích từng dòng output

**Cấu hình mẫu chuẩn cho 3 cổng tiêu biểu (`Global Config` → `Interface Config`):**

```cisco
! 2.2.c: Cổng cắm Cisco IP Phone + PC phía sau (Access + Voice VLAN + PoE auto)
SW1(config)# interface gigabitEthernet 1/0/5
SW1(config-if)# description VoIP-Phone-Plus-PC
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10
SW1(config-if)# switchport voice vlan 150
SW1(config-if)# power inline auto
! PortFast giúp cổng nối thiết bị đầu cuối bỏ qua 30s chờ STP để nhận DHCP ngay (học sâu ở bài 2.5)
SW1(config-if)# spanning-tree portfast

! 2.2.b: Cổng cắm Standalone AP phát 2 SSID (VLAN 30 Corp, VLAN 40 Guest; Mgmt Native 99)
SW1(config)# interface gigabitEthernet 1/0/10
SW1(config-if)# description Standalone-AP-Floor1
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk native vlan 99
SW1(config-if)# switchport trunk allowed vlan 30,40,99
SW1(config-if)# power inline auto

! 2.2.d: Cặp cổng LACP Trunk nối tới máy chủ ảo hóa ESXi
SW1(config)# interface range gigabitEthernet 1/0/21 - 22
SW1(config-if-range)# description ESXi-Host-01-LACP
SW1(config-if-range)# channel-group 2 mode active
SW1(config-if-range)# exit
SW1(config)# interface port-channel 2
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk allowed vlan 10,20,50
```

**Kiểm tra thông số Voice VLAN và công suất PoE (`Privileged EXEC`):**

```cisco
SW1# show interfaces gigabitEthernet 1/0/5 switchport
SW1# show power inline
```

Output mẫu `show interfaces gigabitEthernet 1/0/5 switchport` (rút gọn):

```ios-output
Name: Gi1/0/5
Switchport: Enabled
Administrative Mode: static access
Operational Mode: static access
Access Mode VLAN: 10 (Data)
Voice VLAN: 150 (Voice)
```

Output mẫu `show power inline`:

```ios-output
Available:370.0(w)  Used:22.4(w)  Remaining:347.6(w)

Interface Admin  Oper       Power   Device              Class Max
                            (Watts)
--------- ------ ---------- ------- ------------------- ----- ----
Gi1/0/5   auto   on         7.0     IP Phone 7960       2     30.0
Gi1/0/10  auto   on         15.4    AIR-SAP2702I-A-K9   4     30.0
Gi1/0/6   auto   off        0.0     n/a                 n/a   30.0
```

Giải thích:
- `Available / Used / Remaining`: tổng ngân sách nguồn PoE của Switch (`370 W`), đang cấp `22.4 W`, còn dư `347.6 W`. Nếu `Remaining` cạn sạch, thiết bị mới cắm vào sẽ không nhận được nguồn (`power-deny`)!
- `Admin: auto` / `Oper: on`: cổng tự nhận diện thiết bị PD chuẩn IEEE và đang cấp nguồn (`7.0 W` cho IP Phone, `15.4 W` cho Access Point). Lệnh tắt PoE trên một cổng là `power inline never`.

## 5. Lab thực hành (Cisco Packet Tracer)

**Topology:** `1 Switch 3560-24PS` (có hỗ trợ PoE!) nối với:
- `Fa0/1`: `PC-KeToan` (VLAN 10)
- `Fa0/2`: `Printer-IoT` (VLAN 60)
- `Fa0/5`: `IP Phone 7960` (nhớ cắm thêm PC-NhanVien vào cổng `PC` phía sau IP Phone!)
- `Gi0/1`: `AP-PT` (Standalone AP)

**Đề bài & Kiểm chứng:**
1. Tạo `vlan 10` (Data), `vlan 60` (IoT-Printer), `vlan 150` (Voice).
2. Cấu hình `Fa0/1` vào VLAN 10, `Fa0/2` vào VLAN 60, `Fa0/5` cấu hình `access vlan 10` + `voice vlan 150` + `spanning-tree portfast`.
3. Kiểm tra bằng `show vlan brief` (thấy `Fa0/5` xuất hiện ở **cả VLAN 10 lẫn VLAN 150**!) và `show interfaces fa0/5 switchport` (xác nhận `Access Mode VLAN: 10` và `Voice VLAN: 150`).

## 6. Lỗi hay gặp và cách troubleshoot

- **Cấu hình `switchport mode trunk` cho cổng cắm Cisco IP Phone + PC:** Không sai về kỹ thuật truyền tải nhưng vi phạm thực hành chuẩn bảo mật (PC phía sau có thể nghe lén/chèn VLAN khác!). Chuẩn Cisco luôn dùng **Access port + `switchport voice vlan <id>`**.
- **Tắt CDP/LLDP trên cổng cắm IP Phone:** Điện thoại IP cần CDP (Cisco) hoặc LLDP-MED (đa hãng) để tự biết số Voice VLAN và đàm phán mức điện PoE chính xác — tắt cả hai khiến điện thoại rơi nhầm vào Data VLAN!
- **Quên kiểm tra tổng ngân sách nguồn PoE (Power Budget):** Switch 24 cổng PoE 370 W không thể cấp 30 W đồng thời cho cả 24 cổng (`24 × 30 = 720 W > 370 W`). Dùng `show power inline` để phát hiện tình trạng quá tải nguồn.

## 7. Bài tập

Hoàn thành 3 câu trắc nghiệm, 1 bài troubleshooting đọc `show power inline`, 1 bài điền lệnh CLI cấu hình cổng Access + Voice VLAN và 1 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. Máy tính, máy in, IoT dùng `switchport mode access` + `switchport access vlan <id>` (tách IoT/Printer sang VLAN riêng).
2. Điện thoại **VoIP + PC** dùng **1 cổng Access** với `switchport access vlan <data>` (untagged) và `switchport voice vlan <voice>` (tagged 802.1Q qua CDP/LLDP).
3. **Standalone AP** cần **Trunk**; **Controller-based AP (Local mode)** chỉ cần **Access port** (chạy CAPWAP về WLC) + **PoE+**.
4. **Virtualized Host** (ESXi/KVM) gánh nhiều VM/VLAN dùng **LACP Port-Channel + 802.1Q Trunk**.
5. Chuẩn PoE: **802.3af** (`15.4 W` PSE), **802.3at PoE+** (`30 W`), **802.3bt** (`60 W` / `90 W`); kiểm tra bằng `show power inline`.

## 9. Nguồn tham khảo

- IEEE Std 802.3at / 802.3bt — *Power over Ethernet Specifications*: [standards.ieee.org/ieee/802.3](https://standards.ieee.org/ieee/802.3/10422/)
- Cisco Catalyst 9300 IOS XE 17.9 Configuration Guide — *Configuring Voice VLANs*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/vlan/b_179_vlan_9300_cg/configuring_voice_vlans.html)
- Cisco Catalyst 9300 IOS XE 17.9 Configuration Guide — *Interface & Hardware Components (PoE / `show power inline`)*: [cisco.com](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/int_hw/b_179_int_and_hw_9300_cg.html)
