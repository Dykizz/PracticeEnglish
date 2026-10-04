using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.DTOs.Emails;

public class UserEmailPracticeProgressDto
{
    public int LastCompletedSentenceIndex { get; set; }
    public bool IsCompleted { get; set; }
    public DateTime LastPracticedAt { get; set; }
}

public class EmailPracticeSentenceDto
{
    public Guid Id { get; set; }
    public int OrderIndex { get; set; }
    public string VietnameseText { get; set; } = string.Empty;
    public string EnglishText { get; set; } = string.Empty;
    public List<string> AlternativeAnswers { get; set; } = [];
    public List<VocabularyHint> VocabularyHints { get; set; } = [];
    public List<GrammarHint> GrammarHints { get; set; } = [];
}

public class EmailPracticeSummaryDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Sender { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public int TotalSentences { get; set; }
    public int TotalSubmissions { get; set; }
    public DateTime CreatedAt { get; set; }
    public UserEmailPracticeProgressDto? UserProgress { get; set; }
}

public class EmailPracticeDetailDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Sender { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string IncomingEmail { get; set; } = string.Empty;
    public List<string> Directions { get; set; } = [];
    public string FullEnglishResponse { get; set; } = string.Empty;
    public string FullVietnameseResponse { get; set; } = string.Empty;
    public int TotalSentences { get; set; }
    public DateTime CreatedAt { get; set; }
    public UserEmailPracticeProgressDto? UserProgress { get; set; }
    public List<EmailPracticeSentenceDto> Sentences { get; set; } = [];
}

public class CreateEmailPracticeDto
{
    public string Title { get; set; } = string.Empty;
    public string Sender { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string IncomingEmail { get; set; } = string.Empty;
    public List<string> Directions { get; set; } = [];
    public string FullEnglishResponse { get; set; } = string.Empty;
    public string FullVietnameseResponse { get; set; } = string.Empty;
    public List<CreateEmailPracticeSentenceDto> Sentences { get; set; } = [];
}

public class UpdateEmailPracticeDto : CreateEmailPracticeDto
{
}

public class CreateEmailPracticeSentenceDto
{
    public int OrderIndex { get; set; }
    public string VietnameseText { get; set; } = string.Empty;
    public string EnglishText { get; set; } = string.Empty;
    public List<string> AlternativeAnswers { get; set; } = [];
    public List<VocabularyHint> VocabularyHints { get; set; } = [];
    public List<GrammarHint> GrammarHints { get; set; } = [];
}
