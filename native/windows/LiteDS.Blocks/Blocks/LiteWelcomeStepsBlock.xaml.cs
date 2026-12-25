using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One reason to start in <see cref="LiteWelcomeStepsBlock"/>.</summary>
/// <param name="glyph">An icon of Segoe Fluent Icons.</param>
/// <param name="title">Two or three words.</param>
/// <param name="text">One short line.</param>
public sealed class LiteWelcomeStep(string glyph, string title, string text)
{
    public string Glyph { get; } = glyph;
    public string Title { get; } = title;
    public string Text { get; } = text;
}

/// <summary>The words of <see cref="LiteWelcomeStepsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteWelcomeStepsWords
{
    public string Heading { get; set; } = "Welcome to Lite";
    public IReadOnlyList<LiteWelcomeStep> Steps { get; set; } =
    [
        new("\uE70F", "Write anywhere", "Your notes stay in sync on every device."),
        new("\uE721", "Find it fast", "Search reads titles, text and tags."),
        new("\uE716", "Work together", "Share a folder and edit at the same time."),
    ];
    public string Action { get; set; } = "Get started";
}

/// <summary>What people can do with the app, on one page: a window has room for all of it at once.</summary>
public sealed partial class LiteWelcomeStepsBlock : UserControl
{
    public LiteWelcomeStepsBlock() => InitializeComponent();

    public event EventHandler? ActionClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteWelcomeStepsWords Words { get; set; } = new();

    private void OnAction(object sender, RoutedEventArgs e) => ActionClick?.Invoke(this, EventArgs.Empty);
}
