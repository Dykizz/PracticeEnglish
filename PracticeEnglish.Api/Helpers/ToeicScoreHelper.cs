using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Helpers;

public static class ToeicScoreHelper
{
    private static readonly int[] EtsListeningScoreTable =
    [
        5, 5, 5, 5, 5, 5, 5, 10, 15, 20,
        25, 30, 35, 40, 45, 50, 55, 60, 65, 70,
        75, 80, 85, 90, 95, 100, 105, 110, 115, 120,
        125, 130, 135, 140, 145, 150, 155, 160, 165, 170,
        175, 180, 185, 190, 195, 200, 210, 215, 220, 225,
        230, 240, 245, 250, 255, 260, 265, 270, 275, 280,
        285, 290, 295, 300, 305, 315, 320, 325, 330, 335,
        345, 350, 355, 360, 365, 370, 380, 385, 390, 395,
        405, 410, 415, 420, 425, 435, 440, 445, 450, 455,
        465, 470, 475, 480, 485, 490, 495, 495, 495, 495,
        495
    ];

    private static readonly int[] EtsReadingScoreTable =
    [
        5, 5, 5, 5, 5, 5, 5, 5, 10, 15,
        15, 20, 20, 25, 25, 30, 35, 40, 45, 50,
        55, 60, 65, 70, 75, 80, 85, 90, 95, 95,
        95, 100, 105, 110, 115, 120, 125, 130, 135, 140,
        145, 150, 155, 160, 165, 170, 175, 180, 185, 190,
        200, 205, 210, 215, 220, 225, 230, 235, 240, 245,
        255, 260, 265, 270, 275, 280, 285, 290, 295, 305,
        315, 320, 325, 330, 335, 340, 345, 350, 360, 365,
        375, 380, 385, 390, 395, 405, 410, 415, 420, 425,
        435, 440, 445, 450, 455, 470, 475, 480, 485, 490,
        495
    ];

    public static int GetScaledListeningScore(int raw) =>
        EtsListeningScoreTable[Math.Clamp(raw, 0, 100)];

    public static int GetScaledReadingScore(int raw) =>
        EtsReadingScoreTable[Math.Clamp(raw, 0, 100)];

    public static CefrLevel GetCefrLevel(int totalScore) => Math.Clamp(totalScore, 10, 990) switch
    {
        >= 905 => CefrLevel.C2,
        >= 785 => CefrLevel.C1,
        >= 605 => CefrLevel.B2,
        >= 405 => CefrLevel.B1,
        >= 255 => CefrLevel.A2,
        _ => CefrLevel.A1
    };

    public static string GetProficiencySummary(CefrLevel cefrLevel) => cefrLevel switch
    {
        CefrLevel.C2 => "Xuất sắc / Thành thạo gần bản ngữ (Near-native proficiency). Có khả năng hiểu và giao tiếp tự nhiên trong mọi ngữ cảnh học thuật và thương mại chuyên sâu.",
        CefrLevel.C1 => "Cao cấp (Advanced). Tự tin sử dụng tiếng Anh linh hoạt, hiểu rõ các hàm ý sâu sắc và văn bản phức tạp, đàm phán thương mại hiệu quả.",
        CefrLevel.B2 => "Trung cấp nâng cao (Upper Intermediate). Đáp ứng tốt yêu cầu làm việc tại các doanh nghiệp đa quốc gia, đọc hiểu báo cáo chuyên môn và thuyết trình rõ ràng.",
        CefrLevel.B1 => "Trung cấp (Intermediate). Chuẩn đầu ra Đại học phổ biến. Giao tiếp công sở cơ bản, đọc hiểu thư từ và tài liệu thương mại ngắn.",
        CefrLevel.A2 => "Tiền trung cấp (Elementary). Xử lý được các tình huống giao tiếp đời thường đơn giản, từ vựng công sở và ngữ pháp còn hạn chế.",
        _ => "Sơ cấp căn bản (Beginner). Hiểu một số từ vựng đơn lẻ quen thuộc, cần tiếp tục củng cố phát âm, từ vựng và ngữ pháp nền tảng."
    };

    public static ToeicSectionType GetSectionForPart(int partNumber) =>
        partNumber <= 4 ? ToeicSectionType.Listening : ToeicSectionType.Reading;
}

