# ADR-005: Trừu Tượng Hóa AI Đa Nhà Cung Cấp Bằng Microsoft Semantic Kernel

- **Trạng thái**: Accepted
- **Ngày**: 2026-11-15

---

## 1. Bối cảnh (Context)
Hệ thống PracticeEnglish sử dụng Large Language Models (LLM) cho nhiều tác vụ quan trọng: sinh bài đọc ngữ cảnh, tạo đề mô tả tranh, chấm điểm viết và đánh giá phản xạ nói.
- Nếu gọi trực tiếp SDK của Google Gemini (`Google.GenAI`) hoặc OpenAI (`OpenAI-DotNet`), mã nguồn trong các Service sẽ bị gắn chặt (vendor lock-in) với một nhà cung cấp cụ thể.
- Khi một bên gặp sự cố downtime, cạn quota hạn mức hoặc có model mới rẻ hơn / thông minh hơn, việc chuyển đổi sẽ đòi hỏi sửa đổi code ở nhiều file khác nhau.

---

## 2. Quyết định (Decision)
Sử dụng **Microsoft Semantic Kernel (v1.80+)** làm tầng trừu tượng hóa AI duy nhất trong toàn bộ backend:
1. **Cấu hình Đa Nhà cung cấp (Multi-provider Switching)**:
   - Trong [Program.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Program.cs#L111-L135), hệ thống đọc cấu hình `AiSettings:ActiveProvider`:
     - Nếu là `gemini`: Đăng ký `AddGoogleAIGeminiChatCompletion(modelId, apiKey)`.
     - Nếu là `openai`: Đăng ký `AddOpenAIChatCompletion(modelId, apiKey)`.
   - Có thể chuyển đổi nhà cung cấp chỉ bằng cách sửa giá trị cấu hình trong `appsettings.json` hoặc biến môi trường mà **không cần sửa một dòng code C# nào**.
2. **Đóng gói Prompt & Parsing JSON**:
   - `AiEvaluationEngine` và `AiExecutionSettingsFactory` đóng vai trò là facade tập trung: thiết lập temperature, response format JSON và xử lý deserialization an toàn.

---

## 3. Phương án Thay thế & Lý do Loại bỏ
- **Tự viết `HttpClient` gọi REST API của từng nhà cung cấp**: Tốn thời gian bảo trì định dạng payload, tự xử lý authentication và error handling cho mỗi hãng.
- **LangChain .NET**: Chưa thực sự trưởng thành và ổn định bằng Microsoft Semantic Kernel trên nền tảng .NET hiện đại.

---

## 4. Hệ quả & Đánh đổi (Consequences)
- **Tích cực**:
  - Tách rời hoàn toàn logic nghiệp vụ giáo dục khỏi API của từng hãng AI.
  - Sẵn sàng thử nghiệm hoặc đổi model (ví dụ từ Gemini 3.1 Flash sang GPT-4o-mini) chỉ qua file cấu hình.
- **Đánh đổi**:
  - Gói `Microsoft.SemanticKernel.Connectors.Google` hiện tại đang ở phiên bản preview/alpha, cần theo dõi cập nhật để tương thích với các thay đổi API của Google.
