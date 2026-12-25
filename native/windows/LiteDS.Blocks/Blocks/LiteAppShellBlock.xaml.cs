using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Markup;

namespace LiteDS.Blocks;

/// <summary>One place of the app in <see cref="LiteAppShellBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Its name in the pane.</param>
/// <param name="glyph">An icon of Segoe Fluent Icons.</param>
public sealed class LiteDestination(string id, string name, string glyph)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Glyph { get; } = glyph;
}

/// <summary>The words of <see cref="LiteAppShellBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAppShellWords
{
    public IReadOnlyList<LiteDestination> Destinations { get; set; } =
    [
        new("home", "Home", "\uE80F"),
        new("notes", "Notes", "\uE8A5"),
        new("favorites", "Favorites", "\uE734"),
        new("bin", "Recycle Bin", "\uE74D"),
    ];
}

/// <summary>
/// The main window of an app: a pane with its places, where people are, and the page. The pane folds by itself in a narrow
/// window. Put the system's TitleBar above it.
/// </summary>
[ContentProperty(Name = nameof(Page))]
public sealed partial class LiteAppShellBlock : UserControl
{
    private IReadOnlyList<string> _path = [];

    public LiteAppShellBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
            Navigation.SelectedItem ??= Words.Destinations.FirstOrDefault(item => item.Id == SelectedId) ?? Words.Destinations[0];
    }

    /// <summary>The person opened another place: set <see cref="Page"/> for <see cref="SelectedId"/>.</summary>
    public event EventHandler? SelectionChanged;

    /// <summary>The person goes back to the place at this index of <see cref="Path"/>.</summary>
    public event EventHandler<int>? PathClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAppShellWords Words { get; set; } = new();

    /// <summary>The place that is open, the first one at the start. Set it before the block is shown.</summary>
    public string? SelectedId { get; set; }

    /// <summary>The page of the place that is open.</summary>
    public object? Page { get => PagePresenter.Content; set => PagePresenter.Content = value; }

    /// <summary>The folders above the page and its own name, for pages that are more than one step deep.</summary>
    public IReadOnlyList<string> Path
    {
        get => _path;
        set
        {
            _path = value;
            PathBar.ItemsSource = value;
            PathBar.Visibility = value.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        }
    }

    private void OnSelect(NavigationView sender, NavigationViewSelectionChangedEventArgs args)
    {
        if (args.SelectedItem is not LiteDestination destination || destination.Id == SelectedId) return;
        SelectedId = destination.Id;
        SelectionChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnPath(BreadcrumbBar sender, BreadcrumbBarItemClickedEventArgs args) => PathClick?.Invoke(this, args.Index);
}
