using System;
using System.Collections.Generic;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A part of the article in <see cref="LiteArticleReaderBlock"/>: a title with its paragraphs, or a quote.</summary>
public sealed class LiteArticlePart
{
    public string Title { get; init; } = "";
    public IReadOnlyList<string> Text { get; init; } = [];
    public string Quote { get; init; } = "";
}

/// <summary>The words of <see cref="LiteArticleReaderBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteArticleReaderWords
{
    public string Topic { get; set; } = "Design";
    public string Heading { get; set; } = "Color is the last thing we choose";
    public string Lead { get; set; } = "Why our screens start in gray, and what happens when the first color comes in.";
    public string Author { get; set; } = "Nadia Lestari";
    public string Details { get; set; } = "18 December 2026 · 4 min read";
    public string Size { get; set; } = "Text size";

    /// <summary>Three names, from small to large.</summary>
    public IReadOnlyList<string> Sizes { get; set; } = ["Small", "Normal", "Large"];
    public string Save { get; set; } = "Save for later";
    public string Share { get; set; } = "Share";
    public IReadOnlyList<LiteArticlePart> Parts { get; set; } =
    [
        new()
        {
            Title = "Start with the order",
            Text =
            [
                "Every screen answers one question first. In gray, you see right away which one that is, because nothing shouts louder "
                    + "than it should.",
                "If two things look equally important in gray, a color will not settle it. It only hides the problem for a week.",
            ],
        },
        new()
        {
            Title = "Then add one color",
            Text =
            [
                "The first color goes to the one thing people came to do. A button, a link, a line in a chart. Never all three at once.",
                "We count them. More than one filled button on a screen means that we have not decided yet.",
            ],
        },
        new() { Quote = "A color that means everything means nothing." },
        new()
        {
            Title = "Check it without color",
            Text =
            [
                "Before we ship, we turn the color off again. Errors still say that they are errors, and the chart still names its lines.",
                "It takes a minute, and it helps everyone: people who see colors differently, people in the sun, and people who print "
                    + "the page.",
            ],
        },
        new()
        {
            Title = "What changed for us",
            Text =
            [
                "Reviews got shorter. We talk about what matters first, and the color talk at the end takes five minutes instead of an "
                    + "hour.",
                "Dark mode came almost for free, because the order never depended on a color.",
            ],
        },
    ];
}

/// <summary>An article to read in peace: a line that shows how far you are, three text sizes and a way back up.</summary>
public sealed partial class LiteArticleReaderBlock : UserControl
{
    private static readonly double[] FontSizes = [14, 16, 20];
    private readonly List<TextBlock> _paragraphs = [];
    private bool _isSaved;

    public LiteArticleReaderBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    public event EventHandler? ShareClick;

    /// <summary>People saved the article for later, or took that back. <see cref="IsSaved"/> says which.</summary>
    public event EventHandler? SavedChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteArticleReaderWords Words { get; set; } = new();

    public bool IsSaved
    {
        get => _isSaved;
        set
        {
            _isSaved = value;
            SaveButton.IsChecked = value;
            ((FontIcon)SaveButton.Content).Glyph = value ? "\uE735" : "\uE734";
        }
    }

    private void Fill()
    {
        Progress.Target = Top.Target = Scroll;
        if (Sizes.Items.Count > 0) return;
        foreach (var part in Words.Parts) Article.Children.Add(part.Quote.Length > 0 ? Quote(part.Quote) : Section(part));
        foreach (string size in Words.Sizes) Sizes.Items.Add(new SelectorBarItem { Text = size });
        Sizes.SelectedItem = Sizes.Items[1];
    }

    private StackPanel Section(LiteArticlePart part)
    {
        var section = new StackPanel { Spacing = 12 };
        section.Children.Add(new TextBlock { Style = (Style)Resources["Chapter"], Text = part.Title });
        foreach (string words in part.Text)
        {
            var paragraph = new TextBlock { Text = words, TextWrapping = TextWrapping.Wrap, IsTextSelectionEnabled = true };
            _paragraphs.Add(paragraph);
            section.Children.Add(paragraph);
        }
        return section;
    }

    /// <summary>A quote stands behind a line.</summary>
    private Border Quote(string words) => new()
    {
        Style = (Style)Resources["Quote"],
        Child = new TextBlock { FontSize = 18, FontWeight = FontWeights.SemiBold, Text = words, TextWrapping = TextWrapping.Wrap },
    };

    private void OnTextSize(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (sender.SelectedItem is null) return;
        double size = FontSizes[sender.Items.IndexOf(sender.SelectedItem)];
        foreach (var paragraph in _paragraphs) (paragraph.FontSize, paragraph.LineHeight) = (size, size * 1.6);
    }

    private void OnSave(object sender, RoutedEventArgs e)
    {
        IsSaved = !IsSaved;
        SavedChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnShare(object sender, RoutedEventArgs e) => ShareClick?.Invoke(this, EventArgs.Empty);
}
