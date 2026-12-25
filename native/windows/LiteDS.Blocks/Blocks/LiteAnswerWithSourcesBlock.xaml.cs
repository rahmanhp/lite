using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Media;

namespace LiteDS.Blocks;

/// <summary>One claim of an answer in <see cref="LiteAnswerWithSourcesBlock"/>.</summary>
/// <param name="text">One sentence.</param>
/// <param name="source">The index of the source it comes from.</param>
public sealed class LiteClaim(string text, int source)
{
    public string Text { get; } = text;
    public int Source { get; } = source;
}

/// <summary>The words of <see cref="LiteAnswerWithSourcesBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAnswerWithSourcesWords
{
    public string Question { get; set; } = "How many vacation days can I move to next year?";
    public IReadOnlyList<string> Steps { get; set; } =
        ["Looked for the leave policy of 2026.", "Checked if the rule is different for your office."];
    public int Seconds { get; set; } = 6;
    public IReadOnlyList<LiteClaim> Answer { get; set; } =
    [
        new("You can move up to 5 unused days to next year.", 0),
        new("Use them before 31 March, or they expire.", 0),
        new("In the Jakarta office your manager has to agree by 15 December.", 1),
    ];
    public IReadOnlyList<LiteSource> Sources { get; set; } =
    [
        new("Leave policy 2026", address: "Handbook, page 12"),
        new("Jakarta office guide", address: "Handbook, page 4"),
        new("Leave calendar", address: "People team"),
    ];
    public string More { get; set; } = "Ask next";
    public IReadOnlyList<string> Suggestions { get; set; } = ["How many days do I have left?", "Who approves my leave?"];
}

/// <summary>An answer people can check: a number after each claim opens its source, with feedback and the next questions.</summary>
public sealed partial class LiteAnswerWithSourcesBlock : UserControl
{
    public LiteAnswerWithSourcesBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person asks this next.</summary>
    public event EventHandler<string>? AskClick;
    public event EventHandler<LiteSource>? SourceClick;

    /// <summary>The person rated the answer: <see cref="Rating"/> has the new value.</summary>
    public event EventHandler? RatingChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAnswerWithSourcesWords Words { get; set; } = new();

    public LiteMessageRating Rating { get => Feedback.Rating; set => Feedback.Rating = value; }

    private void Fill()
    {
        Answer.Blocks.Clear();
        var text = new Paragraph();
        foreach (var claim in Words.Answer)
        {
            text.Inlines.Add(new Run { Text = claim.Text + " " });
            if (claim.Source < 0 || claim.Source >= Words.Sources.Count) continue;
            // It stands on the line of the text: the transform centers it on the letters.
            var mark = new LiteSourceMark
            {
                Number = claim.Source + 1,
                Source = Words.Sources[claim.Source],
                RenderTransform = new TranslateTransform { Y = 5 },
            };
            mark.SourceClick += OnSource;
            text.Inlines.Add(new InlineUIContainer { Child = mark });
            text.Inlines.Add(new Run { Text = " " });
        }
        Answer.Blocks.Add(text);
        Feedback.Text = string.Join(" ", Words.Answer.Select(claim => claim.Text));
        AllSources.Sources = Words.Sources;
        Next.Suggestions = Words.Suggestions;
    }

    private void OnSource(object? sender, LiteSource source) => SourceClick?.Invoke(this, source);

    private void OnRating(object? sender, EventArgs e) => RatingChanged?.Invoke(this, EventArgs.Empty);

    private void OnNext(object? sender, string question) => AskClick?.Invoke(this, question);
}
