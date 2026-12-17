---
title: "Tự động hóa mạng cơ bản với Ansible (Inventory, Playbook, cisco.ios)"
objectiveCode: "5.5"
objectiveTitleEn: "5.5 Use configuration management mechanisms such as Ansible to execute commands"
domainId: "domain-5"
order: 34
summary: "Nắm kiến trúc Agentless & Push-based của Ansible, cách viết Inventory YAML và Playbook dùng collection chính thức cisco.ios (ios_command và ios_config) để chạy lệnh show, sao lưu và đẩy cấu hình đồng loạt lên Cisco IOS XE."
estimatedMinutes: 45
labTools: ["Ansible"]
keyTerms: ["Ansible (Agentless / Push)", "Control Node & Managed Nodes", "Inventory (hosts.yml)", "Playbook (YAML)", "Idempotency", "cisco.ios.ios_command & ios_config"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `5.5` — *Use configuration management mechanisms such as Ansible to execute commands* (Domain 5.0 – 10%).

Học xong bài này, bạn sẽ làm được:
- Giải thích kiến trúc **Agentless** (không cài agent lên Router/Switch), mô hình **Push-based** qua **SSH (TCP 22)** và tính **lũy đẳng (Idempotency)** của Ansible (so sánh nhanh với Puppet/Chef).
- Đọc hiểu và tự viết 2 tệp cốt lõi của Ansible cho mạng Cisco: tệp danh bạ thiết bị (**Inventory — YAML/INI**) và tệp kịch bản thực thi (**Playbook — YAML**).
- Sử dụng đúng 2 module chính thức trong collection **`cisco.ios`**: **`cisco.ios.ios_command`** (chạy lệnh `show` thu thập thông tin) và **`cisco.ios.ios_config`** (đẩy cấu hình vào Global/Interface Config và tự sao lưu).

## 2. Vì sao cần? (Ví dụ thực tế)

Sáng thứ Hai, giám đốc an ninh yêu cầu bạn: *(1) Kiểm tra phiên bản IOS hiện tại và sao lưu `running-config` của cả 80 Switch, (2) Chỉnh lại địa chỉ máy chủ đồng bộ giờ **NTP (Network Time Protocol — UDP 123)** và Syslog Server mới trên toàn bộ 80 thiết bị đó trước 10 giờ sáng.*

Gõ tay qua PuTTY sẽ mất cả buổi và cực kỳ dễ gõ sót 1–2 thiết bị. Với **Ansible**, bạn chỉ cần viết **1 tệp Playbook YAML dài 25 dòng**, chạy đúng 1 lệnh `ansible-playbook -i inventory.yml update_ntp.yml` từ máy Linux/WSL của mình — Ansible sẽ tự mở kết nối SSH song song tới cả 80 Switch Cisco, đẩy cấu hình chuẩn xác, tự động bỏ qua những Switch nào đã đúng sẵn (**idempotent**) và in báo cáo xanh/vàng/đỏ rõ ràng từng máy trong chưa đầy 1 phút!

## 3. Giải thích khái niệm: Kiến trúc Ansible cho thiết bị mạng

<svg viewBox="0 0 700 185" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="Kiến trúc Ansible Agentless đẩy Playbook từ Control Node qua SSH tới các Managed Nodes Cisco IOS XE">
  <style>
    .an-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .an-m { font: 600 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .an-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .an-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="20" y="18" width="242" height="148" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)" stroke-width="1.6"/>
  <text x="141" y="42" text-anchor="middle" class="an-t">Ansible Control Node (Linux/WSL)</text>
  <text x="141" y="62" text-anchor="middle" class="an-m">ansible.cfg · collection cisco.ios</text>
  <rect x="28" y="74" width="226" height="34" rx="7" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="141" y="95" text-anchor="middle" class="an-s">inventory.yml (Danh sách Router/SW)</text>
  <rect x="28" y="116" width="226" height="34" rx="7" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="141" y="137" text-anchor="middle" class="an-s">playbook.yml (Các Task YAML)</text>

  <!-- SSH Push lines -->
  <line x1="262" y1="60" x2="458" y2="45" stroke="var(--status-ok)" stroke-width="2"/>
  <line x1="262" y1="92" x2="458" y2="92" stroke="var(--status-ok)" stroke-width="2"/>
  <line x1="262" y1="124" x2="458" y2="139" stroke="var(--status-ok)" stroke-width="2"/>
  <rect x="292" y="78" width="138" height="28" rx="6" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="361" y="96" text-anchor="middle" class="an-o">Push qua SSH (TCP 22)</text>

  <!-- Managed Nodes -->
  <rect x="458" y="20" width="222" height="42" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="569" y="39" text-anchor="middle" class="an-t">R1 (192.168.100.1) — Agentless</text>
  <text x="569" y="54" text-anchor="middle" class="an-s">Không cài phần mềm phụ!</text>

  <rect x="458" y="71" width="222" height="42" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="569" y="90" text-anchor="middle" class="an-t">SW1 (192.168.100.11) — Agentless</text>
  <text x="569" y="105" text-anchor="middle" class="an-s">ansible.netcommon.network_cli</text>

  <rect x="458" y="122" width="222" height="42" rx="8" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="569" y="141" text-anchor="middle" class="an-t">SW2 (192.168.100.12) — Agentless</text>
  <text x="569" y="156" text-anchor="middle" class="an-s">cisco.ios.ios_command / ios_config</text>
</svg>

### 4 đặc trưng cốt lõi của Ansible (rất hay hỏi khi so sánh với Puppet/Chef)
1. **Agentless (Không cần Agent):** Thiết bị mạng Cisco (Router/Switch) không thể tự do cài phần mềm đại lý bên thứ ba; Ansible chỉ cần **SSH (TCP 22)** (hoặc NETCONF/RESTCONF) đang bật sẵn trên Router là quản trị được ngay! *(Ngược lại, Puppet và Chef truyền thống thường dùng mô hình Pull có Agent chạy trên máy chủ đích.)*
2. **Control Node chạy trên Linux / macOS (hoặc WSL2 trên Windows):** Chứa Python, Ansible, tệp `inventory`, tệp `playbook` và bộ sưu tập `cisco.ios`.
3. **Ngôn ngữ YAML dễ đọc với con người:** Thụt lề bằng **dấu cách (space, tuyệt đối không dùng Tab!)**; danh sách bắt đầu bằng dấu gạch ngang `-`.
4. **Idempotency (Tính lũy đẳng):** Khi chạy `cisco.ios.ios_config`, Ansible tự kiểm tra xem câu lệnh đã có trong `running-config` chưa — nếu có rồi thì báo **`ok`** (không đẩy lại), chỉ khi nào thiếu/khác mới đẩy lệnh và báo **`changed`**!

## 4. Cú pháp Inventory & Playbook thực tế (Collection `cisco.ios`)

### Bước 0: Cài đặt collection chính thức trên Control Node (Linux / WSL2)

```bash
ansible-galaxy collection install cisco.ios
```

### A. Tệp Inventory (`inventory.yml`) — Danh sách thiết bị và thông số kết nối

```yaml
all:
  vars:
    ansible_connection: ansible.netcommon.network_cli
    ansible_network_os: cisco.ios.ios
    ansible_user: netops
    # Khuyên dùng Ansible Vault (công cụ mã hóa tệp bí mật của Ansible) hoặc biến môi trường thay vì ghi mật khẩu chữ rõ!
    ansible_password: "{{ lookup('env', 'IOS_PASSWORD') }}"
  children:
    routers:
      hosts:
        R1:
          ansible_host: 192.168.100.1
        R2:
          ansible_host: 192.168.100.2
```

Giải thích 2 biến bắt buộc cho thiết bị mạng Cisco:
- `ansible_connection: ansible.netcommon.network_cli`: báo cho Ansible biết đây là thiết bị mạng chạy CLI qua SSH (không thử đẩy script Python lên Router như khi quản lý máy chủ Linux!).
- `ansible_network_os: cisco.ios.ios`: chỉ định hệ điều hành đích là Cisco IOS / IOS XE.

### B. Tệp Playbook (`run_commands.yml`) — Chạy lệnh `show` và đẩy cấu hình an toàn

```yaml
---
- name: Thu thập trạng thái và chuẩn hóa mô tả cổng GigabitEthernet0/1 trên Router Cisco IOS
  hosts: routers
  gather_facts: false

  tasks:
    - name: 1. Chạy lệnh show kiểm tra cổng mạng và láng giềng OSPF (Chỉ đọc)
      cisco.ios.ios_command:
        commands:
          - show ip interface brief
          - show ip ospf neighbor
      # register: lưu toàn bộ output trả về của task vào biến show_result để dùng ở task sau
      register: show_result

    - name: 2. In kết quả lệnh show ip interface brief ra màn hình
      ansible.builtin.debug:
        var: show_result.stdout_lines[0]

    - name: 3. Cấu hình mô tả và bật cổng GigabitEthernet0/1 (Idempotent)
      cisco.ios.ios_config:
        # parents: khối lệnh cha cần đi vào trước (tương đương gõ interface Gi0/1 ở Global Config)
        parents:
          - interface GigabitEthernet0/1
        lines:
          - description UPLINK-TO-CORE-MANAGED-BY-ANSIBLE
          - no shutdown
        backup: true
        save_when: modified
```

### C. Lệnh thực thi Playbook & Output mẫu (Control Node CLI)

```bash
# Chạy thử chế độ Dry-Run (kiểm tra trước thay đổi mà KHÔNG ghi lên Router!)
ansible-playbook -i inventory.yml run_commands.yml --check --diff

# Chạy thật
ansible-playbook -i inventory.yml run_commands.yml
```

Output mẫu:

```ios-output
PLAY [Thu thập trạng thái và chuẩn hóa mô tả cổng GigabitEthernet0/1 trên Router Cisco IOS]

TASK [1. Chạy lệnh show kiểm tra cổng mạng và láng giềng OSPF (Chỉ đọc)] ***************
ok: [R1]
ok: [R2]

TASK [3. Cấu hình mô tả và bật cổng GigabitEthernet0/1 (Idempotent)] *******************
changed: [R1]
ok: [R2]

PLAY RECAP *****************************************************************************
R1 : ok=3  changed=1  unreachable=0  failed=0
R2 : ok=3  changed=0  unreachable=0  failed=0
```

Giải thích từng dòng `PLAY RECAP`:
- `R1: changed=1`: cổng `Gi0/1` trên R1 chưa có dòng mô tả đúng nên Ansible đã đẩy lệnh, đồng thời tự sao lưu config cũ (`backup: true`) và lưu `startup-config` (`save_when: modified`).
- `R2: ok=3 changed=0`: R2 **đã có sẵn cấu hình giống hệt** nên Ansible không thay đổi gì cả — minh chứng trực tiếp cho tính **Idempotency**!
- `unreachable=0 failed=0`: cả 2 thiết bị kết nối SSH trơn tru, không phát sinh lỗi cú pháp.

## 5. Lab thực hành (Ansible trên WSL2/Linux + Cisco DevNet Sandbox / CML)

*(Packet Tracer không hỗ trợ SSH từ máy thật ra ngoài; bạn có thể chạy bài Lab thực tế này bằng **Ubuntu/WSL2 trên Windows** kết nối tới **Cisco DevNet Always-On IOS XE Sandbox** miễn phí — ⚠ cần kiểm tra tên miền & tài khoản sandbox mới nhất tại `devnetsandbox.cisco.com` — hoặc phòng lab **CML / GNS3** của bạn! Xem hướng dẫn cài đặt WSL2 + Ansible tại trang [Cài đặt môi trường](/setup).)*
1. Trên Ubuntu/WSL2, cài đặt Ansible và collection: `pip install ansible-core paramiko && ansible-galaxy collection install cisco.ios`.
2. Tạo thư mục `~/ccna-ansible/`, lưu tệp `inventory.yml` (trỏ tới IP Router lab của bạn) và `run_commands.yml` ở mục 4.
3. Xuất biến mật khẩu `export IOS_PASSWORD='...'` rồi chạy `ansible-playbook -i inventory.yml run_commands.yml --check` để xem chế độ mô phỏng an toàn trước, sau đó bỏ `--check` để chạy thật và kiểm tra thư mục `backup/` vừa được tự sinh!

## 6. Lỗi hay gặp và cách troubleshoot

1. **Quên đặt `gather_facts: false` hoặc thiếu `ansible_connection: ansible.netcommon.network_cli`:** Ansible sẽ cố gắng đẩy module Python `setup` vào Router Cisco như thể nó là máy chủ Linux và báo lỗi `No Python interpreter found`!
2. **Lỗi thụt lề YAML (`Syntax Error while loading YAML`):** Dùng lẫn phím **Tab** thay vì **Space** (2 dấu cách). Luôn kiểm tra bằng `ansible-playbook --syntax-check playbook.yml` trước khi chạy.
3. **Nhầm công dụng `ios_command` và `ios_config`:** `cisco.ios.ios_command` chạy ở **Privileged EXEC Mode** (chuyên cho lệnh `show`, `ping`) — **không** dùng để đẩy cấu hình `configure terminal`; đẩy cấu hình phải dùng **`cisco.ios.ios_config`** (hoặc các resource module như `cisco.ios.ios_vlans`, `cisco.ios.ios_l3_interfaces`) để đảm bảo tính lũy đẳng.
4. **Lỗi khóa SSH chưa tin cậy (`Host key verification failed`):** Tạo tệp `ansible.cfg` trong thư mục dự án với mục `[defaults]` → `host_key_checking = False` (chỉ dùng cho môi trường lab nội bộ!).

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm về kiến trúc Ansible & module `cisco.ios`, 1 bài điền chuỗi lệnh cài collection `cisco.ios` và chạy `ansible-playbook` (`--syntax-check`, `--check`) và 1 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. **Ansible** là công cụ quản trị cấu hình theo mô hình **Agentless** (không cài agent lên Router/Switch) và **Push-based** đẩy cấu hình từ **Control Node (Linux/macOS/WSL)** qua **SSH (TCP 22)**.
2. Mọi dự án Ansible mạng gồm 2 tệp cốt lõi: **Inventory** (`hosts.yml` liệt kê IP, `ansible_connection: ansible.netcommon.network_cli`, `ansible_network_os: cisco.ios.ios`) và **Playbook** (YAML chứa danh sách `tasks`).
3. Collection chính thức **`cisco.ios`** cung cấp **`cisco.ios.ios_command`** (chạy lệnh `show` chỉ đọc) và **`cisco.ios.ios_config`** (đẩy cấu hình vào Global/Interface Config kèm `parents:`, `backup: true`, `save_when: modified`).
4. **Idempotency (Tính lũy đẳng)** bảo đảm chạy cùng 1 Playbook nhiều lần chỉ tạo ra thay đổi (`changed`) khi thiết bị chưa đúng trạng thái mong muốn.
5. Luôn kiểm tra trước bằng cờ **`--syntax-check`** và **`--check --diff`** (dry-run) và tránh ghi mật khẩu chữ rõ trong Playbook (dùng biến môi trường hoặc **Ansible Vault**).

## 9. Nguồn tham khảo

- Ansible Official Documentation — *cisco.ios Collection (`ios_command` & `ios_config`)*: [docs.ansible.com/ansible/latest/collections/cisco/ios](https://docs.ansible.com/ansible/latest/collections/cisco/ios/index.html)
- Ansible Official Documentation — *Network Automation Getting Started (`network_cli`)*: [docs.ansible.com/ansible/latest/network/getting_started](https://docs.ansible.com/ansible/latest/network/getting_started/index.html)
