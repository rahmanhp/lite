using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteNoResultsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteNoResultsWords
{
    public string Search { get; set; } = "Search projects";

    /// <summary>{0} is the filter.</summary>
    public string RemoveFilter { get; set; } = "Remove filter {0}";

    /// <summary>{0} is what people searched for.</summary>
    public string Heading { get; set; } = "No results for “{0}”";
    public string Text { get; set; } = "Check the spelling, or remove a filter to see more.";
    public string Clear { get; set; } = "Clear filters";
    public string Close { get; set; } = "Did you mean";
}

/// <summary>What a search shows when nothing matches: the words, the filters in the way, and close matches to go on with.</summary>
public sealed partial class LiteNoResultsBlock : UserControl
{
    private IReadOnlyList<string> _filters = [];
    private IReadOnlyList<string> _matches = [];

    public LiteNoResultsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Update();
    }

    /// <summary>The person types something else: search for <see cref="Query"/>.</summary>
    public event EventHandler? QueryChanged;

    /// <summary>The person removed a filter or all of them: <see cref="Filters"/> has the ones that are left.</summary>
    public event EventHandler? FiltersChanged;

    /// <summary>The person opens this match.</summary>
    public event EventHandler<string>? MatchClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteNoResultsWords Words { get; set; } = new();

    public string Query { get => Search.Text; set => Search.Text = value; }

    /// <summary>The filters that are on.</summary>
    public IReadOnlyList<string> Filters
    {
        get => _filters;
        set
        {
            _filters = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The closest things you have.</summary>
    public IReadOnlyList<string> Matches
    {
        get => _matches;
        set
        {
            _matches = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        Title.Text = string.Format(Words.Heading, Query);
        ClearButton.Visibility = Chips.Visibility = Filters.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        Close.Visibility = Matches.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        MatchList.ItemsSource = Matches;
        Chips.Children.Clear();
        foreach (string filter in Filters) Chips.Children.Add(Chip(filter));
    }

    private Button Chip(string filter)
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8 };
        row.Children.Add(new TextBlock { Text = filter });
        row.Children.Add(new FontIcon { Glyph = "\uE711", FontSize = 10 });
        var chip = new Button { Content = row, CornerRadius = new CornerRadius(16) };
        AutomationProperties.SetName(chip, string.Format(Words.RemoveFilter, filter));
        chip.Click += (_, _) => Change(Filters.Where(other => other != filter).ToList());
        return chip;
    }

    private void Change(IReadOnlyList<string> filters)
    {
        Filters = filters;
        FiltersChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args)
    {
        if (!IsLoaded) return;
        Title.Text = string.Format(Words.Heading, Query);
        if (args.Reason == AutoSuggestionBoxTextChangeReason.UserInput) QueryChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnClear(object sender, RoutedEventArgs e) => Change([]);

    private void OnMatch(object sender, ItemClickEventArgs e) => MatchClick?.Invoke(this, (string)e.ClickedItem);
}
