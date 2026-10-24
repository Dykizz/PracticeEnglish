namespace PracticeEnglish.Api.Entities;

public class SpeakingPractice
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid? TopicId { get; set; }

    public string Title { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public int PrepTimeTotal { get; set; } = 45;
    public int SpeakTimeTotal { get; set; } = 30;

    public SpeakingBrainstormGuide BrainstormGuide { get; set; } = new();
    public SpeakingModelAnswer ModelAnswer { get; set; } = new();

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }

    public Topic? Topic { get; set; }
}

public class SpeakingBrainstormGuide
{
    public List<SpeakingSubjectItem> Subjects { get; set; } = [];
    public List<string> Objects { get; set; } = [];
    public List<string> Places { get; set; } = [];
}

public class SpeakingSubjectItem
{
    public string Id { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string Desc { get; set; } = string.Empty;
}

public class SpeakingModelAnswer
{
    public string? FullAudioUrl { get; set; }
    public List<SpeakingModelSentenceItem> Sections { get; set; } = [];
}

public class SpeakingModelSentenceItem
{
    public string Type { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string English { get; set; } = string.Empty;
    public string Vietnamese { get; set; } = string.Empty;
    public string? Ipa { get; set; }
    public List<string> StressedWords { get; set; } = [];
    public List<SpeakingPhoneticTagItem> PhoneticTags { get; set; } = [];
    public string? AudioUrl { get; set; }
}

public class SpeakingPhoneticTagItem
{
    public string Label { get; set; } = string.Empty;
    public string Note { get; set; } = string.Empty;
}
