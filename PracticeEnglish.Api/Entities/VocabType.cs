using System.ComponentModel;
using System.Text.Json.Serialization;

namespace PracticeEnglish.Api.Entities;

/// <summary>
/// Các phân loại từ vựng chuẩn hóa theo dạng viết tắt quốc tế.
/// </summary>
[JsonConverter(typeof(JsonStringEnumConverter))]
public enum VocabType
{
    [Description("Danh từ (Noun)")]
    n,

    [Description("Cụm danh từ (Noun Phrase)")]
    np,

    [Description("Động từ (Verb)")]
    v,

    [Description("Cụm động từ (Verb Phrase)")]
    vp,

    [Description("Tính từ (Adjective)")]
    adj,

    [Description("Trạng từ (Adverb)")]
    adv,

    [Description("Cụm từ (Phrase)")]
    phr,

    [Description("Cụm từ cố định (Collocation)")]
    coll,

    [Description("Thành ngữ (Idiom)")]
    idiom,

    [Description("Cụm động từ (Phrasal Verb)")]
    phrv,

    [Description("Giới từ (Preposition)")]
    prep,

    [Description("Liên từ (Conjunction)")]
    conj
}
