using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Speaking;

public class CreateSpeakingPracticeRequestDto
{
    [Required(ErrorMessage = "Tiêu đề bài luyện nói không được để trống.")]
    [MaxLength(255)]
    public string Title { get; set; } = string.Empty;

    public Guid? TopicId { get; set; }

    [Required(ErrorMessage = "Ảnh đề bài không được để trống.")]
    public string ImageUrl { get; set; } = string.Empty;

    public int PrepTimeTotal { get; set; } = 45;
    public int SpeakTimeTotal { get; set; } = 30;

    public SpeakingBrainstormSuggestionDto BrainstormGuide { get; set; } = new();
    public SpeakingModelAnswerDto ModelAnswer { get; set; } = new();
}

public class UpdateSpeakingPracticeRequestDto
{
    [Required(ErrorMessage = "Tiêu đề bài luyện nói không được để trống.")]
    [MaxLength(255)]
    public string Title { get; set; } = string.Empty;

    public Guid? TopicId { get; set; }

    [Required(ErrorMessage = "Ảnh đề bài không được để trống.")]
    public string ImageUrl { get; set; } = string.Empty;

    public int PrepTimeTotal { get; set; } = 45;
    public int SpeakTimeTotal { get; set; } = 30;

    public SpeakingBrainstormSuggestionDto BrainstormGuide { get; set; } = new();
    public SpeakingModelAnswerDto ModelAnswer { get; set; } = new();
}

public class SpeakingModelAnswerDto
{
    public string? FullAudioUrl { get; set; }
    public List<SpeakingModelSentenceDto> Sections { get; set; } = [];
}

public class SpeakingPracticeDetailDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public Guid? TopicId { get; set; }
    public string? TopicName { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public int PrepTimeTotal { get; set; }
    public int SpeakTimeTotal { get; set; }

    public SpeakingBrainstormSuggestionDto BrainstormGuide { get; set; } = new();
    public SpeakingModelAnswerDto ModelAnswer { get; set; } = new();

    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
