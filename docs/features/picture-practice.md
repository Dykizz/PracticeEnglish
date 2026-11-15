# Phân hệ Luyện Mô tả Tranh (Picture Practice)

> Last verified: 2026-11-15 (commit `4e006c1`)

Phân hệ giúp học viên rèn luyện khả năng quan sát tranh ảnh và viết câu mô tả chính xác (tương tự định dạng câu hỏi TOEIC Writing Question 1–5), tích hợp AI sinh câu mẫu và chấm điểm tức thì.

---

## 1. Tổng quan & Phạm vi

- **Bộ tranh luyện tập (`PicturePracticeSet`)**: Mỗi bộ tranh gồm nhiều hình ảnh độc lập, mỗi ảnh đi kèm 2–3 từ khóa hoặc mẫu ngữ pháp gợi ý bắt buộc phải xuất hiện trong câu trả lời.
- **AI Hỗ trợ Soạn đề (`generate-sentence`)**: Admin tải ảnh lên, AI tự động phân tích và sinh câu mẫu tự nhiên kèm từ khóa mục tiêu.
- **AI Đánh giá Học viên (`evaluate` & `submit`)**: Kiểm tra xem câu mô tả của học viên có chứa đúng từ khóa bắt buộc không, cấu trúc ngữ pháp có chính xác và ngữ nghĩa có phù hợp với ngữ cảnh bức tranh hay không.

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

1. **Từ khóa Bắt buộc (Key Vocabulary)**:
   - Được lưu dưới dạng JSONB trong `PictureSentence.KeyVocabulary`.
   - Thuật toán đánh giá kiểm tra nghiêm ngặt sự hiện diện và dạng chia ngữ pháp (tense/plurality) của các từ khóa này trong câu trả lời của người học.
2. **Tiến trình & Điểm số (`UserPictureSetProgress`)**:
   - Ghi nhận `CompletedQuestionsCount`, `AverageScore`, `BestScore` và `LastAttemptAt`.
3. **Lưu trữ Hình ảnh trên Cloudflare R2**:
   - Hình ảnh bài tập được tải lên bucket R2 qua `MediaController` và phục vụ trực tiếp qua Public CDN Domain.

---

## 3. Luồng Xử lý Chính (Mermaid Flowchart)

```mermaid
flowchart TD
    A["Học viên quan sát Tranh & Từ khóa bắt buộc"] --> B["Nhập câu mô tả tiếng Anh"]
    B --> C["Nhấn Kiểm tra / Gửi đánh giá"]
    C --> D["POST /api/picture-practice-sets/{id}/evaluate"]
    D --> E["PictureEvaluationService gửi prompt tới AI"]
    E --> F{"AI Phân tích câu trả lời"}
    F -->|Thỏa mãn| G["Điểm cao, Feedback tích cực, gợi ý mở rộng câu"]
    F -->|Lỗi ngữ pháp / Thiếu từ khóa| H["Chỉ ra từ khóa còn thiếu & cách sửa"]
    G --> I["Cập nhật tiến độ UserPictureSetProgress"]
    H --> I
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities**:
  - [PicturePracticeSet.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/PicturePracticeSet.cs): Bộ tranh, chủ đề, số câu, lượt nộp bài.
  - [PictureSentence.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/PictureSentence.cs): Hình ảnh URL, câu mẫu, từ khóa JSONB.
  - [UserPictureSetProgress.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/UserPictureSetProgress.cs): Tiến độ của học viên.
  - [PicturePracticeSubmission.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/PicturePracticeSubmission.cs): Kết quả bài làm.
- **Backend Services**:
  - [PicturePracticeSetsController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/PicturePracticeSetsController.cs): CRUD bộ tranh, sinh AI câu mẫu, evaluate, submit.
  - [PicturePracticeService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/PicturePracticeService.cs): Xử lý phân trang và tiến trình.
  - [PictureEvaluationService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/PictureEvaluationService.cs): AI chấm điểm mô tả tranh.
  - [PictureGenerationService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/PictureGenerationService.cs): AI sinh đề mô tả tranh.
- **Frontend Pages**:
  - Danh mục bộ tranh: `src/app/(main)/picture-practice/page.tsx`
  - Phòng làm bài: `src/app/(main)/picture-practice/[id]/page.tsx`
  - Quản trị đề tranh: `src/app/(admin)/admin/picture-practice/page.tsx`

---

## 5. Edge Cases & Lưu ý Vận hành

1. **Ảnh Hỏng / Link Không Tồn Tại**: Giao diện client có fallback hiển thị Skeleton/Error State nếu ảnh tải từ R2 thất bại.
2. **Đồng bộ Tiến độ**: Khi nộp bài hoàn chỉnh (`submit`), hệ thống tự động tính điểm trung bình và cập nhật `UserDailyStudyStat`.
