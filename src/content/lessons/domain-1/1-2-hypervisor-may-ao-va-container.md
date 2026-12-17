---
title: "Hypervisor, Virtual Machines & Containers trong hạ tầng mạng"
objectiveCode: "1.2"
objectiveTitleEn: "1.2 Describe the role and function of hypervisors, virtual machines, and containers"
domainId: "domain-1"
order: 8
summary: "Phân biệt Type 1 vs Type 2 Hypervisor, cấu trúc Virtual Machine so với Container, và cách vSwitch / Bridge kết nối máy ảo & container ra mạng vật lý."
estimatedMinutes: 35
labTools: ["Host CLI"]
keyTerms: ["Hypervisor", "Type 1 (Bare-Metal)", "Type 2 (Hosted)", "Virtual Machine (VM)", "Container", "vSwitch", "Kernel"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `1.2` — *Describe the role and function of hypervisors, virtual machines, and containers* (Domain 1.0 – 25%).

Học xong bài này, bạn sẽ làm được:
- Phân biệt rõ vai trò của **Hypervisor Type 1 (Bare-Metal)** và **Hypervisor Type 2 (Hosted)** kèm ví dụ thực tế.
- So sánh chính xác kiến trúc giữa **Virtual Machine (VM – máy ảo)** và **Container** (đặc biệt ở **OS Kernel** — *nhân hệ điều hành quản lý trực tiếp CPU/RAM/phần cứng*, tài nguyên, độ cô lập và tốc độ khởi động).
- Hiểu cách lưu lượng mạng đi từ **vNIC** của máy ảo/container qua **Virtual Switch (vSwitch)** ra card mạng vật lý (**pNIC**) tới Switch Cisco bên ngoài (nền tảng trực tiếp cho mục tiêu `2.2.d Virtualized hosts`).

## 2. Vì sao cần? (Ví dụ thực tế)

Trước đây, mỗi dịch vụ (Web, Mail, DNS, DHCP) phải mua riêng một máy chủ vật lý tốn điện và chỉ dùng hết 10–15% CPU. Ngày nay, một máy chủ vật lý duy nhất trong trung tâm dữ liệu chạy **hàng chục máy ảo (VM)** hoặc **hàng trăm container** cùng lúc.

Với tư cách kỹ sư mạng CCNA, bạn sẽ liên tục cấu hình cổng Switch Cisco cắm vào máy chủ ESXi/KVM (nơi 1 sợi cáp vật lý gánh lưu lượng của 20 VM thuộc nhiều VLAN khác nhau!), hoặc triển khai các thiết bị mạng ảo như Router/Firewall ảo hay công cụ tự động hóa quản trị mạng (như **Ansible** — học ở Domain 5 — chạy trong container). Hiểu rõ ảo hóa giúp bạn không bị bỡ ngỡ trước hạ tầng doanh nghiệp hiện đại.

## 3. Giải thích khái niệm & Sơ đồ minh họa

### So sánh kiến trúc: Type 1 Hypervisor vs Type 2 Hypervisor vs Container

<svg viewBox="0 0 700 250" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="So sánh kiến trúc phần mềm của Type 1 Hypervisor, Type 2 Hypervisor và Containers">
  <style>
    .v-h { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .v-s { font: 600 11px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .v-m { font: 500 10.5px "JetBrains Mono", monospace; fill: var(--text-muted); }
    .v-a { font: 700 11px "JetBrains Mono", monospace; fill: var(--brand-accent); }
  </style>

  <!-- Column 1: Type 1 -->
  <text x="115" y="20" text-anchor="middle" class="v-h">Type 1 (Bare-Metal)</text>
  <rect x="20" y="34" width="90" height="32" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="65" y="54" text-anchor="middle" class="v-s">App A</text>
  <rect x="120" y="34" width="90" height="32" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="165" y="54" text-anchor="middle" class="v-s">App B</text>

  <rect x="20" y="70" width="90" height="36" rx="5" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="65" y="92" text-anchor="middle" class="v-a">Guest OS 1</text>
  <rect x="120" y="70" width="90" height="36" rx="5" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="165" y="92" text-anchor="middle" class="v-a">Guest OS 2</text>

  <rect x="20" y="114" width="190" height="62" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="115" y="141" text-anchor="middle" class="v-h">Type 1 Hypervisor</text>
  <text x="115" y="159" text-anchor="middle" class="v-m">(ESXi, KVM, Hyper-V)</text>

  <rect x="20" y="184" width="190" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="115" y="210" text-anchor="middle" class="v-h">Phần cứng máy chủ</text>

  <!-- Column 2: Type 2 -->
  <text x="350" y="20" text-anchor="middle" class="v-h">Type 2 (Hosted)</text>
  <rect x="255" y="34" width="90" height="28" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="300" y="52" text-anchor="middle" class="v-s">App A</text>
  <rect x="355" y="34" width="90" height="28" rx="5" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="400" y="52" text-anchor="middle" class="v-s">App B</text>

  <rect x="255" y="66" width="90" height="30" rx="5" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="300" y="85" text-anchor="middle" class="v-a">Guest OS 1</text>
  <rect x="355" y="66" width="90" height="30" rx="5" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="400" y="85" text-anchor="middle" class="v-a">Guest OS 2</text>

  <rect x="255" y="102" width="190" height="34" rx="6" fill="var(--status-warn-soft)" stroke="var(--status-warn)"/>
  <text x="350" y="123" text-anchor="middle" class="v-s">Type 2 (VirtualBox / VMware)</text>

  <rect x="255" y="142" width="190" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="350" y="163" text-anchor="middle" class="v-s">Host OS (Windows / macOS)</text>

  <rect x="255" y="184" width="190" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="350" y="210" text-anchor="middle" class="v-h">Phần cứng máy tính</text>

  <!-- Column 3: Containers -->
  <text x="585" y="20" text-anchor="middle" class="v-h">Containers</text>
  <rect x="490" y="34" width="90" height="62" rx="5" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="535" y="58" text-anchor="middle" class="v-s">App A</text>
  <text x="535" y="76" text-anchor="middle" class="v-m">+ Bins/Libs</text>

  <rect x="590" y="34" width="90" height="62" rx="5" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="635" y="58" text-anchor="middle" class="v-s">App B</text>
  <text x="635" y="76" text-anchor="middle" class="v-m">+ Bins/Libs</text>

  <rect x="490" y="102" width="190" height="34" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="585" y="123" text-anchor="middle" class="v-s">Container Engine (Docker/containerd)</text>

  <rect x="490" y="142" width="190" height="34" rx="6" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="585" y="163" text-anchor="middle" class="v-s">Host OS Kernel (Dùng chung)</text>

  <rect x="490" y="184" width="190" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--border-line)"/>
  <text x="585" y="210" text-anchor="middle" class="v-h">Phần cứng (hoặc VM)</text>
</svg>

### 1. Hypervisor (Virtual Machine Monitor – VMM)
**Hypervisor** là lớp phần mềm (hoặc firmware) chia sẻ CPU, RAM, ổ cứng và card mạng của một máy chủ vật lý thành nhiều **Virtual Machine (VM – máy ảo)** hoạt động độc lập:
- **Type 1 Hypervisor (Bare-Metal / Native):** Cài đặt **trực tiếp lên phần cứng** máy chủ, không cần hệ điều hành nền trung gian. Hiệu năng cao nhất, độ trễ thấp nhất — tiêu chuẩn bắt buộc cho Data Center doanh nghiệp (ví dụ: **VMware ESXi**, **Linux KVM**, **Microsoft Hyper-V**, **Proxmox VE**).
- **Type 2 Hypervisor (Hosted):** Chạy như một **ứng dụng phần mềm nằm trên Host OS** (Windows, macOS, Linux). Tiện lợi cho cá nhân học tập, dựng lab (như cài Cisco CML Free trên laptop), nhưng hiệu năng thấp hơn Type 1 do phải đi qua thêm lớp Host OS (ví dụ: **Oracle VirtualBox**, **VMware Workstation / Fusion**, **Parallels Desktop**).

### 2. Virtual Machines (VM) vs Containers

| Tiêu chí | Virtual Machine (VM) | Container (Docker / OCI / Kubernetes) |
|---|---|---|
| **Hệ điều hành** | Mỗi VM chứa **một Guest OS hoàn chỉnh** (gồm cả Kernel riêng) | **Chia sẻ chung Kernel của Host OS**; chỉ đóng gói ứng dụng + thư viện (binaries/libraries) |
| **Kích thước ảnh** | Lớn (vài GB đến hàng chục GB) | Rất nhỏ (vài MB đến vài trăm MB) |
| **Tốc độ khởi động** | Chậm hơn (vài chục giây đến vài phút) | Rất nhanh (tính bằng mili-giây hoặc 1–2 giây) |
| **Mức độ cô lập (Isolation)** | Rất cao (cô lập ở mức phần cứng ảo hóa; có thể chạy Windows và Linux trên cùng 1 host) | Cô lập ở mức tiến trình OS (dùng cơ chế nhân Linux **namespaces** tách môi trường & **cgroups** giới hạn CPU/RAM; mặc định dùng chung nhân OS với host) |
| **Mật độ trên 1 server** | Vài chục VM | Hàng trăm đến hàng nghìn Container |
| **Thực tế doanh nghiệp** | Thường dùng chạy hệ điều hành khác nhau, thiết bị mạng ảo (vRouter, vFirewall), hoặc làm nền để chạy cụm Container bên trong | Tiêu chuẩn cho microservices, ứng dụng cloud-native, CI/CD và công cụ DevOps/NetOps |

### 3. Kết nối mạng trong môi trường ảo hóa (vNIC & vSwitch)
- Mỗi VM có một hoặc nhiều **vNIC (Virtual Network Interface Card)** mang địa chỉ MAC ảo riêng.
- Các vNIC nối vào một **vSwitch (Virtual Switch)** chạy bên trong Hypervisor (ví dụ VMware vSphere Standard/Distributed Switch hoặc Open vSwitch).
- **vSwitch** lại nối ra thế giới bên ngoài thông qua các **pNIC (Physical NIC)** cắm cáp đồng/quang vào Switch Cisco vật lý. Nếu nhiều VM trên cùng một máy chủ thuộc nhiều VLAN khác nhau, cổng Switch Cisco nối vào máy chủ đó phải cấu hình **802.1Q Trunk** (*cổng gánh nhiều VLAN đồng thời*, thay vì **Access port** *chỉ thuộc 1 VLAN duy nhất* — sẽ học kỹ ở mục tiêu `2.2.d`!).
- **Lưu ý 3 chế độ mạng phổ biến trên Type 2 Hypervisor (VirtualBox/VMware):**
  - **Bridged:** VM nhận IP cùng mạng LAN vật lý như một máy thật độc lập.
  - **NAT:** VM dùng chung IP của máy thật để ra Internet, tách biệt khỏi LAN bên ngoài.
  - **Host-Only:** Chỉ giao tiếp nội bộ giữa máy thật và các VM (không ra Internet).

## 4. Câu lệnh kiểm tra ảo hóa & container trên máy tính

Bài 1.2 là mục tiêu dạng *Describe* (không yêu cầu lệnh Cisco IOS). Trên máy tính cá nhân, bạn có thể kiểm tra phần cứng CPU có bật ảo hóa (VT-x / AMD-V — cần thiết để chạy CML/GNS3/Docker) và xem giao diện mạng ảo:

```powershell
# Windows PowerShell: kiểm tra trạng thái ảo hóa phần cứng và các card mạng ảo (vEthernet/WSL)
Get-CimInstance Win32_Processor | Select-Object Name, VirtualizationFirmwareEnabled
Get-NetAdapter | Select-Object Name, InterfaceDescription, Status, MacAddress
```

Output mẫu:

```text
Name                                     VirtualizationFirmwareEnabled
----                                     -----------------------------
13th Gen Intel(R) Core(TM) i7-13700H                              True

Name                   InterfaceDescription                    Status  MacAddress
----                   --------------------                    ------  ----------
Wi-Fi                  Intel(R) Wi-Fi 6E AX211                 Up      A4-B1-C2-11-22-33
vEthernet (WSL)        Hyper-V Virtual Ethernet Adapter        Up      00-15-5D-48-9A-01
```

Giải thích:
- `VirtualizationFirmwareEnabled: True`: CPU đã bật tính năng ảo hóa phần cứng trong BIOS/UEFI, sẵn sàng chạy VMware/VirtualBox/WSL2/CML.
- `vEthernet (WSL)`: chính là một **vNIC** nối vào **vSwitch** nội bộ của Hyper-V giúp máy Windows giao tiếp với môi trường Ubuntu/Docker bên trong **WSL2** (*Windows Subsystem for Linux 2 — môi trường nhân Linux tích hợp sẵn trên Windows*) (MAC bắt đầu bằng `00-15-5D` là OUI chính thức của Microsoft Hyper-V!).

## 5. Lab thực hành (Quan sát mạng ảo hóa trên máy cá nhân)

**Đề bài:**
1. Chạy lệnh ở mục 4 trên máy Windows (hoặc `ip link` / `lscpu | grep Virtualization` trên Linux; `ifconfig` trên macOS).
2. Ghi lại danh sách các card mạng vật lý (`pNIC`) và các card mạng ảo (`vEthernet`, `VMnet`, `docker0`, `veth*`, `utun*`) đang tồn tại trên máy bạn.
3. Nếu máy bạn đã cài Docker hoặc WSL2, thử chạy `ip addr` bên trong WSL2 và so sánh IP/MAC của nó với card `vEthernet (WSL)` trên Windows — bạn sẽ thấy ngay hai đầu này nằm chung một subnet ảo tạo bởi vSwitch!
4. Vẽ ra giấy sơ đồ đường đi gói tin từ một Container → Virtual Bridge (`docker0`) → Guest/Host OS → pNIC → Switch vật lý.

## 6. Lỗi hay gặp và cách troubleshoot

- **Nhầm lẫn "Container không cần hệ điều hành":** Sai! Container không chứa Guest OS riêng, nhưng nó **bắt buộc dựa vào Kernel của Host OS** đang chạy bên dưới. Vì vậy một container Linux thuần không thể chạy trực tiếp trên nhân Windows mà không thông qua một lớp máy ảo Linux nhỏ (như WSL2).
- **Nhầm Hyper-V là Type 2 vì quản lý trên giao diện Windows:** Thực tế **Microsoft Hyper-V** là **Type 1 Hypervisor** — khi bật vai trò Hyper-V, lớp hypervisor chèn xuống trực tiếp giữa phần cứng và bản Windows quản trị (gọi là *parent partition*).
- **Kết nối nhiều VLAN cho VM nhưng để cổng Switch Cisco là Access port:** Chỉ VM thuộc đúng 1 VLAN đó mới thông mạng; các VM thuộc VLAN khác sẽ mất kết nối hoàn toàn cho đến khi đổi cổng Switch vật lý sang chế độ Trunk cho phép các VLAN cần thiết.

## 7. Bài tập

Làm bộ câu hỏi trắc nghiệm so sánh Type 1/Type 2 Hypervisor, VM vs Container và flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **Hypervisor Type 1 (Bare-Metal)** cài trực tiếp lên phần cứng (ESXi, KVM, Hyper-V), đạt hiệu năng cao nhất cho trung tâm dữ liệu.
2. **Hypervisor Type 2 (Hosted)** chạy trên một Host OS sẵn có (VirtualBox, VMware Workstation), phù hợp dựng lab cá nhân.
3. Mỗi **Virtual Machine (VM)** có hệ điều hành khách (**Guest OS** + Kernel riêng), cô lập mạnh nhưng nặng và khởi động chậm hơn.
4. **Container** chia sẻ chung **Host OS Kernel**, chỉ đóng gói ứng dụng và thư viện nên rất nhẹ, khởi động tính bằng giây và mật độ cao.
5. Trong mạng ảo hóa, **vNIC** của VM kết nối qua **vSwitch** rồi đi ra **pNIC** lên Switch vật lý (thường dùng Trunk nếu phục vụ nhiều VLAN).

## 9. Nguồn tham khảo

- Cisco — *Data Center Virtualization & Server Virtualization Concepts (CCNA Official Curriculum)*: [cisco.com](https://www.cisco.com/c/en/us/solutions/data-center-virtualization/what-is-virtualization.html)
- Docker Documentation — *What is a Container? (Containers vs Virtual Machines)*: [docs.docker.com/learn/content/what-is-a-container](https://docs.docker.com/learn/content/what-is-a-container/)
- Red Hat — *What is a Hypervisor? Type 1 vs Type 2*: [redhat.com/en/topics/virtualization/what-is-a-hypervisor](https://www.redhat.com/en/topics/virtualization/what-is-a-hypervisor)
- Wendell Odom — *CCNA 200-301 Official Cert Guide, Vol. 1 – Server Virtualization & Containers* (Cisco Press)
