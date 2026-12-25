using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;

namespace LiteDS.Blocks;

/// <summary>A kind of result in <see cref="LiteSearchPageBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people read.</param>
/// <param name="glyph">A character of Segoe Fluent Icons.</param>
public sealed class LiteResultKind(string id, string name, string glyph)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Glyph { get; } = glyph;
}

/// <summary>Something that <see cref="LiteSearchPageBlock"/> can find.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="kindId">The id of a <see cref="LiteResultKind"/>.</param>
/// <param name="title">Its name.</param>
/// <param name="path">Where it is.</param>
/// <param name="text">What it is about.</param>
public sealed class LiteSearchResult(string id, string kindId, string title, string path, string text)
{
    public string Id { get; } = id;
    public string KindId { get; } = kindId;
    public string Title { get; } = title;
    public string Path { get; } = path;
    public string Text { get; } = text;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Title}, {Path}";
}

/// <summary>The words of <see cref="LiteSearchPageBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteSearchPageWords
{
    public string Heading { get; set; } = "Search";
    public string Placeholder { get; set; } = "Projects, files and people";
    public IReadOnlyList<LiteResultKind> Kinds { get; set; } =
        [new("project", "Projects", "\uE8B7"), new("file", "Files", "\uE7C3"), new("person", "People", "\uE77B")];

    /// <summary>{0} is the word.</summary>
    public string One { get; set; } = "1 result for “{0}”";

    /// <summary>{0} is how many results there are, {1} is the word.</summary>
    public string Many { get; set; } = "{0} results for “{1}”";
    public string Recent { get; set; } = "Searched before";
    public IReadOnlyList<string> Before { get; set; } = ["price list", "brand", "Dina"];

    /// <summary>{0} is the word.</summary>
    public string None { get; set; } = "Nothing found for “{0}”";
    public string NoneText { get; set; } = "Check the spelling, or try one of these.";
    public IReadOnlyList<LiteSearchResult> Results { get; set; } =
    [
        new("1", "project", "Launch week", "Marketing", "Everything for the launch on Tuesday 5 January."),
        new("2", "file", "Launch plan", "Marketing / Launch week", "One idea for each day: a teaser, the launch and a customer story."),
        new("3", "file", "Price list 2027", "Finance", "The prices that start on the day of the launch."),
        new("4", "file", "Brand guide", "Design", "Colors, type and how to use the logo."),
        new("5", "person", "Dina Kusuma", "Support", "Answers questions about the launch."),
        new("6", "person", "Ana Putri", "Design", "Looks after the brand."),
    ];
}

/// <summary>
/// A page for all results: they change while people type, the found word is marked, and the filters say how many of each kind
/// there are.
/// </summary>
public sealed partial class LiteSearchPageBlock : UserControl
{
    /// <summary>The kind that people chose, or null for all of them.</summary>
    private string? _kindId;

    public LiteSearchPageBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            Ideas.Suggestions = Words.Before;
            Show();
        };
        ActualThemeChanged += (_, _) => Show();
    }

    /// <summary>The person opens the result with this id.</summary>
    public event EventHandler<string>? OpenClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteSearchPageWords Words { get; set; } = new();

    /// <summary>What is in the search field.</summary>
    public string Query { get => Search.Text; set => Search.Text = value; }

    private void Show()
    {
        string word = Query.Trim();
        var found = Words.Results
            .Where(result => Has(result.Title, word) || Has(result.Path, word) || Has(result.Text, word))
            .ToList();
        var shown = found.Where(result => _kindId is null || result.KindId == _kindId).ToList();
        bool isFound = word.Length > 0 && found.Count > 0;
        Found.Visibility = isFound ? Visibility.Visible : Visibility.Collapsed;
        Before.Visibility = isFound ? Visibility.Collapsed : Visibility.Visible;
        BeforeTitle.Text = word.Length == 0 ? Words.Recent : string.Format(Words.None, word);
        BeforeText.Visibility = word.Length == 0 ? Visibility.Collapsed : Visibility.Visible;
        if (!isFound) return;
        Chips.Filters =
        [
            .. Words.Kinds.Select(kind => (Kind: kind, Count: found.Count(result => result.KindId == kind.Id)))
                .Where(one => one.Count > 0)
                .Select(one => new LiteFilter(one.Kind.Id, $"{one.Kind.Name} {one.Count}") { IsOn = one.Kind.Id == _kindId }),
        ];
        Count.Text = shown.Count == 1 ? string.Format(Words.One, word) : string.Format(Words.Many, shown.Count, word);
        List.ItemsSource = shown;
    }

    private static bool Has(string text, string word) => text.Contains(word, StringComparison.CurrentCultureIgnoreCase);

    private void OnRow(ListViewBase sender, ContainerContentChangingEventArgs args)
    {
        if (args.InRecycleQueue || args.Item is not LiteSearchResult result) return;
        var row = (FrameworkElement)args.ItemContainer.ContentTemplateRoot;
        if (Words.Kinds.FirstOrDefault(kind => kind.Id == result.KindId) is { } found)
        {
            var icon = (FontIcon)row.FindName("KindIcon");
            icon.Glyph = found.Glyph;
            AutomationProperties.SetName(icon, found.Name);
        }
        Mark((TextBlock)row.FindName("TitleBlock"), result.Title);
        Mark((TextBlock)row.FindName("AboutBlock"), result.Text);
    }

    /// <summary>Marks the word in a text everywhere it is found.</summary>
    private void Mark(TextBlock block, string text)
    {
        string word = Query.Trim();
        block.TextHighlighters.Clear();
        if (word.Length == 0) return;
        var marks = new TextHighlighter { Background = Marker.Background, Foreground = Marker.BorderBrush };
        for (int at = Find(0); at >= 0; at = Find(at + word.Length))
        {
            marks.Ranges.Add(new TextRange { StartIndex = at, Length = word.Length });
        }
        block.TextHighlighters.Add(marks);

        int Find(int from) => text.IndexOf(word, from, StringComparison.CurrentCultureIgnoreCase);
    }

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args)
    {
        _kindId = null;
        Show();
    }

    private void OnIdea(object? sender, string idea) => Query = idea;

    /// <summary>One kind at a time: the one that just went on, or none.</summary>
    private void OnFilters(object? sender, EventArgs e)
    {
        _kindId = Chips.Filters.FirstOrDefault(filter => filter.IsOn && filter.Id != _kindId)?.Id;
        Show();
    }

    private void OnOpen(object sender, ItemClickEventArgs e) => OpenClick?.Invoke(this, ((LiteSearchResult)e.ClickedItem).Id);
}
