# Phân hệ Quản lý Bộ thẻ Từ vựng & Thuật toán SM-2 (Vocabulary & SRS)

> Last verified: 2026-11-22 (pending commit)

Phân hệ quản lý kho từ vựng tiếng Anh theo bộ thẻ (Decks) và chủ đề (Topics), tích hợp thuật toán lặp lại ngắt quãng **SuperMemo SM-2** để tối ưu hóa khả năng ghi nhớ dài hạn của người học.

---

## 1. Tổng quan & Phạm vi

- **Bộ thẻ & Từ vựng**: Người dùng có thể tự tạo bộ thẻ cá nhân hoặc học các bộ thẻ hệ thống (`IsSystem`, `IsPublic`). Mỗi bộ thẻ liên kết nhiều từ vựng qua bảng trung gian `DeckVocabulary`.
- **Hàng đợi Ôn tập (SRS Due Queue)**: Hệ thống tự động tính toán các từ vựng đến hạn cần ôn (`NextReviewAt <= UtcNow`) trên toàn bộ các bộ thẻ của người dùng.
- **Chế độ Luyện tập**: Hỗ trợ Flashcard lật mặt, Trắc nghiệm 4 đáp án (sử dụng `distractor-pool` từ vựng cùng cấp độ CEFR), gõ từ và đánh giá độ nhớ (Again, Hard, Good, Easy tương ứng rating 1–4).

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

1. **Thuật toán SM-2 Chuẩn hóa ([Sm2Algorithm.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/Algorithms/Sm2Algorithm.cs))**:
   - `EaseFactor`: Bắt đầu ở mức mặc định `2.5`, không bao giờ giảm xuống dưới `MinEaseFactor = 1.3`.
   - Đánh giá Rating (1 đến 4):
     - **1 (Again / Quên hoàn toàn)**: Reset `Repetition = 0`, `IntervalDays = 0`, giảm `EaseFactor` đi `0.2`, chuyển về trạng thái `SrsState.Learning`.
     - **2 (Hard / Nhớ khó khăn)**: Giữ nguyên `Repetition`, tăng nhẹ khoảng cách `intervalDays * 1.2`, giảm `EaseFactor` đi `0.15`.
     - **3 (Good / Nhớ tốt)**: Tăng `Repetition + 1`, khoảng cách lần lượt là `1 ngày` -> `4 ngày` -> `Interval * EaseFactor`.
     - **4 (Easy / Rất dễ)**: Tăng `Repetition + 1`, khoảng cách dài hơn (`3 ngày` -> `7 ngày` -> `Interval * EaseFactor * 1.3`), tăng `EaseFactor` thêm `0.15`.
2. **Chuyển Trạng thái Thẻ (`SrsState`)**:
   - `New`: Từ mới chưa từng học.
   - `Learning`: Đang trong giai đoạn làm quen lặp lại nhiều lần.
   - `Review`: Đang trong chu kỳ ngắt quãng ổn định (`IntervalDays >= 6`).
   - `Mastered`: Đã ghi nhớ bền vững (`IntervalDays >= 21` ngày).
3. **Giới hạn Học hàng ngày**:
   - Mặc định mỗi phiên học chuẩn (`Standard`) chỉ nạp tối đa 15 thẻ mới (`MaxNewCardsPerStandardSession`) kết hợp với các thẻ đến hạn để tránh quá tải nhận thức.
4. **Distractor Pool (Sinh câu hỏi Trắc nghiệm)**:
   - Endpoint `GET /api/decks/study/distractor-pool` tự động trích xuất các từ vựng ngẫu nhiên khác có cùng từ loại (`PartOfSpeech`) hoặc cùng cấp độ để làm 3 phương án nhiễu tự nhiên.
5. **Ranh giới Sở hữu Bộ thẻ (`DeckService.EnsureOwnership`)**:
   - Bộ thẻ hệ thống (`IsSystem = true`) chỉ nhân sự có quyền `Decks.CreateSystem` / `UpdateSystem` / `DeleteSystem` / `Publish` được phép thao tác.
   - Bộ thẻ cá nhân (`IsSystem = false`) chỉ chính chủ sở hữu (`CreatedByUserId`) mới được sửa/xóa hoặc thêm/bớt từ; ngay cả Admin cũng không được sửa/xóa bộ thẻ cá nhân của người dùng khác.
6. **Giới hạn Từ vựng Cá nhân (`MaxPersonalWordsPerUser = 500`)**:
   - Tổng số từ vựng trong toàn bộ các bộ thẻ cá nhân (`IsSystem = false`) của mỗi tài khoản **chỉ mang vai trò `User`** không được vượt quá **500 từ** (kiểm tra tập trung tại [DeckService.cs](../../PracticeEnglish.Api/Services/DeckService.cs) qua `IUserSecurityCacheService` cho mọi luồng thêm từ đơn lẻ và hàng loạt). Các vai trò quản trị/biên tập cấp cao hơn không bị giới hạn này.

---

## 3. Luồng Xử lý Chính (Mermaid Flowchart)

```mermaid
flowchart TD
    Card[Học viên xem Flashcard / Trắc nghiệm] --> Rate{Học viên đánh giá độ nhớ}
    Rate -->|Rating 1: Again| R1["Reset Repetition = 0<br/>Interval = 0<br/>State = Learning"]
    Rate -->|Rating 2: Hard| R2["Giữ Repetition<br/>Interval * 1.2<br/>State = Learning"]
    Rate -->|Rating 3: Good| R3["Repetition + 1<br/>Interval * EaseFactor<br/>State = Review/Mastered"]
    Rate -->|Rating 4: Easy| R4["Repetition + 1<br/>Interval * EaseFactor * 1.3<br/>EaseFactor + 0.15"]
    
    R1 --> Save["Lưu UserVocabProgress & Cập nhật UserDailyStudyStat"]
    R2 --> Save
    R3 --> Save
    R4 --> Save
    Save --> Next[Chuyển thẻ tiếp theo trong hàng đợi]
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities**:
  - [Vocabulary.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/Vocabulary.cs): Từ vựng, phiên âm IPA, nghĩa tiếng Việt, câu ví dụ, audio URL.
  - [Deck.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/Deck.cs): Bộ thẻ từ vựng.
  - [DeckVocabulary.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/DeckVocabulary.cs): Liên kết N-N giữa Deck và Vocabulary kèm thứ tự `OrderIndex`.
  - [UserVocabProgress.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/UserVocabProgress.cs): Dữ liệu SM-2 của từng người dùng với từng từ.
- **Backend Services**:
  - [DecksController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/DecksController.cs): API quản lý bộ thẻ, hàng đợi ôn tập (`due`, `study-queue`), đánh giá thẻ (`rate`), chuỗi streak.
  - [VocabulariesController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/VocabulariesController.cs): Quản trị kho từ vựng chung.
  - [SrsStudyService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/SrsStudyService.cs): Điều phối hàng đợi ôn tập và tính toán tiến độ.
  - [Sm2Algorithm.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/Algorithms/Sm2Algorithm.cs): Thuật toán SM-2 thuần túy.
- **Frontend Pages & Hooks**:
  - Danh sách bộ thẻ: [src/app/(main)/decks/page.tsx](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/decks/page.tsx)
  - Không gian học SRS: [src/app/(main)/decks/study/page.tsx](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/decks/study/page.tsx)
  - Hook học tập: `useSRSStudySession.ts` colocated tại `decks/study/hooks/`.

---

## 5. Edge Cases & Lưu ý Vận hành

1. **Tránh Nhân bản Từ vựng**: Theo chuẩn [GEMINI.md](file:///d:/PracticeEnglish/GEMINI.md), các từ vựng chung được liên kết Many-to-Many (`DeckVocabulary`) thay vì tạo mới entity `Vocabulary` mỗi lần thêm vào bộ thẻ. Xóa bộ thẻ chỉ xóa liên kết, không xóa thực thể từ vựng.
2. **Tạo Âm thanh Nền Hàng loạt**: Nút "Tạo âm thanh hàng loạt" cho bộ thẻ sẽ đẩy job vào `AudioGenerationBackgroundWorker` để sinh audio OGG qua Kokoro ONNX mà không làm treo giao diện.
