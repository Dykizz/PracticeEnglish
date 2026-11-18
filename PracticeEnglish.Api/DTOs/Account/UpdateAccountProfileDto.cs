using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Account;

public class UpdateAccountProfileDto
{
    [Required(ErrorMessage = "Họ và tên không được để trống.")]
    [MaxLength(150, ErrorMessage = "Họ và tên tối đa 150 ký tự.")]
    public string FullName { get; set; } = string.Empty;

    [Range(1, 500, ErrorMessage = "Mục tiêu hàng ngày phải từ 1 đến 500.")]
    public int DailyGoal { get; set; } = 20;
}
