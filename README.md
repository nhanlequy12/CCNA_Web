<div align="center">

<img src="./assets/readme/hero-banner.svg" alt="CCNA Bits 200-301 v2.0 animated banner" width="100%" />

<br />

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0284c7?style=for-the-badge&logo=githubpages&logoColor=white)](https://nhanlequy12.github.io/CCNA_Web/)
[![CCNA Blueprint](https://img.shields.io/badge/Cisco_CCNA-200--301_v2.0-059669?style=for-the-badge&logo=cisco&logoColor=white)](https://learningnetwork.cisco.com/s/ccna-exam-topics)
[![Astro 5](https://img.shields.io/badge/Astro-5.x-7c3aed?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![React 19](https://img.shields.io/badge/React-19-0891b2?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-2563eb?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Unit_Tests-31%2F31_PASS-16a34a?style=for-the-badge&logo=node.js&logoColor=white)](#kiem-thu-va-xay-dung)

<p>
  <a href="https://nhanlequy12.github.io/CCNA_Web/"><strong>Mở web học ngay</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://nhanlequy12.github.io/CCNA_Web/roadmap/">Lộ trình tùy biến</a>
  &nbsp;&middot;&nbsp;
  <a href="https://nhanlequy12.github.io/CCNA_Web/labs/">Lab đấu dây 2D</a>
  &nbsp;&middot;&nbsp;
  <a href="https://nhanlequy12.github.io/CCNA_Web/troubleshoot/">Tìm lỗi 6 tầng</a>
  &nbsp;&middot;&nbsp;
  <a href="https://nhanlequy12.github.io/CCNA_Web/exam/">Thi thử 120 phút</a>
  &nbsp;&middot;&nbsp;
  <a href="https://nhanlequy12.github.io/CCNA_Web/cheat-sheet/">Cheat Sheet in A4</a>
</p>

</div>

<img src="./assets/readme/divider-pulse.svg" alt="" width="100%" />

## Vì sao mình làm web này

Mình tự học CCNA 200-301 v2.0 từ con số 0 và không muốn phải nhảy qua lại giữa năm tab PDF, ba trang tra lệnh và một file Excel theo dõi tiến độ. CCNA Bits gom toàn bộ giáo trình, bài thực hành, bài thi thử và sổ tay CLI vào một static site chạy thẳng trên trình duyệt.

Không cần đăng nhập. Không có backend. Tiến độ lưu hết trong `localStorage`, xuất/nhập JSON bất cứ lúc nào và mở được cả khi mất mạng qua Service Worker. Mọi bài học giải thích bằng tiếng Việt, giữ nguyên thuật ngữ mạng và câu lệnh Cisco bằng tiếng Anh để vào phòng thi đọc đề không bị khựng.

<img src="./assets/readme/topology-flow.svg" alt="Animated packet flow across PC, Switch 802.1Q, Router NAT/OSPF, ISP, and Server" width="100%" />

## Lộ trình và độ phủ đề thi 200-301 v2.0

Chương trình đi theo đúng đề cương chính thức của Cisco áp dụng từ **03/02/2027**, kèm thêm **Giai đoạn 0** gồm 6 bài nền tảng cho người chưa từng học mạng. Toàn bộ 35 bài đều dẫn nguồn thẳng từ Cisco IOS XE Config Guide, Command Reference và IETF RFC, không lấy nội dung v1.1 lỗi thời như VRF trong mục 1.2 hay mật khẩu ROMMON trong mục 4.2.

<img src="./assets/readme/domain-weights.svg" alt="Animated CCNA 200-301 v2.0 domain weights and coverage chart" width="100%" />

| Khu vực | Tỉ trọng | Nội dung trọng tâm |
| --- | --- | --- |
| Giai đoạn 0 | 0% | Nhị phân/Hex, OSI và TCP/IP, Ethernet/MAC/ARP, IPv4/Default Gateway, cáp mạng, đọc Cisco CLI. |
| 1.0 Hạ tầng và kết nối | 25% | Chẩn đoán L1/cáp quang, hypervisor/VM/container, IPv4/subnetting, IPv6/EUI-64/SLAAC, Wi-Fi, client Win/macOS/Linux, DHCPv4. |
| 2.0 Chuyển mạch | 25% | 802.1Q trunk, LACP EtherChannel, SVI, edge host/PoE/VoIP, CDP/LLDP, quy trình 6 bước + PCAP, Rapid PVST+. |
| 3.0 Định tuyến IP | 20% | Đọc routing table/LPM/AD, static và floating static IPv4/IPv6, single-area OSPFv2/OSPFv3 + cost tuning, HSRP/VRRP. |
| 4.0 Dịch vụ và bảo mật | 20% | SSH/local user/AAA, SFTP/SCP, NAT/PAT, DNS, IPsec VPN, IPv4 ACL, Port Security/DHCP Snooping/DAI/Storm Control/RA Guard. |
| 5.0 AI và vận hành mạng | 10% | Agentic AI, thiết kế prompt cho GenAI (ẩn danh secret/RFC 5737), SDN/cloud/IaC, SNMP, Ansible idempotency, Syslog. |

<img src="./assets/readme/divider-pulse.svg" alt="" width="100%" />

## Bên trong có gì

Thay vì liệt kê từng nút bấm, đây là những phần làm cho việc tự học đỡ mệt hơn hẳn.

- **Mô phỏng đấu dây 2D và CLI Cisco IOS thật.** 18 kịch bản (17 bài tự chấm + 1 sandbox có 6 preset mẫu) kiểm tra cáp Straight/Crossover, Auto-MDIX, Duplex Mismatch, SFP quang, Console, EtherChannel, STP, OSPF, HSRP, PAT, ACL và Port Security. CLI trong trình mô phỏng có phân cấp mode thật (`>`, `#`, `(config)#`, `(config-if)#`), lịch sử phím `↑/↓`, tự hoàn thành `Tab`, trợ giúp `?`, cùng `show ip route`, `show arp`, `show mac address-table` đọc trực tiếp từ sơ đồ bạn đang cắm.
- **Trình phát luồng gói tin từng hop.** `PacketFlowPlayer` nằm ngay trong 5 bài nền tảng (`0.3`, `0.4`, `2.1`, `3.1`, `4.3`), chạy tốc độ `0.5x–2x`. Bảng Packet Header tô sáng đúng trường thay đổi qua từng hop (ví dụ đổi MAC, giữ nguyên IP qua Router) kèm bảng ARP/CAM/Routing/NAT cập nhật trực tiếp.
- **Phòng lab Domain 5.0 cho v2.0.** Gồm mô phỏng vòng lặp 6 bước Agentic AI có cổng phê duyệt HITL (`5.1`), trình dựng prompt 4 trụ cột tự quét rò rỉ password/SNMP community/IP thật (`5.2`), và trình chạy giả lập `inventory.ini` + `playbook.yml` kiểm chứng `changed=0` của Ansible (`5.5`).
- **Hub Tìm lỗi 6 tầng.** 42 tình huống đọc output `show` đi từ cáp/cổng (Tầng 1) lên lỗi liên tầng và NetOps (Tầng 6). Mỗi bài có bảng chú thích cột output có thể mở/đóng, gợi ý 3 tầng không trừ điểm, lối thoát mềm gắn cờ `Ôn lại`, và link nhảy thẳng sang kịch bản lab tương ứng.
- **Ngân hàng thi thử và luyện tập.** 241 câu trắc nghiệm (227 câu chính thức D1–D5, 31 câu Multi-Select kiểu Choose TWO/THREE), 23 bài gõ lệnh CLI, 127 flashcard SM-2 chấm ngay trong bài học, và 168 thuật ngữ có tìm kiếm không dấu. Trang `/exam` hỗ trợ 4 mức đề (`100/60/30/20` câu), khóa cảnh báo rời trang khi đang thi, xác nhận câu bỏ trống trước khi nộp, và gom riêng các câu sai chưa sửa để làm lại.
- **Công cụ phụ trợ gọn nhẹ.** Máy tính Subnet tách 32-bit nhị phân 2 màu + 8 chế độ tạo đề IPv4/IPv6/EUI-64/Wildcard không giới hạn, bộ tạo lộ trình `/roadmap` tính lịch theo ngày thi và số giờ mỗi tuần, bài đánh giá đầu vào `/placement` 20 câu, và trang `/cheat-sheet` 12 nhóm lệnh (153 lệnh) + 8 bảng số liệu tối ưu sẵn in A4/PDF.
- **Tra cứu nhanh toàn site.** `Ctrl+K` tìm mờ không dấu, tự sửa lỗi gõ (`Bitwwise` vẫn ra `Bitwise`) trên 569 mục offline (bài học, lab, lệnh CLI, thuật ngữ, mục bài, blueprint, cài đặt). Trong bài học, thuật ngữ quan trọng có gạch chấm mảnh, bấm vào là hiện nghĩa ngay.

<img src="./assets/readme/terminal-demo.svg" alt="Animated Cisco IOS XE terminal replay" width="100%" />

## Kiến trúc kỹ thuật và hiệu năng

Trang web build bằng **Astro 5** theo dạng MPA tĩnh nhiều trang (48 trang HTML), kết hợp **React 19 islands** và **Tailwind CSS v4** theo phong cách giao diện sáng/tối tối giản.

<img src="./assets/readme/architecture-flow.svg" alt="Animated static offline build pipeline" width="100%" />

- `src/data/exerciseTypes.ts` chỉ nặng `0.37 kB` (type + helper thuần), giúp **38/48 trang** (toàn bộ 35 bài học, `/lessons`, `/blueprint`, `/roadmap`) không phải tải ngân hàng câu hỏi.
- Phần dữ liệu luyện tập được tách qua `manualChunks` trong `astro.config.mjs`: `extra-practice` (`129 kB`), `quiz-bank-d1-d2` (`153 kB`), `quiz-bank-d3-d5` (`157 kB`), `core-practice` (`189 kB`). Không còn cảnh báo Vite chunk > 500 kB.
- Service Worker (`public/sw.js`, cache `ccna-v2-hub-v21`) lưu sẵn toàn bộ route chính, font `Be Vietnam Pro` / `JetBrains Mono` đã subset và `search-index.json`.

## Các trang chính

| Đường dẫn | Chức năng |
| --- | --- |
| `/` | Dashboard tiến độ, gợi ý `Hôm nay học gì`, thanh độ chính xác 5 Domain, hàng đợi ôn câu sai ngay tại chỗ |
| `/roadmap` | Bộ tạo lộ trình tự động theo ngày thi, số tuần, số giờ mỗi tuần và trình độ |
| `/placement` | Bài đánh giá đầu vào 20 câu, gợi ý điểm xuất phát nối thẳng vào `/roadmap` |
| `/lessons` | Danh sách 35 bài học (GĐ 0 + 5 Domain), lọc theo `?domain=`, trạng thái 4 mức |
| `/blueprint` | Bảng đối chiếu 1–1 toàn bộ 35 mục tiêu Cisco v2.0 với bài học, lab và số bài tập |
| `/labs` | Phòng Lab đấu dây 2D (18 kịch bản) và 15 dự án thực chiến doanh nghiệp (có sơ đồ SVG) |
| `/troubleshoot` | Hub Tìm lỗi 6 tầng (42 case, chú thích cột output, gợi ý 3 tầng) |
| `/subnetting` | Luyện đề IPv4/IPv6/EUI-64/Wildcard vô hạn + máy tính Subnet 32-bit trực quan |
| `/flashcards` | Bộ 127 thẻ lặp lại ngắt quãng SM-2 lưu cục bộ |
| `/exam` | Thi thử 120 phút (100/60/30/20 câu, Multi-Select, Focus Guard, ôn câu sai) |
| `/cheat-sheet` | 12 nhóm CLI v2.0 (153 lệnh) + 8 bảng số liệu phòng thi, hỗ trợ in A4/PDF |
| `/glossary` | 168 thuật ngữ CCNA v2.0, lọc không dấu theo 10 nhóm, link ngược về bài học gốc |
| `/setup` | Hướng dẫn tải/cài Cisco Packet Tracer, CML Free, Wireshark, PuTTY, Ansible, GNS3 theo Windows/macOS/Linux |

<img src="./assets/readme/divider-pulse.svg" alt="" width="100%" />

## Chạy ở máy cá nhân

Cần Node.js 20+ (CI chạy Node 22).

```bash
git clone https://github.com/nhanlequy12/CCNA_Web.git
cd CCNA_Web
npm install
npm run dev
```

Mở `http://localhost:4321/` trên trình duyệt.

<a id="kiem-thu-va-xay-dung"></a>

## Kiểm thử và xây dựng

```bash
npm run check   # kiểm tra TypeScript (tsc --noEmit)
npm test        # chạy 31 unit test (IPv4/IPv6, storage, SM-2, simulator, CLI, thi thử, lộ trình, fuzzy search)
npm run build   # build 48 trang tĩnh vào dist/
npm run preview # xem thử bản build cục bộ
```

Deploy lên GitHub Pages chạy tự động qua GitHub Actions mỗi khi push lên nhánh `main` (`.github/workflows/`).

## Cấu trúc thư mục

```text
CCNA/
├── assets/readme/             # 6 SVG animated tự host cho README (không phụ thuộc dịch vụ ngoài)
├── public/sw.js               # Service Worker offline-first (ccna-v2-hub-v21)
├── src/
│   ├── components/            # React 19 islands (PacketLab, PacketFlow, Subnet, Exam, Roadmap, ...)
│   │   └── rbp/               # HeaderNav, TacticalHudOverlay, ThemeSwitcher, FX
│   ├── content/lessons/       # 35 bài Markdown (stage-0 + domain-1..5) theo chuẩn 9 mục
│   ├── data/                  # blueprint, glossary (168), cheatSheet, packetFlows, v2 banks
│   ├── layouts/               # BaseLayout (light/dark anti-FOUC, header, footer)
│   ├── lib/                   # ipv4, packetEngine, packetCli, storage, fuzzySearch
│   ├── pages/                 # 14 template Astro -> 48 trang tĩnh + search-index.json
│   └── styles/global.css      # Token Light/Dark, layout bài học, @media print
├── tests/                     # 31 unit test thuần bằng node:test (core, sim, flows, storage)
└── astro.config.mjs           # rehypeWrapLessonSections, rehypeInlineGlossary, manualChunks
```

## Tác giả và nguồn tham khảo

Phát triển và biên soạn bởi **Nhân Lê** (`nhan.lequy12@gmail.com`). Nội dung đối chiếu trực tiếp từ [Cisco CCNA 200-301 v2.0 Exam Topics](https://learningnetwork.cisco.com/s/ccna-exam-topics), tài liệu cấu hình Cisco IOS XE 17, IETF RFC và chuẩn IEEE 802. Không chứa đề thi dump.

<div align="center">
  <img src="./assets/readme/divider-pulse.svg" alt="" width="100%" />
  <sub>CCNA Bits v2.0 &middot; Built with Astro 5, React 19 &amp; Tailwind CSS v4 &middot; Offline-first &middot; Made by Nhân Lê</sub>
</div>
