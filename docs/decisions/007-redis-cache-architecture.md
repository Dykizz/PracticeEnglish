# ADR-007: Kiến trúc Thuần Redis Cache (Loại bỏ IMemoryCache)

> Last verified: 2026-11-18

## Bối cảnh

Trước đây hệ thống sử dụng `IMemoryCache` trong tiến trình .NET cho [`UserSecurityCacheService`](../../PracticeEnglish.Api/Services/UserSecurityCacheService.cs) và [`ToeicAnalyticsService`](../../PracticeEnglish.Api/Services/ToeicAnalyticsService.cs) (kèm `ToeicAnalyticsCacheEpochStore`). Cách làm này khiến cache bị xóa sạch mỗi lần restart API, không đồng bộ nếu chạy nhiều instance, và tiêu tốn RAM của tiến trình .NET vốn đang chạy mô hình AI TTS (`KokoroSharp` / `OnnxRuntime`).

## Quyết định

1. **Dùng thuần Redis (`StackExchange.Redis`) chạy trên Docker (`redis:7-alpine`), không giữ `IMemoryCache` toàn cục**:
   - Đảm bảo **Single Source of Truth** cho dữ liệu cache (không bị lệch dữ liệu cũ giữa RAM và Redis).
   - Giải phóng RAM và Large Object Heap (LOH) của tiến trình .NET API.
   - Tập trung toàn bộ hằng số Key, Tag và TTL tại [`CacheKeys.cs`](../../PracticeEnglish.Api/Constants/CacheKeys.cs).
2. **Tag-based Invalidation bằng Redis Set (`SADD` / `SMEMBERS` + `KeyDeleteAsync`)**:
   - Thay thế hoàn toàn cơ chế `ToeicAnalyticsCacheEpochStore` và không bao giờ dùng `KEYS *`.
3. **Request-Scoped Memoization cho RBAC**:
   - [`UserSecurityCacheService`](../../PracticeEnglish.Api/Services/UserSecurityCacheService.cs) (`Scoped`) giữ một `Dictionary` trong vòng đời 1 HTTP request để Middleware, `PermissionAuthorizationHandler` và Controller không gọi Redis lặp lại nhiều lần cho cùng một `userId`.
4. **Fail-Open & Stampede Protection**:
   - [`RedisCacheService`](../../PracticeEnglish.Api/Services/RedisCacheService.cs) dùng 64 striped `SemaphoreSlim` locks để chống *Cache Stampede*, và tự động fallback xuống PostgreSQL khi Redis tạm thời mất kết nối (`abortConnect=false`).
5. **Tách bạch dữ liệu công khai và tiến độ cá nhân**:
   - Chỉ cache dữ liệu công khai dùng chung (cấu trúc đề TOEIC, danh mục Topics, thống kê tổng hợp) hoặc snapshot bảo mật theo từng `userId`; không cache chung DTO chứa `UserProgress`.
