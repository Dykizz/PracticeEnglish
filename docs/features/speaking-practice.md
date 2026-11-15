# Phân hệ Luyện Nói & Phản xạ Phát âm (Speaking Practice)

> Last verified: 2026-11-15 (commit `4e006c1`)

Phân hệ hỗ trợ người học luyện nói tiếng Anh theo từng chủ đề hoặc tình huống phản xạ giao tiếp, kết hợp công nghệ **Nhận dạng giọng nói (STT)** qua Cloudflare Workers AI Whisper và **Chấm điểm phản xạ phát âm (AI Speech Evaluation)** qua Semantic Kernel.

---

## 1. Tổng quan & Phạm vi

- **Bài luyện nói theo kịch bản (`SpeakingPractice`)**: Gồm các bước (`Steps` dạng JSONB) hướng dẫn người học trả lời câu hỏi, diễn đạt ý kiến hoặc mô tả tình huống.
- **Ghi âm Trình duyệt & Gỡ băng STT**: Trình duyệt thu âm qua Web Audio API (MediaRecorder), gửi stream âm thanh lên server để gọi mô hình `@cf/openai/whisper-large-v3-turbo` của Cloudflare Workers AI.
- **AI Đánh giá Phát âm & Độ trôi chảy**: Dựa trên văn bản đã gỡ băng, AI so khớp với nội dung mục tiêu, đánh giá độ rõ ràng, từ vựng sử dụng, lỗi ngữ pháp và đưa ra lời khuyên cải thiện.

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

1. **Khả năng Chịu tải của STT (`CloudflareWhisperService`)**:
   - Sử dụng Typed HttpClient kết nối đến Cloudflare Workers AI với timeout 60 giây.
   - Luồng âm thanh được chuyển đổi sang Base64 và gửi tới mô hình Whisper Large v3 Turbo, trả về nội dung nhận dạng kèm `WordCount`.
2. **Đánh giá Đa bước (`evaluate-steps` & `evaluate-speech`)**:
   - `evaluate-steps`: Đánh giá phản xạ theo từng câu hỏi / từng bước của kịch bản nói.
   - `evaluate-speech`: Đánh giá tổng thể cả bài nói (độ lưu loát, tính mạch lạc, vốn từ, ngữ pháp).
3. **AI Gợi ý Kịch bản (`generate-suggestion`)**:
   - Cung cấp câu mẫu hoặc ý tưởng gợi ý (ideas/bullet points) khi người học bị "bí từ" trong lúc luyện nói.

---

## 3. Luồng Xử lý Chính (Mermaid Sequence)

```mermaid
sequenceDiagram
    autonumber
    actor User as Học viên
    participant Web as Next.js Client (MediaRecorder)
    participant API as SpeakingPracticesController
    participant Whisper as Cloudflare Whisper AI (STT)
    participant AI as SpeakingEvaluationService (LLM)

    User->>Web: Nhấn "Bắt đầu nói" và ghi âm câu trả lời
    User->>Web: Nhấn "Dừng và Gửi"
    Web->>API: POST /api/speaking-practice/transcribe (Audio Blob/Multipart)
    API->>Whisper: Gửi Base64 audio tới @cf/openai/whisper-large-v3-turbo
    Whisper-->>API: Trả về văn bản đã gỡ băng (Transcribed Text)
    API-->>Web: Trả về text cho học viên xem lại
    
    User->>Web: Xác nhận chấm điểm
    Web->>API: POST /api/speaking-practice/evaluate-speech { text, targetTopic }
    API->>AI: Gửi prompt đánh giá phát âm & độ lưu loát
    AI-->>API: Điểm số, Điểm mạnh, Điểm cần cải thiện
    API-->>Web: Hiển thị bảng phân tích chi tiết
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities**:
  - [SpeakingPractice.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/SpeakingPractice.cs): Bài luyện nói, chủ đề, cấp độ, kịch bản các bước JSONB.
- **Backend Services**:
  - [SpeakingPracticesController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/SpeakingPracticesController.cs): CRUD bài nói, gỡ băng STT, chấm điểm phản xạ, sinh gợi ý.
  - [CloudflareWhisperService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/CloudflareWhisperService.cs): Tích hợp Cloudflare AI Whisper STT.
  - [SpeakingPracticeService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/SpeakingPracticeService.cs): Quản lý dữ liệu bài nói.
  - [SpeakingPracticeEvaluationService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/SpeakingPracticeEvaluationService.cs): Chấm điểm bài nói.
  - [SpeakingPracticeGenerationService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/SpeakingPracticeGenerationService.cs): Sinh câu gợi ý.
- **Frontend Pages**:
  - Danh mục bài nói: `src/app/(main)/speaking-practice/page.tsx`
  - Phòng luyện nói & thu âm: `src/app/(main)/speaking-practice/[id]/page.tsx`
  - Quản trị đề nói: `src/app/(admin)/admin/speaking-practice/page.tsx`

---

## 5. Edge Cases & Lưu ý Vận hành

1. **Âm thanh Rỗng / Quá ngắn**: `CloudflareWhisperService` kiểm tra kích thước `MemoryStream`. Nếu stream rỗng, hệ thống trả về kết quả trống an toàn thay vì bắn request lỗi sang Cloudflare.
2. **Quyền Truy cập Microphone**: Giao diện client kiểm tra trạng thái cấp quyền microphone của trình duyệt trước khi kích hoạt `MediaRecorder`.
