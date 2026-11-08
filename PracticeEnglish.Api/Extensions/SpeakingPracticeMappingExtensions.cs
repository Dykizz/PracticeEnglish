using PracticeEnglish.Api.DTOs.Speaking;
using PracticeEnglish.Api.Entities;

namespace PracticeEnglish.Api.Extensions;

public static class SpeakingPracticeMappingExtensions
{
    public static SpeakingPracticeDetailDto ToDetailDto(this SpeakingPractice entity)
    {
        return new SpeakingPracticeDetailDto
        {
            Id = entity.Id,
            Title = entity.Title,
            TopicId = entity.TopicId,
            TopicName = entity.Topic?.Name,
            ImageUrl = entity.ImageUrl,
            PrepTimeTotal = entity.PrepTimeTotal,
            SpeakTimeTotal = entity.SpeakTimeTotal,
            BrainstormGuide = new SpeakingBrainstormSuggestionDto
            {
                Subjects = entity.BrainstormGuide.Subjects.Select(s => new SpeakingSubjectSuggestionDto
                {
                    Id = s.Id,
                    Label = s.Label,
                    Desc = s.Desc,
                }).ToList(),
                Objects = entity.BrainstormGuide.Objects,
                Places = entity.BrainstormGuide.Places,
            },
            ModelAnswer = new SpeakingModelAnswerDto
            {
                FullAudioUrl = entity.ModelAnswer.FullAudioUrl,
                Sections = entity.ModelAnswer.Sections.Select(sec => new SpeakingModelSentenceDto
                {
                    Type = sec.Type,
                    Label = sec.Label,
                    English = sec.English,
                    Vietnamese = sec.Vietnamese,
                    Ipa = sec.Ipa ?? string.Empty,
                    StressedWords = sec.StressedWords,
                    AudioUrl = sec.AudioUrl,
                    PhoneticTags = sec.PhoneticTags.Select(tag => new SpeakingPhoneticTagDto
                    {
                        Label = tag.Label,
                        Note = tag.Note,
                    }).ToList(),
                }).ToList(),
            },
            CreatedAt = entity.CreatedAt,
            UpdatedAt = entity.UpdatedAt,
        };
    }

    public static SpeakingBrainstormGuide ToEntity(this SpeakingBrainstormSuggestionDto? dto)
    {
        if (dto == null) return new SpeakingBrainstormGuide();
        return new SpeakingBrainstormGuide
        {
            Subjects = dto.Subjects?.Select(s => new SpeakingSubjectItem
            {
                Id = string.IsNullOrWhiteSpace(s.Id) ? $"s_{Guid.NewGuid():N}" : s.Id,
                Label = s.Label?.Trim() ?? string.Empty,
                Desc = s.Desc?.Trim() ?? string.Empty,
            }).ToList() ?? [],
            Objects = dto.Objects?.Select(o => o.Trim()).Where(o => !string.IsNullOrEmpty(o)).ToList() ?? [],
            Places = dto.Places?.Select(p => p.Trim()).Where(p => !string.IsNullOrEmpty(p)).ToList() ?? [],
        };
    }

    public static SpeakingModelAnswer ToEntity(this SpeakingModelAnswerDto? dto)
    {
        if (dto == null) return new SpeakingModelAnswer();
        return new SpeakingModelAnswer
        {
            FullAudioUrl = string.IsNullOrWhiteSpace(dto.FullAudioUrl) ? null : dto.FullAudioUrl.Trim(),
            Sections = dto.Sections?.Select(s => new SpeakingModelSentenceItem
            {
                Type = s.Type?.Trim() ?? string.Empty,
                Label = s.Label?.Trim() ?? string.Empty,
                English = s.English?.Trim() ?? string.Empty,
                Vietnamese = s.Vietnamese?.Trim() ?? string.Empty,
                Ipa = string.IsNullOrWhiteSpace(s.Ipa) ? null : s.Ipa.Trim(),
                StressedWords = s.StressedWords ?? [],
                AudioUrl = string.IsNullOrWhiteSpace(s.AudioUrl) ? null : s.AudioUrl.Trim(),
                PhoneticTags = s.PhoneticTags?.Select(t => new SpeakingPhoneticTagItem
                {
                    Label = t.Label?.Trim() ?? string.Empty,
                    Note = t.Note?.Trim() ?? string.Empty,
                }).ToList() ?? [],
            }).ToList() ?? [],
        };
    }
}
