# Phân hệ TOEIC Dictation & Sổ tay Câu sai (Wrong-Answer Notebook)

> Last verified: 2026-11-15 (commit `4e006c1`)

Tài liệu này mô tả chi tiết hai tính năng học tập chuyên sâu của phân hệ TOEIC: **Luyện nghe chép chính tả (Dictation)** và **Sổ tay câu sai (Wrong-Answer Notebook & Drill Review)**.

---

## 1. Tổng quan & Phạm vi

- **TOEIC Dictation**: Giúp người học luyện nghe từng câu từ audio Part 1, 2, 3, 4 theo các mốc thời gian (timestamps) đã căn chỉnh chuẩn xác; ghi nhận tiến độ số câu đã hoàn thành của từng đề.
- **Sổ tay câu sai (Wrong-Answer Notebook)**: Tự động gom toàn bộ các câu hỏi làm sai từ các bài thi TOEIC L&R vào một "kho nợ", cho phép người học xem lại lời giải chi tiết hoặc vào **Chế độ Luyện câu sai (Drill Mode)** để làm lại và xóa dần câu sai khỏi danh sách.

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

### 2.1 TOEIC Dictation
1. **Lưu tiến trình theo câu**: Tiến độ được lưu trong bảng `UserToeicDictationProgress` gồm `CompletedCount` và `LastPracticedAt`.
2. **Căn chỉnh Timestamp**: Audio của các đoạn hội thoại dài (Part 3, 4) được gắn mốc thời gian bắt đầu/kết thúc cho từng câu thông qua pipeline script tại `scripts/toeic_timestamp_sync.py` và Colab AI Whisper Aligner.

### 2.2 Sổ tay Câu sai & Cơ chế Trả nợ Hệ số 2 (Debt System)
1. **Điều kiện ghi nhận câu sai**:
   - Khi nộp bài thi TOEIC (`SubmitExamAsync`), hệ thống chỉ ghi nhận các câu mà người học **thực sự chọn sai** (`SelectedChoice != null && !IsCorrect`). Các câu bỏ trống (không chọn đáp án) sẽ **không** bị lưu vào sổ tay câu sai.
2. **Cơ chế nợ điểm (Hệ số 2) & Trần điểm sai (Cap = 6)**:
   - Mỗi lần làm sai (khi nộp bài thi mới HOẶC khi làm sai trong Drill Mode): Điểm sai tăng 1, tối đa không quá 6:
     $$\text{WrongCount} = \min(\text{WrongCount} + 1, 6)$$
   - Mỗi lần trả lời đúng trong Drill Mode: Giảm 2 điểm sai:
     $$\text{WrongCount} = \text{WrongCount} - 2$$
   - Khi $\text{WrongCount} \le 0$: Hệ thống thực hiện **Hard Delete** xóa vĩnh viễn dòng ghi nhận trong `UserToeicWrongQuestions` (coi như người học đã khắc phục triệt để lỗi sai).
   - Số lần cần làm đúng để xóa:
     $$\text{RemainingCorrectToRemove} = \lceil \text{WrongCount} / 2.0 \rceil$$
3. **Xóa thủ công**: Người học có thể chủ động nhấn nút thùng rác để xóa câu hỏi khỏi sổ tay bất cứ lúc nào qua API `DELETE /api/toeic/lr/wrong-answers/{questionId}`.
4. **Đồng bộ Cache ngay khi nộp bài**: Trong `useToeicExamSession.ts`, khi nộp bài thi thành công (`submitMutation.onSuccess`), hook tự động gọi `queryClient.invalidateQueries({ queryKey: wrongAnswerKeys.all })` để đảm bảo khi quay về trang Sổ tay câu sai, người học thấy ngay danh sách câu sai mới nhất mà không bị vướng bộ đệm 60s.

---

## 3. Luồng Xử lý Chính (Mermaid Flowchart)

```mermaid
flowchart TD
    Start([Nộp bài thi TOEIC / Hoàn thành Drill]) --> Check{"Kết quả câu hỏi?"}
    
    Check -->|Bỏ trống không trả lời| Ignore[Bỏ qua, không lưu]
    Check -->|Trả lời SAI| IncDebt["WrongCount = min(WrongCount + 1, 6)"]
    IncDebt --> SaveDB[UPSERT vào UserToeicWrongQuestions]
    
    Check -->|Trả lời ĐÚNG trong Drill Mode| DecDebt["WrongCount = WrongCount - 2"]
    DecDebt --> CheckZero{"WrongCount <= 0?"}
    
    CheckZero -->|Đúng| HardDelete[Xóa hẳn bản ghi khỏi CSDL]
    CheckZero -->|Sai| UpdateDebt[Cập nhật WrongCount mới vào CSDL]
    
    HardDelete --> End([Hoàn thành đồng bộ])
    UpdateDebt --> End
    SaveDB --> End
    Ignore --> End
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Entities**:
  - [UserToeicWrongQuestion.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/UserToeicWrongQuestion.cs): Lưu trữ vết câu sai, điểm phạt `WrongCount` (1–6), đáp án chọn sai gần nhất và `LastWrongAt`.
  - [UserToeicDictationProgress.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Entities/UserToeicDictationProgress.cs): Tiến độ chép chính tả theo từng đề.
- **Backend Services & API**:
  - [IToeicWrongAnswerService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Interfaces/IToeicWrongAnswerService.cs) & [ToeicWrongAnswerService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/ToeicWrongAnswerService.cs): Phụ trách ghi nhận câu sai hàng loạt (`RecordWrongQuestionsAsync`), lấy tóm tắt theo Part (`GetSummaryAsync`), phân trang danh sách (`GetPagedAsync`), tạo đề luyện tập ngẫu nhiên (`GetDrillAsync`) và xử lý lượt làm lại (`SubmitDrillAttemptAsync`).
  - [ToeicExamsController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/ToeicExamsController.cs#L253-L298): 5 API endpoints cho Sổ tay câu sai.
- **Frontend Pages & Hooks**:
  - Trang chủ Sổ tay câu sai: [src/app/(main)/toeic/wrong-answers/page.tsx](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/wrong-answers/page.tsx)
  - Không gian làm bài Drill: [src/app/(main)/toeic/wrong-answers/drill/page.tsx](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/wrong-answers/drill/page.tsx)
  - React Query Hook: [useToeicWrongAnswers.ts](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/wrong-answers/hooks/useToeicWrongAnswers.ts)
  - Trang Dictation: [src/app/(main)/toeic/dictation/page.tsx](file:///d:/PracticeEnglish/practice-english-client/src/app/%28main%29/toeic/dictation/page.tsx)

---

## 5. Edge Cases & Lưu ý Vận hành

1. **Hiệu năng Ghi nhận Hàng loạt**: Khi một bài thi có 50–100 câu sai, việc gọi `AddAsync` từng câu sẽ gây chậm transaction. `ToeicWrongAnswerService.RecordWrongQuestionsAsync` sử dụng câu lệnh SQL raw với PostgreSQL `unnest` kết hợp mệnh đề `ON CONFLICT ("UserId", "QuestionId") DO UPDATE` để thực thi toàn bộ danh sách trong duy nhất **1 round-trip CSDL**.
2. **Xóa mềm Đề thi cha**: Bảng `UserToeicWrongQuestion` có gắn Global Query Filter `HasQueryFilter(w => w.Exam.DeletedAt == null)`. Nếu một đề thi bị Admin xóa mềm, toàn bộ câu sai thuộc đề thi đó sẽ tự động ẩn khỏi Sổ tay của học viên mà không gây lỗi khóa ngoại.
