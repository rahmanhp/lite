using System;
using System.Collections.Generic;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One file or folder on <see cref="LiteProjectHomeBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people read.</param>
/// <param name="info">Its size, or how much is in it.</param>
public sealed class LiteProjectFile(string id, string name, string info)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Info { get; } = info;
    public bool IsFolder { get; init; }
    public string Glyph => IsFolder ? "\uE8B7" : "\uE8A5";

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Name}, {Info}";
}

/// <summary>The words of <see cref="LiteProjectHomeBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteProjectHomeWords
{
    private static readonly LitePerson Dina = new("dina", "Dina Kusuma"), Bima = new("bima", "Bima Surya"), Nadia = new("nadia", "Nadia Lestari");

    public string Heading { get; set; } = "Website refresh";
    public string About { get; set; } = "A faster site with one clear path to a sign-up. Live on 16 January.";
    public string State { get; set; } = "On track";
    public string Add { get; set; } = "New task";
    public string Progress { get; set; } = "12 of 18 tasks done";

    /// <summary>How much is done, from 0 to 1.</summary>
    public double Done { get; set; } = 0.67;
    public IReadOnlyList<LitePresence> People { get; set; } = [new(Dina), new(Bima), new(Nadia, IsAway: true)];
    public string StepsTitle { get; set; } = "Milestones";
    public IReadOnlyList<LiteTimelineItem> Steps { get; set; } =
    [
        new("Design agreed", "4 Dec"),
        new("First version to click", "18 Dec"),
        new("Tests with customers", "8 Jan", "Five people, 30 minutes each.", LiteTimelineState.Current),
        new("Go live", "16 Jan", State: LiteTimelineState.Upcoming),
    ];
    public string NewsTitle { get; set; } = "What is new";
    public IReadOnlyList<LiteFeedItem> News { get; set; } =
    [
        new("1", Bima, "finished", "20 min ago", "Menu for small phones", Glyph: "\uE73E", Tone: LiteDataTone.Green, IsNew: true),
        new("2", Nadia, "added", "2 hours ago", "Test plan.pdf", Glyph: "\uE723", Tone: LiteDataTone.Blue),
        new("3", Dina, "moved the launch to", "Yesterday", "16 January"),
    ];
    public string FilesTitle { get; set; } = "Files";
    public string AllFiles { get; set; } = "All files";
    public IReadOnlyList<LiteProjectFile> Files { get; set; } =
    [
        new("design", "Design", "14 files") { IsFolder = true },
        new("texts", "Texts, final.txt", "18 KB"),
        new("plan", "Test plan.pdf", "240 KB"),
    ];
}

/// <summary>The first page of a project: how far it is, what comes next, what changed, and the files people ask for.</summary>
public sealed partial class LiteProjectHomeBlock : UserControl
{
    private const double Narrow = 640;

    public LiteProjectHomeBlock() => InitializeComponent();

    public event EventHandler? AddClick;

    /// <summary>The person opens the news with this id.</summary>
    public event EventHandler<string>? NewsClick;

    /// <summary>The person opens the file or folder with this id.</summary>
    public event EventHandler<string>? FileClick;
    public event EventHandler? AllFilesClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteProjectHomeWords Words { get; set; } = new();

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Right.Width = isNarrow ? new GridLength(0) : new GridLength(1.4, GridUnitType.Star);
        Parts.ColumnSpacing = isNarrow ? 0 : 16;
        Grid.SetRowSpan(StepsBox, isNarrow ? 1 : 2);
        Grid.SetColumn(NewsBox, isNarrow ? 0 : 1);
        Grid.SetRow(NewsBox, isNarrow ? 1 : 0);
        Grid.SetColumn(FilesBox, isNarrow ? 0 : 1);
        Grid.SetRow(FilesBox, isNarrow ? 2 : 1);
    }

    private void OnAdd(object sender, RoutedEventArgs e) => AddClick?.Invoke(this, EventArgs.Empty);

    private void OnNews(object? sender, LiteFeedItem e) => NewsClick?.Invoke(this, e.Id);

    private void OnFile(object sender, ItemClickEventArgs e) => FileClick?.Invoke(this, ((LiteProjectFile)e.ClickedItem).Id);

    private void OnAllFiles(object sender, RoutedEventArgs e) => AllFilesClick?.Invoke(this, EventArgs.Empty);
}
