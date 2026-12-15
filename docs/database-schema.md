# Sơ đồ Cơ sở Dữ liệu & Quy ước Mô hình Hóa

> Last verified: 2026-12-15 (commit `ff7af53`)

Hệ thống sử dụng **PostgreSQL 16** kết hợp **Entity Framework Core 10 (Npgsql)**. Tài liệu này tổng hợp cấu trúc bảng, quan hệ thực thể và các pattern dữ liệu đặc thù.

---

## 1. Sơ đồ Quan hệ Thực thể (ER Diagram)

### 1.1 Cụm TOEIC Suite & Luyện tập Chuyên sâu
```mermaid
erDiagram
    ToeicExam ||--o{ ToeicQuestionGroup : "gồm các nhóm câu hỏi"
    ToeicQuestionGroup ||--o{ ToeicQuestion : "chứa 1 hoặc nhiều câu"
    ToeicExam ||--o{ ToeicExamSession : "phiên làm bài dở"
    ToeicExam ||--o{ ToeicExamSubmission : "bài thi đã nộp"
    ToeicQuestion ||--o{ ToeicQuestionDailyStat : "thống kê tỷ lệ chọn"
    ToeicExam ||--o{ UserToeicDictationProgress : "tiến độ chép chính tả"
    ToeicQuestion ||--o{ UserToeicWrongQuestion : "sổ tay câu sai (nợ x2)"
    AppUser ||--o{ ToeicExamSession : "sở hữu"
    AppUser ||--o{ ToeicExamSubmission : "nộp bài"
    AppUser ||--o{ UserToeicDictationProgress : "học chép"
    AppUser ||--o{ UserToeicWrongQuestion : "ghi nhận sai"

    ToeicExam {
        uuid Id PK
        string Title
        string Slug UK
        int Year
        int TotalQuestions
        int ParticipantsCount
        bool IsPublished
        datetime DeletedAt
    }
    ToeicQuestionGroup {
        uuid Id PK
        uuid ExamId FK
        int PartNumber
        string AudioUrl
        jsonb Passages
    }
    ToeicQuestion {
        uuid Id PK
        uuid GroupId FK
        int QuestionNumber
        string CorrectChoice
        jsonb Options
        jsonb EvidenceRegions
    }
    ToeicExamSession {
        uuid Id PK
        string UserId FK
        uuid ExamId FK
        string Mode
        int RemainingTimeSeconds
        int ElapsedTimeSeconds
        jsonb Answers
        jsonb PartTimeSpent
        datetime LastActiveAt
        bool IsSubmitted
    }
    ToeicExamSubmission {
        uuid Id PK
        string UserId FK
        uuid ExamId FK
        int ListeningScore
        int ReadingScore
        int TotalScore
        jsonb PartScores
        jsonb Answers
        datetime CompletedAt
    }
    UserToeicWrongQuestion {
        uuid Id PK
        string UserId FK
        uuid QuestionId FK
        int WrongCount
        string LastSelectedChoice
        datetime LastWrongAt
    }
    UserToeicDictationProgress {
        uuid Id PK
        string UserId FK
        uuid ExamId FK
        int CompletedCount
        datetime LastPracticedAt
    }
```

### 1.2 Cụm Từ vựng, Spaced Repetition (SRS) & Thống kê Người dùng
```mermaid
erDiagram
    Topic ||--o{ Deck : "phân loại"
    Deck ||--o{ DeckVocabulary : "liên kết N-N"
    Vocabulary ||--o{ DeckVocabulary : "thuộc nhiều bộ thẻ"
    AppUser ||--o{ Deck : "sở hữu deck cá nhân"
    AppUser ||--o{ UserVocabProgress : "tiến độ SRS theo từ"
    Vocabulary ||--o{ UserVocabProgress : "trạng thái ôn tập"
    AppUser ||--o{ UserDailyStudyStat : "nhật ký học theo ngày"

    Topic {
        uuid Id PK
        string Name
        string Slug UK
    }
    Deck {
        uuid Id PK
        string Title
        string Slug UK
        string UserId FK
        bool IsPublic
        datetime DeletedAt
    }
    Vocabulary {
        uuid Id PK
        string Word
        string Ipa
        string MeaningVi
        string AudioUrl
    }
    DeckVocabulary {
        uuid DeckId PK,FK
        uuid VocabularyId PK,FK
        int OrderIndex
    }
    UserVocabProgress {
        uuid Id PK
        string UserId FK
        uuid VocabularyId FK
        string State
        int Repetition
        float IntervalDays
        float EaseFactor
        datetime NextReviewAt
    }
    UserDailyStudyStat {
        uuid Id PK
        string UserId FK
        date StudyDate
        int ReviewCount
    }
```

### 1.3 Cụm Tài khoản & Phân cấp Quyền (Hierarchical RBAC)
```mermaid
erDiagram
    AppUser ||--o{ AspNetUserRoles : "mang nhiều vai trò"
    AppRole ||--o{ AspNetUserRoles : "được gán cho"
    AppRole ||--o{ RolePermission : "cấp quyền"
    Permission ||--o{ RolePermission : "thuộc vai trò"
    AppUser ||--o| AppUser : "khóa bởi (LockedById)"
    AppUser ||--o{ Feedback : "gửi góp ý (UserId, nullable)"
    AppUser ||--o{ Feedback : "xử lý góp ý (HandledById, nullable)"
    Feedback ||--o{ FeedbackMessage : "chuỗi trao đổi (Cascade)"
    AppUser ||--o{ FeedbackMessage : "gửi tin nhắn (SenderUserId, SetNull)"
    AppUser ||--o{ Notification : "nhận thông báo cá nhân (UserId, Cascade)"
    AppUser ||--o{ Notification : "tạo bởi quản trị viên (CreatedById, SetNull)"
    AppUser ||--o{ UserBroadcastNotificationRead : "đánh dấu đã đọc Broadcast"
    Notification ||--o{ UserBroadcastNotificationRead : "biên nhận đọc Broadcast (Cascade)"

    AppUser {
        string Id PK
        string Email UK
        string FullName
        string AvatarUrl
        int DailyGoal
        bool IsActive
        string LockedReason
        datetime LockedAt
        string LockedById FK
        datetime LastLoginAt
    }
    AppRole {
        string Id PK
        string Name UK
        string DisplayName
        int HierarchyLevel
        bool IsSystem
    }
    Permission {
        string Code PK
        string Module
        string Name
        int DisplayOrder
    }
    RolePermission {
        string RoleId PK,FK
        string PermissionCode PK,FK
    }
    Feedback {
        uuid Id PK
        string UserId FK
        string Category
        string Status
        string Content
        string ContactEmail
        string PageUrl
        jsonb AttachmentUrls
        string HandledById FK
        datetime RepliedAt
        datetime UserLastReadAt
        datetime AdminLastReadAt
        datetime CreatedAt
    }
    FeedbackMessage {
        uuid Id PK
        uuid FeedbackId FK
        string SenderUserId FK
        bool IsFromAdmin
        string Content
        jsonb AttachmentUrls
        datetime CreatedAt
    }
    Notification {
        uuid Id PK
        string UserId FK
        string Type
        string Title
        string Content
        string ActionUrl
        string GroupKey
        bool IsRead
        datetime ReadAt
        string CreatedById FK
        datetime CreatedAt
    }
    UserBroadcastNotificationRead {
        string UserId PK,FK
        uuid NotificationId PK,FK
        datetime ReadAt
        bool IsDismissed
    }
```

---

## 2. Quy ước Lưu trữ Cột JSONB (`OwnsMany(...).ToJson()`)

Thay vì phân mảnh thành hàng chục bảng con với chi phí JOIN lớn, hệ thống tận dụng kiểu dữ liệu JSONB nguyên bản của PostgreSQL thông qua tính năng `ToJson()` của EF Core:

| Thực thể | Thuộc tính JSONB | Mục đích lưu trữ |
| :--- | :--- | :--- |
| **ToeicExamSession** | `Answers` | Danh sách câu trả lời đã chọn (`QuestionNumber`, `SelectedChoice`, `IsFlagged`). |
| **ToeicExamSession** | `PartTimeSpent` | Thời gian làm bài theo từng Part (`PartNumber`, `TimeSpentSeconds`). |
| **ToeicExamSubmission** | `Answers`, `PartScores`, `PartTimeSpent` | Snapshot kết quả thi bất biến tại thời điểm nộp bài. |
| **ToeicQuestionGroup** | `Passages`, `AudioMetadata` | Danh sách đoạn văn, loại văn bản (email, memo, notice...) và timestamps audio. |
| **ToeicQuestion** | `Options`, `EvidenceRegions` | 4 phương án lựa chọn và các vùng bằng chứng văn bản để giải thích đáp án. |
| **ArticleSentence** | `VocabularyItems` | Danh sách từ vựng mục tiêu xuất hiện trong từng câu của bài đọc. |
| **PictureSentence** | `KeyVocabulary` | Nhãn ngữ pháp và từ khóa bắt buộc trong bài mô tả tranh. |
| **SpeakingPractice** | `Steps` | Các bước phản xạ luyện nói có cấu trúc. |

---

## 3. Quy ước Xóa Mềm & Bộ lọc Truy vấn Toàn cục (Soft Delete & Global Query Filters)

Các thực thể nội dung quan trọng đều áp dụng cột `DateTime? DeletedAt`:
- `Article`, `Deck`, `ToeicExam`, `PicturePracticeSet`, `SpeakingPractice`.

### Cấu hình trong `AppDbContext.cs`
```csharp
// Đề thi bị xóa mềm thì tự động ẩn toàn bộ đề thi, phiên làm bài và thống kê
builder.Entity<ToeicExam>().HasQueryFilter(e => e.DeletedAt == null);
builder.Entity<ToeicExamSession>().HasQueryFilter(s => s.Exam.DeletedAt == null);
builder.Entity<ToeicExamSubmission>().HasQueryFilter(s => s.Exam.DeletedAt == null);
builder.Entity<UserToeicWrongQuestion>().HasQueryFilter(w => w.Exam.DeletedAt == null);
```
> [!IMPORTANT]
> Khi xóa mềm đề thi hoặc bộ thẻ, các bản ghi liên kết phụ thuộc tự động được lọc bỏ trong toàn bộ các truy vấn `SELECT` thông thường mà không cần viết `Where(e.DeletedAt == null)` thủ công.

---

## 4. Xử lý Tranh chấp Dữ liệu Đồng thời & Safe UPSERT

Hệ thống áp dụng 3 kỹ thuật chính để đảm bảo toàn vẹn dữ liệu khi có request song song:

1. **Unique Index bắt buộc**:
   - `UserDailyStudyStat`: Index duy nhất trên `(UserId, StudyDate)`.
   - `ToeicExamSession`: Index duy nhất trên `(UserId, ExamId, Mode)`.
   - `UserToeicWrongQuestion`: Index duy nhất trên `(UserId, QuestionId)`.
2. **PostgreSQL Native UPSERT (`ON CONFLICT DO UPDATE`)**:
   - Sử dụng trong [ToeicWrongAnswerService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/ToeicWrongAnswerService.cs) khi nộp bài thi để cập nhật danh sách câu sai hàng loạt qua `unnest`:
     ```sql
     INSERT INTO "UserToeicWrongQuestions" (...)
     VALUES (...)
     ON CONFLICT ("UserId", "QuestionId")
     DO UPDATE SET "WrongCount" = LEAST("UserToeicWrongQuestions"."WrongCount" + 1, 6), ...
     ```
3. **Catch `DbUpdateException` & Detach Retry**:
   - Sử dụng trong `UpsertSessionAsync` ([ToeicExamService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/ToeicExamService.cs)): Nếu có 2 tab trình duyệt cùng lưu phiên làm bài đồng thời và chạm Unique Index, catch exception, detach entity lỗi và query lại bản ghi vừa được tạo để ghi đè updates mới nhất.
