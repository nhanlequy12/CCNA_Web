import type { QuizQuestion, TroubleshootCase, CliDrill, FlashcardItem } from './exercises';

export const DOMAIN5_QUIZZES: QuizQuestion[] = [
  // 5.1 Agentic AI
  {
    id: 'q-5-1-a',
    objectiveCode: '5.1',
    domainId: 'domain-5',
    lessonSlug: '5-1-vai-tro-agentic-ai-trong-netops',
    question: 'Đặc điểm nào phân biệt RÕ RÀNG NHẤT giữa Agentic AI trong vận hành mạng (NetOps) với một hệ thống Generative AI hội thoại (chatbot) thông thường?',
    options: [
      { id: 'A', text: 'Agentic AI có khả năng tự lập kế hoạch đa bước, chủ động gọi công cụ/API đọc telemetry và thực hiện hoặc đề xuất hành động theo mục tiêu kèm kiểm chứng', explanation: 'Chính xác! Khả năng suy luận đa bước, gọi công cụ (tool use) trên dữ liệu mạng thực tế và tự xác minh kết quả là cốt lõi của Agentic AI.' },
      { id: 'B', text: 'Agentic AI chỉ có thể trả lời câu hỏi lý thuyết chứ không kết nối tới dữ liệu mạng', explanation: 'Ngược lại! Chính chatbot độc lập mới chỉ trả lời văn bản thuần túy.' },
      { id: 'C', text: 'Agentic AI thay thế hoàn toàn nhu cầu phê duyệt của con người trên mọi thay đổi Router lõi', explanation: 'Sai nguyên tắc an toàn! Thay đổi rủi ro cao trên production vẫn cần cổng duyệt Human-in-the-Loop (HITL).' },
      { id: 'D', text: 'Agentic AI không bao giờ gặp lỗi ảo giác (hallucination)', explanation: 'Mọi mô hình AI đều có nguy cơ hallucination nên vẫn cần xác minh dữ liệu thật và kiểm thử.' },
    ],
    correctId: 'A',
  },
  {
    id: 'q-5-1-b',
    objectiveCode: '5.1',
    domainId: 'domain-5',
    lessonSlug: '5-1-vai-tro-agentic-ai-trong-netops',
    question: 'Khi triển khai một AI Agent hỗ trợ chẩn đoán và khắc phục sự cố trên mạng doanh nghiệp sản xuất (production), biện pháp kiểm soát an toàn nào được khuyến nghị CAO NHẤT?',
    options: [
      { id: 'A', text: 'Cấp quyền privilege 15 toàn hệ thống để AI tự do sửa ACL và khởi động lại thiết bị khi thấy cảnh báo', explanation: 'Rất nguy hiểm vì dễ gây gián đoạn diện rộng nếu AI chẩn đoán nhầm hoặc tạo lệnh sai.' },
      { id: 'B', text: 'Tắt hoàn toàn nhật ký kiểm toán để AI chạy nhanh hơn', explanation: 'Thiếu Audit Trail sẽ khiến đội ngũ không truy vết được nguyên nhân khi xảy ra sự cố.' },
      { id: 'C', text: 'Cấp quyền tối thiểu (Read-Only để điều tra), đặt cổng phê duyệt Human-in-the-Loop trước khi áp thay đổi production và lưu nhật ký kiểm toán kèm kế hoạch rollback', explanation: 'Chính xác! Đây là bộ rào chắn (guardrails) tiêu chuẩn kết hợp tốc độ của AI với độ an toàn của kỹ sư mạng.' },
      { id: 'D', text: 'Chỉ chạy AI Agent sau khi tắt hết SNMP và Syslog', explanation: 'Agentic AI cần dữ liệu từ Syslog/SNMP/Telemetry làm đầu vào cho bước Observe.' },
    ],
    correctId: 'C',
  },

  // 5.2 Generative AI Prompt Selection
  {
    id: 'q-5-2-a',
    objectiveCode: '5.2',
    domainId: 'domain-5',
    lessonSlug: '5-2-thiet-ke-prompt-generative-ai-netops',
    question: 'Kỹ sư cần dùng một dịch vụ Generative AI công cộng để hỗ trợ phân tích lỗi cấu hình OSPF trên Router biên. Hành động nào BẮT BUỘC làm trước khi gửi prompt theo nguyên tắc Data Classification?',
    options: [
      { id: 'A', text: 'Dán toàn bộ `show running-config` kèm mật khẩu `secret` và IP Public thật để AI có đủ ngữ cảnh nhất', explanation: 'Vi phạm nghiêm trọng bảo mật dữ liệu! Tuyệt đối không đưa mật khẩu, khóa bí mật, PII hay IP thật nhạy cảm lên AI công cộng.' },
      { id: 'B', text: 'Xóa/ẩn danh mật khẩu, khóa AAA/SNMP, tên tổ chức và thay IP Public thật bằng dải IP tài liệu (RFC 5737) trước khi đưa vào prompt', explanation: 'Chính xác! Làm sạch dữ liệu nhạy cảm (sanitization) theo Data Classification là yêu cầu ưu tiên số 1.' },
      { id: 'C', text: 'Chỉ cần mã hóa prompt bằng Base64 là dữ liệu sẽ trở thành Public', explanation: 'Base64 chỉ là mã hóa hiển thị dễ giải ngược tức thì, KHÔNG bảo mật dữ liệu mật.' },
      { id: 'D', text: 'Xóa toàn bộ phần Persona và Output Format đi để prompt ngắn nhất có thể', explanation: 'Bỏ Persona và Output Format làm chất lượng phản hồi kém đi mà không hề giải quyết vấn đề rò rỉ dữ liệu.' },
    ],
    correctId: 'B',
  },
  {
    id: 'q-5-2-b',
    objectiveCode: '5.2',
    domainId: 'domain-5',
    lessonSlug: '5-2-thiet-ke-prompt-generative-ai-netops',
    question: 'Trong 4 prompt gửi tới hệ thống Generative AI dưới đây để hỗ trợ tạo cấu hình ACL cho Cisco IOS XE 17.9, prompt nào đáp ứng ĐẦY ĐỦ và AN TOÀN NHẤT cả 4 thành phần (Data Classification, Persona, Instructions, Output Format)?',
    options: [
      { id: 'A', text: '"Viết ACL chặn mạng khách vào kế toán giúp tôi nhé."', explanation: 'Quá mơ hồ: thiếu nền tảng thiết bị, thiếu Persona, thiếu IP/port cụ thể và thiếu Output Format.' },
      { id: 'B', text: '"Đóng vai kỹ sư Cisco IOS XE 17.9. Đây là cấu hình thật của công ty XYZ kèm enable secret 9 $9$... Hãy sửa ACL giúp tôi."', explanation: 'Vi phạm nghiêm trọng Data Classification vì chứa mật khẩu băm và tên tổ chức thật!' },
      { id: 'C', text: '"Đóng vai kỹ sư mạng Cisco IOS XE 17.9. Với dải IP lab đã ẩn danh (Guest 192.0.2.0/24, Server 198.51.100.10), viết Named Extended ACL chỉ cho HTTPS (443) tới Server và chặn lưu lượng còn lại vào dải 198.51.100.0/24, nhưng vẫn cho ra Internet. Trả về khối lệnh CLI kèm mode và 2 lệnh show kiểm tra."', explanation: 'Chính xác! Có đủ Persona (IOS XE 17.9), dữ liệu ẩn danh an toàn RFC 5737, Instructions rõ ràng và Output Format cụ thể.' },
      { id: 'D', text: '"Trả về định dạng JSON gồm tất cả các mật khẩu mặc định của Router Cisco."', explanation: 'Không liên quan đến yêu cầu tạo cấu hình ACL và thiếu ngữ cảnh kỹ thuật.' },
    ],
    correctId: 'C',
  },

  // 5.3 Network Management Approaches
  {
    id: 'q-5-3-a',
    objectiveCode: '5.3',
    domainId: 'domain-5',
    lessonSlug: '5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac',
    question: 'Trong kiến trúc quản trị mạng Controller-based (SDN) như Cisco Catalyst Center, giao diện nào kết nối giữa Bộ điều khiển (Controller) với các ứng dụng bên trên (Dashboard/Script/ServiceNow), và giao diện nào kết nối xuống thiết bị mạng bên dưới?',
    options: [
      { id: 'A', text: 'Southbound (SBI) hướng lên ứng dụng; Northbound (NBI) hướng xuống thiết bị mạng', explanation: 'Bị đảo ngược hoàn toàn hai chiều Bắc – Nam!' },
      { id: 'B', text: 'Cả hai đều sử dụng giao thức Spanning Tree (STP)', explanation: 'STP là giao thức chống vòng lặp Layer 2, không phải API của SDN Controller.' },
      { id: 'C', text: 'Northbound chỉ dùng cáp Console vật lý', explanation: 'NBI là giao diện lập trình ứng dụng (REST API qua HTTPS), không phải cáp Console.' },
      { id: 'D', text: 'Northbound (NBI — thường là REST API/JSON) hướng lên ứng dụng; Southbound (SBI — NETCONF/RESTCONF/SSH/CAPWAP) hướng xuống thiết bị mạng', explanation: 'Chính xác! Nhớ Controller ở giữa: Bắc (Northbound) lên Ứng dụng, Nam (Southbound) xuống Thiết bị.' },
    ],
    correctId: 'D',
  },
  {
    id: 'q-5-3-b',
    objectiveCode: '5.3',
    domainId: 'domain-5',
    lessonSlug: '5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac',
    question: 'Mô hình quản trị mạng nào lưu trữ toàn bộ trạng thái cấu hình mong muốn dưới dạng tệp mã khai báo (YAML/JSON/HCL) trong hệ thống kiểm soát phiên bản Git (Single Source of Truth), duyệt thay đổi qua Pull Request và triển khai lặp lại nhất quán để chống lệch cấu hình?',
    options: [
      { id: 'A', text: 'Device-based management', explanation: 'Device-based quản trị thủ công từng hộp qua CLI/Web GUI nên rất dễ bị lệch cấu hình (configuration drift).' },
      { id: 'B', text: 'Infrastructure as Code (IaC)', explanation: 'Chính xác! IaC biến cấu hình hạ tầng thành mã nguồn có kiểm soát phiên bản (Git), dễ kiểm duyệt, tái lập và rollback.' },
      { id: 'C', text: 'Console-only management', explanation: 'Quản trị bằng cáp Console là hình thức thủ công tại chỗ.' },
      { id: 'D', text: 'Unencrypted TFTP polling', explanation: 'TFTP không phải mô hình quản trị hạ tầng dạng mã nguồn.' },
    ],
    correctId: 'B',
  },

  // 5.4 SNMP
  {
    id: 'q-5-4-a',
    objectiveCode: '5.4',
    domainId: 'domain-5',
    lessonSlug: '5-4-giam-sat-mang-voi-snmp',
    question: 'Cặp cổng UDP nào được dùng cho SNMP Polling (Manager hỏi Agent) và SNMP Trap/Inform (Agent chủ động báo sự kiện lên Manager)?',
    options: [
      { id: 'A', text: 'Polling: UDP 161 · Trap/Inform: UDP 162', explanation: 'Chính xác! Manager truy vấn Agent qua đích UDP 161, và Agent đẩy Trap/Inform về NMS qua đích UDP 162.' },
      { id: 'B', text: 'Polling: TCP 161 · Trap/Inform: TCP 162', explanation: 'SNMP mặc định chạy trên giao thức UDP, không phải TCP.' },
      { id: 'C', text: 'Polling: UDP 162 · Trap/Inform: UDP 161', explanation: 'Bị đảo ngược giữa 161 và 162.' },
      { id: 'D', text: 'Cả hai đều dùng UDP 514', explanation: 'UDP 514 là cổng mặc định của Syslog, không phải SNMP.' },
    ],
    correctId: 'A',
  },
  {
    id: 'q-5-4-b',
    objectiveCode: '5.4',
    domainId: 'domain-5',
    lessonSlug: '5-4-giam-sat-mang-voi-snmp',
    question: 'Doanh nghiệp yêu cầu triển khai giám sát SNMP có ĐỒNG THỜI cả xác thực toàn vẹn gói tin (SHA) LẪN mã hóa nội dung chống nghe lén (AES). Phiên bản và cấp độ bảo mật nào đáp ứng đúng yêu cầu này?',
    options: [
      { id: 'A', text: 'SNMPv2c với Community String dài 20 ký tự', explanation: 'SNMPv2c gửi Community String và toàn bộ dữ liệu dạng chữ rõ (plaintext), không mã hóa.' },
      { id: 'B', text: 'SNMPv3 cấp độ noAuthNoPriv', explanation: 'noAuthNoPriv không có cả xác thực mật mã lẫn mã hóa.' },
      { id: 'C', text: 'SNMPv3 cấp độ authNoPriv', explanation: 'authNoPriv có xác thực SHA nhưng KHÔNG mã hóa phần dữ liệu (NoPriv).' },
      { id: 'D', text: 'SNMPv3 cấp độ authPriv', explanation: 'Chính xác! authPriv cung cấp cả xác thực (Authentication — SHA) và mã hóa bảo mật (Privacy — AES).' },
    ],
    correctId: 'D',
  },

  // 5.5 Ansible
  {
    id: 'q-5-5-a',
    objectiveCode: '5.5',
    domainId: 'domain-5',
    lessonSlug: '5-5-tu-dong-hoa-mang-voi-ansible',
    question: 'Vì sao Ansible rất phù hợp để tự động hóa quản trị các Router và Switch Cisco IOS/IOS XE so với các công cụ bắt buộc cài Agent trên máy đích?',
    options: [
      { id: 'A', text: 'Vì Ansible chạy theo kiến trúc Agentless và Push-based, kết nối trực tiếp tới thiết bị mạng qua SSH (TCP 22) bằng plugin network_cli mà không cần cài thêm phần mềm đại lý', explanation: 'Chính xác! Thiết bị mạng Cisco không cho cài agent tùy ý, nên khả năng điều khiển Agentless qua SSH của Ansible là ưu thế lớn nhất.' },
      { id: 'B', text: 'Vì Ansible tự chạy ngay bên trong bộ nhớ NVRAM của Switch 2960', explanation: 'Ansible chạy trên một Control Node (Linux/macOS/WSL), không chạy trong NVRAM Switch.' },
      { id: 'C', text: 'Vì Ansible truyền lệnh qua Telnet UDP 69 không cần mật khẩu', explanation: 'Ansible dùng kết nối mã hóa SSH TCP 22 (hoặc NETCONF/RESTCONF).' },
      { id: 'D', text: 'Vì Playbook Ansible viết bằng ngôn ngữ hợp ngữ C++', explanation: 'Ansible Playbook viết bằng YAML rất dễ đọc.' },
    ],
    correctId: 'A',
  },
  {
    id: 'q-5-5-b',
    objectiveCode: '5.5',
    domainId: 'domain-5',
    lessonSlug: '5-5-tu-dong-hoa-mang-voi-ansible',
    question: 'Trong bộ sưu tập chính thức `cisco.ios` của Ansible, module nào dùng để chạy các lệnh chỉ-đọc `show` (Privileged EXEC) và module nào dùng để đẩy các dòng cấu hình (Global/Interface Config) theo cơ chế lũy đẳng?',
    options: [
      { id: 'A', text: 'Chạy `show`: cisco.ios.ios_config · Đẩy cấu hình: cisco.ios.ios_command', explanation: 'Bị đảo ngược vai trò của hai module!' },
      { id: 'B', text: 'Chạy `show`: cisco.ios.ios_command · Đẩy cấu hình: cisco.ios.ios_config', explanation: 'Chính xác! `ios_command` thực thi lệnh show/ping ở EXEC mode; `ios_config` đẩy cấu hình idempotent hỗ trợ `parents:`, `backup:` và `save_when:`.' },
      { id: 'C', text: 'Cả hai đều dùng ansible.builtin.apt', explanation: 'apt là module quản lý gói phần mềm của Ubuntu/Debian Linux, không dùng cho Cisco IOS.' },
      { id: 'D', text: 'Cả hai đều dùng cisco.ios.ios_ping', explanation: 'ios_ping chỉ dùng để kiểm thử ping, không phải module cấu hình.' },
    ],
    correctId: 'B',
  },

  // 5.6 Syslog
  {
    id: 'q-5-6-a',
    objectiveCode: '5.6',
    domainId: 'domain-5',
    lessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
    question: 'Cho dòng Syslog Cisco IOS: `*May 12 08:41:22.104: %LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down`. Nhận định nào sau đây ĐÚNG về Facility, Severity và đồng hồ hệ thống?',
    options: [
      { id: 'A', text: 'Facility = UPDOWN, Severity = 3 (Warnings), đồng hồ đã đồng bộ NTP chuẩn', explanation: 'Sai cả 3 ý: Facility là LINK, mức 3 là Errors (không phải Warnings), và dấu * báo hiệu đồng hồ CHƯA đồng bộ NTP!' },
      { id: 'B', text: 'Facility = LINK, Severity = 3 (Critical), Mnemonic = GigabitEthernet0/1', explanation: 'Mức 2 mới là Critical (mức 3 là Errors), và Mnemonic là UPDOWN.' },
      { id: 'C', text: 'Severity = 3 nhẹ hơn Severity = 6 (Informational)', explanation: 'Ngược hoàn toàn! Trong Syslog, số CÀNG NHỎ thì mức độ CÀNG NGHIÊM TRỌNG (0 nặng nhất → 7 nhẹ nhất).' },
      { id: 'D', text: 'Facility = LINK, Severity = 3 (Errors), Mnemonic = UPDOWN, và dấu `*` cho biết đồng hồ chưa đồng bộ nguồn NTP tin cậy', explanation: 'Chính xác! Cấu trúc %FACILITY-SEVERITY-MNEMONIC với mức 3 = Errors và dấu * = chưa đồng bộ NTP.' },
    ],
    correctId: 'D',
  },
  {
    id: 'q-5-6-b',
    objectiveCode: '5.6',
    domainId: 'domain-5',
    lessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
    question: 'Kỹ sư cấu hình `logging trap warnings` (mức 4) trên Router R1 để gửi nhật ký về Syslog Server. Những mức độ Severity nào sẽ ĐƯỢC gửi sang Syslog Server?',
    options: [
      { id: 'A', text: 'Chỉ duy nhất mức 4 (Warnings)', explanation: 'Lệnh logging trap lọc theo ngưỡng tích lũy, không phải chỉ riêng 1 mức đơn lẻ.' },
      { id: 'B', text: 'Các mức 4, 5, 6 và 7', explanation: 'Bẫy phổ biến! Mức 5, 6, 7 nhẹ hơn mức 4 nên bị BỎ QUA, không gửi.' },
      { id: 'C', text: 'Các mức 0, 1, 2, 3 và 4 (từ Emergencies đến Warnings)', explanation: 'Chính xác! `logging trap <level>` luôn gửi mức được chỉ định VÀ tất cả các mức có số nhỏ hơn (nghiêm trọng hơn).' },
      { id: 'D', text: 'Toàn bộ các mức từ 0 đến 7 kể cả Debugging', explanation: 'Chỉ khi cấu hình `logging trap debugging` (mức 7) mới gửi toàn bộ 0–7.' },
    ],
    correctId: 'C',
  },
];

export const DOMAIN5_TROUBLESHOOT: TroubleshootCase[] = [
  {
    id: 'ts-5-1',
    objectiveCode: '5.1',
    domainId: 'domain-5',
    lessonSlug: '5-1-vai-tro-agentic-ai-trong-netops',
    title: 'Đánh giá kiến trúc triển khai Agentic AI tự động sửa lỗi định tuyến ban đêm',
    scenario:
      'Một nhóm đề xuất cấp thẳng tài khoản `privilege 15` cho một AI Agent mới thử nghiệm để bất cứ khi nào thấy cảnh báo `%OSPF-5-ADJCHG` lúc nửa đêm, AI tự động SSH vào Router lõi chạy lệnh sửa cấu hình và lưu startup-config mà không cần ghi log hay phê duyệt.',
    commandUsed: 'Kiểm tra thiết kế vận hành NetOps (Architecture Review)',
    showOutput: `[Đề xuất dự án AI-AutoFix v0.1]
- Quyền truy cập: admin (privilege 15) trên toàn bộ Core Routers
- Chế độ thực thi: Fully Autonomous (không cần phê duyệt con người)
- Kiểm thử trước khi áp: Không có staging/lab dry-run
- Nhật ký kiểm toán & Rollback: Chưa thiết kế`,
    questionPrompt: 'Chỉ ra ít nhất 3 rủi ro vận hành nghiêm trọng của đề xuất trên và thiết kế lại luồng triển khai Agentic AI an toàn chuẩn doanh nghiệp.',
    hint: 'Đối chiếu với 4 rào chắn: Least-Privilege RBAC, Human-in-the-Loop (HITL), Validation/Lab và Audit Trail + Rollback.',
    rootCause:
      'Đề xuất vi phạm đồng loạt các nguyên tắc an toàn NetOps: (1) Cấp quyền privilege 15 dư thừa cho bước điều tra, (2) Thiếu cổng duyệt Human-in-the-Loop (HITL) trước khi chạm vào Core Router production nên AI hallucination hoặc chẩn đoán nhầm có thể làm sập toàn mạng, (3) Không có staging/dry-run và thiếu Audit Trail + Rollback để khôi phục nhanh.',
    fixCommands: `# Kiến trúc triển khai Agentic AI an toàn:
1. Giai đoạn điều tra (Observe & Reason): Cấp tài khoản Read-Only (chỉ chạy lệnh show / GET API).
2. Giai đoạn đề xuất (Plan): AI gom cảnh báo, xác định RCA, sinh bản vá kèm diff và chạy kiểm tra trên lab/check mode.
3. Giai đoạn thực thi (Act): Bắt buộc qua cổng phê duyệt Human-in-the-Loop (Change Ticket) trước khi đẩy lên Production.
4. Giai đoạn hậu kiểm (Verify & Audit): Tự động đối chiếu trạng thái sau thay đổi, ghi immutable audit log và giữ sẵn phương án Rollback.`,
    verificationCommand: 'Đánh giá định kỳ tỉ lệ chẩn đoán đúng (RCA accuracy) trên môi trường Read-Only trước khi mở bất kỳ tác vụ ghi nào.',
  },
  {
    id: 'ts-5-2',
    objectiveCode: '5.2',
    domainId: 'domain-5',
    lessonSlug: '5-2-thiet-ke-prompt-generative-ai-netops',
    title: 'Rà soát lỗ hổng bảo mật & cải thiện Prompt NetOps gửi tới Generative AI công cộng',
    scenario:
      'Kỹ sư trực ca định gửi đoạn prompt sau lên một trang web Generative AI công cộng để nhờ phân tích lý do VPN chậm và không nhận bản ghi DNS.',
    commandUsed: 'Prompt Review (Data Classification & Prompt Components)',
    showOutput: `PROMPT DỰ KIẾN GỬI:
"Chào AI, tôi đang quản trị router công ty ABCBank (203.113.152.9).
Đây là cấu hình của tôi:
  username admin secret 9 $9$k8f2x...
  tacacs server ISE-PROD -> address ipv4 10.250.1.5 / key BankSecret#99
  snmp-server community BankRW_2026 RW
Hãy kiểm tra xem tại sao mạng chậm và sửa giúp tôi!"`,
    questionPrompt: 'Liệt kê các dữ liệu vi phạm Data Classification phải xóa/ẩn danh ngay, và chỉ ra các thành phần prompt đang bị thiếu.',
    hint: 'Kiểm tra tên tổ chức, IP Public thật, mật khẩu băm, khóa TACACS+, chuỗi SNMP RW — đồng thời xem đã có Persona, nền tảng OS và Output Format chưa.',
    rootCause:
      'Vi phạm nghiêm trọng Data Classification vì phơi bày dữ liệu Restricted/Confidential lên AI công cộng (tên tổ chức ABCBank, IP Public thật, mật khẩu Type 9 secret, TACACS+ key, SNMP Read-Write community string!). Ngoài ra prompt thiếu Persona, thiếu tên nền tảng/phiên bản OS (vd IOS XE 17.9), thiếu dữ liệu triệu chứng kỹ thuật (như output show/dig đã ẩn danh) và thiếu Output Format.',
    fixCommands: `# Prompt chuẩn sau khi làm sạch & bổ sung đủ 4 thành phần:
[Persona] Bạn là kỹ sư mạng chuyên sâu về Cisco IOS XE 17.9.
[Data Classification] Toàn bộ thông tin nhạy cảm đã bị loại bỏ; IP dùng dải tài liệu RFC 5737.
[Instructions] Phân tích đoạn output \`show crypto ipsec sa\` và \`dig\` đã ẩn danh dưới đây để tìm nguyên nhân VPN chậm và phân giải DNS chậm. Chỉ đề xuất lệnh xác minh chỉ-đọc.
[Output Format] Trình bày bảng 3 cột: Triệu chứng | Nguyên nhân khả dĩ | Lệnh kiểm tra.`,
    verificationCommand: 'Kiểm tra lại toàn văn prompt bằng mắt trước khi gửi: 0 mật khẩu, 0 khóa bí mật, 0 tên khách hàng, 0 IP Public sản xuất.',
  },
  {
    id: 'ts-5-4',
    objectiveCode: '5.4',
    domainId: 'domain-5',
    lessonSlug: '5-4-giam-sat-mang-voi-snmp',
    title: 'NMS vẽ được đồ thị băng thông nhưng không bao giờ nhận được cảnh báo linkDown và báo cảnh báo bảo mật chữ rõ',
    scenario:
      'Hệ thống Zabbix (192.168.100.50) đọc được CPU và băng thông của R1 bình thường, nhưng khi rút dây cổng G0/1 thì Zabbix không nhận cảnh báo tức thì; đồng thời nhóm An ninh báo lưu lượng SNMP đang truyền mật khẩu dạng chữ rõ.',
    commandUsed: 'show running-config | include snmp & kiểm tra Firewall giữa R1 và NMS',
    showOutput: `R1# show running-config | include snmp
snmp-server community public RO
snmp-server host 192.168.100.50 version 2c public

[Firewall Policy giữa R1 ↔ NMS 192.168.100.50]
Permit UDP 161 (NMS → R1)
Deny IP any any (Implicit)`,
    questionPrompt: 'Chỉ ra 3 nguyên nhân (tại sao không nhận cảnh báo linkDown, cổng Firewall nào đang bị chặn, và vì sao bị báo truyền chữ rõ) kèm hướng xử lý.',
    hint: 'Kiểm tra: (1) Đã có lệnh bật trap chưa? (2) Cổng UDP nào dùng cho Trap/Inform? (3) Phiên bản SNMP đang dùng là gì?',
    rootCause:
      'Có 3 lỗi đồng thời: (1) Router thiếu lệnh `snmp-server enable traps` nên không gửi thông báo linkDown; (2) Tường lửa chỉ mở UDP 161 (Polling) mà chặn mất UDP 162 (cổng gửi Trap/Inform từ Agent lên NMS); (3) Cấu hình đang dùng SNMPv2c với community `public` truyền chữ rõ — cần nâng cấp lên SNMPv3 cấp độ `authPriv` (SHA + AES).',
    fixCommands: `! 1. Gỡ SNMPv2c kém an toàn và chuyển sang SNMPv3 authPriv
R1(config)# no snmp-server community public RO
R1(config)# snmp-server group NMS_GRP v3 priv
R1(config)# snmp-server user nms_v3 NMS_GRP v3 auth sha AuthKey!2027 priv aes 128 PrivKey!2027
R1(config)# snmp-server host 192.168.100.50 informs version 3 priv nms_v3
R1(config)# snmp-server enable traps snmp linkdown linkup
! 2. Trên Firewall: mở thêm chiều R1 → NMS cổng UDP 162 (Trap/Inform).`,
    verificationCommand: 'show snmp user và show snmp (xác nhận Privacy AES128 và bộ đếm SNMP traps/informs sent tăng)',
  },
  {
    id: 'ts-5-6',
    objectiveCode: '5.6',
    domainId: 'domain-5',
    lessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
    title: 'Syslog Server không nhận được cảnh báo ai đó vừa vào sửa cấu hình (`%SYS-5-CONFIG_I`) dù đã cấu hình `logging host`',
    scenario:
      'Đội An ninh cần nhận ngay trên Syslog Server 192.168.100.50 mỗi khi có kỹ sư sửa cấu hình Router (`%SYS-5-CONFIG_I`). Hiện tại server chỉ nhận được lỗi đứt cổng (`%LINK-3-UPDOWN`), hoàn toàn không thấy log sửa cấu hình.',
    commandUsed: 'show logging',
    showOutput: `R1# show logging
Syslog logging: enabled
    Buffer logging:  level informational, 56 messages logged
    Trap logging: level warnings, 9 message lines logged
        Logging to 192.168.100.50  (udp port 514, link up), 9 message lines logged`,
    questionPrompt: 'Giải thích vì sao `%LINK-3-UPDOWN` tới được Syslog Server còn `%SYS-5-CONFIG_I` lại bị lọc bỏ, và viết lệnh sửa.',
    hint: 'So sánh Severity của `%SYS-5-CONFIG_I` (số 5) với ngưỡng `Trap logging: level warnings` (số 4).',
    rootCause:
      'Router đang đặt `logging trap warnings` (mức 4), nghĩa là chỉ đẩy các bản tin mức 0, 1, 2, 3, 4 về Syslog Server. Thông điệp `%SYS-5-CONFIG_I` có mức Severity = 5 (Notifications) nên bị bộ lọc ngưỡng bỏ qua không gửi về máy chủ!',
    fixCommands: `R1(config)# logging trap notifications
! (hoặc logging trap informational nếu muốn nhận thêm cả mức 6 như ACL log)
R1(config)# end`,
    verificationCommand: 'show logging (xác nhận Trap logging: level notifications và kiểm thử vào/thoát conf t)',
  },
];

export const DOMAIN5_CLI_DRILLS: CliDrill[] = [
  {
    id: 'cli-5-5',
    objectiveCode: '5.5',
    domainId: 'domain-5',
    lessonSlug: '5-5-tu-dong-hoa-mang-voi-ansible',
    title: 'Cài đặt collection cisco.ios và chạy Ansible Playbook kiểm tra cú pháp, dry-run rồi thực thi',
    promptMode: 'control-node$',
    requirements: [
      'Cài bộ sưu tập chính thức `cisco.ios` bằng lệnh `ansible-galaxy`',
      'Kiểm tra cú pháp tệp `playbook.yml` bằng cờ `--syntax-check` với tệp danh bạ `-i inventory.yml`',
      'Chạy thử chế độ mô phỏng an toàn (dry-run) bằng cờ `--check`',
      'Thực thi thật tệp `playbook.yml` với `-i inventory.yml`',
    ],
    expectedLines: [
      'ansible-galaxy collection install cisco.ios',
      'ansible-playbook -i inventory.yml playbook.yml --syntax-check',
      'ansible-playbook -i inventory.yml playbook.yml --check',
      'ansible-playbook -i inventory.yml playbook.yml',
    ],
    acceptableAliases: {
      'ansible-playbook -i inventory.yml playbook.yml --syntax-check': [
        'ansible-playbook --syntax-check -i inventory.yml playbook.yml',
      ],
      'ansible-playbook -i inventory.yml playbook.yml --check': [
        'ansible-playbook --check -i inventory.yml playbook.yml',
      ],
    },
    explanation:
      'Quy trình chuẩn khi chạy Ansible trong vận hành mạng: cài collection → kiểm tra cú pháp YAML (`--syntax-check`) → chạy thử không ghi (`--check`) → chạy thật.',
  },
  {
    id: 'cli-5-6',
    objectiveCode: '5.6',
    domainId: 'domain-5',
    lessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
    title: 'Cấu hình đầy đủ Syslog gửi mức 0–5 về 192.168.100.50 kèm mốc thời gian mili-giây',
    promptMode: 'R1(config)#',
    requirements: [
      'Bật gắn ngày giờ chính xác tới mili-giây cho log (`service timestamps log datetime msec`)',
      'Trỏ máy chủ Syslog về địa chỉ `192.168.100.50`',
      'Đặt mức lọc log đẩy về Syslog Server là `notifications` (gửi mức 0 đến 5)',
      'Bật bộ đệm log trong RAM dung lượng `16384` mức `informational`',
    ],
    expectedLines: [
      'service timestamps log datetime msec',
      'logging host 192.168.100.50',
      'logging trap notifications',
      'logging buffered 16384 informational',
    ],
    acceptableAliases: {
      'logging trap notifications': ['logging trap 5'],
      'logging buffered 16384 informational': ['logging buffered 16384 6'],
    },
    explanation:
      'Ghi nhớ: `logging host <ip>` gửi qua UDP 514, `logging trap notifications` gửi trọn vẹn mức 0–5 (bao gồm `%SYS-5-CONFIG_I`), và `service timestamps log datetime msec` giúp đối chiếu mốc sự cố chuẩn xác.',
  },
];

export const DOMAIN5_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-5-1-1',
    objectiveCode: '5.1',
    domainId: 'domain-5',
    lessonSlug: '5-1-vai-tro-agentic-ai-trong-netops',
    tag: '5.1 Agentic AI',
    front: 'Vòng lặp 4 bước của Agentic AI trong NetOps và 3 rào chắn bắt buộc trên mạng sản xuất (production)?',
    back: '• 4 bước: Observe (log/telemetry) → Reason & Plan (RCA) → Act (gọi công cụ/API) → Verify & Audit.\n• Rào chắn: Human-in-the-Loop (HITL) duyệt thay đổi, phân quyền tối thiểu (Read-Only để chẩn đoán), kiểm thử lab + Audit Log & Rollback.',
  },
  {
    id: 'fc-5-2-1',
    objectiveCode: '5.2',
    domainId: 'domain-5',
    lessonSlug: '5-2-thiet-ke-prompt-generative-ai-netops',
    tag: '5.2 GenAI Prompt',
    front: '4 thành phần cốt lõi khi chọn Prompt gửi tới Generative AI cho NetOps là gì? Thành phần nào phải kiểm tra ĐẦU TIÊN?',
    back: '1. Data Classification (ưu tiên số 1: tuyệt đối xóa password/key/PII, thay IP thật bằng RFC 5737).\n2. Persona (vai trò & OS đích như IOS XE 17).\n3. Instructions (nhiệm vụ, bối cảnh & ràng buộc).\n4. Output Format (bảng, CLI + lệnh verify, YAML/JSON).',
  },
  {
    id: 'fc-5-3-1',
    objectiveCode: '5.3',
    domainId: 'domain-5',
    lessonSlug: '5-3-mo-hinh-quan-tri-mang-sdn-cloud-iac',
    tag: '5.3 SDN & IaC',
    front: 'Phân biệt nhanh Northbound (NBI) vs Southbound (SBI) và điểm khác biệt cốt lõi của Infrastructure as Code (IaC)?',
    back: '• NBI: Controller ↔ Ứng dụng (REST API / HTTPS / JSON).\n• SBI: Controller ↔ Thiết bị mạng (NETCONF, RESTCONF, SSH, CAPWAP).\n• IaC: Lưu trạng thái mạng khai báo dạng mã (YAML/HCL) trong Git (Single Source of Truth), duyệt PR và triển khai chống configuration drift.',
  },
  {
    id: 'fc-5-4-1',
    objectiveCode: '5.4',
    domainId: 'domain-5',
    lessonSlug: '5-4-giam-sat-mang-voi-snmp',
    tag: '5.4 SNMP Ports',
    front: 'Cổng UDP của SNMP Polling vs Trap/Inform và sự khác nhau giữa Trap với Inform?',
    back: '• UDP 161: Manager hỏi Agent (Get, GetNext, GetBulk, Set).\n• UDP 162: Agent báo sự kiện lên Manager (Trap / Inform).\n• Trap: không yêu cầu ACK · Inform (từ v2c+): CÓ yêu cầu NMS trả lời ACK (tin cậy hơn).',
  },
  {
    id: 'fc-5-4-2',
    objectiveCode: '5.4',
    domainId: 'domain-5',
    lessonSlug: '5-4-giam-sat-mang-voi-snmp',
    tag: '5.4 SNMPv3',
    front: '3 mức độ bảo mật của SNMPv3 và vì sao SNMPv2c bị coi là kém an toàn?',
    back: '• SNMPv2c truyền Community String và dữ liệu dạng CHỮ RÕ (plaintext).\n• SNMPv3: noAuthNoPriv (không xác thực/mã hóa) · authNoPriv (chỉ xác thực SHA) · authPriv (vừa xác thực SHA vừa mã hóa AES — chuẩn khuyên dùng!).',
  },
  {
    id: 'fc-5-5-1',
    objectiveCode: '5.5',
    domainId: 'domain-5',
    lessonSlug: '5-5-tu-dong-hoa-mang-voi-ansible',
    tag: '5.5 Ansible Cisco',
    front: 'Kiến trúc của Ansible, plugin kết nối cho Cisco IOS và hai module chính trong collection `cisco.ios`?',
    back: '• Agentless & Push-based qua SSH (TCP 22), viết bằng YAML, có tính lũy đẳng (Idempotency).\n• Kết nối: `ansible_connection: ansible.netcommon.network_cli`, `ansible_network_os: cisco.ios.ios`.\n• Modules: `cisco.ios.ios_command` (lệnh `show`) và `cisco.ios.ios_config` (đẩy cấu hình).',
  },
  {
    id: 'fc-5-6-1',
    objectiveCode: '5.6',
    domainId: 'domain-5',
    lessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
    tag: '5.6 Syslog 0–7',
    front: 'Đọc thuộc 8 mức độ Syslog Severity từ 0 đến 7 (và số nào nghiêm trọng nhất)?',
    back: '0 Emergencies (nặng nhất) · 1 Alerts · 2 Critical · 3 Errors · 4 Warnings · 5 Notifications · 6 Informational · 7 Debugging.\n(Thần chú: Every Awesome Cisco Engineer Will Need Icecream Daily!)',
  },
  {
    id: 'fc-5-6-2',
    objectiveCode: '5.6',
    domainId: 'domain-5',
    lessonSlug: '5-6-doc-hieu-syslog-severity-va-facility',
    tag: '5.6 Syslog Rules',
    front: 'Cổng mặc định Syslog, quy tắc lọc `logging trap 4` và lệnh hiện Syslog trên phiên SSH?',
    back: '• Cổng mặc định: UDP 514.\n• `logging trap 4` (warnings) gửi mức 4 VÀ tất cả mức số NHỎ HƠN (0, 1, 2, 3, 4).\n• Hiện Syslog trực tiếp khi SSH: `terminal monitor` (Privileged EXEC).',
  },
];
