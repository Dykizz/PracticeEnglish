# ADR-003: Kiến trúc Kokoro TTS In-Process, Audio Background Worker & Concentus OGG/Opus

- **Trạng thái**: Accepted
- **Ngày**: 2026-11-15

---

## 1. Bối cảnh (Context)
Hệ thống PracticeEnglish cần phát âm thanh chuẩn bản xứ cho hàng nghìn từ vựng (Decks) và hàng trăm câu trong các bài đọc hiểu (Context Articles).
- Nếu sử dụng các dịch vụ Cloud TTS thương mại (ElevenLabs, OpenAI Audio, Google Cloud TTS), chi phí tính theo ký tự rất đắt đỏ khi sinh audio hàng loạt cho cả bộ thẻ từ vựng.
- Nếu sinh audio đồng bộ ngay trong HTTP request, request sẽ bị timeout khi người dùng tạo bộ thẻ có 50–100 từ vựng cùng lúc.
- Nếu lưu file âm thanh WAV trực tiếp trên ổ cứng máy chủ, dung lượng ổ đĩa sẽ tăng chóng mặt và khó scale theo kiến trúc containerized.

---

## 2. Quyết định (Decision)
Thiết kế hệ sinh thái phát âm thanh tự chủ, phi thương mại:
1. **Engine TTS In-Process (Kokoro ONNX)**:
   - Sử dụng model open-weight `kokoro.onnx` (82M tham số, chất lượng tự nhiên tương đương ElevenLabs) chạy trực tiếp bằng CPU thông qua thư viện `KokoroSharp` và `Microsoft.ML.OnnxRuntime`.
   - Đăng ký `KokoroTtsService` dưới dạng **Singleton** để nạp model một lần duy nhất vào bộ nhớ khi khởi động ứng dụng.
2. **Nén Audio Tinh Gọn (Concentus OGG/Opus)**:
   - Thay vì dùng file WAV thô kích thước lớn, sử dụng thư viện `Concentus` và `Concentus.Oggfile` (viết 100% bằng C# thuần, không phụ thuộc thư viện native C++) để mã hóa stream PCM 24kHz thành định dạng **OGG Opus 32–48 kbps**.
   - Kích thước mỗi từ vựng sau nén chỉ khoảng **8–15 KB** (giảm hơn 10 lần so với WAV mà vẫn giữ nguyên độ trong của giọng nói).
3. **Lưu trữ Cloudflare R2**:
   - Tải file OGG trực tiếp lên bucket Cloudflare R2 qua AWS S3 SDK (`AmazonS3Client`), tận dụng chính sách **Zero Egress Fees** (miễn phí băng thông tải về cho học viên).
4. **Hàng đợi Tác vụ Nền (Audio Generation Background Engine)**:
   - Khi Admin nhấn "Tạo âm thanh hàng loạt", API tạo `AudioJob` và đẩy vào `AudioGenerationQueue` (dùng .NET Channels in-memory).
   - `AudioGenerationBackgroundWorker` chạy nền lấy job và gọi `IAudioJobHandler` (tách riêng `DeckAudioJobHandler` và `ArticleAudioJobHandler`) để xử lý tuần tự, ghi nhận tiến độ (`Completed/Total`) vào `AudioJobStateStore`.

---

## 3. Phương án Thay thế & Lý do Loại bỏ
- **Chỉ dựa vào Web Speech API của trình duyệt**: Giọng đọc của Web Speech API phụ thuộc vào hệ điều hành của người dùng, chất lượng kém và không đồng nhất giữa các thiết bị (Android/iOS/Windows).
- **Lưu file âm thanh vào Database (bytea)**: Làm phình to dung lượng PostgreSQL, giảm hiệu năng backup và tốn RAM đệm của database engine.
- **Sử dụng FFmpeg Process**: Yêu cầu cài đặt binary `ffmpeg` trên server/container, dễ phát sinh lỗi đường dẫn và khó duy trì tính di động (portability).

---

## 4. Hệ quả & Đánh đổi (Consequences)
- **Tích cực**:
  - **Chi phí vận hành $0**: Không tốn phí API bản quyền cho giọng đọc AI.
  - **Dung lượng siêu nhẹ**: File OGG/Opus tải tức thì trên mạng di động.
  - Giao diện người dùng có thể poll tiến độ tạo audio qua `GET /api/audio-jobs/{jobId}` hoặc hủy tác vụ bất kỳ lúc nào.
- **Đánh đổi**:
  - Quá trình sinh audio tốn CPU của máy chủ khi worker chạy batch lớn (đã được điều tiết bằng cách chạy tuần tự trong hàng đợi nền).
