---
title: "Thiết kế & thẩm định Prompt cho Generative AI trong quản trị mạng"
objectiveCode: "5.2"
objectiveTitleEn: "5.2 Select a prompt to send to a generative AI system to support network operations considering prompt components such as data classification, output format, persona, and instructions"
domainId: "domain-5"
order: 31
summary: "Nắm vững 4 thành phần cốt lõi khi chọn hoặc viết prompt gửi tới Generative AI trong NetOps: phân loại & ẩn danh dữ liệu (Data Classification), vai trò (Persona), chỉ dẫn ràng buộc (Instructions) và định dạng đầu ra (Output Format)."
estimatedMinutes: 30
labTools: ["Lý thuyết"]
keyTerms: ["Prompt Engineering", "Data Classification & Sanitization", "Persona", "Instructions & Constraints", "Output Format", "RFC 5737 Documentation IPs"]
---

## 1. Mục tiêu blueprint & Học xong làm được gì

**Mã mục tiêu chính thức:** `5.2` — *Select a prompt to send to a generative AI system to support network operations considering prompt components such as data classification, output format, persona, and instructions* (Domain 5.0 – 10%).

Học xong bài này, bạn sẽ làm được:
- Nhận diện và áp dụng đầy đủ **4 thành phần của một prompt chuẩn NetOps**: **Data Classification (phân loại & ẩn danh dữ liệu)**, **Persona (vai trò)**, **Instructions (chỉ dẫn & ràng buộc)** và **Output Format (định dạng đầu ra)**.
- Phát hiện ngay các rủi ro rò rỉ dữ liệu nhạy cảm (**PII – Personally Identifiable Information**, dữ liệu định danh cá nhân như tên/email/SĐT khách hàng, mật khẩu băm, khóa chia sẻ TACACS+/IPsec, SNMP community string, IP Public nội bộ) trước khi gửi bất kỳ đoạn log/config nào tới hệ thống Generative AI công cộng.
- Lựa chọn đúng prompt tối ưu nhất trong các tình huống thi trắc nghiệm CCNA v2.0 (khi cho 4 phương án prompt khác nhau).

## 2. Vì sao cần? (Ví dụ thực tế)

Một kỹ sư trẻ gặp lỗi cấu hình NAT + VPN trên Router biên, liền copy **nguyên xi toàn bộ file `show running-config`** — chứa cả chuỗi mật khẩu `secret`, khóa `tacacs-server key`, chuỗi `snmp-server community`, tên miền và địa chỉ IP thật của khách hàng — rồi dán thẳng vào một công cụ Generative AI miễn phí công khai trên Internet với câu hỏi cộc lốc: *"Sửa lỗi giùm mình!"*.

Hậu quả kép:
1. **Sự cố rò rỉ an ninh nghiêm trọng:** Dữ liệu mật của doanh nghiệp có nguy cơ bị lưu log hoặc dùng để huấn luyện mô hình bên ngoài!
2. **Câu trả lời kém chất lượng:** Do không nói rõ phiên bản IOS XE, mục tiêu hay định dạng mong muốn, AI trả lời lan man, đưa ra lệnh của dòng thiết bị khác không chạy được.

Mục tiêu `5.2` rèn cho bạn phản xạ chọn **prompt vừa AN TOÀN về dữ liệu, vừa CHÍNH XÁC về kỹ thuật**.

## 3. Giải thích khái niệm: 4 trụ cột của Prompt trong NetOps

<svg viewBox="0 0 700 185" class="w-full my-5 rounded-xl border border-line bg-canvas p-3" role="img" aria-label="4 thành phần cốt lõi của một Prompt an toàn trong NetOps: Data Classification, Persona, Instructions và Output Format">
  <style>
    .p-t { font: 700 12px "Be Vietnam Pro", sans-serif; fill: var(--text-ink); }
    .p-m { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--brand-accent); }
    .p-o { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-ok); }
    .p-w { font: 700 10.5px "JetBrains Mono", monospace; fill: var(--status-warn); }
    .p-s { font: 500 10px "JetBrains Mono", monospace; fill: var(--text-muted); }
  </style>
  <rect x="16" y="16" width="322" height="72" rx="10" fill="var(--status-warn-soft)" stroke="var(--status-warn)" stroke-width="1.6"/>
  <text x="177" y="37" text-anchor="middle" class="p-w">1. Data Classification (Ưu tiên số 1!)</text>
  <text x="177" y="56" text-anchor="middle" class="p-t">Phân loại &amp; Ẩn danh dữ liệu nhạy cảm</text>
  <text x="177" y="74" text-anchor="middle" class="p-s">Xóa key/password/PII · Đổi IP thật → RFC 5737</text>

  <rect x="362" y="16" width="322" height="72" rx="10" fill="var(--brand-accent-soft)" stroke="var(--brand-accent)"/>
  <text x="523" y="37" text-anchor="middle" class="p-m">2. Persona (Vai trò chuyên môn)</text>
  <text x="523" y="56" text-anchor="middle" class="p-t">Định hình góc nhìn &amp; nền tảng hệ thống</text>
  <text x="523" y="74" text-anchor="middle" class="p-s">"Đóng vai kỹ sư CCNP chuyên Cisco IOS XE 17"</text>

  <rect x="16" y="102" width="322" height="72" rx="10" fill="var(--surface-panel)" stroke="var(--border-line)"/>
  <text x="177" y="123" text-anchor="middle" class="p-m">3. Instructions &amp; Context (Chỉ dẫn)</text>
  <text x="177" y="142" text-anchor="middle" class="p-t">Nêu rõ mục tiêu, bối cảnh &amp; ràng buộc</text>
  <text x="177" y="160" text-anchor="middle" class="p-s">Nền tảng, giao thức, không dùng lệnh cũ/đứt mạng</text>

  <rect x="362" y="102" width="322" height="72" rx="10" fill="var(--status-ok-soft)" stroke="var(--status-ok)"/>
  <text x="523" y="123" text-anchor="middle" class="p-o">4. Output Format (Định dạng đầu ra)</text>
  <text x="523" y="142" text-anchor="middle" class="p-t">Chỉ định cấu trúc trả lời để dùng ngay</text>
  <text x="523" y="160" text-anchor="middle" class="p-s">Bảng so sánh · CLI + lệnh verify · YAML/JSON</text>
</svg>

### Chi tiết từng thành phần (Đặc biệt chú ý quy tắc Phân loại dữ liệu!)

1. **Data Classification (Phân loại dữ liệu — Bộ lọc sống còn trước khi bấm Gửi!):**
   - **Public (Công khai):** Tài liệu chuẩn RFC, cú pháp lệnh IOS chung → gửi thoải mái.
   - **Internal (Nội bộ):** Sơ đồ logic chung đã ẩn danh, cấu hình mẫu sạch → chỉ gửi sau khi kiểm tra chính sách công ty hoặc dùng AI doanh nghiệp nội bộ.
   - **Confidential / Restricted (Mật / Hạn chế):** Mật khẩu, mã băm (`secret 5/9`), khóa TACACS+/RADIUS/IPsec PSK, SNMP community string, chứng chỉ khóa riêng (private key), địa chỉ IP thật/tên máy chủ nhạy cảm, thông tin cá nhân khách hàng (**PII**) → **TUYỆT ĐỐI KHÔNG gửi lên hệ thống GenAI công cộng!**
   - **Kỹ thuật Sanitization (Làm sạch/Ẩn danh dữ liệu):** Trước khi đưa cấu hình hoặc log vào prompt, luôn thay thế mật khẩu/key bằng `<REDACTED>`, đổi hostname thật thành `R1`/`SW1`, và thay IP Public thật bằng dải IP tài liệu chuẩn **RFC 5737** (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`).
2. **Persona (Vai trò):** Chỉ định rõ AI đóng vai ai (ví dụ: *"Bạn là kỹ sư mạng cấp cao chuyên về chuyển mạch Cisco Catalyst IOS XE 17.9"*). Giúp AI bám sát đúng cú pháp IOS XE thay vì lẫn sang IOS cũ, **NX-OS** (hệ điều hành dòng Switch trung tâm dữ liệu Cisco Nexus) hay Juniper.
3. **Instructions (Chỉ dẫn & Ràng buộc):** Nêu chính xác nhiệm vụ cần làm + bối cảnh kỹ thuật + các ràng buộc an toàn (ví dụ: *"Phân tích đoạn output `show ip ospf neighbor` đã ẩn danh bên dưới, liệt kê 3 nguyên nhân có khả năng nhất gây kẹt ở trạng thái EXSTART và chỉ dùng các lệnh chỉ-đọc `show` để xác minh"*).
4. **Output Format (Định dạng đầu ra):** Quy định cấu trúc đầu ra để đọc nhanh hoặc nạp trực tiếp vào công cụ khác — ví dụ: **bảng Markdown**, **khối lệnh Cisco IOS kèm chú thích**, **JSON/YAML hợp lệ cho Ansible**, hoặc **danh sách bước kiểm tra đánh số**.

## 4. So sánh trực tiếp: Prompt KÉM vs Prompt CHUẨN NETOPS

### Prompt KÉM (Rò rỉ dữ liệu & Mơ hồ — LOẠI NGAY trong phòng thi!)
```ios-output
"Sửa giúp tôi lỗi OSPF trên router lõi công ty ABC (IP public 113.160.xx.xx,
enable secret 9 $9$x8K..., tacacs key ProdKey#2026). Đây là full running-config..."
```
*Vì sao sai hoàn toàn?* (1) Làm lộ dữ liệu **Restricted** (mật khẩu băm, khóa TACACS+, IP thật, tên công ty); (2) Không có Persona, không rõ phiên bản hệ điều hành; (3) Không chỉ định định dạng đầu ra; (4) Không nêu triệu chứng hay ràng buộc an toàn.

### Prompt CHUẨN NETOPS (Đủ cả 4 thành phần — ĐÁP ÁN MẪU!)
```ios-output
[Persona] Bạn là kỹ sư mạng chuyên sâu về Cisco IOS XE 17.9.
[Data Classification] Dữ liệu dưới đây đã được ẩn danh hoàn toàn (dùng IP lab RFC 5737,
đã xóa toàn bộ mật khẩu và thông tin nhận dạng tổ chức).
[Instructions] Dựa trên đoạn output `show ip ospf interface Gi0/1` giữa R1 (198.51.100.1)
và R2 (198.51.100.2) dưới đây, hãy:
  1. Xác định nguyên nhân hai thiết bị kẹt ở trạng thái EXSTART.
  2. Đề xuất lệnh khắc phục trên R2 mà không làm khởi động lại tiến trình OSPF.
[Output Format] Trình bày gồm 3 phần ngắn gọn: (a) Nguyên nhân gốc, (b) Khối lệnh Cisco CLI
kèm mode cấu hình, và (c) 2 lệnh `show` để xác minh sau khi sửa.
```

## 5. Lab thực hành (Bài tập ẩn danh cấu hình trước khi hỏi AI)

Lấy một đoạn cấu hình mẫu từ bài Lab `4.1` (AAA) hoặc `4.3` (NAT) của bạn, thực hiện quy trình **3 bước làm sạch** trước khi đưa vào công cụ AI:
1. Dùng trình soạn thảo tìm và thay thế toàn bộ các dòng `secret`, `password`, `key`, `snmp-server community` thành `<REDACTED>`.
2. Thay tên công ty và IP Public thật bằng `CORP-R1` và `203.0.113.x`.
3. Viết hoàn chỉnh 1 prompt đủ 4 khối **[Persona] + [Data Sanitization] + [Instructions] + [Output Format]** yêu cầu AI tạo bảng đối chiếu kiểm tra an ninh cho đoạn cấu hình đó.

## 6. Lỗi hay gặp và cách troubleshoot (Mẹo loại trừ trắc nghiệm 5.2)

1. **Thấy một prompt viết rất chi tiết Persona & Format nhưng bên trong lại dán IP thật, tên khách hàng hoặc `enable secret`:** **Loại ngay lập tức!** Quy tắc bảo mật dữ liệu (**Data Classification**) luôn là điều kiện tiên quyết ưu tiên cao nhất.
2. **Viết prompt thiếu ràng buộc hệ điều hành (Platform/OS):** Dễ khiến AI trả về lệnh của Cisco ASA hoặc IOS 12 cũ (như `tacacs-server host` đã lỗi thời) thay vì cú pháp IOS XE 17 hiện đại (`tacacs server`).
3. **Không yêu cầu định dạng đầu ra (`Output Format`) khi cần tích hợp tự động hóa:** Nếu muốn lấy danh sách VLAN đẩy vào script Python hoặc Ansible, phải yêu cầu rõ *"trả về duy nhất khối YAML/JSON hợp lệ, không kèm văn bản giải thích bên ngoài"*.

## 7. Bài tập

Hoàn thành 2 câu trắc nghiệm chọn prompt đạt chuẩn & phân loại dữ liệu, 1 bài rà soát lỗi bảo mật trong một prompt thực tế và 1 flashcard bên dưới.

## 8. Tóm tắt 5 dòng

1. Một prompt chất lượng cao trong NetOps phải cân nhắc đủ 4 thành phần: **Data Classification**, **Persona**, **Instructions** và **Output Format**.
2. **Data Classification** là nguyên tắc tối thượng: tuyệt đối không gửi dữ liệu **Confidential/Restricted** (password, key, PII, IP thật) lên GenAI công cộng; luôn ẩn danh (`<REDACTED>`, IP chuẩn **RFC 5737**).
3. **Persona** (vai trò + nền tảng hệ điều hành như Cisco IOS XE 17) giúp định hướng đúng ngữ cảnh kỹ thuật và cú pháp lệnh.
4. **Instructions** nêu rõ mục tiêu, triệu chứng, bối cảnh và các ràng buộc vận hành (không làm đứt dịch vụ, ưu tiên lệnh xác minh chỉ đọc).
5. **Output Format** ép AI trả lời đúng cấu trúc cần dùng (bảng so sánh, khối CLI theo mode, checklist, JSON/YAML), giúp kiểm chứng và ứng dụng nhanh hơn nhiều lần.

## 9. Nguồn tham khảo

- Cisco Learning Network — *CCNA 200-301 v2.0 Exam Topics (Objective 5.2)*: [learningnetwork.cisco.com/s/ccna-exam-topics](https://learningnetwork.cisco.com/s/ccna-exam-topics)
- IETF RFC 5737 — *IPv4 Address Blocks Reserved for Documentation (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24)*: [datatracker.ietf.org/doc/html/rfc5737](https://datatracker.ietf.org/doc/html/rfc5737)
- OWASP Top 10 for Large Language Model Applications — *Sensitive Information Disclosure*: [owasp.org/www-project-top-10-for-large-language-model-applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/)
