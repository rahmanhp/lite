using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Media;

namespace LiteDS.Blocks;

/// <summary>The three moments of <see cref="LiteResearchReportBlock"/>.</summary>
public enum LiteResearchStage
{
    /// <summary>A plan to agree on.</summary>
    Plan,

    /// <summary>The work while it runs.</summary>
    Work,

    /// <summary>What came out.</summary>
    Report,
}

/// <summary>One finding of the report in <see cref="LiteResearchReportBlock"/>.</summary>
/// <param name="title">The finding in a few words.</param>
/// <param name="text">What it is based on.</param>
/// <param name="source">The index of the source it comes from.</param>
public sealed class LiteFinding(string title, string text, int source)
{
    public string Title { get; } = title;
    public string Text { get; } = text;
    public int Source { get; } = source;
}

/// <summary>The words of <see cref="LiteResearchReportBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteResearchReportWords
{
    public string Question { get; set; } = "Should our shop offer same-day delivery in Jakarta?";
    public string Heading { get; set; } = "Same-day delivery in Jakarta";
    public string Summary { get; set; } = "I will look at what people expect, what it costs and what similar shops learned.";
    public string Note { get; set; } = "About 5 minutes";
    public IReadOnlyList<LitePlanStep> Steps { get; set; } =
    [
        new("Find out how many people want it", "Surveys from 2025 and 2026"),
        new("Compare the cost of three couriers", "Price lists, up to 5 kg"),
        new("Read how four similar shops did it"),
        new("Write a report with advice"),
    ];
    public string Stop { get; set; } = "Stop";
    public string Again { get; set; } = "Ask again";
    public string Type { get; set; } = "Report, 3 sources";
    public string Advice { get; set; } = "Start small: offer it for orders before noon, inside the city, for a fee.";
    public IReadOnlyList<LiteFinding> Findings { get; set; } =
    [
        new(
            "People want it, but not for everything",
            "Four in ten buyers used same-day delivery last year, mostly for gifts and things they ran out of.",
            0),
        new(
            "The cost is the same up to 10 km",
            "All three couriers charge one price inside the city. Farther out it doubles.",
            1),
        new(
            "A clear last hour prevents complaints",
            "Shops that showed “order before 12:00” next to the button had half as many late orders.",
            2),
    ];
    public IReadOnlyList<LiteSource> Sources { get; set; } =
    [
        new("Online shopping survey 2026", address: "survey.example.com"),
        new("Courier price lists", address: "couriers.example.com"),
        new("What four shops learned", address: "shops.example.com"),
    ];
}

/// <summary>Research in three moments: a plan to agree on, the work while it runs, and a report with a source for every claim.</summary>
public sealed partial class LiteResearchReportBlock : UserControl
{
    private LiteResearchStage _stage;
    private int _step;

    public LiteResearchReportBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            Plan.Title = Words.Heading;
            Plan.Summary = Words.Summary;
            Plan.Steps = Words.Steps;
            Plan.Note = Words.Note;
            Tasks.Title = Words.Heading;
            Artifact.Title = Words.Heading;
            Artifact.Details = Words.Type;
            Findings.ItemsSource = Words.Findings;
            AllSources.Sources = Words.Sources;
            Update();
        };
    }

    public event EventHandler? StartClick;

    /// <summary>The person stopped the work, or asks again.</summary>
    public event EventHandler? ResetClick;
    public event EventHandler<LiteSource>? SourceClick;
    public event EventHandler? DownloadClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteResearchReportWords Words { get; set; } = new();

    public LiteResearchStage Stage
    {
        get => _stage;
        set
        {
            _stage = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The index of the step that runs now, while the work goes on.</summary>
    public int Step
    {
        get => _step;
        set
        {
            _step = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        Plan.Visibility = Shown(LiteResearchStage.Plan);
        Work.Visibility = Shown(LiteResearchStage.Work);
        Report.Visibility = Shown(LiteResearchStage.Report);
        Tasks.Tasks = Words.Steps.Select((step, i) => new LiteTask(
            step.Title,
            i < Step ? LiteWorkStatus.Done : i == Step ? LiteWorkStatus.Running : LiteWorkStatus.Pending,
            i == Step ? step.Details : null)).ToList();
    }

    private Visibility Shown(LiteResearchStage stage) => Stage == stage ? Visibility.Visible : Visibility.Collapsed;

    private void OnFinding(object sender, RoutedEventArgs e)
    {
        var block = (RichTextBlock)sender;
        if (block.DataContext is not LiteFinding finding) return;
        block.Blocks.Clear();
        var text = new Paragraph();
        text.Inlines.Add(new Run { Text = finding.Text + " " });
        if (finding.Source >= 0 && finding.Source < Words.Sources.Count)
        {
            // It stands on the line of the text: the transform centers it on the letters.
            var mark = new LiteSourceMark
            {
                Number = finding.Source + 1,
                Source = Words.Sources[finding.Source],
                RenderTransform = new TranslateTransform { Y = 5 },
            };
            mark.SourceClick += OnSource;
            text.Inlines.Add(new InlineUIContainer { Child = mark });
        }
        block.Blocks.Add(text);
    }

    private void OnSource(object? sender, LiteSource source) => SourceClick?.Invoke(this, source);

    private void OnStart(object? sender, EventArgs e) => StartClick?.Invoke(this, EventArgs.Empty);

    private void OnReset(object sender, RoutedEventArgs e) => ResetClick?.Invoke(this, EventArgs.Empty);

    private void OnDownload(object? sender, EventArgs e) => DownloadClick?.Invoke(this, EventArgs.Empty);
}
