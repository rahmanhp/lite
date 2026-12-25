using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text.RegularExpressions;

namespace LiteDS.Components;

/// <summary>What happened to a line.</summary>
internal enum DiffKind
{
    Same,
    Add,
    Remove,
}

/// <summary>A line with its number before and after. Mark is the part of it that changed.</summary>
internal sealed record DiffLine(DiffKind Kind, string Text, int? Old, int? New)
{
    public Range? Mark { get; set; }
}

internal sealed record DiffPart(int From, IReadOnlyList<DiffLine> Lines, bool IsHidden);

internal readonly record struct AnsiPart(string Text, int Color = 0, bool IsBold = false, bool IsDim = false);

internal sealed record StackError(string Name, string Message, IReadOnlyList<LiteStackFrame> Frames);

/// <summary>What the code controls read from plain text: changes, ANSI colors and stack traces. No looks here.</summary>
internal static partial class CodeText
{
    /// <summary>Above this many pairs of lines, a changed block is shown as removed and then added.</summary>
    private const long DiffLimit = 4_000_000;

    private static string[] Split(string text)
    {
        text = text.Replace("\r\n", "\n", StringComparison.Ordinal);
        if (text.Length == 0) return [];
        return (text[^1] == '\n' ? text[..^1] : text).Split('\n');
    }

    /// <summary>Line by line, with the longest common run of lines kept.</summary>
    public static List<DiffLine> Diff(string before, string after)
    {
        string[] a = Split(before), b = Split(after);
        int start = 0, end = 0;
        while (start < a.Length && start < b.Length && a[start] == b[start]) start++;
        while (end < a.Length - start && end < b.Length - start && a[^(end + 1)] == b[^(end + 1)]) end++;
        int n = a.Length - start - end, m = b.Length - start - end;
        var lines = new List<DiffLine>();
        void Same(int i, int j) => lines.Add(new(DiffKind.Same, a[i], i + 1, j + 1));
        void Remove(int i) => lines.Add(new(DiffKind.Remove, a[start + i], start + i + 1, null));
        void Add(int j) => lines.Add(new(DiffKind.Add, b[start + j], null, start + j + 1));
        for (int i = 0; i < start; i++) Same(i, i);
        if ((long)n * m <= DiffLimit)
        {
            var longest = new int[n + 1, m + 1];
            for (int i = n - 1; i >= 0; i--)
            {
                for (int j = m - 1; j >= 0; j--)
                {
                    longest[i, j] = a[start + i] == b[start + j] ? longest[i + 1, j + 1] + 1 : Math.Max(longest[i + 1, j], longest[i, j + 1]);
                }
            }
            for (int i = 0, j = 0; i < n || j < m;)
            {
                if (i < n && j < m && a[start + i] == b[start + j]) Same(start + i++, start + j++);
                else if (i < n && (j == m || longest[i + 1, j] >= longest[i, j + 1])) Remove(i++);
                else Add(j++);
            }
        }
        else
        {
            for (int i = 0; i < n; i++) Remove(i);
            for (int j = 0; j < m; j++) Add(j);
        }
        for (int i = 0; i < end; i++) Same(a.Length - end + i, b.Length - end + i);
        return PairUp(lines);
    }

    /// <summary>The changed block that starts at <paramref name="from"/>, and where it ends.</summary>
    private static (List<DiffLine> Removed, List<DiffLine> Added, int End) Block(IReadOnlyList<DiffLine> lines, int from)
    {
        int end = from;
        while (end < lines.Count && lines[end].Kind != DiffKind.Same) end++;
        var part = lines.Skip(from).Take(end - from).ToList();
        return (part.FindAll(l => l.Kind == DiffKind.Remove), part.FindAll(l => l.Kind == DiffKind.Add), end);
    }

    /// <summary>In a block with as many removed as added lines, marks what changed inside each pair.</summary>
    private static List<DiffLine> PairUp(List<DiffLine> lines)
    {
        var result = new List<DiffLine>();
        for (int i = 0; i < lines.Count;)
        {
            if (lines[i].Kind == DiffKind.Same)
            {
                result.Add(lines[i++]);
                continue;
            }
            var (removed, added, end) = Block(lines, i);
            if (removed.Count == added.Count)
            {
                for (int k = 0; k < removed.Count; k++) MarkChange(removed[k], added[k]);
            }
            result.AddRange(removed);
            result.AddRange(added);
            i = end;
        }
        return result;
    }

    private static void MarkChange(DiffLine old, DiffLine now)
    {
        string a = old.Text, b = now.Text;
        int shorter = Math.Min(a.Length, b.Length), from = 0, back = 0;
        while (from < shorter && a[from] == b[from]) from++;
        while (back < shorter - from && a[^(back + 1)] == b[^(back + 1)]) back++;
        // Two lines with little in common are simply different lines.
        if ((from + back) * 2 < shorter) return;
        old.Mark = from..(a.Length - back);
        now.Mark = from..(b.Length - back);
    }

    /// <summary>Changes with some lines around them, and the runs of hidden lines between them.</summary>
    public static List<DiffPart> Fold(IReadOnlyList<DiffLine> lines, int context)
    {
        var near = new bool[lines.Count];
        for (int i = 0; i < lines.Count; i++)
        {
            if (lines[i].Kind == DiffKind.Same) continue;
            for (int k = Math.Max(0, i - context); k < Math.Min(lines.Count, i + context + 1); k++) near[k] = true;
        }
        var parts = new List<DiffPart>();
        for (int from = 0, to; from < lines.Count; from = to)
        {
            to = from;
            while (to < lines.Count && near[to] == near[from]) to++;
            // One hidden line takes as much room as the button that hides it.
            parts.Add(new(from, lines.Skip(from).Take(to - from).ToList(), !near[from] && to - from > 1));
        }
        return parts;
    }

    /// <summary>Rows of the split view: a removed line next to the added line that takes its place.</summary>
    public static List<(DiffLine? Left, DiffLine? Right)> Pair(IReadOnlyList<DiffLine> lines)
    {
        var rows = new List<(DiffLine?, DiffLine?)>();
        for (int i = 0; i < lines.Count;)
        {
            if (lines[i].Kind == DiffKind.Same)
            {
                rows.Add((lines[i], lines[i]));
                i++;
                continue;
            }
            var (removed, added, end) = Block(lines, i);
            for (int k = 0; k < Math.Max(removed.Count, added.Count); k++)
            {
                rows.Add((removed.ElementAtOrDefault(k), added.ElementAtOrDefault(k)));
            }
            i = end;
        }
        return rows;
    }

    public static string Plain(string text) => AnsiCode().Replace(text, "");

    /// <summary>The text with its ANSI colors: a number from 31 to 36, 90, or 0 for the color around it.</summary>
    public static List<AnsiPart> Ansi(string text)
    {
        var parts = new List<AnsiPart>();
        var style = new AnsiPart("");
        int from = 0;
        void Push(int to)
        {
            if (to > from) parts.Add(style with { Text = text[from..to] });
        }
        foreach (Match match in AnsiCode().Matches(text))
        {
            Push(match.Index);
            from = match.Index + match.Length;
            if (match.Groups[2].Value != "m") continue;
            foreach (string code in match.Groups[1].Value.Split(';'))
            {
                style = (int.TryParse(code, out int number) ? number : 0) switch
                {
                    0 => new(""),
                    1 => style with { IsBold = true },
                    2 => style with { IsDim = true },
                    22 => style with { IsBold = false, IsDim = false },
                    39 => style with { Color = 0 },
                    >= 31 and <= 36 or 90 => style with { Color = number },
                    // The bright colors look the same as the normal ones.
                    >= 91 and <= 96 => style with { Color = number - 60 },
                    _ => style,
                };
            }
        }
        Push(text.Length);
        return parts;
    }

    /// <summary>The name and message of an error, and its calls, from the text of a stack trace.</summary>
    public static StackError Stack(string stack)
    {
        var frames = new List<LiteStackFrame>();
        var top = new List<string>();
        foreach (string row in stack.Split('\n'))
        {
            string text = row.Trim();
            if (Frame(text) is { } frame) frames.Add(frame);
            else if (frames.Count == 0 && text.Length > 0) top.Add(text);
        }
        string message = string.Join('\n', top);
        var head = Head().Match(message);
        return head.Success ? new(head.Groups[1].Value, head.Groups[2].Value, frames) : new("Error", message, frames);
    }

    private static LiteStackFrame? Frame(string text)
    {
        var net = NetFrame().Match(text);
        if (net.Success)
        {
            string call = net.Groups[1].Value;
            // Without a file, the class says where it is.
            return net.Groups[2].Success ? new(call, net.Groups[2].Value, Number(net.Groups[3])) : new(call, Owner(call));
        }
        var match = ScriptFrame().Match(text);
        if (!match.Success) match = SafariFrame().Match(text);
        if (!match.Success) return null;
        string file = match.Groups[2].Value;
        if (file.StartsWith("file://", StringComparison.Ordinal)) file = file[7..];
        return new(match.Groups[1].Length > 0 ? match.Groups[1].Value : null, file, Number(match.Groups[3]), Number(match.Groups[4]));
    }

    private static int? Number(Group group) => group.Success ? int.Parse(group.Value, CultureInfo.InvariantCulture) : null;

    private static string Owner(string call)
    {
        string name = call.Split('(')[0];
        int dot = name.LastIndexOf('.');
        return dot > 0 ? name[..dot].TrimEnd('.') : name;
    }

    /// <summary>0.85 as "850ms", 4.2 as "4.2s", 72 as "1m 12s".</summary>
    public static string Duration(double seconds)
    {
        if (seconds < 0.9995) return Invariant($"{seconds * 1000:0}ms");
        if (seconds < 59.95) return Invariant($"{seconds:0.#}s");
        int whole = (int)Math.Round(seconds);
        return $"{whole / 60}m" + (whole % 60 == 0 ? "" : $" {whole % 60}s");
    }

    /// <summary>75 as "1:15", 3675 as "1:01:15".</summary>
    public static string Clock(double seconds)
    {
        int s = (int)seconds;
        return s < 3600 ? $"{s / 60}:{s % 60:00}" : $"{s / 3600}:{s / 60 % 60:00}:{s % 60:00}";
    }

    /// <summary>Up to four round steps for the axis of a timeline, in seconds: 1, 2 or 5 times a power of ten.</summary>
    public static double TickStep(double total)
    {
        double raw = Math.Max(total / 4, 0.001), power = Math.Pow(10, Math.Floor(Math.Log10(raw)));
        return new[] { 1, 2, 5, 10 }.Select(k => k * power).First(step => step >= raw * 0.999);
    }

    /// <summary>How many letters of a text are said at a time. Each word takes as long as its share of the letters.</summary>
    public static int Said(string text, double start, double end, double time)
    {
        double said = (time - start) / Math.Max(0.1, end - start) * text.Length;
        if (said <= 0) return 0;
        for (int i = 0; i < text.Length; i++)
        {
            if (char.IsWhiteSpace(text[i]) && i + 1 >= said) return i + 1;
        }
        return text.Length;
    }

    private static string Invariant(FormattableString text) => FormattableString.Invariant(text);

    [GeneratedRegex(@"\x1B\[([0-9;?]*)([A-Za-z])")]
    private static partial Regex AnsiCode();

    // "at Shop.Cart.Total(Item item) in C:\Shop\Cart.cs:line 12" from .NET.
    [GeneratedRegex(@"^at ([^\s(]+\([^)]*\))(?: in (.+):line (\d+))?$")]
    private static partial Regex NetFrame();

    // "at total (/app/cart.ts:12:7)" or "at /app/cart.ts:12:7" from V8.
    [GeneratedRegex(@"^at (?:(.*?) ?\()?(.*?)(?::(\d+))?(?::(\d+))?\)?$")]
    private static partial Regex ScriptFrame();

    // "total@/app/cart.ts:12:7" from Safari.
    [GeneratedRegex(@"^([^\s@]*)@(.*?)(?::(\d+))?(?::(\d+))?$")]
    private static partial Regex SafariFrame();

    [GeneratedRegex(@"^(?:Uncaught |Unhandled exception\. )?(?:[\w$]+\.)*([\w$]*(?:Error|Exception|Warning))(?:\s[\[(].*?[\])])?:?\s*([\s\S]*)$")]
    private static partial Regex Head();
}
