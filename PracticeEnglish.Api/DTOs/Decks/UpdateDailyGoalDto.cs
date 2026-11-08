using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Decks;

public class UpdateDailyGoalDto
{
    [Range(5, 200, ErrorMessage = "Mục tiêu học mỗi ngày phải từ 5 đến 200 từ.")]
    public int DailyGoal { get; set; } = 20;
}

