> Last verified: 2026-11-20

# Hệ thống Quản lý AI Credit

Hệ thống kiểm soát chi phí và chống lạm phát khi gọi LLM thông qua cơ chế **Single Wallet**, tính phí **Token-based** theo tỷ giá động trong DB, và bảo vệ đồng thời bằng **Atomic Reserve / Finalize**.

## Entry Points
- **Service**: [CreditService.cs](../../PracticeEnglish.Api/Services/CreditService.cs) (`ICreditService`)
- **AI Chokepoint**: [AiEvaluationEngine.cs](../../PracticeEnglish.Api/Services/AiEvaluationEngine.cs)
- **Permissions**: [AppPermissions.cs](../../PracticeEnglish.Api/Constants/AppPermissions.cs) (`AppPermissions.AiCredits`)
- **Controllers**: [CreditsController.cs](../../PracticeEnglish.Api/Controllers/CreditsController.cs), [AdminCreditsController.cs](../../PracticeEnglish.Api/Controllers/AdminCreditsController.cs)
- **Frontend**: [useCredits.ts](../../practice-english-client/src/hooks/useCredits.ts), [AdminCreditsPage](../../practice-english-client/src/app/(admin)/admin/credits/page.tsx), [MyCreditsPage](../../practice-english-client/src/app/(main)/credits/page.tsx)

## Luồng trừ Credit (Reserve -> LLM -> Finalize / Release)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant AI as AiEvaluationEngine
    participant Credit as CreditService (Atomic SQL)
    participant LLM as Gemini / OpenAI

    User->>AI: Gọi EvaluateAsync / EvaluateWithMediaAsync
    AI->>Credit: ReserveForAiAsync(userId)
    alt Hệ thống tắt hoặc có quyền AiCredits.Bypass
        Credit-->>AI: Reservation (IsBypassed = true)
    else Kiểm tra ví & giữ chỗ
        Note over Credit: EnsureWalletExistsAsync(userId)<br/>Atomic UPDATE ReservedBalance += MinRequiredBalance<br/>WHERE (Balance - ReservedBalance) >= MinRequiredBalance
        alt Không đủ số dư khả dụng
            Credit-->>AI: HTTP 402 (INSUFFICIENT_CREDITS)
        end
    end
    AI->>LLM: GetChatMessageContentAsync(...)
    alt LLM lỗi hoặc không parse được JSON
        AI->>Credit: ReleaseReserveAsync(reservation)
    else Thành công
        Note over AI: Trích xuất InputTokens & OutputTokens từ Metadata
        AI->>Credit: FinalizeAiUsageAsync(reservation, description, inTokens, outTokens)
    end
```

## Phân quyền (`AppPermissions.AiCredits`)
- `AiCredits.View`: Xem ví người dùng, cấu hình tỷ giá và lịch sử giao dịch toàn hệ thống.
- `AiCredits.Adjust`: Cộng hoặc trừ credit thủ công cho người dùng.
- `AiCredits.UpdateSettings`: Chỉnh sửa tỷ giá token, ngưỡng tối thiểu và mức tặng đăng ký.
- `AiCredits.Bypass`: Miễn trừ kiểm tra và trừ credit khi gọi AI.
