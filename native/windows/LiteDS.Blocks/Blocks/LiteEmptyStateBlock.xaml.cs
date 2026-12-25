using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteEmptyStateBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteEmptyStateWords
{
    /// <summary>An icon of Segoe Fluent Icons.</summary>
    public string Glyph { get; set; } = "\uE710";
    public string Heading { get; set; } = "No projects yet";
    public string Text { get; set; } = "Create a project to keep your notes and files in one place.";
    public string Action { get; set; } = "New project";
}

/// <summary>What a page shows before it has anything in it, with the first step to take. Offer one clear action, not several.</summary>
public sealed partial class LiteEmptyStateBlock : UserControl
{
    public LiteEmptyStateBlock() => InitializeComponent();

    public event EventHandler? ActionClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteEmptyStateWords Words { get; set; } = new();

    private void OnAction(object sender, RoutedEventArgs e) => ActionClick?.Invoke(this, EventArgs.Empty);
}
