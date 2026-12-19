import type {
  TroubleshootCase,
  CliDrill,
  FlashcardItem,
  OutputColumnLegend,
  TroubleshootTier,
} from './exercises';

export interface TroubleshootEnrichment {
  tier: TroubleshootTier;
  hints: string[];
  columnLegend: OutputColumnLegend[];
  relatedScenarioId?: string;
}

/**
 * Enrichment map covering 100% of the 30 base TroubleshootCase IDs
 * across stage0-practice.ts and domain1-practice.ts through domain5-practice.ts.
 */
export const TROUBLESHOOT_ENRICHMENT: Record<string, TroubleshootEnrichment> = {
  /* ===================== STAGE 0 (5 cases) ===================== */
  'ts-0-2': {
    tier: 2,
    hints: [
      'Tầng 1: Nhìn cột State trong kết quả netstat và cột Info trong bản bắt gói Wireshark.',
      'Tầng 2: Phiên TCP tới 10.10.20.50:443 dừng ở trạng thái SYN_SENT và Wireshark chỉ lặp lại [TCP Retransmission] [SYN] mà hoàn toàn không có [SYN, ACK].',
      'Tầng 3: Bắt tay 3 bước TCP bị chặn ngay bước 1→2. Cần ping 10.10.20.50 để tách lỗi L3 hay L4; nếu L3 thông thì kiểm tra Firewall/ACL cổng TCP 443 hoặc dịch vụ HTTPS trên máy chủ.',
    ],
    columnLegend: [
      { column: 'Proto', meaning: 'Giao thức tầng Transport (TCP hướng kết nối hoặc UDP phi kết nối).' },
      { column: 'Local / Foreign Address', meaning: 'Cặp IP:Port của máy nguồn (ephemeral port 54102) và máy chủ đích (HTTPS port 443).' },
      { column: 'State (SYN_SENT)', meaning: 'Client đã gửi TCP SYN nhưng chưa nhận được SYN-ACK phản hồi từ Server.' },
      { column: 'PID', meaning: 'Process ID của tiến trình Windows đang mở socket kết nối (tra trong Task Manager).' },
      { column: '[TCP Retransmission]', meaning: 'Client tự gửi lại gói SYN vì hết thời gian chờ mà không nhận hồi âm.' },
    ],
    relatedScenarioId: 's0-inter-network',
  },
  'ts-0-3': {
    tier: 2,
    hints: [
      'Tầng 1: Kiểm tra xem trong kịch bản PC3 đã từng phát khung tin (frame) nào vào cổng Fa0/3 chưa.',
      'Tầng 2: Bảng MAC chỉ có 2 mục DYNAMIC trên Fa0/1 và Fa0/2 — hoàn toàn không có dòng nào của Fa0/3 dù đèn cổng vẫn sáng xanh.',
      'Tầng 3: Đây không phải lỗi phần cứng! Switch chỉ học Source MAC khi nhận frame đi vào cổng đó (và tự xóa sau 300 giây aging timer). Hãy thử ping từ PC3 để Switch học MAC.',
    ],
    columnLegend: [
      { column: 'Vlan', meaning: 'VLAN mà địa chỉ MAC đang thuộc về (mặc định VLAN 1).' },
      { column: 'Mac Address', meaning: 'Địa chỉ vật lý 48-bit (12 ký tự Hex) của thiết bị nối vào cổng.' },
      { column: 'Type (DYNAMIC)', meaning: 'MAC do Switch tự học động từ Source MAC và có thời gian sống mặc định 300 giây.' },
      { column: 'Ports', meaning: 'Cổng Switch nơi khung tin mang Source MAC đó đi vào.' },
    ],
    relatedScenarioId: 's0-lan-basic',
  },
  'ts-0-4': {
    tier: 1,
    hints: [
      'Tầng 1: So sánh hai cột Status và Protocol của GigabitEthernet0/0 với GigabitEthernet0/1.',
      'Tầng 2: GigabitEthernet0/0 đã có IP 192.168.10.1 nhưng cột Status lại báo "administratively down" và Protocol báo "down".',
      'Tầng 3: Cổng Router Cisco mặc định bị tắt hành chính (`shutdown`). Vào `interface gigabitEthernet 0/0` và chạy `no shutdown` để đưa cổng lên `up/up`.',
    ],
    columnLegend: [
      { column: 'Interface', meaning: 'Tên cổng vật lý hoặc cổng ảo (SVI/Loopback) trên thiết bị Cisco.' },
      { column: 'IP-Address', meaning: 'Địa chỉ IPv4 đang gán cho cổng (`unassigned` nghĩa là chưa đặt IP).' },
      { column: 'OK? / Method', meaning: 'Xác nhận phần cứng hợp lệ (`YES`) và cách gán IP (`manual`, `DHCP`, `unset`).' },
      { column: 'Status (L1)', meaning: 'Trạng thái Layer 1: `administratively down` nghĩa là bị tắt bằng lệnh `shutdown`.' },
      { column: 'Protocol (L2)', meaning: 'Trạng thái Layer 2 (Line Protocol): chỉ lên `up` khi Layer 1 đã `up` và L2 khớp.' },
    ],
    relatedScenarioId: 's0-inter-network',
  },
  'ts-0-5': {
    tier: 1,
    hints: [
      'Tầng 1: Quan sát cột Status và đặc biệt là cột Type (loại module quang SFP) của cổng Gi0/1.',
      'Tầng 2: Cổng Gi0/1 báo `notconnect` trong khi đang cắm module `1000BaseSX SFP` cho khoảng cách 800 mét giữa hai tòa nhà.',
      'Tầng 3: 1000BASE-SX dùng cáp quang Multi-Mode (MMF) tối đa chỉ đạt ~550 m, không đủ cho 800 m. Phải thay cả hai đầu sang Single-Mode `1000BASE-LX` + dây quang SMF và kiểm tra chéo TX/RX.',
    ],
    columnLegend: [
      { column: 'Port / Name', meaning: 'Tên cổng Switch và chuỗi mô tả (`description`) gắn trên cổng đó.' },
      { column: 'Status', meaning: '`connected` = link hoạt động; `notconnect` = không phát hiện tín hiệu vật lý L1.' },
      { column: 'Duplex / Speed', meaning: 'Tiền tố `a-` (a-full, a-100) biểu thị thương lượng tự động thành công; `auto` khi chưa có link.' },
      { column: 'Type (1000BaseSX SFP)', meaning: 'Chuẩn thu phát vật lý — 1000BASE-SX là quang Multi-Mode 850 nm, tối đa 550 m.' },
    ],
    relatedScenarioId: 'd1-4-cables',
  },
  'ts-0-6': {
    tier: 1,
    hints: [
      'Tầng 1: Nhìn vào dấu nhắc lệnh (prompt) ngay trước câu lệnh `ip address` và vị trí dấu mũi tên `^`.',
      'Tầng 2: Dấu nhắc vẫn đang là `R1(config)#` (Global Configuration Mode) thay vì `R1(config-if)#` nên IOS báo lỗi ngay tại chữ `address`.',
      'Tầng 3: Phải đi vào cổng cụ thể bằng `interface gigabitEthernet 0/0` trước rồi mới gõ `ip address 10.0.0.1 255.255.255.0` và `no shutdown`.',
    ],
    columnLegend: [
      { column: 'R1#', meaning: 'Privileged EXEC Mode — chạy lệnh `show`, `ping`, `copy`, `configure terminal`.' },
      { column: 'R1(config)#', meaning: 'Global Configuration Mode — cấu hình áp dụng toàn thiết bị, không gán IP cổng trực tiếp tại đây.' },
      { column: 'Dấu mũ ^', meaning: 'Chỉ chính xác ký tự đầu tiên nơi trình phân tích cú pháp IOS không hiểu lệnh.' },
      { column: '% Invalid input detected', meaning: 'Thông báo lỗi sai chính tả lệnh hoặc gõ lệnh ở sai cấp Mode.' },
    ],
    relatedScenarioId: 's0-inter-network',
  },

  /* ===================== DOMAIN 1 (8 cases) ===================== */
  'ts-1-1': {
    tier: 1,
    hints: [
      'Tầng 1: Xem dòng trạng thái Duplex/Speed ở giữa output và hai dòng bộ đếm lỗi ở cuối cùng.',
      'Tầng 2: Cổng đang chạy `Half-duplex, 100Mb/s` với tới 5.920 `collisions`, 4.195 `late collision` và 289 `CRC` lỗi dù link vẫn `up/up`.',
      'Tầng 3: Triệu chứng kinh điển của Duplex Mismatch (đầu kia đặt cứng 100/Full khiến SW3 để auto rơi về Half-Duplex). Đặt đồng bộ `speed auto` + `duplex auto` trên CẢ HAI đầu rồi `clear counters`.',
    ],
    columnLegend: [
      { column: 'up, line protocol is up', meaning: 'Cả Layer 1 và Layer 2 đều thông mạch — chứng tỏ cáp không đứt hẳn và không bị Speed Mismatch.' },
      { column: 'Half-duplex, 100Mb/s', meaning: 'Chế độ song công hiện tại; trên link Switch-to-Switch chạy Half-Duplex là dấu hiệu bất thường.' },
      { column: 'input errors / CRC', meaning: 'Tổng khung nhận hỏng; CRC tăng mạnh thường gặp ở đầu Full-Duplex hoặc nhiễu cáp.' },
      { column: 'collisions / late collision', meaning: 'Va chạm xảy ra sau 64 byte đầu khung tin — dấu hiệu đặc trưng nhất của Duplex Mismatch hoặc cáp quá 100 m.' },
      { column: 'deferred', meaning: 'Số khung phải trì hoãn phát do đường truyền đang bận trên chế độ Half-Duplex (CSMA/CD).' },
    ],
    relatedScenarioId: 'd1-duplex-mismatch',
  },
  'ts-1-3': {
    tier: 2,
    hints: [
      'Tầng 1: Đối chiếu Subnet Mask hiển thị trên PC với thiết kế mạng `/26` trong kịch bản.',
      'Tầng 2: PC đặt `Subnet Mask: 255.255.255.0` (/24) thay vì `255.255.255.192` (/26).',
      'Tầng 3: Mask /24 làm PC tưởng `192.168.40.20` nằm cùng mạng LAN nên gửi ARP trực tiếp thay vì đẩy qua Gateway `.129`. Sửa Subnet Mask về `255.255.255.192`.',
    ],
    columnLegend: [
      { column: 'IPv4 Address', meaning: 'Địa chỉ IPv4 gán cho card mạng (192.168.40.145 thuộc khối 192.168.40.128/26).' },
      { column: 'Subnet Mask', meaning: 'Mặt nạ xác định phạm vi cùng mạng (local) hay khác mạng (phải gửi qua Default Gateway).' },
      { column: 'Default Gateway', meaning: 'IP cổng Router cùng subnet (.129) mà PC gửi gói tin tới khi IP đích nằm ngoài subnet.' },
    ],
    relatedScenarioId: 'd1-vlsm-fix',
  },
  'ts-1-4': {
    tier: 2,
    hints: [
      'Tầng 1: Kiểm tra mục `Joined group address(es)` trong kết quả `show ipv6 interface g0/0`.',
      'Tầng 2: Cổng chỉ tham gia `FF02::1` (All-Nodes) và Solicited-Node `FF02::1:FF00:1`, nhưng HOÀN TOÀN THIẾU `FF02::2` (All-Routers).',
      'Tầng 3: Thiếu `FF02::2` chứng tỏ Router chưa bật định tuyến IPv6 (vẫn chỉ là host IPv6 và không gửi Router Advertisement). Chạy `ipv6 unicast-routing` ở Global Config Mode.',
    ],
    columnLegend: [
      { column: 'link-local address (FE80::1)', meaning: 'Địa chỉ phạm vi nội bộ link dùng cho NDP, RA và Next-Hop định tuyến.' },
      { column: 'Global unicast address', meaning: 'Địa chỉ IPv6 định tuyến được (GUA 2000::/3) kèm chiều dài prefix `/64`.' },
      { column: 'FF02::1', meaning: 'Nhóm Multicast All-Nodes — mọi thiết bị bật IPv6 đều tự động tham gia.' },
      { column: 'FF02::1:FF00:1', meaning: 'Địa chỉ Solicited-Node Multicast sinh từ 24 bit cuối IPv6, dùng cho NDP & DAD.' },
      { column: 'ND DAD', meaning: 'Duplicate Address Detection — kiểm tra trùng địa chỉ IPv6 trước khi dùng.' },
    ],
  },
  'ts-1-5': {
    tier: 1,
    hints: [
      'Tầng 1: So sánh số `Channel` của AP khu B với AP khu A (Channel 1) và kiểm tra thêm dòng `Cipher` + `Transmit/Receive rate`.',
      'Tầng 2: AP khu B chạy `Channel 3` trên băng tần 2.4 GHz (chồng lấn sát Channel 1) và dùng `Cipher: TKIP` khiến tốc độ 802.11n bị ghìm xuống 54 Mbps.',
      'Tầng 3: Đổi AP khu B sang kênh không chồng lấn `Channel 6` hoặc `11` (hết nhiễu ACI) và nâng cấp mã hóa từ TKIP sang `AES-CCMP` (WPA2/WPA3).',
    ],
    columnLegend: [
      { column: 'SSID / BSSID', meaning: 'Tên mạng Wi-Fi (SSID) và địa chỉ MAC radio của Access Point đang kết nối (BSSID).' },
      { column: 'Radio type', meaning: 'Chuẩn sóng 802.11 đang sử dụng (802.11n/ac/ax).' },
      { column: 'Cipher (TKIP)', meaning: 'Thuật toán mã hóa — TKIP lỗi thời, không an toàn và ép 802.11n tụt xuống tốc độ legacy 54 Mbps.' },
      { column: 'Band / Channel', meaning: 'Băng tần hoạt động (2.4 GHz) và kênh số 3 — vi phạm quy hoạch bộ 3 kênh không chồng lấn 1-6-11.' },
      { column: 'Signal (78%)', meaning: 'Mức cường độ sóng tốt — loại trừ nguyên nhân do ngồi quá xa AP.' },
    ],
    relatedScenarioId: 'd1-wifi-ap',
  },
  'ts-1-6': {
    tier: 2,
    hints: [
      'Tầng 1: Đọc toàn bộ các dòng xuất ra của lệnh `ip route` trên máy Linux.',
      'Tầng 2: Card `ens33` đã UP và có IP `192.168.10.50/24`, nhưng bảng `ip route` chỉ có đúng 1 tuyến nội bộ `192.168.10.0/24` — hoàn toàn không có dòng `default via ...`.',
      'Tầng 3: Thiếu Default Gateway nên nhân Linux từ chối gửi gói ra ngoài subnet và báo ngay `Network is unreachable`. Thêm `sudo ip route add default via 192.168.10.1 dev ens33`.',
    ],
    columnLegend: [
      { column: 'ens33 / UP', meaning: 'Tên giao diện mạng Ethernet trên Linux và trạng thái kết nối đang hoạt động.' },
      { column: '192.168.10.50/24', meaning: 'Địa chỉ IPv4 và prefix length đang gắn trên giao diện.' },
      { column: 'proto kernel scope link', meaning: 'Tuyến kết nối trực tiếp (directly connected) do nhân Linux tự tạo khi gán IP.' },
      { column: 'default via (bị thiếu)', meaning: 'Tuyến mặc định (0.0.0.0/0) trỏ tới Default Gateway — thiếu dòng này sẽ không đi ra Internet được.' },
    ],
    relatedScenarioId: 's0-inter-network',
  },
  'ts-1-6-win': {
    tier: 2,
    hints: [
      'Tầng 1: Chú ý PC vẫn ping được `8.8.8.8` (L1–L3 thông ra tận Internet), vậy hãy kiểm tra dòng `DNS Servers` và kết quả `nslookup`.',
      'Tầng 2: Máy đang đặt IP tĩnh với `DNS Servers: 192.168.99.53` và mọi truy vấn `nslookup` tới máy chủ này đều `DNS request timed out`.',
      'Tầng 3: Lỗi nằm ở khâu phân giải DNS (trỏ sai IP máy chủ DNS hoặc tường lửa chặn UDP 53 tới `.99.53`). Kiểm chứng nhanh bằng `nslookup cisco.com 8.8.8.8` rồi sửa lại cấu hình DNS.',
    ],
    columnLegend: [
      { column: 'DHCP Enabled: No', meaning: 'Card mạng đang cấu hình IP/DNS thủ công (tĩnh), dễ nhập nhầm địa chỉ DNS Server.' },
      { column: 'Default Gateway', meaning: 'Gateway 192.168.10.1 hoạt động tốt vì đã ping thông 8.8.8.8.' },
      { column: 'DNS Servers', meaning: 'Địa chỉ máy chủ phân giải tên miền đang trỏ về 192.168.99.53.' },
      { column: 'DNS request timed out', meaning: 'Không nhận được gói DNS Response từ máy chủ 192.168.99.53 sau 2 giây chờ.' },
    ],
    relatedScenarioId: 'd4-nat-pat',
  },
  'ts-1-7': {
    tier: 2,
    hints: [
      'Tầng 1: Xác định cổng nào của R1 nối về phía PC (LAN 30) và cổng nào nối về phía DHCP Server (10.10.50.10).',
      'Tầng 2: Lệnh `ip helper-address 10.10.50.10` hiện đang nằm trên `GigabitEthernet0/1` (cổng hướng về DHCP Server) thay vì `GigabitEthernet0/0`.',
      'Tầng 3: Gói DHCP Discover broadcast từ PC đi vào G0/0 và bị Router hủy ngay tại G0/0 trước khi sang được G0/1. Xóa helper trên G0/1 và cấu hình `ip helper-address 10.10.50.10` trên G0/0.',
    ],
    columnLegend: [
      { column: 'GigabitEthernet0/0', meaning: 'Cổng LAN 192.168.30.1/24 — nơi đón gói Broadcast DHCP Discover từ các PC.' },
      { column: 'GigabitEthernet0/1', meaning: 'Cổng Core 10.10.50.1/24 — nơi nối sang máy chủ DHCP Server 10.10.50.10.' },
      { column: 'ip helper-address', meaning: 'Lệnh biến gói DHCP Broadcast đi vào cổng thành Unicast gửi tới Server và điền IP cổng vào `giaddr`.' },
    ],
    relatedScenarioId: 'd1-dhcp-relay',
  },
  'ts-1-7-pool': {
    tier: 2,
    hints: [
      'Tầng 1: Cộng ba con số: `Leased addresses`, `Excluded addresses` và số dòng trong `show ip dhcp conflict`.',
      'Tầng 2: 40 (Leased) + 20 (Excluded) + 2 (Conflict ở `.25` và `.26`) = đúng 62/62 Total addresses của subnet `/26`!',
      'Tầng 3: Pool LAN-20 đã cạn sạch 100% địa chỉ khả dụng nên máy mới rớt về APIPA `169.254.x.x`. Cần thu gọn dải excluded hoặc mở rộng subnet, giảm thời gian lease, xử lý 2 máy IP tĩnh trùng và chạy `clear ip dhcp conflict *`.',
    ],
    columnLegend: [
      { column: 'Total addresses', meaning: 'Tổng số địa chỉ host khả dụng trong dải mạng của DHCP Pool (subnet /26 = 62).' },
      { column: 'Leased addresses', meaning: 'Số địa chỉ IP hiện đang được cấp phát cho các Client.' },
      { column: 'Excluded addresses', meaning: 'Số địa chỉ bị loại trừ bằng lệnh `ip dhcp excluded-address` (dành cho IP tĩnh).' },
      { column: 'Detection method (Ping)', meaning: 'IOS phát hiện IP đã có thiết bị dùng (qua Ping trước khi cấp) nên khóa IP đó lại không cấp nữa.' },
    ],
    relatedScenarioId: 'd1-dhcp-relay',
  },

  /* ===================== DOMAIN 2 (5 cases) ===================== */
  'ts-2-1': {
    tier: 3,
    hints: [
      'Tầng 1: Tra cứu bảng chú thích `Flags` ở đầu output để đọc ý nghĩa cặp ký tự `(SD)` trên `Po1` và `(I)` trên `Gi0/1`, `Gi0/2`.',
      'Tầng 2: `Po1(SD)` nghĩa là Layer 2 Down, còn `Gi0/1(I)` và `Gi0/2(I)` đang ở trạng thái `stand-alone` (chưa gộp được vào bó EtherChannel).',
      'Tầng 3: Cổng LACP rơi vào `(I)` khi không nhận được LACPDU hợp lệ từ SW2 — phổ biến nhất là hai đầu cùng để `passive–passive` hoặc đầu kia đặt `on`. Đổi ít nhất một đầu sang `channel-group 1 mode active`.',
    ],
    columnLegend: [
      { column: 'Group / Port-channel', meaning: 'Số hiệu nhóm EtherChannel (1) và giao diện logic gộp (`Po1`).' },
      { column: 'Cờ (SD) vs (SU)', meaning: '`S` = Layer 2, `D` = Down, `U` = In use — trạng thái khỏe mạnh phải là `(SU)`.' },
      { column: 'Protocol (LACP)', meaning: 'Giao thức thương lượng chuẩn mở IEEE 802.3ad / 802.1AX.' },
      { column: 'Cờ (I) stand-alone', meaning: 'Cổng vật lý không đàm phán được LACP nên hoạt động rời rạc thay vì `(P)` (bundled).' },
    ],
    relatedScenarioId: 'd2-etherchannel',
  },
  'ts-2-2': {
    tier: 3,
    hints: [
      'Tầng 1: Xem dòng tổng ngân sách nguồn ở ngay đầu output (`Available / Used / Remaining`) và cột `Oper` của `Gi1/0/12`.',
      'Tầng 2: Tổng nguồn còn dư `Remaining: 14.4(w)`, trong khi AP Class 4 (802.3at PoE+) cần tối đa `30.0 W` → cổng báo `power-deny`.',
      'Tầng 3: Switch đã cạn ngân sách nguồn PoE, không đủ cấp cho AP Class 4. Chuyển AP sang Switch còn dư nguồn, lắp PoE+ Injector rời, hoặc rà soát gỡ bỏ các cổng đặt `power inline static` dư thừa.',
    ],
    columnLegend: [
      { column: 'Available / Used / Remaining', meaning: 'Tổng công suất nguồn PoE của Switch (370 W), đã cấp (355.6 W) và còn lại (14.4 W).' },
      { column: 'Admin (auto)', meaning: 'Cổng đang bật cấp nguồn PoE tự động khi phát hiện thiết bị PD.' },
      { column: 'Oper (power-deny)', meaning: 'Switch từ chối cấp điện vì công suất yêu cầu vượt quá ngân sách Remaining.' },
      { column: 'Class / Max', meaning: 'Class 4 tương ứng chuẩn 802.3at (PoE+) yêu cầu ngân sách tối đa 30.0 W tại cổng PSE.' },
    ],
    relatedScenarioId: 'd1-wifi-ap',
  },
  'ts-2-3': {
    tier: 3,
    hints: [
      'Tầng 1: Đối chiếu từng dòng trong `show cdp neighbors detail` với mô tả cũ ("R1 Gi0/0, IP 10.1.1.1, Native VLAN 1").',
      'Tầng 2: Bốn giá trị khác hoàn toàn: `Device ID: CORE-SW2`, `IP address: 10.1.99.2`, `Port ID: GigabitEthernet1/0/24` và `Native VLAN: 99`.',
      'Tầng 3: Tài liệu sơ đồ mạng đã lỗi thời. Cập nhật lại tài liệu hạ tầng khớp thực tế và thêm `description` chuẩn xác trên cổng `SW1 Gi0/1`.',
    ],
    columnLegend: [
      { column: 'Device ID', meaning: 'Hostname (hoặc FQDN) thực tế của thiết bị Cisco nối trực tiếp đầu bên kia.' },
      { column: 'Entry address(es)', meaning: 'Địa chỉ IP quản trị (Layer 3) mà thiết bị hàng xóm quảng bá qua CDP.' },
      { column: 'Platform / Capabilities', meaning: 'Dòng phần cứng (WS-C3650-24PS) và vai trò thiết bị (`Router Switch` = Multilayer Switch).' },
      { column: 'Interface / Port ID', meaning: 'Cổng cục bộ trên SW1 (`Gi0/1`) và cổng đầu xa trên hàng xóm (`Gi1/0/24`).' },
      { column: 'Native VLAN / Duplex', meaning: 'Native VLAN (99) và chế độ Duplex phía hàng xóm — rất hữu ích để phát hiện mismatch.' },
    ],
    relatedScenarioId: 'd2-vlan-trunk',
  },
  'ts-2-4': {
    tier: 3,
    hints: [
      'Tầng 1: Đọc mã sự kiện Syslog ngay sau dấu thời gian trên dòng log đầu tiên của cổng Fa0/8.',
      'Tầng 2: Thông điệp `%PM-4-ERR_DISABLE: bpduguard error detected on Fa0/8` chỉ rõ lý do cổng chuyển sang `err-disable`.',
      'Tầng 3: Cắm Switch mini vào cổng Access bật BPDU Guard khiến cổng tự khóa. Quy trình 2 bước: (1) rút Switch mini trái phép, (2) vào `Fa0/8` chạy `shutdown` rồi `no shutdown`.',
    ],
    columnLegend: [
      { column: '*Dec 17 10:05:11.204', meaning: 'Dấu thời gian xảy ra sự kiện (dấu `*` báo đồng hồ chưa đồng bộ NTP).' },
      { column: '%PM-4-ERR_DISABLE', meaning: 'Port Manager (Facility PM) báo mức Warnings (4) khóa cổng do vi phạm bảo vệ.' },
      { column: 'bpduguard', meaning: 'Cơ chế kích hoạt khóa cổng: nhận được khung BPDU trên cổng Access bật PortFast + BPDU Guard.' },
      { column: '%LINEPROTO-5-UPDOWN', meaning: 'Line Protocol trên FastEthernet0/8 chuyển xuống `down` ngay sau khi bị đưa vào `err-disable`.' },
    ],
    relatedScenarioId: 'd2-stp-ring',
  },
  'ts-2-5': {
    tier: 3,
    hints: [
      'Tầng 1: So sánh hai khối `Root ID` và `Bridge ID` trong output `show spanning-tree vlan 10` của CORE-SW.',
      'Tầng 2: Cả hai đều có Priority `32778` (32768 + VLAN 10), nhưng MAC ở Root ID là `0004.9a12.0005` nhỏ hơn MAC của CORE-SW (`a0b0.cccc.0001`).',
      'Tầng 3: Để Priority mặc định khiến Switch đời cũ có MAC thấp nhất thắng cử Root Bridge. Cấu hình `spanning-tree vlan 10 root primary` trên CORE-SW và bật thêm `spanning-tree guard root` ở cổng hướng xuống Access.',
    ],
    columnLegend: [
      { column: 'protocol rstp', meaning: 'Switch đang chạy chuẩn Rapid PVST+ (IEEE 802.1w) cho VLAN 10.' },
      { column: 'Root ID', meaning: 'Bridge ID (Priority + MAC) của Switch hiện đang làm Root Bridge trong mạng.' },
      { column: 'Cost / Port', meaning: 'Tổng chi phí STP (4 = link 1 Gbps) và Root Port (`Gi1/0/1`) đi về Root Bridge.' },
      { column: 'Bridge ID (sys-id-ext 10)', meaning: 'Bridge ID của chính CORE-SW; Priority thực tế = 32768 + VLAN ID (10) = 32778.' },
    ],
    relatedScenarioId: 'd2-stp-ring',
  },

  /* ===================== DOMAIN 3 (3 cases) ===================== */
  'ts-3-2': {
    tier: 4,
    hints: [
      'Tầng 1: Xem nguồn học tuyến (`Known via`) và giá trị `distance` trong output `show ip route 10.50.0.0`.',
      'Tầng 2: Tuyến đi qua 4G (`10.0.13.2`) là `static` có `distance 1` — nhỏ hơn rất nhiều so với Administrative Distance của OSPF (110).',
      'Tầng 3: Kỹ sư quên đặt AD > 110 ở cuối lệnh `ip route`. Xóa tuyến cũ và cấu hình lại `ip route 10.50.0.0 255.255.255.0 10.0.13.2 120` để biến thành Floating Static Route.',
    ],
    columnLegend: [
      { column: 'Routing entry for 10.50.0.0/24', meaning: 'Mạng đích đang được tra cứu chi tiết trong bảng định tuyến (RIB).' },
      { column: 'Known via "static"', meaning: 'Tuyến đang thắng cử trong RIB là tuyến tĩnh, không phải tuyến học từ OSPF.' },
      { column: 'distance 1', meaning: 'Administrative Distance mặc định của Static Route là 1 (độ tin cậy cao hơn OSPF = 110).' },
      { column: 'Routing Descriptor Blocks', meaning: 'Địa chỉ Next-Hop (`10.0.13.2` — đường 4G dự phòng) đang gánh lưu lượng.' },
    ],
    relatedScenarioId: 'd3-multi-router',
  },
  'ts-3-3': {
    tier: 4,
    hints: [
      'Tầng 1: So sánh toàn bộ các thông số trên cổng G0/1 giữa R1 và R2, chú ý giá trị `Network Type`.',
      'Tầng 2: Hai bên khớp Hello/Dead (10/40s) nên vẫn lên neighbor `FULL`, nhưng R1 cấu hình `POINT_TO_POINT` còn R2 chạy mặc định `BROADCAST`.',
      'Tầng 3: Lệch OSPF Network Type làm cấu trúc LSA Type 1/2 không đồng nhất nên thuật toán SPF không cài được route vào bảng định tuyến. Đồng bộ `ip ospf network point-to-point` trên R2 G0/1.',
    ],
    columnLegend: [
      { column: 'Process ID / Router ID', meaning: 'Process ID cục bộ (1) và Router ID 32-bit định danh Router trong LSDB.' },
      { column: 'Network Type', meaning: 'Kiểu mạng OSPF (`POINT_TO_POINT` không bầu DR/BDR; `BROADCAST` có bầu DR/BDR) — phải khớp hai đầu.' },
      { column: 'Cost', meaning: 'Trọng số OSPF của cổng (100 Mbps / 1 Gbps làm tròn tối thiểu = 1 với Reference BW mặc định).' },
      { column: 'Hello 10, Dead 40', meaning: 'Chu kỳ gửi Hello (10s) và thời gian coi láng giềng chết (40s) — giống nhau giữa P2P và Broadcast.' },
    ],
    relatedScenarioId: 'd3-ospf-triangle',
  },
  'ts-3-4': {
    tier: 4,
    hints: [
      'Tầng 1: Đọc dòng ghi chú giải thích cột `P` ngay phía trên bảng `show standby brief`.',
      'Tầng 2: R1 có `Pri = 110` (cao hơn R2) nhưng `State` vẫn là `Standby` và cột `P` (preempt) đang để trống hoàn toàn!',
      'Tầng 3: HSRP mặc định TẮT Preemption. Vào `interface gigabitEthernet 0/0` trên R1 và gõ `standby 10 preempt` để R1 chủ động lấy lại vai trò Active.',
    ],
    columnLegend: [
      { column: 'Grp', meaning: 'Số nhóm HSRP (Group 10) phải khớp nhau trên các Router dự phòng cùng subnet.' },
      { column: 'Pri', meaning: 'Độ ưu tiên bầu Active (mặc định 100, cao hơn thắng — R1 là 110).' },
      { column: 'Cột P', meaning: 'Hiển thị chữ `P` nếu đã bật `preempt`; bỏ trống nghĩa là không tự chiếm lại vai trò Active.' },
      { column: 'State / Active / Standby', meaning: 'Trạng thái hiện tại của R1 (`Standby`), IP Router đang làm Active (`192.168.10.3`) và VIP (`192.168.10.1`).' },
    ],
    relatedScenarioId: 'd3-hsrp-failover',
  },

  /* ===================== DOMAIN 4 (5 cases) ===================== */
  'ts-4-1': {
    tier: 5,
    hints: [
      'Tầng 1: Đọc kỹ dòng cấu hình `aaa authentication login default ...` để xem Router thử các phương thức xác thực theo thứ tự nào.',
      'Tầng 2: Dòng lệnh chỉ ghi `group TACACS_GRP` và THIẾU phương thức dự phòng `local` ở cuối danh sách.',
      'Tầng 3: Khi máy chủ TACACS+ tắt nguồn (timeout), Router không có phương án dự phòng nên khóa luôn cả tài khoản `admin` cục bộ. Sửa thành `aaa authentication login default group TACACS_GRP local`.',
    ],
    columnLegend: [
      { column: 'aaa new-model', meaning: 'Lệnh toàn cục kích hoạt khung xác thực/phân quyền/giám sát AAA trên IOS XE.' },
      { column: 'aaa group server tacacs+', meaning: 'Nhóm máy chủ TACACS+ được gom tên thành `TACACS_GRP`.' },
      { column: 'aaa authentication login default', meaning: 'Danh sách phương thức đăng nhập mặc định — phải thêm `local` cuối dòng để dự phòng khi AAA server sập.' },
      { column: 'privilege 15 secret 5', meaning: 'Tài khoản cục bộ quyền cao nhất (15) với mật khẩu băm sẵn sàng làm dự phòng.' },
    ],
    relatedScenarioId: 'd5-netops-mgmt',
  },
  'ts-4-3': {
    tier: 5,
    hints: [
      'Tầng 1: Đọc mục `Outside interfaces` và `Inside interfaces` trong output `show ip nat statistics` rồi đối chiếu sơ đồ vật lý.',
      'Tầng 2: `GigabitEthernet0/0/0` (phía LAN) lại bị gắn `Outside`, còn `GigabitEthernet0/0/1` (phía ISP) bị gắn `Inside` — kết quả `Hits: 0, Total active translations: 0`.',
      'Tầng 3: Vai trò NAT trên hai cổng bị đảo ngược nên gói tin đi từ LAN ra Internet không bao giờ khớp quy tắc `ip nat inside source`. Đổi G0/0/0 sang `ip nat inside` và G0/0/1 sang `ip nat outside`.',
    ],
    columnLegend: [
      { column: 'Total active translations', meaning: 'Tổng số phiên dịch NAT đang tồn tại trong bảng dịch (0 = chưa có phiên nào được NAT).' },
      { column: 'Outside interfaces', meaning: 'Danh sách cổng đánh dấu `ip nat outside` (phải là cổng hướng ra ISP/Public).' },
      { column: 'Inside interfaces', meaning: 'Danh sách cổng đánh dấu `ip nat inside` (phải là cổng hướng về mạng LAN nội bộ).' },
      { column: 'Hits / Misses', meaning: 'Số gói khớp hoặc không khớp bảng dịch NAT hiện hữu (cả hai đều 0 chứng tỏ lưu lượng không đi từ Inside sang Outside).' },
    ],
    relatedScenarioId: 'd4-nat-pat',
  },
  'ts-4-4': {
    tier: 5,
    hints: [
      'Tầng 1: Kiểm tra tuần tự cả hai bước phân giải gửi email: (1) tìm tên Mail Server qua bản ghi `MX`, (2) tìm IPv4 của Mail Server đó qua bản ghi `A`.',
      'Tầng 2: Truy vấn `MX` trả về hợp lệ `10 mail1.corp-demo.vn.`, nhưng truy vấn bản ghi `A` của `mail1.corp-demo.vn` trả về `status: NXDOMAIN` và `ANSWER SECTION` trống!',
      'Tầng 3: Thiếu bản ghi `A` cho `mail1.corp-demo.vn` trên máy chủ DNS Authoritative khiến Mail Server bên ngoài không tìm được IP đích để mở phiên SMTP. Tạo bản ghi `A` (và `PTR` tương ứng).',
    ],
    columnLegend: [
      { column: '10 mail1.corp-demo.vn.', meaning: 'Bản ghi MX với độ ưu tiên Preference = 10 trỏ tới hostname của máy chủ nhận thư.' },
      { column: 'opcode: QUERY', meaning: 'Gói truy vấn DNS tiêu chuẩn gửi tới DNS Server.' },
      { column: 'status: NXDOMAIN', meaning: 'Non-Existent Domain — tên miền/host `mail1.corp-demo.vn` không tồn tại bản ghi A trên máy chủ DNS.' },
      { column: 'ANSWER SECTION', meaning: 'Vùng chứa kết quả IP trả về; trống hoàn toàn xác nhận phân giải thất bại.' },
    ],
    relatedScenarioId: 'd4-nat-pat',
  },
  'ts-4-6': {
    tier: 5,
    hints: [
      'Tầng 1: So sánh thứ tự từ trên xuống (Sequence Number 10 và 20) và nhìn số lượng `(matches)` ở cuối mỗi dòng.',
      'Tầng 2: Dòng 10 (`permit ... 192.168.30.0 0.0.0.255`) đứng TRÊN dòng 20 (`deny ... host 192.168.30.99`) nên dòng 10 có 84 matches còn dòng 20 luôn bằng 0.',
      'Tầng 3: Lỗi Rule Shadowing (First Match Wins): `.30.99` nằm trong `/24` ở dòng 10 nên được cho qua trước khi tới dòng 20. Xóa dòng 20 và chèn lại ở số thứ tự nhỏ hơn 10 (ví dụ `5 deny tcp host 192.168.30.99 ...`).',
    ],
    columnLegend: [
      { column: 'Extended IP access list', meaning: 'ACL mở rộng lọc theo giao thức (TCP), IP nguồn, IP đích và số cổng đích (`eq www` = TCP 80).' },
      { column: 'Sequence Number (10/20/30)', meaning: 'Thứ tự đánh giá từ nhỏ đến lớn; cho phép chèn luật mới (vd số `5`) mà không cần xóa cả ACL.' },
      { column: '0.0.0.255 vs host', meaning: 'Wildcard `0.0.0.255` khớp toàn bộ 256 IP của `/24`, còn `host` tương đương `0.0.0.0` (đúng 1 IP).' },
      { column: '(84 matches)', meaning: 'Bộ đếm số gói tin đã khớp dòng lệnh này — dòng 20 không có bộ đếm chứng tỏ bị che khuất hoàn toàn.' },
    ],
    relatedScenarioId: 'd4-acl-filter',
  },
  'ts-4-7': {
    tier: 5,
    hints: [
      'Tầng 1: Đọc cột `Reason` ở lệnh đầu và hai dòng `Port Status` + `Violation Mode` ở lệnh thứ hai.',
      'Tầng 2: Cổng `Fa0/8` ở trạng thái `err-disabled` (`Secure-shutdown`) vì `psecure-violation`: đã đạt `Maximum: 1` (1 Sticky MAC của PC cũ) nên MAC lạ `aaaa.bbbb.cccc` kích hoạt `Violation Mode: Shutdown`.',
      'Tầng 3: Cắm lại PC cũ không tự mở khóa `err-disabled`. Cần vào `Fa0/8` chạy `shutdown` rồi `no shutdown` (và nếu cấp cho laptop mới thì phải chạy thêm `clear port-security sticky interface fa0/8` trước).',
    ],
    columnLegend: [
      { column: 'err-disabled / psecure-violation', meaning: 'Cổng bị tắt tự động do vi phạm quy tắc bảo mật địa chỉ MAC (Port Security).' },
      { column: 'Port Status: Secure-shutdown', meaning: 'Trạng thái khóa của Port Security (trạng thái bình thường là `Secure-up`).' },
      { column: 'Maximum / Sticky MAC', meaning: 'Giới hạn chỉ cho phép 1 MAC và đã ghim 1 MAC cũ bằng tính năng `sticky`.' },
      { column: 'Last Source Address:Vlan', meaning: 'Địa chỉ MAC (`aaaa.bbbb.cccc`) và VLAN (10) của thiết bị lạ gây ra lần vi phạm gần nhất.' },
    ],
    relatedScenarioId: 'd4-l2-portsec',
  },

  /* ===================== DOMAIN 5 (4 cases) ===================== */
  'ts-5-1': {
    tier: 6,
    hints: [
      'Tầng 1: Đối chiếu 4 gạch đầu dòng của bản đề xuất với nguyên tắc bảo mật vận hành doanh nghiệp (RBAC, HITL, Testing, Audit).',
      'Tầng 2: Bản đề xuất cấp quyền `privilege 15` chạy `Fully Autonomous` trực tiếp lên Core Router, bỏ qua staging/dry-run và không có Audit Log hay Rollback.',
      'Tầng 3: Phải giới hạn AI ở quyền Read-Only cho giai đoạn điều tra (Observe/Reason), bắt buộc kiểm thử trước (lab/check mode), đặt cổng duyệt Human-in-the-Loop (HITL) trước khi ghi lên production và lưu Audit Trail kèm kế hoạch Rollback.',
    ],
    columnLegend: [
      { column: 'privilege 15', meaning: 'Mức quyền cao nhất trên IOS XE — vi phạm nguyên tắc quyền tối thiểu (Least Privilege) khi chỉ cần điều tra sự cố.' },
      { column: 'Fully Autonomous', meaning: 'Tự động thực thi thay đổi không qua con người — cực kỳ rủi ro với Core Router khi AI có thể hallucination.' },
      { column: 'Staging / lab dry-run', meaning: 'Bước kiểm chứng bản vá trên môi trường thử nghiệm hoặc `--check` trước khi áp lên mạng sản xuất.' },
      { column: 'Audit log & Rollback', meaning: 'Nhật ký truy vết không thể sửa đổi và quy trình quay lui cấu hình khi thay đổi gây sự cố.' },
    ],
    relatedScenarioId: 'd5-netops-mgmt',
  },
  'ts-5-2': {
    tier: 6,
    hints: [
      'Tầng 1: Quét toàn bộ đoạn prompt dự kiến gửi để tìm mọi bí mật, mật khẩu, IP thật và tên tổ chức.',
      'Tầng 2: Prompt chứa 5 dữ liệu Restricted/Confidential: tên `ABCBank`, IP Public thật `203.113.152.9`, băm mật khẩu `secret 9`, khóa `TACACS+ BankSecret#99`, và chuỗi `SNMP RW BankRW_2026` — lại thiếu Persona, OS version và Output Format.',
      'Tầng 3: Xóa sạch mọi thông tin nhạy cảm, thay IP thật bằng dải tài liệu RFC 5737 (`192.0.2.0/24`, `203.0.113.0/24`), bổ sung đủ 4 thành phần: Data Classification, Persona (IOS XE), Instructions cụ thể và Output Format.',
    ],
    columnLegend: [
      { column: 'Tên tổ chức / IP Public thật', meaning: 'Dữ liệu định danh hạ tầng sản xuất — bắt buộc ẩn danh bằng dải IP tài liệu RFC 5737.' },
      { column: 'secret 9 $9$...', meaning: 'Chuỗi băm mật khẩu scrypt của tài khoản quản trị — tuyệt đối không đưa lên AI công cộng.' },
      { column: 'tacacs server ... key', meaning: 'Khóa chia sẻ trước (Pre-Shared Key) giao tiếp với máy chủ AAA ISE — dữ liệu mật cấp cao.' },
      { column: 'snmp-server community ... RW', meaning: 'Chuỗi SNMP Read-Write cho phép ghi đè cấu hình thiết bị từ xa — lộ chuỗi này cực kỳ nguy hiểm.' },
    ],
    relatedScenarioId: 'd5-netops-mgmt',
  },
  'ts-5-4': {
    tier: 6,
    hints: [
      'Tầng 1: Kiểm tra đồng thời cả 3 yếu tố: lệnh kích hoạt gửi Trap trên R1, luật cổng UDP trên Firewall, và phiên bản SNMP đang sử dụng.',
      'Tầng 2: (1) R1 thiếu lệnh `snmp-server enable traps`; (2) Firewall chỉ mở UDP 161 mà chặn UDP 162; (3) Đang dùng SNMPv2c `public` truyền chữ rõ.',
      'Tầng 3: Nâng cấp lên SNMPv3 cấp độ `authPriv` (SHA + AES), bật `snmp-server enable traps snmp linkdown linkup` (dùng `informs version 3 priv`), và mở cổng UDP 162 chiều R1 → NMS trên Firewall.',
    ],
    columnLegend: [
      { column: 'snmp-server community public RO', meaning: 'Cấu hình SNMPv2c truyền chuỗi mật khẩu dạng chữ rõ (plaintext) rất dễ bị nghe lén.' },
      { column: 'snmp-server host ... version 2c', meaning: 'Khai báo đích NMS nhận Trap nhưng vẫn chưa tự phát sự kiện nếu thiếu `snmp-server enable traps`.' },
      { column: 'Permit UDP 161', meaning: 'Cổng cho chiều Polling (NMS hỏi Agent) nên Zabbix vẫn vẽ được đồ thị CPU/băng thông.' },
      { column: 'Deny IP any any (chặn UDP 162)', meaning: 'Tường lửa chặn cổng đích UDP 162 khiến mọi gói SNMP Trap/Inform từ R1 gửi lên NMS bị hủy.' },
    ],
    relatedScenarioId: 'd5-netops-mgmt',
  },
  'ts-5-6': {
    tier: 6,
    hints: [
      'Tầng 1: So sánh con số Severity của thông điệp `%SYS-5-CONFIG_I` (số 5) với mức ngưỡng tại dòng `Trap logging` trong `show logging`.',
      'Tầng 2: `Trap logging` đang đặt ở `level warnings` (mức 4), nghĩa là Router chỉ gửi mức 0, 1, 2, 3, 4 sang máy chủ `192.168.100.50` — bỏ qua mức 5!',
      'Tầng 3: Hạ ngưỡng lọc xuống mức 5 bằng lệnh `logging trap notifications` (hoặc `informational` mức 6) để Router đẩy cả `%SYS-5-CONFIG_I` về Syslog Server.',
    ],
    columnLegend: [
      { column: 'Syslog logging: enabled', meaning: 'Hệ thống ghi nhật ký Syslog toàn cục đang hoạt động.' },
      { column: 'Buffer logging (informational)', meaning: 'Bộ đệm RAM cục bộ đang ghi mức 0–6 (xem bằng `show logging`).' },
      { column: 'Trap logging: level warnings', meaning: 'Ngưỡng gửi ra Syslog Server đang chặn ở mức 4 (0–4), lọc bỏ mức 5 (Notifications) trở lên.' },
      { column: 'udp port 514', meaning: 'Cổng truyền tải chuẩn của Syslog gửi sang máy chủ tập trung 192.168.100.50.' },
    ],
    relatedScenarioId: 'd5-netops-mgmt',
  },
};

/**
 * 12 brand-new TroubleshootCases:
 * - 6 cases closing all previously missing CCNA 200-301 v2.0 objectives (1.2, 3.1, 4.2, 4.5, 5.3, 5.5)
 * - 6 Tier-6 Multi-Fault real-world NOC cases combining multiple layers
 */
export const EXTRA_TROUBLESHOOT_CASES: TroubleshootCase[] = [
  /* ===================== 6 NEW CASES FOR PREVIOUSLY MISSING OBJECTIVES ===================== */
  {
    id: 'ts-1-2',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    tier: 2,
    title: 'Container Web báo lỗi trùng cổng Host (Port Conflict) và VM không thể truy cập từ mạng LAN',
    scenario:
      'Trên máy chủ Linux chạy cả Hypervisor KVM lẫn Docker Engine, kỹ sư triển khai một container Nginx mới ánh xạ cổng 8080 (`-p 8080:80`) thì bị lỗi khởi động ngay lập tức; đồng thời một máy ảo `VM-App01` trên cùng máy chủ ping được Host nhưng mọi PC trong LAN 192.168.10.0/24 đều không kết nối được vào `VM-App01`.',
    commandUsed: 'docker run, ss -tulpn & kiểm tra cấu hình vNIC của VM-App01',
    showOutput: `$ docker run -d --name web-new -p 8080:80 nginx:alpine
docker: Error response from daemon: driver failed programming external connectivity on endpoint web-new:
Bind for 0.0.0.0:8080 failed: port is already allocated.

$ sudo ss -tulpn | grep 8080
tcp   LISTEN 0  4096  0.0.0.0:8080  0.0.0.0:*  users:(("docker-proxy",pid=2145,fd=4))

$ docker ps --format "table {{.Names}}\\t{{.Ports}}\\t{{.Networks}}"
NAMES         PORTS                   NETWORKS
api-legacy    0.0.0.0:8080->8080/tcp  bridge

# Kiểm tra card mạng ảo của VM-App01 trên Hypervisor:
VM-App01 vNIC0: Mode = Host-Only (virbr-hostonly) | IP = 192.168.56.20/24`,
    questionPrompt:
      'Chỉ rõ hai nguyên nhân gốc rễ (1 trên Container networking và 1 trên Hypervisor/VM vSwitch) và nêu giải pháp khắc phục tương ứng.',
    hint: 'Xem tiến trình đang giữ TCP port 8080 trên máy chủ Host và chế độ mạng ảo (Mode) của vNIC0 trên VM-App01.',
    hints: [
      'Tầng 1: Đọc dòng thông báo lỗi của `docker run` và đối chiếu với đầu ra `ss -tulpn` cùng cấu hình `VM-App01 vNIC0`.',
      'Tầng 2: Container `api-legacy` đã chiếm trước cổng Host `0.0.0.0:8080`, còn `VM-App01` đang gắn vào mạng ảo `Host-Only` (`192.168.56.20/24`) cô lập với LAN `192.168.10.0/24`.',
      'Tầng 3: Đổi ánh xạ cổng Host cho `web-new` (ví dụ `-p 8081:80` hoặc dùng reverse proxy), và chuyển vNIC0 của `VM-App01` từ `Host-Only` sang `Bridged` gắn vào vSwitch nối card mạng vật lý LAN rồi cấp IP thuộc `192.168.10.0/24`.',
    ],
    columnLegend: [
      { column: '0.0.0.0:8080->8080/tcp', meaning: 'Cổng TCP 8080 trên máy chủ Host đã được ánh xạ vào container `api-legacy`, không thể chia sẻ cho container thứ 2.' },
      { column: 'ss -tulpn (LISTEN)', meaning: 'Liệt kê các socket TCP/UDP đang lắng nghe trên Host OS kèm tiến trình sở hữu (`docker-proxy`).' },
      { column: 'NETWORKS: bridge', meaning: 'Mạng bridge ảo mặc định của Docker; các container chia sẻ chung Host OS Kernel và dùng PAT/port mapping ra ngoài.' },
      { column: 'Mode = Host-Only', meaning: 'Chế độ vSwitch cô lập: VM chỉ giao tiếp được với Host OS, không thông ra mạng vật lý LAN.' },
    ],
    rootCause:
      '1) Lỗi Container: Dù nhiều container có thể cùng lắng nghe cổng 80/8080 bên trong network namespace riêng, nhưng trên cùng một Host IP (`0.0.0.0`) chỉ duy nhất 1 container được chiếm cổng Host TCP 8080 — `api-legacy` đang giữ cổng này. 2) Lỗi VM: `VM-App01` gắn card mạng ảo ở chế độ `Host-Only` (subnet riêng `192.168.56.0/24`), không nối cầu ra card mạng vật lý nên máy trạm LAN `192.168.10.0/24` không thể chạm tới.',
    fixCommands: `# 1. Khởi chạy container web-new bằng cổng Host khác (vd 8081) không trùng với api-legacy:
docker rm -f web-new
docker run -d --name web-new -p 8081:80 nginx:alpine

# 2. Chuyển vNIC0 của VM-App01 từ Host-Only sang chế độ Bridged (gắn vSwitch nối NIC vật lý LAN 192.168.10.0/24)
#    rồi cấp lại IP thuộc dải 192.168.10.0/24 cho Guest OS bên trong VM-App01.`,
    verificationCommand: 'docker ps && ss -tulpn | grep 8081 && ping -c 3 <IP_LAN_cua_VM-App01>',
  },
  {
    id: 'ts-3-1',
    objectiveCode: '3.1',
    domainId: 'domain-3',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    tier: 4,
    relatedScenarioId: 'd3-multi-router',
    title: 'Lưu lượng tới máy chủ 10.20.30.15 vẫn đi theo đường OSPF cũ dù đã thêm Static Route AD = 1',
    scenario:
      'Kỹ sư muốn chuyển toàn bộ lưu lượng từ R1 tới mạng máy chủ `10.20.30.0/24` sang tuyến cáp mới qua `172.16.12.2` nên đã gõ `ip route 10.20.30.0 255.255.255.0 172.16.12.2` (AD 1). Tuy nhiên khi chạy `traceroute 10.20.30.15`, gói tin vẫn đi vòng qua đường cũ `172.16.14.2` do OSPF học được!',
    commandUsed: 'show ip route 10.20.30.15 & show ip route',
    showOutput: `R1# show ip route
Codes: C - connected, L - local, S - static, O - OSPF, * - candidate default

S*   0.0.0.0/0 [1/0] via 203.0.113.1
S    10.20.30.0/24 [1/0] via 172.16.12.2
O    10.20.30.0/27 [110/2] via 172.16.14.2, 01:14:08, GigabitEthernet0/2

R1# show ip route 10.20.30.15
Routing entry for 10.20.30.0/27
  Known via "ospf 1", distance 110, metric 2, type intra area
  Routing Descriptor Blocks:
  * 172.16.14.2, from 4.4.4.4, 01:14:15 ago, via GigabitEthernet0/2`,
    questionPrompt:
      'Giải thích tại sao tuyến OSPF (`distance 110`) lại đánh bại Static Route (`distance 1`) cho đích `10.20.30.15`, và cách xử lý đúng để lưu lượng đi qua `172.16.12.2`.',
    hint: 'So sánh độ dài prefix (`/27` vs `/24`) chứ không chỉ nhìn vào Administrative Distance (`[110/2]` vs `[1/0]`).',
    hints: [
      'Tầng 1: Nhìn độ dài prefix của hai tuyến cùng khớp `10.20.30.15` trong bảng `show ip route`.',
      'Tầng 2: Tuyến Static là `10.20.30.0/24` còn tuyến OSPF là `10.20.30.0/27` (.0–.31) — cả hai cùng khớp `.15` nhưng `/27` dài hơn `/24` tới 3 bit!',
      'Tầng 3: Quy tắc chuyển tiếp luôn ưu tiên **Longest Prefix Match** trước, bất kể AD! Administrative Distance chỉ so sánh khi hai giao thức học CÙNG MỘT prefix. Cần kiểm tra bỏ quảng bá thừa `/27` trên OSPF hoặc cấu hình Static Route khớp đúng prefix `/27` (hoặc `/32`).',
    ],
    columnLegend: [
      { column: 'S / O / S*', meaning: 'Mã nguồn học tuyến: `S` = Static, `O` = OSPF Intra-Area, `S*` = Static Default Route.' },
      { column: '/24 vs /27', meaning: 'Độ dài prefix — yếu tố quyết định SỐ 1 (Longest Prefix Match) khi chuyển tiếp gói tin.' },
      { column: '[1/0] vs [110/2]', meaning: 'Cặp `[Administrative Distance / Metric]` — AD chỉ dùng để chọn tuyến cài vào bảng khi hai giao thức học CÙNG prefix.' },
      { column: 'via 172.16.14.2', meaning: 'Next-Hop thực tế gói tin tới `10.20.30.15` đang được đẩy sang qua cổng `Gi0/2`.' },
    ],
    rootCause:
      'Bẫy Longest Prefix Match vs Administrative Distance! Hai tuyến `10.20.30.0/24` (Static, AD 1) và `10.20.30.0/27` (OSPF, AD 110) là HAI prefix khác nhau nên CẢ HAI cùng tồn tại trong bảng định tuyến. Khi chuyển tiếp gói tin đích `10.20.30.15` (nằm trong `.0–.31`), Router LUÔN chọn prefix dài nhất (`/27`) nên tuyến OSPF thắng tuyến Static `/24` bất chấp AD 110 > 1.',
    fixCommands: `! Cách 1 (khuyến nghị): Rà soát Router 4.4.4.4 gỡ bỏ tuyến /27 thừa nếu mạng thực tế là /24.
! Cách 2: Nếu cần định hướng đích cụ thể qua tuyến mới 172.16.12.2, cấu hình Static Route có cùng độ dài prefix /27 (khi cùng /27, Static AD 1 sẽ thắng OSPF AD 110):
R1(config)# ip route 10.20.30.0 255.255.255.224 172.16.12.2
R1(config)# end`,
    verificationCommand: 'show ip route 10.20.30.15 (kỳ vọng Known via "static", via 172.16.12.2)',
  },
  {
    id: 'ts-4-2',
    objectiveCode: '4.2',
    domainId: 'domain-4',
    lessonSlug: '4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp',
    tier: 5,
    relatedScenarioId: 'd5-netops-mgmt',
    title: 'Đẩy ảnh IOS XE qua SCP bị từ chối quyền, tệp tải về sai mã băm MD5 và lỗi biến `boot system`',
    scenario:
      'Kỹ sư cần nâng cấp Router IOS XE lên bản `c8000v-17.09.04a.bin`. Khi dùng SCP từ máy chủ nhảy (jump host) đẩy file vào Router thì bị báo `Privilege denied`; sau khi kéo bằng `copy sftp: flash:` thì lệnh kiểm tra mã băm và lệnh `show boot` cho kết quả đáng lo ngại sau.',
    commandUsed: 'show running-config | include aaa|scp, verify /md5 & show boot',
    showOutput: `R1# show running-config | include aaa|scp
aaa new-model
aaa authentication login default local
ip scp server enable

R1# verify /md5 flash:c8000v-17.09.04a.bin
.......................................Done!
verify /md5 (flash:c8000v-17.09.04a.bin) = 9f84c201e7b11a0988d3a1004b2f6c11
! Mã MD5 chính hãng Cisco công bố:         4a19d77e20c3b81f90e211c48a005e77

R1# show boot
BOOT variable = flash:c8000v-17.06.03.bin,12;
! (Lưu ý: tệp c8000v-17.06.03.bin đã bị xóa nhầm trước đó để dọn chỗ trống!)`,
    questionPrompt:
      'Chỉ ra đầy đủ 3 sự cố nghiêm trọng trong output trên (vì sao SCP đẩy vào bị từ chối, nguy cơ nếu `reload` ngay lúc này, và quy trình xử lý an toàn trước khi khởi động lại).',
    hint: 'Kiểm tra lệnh AAA còn thiếu cho SCP Server, so sánh 2 chuỗi MD5 và xem biến `BOOT variable` đang trỏ tới tệp nào.',
    hints: [
      'Tầng 1: Nhìn 3 khối output tương ứng 3 bước nâng cấp IOS XE: cấu hình AAA cho SCP, giá trị băm MD5, và dòng `BOOT variable`.',
      'Tầng 2: (1) Thiếu `aaa authorization exec default local` nên SCP Server từ chối đẩy tệp; (2) Mã MD5 thực tế `9f84...` KHÔNG khớp chuẩn Cisco `4a19...` (tệp lỗi); (3) `BOOT variable` vẫn trỏ tới tệp cũ đã xóa `17.06.03.bin`.',
      'Tầng 3: TUYỆT ĐỐI KHÔNG `reload` lúc này kẻo Router rơi vào ROMMON! Cần bật `aaa authorization exec default local`, xóa tệp hỏng, tải lại tệp mới qua SFTP/SCP, xác nhận `verify /md5` (hoặc `/sha512`) khớp 100%, cập nhật `boot system flash:c8000v-17.09.04a.bin` và lưu `copy run start` trước khi `reload`.',
    ],
    columnLegend: [
      { column: 'ip scp server enable', meaning: 'Bật SCP Server trên IOS XE, nhưng bắt buộc đi kèm `aaa authorization exec` và user `privilege 15`.' },
      { column: 'verify /md5 (...)', meaning: 'Tính mã băm toàn vẹn của ảnh IOS trong flash — khác 1 ký tự cũng tuyệt đối không được boot.' },
      { column: 'BOOT variable', meaning: 'Biến chỉ định tệp ảnh IOS mà Router sẽ nạp khi khởi động lại (cấu hình qua `boot system`).' },
    ],
    rootCause:
      'Ba lỗi đồng thời: (1) SCP Server trên IOS XE thiếu lệnh `aaa authorization exec default local` nên từ chối thao tác đẩy tệp từ client; (2) Ảnh `c8000v-17.09.04a.bin` trong flash bị hỏng (mã băm MD5 không khớp với Cisco công bố); (3) Biến `BOOT variable` vẫn trỏ vào tệp cũ `17.06.03.bin` đã bị xóa — nếu `reload` ngay Router sẽ không boot được và rơi vào chế độ ROMMON!',
    fixCommands: `! 1. Bổ sung phân quyền EXEC để SCP Server hoạt động bình thường:
R1(config)# aaa authorization exec default local
R1(config)# end

! 2. Xóa tệp ảnh hỏng và tải lại bản chuẩn qua SFTP/SCP:
R1# delete /force flash:c8000v-17.09.04a.bin
R1# copy sftp://netops@10.99.99.50/c8000v-17.09.04a.bin flash:
R1# verify /md5 flash:c8000v-17.09.04a.bin 4a19d77e20c3b81f90e211c48a005e77

! 3. Chỉ khi verify báo Verified thành công mới trỏ lại boot system và lưu cấu hình:
R1(config)# no boot system
R1(config)# boot system flash:c8000v-17.09.04a.bin
R1(config)# end
R1# copy running-config startup-config`,
    verificationCommand: 'show boot && dir flash: && verify /md5 flash:c8000v-17.09.04a.bin',
  },
  {
    id: 'ts-4-5',
    objectiveCode: '4.5',
    domainId: 'domain-4',
    lessonSlug: '4-5-ipsec-remote-access-va-site-to-site-vpn',
    tier: 5,
    relatedScenarioId: 'd3-multi-router',
    title: 'Đường hầm IPsec Site-to-Site lên IKEv2 READY nhưng 0 gói tin được mã hóa qua VPN',
    scenario:
      'Hai Router biên HQ (`203.0.113.1`, LAN `192.168.10.0/24`) và Branch (`198.51.100.1`, LAN `192.168.20.0/24`) dựng IPsec Site-to-Site VPN (ESP Tunnel Mode). Phase 1 IKEv2 đã thiết lập thành công, nhưng ping giữa hai mạng LAN thất bại hoàn toàn và bộ đếm IPsec đứng yên ở 0.',
    commandUsed: 'show crypto ikev2 sa, show crypto ipsec sa & show access-lists VPN_ACL',
    showOutput: `HQ# show crypto ikev2 sa
 Tunnel-id Local                 Remote                fvrf/ivrf  Status
 1         203.0.113.1/500       198.51.100.1/500      none/none  READY
      Encr: AES-CBC, keysize: 256, PRF: SHA256, Hash: SHA256, DH Grp:14

HQ# show crypto ipsec sa
interface: GigabitEthernet0/1
   local  ident (addr/mask/prot/port): (192.168.10.0/255.255.255.0/0/0)
   remote ident (addr/mask/prot/port): (192.168.30.0/255.255.255.0/0/0)
   current_peer 198.51.100.1 port 500
    #pkts encaps: 0, #pkts encrypt: 0, #pkts digest: 0
    #pkts decaps: 0, #pkts decrypt: 0, #pkts verify: 0

HQ# show access-lists VPN_ACL
Extended IP access list VPN_ACL
    10 permit ip 192.168.10.0 0.0.0.255 192.168.30.0 0.0.0.255`,
    questionPrompt:
      'Đọc `local ident` / `remote ident` và bộ đếm `pkts encaps` để chỉ ra nguyên nhân Phase 2 IPsec không đóng gói được lưu lượng LAN HQ ↔ Branch, đồng thời nêu thêm bẫy NAT cần kiểm tra.',
    hint: 'Đối chiếu mạng LAN của Branch (`192.168.20.0/24`) với `remote ident` trong `show crypto ipsec sa` và dòng 10 của `VPN_ACL`.',
    hints: [
      'Tầng 1: Kiểm tra trạng thái IKEv2 Phase 1 (`READY`) so với bộ đếm mã hóa Phase 2 (`#pkts encaps: 0`) và trường `remote ident`.',
      'Tầng 2: Trên HQ, Crypto ACL `VPN_ACL` khai báo nhầm mạng đích là `192.168.30.0/24` thay vì mạng LAN thật của Branch là `192.168.20.0/24` (không đối xứng gương với đầu Branch).',
      'Tầng 3: Sửa `VPN_ACL` thành `permit ip 192.168.10.0 0.0.0.255 192.168.20.0 0.0.0.255`, đồng thời nhớ thêm dòng `deny` miễn trừ NAT (NAT Exemption) trong PAT ACL để gói tin đi VPN không bị dịch ra IP Public trước khi chạm Crypto Map!',
    ],
    columnLegend: [
      { column: 'Status: READY (port 500)', meaning: 'Đường hầm điều khiển IKEv2 Phase 1 (UDP 500) đã thương lượng thành công.' },
      { column: 'local ident / remote ident', meaning: 'Proxy ID (Interesting Traffic) trích từ Crypto ACL — hai đầu HQ và Branch bắt buộc phải đối xứng gương chính xác.' },
      { column: '#pkts encaps / #pkts decaps', meaning: 'Số gói ESP (IP Protocol 50) đã được đóng gói/mở gói qua đường hầm IPsec (0 = không khớp lưu lượng hoặc chưa lên Phase 2 SA).' },
      { column: 'Encr: AES-CBC / SHA256 / DH Grp:14', meaning: 'Bộ tham số mật mã bảo vệ Phase 1/2 (mã hóa AES-256, toàn vẹn SHA-256, trao đổi khóa Diffie-Hellman nhóm 14).' },
    ],
    rootCause:
      'Crypto ACL `VPN_ACL` trên Router HQ định nghĩa sai mạng đích là `192.168.30.0/24` thay vì `192.168.20.0/24` (lệch Proxy ID / Interesting Traffic so với mạng LAN thực tế của Branch). Vì gói tin từ `192.168.10.x` tới `192.168.20.x` không khớp Crypto ACL nên không bao giờ kích hoạt đóng gói ESP (`#pkts encaps: 0`). Ngoài ra trên Router có chạy PAT ra Internet cần đảm bảo đã loại trừ lưu lượng `192.168.10.0/24 → 192.168.20.0/24` khỏi NAT ACL.',
    fixCommands: `HQ(config)# ip access-list extended VPN_ACL
HQ(config-ext-nacl)# no 10
HQ(config-ext-nacl)# 10 permit ip 192.168.10.0 0.0.0.255 192.168.20.0 0.0.0.255
HQ(config-ext-nacl)# exit
! Đảm bảo NAT Exemption (không dịch PAT lưu lượng đi vào đường hầm VPN):
HQ(config)# ip access-list extended NAT_ACL
HQ(config-ext-nacl)# 5 deny ip 192.168.10.0 0.0.0.255 192.168.20.0 0.0.0.255
HQ(config-ext-nacl)# end`,
    verificationCommand: 'show crypto ipsec sa (kỳ vọng #pkts encaps và #pkts decaps cùng tăng khi ping 192.168.20.10)',
  },
  {
    id: 'ts-5-3',
    objectiveCode: '5.3',
    domainId: 'domain-5',
    lessonSlug: '5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac',
    tier: 6,
    relatedScenarioId: 'd5-netops-mgmt',
    title: 'Phát hiện Lệch cấu hình (Configuration Drift) giữa kho Git IaC và Switch sản xuất sau thao tác CLI tay',
    scenario:
      'Doanh nghiệp quản trị mạng theo mô hình Infrastructure as Code (IaC): kho Git là Single Source of Truth và pipeline chạy kiểm tra tuân thủ hàng đêm bằng chế độ `--check --diff`. Sáng nay hệ thống báo động drift trên `SW-EDGE-01` sau khi một kỹ sư trực ca đêm SSH thủ công vào Switch để sửa gấp lỗi.',
    commandUsed: 'ansible-playbook -i inventory.yml compliance_audit.yml --check --diff',
    showOutput: `TASK [cisco.ios.ios_config : Enforce baseline VLAN & ACL from Git] *************
--- before (running-config on SW-EDGE-01)
+++ after  (desired-state in Git commit a91f20c)
@@ -42,6 +42,5 @@
 vlan 50
  name TEMP-HOTFIX-DO-NOT-DELETE
-ip access-list extended EDGE_IN
- permit ip any any
+ip access-list extended EDGE_IN
+ permit tcp 10.10.50.0 0.0.0.255 host 10.99.10.20 eq 443
+ deny ip any any log

changed: [SW-EDGE-01]
PLAY RECAP: SW-EDGE-01 : ok=2  changed=1  failed=0`,
    questionPrompt:
      'Giải thích rủi ro của hiện tượng Configuration Drift trong output trên và quy trình xử lý chuẩn IaC (không được đẩy bừa cũng không được bỏ mặc cấu hình tay).',
    hint: 'Nhìn dấu `-` (trạng thái thực tế đang có lỗ hổng `permit ip any any` và `VLAN 50` ngoài luồng) so với dấu `+` (trạng thái chuẩn trong Git).',
    hints: [
      'Tầng 1: Đọc ký hiệu diff: `--- before` là cấu hình đang chạy trên Switch, `+++ after` là trạng thái chuẩn khai báo trong Git.',
      'Tầng 2: Kỹ sư trực đêm đã tự mở rộng `permit ip any any` trên ACL `EDGE_IN` và tạo thêm `vlan 50` trực tiếp bằng CLI mà không cập nhật kho Git (gây lệch cấu hình + hở bảo mật).',
      'Tầng 3: Nếu pipeline IaC chạy thật tự động sẽ ghi đè làm mất `vlan 50` đang có thể phục vụ dịch vụ nóng, còn nếu giữ nguyên trên Switch sẽ phá vỡ bảo mật và Single Source of Truth. Phải xác minh tính hợp lệ nghiệp vụ của VLAN 50 → tạo Pull Request cập nhật Git (chỉ mở đúng port cần thiết thay vì `permit ip any any`) → duyệt PR rồi triển khai lại qua pipeline IaC.',
    ],
    columnLegend: [
      { column: '--check --diff', meaning: 'Chế độ mô phỏng không ghi đè (`dry-run`) kèm so sánh từng dòng sai khác giữa thực tế và mã IaC.' },
      { column: '--- before (running-config)', meaning: 'Cấu hình thực tế đang chạy trên thiết bị `SW-EDGE-01` (đã bị sửa tay ngoài luồng).' },
      { column: '+++ after (desired-state)', meaning: 'Trạng thái mong muốn chuẩn hóa lưu trong Git (Single Source of Truth).' },
      { column: 'changed=1', meaning: 'Hệ thống phát hiện có sự sai lệch (Configuration Drift) cần được đồng bộ hoặc đối soát.' },
    ],
    rootCause:
      'Thao tác sửa CLI trực tiếp (out-of-band manual change) trên mạng quản trị theo mô hình IaC đã tạo ra Configuration Drift: vừa mở lỗ hổng bảo mật (`permit ip any any` trên `EDGE_IN`), vừa sinh tài nguyên không có trong Git (`vlan 50`). Nếu pipeline chạy áp cấu hình sẽ xóa mất `vlan 50` gây gián đoạn, còn nếu không đồng bộ thì Git mất vai trò Single Source of Truth.',
    fixCommands: `# Quy trình khắc phục Configuration Drift chuẩn IaC:
# 1. Xác minh với đội ứng dụng xem VLAN 50 có thực sự cần giữ hay là cấu hình tạm có thể gỡ bỏ.
# 2. Mở nhánh Git mới, bổ sung định nghĩa VLAN 50 (nếu hợp lệ) và luật ACL tối thiểu (tuyệt đối gỡ permit ip any any) vào tệp YAML/IaC.
# 3. Tạo Pull Request (Peer Review + CI lint/check) → sau khi duyệt & merge, chạy pipeline triển khai chuẩn:
ansible-playbook -i inventory.yml compliance_audit.yml --diff
# 4. Chặn chỉnh sửa CLI tay bằng RBAC TACACS+ (chỉ tài khoản pipeline/break-glass mới có quyền ghi).`,
    verificationCommand: 'ansible-playbook -i inventory.yml compliance_audit.yml --check --diff (kỳ vọng changed=0)',
  },
  {
    id: 'ts-5-5',
    objectiveCode: '5.5',
    domainId: 'domain-5',
    lessonSlug: '5-5-tu-dong-hoa-mang-voi-ansible',
    tier: 6,
    relatedScenarioId: 'd5-netops-mgmt',
    title: 'Ansible Playbook `cisco.ios.ios_config` lỗi thiếu quyền Enable và mất tính lũy đẳng (Idempotency)',
    scenario:
      'Kỹ sư viết Playbook Ansible đẩy cấu hình mô tả cổng `GigabitEthernet0/1` lên `R1` (tài khoản SSH `netops` mặc định vào User EXEC `R1>`). Lần đầu chạy bị báo lỗi `operation requires privilege escalation`; sau khi sửa quyền thì Playbook chạy được nhưng lần nào chạy lại cũng báo `changed=1` dù cấu hình không hề đổi!',
    commandUsed: 'ansible-playbook -i inventory.yml set_desc.yml -vv',
    showOutput: `# Lỗi lần 1 (tài khoản SSH vào mode R1> chưa bật become):
fatal: [R1]: FAILED! => {
  "msg": "operation requires privilege escalation"
}

# Nội dung task gây mất Idempotency ở lần 2 (chạy 3 lần liên tiếp đều báo changed=1):
- name: Dat mo ta cong Uplink
  cisco.ios.ios_config:
    parents: int g0/1
    lines:
      - desc UPLINK-CORE-01

# Thực tế trong running-config của IOS XE lưu ở dạng đầy đủ:
interface GigabitEthernet0/1
 description UPLINK-CORE-01`,
    questionPrompt:
      'Giải thích nguyên nhân của cả 2 vấn đề trên (lỗi `privilege escalation` và lỗi `changed=1` lặp lại) và viết lại phần biến inventory + task Playbook đúng chuẩn `cisco.ios`.',
    hint: 'Kiểm tra cặp biến `ansible_become` cho User EXEC → Privileged EXEC và so sánh chuỗi viết tắt `int g0/1` / `desc` với chuỗi đầy đủ trong `running-config`.',
    hints: [
      'Tầng 1: Tách hai lỗi: lỗi 1 nằm ở bước nâng quyền từ `R1>` lên `R1#`, lỗi 2 nằm ở cách `ios_config` so sánh văn bản với `running-config`.',
      'Tầng 2: (1) Tài khoản `netops` không có `privilege 15` nên cần `ansible_become: true` và `ansible_become_method: enable`; (2) `ios_config` đối chiếu chuỗi chữ theo đúng từng ký tự nên `int g0/1` và `desc` KHÔNG khớp `interface GigabitEthernet0/1` và `description`!',
      'Tầng 3: Bổ sung `ansible_become: true`, `ansible_become_method: enable` (kèm `ansible_become_password` lưu bằng `ansible-vault`), và luôn viết ĐẦY ĐỦ cú pháp chuẩn IOS (`interface GigabitEthernet0/1`, `description UPLINK-CORE-01`) trong Playbook để đạt `changed=0` ở các lần chạy sau.',
    ],
    columnLegend: [
      { column: 'operation requires privilege escalation', meaning: 'Module `ios_config` cần vào Privileged EXEC (`#`) và Global Config, nhưng phiên SSH đang kẹt ở User EXEC (`>`).' },
      { column: 'parents: int g0/1', meaning: 'Viết tắt lệnh IOS khiến bộ so sánh idempotency của Ansible không tìm thấy chuỗi khớp trong `running-config`.' },
      { column: 'changed=1 (lặp lại)', meaning: 'Dấu hiệu vi phạm tính lũy đẳng (Idempotency) — Playbook đẩy lại lệnh thừa mỗi lần chạy.' },
    ],
    rootCause:
      '1) Lỗi quyền: Người dùng SSH vào chế độ User EXEC (`>`) nhưng Playbook/Inventory thiếu cấu hình nâng quyền (`ansible_become: true`, `ansible_become_method: enable`, `ansible_become_password`). 2) Mất Idempotency: Module `cisco.ios.ios_config` so sánh trực tiếp văn bản khai báo trong YAML với `show running-config` trên thiết bị — viết tắt `int g0/1` và `desc` khác với cú pháp đầy đủ mà IOS lưu (`interface GigabitEthernet0/1`, `description`), khiến Ansible luôn tưởng thiếu lệnh và đẩy lại mọi lần chạy!',
    fixCommands: `# Trong inventory / group_vars (mã hóa mật khẩu bằng ansible-vault):
ansible_connection: ansible.netcommon.network_cli
ansible_network_os: cisco.ios.ios
ansible_become: true
ansible_become_method: enable
ansible_become_password: "{{ vault_enable_secret }}"

# Trong playbook set_desc.yml (viết đầy đủ cú pháp IOS chuẩn để giữ Idempotency):
- name: Dat mo ta cong Uplink
  cisco.ios.ios_config:
    parents: interface GigabitEthernet0/1
    lines:
      - description UPLINK-CORE-01
    save_when: modified`,
    verificationCommand: 'ansible-playbook -i inventory.yml set_desc.yml (lần 1: changed=1; lần 2: changed=0)',
  },

  /* ===================== 6 TIER-6 MULTI-FAULT REAL-WORLD NOC CASES ===================== */
  {
    id: 'ts-mf-1',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    tier: 6,
    relatedScenarioId: 'd4-nat-pat',
    title: '[NOC Multi-Fault #1] VLAN 20 mới tạo không ra được Internet (Trunk + ROAS + PAT ACL)',
    scenario:
      'Kỹ sư vừa bổ sung VLAN 20 (`192.168.20.0/24`) bên cạnh VLAN 10 (`192.168.10.0/24`, đang vào Internet bình thường) trên mô hình Router-on-a-Stick (`SW1 Gi0/1 ↔ R1 Gi0/0`, ISP nối `R1 Gi0/1`). Tuy nhiên các PC ở VLAN 20 không ping được cả Default Gateway `192.168.20.1` lẫn `8.8.8.8`.',
    commandUsed: 'show interfaces trunk (SW1) & show running-config (R1 ROAS + NAT)',
    showOutput: `SW1# show interfaces trunk
Port        Mode         Encapsulation  Status        Native vlan
Gi0/1       on           802.1q         trunking      99
Port        Vlans allowed on trunk
Gi0/1       10,99

R1# show running-config | section interface GigabitEthernet0/0|access-list|ip nat
interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
 ip nat inside
!
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
!
access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface GigabitEthernet0/1 overload`,
    questionPrompt:
      'Khoanh vùng ĐỦ 3 lỗi nối tiếp ở cả Layer 2 (SW1) và Layer 3/Services (R1) đang chặn VLAN 20 ra Internet, rồi viết trọn bộ lệnh sửa.',
    hint: 'Đi theo đúng đường đi của gói tin từ PC VLAN 20: (1) qua Trunk SW1, (2) vào subinterface R1 Gi0/0.20, (3) qua quy tắc PAT Overload.',
    hints: [
      'Tầng 1: Theo dấu gói tin theo thứ tự Bottom-Up: kiểm tra `Vlans allowed on trunk` trên SW1 trước, sau đó soi cấu hình `Gi0/0.20` và `access-list 1` trên R1.',
      'Tầng 2: Lỗi 1: Trunk `SW1 Gi0/1` chỉ cho phép VLAN `10,99` (thiếu VLAN 20). Lỗi 2: `R1 Gi0/0.20` thiếu lệnh `ip nat inside`. Lỗi 3: `access-list 1` của PAT chỉ có `192.168.10.0/24` (thiếu `192.168.20.0/24`).',
      'Tầng 3: Dùng `switchport trunk allowed vlan add 20` trên SW1 (nhớ từ khóa `add` kẻo rớt VLAN 10!), thêm `ip nat inside` trên `R1 Gi0/0.20`, và thêm `access-list 1 permit 192.168.20.0 0.0.0.255` trên R1.',
    ],
    columnLegend: [
      { column: 'Vlans allowed on trunk (10,99)', meaning: 'Danh sách VLAN được phép đi qua đường Trunk — thiếu VLAN 20 làm khung tin VLAN 20 không bao giờ lên tới R1.' },
      { column: 'encapsulation dot1Q 20', meaning: 'Subinterface ROAS trên R1 đã gắn đúng thẻ VLAN 20 nhưng còn thiếu vai trò `ip nat inside`.' },
      { column: 'access-list 1', meaning: 'Standard ACL chọn các dải IP nội bộ được phép dịch PAT ra Internet — đang bỏ sót dải `192.168.20.0/24`.' },
      { column: 'ip nat inside source ... overload', meaning: 'Quy tắc PAT chia sẻ IP Public của cổng `Gi0/1` chỉ hoạt động khi lưu lượng khớp CẢ `ip nat inside` lẫn ACL 1.' },
    ],
    rootCause:
      'Sự cố đa tầng gồm 3 lỗi nối tiếp: (1) Layer 2 — đường Trunk `SW1 Gi0/1` thiếu VLAN 20 trong danh sách `allowed vlan` nên PC không ping được cả Gateway `.20.1`; (2) NAT Role — cổng con `R1 Gi0/0.20` thiếu `ip nat inside`; (3) PAT ACL — `access-list 1` chỉ cho phép `192.168.10.0/24`, thiếu `192.168.20.0/24` nên ngay cả khi sửa xong L2 thì VLAN 20 vẫn không được dịch PAT ra Internet.',
    fixCommands: `! 1. Trên SW1 — bổ sung VLAN 20 bằng từ khóa ADD (không ghi đè làm rớt VLAN 10):
SW1(config)# interface gigabitEthernet 0/1
SW1(config-if)# switchport trunk allowed vlan add 20
SW1(config-if)# end

! 2. Trên R1 — gán ip nat inside cho Gi0/0.20 và bổ sung dải 192.168.20.0/24 vào ACL 1:
R1(config)# interface gigabitEthernet 0/0.20
R1(config-if)# ip nat inside
R1(config-if)# exit
R1(config)# access-list 1 permit 192.168.20.0 0.0.0.255
R1(config)# end`,
    verificationCommand: 'SW1# show interfaces trunk && R1# show ip nat translations (sau khi PC VLAN 20 ping 8.8.8.8)',
  },
  {
    id: 'ts-mf-2',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    tier: 6,
    relatedScenarioId: 'd3-ospf-triangle',
    title: '[NOC Multi-Fault #2] Cảnh báo Native VLAN Mismatch kèm OSPF kẹt EXSTART (lệch MTU) và lệch Area',
    scenario:
      'Sau đợt nâng cấp đường trục giữa cụm Core (`SW1–SW2` và 3 Router `R1–R2–R3`), màn hình log liên tục báo lỗi CDP Native VLAN, đồng thời R1 không học được route từ cả R2 (kẹt mãi ở `EXSTART`) lẫn R3 (hoàn toàn không thấy trong bảng neighbor).',
    commandUsed: 'show logging, show ip ospf neighbor & show ip ospf interface (trên R1, R2, R3)',
    showOutput: `SW1# show logging | tail 2
%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/24 (99), with SW2 GigabitEthernet0/24 (1).

R1# show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           0   EXSTART/  -     00:00:34    10.12.0.2       GigabitEthernet0/1

R1# show interfaces g0/1 | include MTU
  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec
R2# show interfaces g0/1 | include MTU
  MTU 1400 bytes, BW 1000000 Kbit/sec, DLY 10 usec

R1# show ip ospf interface brief | include Gi0/2
Gi0/2    1     0       10.13.0.1/30       1     P2P   0/0
R3# show ip ospf interface brief | include Gi0/0
Gi0/0    1     1       10.13.0.2/30       1     P2P   0/0`,
    questionPrompt:
      'Phân tích chính xác 3 sự cố độc lập trong chuỗi log/output trên (L2 Trunk, OSPF R1–R2 và OSPF R1–R3) và viết lệnh khắc phục dứt điểm.',
    hint: 'Kiểm tra số Native VLAN trong log CDP (99 vs 1), giá trị MTU giữa R1–R2 (1500 vs 1400), và cột Area giữa R1 Gi0/2 (0) với R3 Gi0/0 (1).',
    hints: [
      'Tầng 1: Chia output thành 3 mảnh riêng biệt: log `%CDP-4-NATIVE_VLAN_MISMATCH`, trạng thái `EXSTART` kèm `MTU`, và cột Area trong `show ip ospf interface brief`.',
      'Tầng 2: (1) Trunk SW1–SW2 lệch Native VLAN (99 vs 1); (2) Link R1–R2 lệch `MTU` (1500 vs 1400) làm trao đổi DBD kẹt ở `EXSTART`; (3) Link R1–R3 lệch `Area ID` (Area 0 vs Area 1) nên Hello bị loại bỏ ngay.',
      'Tầng 3: Đặt `switchport trunk native vlan 99` trên SW2 Gi0/24; đưa `mtu 1500` chuẩn trên R2 Gi0/1 (hoặc `ip mtu 1500`); chuyển cổng R3 Gi0/0 sang `ip ospf 1 area 0`.',
    ],
    columnLegend: [
      { column: '%CDP-4-NATIVE_VLAN_MISMATCH', meaning: 'Hai đầu đường Trunk 802.1Q cấu hình khác Native VLAN (99 vs 1), dễ gây rò rỉ/loop VLAN.' },
      { column: 'State: EXSTART/ -', meaning: 'Trạng thái kẹt điển hình khi hai Router OSPF lệch MTU trong quá trình trao đổi gói Database Description (DBD).' },
      { column: 'MTU 1500 vs 1400', meaning: 'Maximum Transmission Unit — OSPF yêu cầu khớp IP MTU ở cả hai đầu mới chuyển được sang `EXCHANGE`/`FULL`.' },
      { column: 'Area (0 vs 1)', meaning: 'Cột thứ 3 của `show ip ospf interface brief` — lệch Area ID khiến hai Router không bao giờ lên trạng thái `INIT`/`2-WAY`.' },
    ],
    rootCause:
      'Ba lỗi riêng biệt đang xảy ra cùng lúc: (1) Layer 2 Trunk giữa SW1 và SW2 lệch Native VLAN (SW1 = 99, SW2 = 1); (2) OSPF giữa R1 và R2 bị kẹt ở `EXSTART` do lệch MTU (1500 vs 1400) khiến quá trình trao đổi DBD thất bại; (3) OSPF giữa R1 và R3 không lên neighbor vì lệch Area ID (R1 Gi0/2 chạy Area 0, R3 Gi0/0 cấu hình nhầm Area 1).',
    fixCommands: `! 1. Đồng bộ Native VLAN 99 trên SW2:
SW2(config)# interface gigabitEthernet 0/24
SW2(config-if)# switchport trunk native vlan 99

! 2. Đồng bộ MTU 1500 chuẩn Ethernet trên R2:
R2(config)# interface gigabitEthernet 0/1
R2(config-if)# mtu 1500

! 3. Đưa R3 Gi0/0 về cùng Area 0 với R1:
R3(config)# interface gigabitEthernet 0/0
R3(config-if)# ip ospf 1 area 0`,
    verificationCommand: 'R1# show ip ospf neighbor (kỳ vọng cả 2.2.2.2 và 3.3.3.3 đều FULL) && SW1# show interfaces trunk',
  },
  {
    id: 'ts-mf-3',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    tier: 6,
    relatedScenarioId: 'd1-dhcp-relay',
    title: '[NOC Multi-Fault #3] VLAN 30 không xin được IP DHCP sau khi siết bảo mật (DHCP Snooping + ACL chặn UDP 67/68)',
    scenario:
      'Đội Bảo mật vừa triển khai đồng thời DHCP Snooping trên Switch tầng (`SW1`) và Extended ACL `VLAN30_IN` trên Router Gateway (`R1 Gi0/0.30` có sẵn `ip helper-address 10.99.0.10`). Ngay sáng hôm sau toàn bộ máy tính mới bật ở VLAN 30 đều rơi vào `169.254.x.x`.',
    commandUsed: 'show ip dhcp snooping (SW1) & show access-lists VLAN30_IN (R1)',
    showOutput: `SW1# show ip dhcp snooping
Switch DHCP snooping is enabled
Switch DHCP snooping is configured on following VLANs:
30
Interface                  Trusted    Allow option    Rate limit (pps)
-----------------------    -------    ------------    ----------------
GigabitEthernet0/1         no         no              unlimited
! (Gi0/1 là cổng Uplink nối lên Router R1!)

SW1# show ip dhcp snooping statistics
Packets Dropped (Untrusted port with server message) = 42

R1# show access-lists VLAN30_IN
Extended IP access list VLAN30_IN
    10 permit tcp 192.168.30.0 0.0.0.255 any eq 80
    20 permit tcp 192.168.30.0 0.0.0.255 any eq 443
    30 permit udp 192.168.30.0 0.0.0.255 any eq 53
    40 deny ip any any log (118 matches)`,
    questionPrompt:
      'Chỉ ra HAI hàng rào bảo mật ở hai thiết bị khác nhau đang cùng chặn luồng DORA của VLAN 30 và viết lệnh sửa chuẩn xác trên cả SW1 lẫn R1.',
    hint: 'Xem cột `Trusted` trên cổng Uplink `SW1 Gi0/1` và xem ACL `VLAN30_IN` trên R1 có cho phép gói DHCP Discover (`0.0.0.0 → 255.255.255.255`, UDP 68 → 67) đi vào cổng không.',
    hints: [
      'Tầng 1: Kiểm tra trạng thái `Trusted` trên `SW1 Gi0/1` (kèm bộ đếm `Packets Dropped = 42`), rồi đọc từng dòng của `VLAN30_IN` trên R1.',
      'Tầng 2: (1) `SW1 Gi0/1` (uplink về R1/DHCP Server) đang là `Trusted = no` nên Switch hủy sạch các gói DHCP Offer/ACK từ Server trả về; (2) ACL `VLAN30_IN` trên R1 chỉ mở TCP 80/443 và UDP 53 (lại khớp theo IP nguồn `192.168.30.0/24`), rơi xuống dòng 40 chặn mất gói DHCP Discover/Request nguồn `0.0.0.0` UDP 68 → đích `255.255.255.255` UDP 67!',
      'Tầng 3: Bật `ip dhcp snooping trust` trên `SW1 Gi0/1`, và chèn dòng `5 permit udp any eq bootpc any eq bootps` (UDP 68 → 67) vào đầu ACL `VLAN30_IN` trên R1.',
    ],
    columnLegend: [
      { column: 'Trusted: no (Gi0/1)', meaning: 'Mọi cổng mặc định là Untrusted trong DHCP Snooping — nếu không đặt `trust` ở uplink, gói Offer/ACK hợp lệ bị drop.' },
      { column: 'Packets Dropped (server message)', meaning: 'Bộ đếm chứng minh SW1 đang chặn chính gói DHCP Offer/ACK đi xuống từ cổng uplink.' },
      { column: 'bootpc (68) / bootps (67)', meaning: 'Cổng UDP của DHCP Client (68) và DHCP Server (67); lưu ý gói Discover có Source IP là `0.0.0.0` nên không khớp mạng `192.168.30.0/24`!' },
      { column: '40 deny ip any any log (118 matches)', meaning: 'Dòng chặn cuối cùng trên R1 đang hủy cả các gói DHCP Discover trước khi `ip helper-address` kịp relay.' },
    ],
    rootCause:
      'Hai lớp bảo mật cùng chặn quá trình DHCP DORA: (1) Trên R1, ACL `VLAN30_IN` áp chiều `in` chỉ mở web/DNS từ nguồn `192.168.30.0/24`, làm chặn mất gói DHCP Discover/Request (nguồn `0.0.0.0`, đích `255.255.255.255`, UDP 68 → 67) ở dòng 40; (2) Trên SW1, cổng uplink `Gi0/1` quên cấu hình `ip dhcp snooping trust`, khiến mọi gói DHCP Offer/ACK từ R1 Relay gửi xuống đều bị Switch drop (42 gói).',
    fixCommands: `! 1. Trên SW1 — đánh dấu cổng uplink Gi0/1 là Trusted cho DHCP Snooping:
SW1(config)# interface gigabitEthernet 0/1
SW1(config-if)# ip dhcp snooping trust
SW1(config-if)# end

! 2. Trên R1 — cho phép lưu lượng DHCP Client (UDP 68 -> 67, nguồn 0.0.0.0/any) đi vào cổng LAN:
R1(config)# ip access-list extended VLAN30_IN
R1(config-ext-nacl)# 5 permit udp any eq 68 any eq 67
R1(config-ext-nacl)# end`,
    verificationCommand: 'SW1# show ip dhcp snooping binding && R1# show access-lists VLAN30_IN',
  },
  {
    id: 'ts-mf-4',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    tier: 6,
    title: '[NOC Multi-Fault #4] Toàn bộ LAN mất tự động cấp IPv6 SLAAC (RA Guard đặt nhầm cổng Uplink + thiếu `ipv6 unicast-routing`)',
    scenario:
      'Doanh nghiệp triển khai song song IPv6 SLAAC trên mạng văn phòng (Router `R1 Gi0/0` nối xuống `SW1 Gi0/24`, các PC cắm từ `Fa0/1–20`). Kỹ sư vừa bật cấu hình IPv6 trên R1 và áp chính sách chống giả mạo IPv6 RA Guard trên SW1, nhưng không một PC nào nhận được địa chỉ GUA `2001:db8:acad:10::/64`.',
    commandUsed: 'show ipv6 interface g0/0 (R1) & show ipv6 nd raguard policy / running-config (SW1)',
    showOutput: `R1# show ipv6 interface gigabitEthernet 0/0
GigabitEthernet0/0 is up, line protocol is up
  IPv6 is enabled, link-local address is FE80::1
  Global unicast address(es):
    2001:DB8:ACAD:10::1, subnet is 2001:DB8:ACAD:10::/64
  Joined group address(es):
    FF02::1
    FF02::1:FF00:1

SW1# show running-config | section raguard|interface GigabitEthernet0/24
ipv6 nd raguard policy HOST_POLICY
 device-role host
!
interface GigabitEthernet0/24
 description Uplink-to-R1-Gi0/0
 switchport mode access
 switchport access vlan 10
 ipv6 nd raguard attach-policy HOST_POLICY`,
    questionPrompt:
      'Phát hiện HAI lỗi ở hai thiết bị khiến gói ICMPv6 Router Advertisement (RA) không thể đến được PC, và viết lệnh sửa đúng chuẩn trên cả R1 và SW1.',
    hint: 'Kiểm tra nhóm Multicast `FF02::2` trên R1 và chính sách RA Guard (`device-role host`) đang gắn trên cổng uplink `SW1 Gi0/24`.',
    hints: [
      'Tầng 1: Soi phần `Joined group address(es)` trên R1 và nhìn `description` + chính sách RA Guard gắn trên `SW1 Gi0/24`.',
      'Tầng 2: (1) R1 chưa tham gia `FF02::2` vì thiếu `ipv6 unicast-routing` nên R1 căn bản chưa hề phát gói Router Advertisement; (2) Trên SW1, chính sách `HOST_POLICY` (`device-role host` — chặn mọi gói RA) lại gắn nhầm lên cổng uplink `Gi0/24` nối tới Router thật R1!',
      'Tầng 3: Bật `ipv6 unicast-routing` trên R1; trên SW1 gỡ `HOST_POLICY` khỏi uplink `Gi0/24` (hoặc tạo `ROUTER_POLICY` với `device-role router` gắn lên `Gi0/24`) và chỉ áp `HOST_POLICY` cho các cổng Access `Fa0/1–20`.',
    ],
    columnLegend: [
      { column: 'Joined group (thiếu FF02::2)', meaning: 'Router chưa bật `ipv6 unicast-routing`, không lắng nghe gói RS (`FF02::2`) và không phát RA.' },
      { column: 'device-role host', meaning: 'Chính sách RA Guard chặn tuyệt đối mọi gói ICMPv6 Router Advertisement đi vào cổng.' },
      { column: 'Gi0/24 (Uplink-to-R1)', meaning: 'Cổng nối trực tiếp Router hợp pháp — gắn `device-role host` lên đây sẽ tự tay bóp chết SLAAC toàn mạng!' },
    ],
    rootCause:
      'Hai lỗi chồng nhau phá hủy hoàn toàn cơ chế IPv6 SLAAC: (1) Trên R1 chưa chạy `ipv6 unicast-routing` (bằng chứng là thiếu nhóm `FF02::2`) nên R1 không gửi gói Router Advertisement và không định tuyến IPv6; (2) Trên SW1, chính sách RA Guard `HOST_POLICY` (`device-role host`) bị gắn nhầm lên cổng Uplink `Gi0/24` nối tới R1 — dù R1 có phát RA thì SW1 cũng lập tức drop sạch!',
    fixCommands: `! 1. Trên R1 — bật định tuyến IPv6 toàn cục để R1 gửi gói Router Advertisement:
R1(config)# ipv6 unicast-routing
R1(config)# end

! 2. Trên SW1 — gỡ HOST_POLICY khỏi cổng Uplink Gi0/24 và gắn ROUTER_POLICY (cho phép RA hợp lệ):
SW1(config)# ipv6 nd raguard policy ROUTER_POLICY
SW1(config-nd-raguard)# device-role router
SW1(config-nd-raguard)# exit
SW1(config)# interface gigabitEthernet 0/24
SW1(config-if)# no ipv6 nd raguard attach-policy HOST_POLICY
SW1(config-if)# ipv6 nd raguard attach-policy ROUTER_POLICY
SW1(config-if)# end`,
    verificationCommand: 'R1# show ipv6 interface g0/0 | include FF02::2 && SW1# show ipv6 nd raguard policy',
  },
  {
    id: 'ts-mf-5',
    objectiveCode: '3.4',
    domainId: 'domain-3',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    tier: 6,
    relatedScenarioId: 'd3-hsrp-failover',
    title: '[NOC Multi-Fault #5] Đường đi bất tối ưu vì lệch cặp HSRP Active và STP Root Bridge + thiếu Preempt',
    scenario:
      'Mạng Campus có 2 Multilayer Switch phân phối `DSW1` (10.10.10.2) và `DSW2` (10.10.10.3) chạy HSRP nhóm 10 cho VIP `10.10.10.1` (VLAN 10). Sau sự cố bảo trì nguồn `DSW1`, đội giám sát phát hiện lưu lượng VLAN 10 bị nghẽn gấp đôi trên đường Trunk ngang giữa DSW1 ↔ DSW2 và `DSW1` không tự lấy lại quyền Active.',
    commandUsed: 'show standby brief & show spanning-tree vlan 10 (trên DSW1 và DSW2)',
    showOutput: `DSW1# show standby brief
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl10        10   110   Standby 10.10.10.3      local           10.10.10.1

DSW1# show spanning-tree vlan 10 | include Root ID|Priority|Address|This bridge
  Root ID    Priority    24586
             Address     aabb.cc00.1111
             This bridge is the root

DSW2# show standby brief
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl10        10   100   Active  local           10.10.10.2      10.10.10.1`,
    questionPrompt:
      'Phân tích vì sao hiện tại gói tin VLAN 10 phải đi vòng qua Trunk ngang DSW1 ↔ DSW2 (lệch thiết kế HSRP Active / STP Root), đồng thời chỉ rõ thiếu sót cấu hình trên DSW1 khiến mạng không tự tối ưu lại sau bảo trì.',
    hint: 'Đối chiếu xem thiết bị nào đang là STP Root Bridge cho VLAN 10 và thiết bị nào đang là HSRP Active, đồng thời nhìn cột `P` trên DSW1.',
    hints: [
      'Tầng 1: Xác định ai đang giữ vai trò `This bridge is the root` trong Rapid PVST+ và ai đang ở `State: Active` trong HSRP.',
      'Tầng 2: `DSW1` đang là STP Root Bridge VLAN 10 (mọi Access Switch đẩy khung L2 về DSW1), nhưng `DSW2` lại đang giữ HSRP Active! Nguyên nhân là `DSW1` dù có `Pri 110` vẫn kẹt ở `Standby` vì thiếu cột `P` (`preempt`).',
      'Tầng 3: Theo chuẩn thiết kế Campus Cisco, HSRP Active và STP Root Bridge cho cùng một VLAN PHẢI nằm trên CÙNG MỘT thiết bị (`DSW1`). Bật `standby 10 preempt` (kèm `standby 10 preempt delay minimum 30` để đợi STP/OSPF hội tụ) trên `DSW1 interface vlan 10` (và trên cả `DSW2` làm dự phòng).',
    ],
    columnLegend: [
      { column: 'This bridge is the root', meaning: 'DSW1 đang là STP Root Bridge cho VLAN 10 — mọi Switch Access đẩy lưu lượng L2 lên DSW1 trước.' },
      { column: 'DSW1: Pri 110, P trống, Standby', meaning: 'DSW1 có ưu tiên cao hơn nhưng thiếu `preempt` nên sau khi reboot không chiếm lại được vai trò Active.' },
      { column: 'DSW2: Pri 100, Active', meaning: 'DSW2 đang xử lý VIP `10.10.10.1`, buộc khung tin từ Access → DSW1 (STP Root) → đi ngang Trunk sang DSW2 (HSRP Active) gây nghẽn chéo.' },
    ],
    rootCause:
      'Mất đồng bộ kiến trúc Layer 2/Layer 3 (STP Root ≠ HSRP Active): `DSW1` là STP Root Bridge VLAN 10 (Priority 24576 + 10 = 24586) nên toàn bộ Switch tầng dưới đẩy khung hướng lên `DSW1`, nhưng `DSW2` lại đang làm HSRP Active, ép lưu lượng phải chạy thêm một chặng qua Trunk ngang giữa hai Distribution Switch. Nguyên nhân trực tiếp là `DSW1` thiếu lệnh `standby 10 preempt` nên sau bảo trì không tự lấy lại quyền Active dù Priority = 110 > 100.',
    fixCommands: `DSW1(config)# interface vlan 10
DSW1(config-if)# standby 10 preempt
DSW1(config-if)# standby 10 preempt delay minimum 30
DSW1(config-if)# end
! (Khuyến nghị cấu hình thêm standby 10 track để hạ Priority xuống < 100 nếu uplink WAN của DSW1 bị đứt)`,
    verificationCommand: 'DSW1# show standby brief (kỳ vọng P = P, State = Active — đồng nhất với STP Root Bridge)',
  },
  {
    id: 'ts-mf-6',
    objectiveCode: '5.4',
    domainId: 'domain-5',
    lessonSlug: '5-4-giam-sat-mang-voi-snmp',
    tier: 6,
    relatedScenarioId: 'd5-netops-mgmt',
    title: '[NOC Multi-Fault #6] Hệ thống giám sát mất dữ liệu SNMPv3, thiếu log OSPF và lệch giờ đối soát sự cố',
    scenario:
      'Máy chủ giám sát NMS (`10.99.99.50`) báo 3 cảnh báo cùng lúc từ Router biên `R1`: (1) Polling SNMPv3 bằng tài khoản `nms_ops` (NMS cấu hình `authPriv: SHA + AES-128`) bị từ chối; (2) Khi cổng OSPF nhấp nháy, Syslog Server không nhận được `%OSPF-5-ADJCHG`; (3) Thời gian các dòng log trên R1 lệch tới 6 năm so với NMS gây khó đối soát sự cố.',
    commandUsed: 'show snmp user, show logging & show clock (trên R1)',
    showOutput: `R1# show snmp user
User name: nms_ops
Engine ID: 800000090300AABBCC001000
Authentication Protocol: SHA
Privacy Protocol: None
Group-name: NMS_RO_GRP

R1# show logging | include Trap|Logging to
    Trap logging: level errors, 14 message lines logged
        Logging to 10.99.99.50  (udp port 514, link up), 14 message lines logged

R1# show clock
*00:18:42.115 UTC Mon Mar 1 2021`,
    questionPrompt:
      'Xác định ĐẦY ĐỦ 3 nguyên nhân gốc rễ từ 3 lệnh kiểm tra trên và viết bộ lệnh khắc phục hoàn chỉnh trên R1.',
    hint: 'Kiểm tra `Privacy Protocol` của user SNMPv3, ngưỡng `Trap logging: level errors` so với `%OSPF-5-ADJCHG`, và dấu `*` + năm 2021 ở `show clock`.',
    hints: [
      'Tầng 1: Đối chiếu từng lệnh một: `show snmp user` (Auth/Priv), `show logging` (Trap level) và `show clock` (dấu `*` + mốc ngày giờ).',
      'Tầng 2: (1) User `nms_ops` có `Privacy Protocol: None` (chỉ mới là `authNoPriv`), không khớp yêu cầu `authPriv` AES-128 của NMS; (2) `Trap logging: level errors` (mức 3) chặn mất `%OSPF-5-ADJCHG` (mức 5 — Notifications); (3) Dấu `*` ở `show clock` chứng tỏ R1 chưa đồng bộ NTP.',
      'Tầng 3: Cập nhật group `v3 priv` + user `nms_ops` với `auth sha ... priv aes 128 ...`, đổi `logging trap notifications` (mức 5) kèm `service timestamps log datetime msec`, và trỏ `ntp server 10.99.99.50`.',
    ],
    columnLegend: [
      { column: 'Privacy Protocol: None', meaning: 'Tài khoản SNMPv3 chỉ bật xác thực (`authNoPriv`), thiếu mã hóa AES nên không khớp phiên `authPriv` của NMS.' },
      { column: 'Trap logging: level errors', meaning: 'Ngưỡng mức 3 (0–3) lọc bỏ toàn bộ log mức 4 (Warnings) và mức 5 (`%OSPF-5-ADJCHG`).' },
      { column: '*00:18:42 ... Mar 1 2021', meaning: 'Tiền tố `*` cho biết đồng hồ hệ thống chưa được đồng bộ từ nguồn NTP tin cậy.' },
    ],
    rootCause:
      'Ba lỗi giám sát/vận hành cùng lúc: (1) SNMPv3 trên R1 cấu hình thiếu lớp Privacy (`Privacy Protocol: None` = `authNoPriv`) trong khi NMS yêu cầu `authPriv` (SHA + AES-128); (2) Syslog đang giới hạn `logging trap errors` (mức 3) nên bỏ qua `%OSPF-5-ADJCHG` (mức 5 — Notifications); (3) R1 thiếu đồng bộ NTP (dấu `*` trong `show clock`, năm 2021) làm sai lệch hoàn toàn mốc thời gian đối soát sự cố.',
    fixCommands: `! 1. Nâng cấp SNMPv3 lên chuẩn authPriv (SHA + AES-128):
R1(config)# snmp-server group NMS_RO_GRP v3 priv
R1(config)# snmp-server user nms_ops NMS_RO_GRP v3 auth sha AuthKey!2027 priv aes 128 PrivKey!2027

! 2. Mở ngưỡng Syslog lên Notifications (0–5) và bật timestamp mili-giây:
R1(config)# logging trap notifications
R1(config)# service timestamps log datetime msec

! 3. Đồng bộ đồng hồ hệ thống qua NTP Server nội bộ:
R1(config)# ntp server 10.99.99.50
R1(config)# end`,
    verificationCommand: 'show snmp user && show logging | include Trap && show ntp status',
  },
];

/**
 * 4 new CLI Drills covering objectives previously missing CLI drills: 2.3, 2.4, 3.4, 4.4.
 */
export const EXTRA_CLI_DRILLS: CliDrill[] = [
  {
    id: 'cli-2-3',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    title: 'Bật LLDP toàn cục, khóa CDP/LLDP trên cổng WAN ra ISP (Gi0/1) và xác minh hàng xóm',
    promptMode: 'R1(config)#',
    requirements: [
      'Bật giao thức LLDP đa hãng trên toàn thiết bị (`lldp run`)',
      'Đi vào cổng WAN nối ra ISP: `GigabitEthernet0/1`',
      'Tắt CDP trên riêng cổng `Gi0/1` (`no cdp enable`) để tránh lộ thông tin thiết bị ra ngoài',
      'Tắt cả chiều phát lẫn chiều thu LLDP trên cổng `Gi0/1` (`no lldp transmit` và `no lldp receive`)',
      'Chạy lệnh xem chi tiết hàng xóm LLDP từ ngay mode cấu hình (`do show lldp neighbors detail`)',
    ],
    expectedLines: [
      'lldp run',
      'interface gigabitEthernet 0/1',
      'no cdp enable',
      'no lldp transmit',
      'no lldp receive',
      'do show lldp neighbors detail',
    ],
    acceptableAliases: {
      'interface gigabitEthernet 0/1': [
        'int g0/1',
        'int gi0/1',
        'interface g0/1',
        'interface gi0/1',
        'interface gigabitethernet0/1',
      ],
      'do show lldp neighbors detail': [
        'do sh lldp nei det',
        'do sh lldp neighbors detail',
        'do show lldp nei detail',
      ],
    },
    explanation:
      'Trên Cisco IOS XE, CDP bật sẵn còn LLDP tắt sẵn (`lldp run`). Ở cổng biên hướng ra ISP hoặc cổng không tin cậy, cần tắt riêng trên interface (`no cdp enable`, `no lldp transmit`, `no lldp receive`) để không làm mất CDP/LLDP ở mạng LAN nội bộ.',
  },
  {
    id: 'cli-2-4',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    title: 'Bộ lệnh chẩn đoán L2/L3 đầu-cuối (Show, ARP, Route, Log, Extended Ping & Traceroute)',
    promptMode: 'R1#',
    requirements: [
      'Kiểm tra nhanh trạng thái L1/L2 và IP toàn bộ cổng (`show ip interface brief`)',
      'Xem bảng ánh xạ IP ↔ MAC ở Layer 2/3 (`show ip arp`)',
      'Kiểm tra bảng định tuyến (`show ip route`) và nhật ký sự kiện thiết bị (`show logging`)',
      'Chạy Extended Ping tới máy chủ `10.20.0.10` ép nguồn từ cổng LAN `gigabitEthernet 0/0`',
      'Chạy `traceroute 10.20.0.10` để xác định từng chặng Router dọc đường',
    ],
    expectedLines: [
      'show ip interface brief',
      'show ip arp',
      'show ip route',
      'show logging',
      'ping 10.20.0.10 source gigabitEthernet 0/0',
      'traceroute 10.20.0.10',
    ],
    acceptableAliases: {
      'show ip interface brief': ['sh ip int br', 'sh ip int brief', 'show ip int br'],
      'show ip arp': ['sh ip arp', 'show arp', 'sh arp'],
      'show ip route': ['sh ip route', 'sh ip ro'],
      'show logging': ['sh log', 'sh logging', 'show log'],
      'ping 10.20.0.10 source gigabitEthernet 0/0': [
        'ping 10.20.0.10 source g0/0',
        'ping 10.20.0.10 source gi0/0',
        'ping 10.20.0.10 source gigabitethernet0/0',
      ],
      'traceroute 10.20.0.10': ['trace 10.20.0.10'],
    },
    explanation:
      'Đây là chuỗi lệnh vàng xử lý mọi ticket kết nối L2/L3: kiểm cổng → kiểm ARP → kiểm tuyến → đọc Log → dùng Extended Ping (`source`) để lộ lỗi định tuyến chiều về hoặc ACL.',
  },
  {
    id: 'cli-3-4',
    objectiveCode: '3.4',
    domainId: 'domain-3',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    title: 'Cấu hình HSRPv2 làm Active Gateway (Group 10, VIP 192.168.10.1, Priority 110, Preempt)',
    promptMode: 'R1(config)#',
    requirements: [
      'Đi vào cổng LAN `GigabitEthernet0/0`',
      'Chuyển sang phiên bản HSRPv2 (`standby version 2`, hỗ trợ 0–4095 nhóm & Virtual MAC `0000.0c9f.fXXX`)',
      'Khai báo Virtual IP Gateway `192.168.10.1` cho nhóm HSRP 10',
      'Đặt độ ưu tiên `110` (cao hơn mặc định 100) cho nhóm 10 để R1 thắng làm Active',
      'Bật cơ chế chủ động chiếm lại quyền Active (`standby 10 preempt`) sau khi bảo trì',
    ],
    expectedLines: [
      'interface gigabitEthernet 0/0',
      'standby version 2',
      'standby 10 ip 192.168.10.1',
      'standby 10 priority 110',
      'standby 10 preempt',
    ],
    acceptableAliases: {
      'interface gigabitEthernet 0/0': [
        'int g0/0',
        'int gi0/0',
        'interface g0/0',
        'interface gi0/0',
        'interface gigabitethernet0/0',
      ],
      'standby version 2': ['standby ver 2'],
      'standby 10 priority 110': ['standby 10 pri 110'],
      'standby 10 preempt': ['standby 10 pre'],
    },
    explanation:
      'HSRPv2 dùng địa chỉ Multicast `224.0.0.102` và Virtual MAC `0000.0c9f.f00a` (cho group 10 = 0x00a). Đừng quên `standby 10 preempt` vì HSRP mặc định tắt Preemption (khác với VRRP bật sẵn).',
  },
  {
    id: 'cli-4-4',
    objectiveCode: '4.4',
    domainId: 'domain-4',
    lessonSlug: '4-4-chan-doan-ban-ghi-dns',
    title: 'Cấu hình DNS Client, Domain Name, Name-Server và ánh xạ Host tĩnh trên Cisco IOS XE',
    promptMode: 'R1(config)#',
    requirements: [
      'Bật tính năng phân giải tên miền DNS trên Router (`ip domain lookup`)',
      'Đặt tên miền mặc định của tổ chức là `corp.local` (`ip domain name corp.local`)',
      'Trỏ máy chủ DNS ưu tiên `8.8.8.8` và dự phòng `1.1.1.1` (`ip name-server 8.8.8.8 1.1.1.1`)',
      'Tạo bản ghi host tĩnh cục bộ ánh xạ `web1.corp.local` tới IP `10.10.20.50` (`ip host web1.corp.local 10.10.20.50`)',
    ],
    expectedLines: [
      'ip domain lookup',
      'ip domain name corp.local',
      'ip name-server 8.8.8.8 1.1.1.1',
      'ip host web1.corp.local 10.10.20.50',
    ],
    acceptableAliases: {
      'ip domain lookup': ['ip domain-lookup'],
      'ip domain name corp.local': ['ip domain-name corp.local'],
    },
    explanation:
      'Khi kiểm tra phân giải DNS trực tiếp từ IOS XE (`ping web1.corp.local` hoặc `show hosts`), Router tra bảng `ip host` cục bộ trước rồi mới gửi truy vấn UDP 53 tới danh sách `ip name-server`.',
  },
];

/**
 * 75 brand-new high-yield SM-2 flashcards (52 base + 75 = 127 total)
 * evenly distributed across Stage 0 (8), Domain 1 (15), Domain 2 (13),
 * Domain 3 (12), Domain 4 (15), and Domain 5 (12).
 */
export const EXTRA_FLASHCARDS: FlashcardItem[] = [
  /* ===================== STAGE 0 (8 cards) ===================== */
  {
    id: 'fc-v2-01',
    objectiveCode: '0.1',
    domainId: 'stage-0',
    lessonSlug: '0-1-he-nhi-phan-thap-luc-phan',
    tag: '0.1 Nhị phân nhanh',
    front: 'Thuộc nhanh giá trị 8 trọng số bit trong 1 octet IPv4 và quy đổi 0x0A, 0x0F, 0xFE, 0xFF sang thập phân?',
    back: '• 8 trọng số: 128, 64, 32, 16, 8, 4, 2, 1 (tổng = 255).\n• 0x0A = 10 | 0x0F = 15 | 0xFE = 254 | 0xFF = 255.',
  },
  {
    id: 'fc-v2-02',
    objectiveCode: '0.2',
    domainId: 'stage-0',
    lessonSlug: '0-2-mo-hinh-osi-va-tcp-ip',
    tag: '0.2 TCP Handshake',
    front: 'Nêu 3 bước bắt tay TCP và ý nghĩa của cờ RST vs FIN khi đóng/từ chối kết nối?',
    back: '• 3-Way Handshake: Client gửi SYN → Server trả SYN, ACK → Client gửi ACK (ESTABLISHED).\n• FIN: đóng phiên êm ái 4 bước (graceful close).\n• RST: ngắt/từ chối ngay lập tức (thường thấy khi cổng đích không mở dịch vụ).',
  },
  {
    id: 'fc-v2-03',
    objectiveCode: '0.2',
    domainId: 'stage-0',
    lessonSlug: '0-2-mo-hinh-osi-va-tcp-ip',
    tag: '0.2 Well-Known Ports',
    front: 'Số cổng & giao thức của FTP, Telnet, SMTP, TFTP, HTTP, NTP và HTTPS?',
    back: '• FTP: TCP 20 (data) / 21 (control) · Telnet: TCP 23 · SMTP: TCP 25.\n• TFTP: UDP 69 · HTTP: TCP 80 · NTP: UDP 123 · HTTPS: TCP 443.',
  },
  {
    id: 'fc-v2-04',
    objectiveCode: '0.3',
    domainId: 'stage-0',
    lessonSlug: '0-3-ethernet-dia-chi-mac-va-arp',
    tag: '0.3 Ethernet Frame',
    front: 'Kích thước chuẩn của Ethernet Frame (không tính 802.1Q), MTU mặc định và 4 mã EtherType hay gặp?',
    back: '• Frame chuẩn: tối thiểu 64 byte (<64B = Runt), tối đa 1518 byte (MTU payload = 1500B; có 802.1Q thêm 4B = 1522B).\n• EtherType: 0x0800 (IPv4) · 0x0806 (ARP) · 0x86DD (IPv6) · 0x8100 (802.1Q).',
  },
  {
    id: 'fc-v2-05',
    objectiveCode: '0.4',
    domainId: 'stage-0',
    lessonSlug: '0-4-dia-chi-ip-va-default-gateway',
    tag: '0.4 Domain & TTL',
    front: 'Switch và Router phân tách Collision Domain / Broadcast Domain ra sao? Trường TTL trong IPv4 Header có tác dụng gì?',
    back: '• Switch: mỗi cổng = 1 Collision Domain; mỗi VLAN = 1 Broadcast Domain.\n• Router: mỗi cổng tách riêng cả Collision lẫn Broadcast Domain.\n• TTL (Time to Live): giảm 1 qua mỗi chặng Router; về 0 thì hủy gói để chống lặp vô hạn Layer 3.',
  },
  {
    id: 'fc-v2-06',
    objectiveCode: '0.5',
    domainId: 'stage-0',
    lessonSlug: '0-5-cap-mang-va-thiet-bi-mang',
    tag: '0.5 Pinout & Cable',
    front: 'Khi Auto-MDIX TẮT, quy tắc chọn Cáp thẳng (Straight-Through) vs Cáp chéo (Crossover) cho nhóm thiết bị mạng?',
    back: '• Nhóm MDI (phát chân 1-2, thu 3-6): PC, Router, Server, AP.\n• Nhóm MDI-X (thu 1-2, phát 3-6): Switch, Hub.\n• Khác nhóm → Cáp thẳng (PC↔Switch, Switch↔Router). Cùng nhóm → Cáp chéo (Switch↔Switch, Router↔Router, PC↔Router).',
  },
  {
    id: 'fc-v2-07',
    objectiveCode: '0.5',
    domainId: 'stage-0',
    lessonSlug: '0-5-cap-mang-va-thiet-bi-mang',
    tag: '0.5 Fiber Standards',
    front: 'Bước sóng và cự ly tối đa chuẩn của 1000BASE-SX (MMF) và 1000BASE-LX (SMF)?',
    back: '• 1000BASE-SX (MMF, LED/VCSEL): bước sóng 850 nm, tối đa 550 m (cáp OM2/3/4).\n• 1000BASE-LX (SMF, Laser): bước sóng 1310 nm, chuẩn IEEE tới 5 km (Cisco LX/LH tới 10 km).',
  },
  {
    id: 'fc-v2-08',
    objectiveCode: '0.6',
    domainId: 'stage-0',
    lessonSlug: '0-6-cach-doc-va-thao-tac-cisco-cli',
    tag: '0.6 IOS Memory',
    front: 'Vai trò 4 vùng nhớ ROM, Flash, NVRAM và RAM trên thiết bị Cisco IOS XE?',
    back: '• ROM: POST & Bootstrap (khởi động sơ khai).\n• Flash: lưu file ảnh hệ điều hành IOS XE (.bin).\n• NVRAM: lưu `startup-config` (không mất khi tắt điện).\n• RAM: lưu `running-config`, bảng định tuyến, bảng MAC/ARP (mất khi mất điện).',
  },

  /* ===================== DOMAIN 1 (15 cards) ===================== */
  {
    id: 'fc-v2-09',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    tag: '1.1 Error Counters',
    front: 'Phân biệt nhanh Runts, Giants, CRC Errors và Late Collisions trong `show interfaces`?',
    back: '• Runts: khung < 64 byte (thường do va chạm/duplex lỗi).\n• Giants: khung > 1518 byte (lệch MTU / thiếu 802.1Q).\n• CRC: hỏng checksum FCS (cáp nhiễu EMI, đầu bấm kém, đầu Full của Duplex Mismatch).\n• Late Collisions: va chạm sau 64 byte đầu (cáp > 100 m hoặc đầu Half của Duplex Mismatch).',
  },
  {
    id: 'fc-v2-10',
    objectiveCode: '1.1',
    domainId: 'domain-1',
    lessonSlug: '1-1-chan-doan-su-co-interface-va-cap',
    tag: '1.1 Port Status',
    front: 'Phân biệt 4 trạng thái trong `show interfaces status`: connected, notconnect, disabled và err-disabled?',
    back: '• connected: up/up bình thường.\n• notconnect: cổng đã bật nhưng chưa cắm cáp hoặc đứt L1/lệch tốc độ.\n• disabled: quản trị viên tự tắt bằng lệnh `shutdown`.\n• err-disabled: Switch tự khóa do vi phạm bảo vệ (BPDU Guard, Port Security, Storm Control).',
  },
  {
    id: 'fc-v2-11',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    tag: '1.2 Hypervisor vSwitch',
    front: 'So sánh 3 chế độ kết nối mạng vSwitch phổ biến cho máy ảo (VM): Bridged, NAT và Host-Only?',
    back: '• Bridged: nối thẳng ra NIC vật lý — VM nhận IP cùng LAN vật lý và truy cập 2 chiều như máy thật.\n• NAT: VM dùng IP riêng sau Host, ra được Internet nhưng ngoài LAN không gọi trực tiếp vào được (trừ khi port-forward).\n• Host-Only: cô lập hoàn toàn, chỉ giao tiếp giữa VM với Host.',
  },
  {
    id: 'fc-v2-12',
    objectiveCode: '1.2',
    domainId: 'domain-1',
    lessonSlug: '1-2-hypervisor-may-ao-va-container',
    tag: '1.2 Container vs VM',
    front: 'Cơ chế nhân Linux nào giúp các Container cô lập tiến trình/mạng nhưng vẫn chia sẻ chung Host OS Kernel?',
    back: '• Linux Namespaces (cô lập PID, network stack, filesystem) + cgroups (giới hạn CPU/RAM).\n• Do không phải khởi động Guest OS riêng, Container nhẹ tính bằng MB và khởi động trong mili-giây.',
  },
  {
    id: 'fc-v2-13',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    tag: '1.3 Subnet /24–/30',
    front: 'Số Usable Host và Magic Number (Block Size) của các prefix /25, /26, /27, /28, /29 và /30?',
    back: '• /25: block 128 → 126 host | /26: block 64 → 62 host | /27: block 32 → 30 host.\n• /28: block 16 → 14 host | /29: block 8 → 6 host | /30: block 4 → 2 host.',
  },
  {
    id: 'fc-v2-14',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    tag: '1.3 Special IPv4',
    front: 'Ba dải địa chỉ tài liệu RFC 5737 (dùng an toàn trong lab/AI prompt) và dải CGNAT RFC 6598 là gì?',
    back: '• RFC 5737 (TEST-NET): 192.0.2.0/24 · 198.51.100.0/24 · 203.0.113.0/24.\n• RFC 6598 (Shared Address Space / CGNAT của ISP): 100.64.0.0/10 (100.64.0.0 – 100.127.255.255).',
  },
  {
    id: 'fc-v2-15',
    objectiveCode: '1.3',
    domainId: 'domain-1',
    lessonSlug: '1-3-troubleshoot-ipv4-va-subnetting',
    tag: '1.3 /30 vs /31 P2P',
    front: 'Vì sao liên kết Point-to-Point giữa 2 Router thường dùng /30, và chuẩn RFC 3021 (/31) tiết kiệm IP như thế nào?',
    back: '• /30 (255.255.255.252) có 4 IP (trừ Network & Broadcast còn đúng 2 IP cho 2 đầu Router).\n• /31 (RFC 3021, 255.255.255.254) bỏ Network & Broadcast trên link P2P để dùng cả 2 IP — tiết kiệm 50% địa chỉ!',
  },
  {
    id: 'fc-v2-16',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    tag: '1.4 RFC 5952 Rules',
    front: '3 quy tắc rút gọn địa chỉ IPv6 chuẩn RFC 5952 để không bao giờ chọn nhầm đáp án thi?',
    back: '1. Bỏ các số 0 đứng ĐẦU mỗi hextet (`0010` → `10`; `0000` → `0`).\n2. Dùng `::` tối đa 1 lần cho chuỗi toàn 0 DÀI NHẤT (≥ 2 hextet, không nén 1 hextet lẻ).\n3. Nếu 2 chuỗi dài bằng nhau, nén chuỗi BÊN TRÁI trước; dùng chữ thường (`a-f`).',
  },
  {
    id: 'fc-v2-17',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    tag: '1.4 IPv6 Multicast',
    front: 'Ý nghĩa 5 địa chỉ Multicast IPv6 trọng tâm: FF02::1, FF02::2, FF02::5, FF02::6 và FF02::1:FFxx:xxxx?',
    back: '• FF02::1: All-Nodes · FF02::2: All-Routers.\n• FF02::5: All OSPFv3 Routers · FF02::6: All OSPFv3 DR/BDR.\n• FF02::1:FFxx:xxxx: Solicited-Node Multicast (ghép 24 bit cuối IPv6, dùng cho NDP thay ARP và DAD).',
  },
  {
    id: 'fc-v2-18',
    objectiveCode: '1.4',
    domainId: 'domain-1',
    lessonSlug: '1-4-troubleshoot-ipv6-va-eui-64',
    tag: '1.4 SLAAC vs DHCPv6',
    front: 'Phân biệt SLAAC thuần, Stateless DHCPv6 và Stateful DHCPv6 theo hai cờ M và O trong gói ICMPv6 Router Advertisement?',
    back: '• SLAAC thuần (M=0, O=0): Host tự tạo IPv6 /64 từ prefix trong RA + lấy Default Gateway là Link-Local của Router.\n• Stateless DHCPv6 (M=0, O=1): Tự tạo IP bằng SLAAC, hỏi DHCPv6 để lấy thêm DNS Server.\n• Stateful DHCPv6 (M=1): DHCPv6 Server cấp cả IPv6 lẫn DNS (Gateway vẫn lấy từ RA!).',
  },
  {
    id: 'fc-v2-19',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    tag: '1.5 Wi-Fi Bands & DFS',
    front: 'So sánh 3 băng tần Wi-Fi (2.4 GHz, 5 GHz, 6 GHz) và khái niệm DFS trên băng tần 5 GHz?',
    back: '• 2.4 GHz: xuyên tường tốt nhưng chỉ có 3 kênh sạch (1-6-11), rất dễ nhiễu.\n• 5 GHz: nhiều kênh không chồng lấn (20/40/80 MHz), ít nhiễu, tầm phủ hẹp hơn.\n• 6 GHz (Wi-Fi 6E/7): dải tần siêu rộng, bắt buộc WPA3.\n• DFS (Dynamic Frequency Selection): bắt AP ở kênh 52–144 (5 GHz) tự đổi kênh nếu phát hiện radar thời tiết/sân bay.',
  },
  {
    id: 'fc-v2-20',
    objectiveCode: '1.5',
    domainId: 'domain-1',
    lessonSlug: '1-5-nguyen-ly-mang-khong-day-wireless',
    tag: '1.5 RSSI & SNR',
    front: 'Công thức tính SNR, ngưỡng RSSI/SNR khuyến nghị cho VoIP Wi-Fi và sự khác nhau giữa CCI vs ACI?',
    back: '• SNR (dB) = RSSI (dBm) - Noise Floor (dBm). Mục tiêu VoIP: RSSI ≥ -67 dBm, SNR ≥ 25 dB.\n• CCI (cùng kênh): chờ nhau theo CSMA/CA (chậm nhưng ít hỏng frame).\n• ACI (kênh chồng lấn, vd 1 và 3): không hiểu nhau → phá hỏng frame liên tục, hại hơn CCI nhiều!',
  },
  {
    id: 'fc-v2-21',
    objectiveCode: '1.6',
    domainId: 'domain-1',
    lessonSlug: '1-6-troubleshoot-ket-noi-client-windows-macos-linux',
    tag: '1.6 Multi-OS CLI',
    front: 'Lệnh xóa cache DNS và lệnh kiểm tra Wi-Fi/socket trên Windows, Linux và macOS?',
    back: '• Windows: `ipconfig /flushdns` · `netsh wlan show interfaces` · `netstat -ano`.\n• Linux: `resolvectl flush-caches` · `nmcli dev wifi` · `ss -tulpn`.\n• macOS: `sudo dscacheutil -flushcache` · `networksetup -getinfo Wi-Fi` · `lsof -i`.',
  },
  {
    id: 'fc-v2-22',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    tag: '1.7 DHCP Timers',
    front: 'Hai mốc thời gian gia hạn hợp đồng thuê IP (T1 và T2) của DHCPv4 Client hoạt động như thế nào?',
    back: '• T1 (50% thời gian Lease — Renewal): Client gửi gói DHCP Request dạng UNICAST thẳng tới DHCP Server ban đầu.\n• T2 (87.5% thời gian Lease — Rebinding): Nếu không có hồi âm, Client gửi DHCP Request dạng BROADCAST hỏi mọi DHCP Server khác.',
  },
  {
    id: 'fc-v2-23',
    objectiveCode: '1.7',
    domainId: 'domain-1',
    lessonSlug: '1-7-troubleshoot-dhcpv4-ios',
    tag: '1.7 DHCP Relay & Debug',
    front: 'Khi bật `ip helper-address`, Router thay đổi trường nào trong gói DHCP Discover? Hai lệnh kiểm tra cấp IP & xung đột trên IOS?',
    back: '• Router đổi Dst IP từ `255.255.255.255` thành Unicast IP của DHCP Server, và điền IP cổng LAN nhận gói vào trường `giaddr` để Server biết chọn đúng Scope/Pool.\n• Kiểm tra: `show ip dhcp binding` và `show ip dhcp conflict`.',
  },

  /* ===================== DOMAIN 2 (13 cards) ===================== */
  {
    id: 'fc-v2-24',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    tag: '2.1 Native VLAN',
    front: 'Nguyên tắc Native VLAN trên đường Trunk 802.1Q và hậu quả nếu hai đầu Switch đặt khác Native VLAN?',
    back: '• Native VLAN (mặc định VLAN 1) là VLAN duy nhất gửi khung KHÔNG gắn thẻ 802.1Q (untagged).\n• Lệch Native VLAN làm lưu lượng nhảy nhầm VLAN (VLAN hopping/cross-connect), báo `%CDP-4-NATIVE_VLAN_MISMATCH` và có thể làm STP chặn cổng.',
  },
  {
    id: 'fc-v2-25',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    tag: '2.1 LACP Rules',
    front: '5 thông số bắt buộc khớp trên tất cả cổng thành viên của một LACP EtherChannel và số cổng tối đa LACP hỗ trợ?',
    back: '• 5 thông số: (1) Speed, (2) Duplex, (3) Access vs Trunk mode, (4) Access VLAN hoặc Trunk Native VLAN, (5) Danh sách Allowed VLANs.\n• LACP (802.3ad/802.1AX): tối đa 8 cổng active cùng lúc (+ 8 cổng standby = 16 cổng cấu hình).',
  },
  {
    id: 'fc-v2-26',
    objectiveCode: '2.1',
    domainId: 'domain-2',
    lessonSlug: '2-1-ket-noi-ha-tang-switching-trunk-lacp-svi',
    tag: '2.1 MLS Routing',
    front: 'Trên Multilayer Switch (L3 Switch), cần bật lệnh toàn cục nào để định tuyến giữa các SVI (`interface vlan`) và lệnh nào tạo Layer 3 Port-Channel?',
    back: '• Bật định tuyến giữa các SVI: `ip routing` (ở Global Config Mode).\n• L3 EtherChannel: gõ `no switchport` trên cả các cổng vật lý lẫn `interface port-channel <n>`, sau đó gán IP trên `port-channel <n>` (cờ `RU`).',
  },
  {
    id: 'fc-v2-27',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    tag: '2.2 PoE Power',
    front: 'Phân biệt công suất cấp tại Switch (PSE) và công suất thực nhận tại thiết bị đầu cuối (PD) của 802.3af, 802.3at và 802.3bt?',
    back: '• 802.3af (PoE, Type 1): PSE 15.4 W → PD 12.95 W.\n• 802.3at (PoE+, Type 2): PSE 30.0 W → PD 25.5 W.\n• 802.3bt (4PPoE): Type 3 (PSE 60 W → PD 51 W) · Type 4 (PSE 90 W → PD 71.3 W).',
  },
  {
    id: 'fc-v2-28',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    tag: '2.2 Voice VLAN',
    front: 'Trên cổng cắm Cisco IP Phone nối tiếp ra PC, điện thoại học được Voice VLAN ID nhờ giao thức nào và lưu lượng nào có thẻ 802.1Q?',
    back: '• IP Phone học Voice VLAN qua CDP (Cisco) hoặc LLDP-MED (chuẩn mở).\n• Khung thoại từ IP Phone gửi TAGGED 802.1Q (Voice VLAN); khung dữ liệu từ PC gửi UNTAGGED (Access VLAN).',
  },
  {
    id: 'fc-v2-29',
    objectiveCode: '2.2',
    domainId: 'domain-2',
    lessonSlug: '2-2-cau-hinh-cong-edge-host-vlan-poe-voip',
    tag: '2.2 Edge Port Profiles',
    front: 'Chọn nhanh cấu hình cổng Switch chuẩn (Access hay Trunk) cho: PC/Printer, Lightweight AP (Local Mode), Standalone AP nhiều SSID, và ESXi Hypervisor?',
    back: '• PC / Printer / IoT: Access port + PortFast.\n• Lightweight AP (Local Mode về WLC qua CAPWAP): Access port.\n• Standalone AP nhiều SSID: 802.1Q Trunk.\n• Virtualized Host (ESXi/KVM chạy nhiều VLAN): 802.1Q Trunk (+ LACP NIC teaming).',
  },
  {
    id: 'fc-v2-30',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    tag: '2.3 Discovery MACs',
    front: 'Địa chỉ MAC Multicast Layer 2 của CDP và LLDP là gì? Tại sao CDP/LLDP không đi qua được Router sang subnet khác?',
    back: '• CDP: `0100.0ccc.cccc` · LLDP: `0180.c200.000e`.\n• Cả hai là giao thức khám phá Layer 2 liên kết trực tiếp (link-local), Router/Switch luôn dừng xử lý tại chỗ và không bao giờ chuyển tiếp sang liên kết kế tiếp.',
  },
  {
    id: 'fc-v2-31',
    objectiveCode: '2.3',
    domainId: 'domain-2',
    lessonSlug: '2-3-xac-thuc-so-do-mang-cdp-va-lldp',
    tag: '2.3 Capability Codes',
    front: 'Ý nghĩa các ký tự cột Capability trong `show cdp neighbors`: R, S, B, H, I, P?',
    back: '• R = Router · S = Switch · B = Source Route Bridge.\n• H = Host · I = IGMP · P = Phone (IP Phone).\n(Ví dụ: `R S I` cho biết thiết bị là Multilayer Switch L3!).',
  },
  {
    id: 'fc-v2-32',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    tag: '2.4 Traceroute',
    front: 'Lệnh `traceroute` trên Cisco IOS dùng giao thức gì và các ký hiệu `*`, `!H`, `!N`, `!A` nghĩa là gì?',
    back: '• IOS `traceroute` gửi gói UDP tới cổng 33434+ với TTL tăng dần (1, 2, 3...) để nhận ICMP Time Exceeded từ từng Router.\n• `*` = timeout | `!H` = Host Unreachable | `!N` = Network Unreachable | `!A` = Administratively Prohibited (bị ACL/Firewall chặn!).',
  },
  {
    id: 'fc-v2-33',
    objectiveCode: '2.4',
    domainId: 'domain-2',
    lessonSlug: '2-4-troubleshoot-ket-noi-l2-l3-va-packet-capture',
    tag: '2.4 PCAP Diagnosis',
    front: 'Khi xem Wireshark PCAP, phân biệt nhanh nguyên nhân giữa: (1) chỉ thấy `[SYN]` lặp lại vs (2) `[SYN]` nhận ngay `[RST, ACK]`?',
    back: '• Chỉ thấy `[SYN]` lặp lại (Retransmission): Firewall/ACL âm thầm drop gói, hoặc mất đường định tuyến đi/về.\n• Nhận ngay `[RST, ACK]` từ Server: đường mạng L1–L3 thông suốt hai chiều, nhưng cổng TCP đích đang đóng (dịch vụ chưa bật) hoặc bị từ chối chủ động.',
  },
  {
    id: 'fc-v2-34',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    tag: '2.5 STP Costs & BID',
    front: 'Bước nhảy hợp lệ của STP Priority và bảng chi phí cổng (Short Path Cost) cho 10M, 100M, 1G và 10G?',
    back: '• Priority phải là bội số của 4096 (0, 4096, 8192... mặc định 32768); BID = Priority + VLAN ID (Extended System ID) + MAC.\n• STP Cost (IEEE chuẩn cũ hay hỏi thi): 10 Mbps = 100 · 100 Mbps = 19 · 1 Gbps = 4 · 10 Gbps = 2.',
  },
  {
    id: 'fc-v2-35',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    tag: '2.5 STP Tie-Breakers',
    front: '4 bước phân thắng bại (tie-breakers) khi một Non-Root Switch chọn Root Port (RP)?',
    back: '1. Tổng Root Path Cost thấp nhất.\n2. Sender Bridge ID (Priority + MAC của Switch đầu bên kia) thấp nhất.\n3. Sender Port Priority.Port ID (cổng đầu bên kia, mặc định 128.x) thấp nhất.\n4. Local Port ID thấp nhất.',
  },
  {
    id: 'fc-v2-36',
    objectiveCode: '2.5',
    domainId: 'domain-2',
    lessonSlug: '2-5-rapid-pvst-spanning-tree-va-bao-ve',
    tag: '2.5 RSTP Roles & Recovery',
    front: '4 vai trò cổng trong Rapid PVST+ (802.1w) và lệnh cho phép cổng tự khôi phục sau khi bị BPDU Guard khóa?',
    back: '• 4 vai trò: Root Port (Forwarding), Designated Port (Forwarding), Alternate Port (dự phòng cho Root Port — Discarding), Backup Port (dự phòng cho DP trên cùng phân đoạn — Discarding).\n• Tự khôi phục err-disabled: `errdisable recovery cause bpduguard` (mặc định chờ 300s).',
  },

  /* ===================== DOMAIN 3 (12 cards) ===================== */
  {
    id: 'fc-v2-37',
    objectiveCode: '3.1',
    domainId: 'domain-3',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    tag: '3.1 Route Codes',
    front: 'Trong `show ip route`, tuyến mang ký hiệu `C` và `L` khác nhau điểm nào? Ý nghĩa của `S*` và `O IA`?',
    back: '• `C` (Connected): toàn bộ subnet gắn trực tiếp vào cổng (vd `192.168.10.0/24`).\n• `L` (Local): đúng 1 địa chỉ IP host `/32` của chính cổng Router (`192.168.10.1/32`).\n• `S*`: Static Candidate Default (`0.0.0.0/0`).\n• `O IA`: tuyến OSPF liên vùng (Inter-Area).',
  },
  {
    id: 'fc-v2-38',
    objectiveCode: '3.1',
    domainId: 'domain-3',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    tag: '3.1 ECMP & CEF',
    front: 'Điều kiện để Router thực hiện cân bằng tải ECMP (Equal-Cost Multi-Path) và sự khác biệt giữa RIB với FIB (CEF)?',
    back: '• ECMP: cùng 1 giao thức định tuyến học CÙNG 1 prefix qua nhiều Next-Hop có Metric BẰNG NHAU (mặc định IOS cài tối đa 4 tuyến song song).\n• RIB (`show ip route`): bảng điều khiển ở Control Plane; FIB (`show ip cef`): bảng tra phần cứng tối ưu ở Data Plane.',
  },
  {
    id: 'fc-v2-39',
    objectiveCode: '3.1',
    domainId: 'domain-3',
    lessonSlug: '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric',
    tag: '3.1 AD vs Metric',
    front: 'Phân biệt vai trò của Administrative Distance (AD) và Metric trong quá trình xây dựng bảng định tuyến?',
    back: '• AD so sánh độ tin cậy GIỮA CÁC GIAO THỨC KHÁC NHAU khi cùng học 1 prefix (số nhỏ hơn thắng).\n• Metric so sánh độ tốt của nhiều đường đi TRONG CÙNG MỘT GIAO THỨC định tuyến (vd OSPF dùng Cost — số nhỏ hơn thắng).',
  },
  {
    id: 'fc-v2-40',
    objectiveCode: '3.2',
    domainId: 'domain-3',
    lessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
    tag: '3.2 Exit Interface Trap',
    front: 'Vì sao trên cổng Ethernet đa truy cập không nên cấu hình Static Route chỉ ghi mỗi Exit Interface (`ip route 10.0.0.0 255.0.0.0 g0/1`)?',
    back: '• Router sẽ tưởng mọi IP trong dải đích đều nối trực tiếp trên cổng G0/1 và phát ARP Request cho TỪNG IP đích → tốn RAM ARP table và phụ thuộc Proxy ARP (mặc định tắt là rớt gói!).\n• Luôn chỉ rõ Next-Hop IP (hoặc Fully Specified: cả Exit Interface lẫn Next-Hop IP).',
  },
  {
    id: 'fc-v2-41',
    objectiveCode: '3.2',
    domainId: 'domain-3',
    lessonSlug: '3-2-troubleshoot-dinh-tuyen-tinh-ipv4-ipv6',
    tag: '3.2 IPv6 Static & Floating',
    front: 'Cú pháp chính xác của IPv6 Default Route, IPv6 Host Route và IPv6 Floating Static Route dự phòng cho OSPFv3?',
    back: '• Default: `ipv6 route ::/0 2001:db8:1::2`\n• Host (/128): `ipv6 route 2001:db8:99::5/128 2001:db8:1::2`\n• Floating Static (AD 120 > OSPF 110): `ipv6 route 2001:db8:20::/64 g0/1 fe80::2 120`.',
  },
  {
    id: 'fc-v2-42',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    tag: '3.3 OSPF Cost Tuning',
    front: 'Công thức tính OSPF Cost mặc định là gì? Vì sao trên mạng 1 Gbps / 10 Gbps bắt buộc chỉnh `auto-cost reference-bandwidth`?',
    back: '• `Cost = Reference BW / Interface BW` (làm tròn xuống, tối thiểu = 1).\n• Ref BW mặc định = 100 Mbps → cả FastEthernet (100M), Gigabit (1G) và 10G đều có Cost = 1! Phải đặt `auto-cost reference-bandwidth 10000` (10 Gbps) đồng bộ trên MỌI Router OSPF.',
  },
  {
    id: 'fc-v2-43',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    tag: '3.3 OSPF States',
    front: 'Đọc đúng thứ tự 7 trạng thái OSPF Neighbor và giải thích khi nào trạng thái `2-WAY` là hoàn toàn BÌNH THƯỜNG?',
    back: '• 7 trạng thái: `Down → Init → 2-Way → ExStart → Exchange → Loading → Full`.\n• `2-WAY/DROTHER` hoàn toàn bình thường giữa hai Router cùng là DROTHER trên mạng Broadcast (chúng chỉ lên `FULL` với DR và BDR!).',
  },
  {
    id: 'fc-v2-44',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    tag: '3.3 OSPF Adjacency',
    front: 'Liệt kê các điều kiện BẮT BUỘC khớp để 2 Router lên `FULL` OSPF và 2 thông số KHÔNG cần khớp?',
    back: '• Phải khớp: Area ID, cùng Subnet/Mask, Hello & Dead timer, MTU (lệch → kẹt ExStart), Router ID phải KHÁC nhau, Authentication, Stub flag.\n• KHÔNG cần khớp: Process ID và OSPF Cost/Bandwidth.',
  },
  {
    id: 'fc-v2-45',
    objectiveCode: '3.3',
    domainId: 'domain-3',
    lessonSlug: '3-3-cau-hinh-single-area-ospfv2-va-ospfv3',
    tag: '3.3 OSPFv3 IPv6',
    front: 'Nêu 4 điểm khác biệt cấu hình/vận hành nổi bật của OSPFv3 (IPv6) so với OSPFv2 (IPv4)?',
    back: '1. Kích hoạt trực tiếp trên cổng bằng `ipv6 ospf <pid> area <id>` (không dùng lệnh `network`).\n2. Dùng Link-Local (`FE80::`) làm Next-Hop và nguồn gói Hello.\n3. Multicast `FF02::5` / `FF02::6`.\n4. Nếu Router thuần IPv6 không có IPv4 nào, bắt buộc đặt tay 32-bit `router-id`.',
  },
  {
    id: 'fc-v2-46',
    objectiveCode: '3.4',
    domainId: 'domain-3',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    tag: '3.4 HSRP States',
    front: 'Thứ tự 6 trạng thái của HSRP, cổng UDP sử dụng và độ ưu tiên mặc định?',
    back: '• 6 trạng thái: `Initial → Learn → Listen → Speak → Standby → Active`.\n• Giao thức/Port: UDP 1985 (HSRPv1: `224.0.0.2`, HSRPv2: `224.0.0.102`).\n• Priority mặc định = `100` (cao hơn thắng; hòa thì IP vật lý cao nhất thắng).',
  },
  {
    id: 'fc-v2-47',
    objectiveCode: '3.4',
    domainId: 'domain-3',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    tag: '3.4 VRRP Specifics',
    front: 'Điểm đặc biệt của VRRP về IP thật trùng VIP, IP Protocol Number, số Priority và Preemption?',
    back: '• VRRP cho phép VIP trùng với IP vật lý của Master Router (IP Address Owner tự mang Priority 255).\n• Chạy trực tiếp trên IP Protocol 112 (Multicast `224.0.0.18`), Advertisement 1s.\n• Priority mặc định 100 (cấu hình 1–254), Preemption mặc định BẬT sẵn.',
  },
  {
    id: 'fc-v2-48',
    objectiveCode: '3.4',
    domainId: 'domain-3',
    lessonSlug: '3-4-fhrp-hsrp-va-vrrp',
    tag: '3.4 HSRP Tracking',
    front: 'Khi cổng WAN của HSRP Active Router bị đứt nhưng cổng LAN vẫn UP, làm sao để HSRP tự động chuyển vai trò Active sang Standby Router?',
    back: '• Dùng Object Tracking: `track 1 interface Gi0/1 line-protocol` + `standby 10 track 1 decrement 20` (phải trừ đủ để Priority thấp hơn Standby!).\n• Bắt buộc bật `standby 10 preempt` trên Router Standby để nó chủ động nhận quyền Active.',
  },

  /* ===================== DOMAIN 4 (15 cards) ===================== */
  {
    id: 'fc-v2-49',
    objectiveCode: '4.1',
    domainId: 'domain-4',
    lessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
    tag: '4.1 SSHv2 Checklist',
    front: '6 bước cấu hình bắt buộc để bật quản trị SSHv2 an toàn trên thiết bị Cisco IOS XE?',
    back: '1. `hostname` khác mặc định + `ip domain name <domain>`.\n2. `crypto key generate rsa modulus 2048`.\n3. `ip ssh version 2`.\n4. `username <user> privilege 15 secret <pass>`.\n5. Vào `line vty 0 15`: `transport input ssh` và `login local`.',
  },
  {
    id: 'fc-v2-50',
    objectiveCode: '4.1',
    domainId: 'domain-4',
    lessonSlug: '4-1-local-user-va-aaa-tacacs-radius',
    tag: '4.1 Password Types',
    front: 'Phân biệt nhanh mã loại mật khẩu Type 0, Type 7, Type 5, Type 8 và Type 9 trên Cisco IOS XE?',
    back: '• Type 0: chữ rõ (plaintext) · Type 7 (`service password-encryption`): mã hóa Vigenère cực yếu, giải ngược tức thì.\n• Type 5: băm MD5 (cũ) · Type 8: PBKDF2-SHA256 · Type 9: scrypt (mạnh nhất, khuyên dùng với `algorithm-type scrypt secret`).',
  },
  {
    id: 'fc-v2-51',
    objectiveCode: '4.2',
    domainId: 'domain-4',
    lessonSlug: '4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp',
    tag: '4.2 File Transfer',
    front: 'So sánh nhanh 4 giao thức truyền file TFTP, FTP, SCP và SFTP về bảo mật và cổng mạng?',
    back: '• TFTP: UDP 69, không mã hóa, không xác thực.\n• FTP: TCP 20/21, truyền mật khẩu & dữ liệu chữ rõ.\n• SCP: TCP 22 (qua SSH), mã hóa mạnh, sao chép file nhanh.\n• SFTP: TCP 22 (SSH subsystem), mã hóa mạnh + hỗ trợ duyệt/xóa/tiếp tục file (resume).',
  },
  {
    id: 'fc-v2-52',
    objectiveCode: '4.2',
    domainId: 'domain-4',
    lessonSlug: '4-2-quan-ly-file-cau-hinh-va-ios-voi-sftp-scp',
    tag: '4.2 IOS SCP Server',
    front: '3 điều kiện AAA bắt buộc để lệnh `ip scp server enable` trên Cisco IOS XE cho phép client đẩy/kéo file thành công?',
    back: '1. Bật `aaa new-model` và `aaa authentication login default local`.\n2. Bật `aaa authorization exec default local` (hay quên nhất!).\n3. Tài khoản đăng nhập phải có quyền `privilege 15`.',
  },
  {
    id: 'fc-v2-53',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    tag: '4.3 NAT Order',
    front: 'Thứ tự xử lý giữa Định tuyến (Routing) và Dịch địa chỉ (NAT) theo chiều Inside → Outside vs Outside → Inside?',
    back: '• Inside → Outside: kiểm tra Routing trước → dịch NAT sau (nhờ thế Router biết cổng ra là `outside`).\n• Outside → Inside: dịch NAT trước (đổi Inside Global → Inside Local) → tra bảng Routing tới máy nội bộ sau!',
  },
  {
    id: 'fc-v2-54',
    objectiveCode: '4.3',
    domainId: 'domain-4',
    lessonSlug: '4-3-cau-hinh-nat-pat-ios-xe',
    tag: '4.3 NAT Debug',
    front: 'Hai lệnh xem bảng NAT / thống kê NAT và lệnh xóa sạch các phiên dịch NAT động đang tồn tại?',
    back: '• `show ip nat translations`: xem từng dòng ánh xạ Inside/Outside Local/Global.\n• `show ip nat statistics`: kiểm tra đúng cổng inside/outside, Hits/Misses, tỷ lệ dùng Pool.\n• Xóa bảng dịch động: `clear ip nat translation *` (không xóa Static NAT).',
  },
  {
    id: 'fc-v2-55',
    objectiveCode: '4.4',
    domainId: 'domain-4',
    lessonSlug: '4-4-chan-doan-ban-ghi-dns',
    tag: '4.4 DNS UDP vs TCP',
    front: 'Khi nào DNS sử dụng UDP port 53 và khi nào DNS chuyển sang dùng TCP port 53?',
    back: '• UDP 53: các truy vấn phân giải tên miền thông thường (nhanh, gọn nhẹ).\n• TCP 53: truyền đồng bộ vùng dữ liệu giữa DNS Server (Zone Transfer AXFR/IXFR) hoặc khi gói phản hồi lớn (vượt 512 byte / có chữ ký DNSSEC).',
  },
  {
    id: 'fc-v2-56',
    objectiveCode: '4.4',
    domainId: 'domain-4',
    lessonSlug: '4-4-chan-doan-ban-ghi-dns',
    tag: '4.4 DNS Error Codes',
    front: 'Phân biệt nhanh 4 mã trạng thái phản hồi DNS trong `dig`/`nslookup`: NOERROR, NXDOMAIN, SERVFAIL và REFUSED?',
    back: '• NOERROR: truy vấn hợp lệ (có thể trả về IP hoặc rỗng nếu không có loại bản ghi đó).\n• NXDOMAIN: tên miền hoàn toàn KHÔNG tồn tại.\n• SERVFAIL: máy chủ DNS gặp lỗi khi xử lý/DNSSEC hỏng/không hỏi được upstream.\n• REFUSED: máy chủ DNS từ chối truy vấn do chính sách ACL.',
  },
  {
    id: 'fc-v2-57',
    objectiveCode: '4.5',
    domainId: 'domain-4',
    lessonSlug: '4-5-ipsec-remote-access-va-site-to-site-vpn',
    tag: '4.5 IPsec Ports',
    front: 'Phân biệt vai trò của UDP 500, UDP 4500, IP Protocol 50 và IP Protocol 51 trong kiến trúc IPsec VPN?',
    back: '• UDP 500: IKEv1/IKEv2 thương lượng khóa & thiết lập SA.\n• UDP 4500: NAT Traversal (NAT-T — bọc ESP trong UDP khi đi qua thiết bị NAT).\n• IP Protocol 50: ESP (mã hóa + toàn vẹn).\n• IP Protocol 51: AH (chỉ toàn vẹn, không mã hóa, không đi qua NAT).',
  },
  {
    id: 'fc-v2-58',
    objectiveCode: '4.5',
    domainId: 'domain-4',
    lessonSlug: '4-5-ipsec-remote-access-va-site-to-site-vpn',
    tag: '4.5 VPN Types & Crypto',
    front: 'Phân biệt Site-to-Site VPN vs Remote-Access VPN và vai trò của DH, AES, SHA-256 trong IPsec?',
    back: '• Site-to-Site: nối 2 văn phòng cố định giữa 2 VPN Gateway (luôn bật, người dùng không cần cài client).\n• Remote-Access: nhân viên di động cài phần mềm VPN Client (vd Cisco Secure Client) kết nối về VPN Headend.\n• DH: trao đổi khóa đối xứng an toàn · AES: mã hóa dữ liệu · SHA-256 (HMAC): kiểm tra toàn vẹn.',
  },
  {
    id: 'fc-v2-59',
    objectiveCode: '4.6',
    domainId: 'domain-4',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    tag: '4.6 Wildcard Shortcuts',
    front: 'Thuộc nhanh Wildcard Mask của `/24`, `/25`, `/26`, `/27`, `/28`, `/29`, `/30`, `host` và `any`?',
    back: '• /24 = 0.0.0.255 · /25 = 0.0.0.127 · /26 = 0.0.0.63 · /27 = 0.0.0.31.\n• /28 = 0.0.0.15 · /29 = 0.0.0.7 · /30 = 0.0.0.3.\n• `host` = 0.0.0.0 (khớp đúng 1 IP) · `any` = 255.255.255.255 (mọi IP).',
  },
  {
    id: 'fc-v2-60',
    objectiveCode: '4.6',
    domainId: 'domain-4',
    lessonSlug: '4-6-cau-hinh-ipv4-acl-standard-extended',
    tag: '4.6 ACL Self-Traffic',
    front: 'Một ACL áp theo chiều `out` trên cổng Router có lọc các gói tin DO CHÍNH ROUTER ĐÓ TỰ SINH RA (router-generated traffic) không? Tác dụng của từ khóa `established`?',
    back: '• KHÔNG! Outbound ACL chỉ lọc gói tin đi xuyên qua (transit) chứ không lọc gói do chính Router tạo ra.\n• `established` trong Extended ACL cho phép gói TCP mang cờ ACK hoặc RST (lưu lượng phản hồi của phiên khởi tạo từ bên trong).',
  },
  {
    id: 'fc-v2-61',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    tag: '4.7 DHCP Option 82',
    front: 'Hai lỗi kinh điển khi triển khai DHCP Snooping trên Switch Layer 2 nối về Router Cisco làm DHCP Server/Relay?',
    back: '1. Quên cấu hình `ip dhcp snooping trust` trên cổng Uplink nối về DHCP Server/Router.\n2. Switch L2 tự chèn Option 82 với `giaddr = 0.0.0.0` khiến Router IOS hủy gói! Cần gõ `no ip dhcp snooping information option` trên Switch (và nên đặt `ip dhcp snooping limit rate <pps>` trên cổng access).',
  },
  {
    id: 'fc-v2-62',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    tag: '4.7 DAI & Static IP',
    front: 'Khi bật Dynamic ARP Inspection (DAI) trên VLAN có máy chủ đặt IP tĩnh (không xin DHCP), vì sao máy chủ đó bị mất mạng và cách khắc phục?',
    back: '• Vì máy chủ IP tĩnh không có bản ghi trong DHCP Snooping Binding Table nên DAI hủy sạch gói ARP của nó!\n• Cách sửa: tạo `arp access-list` tĩnh và gắn vào VLAN bằng `ip arp inspection filter <name> vlan <id>` (hoặc đặt `ip arp inspection trust` trên cổng máy chủ tin cậy).',
  },
  {
    id: 'fc-v2-63',
    objectiveCode: '4.7',
    domainId: 'domain-4',
    lessonSlug: '4-7-bao-mat-layer-2-switch',
    tag: '4.7 Storm Control & RA',
    front: 'Storm Control lọc 3 loại lưu lượng nào kèm 2 hành động tùy chọn? Vai trò của `device-role host` vs `router` trong IPv6 RA Guard?',
    back: '• Storm Control giới hạn bão `broadcast`, `multicast`, `unicast` theo %, bps hoặc pps; mặc định drop vượt ngưỡng, có thể thêm `action shutdown` (err-disable) hoặc `action trap`.\n• RA Guard: `device-role host` chặn gói RA trên cổng người dùng; `device-role router` cho phép RA trên cổng uplink nối Router thật.',
  },

  /* ===================== DOMAIN 5 (12 cards) ===================== */
  {
    id: 'fc-v2-64',
    objectiveCode: '5.1',
    domainId: 'domain-5',
    lessonSlug: '5-1-vai-tro-agentic-ai-trong-netops',
    tag: '5.1 AI vs Script',
    front: 'So sánh nhanh kịch bản tự động hóa truyền thống (Python/Ansible tĩnh) với Agentic AI trong xử lý sự cố mạng?',
    back: '• Script truyền thống: chạy tuần tự theo quy tắc cố định (`if/else`) — xuất sắc cho tác vụ lặp lại có kịch bản trước.\n• Agentic AI: xử lý tình huống bất định, tự kết hợp nhiều nguồn log/telemetry, gọi công cụ kiểm tra bổ sung để suy luận nguyên nhân gốc (RCA) và đề xuất phương án khắc phục.',
  },
  {
    id: 'fc-v2-65',
    objectiveCode: '5.1',
    domainId: 'domain-5',
    lessonSlug: '5-1-vai-tro-agentic-ai-trong-netops',
    tag: '5.1 Hallucination Risk',
    front: 'Rủi ro Hallucination (ảo giác) của AI trong NetOps biểu hiện thế nào và 3 cách giảm thiểu hiệu quả nhất?',
    back: '• Biểu hiện: AI bịa ra lệnh IOS không tồn tại, nhầm phiên bản IOS XE/NX-OS hoặc suy đoán sai nguyên nhân.\n• Giảm thiểu: (1) Nối AI với dữ liệu thực (RAG / Tool Calling lệnh `show`), (2) Kiểm chứng trong lab / `--check`, (3) Phê duyệt Human-in-the-Loop trước khi áp production.',
  },
  {
    id: 'fc-v2-66',
    objectiveCode: '5.2',
    domainId: 'domain-5',
    lessonSlug: '5-2-thiet-ke-prompt-generative-ai-netops',
    tag: '5.2 Data Classification',
    front: '4 cấp độ phân loại dữ liệu (Data Classification) và danh sách 5 thứ TUYỆT ĐỐI không dán vào Generative AI công cộng?',
    back: '• 4 cấp độ: Public · Internal · Confidential · Restricted.\n• 5 thứ cấm dán: (1) Mật khẩu / `secret` hash, (2) Khóa AAA/VPN/API token/SNMP community, (3) IP Public sản xuất thật, (4) Tên tổ chức/sơ đồ mật, (5) Thông tin định danh cá nhân (PII).',
  },
  {
    id: 'fc-v2-67',
    objectiveCode: '5.2',
    domainId: 'domain-5',
    lessonSlug: '5-2-thiet-ke-prompt-generative-ai-netops',
    tag: '5.2 Prompt Quality',
    front: 'Tại sao một Prompt NetOps tốt luôn phải nêu rõ nền tảng/phiên bản OS (vd Cisco IOS XE 17.9) và ràng buộc Output Format?',
    back: '• Nêu rõ OS/version tránh AI trộn lẫn cú pháp IOS cũ, IOS XE, NX-OS hoặc ASA.\n• Nêu rõ Output Format (khối lệnh CLI kèm mode, bảng đối chiếu, lệnh `show` kiểm chứng) giúp đầu ra súc tích, dễ kiểm duyệt và sao chép an toàn.',
  },
  {
    id: 'fc-v2-68',
    objectiveCode: '5.3',
    domainId: 'domain-5',
    lessonSlug: '5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac',
    tag: '5.3 Network Planes',
    front: 'Phân biệt nhanh 3 mặt phẳng của thiết bị mạng: Data Plane, Control Plane và Management Plane?',
    back: '• Data Plane (Forwarding): chuyển tiếp khung/gói tin người dùng theo bảng MAC/FIB bằng ASIC tốc độ dây.\n• Control Plane: tính toán đường đi & vòng lặp (OSPF, STP, ARP) để xây bảng định tuyến/MAC.\n• Management Plane: quản trị & giám sát thiết bị (SSH, SNMP, Syslog, NETCONF, Ansible).',
  },
  {
    id: 'fc-v2-69',
    objectiveCode: '5.3',
    domainId: 'domain-5',
    lessonSlug: '5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac',
    tag: '5.3 Management Models',
    front: 'So sánh 4 mô hình quản trị mạng: Device-based, Cloud-based (Meraki), Controller-based (Catalyst Center) và IaC?',
    back: '• Device-based: cấu hình tay từng thiết bị qua CLI/GUI (dễ drift).\n• Cloud-based: quản trị tập trung trên dashboard đám mây, zero-touch provisioning.\n• Controller-based: bộ điều khiển tập trung (on-prem) đẩy chính sách qua SBI và mở REST NBI.\n• IaC: lưu cấu hình dạng mã (YAML/HCL) trong Git, duyệt PR và triển khai tự động.',
  },
  {
    id: 'fc-v2-70',
    objectiveCode: '5.4',
    domainId: 'domain-5',
    lessonSlug: '5-4-giam-sat-mang-voi-snmp',
    tag: '5.4 MIB & OID',
    front: 'MIB và OID trong SNMP là gì? Phân biệt nhanh `GetRequest`, `GetBulkRequest` và `SetRequest`?',
    back: '• MIB: cơ sở dữ liệu cấu trúc cây mô tả mọi thông số giám sát; OID: mã số định danh duy nhất của từng biến (vd CPU, trạng thái cổng).\n• `Get`: lấy 1 biến · `GetBulk` (v2c/v3): lấy hàng loạt bảng lớn hiệu quả hơn `GetNext` · `Set`: thay đổi cấu hình trên Agent.',
  },
  {
    id: 'fc-v2-71',
    objectiveCode: '5.4',
    domainId: 'domain-5',
    lessonSlug: '5-4-giam-sat-mang-voi-snmp',
    tag: '5.4 SNMPv3 CLI',
    front: 'Thứ tự 2 lệnh cốt lõi cấu hình SNMPv3 mức `authPriv` (SHA + AES-128) trên Cisco IOS XE?',
    back: '1. Tạo nhóm có mã hóa: `snmp-server group <GRP> v3 priv`.\n2. Tạo user gắn vào nhóm: `snmp-server user <USER> <GRP> v3 auth sha <AuthPass> priv aes 128 <PrivPass>`.\n• Kiểm tra: `show snmp user` và `show snmp group`.',
  },
  {
    id: 'fc-v2-72',
    objectiveCode: '5.5',
    domainId: 'domain-5',
    lessonSlug: '5-5-tu-dong-hoa-mang-voi-ansible',
    tag: '5.5 Ansible Files',
    front: 'Chức năng 4 thành phần cốt lõi trong một dự án Ansible: `ansible.cfg`, `inventory.yml`, `playbook.yml` và `ansible-vault`?',
    back: '• `ansible.cfg`: thiết lập hành vi chung (đường dẫn inventory, tắt host_key_checking lab).\n• `inventory.yml`: danh sách thiết bị/nhóm đích và biến kết nối.\n• `playbook.yml`: danh sách các Play và Task viết bằng YAML.\n• `ansible-vault`: mã hóa an toàn mật khẩu/secret trong kho mã.',
  },
  {
    id: 'fc-v2-73',
    objectiveCode: '5.5',
    domainId: 'domain-5',
    lessonSlug: '5-5-tu-dong-hoa-mang-voi-ansible',
    tag: '5.5 Ansible Flags',
    front: 'Tác dụng của 3 cờ `--syntax-check`, `--check`, `--diff` khi chạy `ansible-playbook` và ý nghĩa của Idempotency?',
    back: '• `--syntax-check`: kiểm lỗi cú pháp YAML (không kết nối thiết bị).\n• `--check`: chạy thử (dry-run), dự báo thay đổi mà không ghi lên thiết bị.\n• `--diff`: in rõ từng dòng thêm/xóa.\n• Idempotency (Lũy đẳng): chạy lại nhiều lần luôn cho cùng trạng thái đích (`changed=0` ở lần 2).',
  },
  {
    id: 'fc-v2-74',
    objectiveCode: '5.6',
    domainId: 'domain-5',
    lessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
    tag: '5.6 Syslog Timestamps',
    front: 'Ý nghĩa 3 tiền tố đứng trước mốc thời gian trong dòng Syslog Cisco IOS: dấu `*`, dấu `.` và không có dấu nào?',
    back: '• Dấu `*` (`*May 12...`): đồng hồ chưa từng đồng bộ NTP tin cậy.\n• Dấu `.` (`.May 12...`): đã từng đồng bộ NTP nhưng hiện đang mất liên lạc NTP server.\n• Không có tiền tố (`May 12...`): đồng hồ đang đồng bộ chuẩn xác với nguồn NTP!',
  },
  {
    id: 'fc-v2-75',
    objectiveCode: '5.6',
    domainId: 'domain-5',
    lessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
    tag: '5.6 Syslog Destinations',
    front: 'Phân biệt 4 đích xuất nhật ký Syslog trên Cisco IOS XE: Console, Monitor (VTY), Buffered và Host?',
    back: '• Console (`logging console`): xuất ra cáp Console (bật sẵn).\n• Monitor (`logging monitor` + `terminal monitor`): xuất lên phiên SSH/VTY đang mở.\n• Buffered (`logging buffered`): lưu trong RAM (xem bằng `show logging`).\n• Host (`logging host <ip>`): đẩy qua UDP 514 về Syslog Server tập trung.',
  },
];
