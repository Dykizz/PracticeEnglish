# Phân hệ Tổng hợp Giọng đọc & Lưu trữ Media (Audio TTS & Storage)

> Last verified: 2026-12-16 (commit `ff7af53`)

Phân hệ đảm nhiệm việc tạo giọng phát âm tự nhiên bằng mô hình **Kokoro ONNX**, nén âm thanh chuẩn **OGG/Opus** qua thư viện C# thuần `Concentus`, điều phối hàng đợi sinh audio nền đa luồng và lưu trữ đám mây qua **Cloudflare R2**.

---

## 1. Tổng quan & Phạm vi

- **Tổng hợp tức thì (Live Synthesis)**: Endpoint `GET/POST /api/tts/synthesize` cho phép nghe thử hoặc phát âm trực tiếp bất kỳ từ/câu nào với tùy chọn tốc độ (`speed`) và định dạng (`opus` hoặc `wav`).
- **Xử lý Nền Hàng loạt (Batch Audio Generation Engine)**: Tự động duyệt qua hàng chục, hàng trăm từ vựng của Deck hoặc câu của Article, tạo audio, nén và tải lên R2 theo tiến trình nền.
- **Quản lý Tệp tin Đám mây (Cloudflare R2 Media)**: Quản lý upload trực tiếp (`/upload`), sinh URL tải lên có chữ ký trước (`/presign`) và xóa tệp tin media (`DELETE /api/media`).

---

## 2. Quy tắc Nghiệp vụ Cốt lõi

1. **Model Kokoro ONNX Chạy In-Process**:
   - File model `kokoro.onnx` được ưu tiên đọc từ cấu hình `KokoroSettings:ModelPath` (production mount volume `/models/kokoro.onnx`), hoặc tự động tìm ở thư mục xuất bản (`CopyToOutputDirectory: PreserveNewest`).
   - `KokoroTtsService` đăng ký Singleton, chỉ khởi tạo ONNX InferenceSession một lần duy nhất lúc khởi động để tái sử dụng qua mọi request.
2. **Nén OGG/Opus Bằng Concentus**:
   - Thay vì sinh file WAV nặng (24kHz 16-bit PCM ~48 KB/s), `Concentus` mã hóa trực tiếp sang OGG Opus (32–48 kbps), giảm kích thước xuống chỉ còn ~4–6 KB/s mà chất lượng âm thanh không đổi.
3. **Mô hình Hàng đợi In-Memory (`System.Threading.Channels`)**:
   - `AudioGenerationQueue`: Kênh đệm không giới hạn lưu trữ các `AudioJobRequest`.
   - `AudioJobStateStore`: Lưu tiến độ (`Queued`, `Processing`, `Completed`, `Failed`, `Cancelled`, `Completed/Total`).
   - Hỗ trợ hủy tác vụ giữa chừng qua `POST /api/audio-jobs/{jobId}/cancel`.
4. **Cloudflare R2 Không Tốn Phí Băng thông**:
   - Tích hợp qua AWS S3 SDK (`AmazonS3Client`), sử dụng `ServiceURL` dạng `https://<AccountId>.r2.cloudflarestorage.com`.
   - Các URL trả về là Public Domain CDN giúp học viên tải âm thanh mượt mà mà không mất phí egress.

---

## 3. Luồng Xử lý Chính (Mermaid Flowchart)

```mermaid
flowchart TD
    Admin["Admin kích hoạt: Tạo audio bộ thẻ / bài viết"] --> CreateJob["API tạo AudioJobId & đẩy vào Queue"]
    CreateJob --> ReturnClient["Trả về JobId cho Client theo dõi"]
    
    subgraph BackgroundWorker["AudioGenerationBackgroundWorker (Nền)"]
        Dequeue["Lấy Job từ AudioGenerationQueue"] --> FindHandler{"Tìm IAudioJobHandler phù hợp"}
        FindHandler -->|Deck| DeckHandler["DeckAudioJobHandler"]
        FindHandler -->|Article| ArticleHandler["ArticleAudioJobHandler"]
        
        DeckHandler --> LoopItems["Lặp qua từng từ/câu chưa có Audio"]
        ArticleHandler --> LoopItems
        
        LoopItems --> Kokoro["Kokoro TTS sinh mẫu PCM 24kHz"]
        Kokoro --> Concentus["Concentus nén thành OGG Opus"]
        Concentus --> UploadR2["R2StorageService tải lên Cloudflare R2"]
        UploadR2 --> UpdateDB["Cập nhật AudioUrl vào CSDL"]
        UpdateDB --> UpdateProgress["Cập nhật AudioJobStateStore & đẩy SignalR AudioJobUpdated"]
    end
    
    ReturnClient -.->|SignalR /hubs/notifications (AudioJobUpdated)| PollProgress["Client cập nhật thanh % tiến độ tức thì"]
```

---

## 4. Bản đồ Dữ liệu & Entry Points

- **Backend Controllers & Handlers**:
  - [TtsController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/TtsController.cs): Endpoint sinh audio trực tiếp.
  - [AudioJobsController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/AudioJobsController.cs): Theo dõi và hủy job nền.
  - [MediaController.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Controllers/MediaController.cs): Presign & Upload media.
  - [AudioGenerationBackgroundWorker.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/Background/AudioGenerationBackgroundWorker.cs): Worker chạy nền `BackgroundService`.
  - [DeckAudioJobHandler.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/Background/Handlers/DeckAudioJobHandler.cs): Handler sinh audio cho bộ thẻ từ vựng.
  - [ArticleAudioJobHandler.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/Background/Handlers/ArticleAudioJobHandler.cs): Handler sinh audio cho câu bài đọc.
- **Dịch vụ Cốt lõi**:
  - [KokoroTtsService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/KokoroTtsService.cs): Trừu tượng hóa ONNX runtime.
  - [R2StorageService.cs](file:///d:/PracticeEnglish/PracticeEnglish.Api/Services/R2StorageService.cs): Giao tiếp Cloudflare R2.
- **Frontend Services**:
  - [tts-service.ts](file:///d:/PracticeEnglish/practice-english-client/src/services/tts-service.ts)
  - [audio-job-service.ts](file:///d:/PracticeEnglish/practice-english-client/src/services/audio-job-service.ts)
  - [media-service.ts](file:///d:/PracticeEnglish/practice-english-client/src/services/media-service.ts)

---

## 5. Edge Cases & Lưu ý Vận hành

1. **Khởi tạo Model**: Lần đầu tiên gọi Kokoro TTS có thể mất 1–2 giây để model nạp vào RAM. Các lần gọi tiếp theo chỉ mất 50–150ms cho một câu ngắn.
2. **Xử lý Lỗi Từng Câu**: Trong quá trình chạy batch, nếu 1 từ bị lỗi phát âm hoặc upload thất bại, worker sẽ ghi nhận lỗi câu đó và tiếp tục xử lý các từ còn lại thay vì làm đứt gãy cả job.
