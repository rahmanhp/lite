using System;
using System.Collections.Generic;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Input;
using Windows.ApplicationModel.DataTransfer;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// A text field with headings, lists, quotes, links and styles: a RichEditBox with a toolbar, which gives and takes clean HTML.
/// "# ", "## ", "- ", "1. " and "&gt; " at the start of a line turn it into a heading, a list or a quote.
/// </summary>
public sealed partial class LiteRichTextEditor : LiteInputField
{
    /// <summary>Identifies <see cref="Html"/>.</summary>
    public static readonly DependencyProperty HtmlProperty = Property<LiteRichTextEditor, string>(nameof(Html), "", c => c.OnHtmlChanged());

    // In points, as rich text counts: 20, 16 and 14 pixels.
    private const float HeadingSize = 15, SubheadingSize = 12, TextSize = 10.5f;
    private const string CodeFont = "Cascadia Mono", TextFont = "Segoe UI Variable Text";

    private readonly RichEditBox _box = InputParts.Bare(new RichEditBox { MinHeight = 120, Padding = new Thickness(12, 8, 12, 8) });
    private readonly Border _frame = new();
    private readonly Border _bar = new() { Padding = new Thickness(4) };
    private readonly Border _line;
    private string _shown = "";
    private (LiteTextBlockKind Kind, LiteTextStyle Style, bool CanUndo, bool CanRedo)? _state;

    /// <summary>Creates an empty editor.</summary>
    public LiteRichTextEditor()
    {
        _line = Parts.Line();
        _frame.Child = Kit.Rows("Auto,Auto,*", _bar, _line, _box);
        _box.TextChanged += (_, _) => Read();
        _box.SelectionChanged += (_, _) => ShowBar();
        _box.GotFocus += (_, _) => Edge();
        _box.LostFocus += (_, _) => Edge();
        _box.PreviewKeyDown += OnKey;
        _box.Paste += OnPaste;
        ActualThemeChanged += (_, _) => Load(_shown);
        Loaded += (_, _) => Load(_shown);
        Start(_frame);
    }

    /// <summary>The person changed the text. <see cref="Html"/> has the new one.</summary>
    public event EventHandler? HtmlChanged;

    /// <summary>The text as HTML: p, h2, h3, ul, ol, li, blockquote, strong, em, u, s, code and a. Empty while there is no text.</summary>
    public string Html { get => (string)GetValue(HtmlProperty); set => SetValue(HtmlProperty, value); }

    private ITextSelection Selection => _box.Document.Selection;

    private void OnHtmlChanged()
    {
        if (Html != _shown) Load(Html);
    }

    private void Edge() => Parts.Edge(this, _frame, _box.FocusState != FocusState.Unfocused, IsInvalid, 1);

    private protected override void Refresh()
    {
        Mark(_box);
        _box.PlaceholderText = PlaceholderText;
        _line.Background = Parts.Brush("LiteLine");
        Edge();
        _state = null;
        ShowBar();
    }

    /// <summary>Shows other text, or the same text in the colors of another theme.</summary>
    private void Load(string html)
    {
        var text = LiteRichText.FromHtml(html);
        _shown = text.ToHtml();
        _box.Document.SetText(TextSetOptions.FormatRtf, text.ToRtf(TextFont, Channels("LiteLinkColor"), Channels("LiteFgMutedColor"), Channels("LiteMutedColor"), Channels("LiteFgColor")));
        _box.Document.ClearUndoRedoHistory();
        ShowBar();
    }

    private (byte R, byte G, byte B) Channels(string name)
    {
        var color = Parts.Color(name);
        return (color.R, color.G, color.B);
    }

    /// <summary>What people changed becomes HTML.</summary>
    private void Read()
    {
        string html = new LiteRichText(Blocks()).ToHtml();
        ShowBar();
        if (html == _shown) return;
        _shown = html;
        Html = html;
        HtmlChanged?.Invoke(this, EventArgs.Empty);
    }

    private List<LiteTextBlock> Blocks()
    {
        var blocks = new List<LiteTextBlock>();
        int end = _box.Document.GetRange(0, int.MaxValue).EndPosition;
        for (int at = 0; at < end;)
        {
            var line = _box.Document.GetRange(at, at);
            line.Expand(TextRangeUnit.Paragraph);
            int stop = line.EndPosition;
            if (stop <= at) break;
            var kind = Kind(line);
            var runs = new List<LiteTextRun>();
            for (int from = at; from < stop;)
            {
                var piece = _box.Document.GetRange(from, from + 1);
                piece.Expand(TextRangeUnit.CharacterFormat);
                int to = Math.Clamp(piece.EndPosition, from + 1, stop);
                piece = _box.Document.GetRange(from, to);
                from = to;
                // The address of a link is hidden text in front of it.
                if (piece.CharacterFormat.Hidden == FormatEffect.On) continue;
                piece.GetText(TextGetOptions.NoHidden, out string text);
                text = text.TrimEnd('\r', '\n').Replace('\v', ' ');
                if (text.Length == 0) continue;
                var style = StyleOf(piece, kind);
                if (runs.Count > 0 && runs[^1].Style == style) runs[^1] = runs[^1] with { Text = runs[^1].Text + text };
                else runs.Add(new LiteTextRun(text, style));
            }
            blocks.Add(new LiteTextBlock(kind, runs));
            at = stop;
        }
        return blocks;
    }

    private static LiteTextBlockKind Kind(ITextRange line)
    {
        var paragraph = line.ParagraphFormat;
        if (paragraph.ListType == MarkerType.Bullet) return LiteTextBlockKind.Bullets;
        if (paragraph.ListType is not (MarkerType.None or MarkerType.Undefined)) return LiteTextBlockKind.Numbers;
        if (paragraph.LeftIndent > 1) return LiteTextBlockKind.Quote;
        var first = line.GetClone();
        first.Collapse(true);
        first.MoveEnd(TextRangeUnit.Character, 1);
        float size = first.CharacterFormat.Size;
        return size >= HeadingSize - 0.5f ? LiteTextBlockKind.Heading : size >= SubheadingSize - 0.5f ? LiteTextBlockKind.Subheading : LiteTextBlockKind.Paragraph;
    }

    private static LiteTextStyle StyleOf(ITextRange piece, LiteTextBlockKind kind)
    {
        var format = piece.CharacterFormat;
        string? link = LiteRichText.SafeLink(piece.Link.Trim('"'));
        return new LiteTextStyle(
            // Headings are always bold, and links are always underlined.
            format.Bold == FormatEffect.On && kind is not (LiteTextBlockKind.Heading or LiteTextBlockKind.Subheading),
            format.Italic == FormatEffect.On,
            format.Underline is not (UnderlineType.None or UnderlineType.Undefined) && link is null,
            format.Strikethrough == FormatEffect.On,
            format.Name == CodeFont,
            link);
    }

    /// <summary>Turns the lines of the selection into something else, and back into plain text when they are that already.</summary>
    private void Turn(LiteTextBlockKind kind)
    {
        var lines = Selection.GetClone();
        lines.Expand(TextRangeUnit.Paragraph);
        var old = Kind(lines);
        if (old == kind) kind = LiteTextBlockKind.Paragraph;
        _box.Document.BeginUndoGroup();
        var paragraph = lines.ParagraphFormat;
        paragraph.ListType = kind switch
        {
            LiteTextBlockKind.Bullets => MarkerType.Bullet,
            LiteTextBlockKind.Numbers => MarkerType.Arabic,
            _ => MarkerType.None,
        };
        if (kind == LiteTextBlockKind.Numbers)
        {
            paragraph.ListStyle = MarkerStyle.Period;
            paragraph.ListStart = 1;
        }
        bool isList = kind is LiteTextBlockKind.Bullets or LiteTextBlockKind.Numbers;
        paragraph.ListTab = isList ? 18 : 0;
        paragraph.SetIndents(isList ? -18 : 0, isList ? 18 : kind == LiteTextBlockKind.Quote ? 14 : 0, 0);
        bool isHeading = kind is LiteTextBlockKind.Heading or LiteTextBlockKind.Subheading, wasHeading = old is LiteTextBlockKind.Heading or LiteTextBlockKind.Subheading;
        // An empty line takes its look from the caret.
        foreach (var range in new[] { lines, (ITextRange)Selection })
        {
            var format = range.CharacterFormat;
            format.Size = kind == LiteTextBlockKind.Heading ? HeadingSize : kind == LiteTextBlockKind.Subheading ? SubheadingSize : TextSize;
            if (isHeading != wasHeading) format.Bold = isHeading ? FormatEffect.On : FormatEffect.Off;
            if (kind == LiteTextBlockKind.Quote) format.ForegroundColor = Parts.Color("LiteFgMutedColor");
            else if (old == LiteTextBlockKind.Quote) format.ForegroundColor = Parts.Color("LiteFgColor");
        }
        _box.Document.EndUndoGroup();
        Read();
    }

    private void Change(Action<ITextCharacterFormat> change)
    {
        change(Selection.CharacterFormat);
        Read();
        _box.Focus(FocusState.Programmatic);
    }

    private void ToggleCode(bool isCode) => Change(format =>
    {
        format.Name = isCode ? TextFont : CodeFont;
        format.BackgroundColor = isCode ? Parts.Color("LiteFgColor") : Parts.Color("LiteMutedColor");
    });

    private void SetLink(string? address)
    {
        var range = Selection;
        if (range.Link.Length > 0) range.Expand(TextRangeUnit.Link);
        if (address is null)
        {
            range.Link = "";
        }
        else
        {
            if (range.Length == 0) range.SetText(TextSetOptions.None, address);
            range.Link = $"\"{address}\"";
        }
        range.CharacterFormat.ForegroundColor = address is null ? Parts.Color("LiteFgColor") : Parts.Color("LiteLinkColor");
        range.CharacterFormat.Underline = address is null ? UnderlineType.None : UnderlineType.Single;
        range.Collapse(false);
        Read();
        _box.Focus(FocusState.Programmatic);
    }

    private void OnKey(object sender, KeyRoutedEventArgs e)
    {
        if (e.Key is not (VirtualKey.Enter or VirtualKey.Space) || Selection.Length != 0) return;
        var line = Selection.GetClone();
        line.Expand(TextRangeUnit.Paragraph);
        line.GetText(TextGetOptions.None, out string text);
        text = text.TrimEnd('\r', '\n');
        var kind = Kind(line);
        if (e.Key == VirtualKey.Enter)
        {
            bool isHeading = kind is LiteTextBlockKind.Heading or LiteTextBlockKind.Subheading;
            if (kind == LiteTextBlockKind.Quote && text.Length == 0)
            {
                // Enter in an empty line leaves the quote.
                e.Handled = true;
                Turn(LiteTextBlockKind.Paragraph);
            }
            else if (isHeading && Selection.EndPosition >= line.StartPosition + text.Length && text.Length > 0)
            {
                // Plain text follows a heading.
                e.Handled = true;
                Selection.TypeText("\r");
                Turn(LiteTextBlockKind.Paragraph);
            }
            return;
        }
        LiteTextBlockKind? next = text switch
        {
            "#" => LiteTextBlockKind.Heading,
            "##" => LiteTextBlockKind.Subheading,
            "-" or "*" => LiteTextBlockKind.Bullets,
            "1." => LiteTextBlockKind.Numbers,
            ">" => LiteTextBlockKind.Quote,
            _ => null,
        };
        if (next is null || kind != LiteTextBlockKind.Paragraph || Selection.StartPosition != line.StartPosition + text.Length) return;
        e.Handled = true;
        _box.Document.GetRange(line.StartPosition, line.StartPosition + text.Length).SetText(TextSetOptions.None, "");
        Turn(next.Value);
    }

    /// <summary>Text from another app comes without its fonts and colors.</summary>
    private async void OnPaste(object sender, TextControlPasteEventArgs e)
    {
        var clipboard = Clipboard.GetContent();
        e.Handled = true;
        if (clipboard.Contains(StandardDataFormats.Text)) Selection.TypeText((await clipboard.GetTextAsync()).ReplaceLineEndings("\r"));
    }

    private void ShowBar()
    {
        var line = Selection.GetClone();
        line.Expand(TextRangeUnit.Paragraph);
        var kind = Kind(line);
        var state = (kind, StyleOf(Selection, kind), _box.Document.CanUndo(), _box.Document.CanRedo());
        if (state == _state) return;
        _state = state;
        var style = state.Item2;
        bool isHeading = kind is LiteTextBlockKind.Heading or LiteTextBlockKind.Subheading;
        var link = Tool(Parts.Icon("\uE71B", "LiteFg"), Words.Link, style.Link is not null, () => { });
        link.Click += (_, _) => AskLink(link, style.Link);
        _bar.Child = Kit.Wrap(
        [
            Group(Tool(Letters("H1"), Words.Heading, kind == LiteTextBlockKind.Heading, () => Turn(LiteTextBlockKind.Heading)),
                Tool(Letters("H2"), Words.Subheading, kind == LiteTextBlockKind.Subheading, () => Turn(LiteTextBlockKind.Subheading))),
            Group(Tool(Parts.Icon("\uE8DD", "LiteFg"), Words.Bold, style.IsBold || isHeading, () => Change(format => format.Bold = FormatEffect.Toggle), !isHeading),
                Tool(Parts.Icon("\uE8DB", "LiteFg"), Words.Italic, style.IsItalic, () => Change(format => format.Italic = FormatEffect.Toggle)),
                Tool(Parts.Icon("\uE8DC", "LiteFg"), Words.Underline, style.IsUnderlined, () => Change(format => format.Underline = style.IsUnderlined ? UnderlineType.None : UnderlineType.Single)),
                Tool(Parts.Icon("\uEDE0", "LiteFg"), Words.Strikethrough, style.IsStruck, () => Change(format => format.Strikethrough = FormatEffect.Toggle))),
            Group(Tool(Parts.Icon("\uE8FD", "LiteFg"), Words.BulletedList, kind == LiteTextBlockKind.Bullets, () => Turn(LiteTextBlockKind.Bullets)),
                Tool(Letters("1."), Words.NumberedList, kind == LiteTextBlockKind.Numbers, () => Turn(LiteTextBlockKind.Numbers)),
                Tool(Letters("”"), Words.Quote, kind == LiteTextBlockKind.Quote, () => Turn(LiteTextBlockKind.Quote)),
                Tool(Parts.Icon("\uE943", "LiteFg"), Words.Code, style.IsCode, () => ToggleCode(style.IsCode)),
                link),
            Group(Tool(Parts.Icon("\uE7A7", "LiteFg"), Words.Undo, false, _box.Document.Undo, state.Item3), Tool(Parts.Icon("\uE7A6", "LiteFg"), Words.Redo, false, _box.Document.Redo, state.Item4)),
        ]);
    }

    private static StackPanel Group(params UIElement[] tools) => Kit.Row(2, tools);

    private TextBlock Letters(string text) => Parts.Text(text, "ChatStrong");

    private ToggleButton Tool(UIElement content, string name, bool isOn, Action click, bool isEnabled = true)
    {
        // Keeps the focus and the selection in the text.
        var tool = new ToggleButton { Content = content, IsChecked = isOn, IsEnabled = isEnabled, Width = 32, Height = 32, Padding = new Thickness(0), BorderThickness = new Thickness(0), AllowFocusOnInteraction = false };
        tool.Describe(name);
        content.Opacity = isEnabled ? 1 : 0.4;
        foreach (string moment in new[] { "", "PointerOver", "Pressed", "Disabled" })
        {
            tool.Resources["ToggleButtonBackground" + moment] = moment is "" or "Disabled" ? new Microsoft.UI.Xaml.Media.SolidColorBrush(Parts.Color("LiteMutedColor").Fade(0)) : Parts.Brush("LiteMuted");
            tool.Resources["ToggleButtonBackgroundChecked" + moment] = Parts.Brush("LitePrimarySubtle");
        }
        tool.Click += (_, _) =>
        {
            click();
            _state = null;
            ShowBar();
        };
        return tool;
    }

    private void AskLink(FrameworkElement tool, string? link)
    {
        var box = new TextBox { Header = Words.WebAddress, Text = link ?? "", PlaceholderText = "https://", Width = 280 };
        var flyout = new Flyout();
        var apply = Parts.Button(Words.Apply, Apply, "AccentButtonStyle");
        var remove = link is null ? null : Parts.Button(Words.RemoveLink, () =>
        {
            flyout.Hide();
            SetLink(null);
        });
        box.KeyDown += (_, e) =>
        {
            if (e.Key != VirtualKey.Enter) return;
            e.Handled = true;
            Apply();
        };
        flyout.Content = Kit.Column(12, box, Kit.Row(8, apply, remove));
        flyout.Opened += (_, _) => box.Focus(FocusState.Programmatic);
        // The tool goes away when the toolbar is drawn again, the bar stays.
        flyout.ShowAt(_bar, new FlyoutShowOptions { Placement = FlyoutPlacementMode.BottomEdgeAlignedLeft });

        void Apply()
        {
            if (LiteRichText.SafeLink(box.Text) is not { } address)
            {
                AutomationProperties.SetHelpText(box, Words.WebAddress);
                box.Focus(FocusState.Programmatic);
                return;
            }
            flyout.Hide();
            SetLink(address);
        }
    }
}
