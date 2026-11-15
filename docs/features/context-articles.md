# Phân hệ Đọc hiểu & Viết lại theo Ngữ cảnh (Context Articles)

> Last verified: 2026-11-15 (commit `4e006c1`)

Phân hệ cung cấp các bài viết theo chủ đề (Topics) và trình độ CEFR (A1–C2), giúp người học vừa luyện đọc hiểu vừa thực hành viết dịch/viết lại từng câu với sự chấm điểm và phản hồi ngữ pháp tức thì từ AI.

---

## 1. Tổng quan & Phạm vi

- **Bài viết đa tầng**: Mỗi bài đọc (`Article`) bao gồm danh sách các câu văn (`ArticleSentence`), trong đó gắn kèm audio riêng biệt và danh sách từ vựng mục tiêu cần ghi nhớ (`SentenceVocabularyItem`).
- **AI Tự động Sinh bài (Generation)**: Admin có thể nhập chủ đề, độ khó và danh sách từ khóa, AI (Semantic Kernel) sẽ tự động tạo bài viết hoàn chỉnh kèm bản dịch tiếng Việt, tách câu và gợi ý từ vựng.
- **AI Đánh giá Viết (Evaluation)**:
  - *Chấm điểm từng câu*: So sánh câu dịch/viết lại của học viên với câu gốc, đánh giá mức độ chính xác ngữ pháp, từ vựng và gợi ý sửa lỗi chi tiết.
  - *Chấm điểm toàn bài (`evaluate-full`)*: Tổng kết điểm số, lưu bài nộp vào `ArticleSubmission` và ghi nhận tiến độ `UserArticleProgress`.

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

1. **Cấu trúc Dữ liệu JSONB trong Câu**:
   - `ArticleSentence.VocabularyItems` được lưu trữ dưới dạng JSONB (`OwnsMany(...).ToJson()`), bao gồm `Word`, `MeaningVi`, `Pos` (Part of Speech) và `StartIndex/EndIndex` trong câu.
2. **Tiến độ Học viên (`UserArticleProgress`)**:
   - Ghi nhận `CompletedSentencesCount`, `IsCompleted` và `LastPracticedAt` cho từng người dùng trên mỗi bài viết.
3. **Sinh Âm thanh Nền (Audio Job Integration)**:
   - Khi Admin kích hoạt `POST /api/articles/{id}/generate-audio-job`, `ArticleAudioJobHandler` sẽ tạo audio cho từng câu văn bằng Kokoro TTS, nén sang OGG Opus và cập nhật đường dẫn `AudioUrl` vào CSDL.

---

## 3. Luồng Xử lý Chính (Mermaid Sequence)

```mermaid
sequenceDiagram
    autonumber
    actor User as Học viên
    participant Web as Next.js Client
    participant API as ArticlesController / ArticleService
    participant AI as ArticleEvaluationService (AI Engine)
    participant DB as PostgreSQL

    User->>Web: Đọc câu và nhập câu viết lại
    User->>Web: Nhấn "Kiểm tra câu này"
    Web->>API: POST /api/articles/{id}/evaluate { sentenceIndex, userText }
    API->>AI: Gửi prompt so khớp ngữ nghĩa & ngữ pháp
    AI-->>API: Feedback, Score (0-100), SuggestedCorrections
    API-->>Web: Trả về kết quả đánh giá câu
    Web-->>User: Hiển thị highlight lỗi sai & lời khuyên

    opt Hoàn thành toàn bài
        User->>Web: Nhấn "Nộp bài viết"
        Web->>API: POST /api/articles/{id}/evaluate-full
        API->>DB: Lưu ArticleSubmission & Cập nhật UserArticleProgress
        API-->>Web: Kết quả tổng thể & Badge hoàn thành
    end
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities**:
  - [Article.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/Article.cs): Bài viết, tiêu đề song ngữ, chủ đề, cấp độ, trạng thái xuất bản.
  - [ArticleSentence.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/ArticleSentence.cs): Từng câu trong bài, audio và danh sách từ vựng JSONB.
  - [UserArticleProgress.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/UserArticleProgress.cs): Tiến độ học của người dùng.
  - [ArticleSubmission.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/ArticleSubmission.cs): Lịch sử các bài nộp.
- **Backend Services**:
  - [ArticlesController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/ArticlesController.cs): Endpoints quản trị, sinh AI, chấm điểm và xem submission.
  - [ArticleService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/ArticleService.cs): Quản lý CRUD bài đọc và tiến độ.
  - [ArticleGenerationService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/ArticleGenerationService.cs): Prompt sinh bài viết mới.
  - [ArticleEvaluationService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/ArticleEvaluationService.cs): Prompt chấm điểm câu văn.
- **Frontend Pages**:
  - Danh sách bài đọc: [src/app/(main)/articles/page.tsx](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/articles/page.tsx)
  - Phòng đọc & viết: `src/app/(main)/articles/[id]/page.tsx`
  - Quản trị bài viết: `src/app/(admin)/admin/articles/page.tsx`

---

## 5. Edge Cases & Lưu ý Vận hành

1. **Xóa mềm Bài viết**: `Article` áp dụng `DeletedAt`. Khi bị xóa mềm, toàn bộ câu văn, tiến độ và bài nộp liên quan tự động bị ẩn trong các truy vấn người dùng.
2. **Khả năng Chịu lỗi của AI**: Nếu AI trả về kết quả không khớp định dạng JSON mong đợi, `AiEvaluationEngine` sẽ thực hiện retry hoặc chuyển đổi fallback sang dạng đánh giá cơ bản thay vì throw exception 500.
