namespace PracticeEnglish.Api.DTOs.ContextArticles;

public class ContextArticleStatsDto
{
    public int TotalArticles { get; set; }
    public int TotalPublishedArticles { get; set; }
    public int TotalVocabularies { get; set; }
    public int TotalSentences { get; set; }
    public double AverageReadTimeMinutes { get; set; }
}

