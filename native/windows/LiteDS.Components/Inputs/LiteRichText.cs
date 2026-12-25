using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Net;
using System.Text;
using System.Text.RegularExpressions;

namespace LiteDS.Components;

/// <summary>What a line of <see cref="LiteRichText"/> is.</summary>
public enum LiteTextBlockKind
{
    /// <summary>Plain text.</summary>
    Paragraph,

    /// <summary>A title.</summary>
    Heading,

    /// <summary>A smaller title.</summary>
    Subheading,

    /// <summary>One line of a list with dots.</summary>
    Bullets,

    /// <summary>One line of a list with numbers.</summary>
    Numbers,

    /// <summary>The words of somebody else.</summary>
    Quote,
}

/// <summary>How a piece of text looks.</summary>
/// <param name="IsBold">Bold.</param>
/// <param name="IsItalic">Italic.</param>
/// <param name="IsUnderlined">Underlined.</param>
/// <param name="IsStruck">With a line through it.</param>
/// <param name="IsCode">In the letters of code.</param>
/// <param name="Link">The address it opens.</param>
public sealed record LiteTextStyle(bool IsBold = false, bool IsItalic = false, bool IsUnderlined = false, bool IsStruck = false, bool IsCode = false, string? Link = null);

/// <summary>A piece of text in one style.</summary>
/// <param name="Text">The text, without line breaks.</param>
/// <param name="Style">How it looks.</param>
public sealed record LiteTextRun(string Text, LiteTextStyle Style);

/// <summary>One line of <see cref="LiteRichText"/>.</summary>
/// <param name="Kind">What the line is.</param>
/// <param name="Runs">Its text in pieces.</param>
public sealed record LiteTextBlock(LiteTextBlockKind Kind, IReadOnlyList<LiteTextRun> Runs)
{
    /// <summary>The text without its styles.</summary>
    public string Text => string.Concat(Runs.Select(run => run.Text));
}

/// <summary>
/// Text with headings, lists, quotes, links and styles, as <see cref="LiteRichTextEditor"/> writes it. Use it to read or make
/// the HTML of the editor in code.
/// </summary>
public sealed class LiteRichText
{
    /// <summary>Text made of these lines.</summary>
    public LiteRichText(IReadOnlyList<LiteTextBlock> blocks) => Blocks = blocks;

    /// <summary>The lines in their order.</summary>
    public IReadOnlyList<LiteTextBlock> Blocks { get; }

    /// <summary>The text without its styles, one line per block.</summary>
    public string Text => string.Join('\n', Blocks.Select(block => block.Text));

    /// <summary>There is nothing in it.</summary>
    public bool IsEmpty => Blocks.All(block => block.Kind == LiteTextBlockKind.Paragraph && block.Text.Length == 0);

    /// <summary>Reads the HTML of <see cref="ToHtml()"/> and of other editors. Tags it does not know give only their text.</summary>
    public static LiteRichText FromHtml(string html) => new(new HtmlReader().Read(html));

    /// <summary>The text as HTML. Empty text gives an empty string.</summary>
    public string ToHtml()
    {
        if (IsEmpty) return "";
        var html = new StringBuilder();
        string? open = null;
        foreach (var block in Blocks)
        {
            string? group = block.Kind switch
            {
                LiteTextBlockKind.Bullets => "ul",
                LiteTextBlockKind.Numbers => "ol",
                LiteTextBlockKind.Quote => "blockquote",
                _ => null,
            };
            if (group != open)
            {
                if (open is not null) html.Append($"</{open}>");
                if (group is not null) html.Append($"<{group}>");
                open = group;
            }
            string tag = block.Kind switch
            {
                LiteTextBlockKind.Heading => "h2",
                LiteTextBlockKind.Subheading => "h3",
                LiteTextBlockKind.Bullets or LiteTextBlockKind.Numbers => "li",
                _ => "p",
            };
            html.Append($"<{tag}>").AppendJoin("", block.Runs.Select(ToHtml)).Append($"</{tag}>");
        }
        if (open is not null) html.Append($"</{open}>");
        return html.ToString();
    }

    private static string ToHtml(LiteTextRun run)
    {
        var style = run.Style;
        var tags = new[] { (style.IsBold, "strong"), (style.IsItalic, "em"), (style.IsUnderlined, "u"), (style.IsStruck, "s"), (style.IsCode, "code") }
            .Where(tag => tag.Item1).Select(tag => tag.Item2).ToList();
        string inside = string.Concat(tags.Select(tag => $"<{tag}>")) + Escaped(run.Text) + string.Concat(Enumerable.Reverse(tags).Select(tag => $"</{tag}>"));
        return style.Link is null ? inside : $"<a href=\"{Escaped(style.Link)}\">{inside}</a>";
    }

    private static string Escaped(string text) => text.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;").Replace("\"", "&quot;");

    /// <summary>"example.com" means a website; only addresses that open a page or a mail are kept.</summary>
    internal static string? SafeLink(string text)
    {
        string link = text.Trim();
        if (link.Length == 0 || link.Any(char.IsWhiteSpace) || link.Contains('"')) return null;
        if (Regex.IsMatch(link, "^(https?|mailto):", RegexOptions.IgnoreCase)) return link;
        // Another scheme, such as javascript:. A number after the colon is the port of a website.
        return Regex.IsMatch(link, "^[a-z][a-z0-9+.-]*:(?![0-9])", RegexOptions.IgnoreCase) ? null : "https://" + link;
    }

    private const string ListMark = @"{\*\pn\pnlvlblt\pnf0\pnindent360{\pntxtb\'b7}}", NumberMark = @"{\*\pn\pnlvlbody\pndec\pnstart1\pnindent360{\pntxta.}}";

    /// <summary>The text for a RichEditBox. The colors are link, muted text and the background of code, as red, green and blue.</summary>
    internal string ToRtf(string font, (byte R, byte G, byte B) link, (byte R, byte G, byte B) muted, (byte R, byte G, byte B) code, (byte R, byte G, byte B) text)
    {
        static string Color((byte R, byte G, byte B) color) => $@"\red{color.R}\green{color.G}\blue{color.B};";
        var rtf = new StringBuilder($@"{{\rtf1\ansi\deff0{{\fonttbl{{\f0 {font};}}{{\f1 Cascadia Mono;}}}}{{\colortbl ;{Color(link)}{Color(muted)}{Color(code)}{Color(text)}}}");
        for (int i = 0; i < Blocks.Count; i++)
        {
            var kind = Blocks[i].Kind;
            rtf.Append(i > 0 ? @"\par" : "").Append(@"\pard").Append(kind switch
            {
                LiteTextBlockKind.Bullets => ListMark + @"\fi-360\li360 ",
                LiteTextBlockKind.Numbers => NumberMark + @"\fi-360\li360 ",
                LiteTextBlockKind.Quote => @"\li280 ",
                _ => " ",
            });
            string look = kind switch
            {
                LiteTextBlockKind.Heading => @"\plain\f0\fs30\b\cf4",
                LiteTextBlockKind.Subheading => @"\plain\f0\fs24\b\cf4",
                LiteTextBlockKind.Quote => @"\plain\f0\fs21\cf2",
                _ => @"\plain\f0\fs21\cf4",
            };
            rtf.Append(look).Append(' ');
            foreach (var run in Blocks[i].Runs)
            {
                var style = run.Style;
                string piece = look + (style.IsBold ? @"\b" : "") + (style.IsItalic ? @"\i" : "") + (style.IsStruck ? @"\strike" : "") + (style.IsUnderlined || style.Link is not null ? @"\ul" : "")
                    + (style.IsCode ? @"\f1\highlight3" : "") + (style.Link is not null ? @"\cf1" : "") + " " + Rtf(run.Text);
                rtf.Append(style.Link is null ? $"{{{piece}}}" : $@"{{\field{{\*\fldinst{{HYPERLINK ""{Rtf(style.Link)}""}}}}{{\fldrslt{{{piece}}}}}}}");
            }
        }
        return rtf.Append('}').ToString();
    }

    private static string Rtf(string text)
    {
        var rtf = new StringBuilder();
        foreach (char letter in text)
        {
            if (letter is '\\' or '{' or '}') rtf.Append('\\').Append(letter);
            else if (letter < 128) rtf.Append(letter);
            else rtf.Append(CultureInfo.InvariantCulture, $@"\u{(short)letter}?");
        }
        return rtf.ToString();
    }

    private sealed class HtmlReader
    {
        private readonly List<LiteTextBlock> _blocks = [];
        private readonly Stack<LiteTextBlockKind> _lists = [];
        private readonly List<(string Tag, LiteTextStyle Style)> _styles = [];
        private readonly List<LiteTextRun> _runs = [];
        private int _quotes;
        private LiteTextBlockKind? _kind;

        private LiteTextBlockKind Around => _lists.Count > 0 ? _lists.Peek() : _quotes > 0 ? LiteTextBlockKind.Quote : LiteTextBlockKind.Paragraph;

        public IReadOnlyList<LiteTextBlock> Read(string html)
        {
            foreach (Match part in Regex.Matches(html, "<!--.*?(-->|$)|<([^>]*)>|[^<]+|<", RegexOptions.Singleline))
            {
                if (part.Value.StartsWith("<!--", StringComparison.Ordinal)) continue;
                if (part.Groups[2].Success) Tag(part.Groups[2].Value);
                else Words(part.Value);
            }
            End(false);
            return _blocks;
        }

        private void End(bool keepsEmpty)
        {
            if (_kind is not { } kind) return;
            if (_runs.Count > 0) _runs[^1] = _runs[^1] with { Text = _runs[^1].Text.TrimEnd(' ') };
            _runs.RemoveAll(run => run.Text.Length == 0);
            if (keepsEmpty || _runs.Count > 0) _blocks.Add(new LiteTextBlock(kind, [.. _runs]));
            _kind = null;
            _runs.Clear();
        }

        private void Begin(LiteTextBlockKind kind)
        {
            End(false);
            _kind = kind;
        }

        private void Words(string raw)
        {
            string text = Regex.Replace(raw, @"[^\S\u00A0]+", " ");
            if (_runs.Count == 0 || _runs[^1].Text.EndsWith(' ')) text = text.TrimStart(' ');
            if (text.Length == 0) return;
            text = WebUtility.HtmlDecode(text);
            _kind ??= Around;
            var style = _styles.Count > 0 ? _styles[^1].Style : new LiteTextStyle();
            if (_runs.Count > 0 && _runs[^1].Style == style) _runs[^1] = _runs[^1] with { Text = _runs[^1].Text + text };
            else _runs.Add(new LiteTextRun(text, style));
        }

        private void Tag(string raw)
        {
            bool opens = !raw.StartsWith('/');
            string name = Regex.Match(raw, @"^/?([A-Za-z0-9]*)").Groups[1].Value.ToLowerInvariant();
            switch (name)
            {
                case "p" or "div" or "pre" or "li" when opens:
                    Begin(Around);
                    break;
                case "h1" or "h2" when opens:
                    Begin(LiteTextBlockKind.Heading);
                    break;
                case "h3" or "h4" or "h5" or "h6" when opens:
                    Begin(LiteTextBlockKind.Subheading);
                    break;
                case "p" or "div" or "pre" or "li" or "h1" or "h2" or "h3" or "h4" or "h5" or "h6":
                    End(name != "div");
                    break;
                case "br":
                    var kind = _kind ??= Around;
                    End(true);
                    _kind = kind;
                    break;
                case "ul" or "ol":
                    End(false);
                    if (opens) _lists.Push(name == "ul" ? LiteTextBlockKind.Bullets : LiteTextBlockKind.Numbers);
                    else _lists.TryPop(out _);
                    break;
                case "blockquote":
                    End(false);
                    _quotes = Math.Max(0, _quotes + (opens ? 1 : -1));
                    break;
                case "b" or "strong" or "i" or "em" or "u" or "s" or "del" or "strike" or "code" or "a":
                    if (!opens)
                    {
                        int index = _styles.FindLastIndex(style => style.Tag == name);
                        if (index >= 0) _styles.RemoveAt(index);
                        break;
                    }
                    var now = _styles.Count > 0 ? _styles[^1].Style : new LiteTextStyle();
                    _styles.Add((name, name switch
                    {
                        "b" or "strong" => now with { IsBold = true },
                        "i" or "em" => now with { IsItalic = true },
                        "u" => now with { IsUnderlined = true },
                        "code" => now with { IsCode = true },
                        "a" => now with { Link = Address(raw) },
                        _ => now with { IsStruck = true },
                    }));
                    break;
            }
        }

        private static string? Address(string tag)
        {
            var match = Regex.Match(tag, @"href=([""'])(.*?)\1", RegexOptions.IgnoreCase);
            return match.Success ? SafeLink(WebUtility.HtmlDecode(match.Groups[2].Value)) : null;
        }
    }
}
