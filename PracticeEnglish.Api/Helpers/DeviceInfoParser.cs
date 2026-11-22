namespace PracticeEnglish.Api.Helpers;

public static class DeviceInfoParser
{
    public static (string DeviceName, string? Browser, string? OperatingSystem) ParseUserAgent(string? userAgent)
    {
        if (string.IsNullOrWhiteSpace(userAgent))
        {
            return ("Thiết bị không xác định", null, null);
        }

        var browser = DetectBrowser(userAgent);
        var os = DetectOs(userAgent);

        var deviceName = (browser, os) switch
        {
            (not null, not null) => $"{browser} trên {os}",
            (not null, null) => browser,
            (null, not null) => os,
            _ => "Trình duyệt web"
        };

        return (deviceName, browser, os);
    }

    public static string? Truncate(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var trimmed = value.Trim();
        return trimmed.Length <= maxLength ? trimmed : trimmed[..maxLength];
    }

    private static string? DetectBrowser(string ua)
    {
        if (ua.Contains("Edg/", StringComparison.OrdinalIgnoreCase) || ua.Contains("EdgA/", StringComparison.OrdinalIgnoreCase))
            return "Microsoft Edge";
        if (ua.Contains("OPR/", StringComparison.OrdinalIgnoreCase) || ua.Contains("Opera", StringComparison.OrdinalIgnoreCase))
            return "Opera";
        if (ua.Contains("Firefox/", StringComparison.OrdinalIgnoreCase) || ua.Contains("FxiOS/", StringComparison.OrdinalIgnoreCase))
            return "Firefox";
        if (ua.Contains("CriOS/", StringComparison.OrdinalIgnoreCase) || ua.Contains("Chrome/", StringComparison.OrdinalIgnoreCase))
            return "Chrome";
        if (ua.Contains("Safari/", StringComparison.OrdinalIgnoreCase))
            return "Safari";
        return null;
    }

    private static string? DetectOs(string ua)
    {
        if (ua.Contains("Windows NT", StringComparison.OrdinalIgnoreCase))
            return "Windows";
        if (ua.Contains("iPhone", StringComparison.OrdinalIgnoreCase) || ua.Contains("iPad", StringComparison.OrdinalIgnoreCase))
            return "iOS";
        if (ua.Contains("Android", StringComparison.OrdinalIgnoreCase))
            return "Android";
        if (ua.Contains("Mac OS X", StringComparison.OrdinalIgnoreCase) || ua.Contains("Macintosh", StringComparison.OrdinalIgnoreCase))
            return "macOS";
        if (ua.Contains("Linux", StringComparison.OrdinalIgnoreCase))
            return "Linux";
        return null;
    }
}
