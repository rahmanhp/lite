using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteNotFoundBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteNotFoundWords
{
    /// <summary>An icon of Segoe Fluent Icons.</summary>
    public string Glyph { get; set; } = "\uE9CE";
    public string Heading { get; set; } = "Project not available";
    public string Text { get; set; } = "It may have been deleted, or you no longer have access to it.";
    public string Action { get; set; } = "Back to projects";
}

/// <summary>For a link to something that is gone or private. Say what may have happened and offer a way back.</summary>
public sealed partial class LiteNotFoundBlock : UserControl
{
    public LiteNotFoundBlock() => InitializeComponent();

    public event EventHandler? ActionClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteNotFoundWords Words { get; set; } = new();

    private void OnAction(object sender, RoutedEventArgs e) => ActionClick?.Invoke(this, EventArgs.Empty);
}
