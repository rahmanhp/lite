using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One change in <see cref="LiteWhatsNewBlock"/>.</summary>
/// <param name="glyph">An icon of Segoe Fluent Icons.</param>
/// <param name="title">Two or three words.</param>
/// <param name="text">One short line.</param>
public sealed class LiteChange(string glyph, string title, string text)
{
    public string Glyph { get; } = glyph;
    public string Title { get; } = title;
    public string Text { get; } = text;
}

/// <summary>The words of <see cref="LiteWhatsNewBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteWhatsNewWords
{
    public string Heading { get; set; } = "What’s new in Lite";
    public IReadOnlyList<LiteChange> Changes { get; set; } =
    [
        new("\uE708", "Dark mode", "Follows your system setting, day and night."),
        new("\uE721", "Faster search", "Results appear while you type."),
        new("\uE8F4", "Shared folders", "Invite your team and work together."),
    ];
    public string Action { get; set; } = "Continue";
}

/// <summary>The main changes after an update: three at most, each with one short line. Show it once per version.</summary>
public sealed partial class LiteWhatsNewBlock : UserControl
{
    public LiteWhatsNewBlock() => InitializeComponent();

    public event EventHandler? ActionClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteWhatsNewWords Words { get; set; } = new();

    private void OnAction(object sender, RoutedEventArgs e) => ActionClick?.Invoke(this, EventArgs.Empty);
}
