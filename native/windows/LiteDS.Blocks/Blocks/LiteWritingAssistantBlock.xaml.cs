using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;

namespace LiteDS.Blocks;

/// <summary>Something the assistant can do with the text in <see cref="LiteWritingAssistantBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people read.</param>
public sealed class LiteWritingHelp(string id, string name)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
}

/// <summary>What the assistant wrote.</summary>
/// <param name="helpName">What people asked for.</param>
/// <param name="html">The new text, as the HTML of <see cref="LiteRichTextEditor"/>.</param>
/// <param name="isWriting">True until the text is complete.</param>
public sealed class LiteWritingSuggestion(string helpName, string html = "", bool isWriting = false)
{
    public string HelpName { get; } = helpName;
    public string Html { get; } = html;
    public bool IsWriting { get; } = isWriting;
}

/// <summary>The words of <see cref="LiteWritingAssistantBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteWritingAssistantWords
{
    public string Heading { get; set; } = "Invitation to the open day";
    public string Text { get; set; } = "Text";
    public string Ask { get; set; } = "Help me with this text";
    public IReadOnlyList<LiteWritingHelp> Helps { get; set; } =
        [new("shorter", "Shorter"), new("friendlier", "Friendlier"), new("list", "Add a list")];

    /// <summary>{0} is what people asked for.</summary>
    public string Suggestion { get; set; } = "Suggestion: {0}";
    public string Use { get; set; } = "Use this";
    public string Keep { get; set; } = "Keep mine";
    public string Used { get; set; } = "Your text was replaced.";
    public string Undo { get; set; } = "Undo";
}

/// <summary>A text with help under it: the assistant writes a suggestion, and nothing changes until people say so.</summary>
public sealed partial class LiteWritingAssistantBlock : UserControl
{
    private LiteWritingSuggestion? _suggestion;

    /// <summary>The text from before the suggestion, while it can come back.</summary>
    private string? _before;

    public LiteWritingAssistantBlock()
    {
        InitializeComponent();
        Html = "<p>Hello everyone,</p><p>On <strong>16 January</strong> our studio is open from 10:00 to 16:00. " +
            "You can meet the team, try our tools and take a print home.</p><p>Children are welcome.</p>";
        Loaded += (_, _) =>
        {
            Helps.Suggestions = [.. Words.Helps.Select(help => help.Name)];
            Update();
        };
    }

    /// <summary>The text changed: <see cref="Html"/> has the new one.</summary>
    public event EventHandler? HtmlChanged;

    /// <summary>The person asks for help. Ask your model, then set <see cref="Suggestion"/>.</summary>
    public event EventHandler<LiteWritingHelp>? HelpClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteWritingAssistantWords Words { get; set; } = new();

    /// <summary>The text, as the HTML of <see cref="LiteRichTextEditor"/>. The default is an example.</summary>
    public string Html { get => Editor.Html; set => Editor.Html = value; }

    /// <summary>What the assistant wrote. The block sets it to null when people use it or keep their own text.</summary>
    public LiteWritingSuggestion? Suggestion
    {
        get => _suggestion;
        set
        {
            _suggestion = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        Card.Visibility = Suggestion is null ? Visibility.Collapsed : Visibility.Visible;
        Used.Visibility = _before is null ? Visibility.Collapsed : Visibility.Visible;
        if (Suggestion is not { } suggestion) return;
        Writing.Visibility = suggestion.IsWriting ? Visibility.Visible : Visibility.Collapsed;
        Ready.Visibility = suggestion.IsWriting ? Visibility.Collapsed : Visibility.Visible;
        From.Text = string.Format(Words.Suggestion, suggestion.HelpName);
        Written.Blocks.Clear();
        foreach (var line in LiteRichText.FromHtml(suggestion.Html).Blocks) Written.Blocks.Add(Line(line));
    }

    /// <summary>A line of the suggestion, with its bold words and its dot in a list.</summary>
    private static Paragraph Line(LiteTextBlock line)
    {
        var paragraph = new Paragraph { Margin = new Thickness(0, 0, 0, 8) };
        bool isTitle = line.Kind is LiteTextBlockKind.Heading or LiteTextBlockKind.Subheading;
        if (line.Kind is LiteTextBlockKind.Bullets) paragraph.Inlines.Add(new Run { Text = "•  " });
        foreach (var piece in line.Runs)
        {
            paragraph.Inlines.Add(new Run
            {
                Text = piece.Text,
                FontWeight = isTitle || piece.Style.IsBold ? FontWeights.SemiBold : FontWeights.Normal,
                FontStyle = piece.Style.IsItalic ? Windows.UI.Text.FontStyle.Italic : Windows.UI.Text.FontStyle.Normal,
            });
        }
        return paragraph;
    }

    private void OnHtml(object? sender, EventArgs e) => HtmlChanged?.Invoke(this, EventArgs.Empty);

    private void OnHelp(object? sender, string name)
    {
        _before = null;
        Update();
        HelpClick?.Invoke(this, Words.Helps.First(help => help.Name == name));
    }

    private void OnUse(object sender, RoutedEventArgs e)
    {
        if (Suggestion is not { } suggestion) return;
        _before = Html;
        Html = suggestion.Html;
        Suggestion = null;
        HtmlChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnKeep(object sender, RoutedEventArgs e) => Suggestion = null;

    private void OnUndo(object sender, RoutedEventArgs e)
    {
        Html = _before ?? Html;
        _before = null;
        Update();
        HtmlChanged?.Invoke(this, EventArgs.Empty);
    }
}
