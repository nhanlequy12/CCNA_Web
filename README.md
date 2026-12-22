<div align="center">

<img src="./assets/readme/hero-banner.svg" alt="CCNA Bits 200-301 v2.0 animated banner" width="100%" />

<img src="./assets/readme/typing-intro.svg" alt="35 bài học bám sát blueprint Cisco 200-301 v2.0 · 18 lab đấu dây 2D · 241 câu thi thử · chạy offline" width="100%" />

<br />

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0284c7?style=for-the-badge&logo=githubpages&logoColor=white)](https://nhanlequy12.github.io/CCNA_Web/)
[![CCNA Blueprint](https://img.shields.io/badge/Cisco_CCNA-200--301_v2.0-059669?style=for-the-badge&logo=cisco&logoColor=white)](https://learningnetwork.cisco.com/s/ccna-exam-topics)
[![Astro 7](https://img.shields.io/badge/Astro-7.x-7c3aed?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![React 19](https://img.shields.io/badge/React-19-0891b2?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-2563eb?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Unit_Tests-31%2F31_PASS-16a34a?style=for-the-badge&logo=node.js&logoColor=white)](#kiem-thu-va-xay-dung)

<h3>
  <a href="https://nhanlequy12.github.io/CCNA_Web/">Mở web học ngay</a>
</h3>

<a href="https://nhanlequy12.github.io/CCNA_Web/roadmap/">Lộ trình</a>
&nbsp;·&nbsp;
<a href="https://nhanlequy12.github.io/CCNA_Web/labs/">Lab đấu dây</a>
&nbsp;·&nbsp;
<a href="https://nhanlequy12.github.io/CCNA_Web/troubleshoot/">Tìm lỗi 6 tầng</a>
&nbsp;·&nbsp;
<a href="https://nhanlequy12.github.io/CCNA_Web/exam/">Thi thử 120 phút</a>
&nbsp;·&nbsp;
<a href="https://nhanlequy12.github.io/CCNA_Web/cheat-sheet/">Cheat Sheet A4</a>

<br /><br />

<img src="./assets/readme/stats-counter.svg" alt="35 bài học, 241 câu thi thử, 18 lab đấu dây 2D, 42 case tìm lỗi, 127 flashcard SM-2, 168 thuật ngữ" width="100%" />

</div>

<img src="./assets/readme/divider-pulse.svg" alt="" width="100%" />

## Vì sao có web này

Mình tự học CCNA 200-301 v2.0 từ con số 0 và chán cảnh nhảy qua lại giữa năm tab PDF, ba trang tra lệnh và một file Excel theo dõi tiến độ. CCNA Bits gom giáo trình, lab, thi thử và sổ tay CLI vào một trang web tĩnh chạy thẳng trên trình duyệt.

> [!TIP]
> **Không đăng nhập, không backend.** Tiến độ nằm trong `localStorage` của bạn, xuất/nhập JSON lúc nào cũng được, và mất mạng vẫn học tiếp nhờ Service Worker. Bài giảng viết bằng tiếng Việt, còn thuật ngữ và câu lệnh Cisco giữ nguyên tiếng Anh để vào phòng thi đọc đề không bị khựng.

<img src="./assets/readme/topology-flow.svg" alt="Gói tin chạy qua PC, Switch 802.1Q, Router NAT/OSPF, ISP và Server" width="100%" />

## Lộ trình học

Đi đúng đề cương Cisco áp dụng từ **03/02/2027**, thêm **Giai đoạn 0** (6 bài) cho người chưa từng học mạng. Cả 35 bài dẫn nguồn từ Cisco IOS XE Config Guide, Command Reference và IETF RFC, bỏ hẳn nội dung v1.1 đã lỗi thời.

<img src="./assets/readme/learning-path.svg" alt="Lộ trình: Giai đoạn 0, Domain 1 đến 5, thi thử rồi pass 200-301 v2.0" width="100%" />

<img src="./assets/readme/domain-weights.svg" alt="Tỉ trọng 5 Domain của đề CCNA 200-301 v2.0" width="100%" />

<details>
<summary><b>Xem nội dung từng Domain</b></summary>
<br />

| Khu vực | Tỉ trọng | Nội dung trọng tâm |
| --- | --- | --- |
| Giai đoạn 0 | 0% | Nhị phân/Hex, OSI và TCP/IP, Ethernet/MAC/ARP, IPv4/Default Gateway, cáp mạng, đọc Cisco CLI. |
| 1.0 Hạ tầng và kết nối | 25% | Chẩn đoán L1/cáp quang, hypervisor/VM/container, IPv4/subnetting, IPv6/EUI-64/SLAAC, Wi-Fi, client Win/macOS/Linux, DHCPv4. |
| 2.0 Chuyển mạch | 25% | 802.1Q trunk, LACP EtherChannel, SVI, edge host/PoE/VoIP, CDP/LLDP, quy trình 6 bước + PCAP, Rapid PVST+. |
| 3.0 Định tuyến IP | 20% | Đọc routing table/LPM/AD, static và floating static IPv4/IPv6, single-area OSPFv2/OSPFv3 + cost tuning, HSRP/VRRP. |
| 4.0 Dịch vụ và bảo mật | 20% | SSH/local user/AAA, SFTP/SCP, NAT/PAT, DNS, IPsec VPN, IPv4 ACL, Port Security/DHCP Snooping/DAI/Storm Control/RA Guard. |
| 5.0 AI và vận hành mạng | 10% | Agentic AI, thiết kế prompt cho GenAI (ẩn danh secret/RFC 5737), SDN/cloud/IaC, SNMP, Ansible idempotency, Syslog. |

</details>

<img src="./assets/readme/divider-pulse.svg" alt="" width="100%" />

## Bên trong có gì

<img src="./assets/readme/feature-grid.svg" alt="Sáu tính năng chính: lab đấu dây 2D và CLI IOS, packet flow từng hop, hub tìm lỗi 6 tầng, thi thử 120 phút, lab AI và Ansible, tra cứu Ctrl+K offline" width="100%" />

<details>
<summary><b>Xem chi tiết từng tính năng</b></summary>
<br />

- **Mô phỏng đấu dây 2D và CLI Cisco IOS.** 18 kịch bản (17 bài tự chấm + 1 sandbox có 6 preset) kiểm tra cáp Straight/Crossover, Auto-MDIX, Duplex Mismatch, SFP quang, Console, EtherChannel, STP, OSPF, HSRP, PAT, ACL và Port Security. CLI có mode thật (`>`, `#`, `(config)#`, `(config-if)#`), lịch sử `↑/↓`, `Tab`, `?`, gõ tắt kiểu IOS, cùng `show ip route`, `show arp`, `show mac address-table` đọc thẳng từ sơ đồ bạn đang cắm.
- **Trình phát luồng gói tin từng hop.** `PacketFlowPlayer` có trong 5 bài nền tảng (`0.3`, `0.4`, `2.1`, `3.1`, `4.3`), tốc độ `0.5x–2x`. Bảng header tô sáng đúng trường thay đổi qua từng hop (đổi MAC, giữ IP qua Router) kèm bảng ARP/CAM/Routing/NAT cập nhật trực tiếp.
- **Lab Domain 5.0.** Vòng lặp 6 bước Agentic AI có cổng duyệt HITL (`5.1`), trình dựng prompt 4 trụ cột tự quét rò rỉ password/SNMP community/IP thật (`5.2`), và trình chạy giả lập `inventory.ini` + `playbook.yml` kiểm chứng `changed=0` của Ansible (`5.5`).
- **Hub Tìm lỗi 6 tầng.** 42 tình huống đọc output `show`, từ cáp/cổng (Tầng 1) lên lỗi liên tầng và NetOps (Tầng 6). Có chú thích cột output, gợi ý 3 tầng không trừ điểm, gắn cờ `Ôn lại`, và link sang kịch bản lab tương ứng.
- **Thi thử và luyện tập.** 241 câu trắc nghiệm (227 câu chính thức D1–D5, 31 câu Multi-Select kiểu Choose TWO/THREE), 23 bài gõ lệnh CLI, 127 flashcard SM-2 và 168 thuật ngữ tìm không dấu. `/exam` có 4 mức đề (`100/60/30/20` câu), cảnh báo rời trang khi đang thi, xác nhận câu bỏ trống trước khi nộp, và gom câu sai để làm lại.
- **Công cụ phụ trợ.** Máy tính Subnet 32-bit 2 màu + 8 chế độ tạo đề IPv4/IPv6/EUI-64/Wildcard, bộ tạo lộ trình `/roadmap` theo ngày thi và số giờ mỗi tuần, bài đánh giá đầu vào `/placement` 20 câu, và `/cheat-sheet` 153 lệnh + 8 bảng số liệu in A4/PDF.
- **Tra cứu nhanh toàn site.** `Ctrl+K` tìm mờ không dấu, tự sửa lỗi gõ (`Bitwwise` vẫn ra `Bitwise`) trên 569 mục offline. Trong bài học, thuật ngữ quan trọng có gạch chấm mảnh, bấm vào là hiện nghĩa.

</details>

<img src="./assets/readme/terminal-demo.svg" alt="Terminal Cisco IOS XE chạy show ip interface brief và show ip route" width="100%" />

## Kiến trúc và hiệu năng

**Astro 7** build dạng MPA tĩnh (48 trang HTML), **React 19 islands** cho phần tương tác, **Tailwind CSS v4** cho giao diện sáng/tối.

<img src="./assets/readme/architecture-flow.svg" alt="Quy trình build tĩnh và chạy offline" width="100%" />

| | |
| --- | --- |
| **Trang nhẹ** | `src/data/exerciseTypes.ts` chỉ `0.37 kB`, nên **38/48 trang** (35 bài học, `/lessons`, `/blueprint`, `/roadmap`) không phải tải ngân hàng câu hỏi. |
| **Chia chunk** | `manualChunks` trong `astro.config.mjs`: `extra-practice` (`129 kB`), `quiz-bank-d1-d2` (`153 kB`), `quiz-bank-d3-d5` (`157 kB`), `core-practice` (`189 kB`). Không chunk nào vượt 500 kB. |
| **Offline** | Mở web một lần là Service Worker (`public/sw.js`) lưu sẵn cả 48 trang, JS, CSS, font và `search-index.json`. Danh sách file và mã phiên bản cache được sinh tự động khi build. |

<details>
<summary><b>Xem bản đồ 13 trang chính</b></summary>
<br />

| Đường dẫn | Chức năng |
| --- | --- |
| `/` | Dashboard tiến độ, gợi ý `Hôm nay học gì`, độ chính xác 5 Domain, hàng đợi ôn câu sai |
| `/roadmap` | Tạo lộ trình theo ngày thi, số tuần, số giờ mỗi tuần và trình độ |
| `/placement` | Đánh giá đầu vào 20 câu, gợi ý điểm xuất phát nối vào `/roadmap` |
| `/lessons` | 35 bài học (GĐ 0 + 5 Domain), lọc theo `?domain=`, trạng thái 4 mức |
| `/blueprint` | Đối chiếu 1–1 cả 35 mục tiêu Cisco v2.0 với bài học, lab và số bài tập |
| `/labs` | Lab đấu dây 2D (18 kịch bản) và 15 dự án thực chiến có sơ đồ SVG |
| `/troubleshoot` | Hub Tìm lỗi 6 tầng (42 case, chú thích output, gợi ý 3 tầng) |
| `/subnetting` | Luyện đề IPv4/IPv6/EUI-64/Wildcard vô hạn + máy tính Subnet 32-bit |
| `/flashcards` | 127 thẻ lặp lại ngắt quãng SM-2 lưu cục bộ |
| `/exam` | Thi thử 120 phút (100/60/30/20 câu, Multi-Select, ôn câu sai) |
| `/cheat-sheet` | 12 nhóm CLI (153 lệnh) + 8 bảng số liệu, in A4/PDF |
| `/glossary` | 168 thuật ngữ, lọc không dấu theo 10 nhóm, link về bài học gốc |
| `/setup` | Cài Packet Tracer, CML Free, Wireshark, PuTTY, Ansible, GNS3 theo Windows/macOS/Linux |

</details>

<img src="./assets/readme/divider-pulse.svg" alt="" width="100%" />

## Chạy ở máy cá nhân

Cần Node.js 22.23.4 trở lên (CI chạy Node 22).

```bash
git clone https://github.com/nhanlequy12/CCNA_Web.git
cd CCNA_Web
npm install
npm run dev     # mở http://localhost:4321/
```

<a id="kiem-thu-va-xay-dung"></a>

## Kiểm thử và xây dựng

```bash
npm run check   # astro sync + tsc --noEmit
npm test        # 31 unit test (IPv4/IPv6, SM-2, simulator, CLI, thi thử, ...)
npm run build   # build 48 trang tĩnh vào dist/
npm run preview # xem thử bản build
```

Mỗi lần push lên `main`, GitHub Actions chạy check + test, build rồi deploy lên GitHub Pages.

<details>
<summary><b>Xem cấu trúc thư mục</b></summary>
<br />

```text
CCNA/
├── assets/readme/             # 10 SVG động tự host cho README (không gọi dịch vụ ngoài)
├── public/sw.js               # Service Worker, danh sách precache được điền khi build
├── src/
│   ├── components/            # React 19 islands (PacketLab, PacketFlow, Subnet, Exam, Roadmap, ...)
│   │   └── rbp/               # HeaderNav, TacticalHudOverlay, ThemeSwitcher, FX
│   ├── content/lessons/       # 35 bài Markdown (stage-0 + domain-1..5) theo chuẩn 9 mục
│   ├── data/                  # blueprint, glossary (168), cheatSheet, packetFlows, v2 banks
│   ├── layouts/               # BaseLayout (light/dark anti-FOUC, header, footer)
│   ├── lib/                   # ipv4, packetEngine, packetCli, storage, fuzzySearch
│   ├── pages/                 # 15 template Astro -> 48 trang tĩnh + trang 404 + search-index.json
│   └── styles/global.css      # Token Light/Dark, layout bài học, @media print
├── tests/                     # 31 unit test node:test (core, sim, flows, storage)
└── astro.config.mjs           # plugin rehype cho bài học, precache offline, sitemap, manualChunks
```

</details>

## Tác giả và nguồn tham khảo

Phát triển và biên soạn bởi **Nhân Lê** (`nhan.lequy12@gmail.com`). Nội dung đối chiếu từ [Cisco CCNA 200-301 v2.0 Exam Topics](https://learningnetwork.cisco.com/s/ccna-exam-topics), tài liệu cấu hình Cisco IOS XE 17, IETF RFC và chuẩn IEEE 802. Không chứa đề thi dump.

<div align="center">
  <img src="./assets/readme/divider-pulse.svg" alt="" width="100%" />
  <br />
  <sub>CCNA Bits v2.0 · Astro 7, React 19 &amp; Tailwind CSS v4 · Offline-first · Made by Nhân Lê</sub>
  <br />
  <sub>Nếu web giúp được bạn, cho repo một star nhé.</sub>
</div>
