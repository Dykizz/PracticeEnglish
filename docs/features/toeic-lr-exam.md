# Phân hệ TOEIC Listening & Reading Exam

> Last verified: 2026-12-14 (pending commit)

Phân hệ TOEIC Listening & Reading (L&R) cung cấp trải nghiệm luyện thi tiêu chuẩn 7 Part (Part 1 đến Part 7) theo format đề thi ETS, hỗ trợ đầy đủ 2 chế độ thi, cơ chế lưu nháp chống mất bài 2 tầng và phân tích kết quả chuyên sâu.

---

## 1. Tổng quan & Phạm vi

- **Người học (User)**:
  - Thi trọn bộ (`Full Test`): 200 câu hỏi, thời lượng chuẩn 120 phút (Listening 45 phút, Reading 75 phút).
  - Luyện tập từng phần (`Practice Mode`): Tùy chọn 1 hoặc nhiều Part bất kỳ, đặt thời gian mục tiêu hoặc không giới hạn thời gian.
  - Xem kết quả chi tiết, bảng quy đổi điểm ETS (10–990 điểm), giải thích đáp án và vùng bằng chứng (Evidence Regions).
- **Quản trị viên (Admin)**:
  - Tạo, cập nhật đề thi, nhập dữ liệu JSON, quản lý audio/hình ảnh đoạn văn.
  - Xem biểu đồ Heatmap tỷ lệ trả lời đúng/sai từng câu hỏi qua `ToeicQuestionDailyStat`.

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

1. **Khóa sửa đề thi (`Structure Lock`)**:
   - Khi đề thi đã có ít nhất 1 bài nộp (`SubmissionsCount > 0`) HOẶC có phiên làm bài đang hoạt động trong vòng 3 giờ gần nhất (`LastActiveAt >= UtcNow - 3h`), cấu trúc đề (số câu, số Part, nhóm câu) sẽ bị **khóa cứng**, Admin không được phép thêm/bớt/xóa câu hỏi để đảm bảo tính toàn vẹn của kết quả thi.
2. **Cơ chế Lưu tiến trình làm bài 2 Tầng (Hybrid Auto-Save)**:
   - **Tầng 1 (Trình duyệt)**: Sau **5 giây debounce** kể từ lần bấm chọn đáp án / cắm cờ / chuyển câu gần nhất, dữ liệu được ghi tức thì vào `localStorage` theo key `toeic_exam_draft_${userId}_${examId}_${mode}`.
   - **Tầng 2 (PostgreSQL)**: Định kỳ **mỗi 1 phút**, nếu phát hiện có thay đổi (Dirty Check) và tab đang hiển thị, frontend gửi `PUT /api/toeic/lr/{idOrSlug}/session` lên server.
   - **Rời tab / Đóng tab đột ngột**: Sử dụng `fetch(..., { keepalive: true })` kèm `Authorization: Bearer <token>` để đảm bảo request lưu cuối cùng không bị trình duyệt hủy.
3. **Tự động Hủy phiên quá hạn 6 Giờ**:
   - Nếu một phiên làm bài chưa nộp không có bất kỳ thao tác nào trong **6 giờ** (`LastActiveAt < UtcNow - 6h`), backend sẽ tự động xóa bản ghi trong `ToeicExamSessions` khi người dùng truy vấn lại; phía frontend cũng tự động xóa key bản nháp trong `localStorage`.
4. **Quy đổi Điểm Chuẩn ETS**:
   - Raw score Listening (0–100) và Reading (0–100) được tính độc lập và tra cứu qua bảng quy đổi điểm chuẩn ETS để ra điểm thành phần (5–495) và tổng điểm (10–990).
5. **Xóa Cache Thống kê (Cache Invalidation)**:
   - Khi nộp bài thi thành công, hệ thống tăng số epoch trong `ToeicAnalyticsCacheEpochStore` để làm mới bộ nhớ cache của các báo cáo phân tích đề thi mà không cần xóa toàn bộ memory cache.
6. **Tự thêm & Định nghĩa Từ vựng Cá nhân khi học TOEIC**:
   - Ở giao diện **Review bài làm**, **Practice Mode** (sau khi lộ đáp án), **Sổ từ vựng bài thi** và **Sổ tay câu sai (Drill)** (sau khi kiểm tra đáp án), học viên có thể bôi đen từ/cụm từ tiếng Anh (1–6 từ) hoặc nhấn nút **"+ Thêm từ"** / **"+ Tự thêm từ"** để mở modal [QuickAddWordToDeckModal.tsx](file:///d:/PracticeEnglish/practice-english-client/src/components/decks/dialogs/QuickAddWordToDeckModal.tsx).
   - Hỗ trợ 2 chế độ: **Tự nhập nghĩa** (tự động gợi ý qua `/api/dictionary/vi` + thanh tra cứu nhanh **Cambridge** / **Oxford**) và **Nhờ AI soạn giúp** (sao chép câu lệnh mẫu kèm từ & ngữ cảnh TOEIC, dán kết quả từ ChatGPT/Gemini) rồi lưu vào bộ thẻ cá nhân SRS (`POST /api/decks/{id}/words/single` hoặc `POST /api/decks/{id}/words`). Tính năng này tắt trong **Full Test**.

---

## 3. Luồng Xử lý Chính (Mermaid Sequence)

### Luồng Làm bài & Lưu tiến trình Hybrid
```mermaid
sequenceDiagram
    autonumber
    actor User as Học viên
    participant Web as Next.js Client
    participant Local as localStorage
    participant API as .NET 10 API
    participant DB as PostgreSQL

    User->>Web: Mở đề thi /toeic/lr/{idOrSlug}
    Web->>API: GET /api/toeic/lr/{idOrSlug}/session
    API->>DB: Truy vấn session chưa nộp
    DB-->>API: Trả về session (nếu có & < 6h)
    API-->>Web: Session DTO
    Web->>Local: Đọc bản nháp local theo userId
    Note over Web: So sánh timestamp, khôi phục bản mới nhất

    loop Trong lúc làm bài
        User->>Web: Chọn đáp án hoặc cắm cờ
        Web->>Web: Cập nhật React state (tức thời)
        Note over Web,Local: Sau 5s debounce: Lưu nháp vào localStorage
        Web->>Local: Ghi toeic_exam_draft_{userId}_{examId}_{mode}
        Note over Web,API: Mỗi 1 phút: Đồng bộ lên DB nếu có thay đổi
        Web->>API: PUT /api/toeic/lr/{idOrSlug}/session
        API->>DB: Upsert ToeicExamSessions
    end

    alt Đóng tab hoặc chuyển trang
        Web->>Local: Ghi đè snapshot local cuối cùng
        Web->>API: fetch PUT /session (keepalive: true)
    else Nộp bài thi
        User->>Web: Nhấn Nộp bài
        Web->>API: POST /api/toeic/lr/{idOrSlug}/submit
        API->>DB: Lưu Submission + Ghi nhận câu sai + Đánh dấu Session đã nộp
        Web->>Local: Xóa bản nháp localStorage
        Web-->>User: Điều hướng sang trang Kết quả (/result/{submissionId})
    end
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities**:
  - [ToeicExam.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/ToeicExam.cs): Đề thi, nhóm câu hỏi và câu hỏi.
  - [ToeicExamSession.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/ToeicExamSession.cs): Phiên làm bài dở.
  - [ToeicExamSubmission.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/ToeicExamSubmission.cs): Kết quả nộp bài thi.
  - [ToeicQuestionDailyStat.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/ToeicQuestionDailyStat.cs): Thống kê độ khó câu hỏi.
- **Backend API & Services**:
  - [ToeicExamsController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/ToeicExamsController.cs): Cung cấp 15 endpoints cho bài thi, session, submission và analytics.
  - [ToeicExamService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/ToeicExamService.cs): Xử lý logic làm bài, chấm điểm, upsert session an toàn.
  - [ToeicAnalyticsService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/ToeicAnalyticsService.cs): Tổng hợp dữ liệu analytics theo ngày.
- **Frontend Routes & Hooks**:
  - Danh mục đề thi: [src/app/(main)/toeic/lr/page.tsx](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/lr/page.tsx)
  - Phòng thi: [src/app/(main)/toeic/lr/[id]/page.tsx](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/lr/%5Bid%5D/page.tsx)
  - Session Hook: [useToeicExamSession.ts](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/lr/%5Bid%5D/hooks/useToeicExamSession.ts)
  - Lưu từ vựng tự định nghĩa: [useToeicTextSelection.ts](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/lr/hooks/useToeicTextSelection.ts), [ToeicQuickWordOverlay.tsx](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/lr/components/ToeicQuickWordOverlay.tsx), [QuickAddWordToDeckModal.tsx](file:///d:/PracticeEnglish/practice-english-client/src/components/decks/dialogs/QuickAddWordToDeckModal.tsx)
  - Tiện ích Session & Local Draft: [toeic-session-utils.ts](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/lr/utils/toeic-session-utils.ts)
  - API Service Client: [toeic-service.ts](file:///d:/PracticeEnglish/practice-english-client/src/services/toeic-service.ts)

---

## 5. Edge Cases & Lưu ý Vận hành

1. **Khóa binary khi biên dịch .NET**: File `PracticeEnglish.Api.exe` đang chạy nền sẽ khóa quyền ghi vào thư mục `bin/Debug/net10.0/`. Khi cần build lại backend, hãy dừng tiến trình API trước.
2. **Giới hạn Payload `keepalive`**: Chuẩn trình duyệt giới hạn request `keepalive` tối đa **64 KB**. Vì vậy, DTO `SaveToeicSessionRequest` chỉ lưu `answers` dưới dạng Dictionary key-value tinh gọn (`Record<int, ToeicOptionChoice | null>`), hoàn toàn nằm trong ngưỡng vài KB an toàn.
3. **Phân biệt phiên làm bài đa người dùng**: LocalStorage key bắt buộc gắn `userId` để tránh rò rỉ đáp án làm dở nếu hai người dùng khác nhau cùng sử dụng chung một trình duyệt máy tính.
