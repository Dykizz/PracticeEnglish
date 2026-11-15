# ADR-002: Cơ chế Xóa Câu sai TOEIC theo Hệ số Nợ x2 (Trần 6)

- **Trạng thái**: Accepted
- **Ngày**: 2026-11-15 (áp dụng tại commit `c2b9af7`)

---

## 1. Bối cảnh (Context)
Khi làm đề thi TOEIC, học viên thường xuyên làm sai do nhiều nguyên nhân: kiến thức chưa vững, bẫy từ vựng hoặc đoán mò. Nếu chỉ hiển thị danh sách câu sai tĩnh, học viên không có động lực luyện lại. Ngược lại, nếu câu hỏi vừa làm đúng 1 lần đã xóa ngay lập tức thì học viên có thể xóa nhầm nhờ may mắn đoán trúng. Ngoài ra, việc lưu trữ vĩnh viễn mọi câu sai của tất cả đề thi sẽ khiến bảng dữ liệu phình to nhanh chóng.

---

## 2. Quyết định (Decision)
Thiết kế hệ thống **Sổ tay câu sai với Hệ số nợ 2 (Debt System x2)** và **Hard Delete**:
1. **Chỉ ghi nhận khi thực sự chọn sai**: Nếu câu hỏi bỏ trống không trả lời, hệ thống bỏ qua, không ghi vào sổ tay.
2. **Hệ số phạt & Trần nợ**:
   - Mỗi lần làm sai (lúc thi hoặc trong Drill Mode): Tăng `WrongCount` thêm 1, khống chế trần tối đa là 6:
     $$\text{WrongCount} = \min(\text{WrongCount} + 1, 6)$$
   - Mỗi lần luyện đúng trong Drill Mode: Giảm 2 điểm sai:
     $$\text{WrongCount} = \text{WrongCount} - 2$$
3. **Hard Delete khi hết nợ**:
   - Khi `WrongCount <= 0`, dòng dữ liệu trong bảng `UserToeicWrongQuestions` bị xóa hoàn toàn (`context.UserToeicWrongQuestions.Remove(...)`).
4. **Hỗ trợ Xóa Thủ công**: Cung cấp nút xóa trực tiếp cho học viên nếu cảm thấy câu đó không cần ôn lại.

---

## 3. Phương án Thay thế & Lý do Loại bỏ
- **Áp dụng SM-2 Spaced Repetition**: Quá nặng nề và phức tạp đối với câu hỏi trắc nghiệm ngữ cảnh (vốn cần đoạn văn Part 6, 7 dài đi kèm); SM-2 phù hợp cho từ vựng độc lập hơn.
- **Làm đúng 1 lần xóa ngay (`WrongCount = 0`)**: Không triệt tiêu được yếu tố may rủi khi học viên chọn bừa trúng đáp án đúng trong lúc luyện.
- **Xóa mềm (Soft Delete)**: Khiến bảng tăng trưởng vô hạn theo thời gian và phát sinh chi phí bảo trì chỉ mục index.

---

## 4. Hệ quả & Đánh đổi (Consequences)
- **Tích cực**:
  - Với trần là 6, người học chỉ cần tối đa **3 lần làm đúng liên tiếp** là xóa sạch câu khó nhất ($\lceil 6 / 2 \rceil = 3$).
  - Bảng dữ liệu tự động thu gọn kích thước (self-cleaning) khi người học ôn tập đều đặn.
  - Tạo động lực tâm lý rõ ràng: thấy số lượng câu sai giảm dần về 0.
- **Đánh đổi**:
  - Không giữ được lịch sử chi tiết mọi lần làm sai trong quá khứ sau khi câu hỏi đã bị hard delete (chấp nhận được vì bài nộp gốc `ToeicExamSubmission` vẫn lưu toàn bộ đáp án).
