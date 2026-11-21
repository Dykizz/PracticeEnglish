# Ứng dụng Di động: PWA Standalone & Vỏ Native Capacitor 7

> Last verified: 2026-11-22 (commit `a38833e` + working tree PWA/Capacitor)

## 1. Tổng quan & Phạm vi

Phân hệ di động của **PracticeEnglish** được xây dựng theo kiến trúc **2 tầng kế thừa nhau** để tối ưu trải nghiệm học tập trên Android & iOS mà vẫn giữ khả năng **tự cập nhật tức thì** mỗi khi deploy web lên Cloudflare Workers (`https://practice-english.app`):

- **Tầng 1 — PWA Standalone (`practice-english-client`)**: Biến web thành ứng dụng cài trực tiếp lên màn hình chính (không thanh địa chỉ trình duyệt), có bộ icon chim bồ câu Emerald–Teal, Safe Area cho tai thỏ/Dynamic Island, trang ngoại tuyến, và nút **Cài đặt ứng dụng** trong menu cá nhân.
- **Tầng 2 — Capacitor 7 Native Wrapper (`mobile/`)**: Bọc web ở chế độ **Remote URL Mode** thành file cài đặt native Android (`.apk` / `.aab`) và iOS (`.ipa`), xử lý trọn vẹn đăng nhập Google Native, quyền Microphone cho Speaking, nút Back vật lý Android, và đồng bộ Status Bar.

---

## 2. Quy tắc Nghiệp vụ & Kỹ thuật Cốt lõi

- **Tự cập nhật 100% phần Web**:
  - Service Worker (`sw.js`) chạy chiến lược **Network-First** chỉ cho `request.mode === "navigate"`, tuyệt đối không cache `/api/*`, gọi `skipWaiting()` + `clients.claim()`, kèm header `Cache-Control: no-cache, no-store, must-revalidate` cho `/sw.js` và `/manifest.webmanifest`.
  - Vỏ Capacitor trỏ thẳng về `https://practice-english.app` (`server.url`), nên mọi thay đổi giao diện và logic web tự cập nhật ngay khi mở app. Chỉ cần build lại vỏ native khi thay đổi icon/splash, quyền OS, hoặc thêm plugin native mới.
- **Zero-Dependency trên Web Bundle**: Lớp cầu nối phía web (`native-bridge.ts`) chỉ đọc runtime object `window.Capacitor` do vỏ native tiêm vào — không import trực tiếp `@capacitor/*` để tránh làm nặng bundle Cloudflare Workers.
- **Đăng nhập Google phân luồng tự động**:
  - Trên **Web / PWA**: dùng `@react-oauth/google` như bình thường.
  - Trên **Capacitor Native**: tự động chuyển sang `@capgo/capacitor-social-login` (chỉ bật provider `google`, tắt `facebook`/`apple`/`twitter` để giảm dung lượng APK) lấy `idToken` native rồi gửi vào `POST /api/auth/google` hiện có, tránh lỗi `403: disallowed_useragent` của Google trong WebView.
- **Quyền Microphone & Cookie**:
  - Android khai báo `RECORD_AUDIO` + `MODIFY_AUDIO_SETTINGS`; Capacitor 7 `BridgeWebChromeClient` tự động xin quyền runtime cho `MediaRecorder`, còn `MainActivity.java` bật `CookieManager.setAcceptThirdPartyCookies` để duy trì HttpOnly Refresh Cookie.
  - iOS khai báo `NSMicrophoneUsageDescription` trong `Info.plist`.

---

## 3. Luồng Xử lý Chính

```mermaid
flowchart LR
    Deploy["Deploy Web\n(pnpm cf:deploy)"] --> CF["Cloudflare Workers\nhttps://practice-english.app"]

    CF -->|"Cài đặt từ trình duyệt"| PWA["Tầng 1: PWA Standalone\n(sw.js Network-First)"]
    CF -->|"WebView Remote URL"| CAP["Tầng 2: Capacitor 7\n(Android APK / iOS IPA)"]

    CAP -.->|"Mất kết nối mạng"| Offline["mobile/www/offline.html"]
    CAP <-->|"window.Capacitor.Plugins"| Bridge["native-bridge.ts\nStatusBar · Android Back · SocialLogin"]
    Bridge -->|"Native Google ID Token"| API["AuthService.cs\nValidate Web + iOS + Android Audience"]
```

---

## 4. Entry Points & Tài nguyên Liên quan

- **PWA & Safe Area (Web)**:
  - [manifest.ts](../../practice-english-client/src/app/manifest.ts), [layout.tsx](../../practice-english-client/src/app/layout.tsx), [MainLayout](../../practice-english-client/src/app/(main)/layout.tsx)
  - [sw.js](../../practice-english-client/public/sw.js), [offline.html](../../practice-english-client/public/offline.html), [_headers](../../practice-english-client/public/_headers)
  - [PwaRegistrar.tsx](../../practice-english-client/src/components/common/PwaRegistrar.tsx), [InstallAppButton.tsx](../../practice-english-client/src/components/common/InstallAppButton.tsx)
- **Native Bridge (Web)**:
  - [native-bridge.ts](../../practice-english-client/src/lib/native-bridge.ts), [NativeAppBridge.tsx](../../practice-english-client/src/components/common/NativeAppBridge.tsx), [GoogleLoginButton.tsx](../../practice-english-client/src/components/common/GoogleLoginButton.tsx)
- **Vỏ Native Capacitor (`mobile/`)**:
  - [package.json](../../mobile/package.json), [capacitor.config.ts](../../mobile/capacitor.config.ts), [offline.html](../../mobile/www/offline.html)
  - Android: [AndroidManifest.xml](../../mobile/android/app/src/main/AndroidManifest.xml), [MainActivity.java](../../mobile/android/app/src/main/java/app/practiceenglish/mobile/MainActivity.java)
  - iOS: [Info.plist](../../mobile/ios/App/App/Info.plist)
- **Backend & CI**:
  - [AuthService.cs](../../PracticeEnglish.Api/Services/AuthService.cs) (hỗ trợ `Authentication:Google:AdditionalClientIds`)
  - [build-android.yml](../../.github/workflows/build-android.yml) (build APK tự động trên GitHub Actions)
- **Quyết định Kiến trúc**: [ADR-011: PWA Standalone & Capacitor Remote URL](../decisions/011-pwa-and-capacitor-remote-url.md)

---

## 5. Vận hành & Edge Cases

- **Build Android APK không cần cài Android Studio local**: Chạy workflow **Build Android APK** (`workflow_dispatch`) trên tab GitHub Actions (`build_type: debug` để cài trực tiếp). Mã **SHA-1** của `debug.keystore` được tự động in ra mục Summary của run đó.
- **Cấu hình Google Cloud Console cho Native Login**:
  - **Android**: Tạo **Android OAuth Client ID** trên cùng Google Cloud Project với package `app.practiceenglish.mobile` và mã SHA-1 tương ứng.
  - **iOS**: Tạo **iOS OAuth Client ID** cho bundle `app.practiceenglish.mobile`, cấu hình `NEXT_PUBLIC_GOOGLE_IOS_CLIENT_ID` ở frontend và thêm vào mảng `Authentication:Google:AdditionalClientIds` ở backend.
- **Live Speech-to-Text (`webkitSpeechRecognition`)**: Hoạt động đầy đủ trên Chrome Android (PWA), nhưng có thể bị hạn chế bên trong WebView tùy dòng máy; `useLiveSpeechRecognition` đã tự kiểm tra `isSupported` để ẩn gọn khi không khả dụng, trong khi thu âm gửi Whisper (`MediaRecorder`) hoạt động bình thường trên cả 2 tầng.
