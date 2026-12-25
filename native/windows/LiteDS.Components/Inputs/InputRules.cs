using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;

namespace LiteDS.Components;

/// <summary>What the inputs work out from text, without a window.</summary>
internal static class InputRules
{
    private static readonly char[] Separators = [',', ';', '\n', '\r', '\t'];

    /// <summary>Small letters without accents, so "jose" finds "José".</summary>
    public static string ForSearch(string text)
    {
        var plain = new StringBuilder();
        foreach (char letter in text.Trim().Normalize(NormalizationForm.FormD))
        {
            if (CharUnicodeInfo.GetUnicodeCategory(letter) != UnicodeCategory.NonSpacingMark) plain.Append(char.ToLowerInvariant(letter));
        }
        return plain.ToString();
    }

    public static string Digits(string text) => string.Concat(text.Where(char.IsAsciiDigit));

    /// <summary>None while empty, and all four only when every rule is met.</summary>
    public static int Bars(int met, int count, bool isEmpty) => isEmpty ? 0 : Math.Max(1, met * 4 / Math.Max(count, 1));

    public static bool HasSeparator(string text) => text.IndexOfAny(Separators) >= 0;

    /// <summary>The tags with the new ones, and the last one that was there already.</summary>
    public static (IReadOnlyList<string> Tags, string? Twice) Adding(string typed, IReadOnlyList<string> tags, int max)
    {
        var next = tags.ToList();
        string? twice = null;
        foreach (string part in typed.Split(Separators, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
        {
            if (next.Find(tag => tag.Equals(part, StringComparison.CurrentCultureIgnoreCase)) is { } same) twice = same;
            else if (next.Count < max) next.Add(part);
        }
        return (next, twice);
    }

    /// <summary>What people typed or pasted as an amount, with a dot. Empty when there is no number in it.</summary>
    public static string Money(string text, char point, int decimals)
    {
        string trimmed = text.Trim();
        string sign = trimmed.StartsWith('-') || trimmed.StartsWith('(') ? "-" : "";
        char separator = point == ',' ? '.' : ',';
        var marks = text.Where(letter => letter is '.' or ',').ToList();
        int mark = -1;
        if (decimals > 0 && marks.Count > 0)
        {
            // In a pasted amount, the last mark is the point when it is not the same as the others.
            char last = marks[^1];
            bool isThousands = last == separator && (marks.Count == 1 || marks[0] == last);
            if (!isThousands && marks.Count(letter => letter == last) == 1) mark = text.LastIndexOf(last);
        }
        string whole = Digits(mark < 0 ? text : text[..mark]);
        string digits = whole.TrimStart('0');
        if (digits.Length > 15) digits = digits[..15];
        if (mark < 0) return digits.Length > 0 ? sign + digits : whole.Length > 0 ? "0" : "";
        string rest = Digits(text[mark..]);
        if (whole.Length + rest.Length == 0) return "";
        return $"{sign}{(digits.Length > 0 ? digits : "0")}.{(rest.Length > decimals ? rest[..decimals] : rest)}0";
    }

    /// <summary>Everybody whose name stands after an @. The longest names go first, so "@Ayu Pratama" wins over "@Ayu".</summary>
    public static IReadOnlyList<string> Mentions(string text, IReadOnlyList<LitePerson> people)
    {
        if (people.Count == 0) return [];
        string names = string.Join('|', people.Select(person => person.Name).OrderByDescending(name => name.Length).Select(Regex.Escape));
        return [.. Regex.Matches(text, $@"@({names})(?![\p{{L}}\p{{N}}])").Select(match => people.First(person => person.Name == match.Groups[1].Value).Id).Distinct()];
    }

    /// <summary>What stands between an @ and the caret, in at most two words. Null without an @.</summary>
    public static string? MentionBefore(string text, int caret)
    {
        var match = Regex.Match(text[..Math.Clamp(caret, 0, text.Length)], @"(?:^|[\s(])@([\p{L}\p{N}'’.-]*(?: [\p{L}\p{N}'’.-]*)?)$");
        return match.Success ? match.Groups[1].Value : null;
    }

    public static IReadOnlyList<LitePerson> Found(string query, IEnumerable<LitePerson> people)
    {
        string words = ForSearch(query);
        return [.. people.Where(person => ForSearch(person.Name) is var name && (name.StartsWith(words, StringComparison.Ordinal) || name.Split(' ').Any(part => part.StartsWith(words, StringComparison.Ordinal))))];
    }

    /// <summary>The text after one more key, or null when the key does nothing.</summary>
    public static string? AddingKey(string key, string value, int length)
    {
        if (length > 0 && value.Length >= length) return null;
        if (key == "." && (value.Length == 0 || value.Contains('.'))) return null;
        // An amount has no zeros in front; a code can.
        return length == 0 && value == "0" && key != "." ? key : value + key;
    }
}

internal sealed record Country(string Id, string Dial)
{
    private string? _name;

    /// <summary>The name in the language of the app.</summary>
    public string Name => _name ??= Named();

    public static IReadOnlyList<Country> All { get; } =
        [.. InputData.Countries.Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(text => new Country(text[..2], text[2..]))];

    public static Country? With(string? id) => All.FirstOrDefault(country => country.Id == id);

    /// <summary>The country of a full number such as "+62812…": the longest calling code that fits.</summary>
    public static Country? Of(string number)
    {
        string digits = InputRules.Digits(number);
        for (int length = Math.Min(4, digits.Length); length > 0; length--)
        {
            string dial = digits[..length];
            var found = All.Where(country => country.Dial == dial).ToList();
            if (found.Count > 0) return found.Find(country => country.Id == InputData.MainCountries.GetValueOrDefault(dial)) ?? found[0];
        }
        return null;
    }

    /// <summary>The digits in the groups people in the country use. Digits past the usual length join the last group.</summary>
    public string Grouped(string digits)
    {
        int[] groups = InputData.DigitGroups.GetValueOrDefault(Id) ?? [3, 3, 4];
        var shown = new StringBuilder();
        int group = 0, count = 0;
        foreach (char digit in digits)
        {
            if (count == groups[group] && group < groups.Length - 1)
            {
                shown.Append(' ');
                group++;
                count = 0;
            }
            shown.Append(digit);
            count++;
        }
        return shown.ToString();
    }

    /// <summary>The digits after the calling code.</summary>
    public string National(string number)
    {
        string digits = InputRules.Digits(number);
        return digits.StartsWith(Dial, StringComparison.Ordinal) ? digits[Dial.Length..] : digits;
    }

    private string Named()
    {
        try
        {
            return new RegionInfo(Id).DisplayName;
        }
        catch (ArgumentException)
        {
            return Id;
        }
    }
}
