namespace ETVMS.Api.Utilities;

public static class ConditionNormalizer
{
    private static readonly HashSet<string> Valid = new(StringComparer.OrdinalIgnoreCase)
        { "worn", "fair", "good", "excellent" };

    public static bool TryNormalize(string? raw, out string normalized)
    {
        normalized = string.Empty;
        if (string.IsNullOrWhiteSpace(raw) || !Valid.Contains(raw.Trim()))
            return false;

        normalized = raw.Trim().ToLowerInvariant();
        return true;
    }
}
