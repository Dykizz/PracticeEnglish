using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace PracticeEnglish.Api.Helpers;

public static partial class SlugHelper
{
    [GeneratedRegex(@"[^a-z0-9\s-]")]
    private static partial Regex NonAlphaNumericRegex();

    [GeneratedRegex(@"\s+")]
    private static partial Regex MultipleSpacesRegex();

    [GeneratedRegex(@"-+")]
    private static partial Regex MultipleHyphensRegex();

    public static string GenerateSlug(string text)
    {
        if (string.IsNullOrWhiteSpace(text))
            return string.Empty;

        var normalizedString = text.Trim().ToLowerInvariant();

        // Xử lý ký tự tiếng Việt đặc thù (đ, Đ)
        normalizedString = normalizedString.Replace("đ", "d").Replace("Đ", "d");

        // Chuẩn hóa FormD để tách dấu và xóa dấu phụ (diacritics)
        var stringBuilder = new StringBuilder();
        var normalizedChars = normalizedString.Normalize(NormalizationForm.FormD);

        foreach (var c in normalizedChars)
        {
            var unicodeCategory = CharUnicodeInfo.GetUnicodeCategory(c);
            if (unicodeCategory != UnicodeCategory.NonSpacingMark)
            {
                stringBuilder.Append(c);
            }
        }

        normalizedString = stringBuilder.ToString().Normalize(NormalizationForm.FormC);

        // Xóa ký tự đặc biệt, chỉ giữ lại a-z, 0-9, khoảng trắng và gạch nối
        normalizedString = NonAlphaNumericRegex().Replace(normalizedString, "");

        // Chuyển khoảng trắng thành gạch nối
        normalizedString = MultipleSpacesRegex().Replace(normalizedString, "-");

        // Rút gọn các gạch nối liên tiếp
        normalizedString = MultipleHyphensRegex().Replace(normalizedString, "-");

        return normalizedString.Trim('-');
    }
}
