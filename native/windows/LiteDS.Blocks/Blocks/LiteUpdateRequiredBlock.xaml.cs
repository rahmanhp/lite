using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteUpdateRequiredBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteUpdateRequiredWords
{
    public string Heading { get; set; } = "Update to keep going";
    public string Text { get; set; } = "This version no longer works with our servers. Your work is saved and will be here after the update.";
    public string News { get; set; } = "What is new";
    public string Versions { get; set; } = "Version 4.2 to 5.0";
    public IReadOnlyList<string> Changes { get; set; } =
        ["Projects open twice as fast", "Comments on any file", "Fixes for lost connections"];
    public string Size { get; set; } = "38 MB, takes about a minute";
    public string Update { get; set; } = "Update now";
    public string Help { get; set; } = "Get help";
}

/// <summary>When an old version has to stop: why, that work is safe, what is new, and one action.</summary>
public sealed partial class LiteUpdateRequiredBlock : UserControl
{
    public LiteUpdateRequiredBlock() => InitializeComponent();

    /// <summary>The person updates: open your page in the Microsoft Store or start your own installer.</summary>
    public event EventHandler? UpdateClick;
    public event EventHandler? HelpClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteUpdateRequiredWords Words { get; set; } = new();

    private void OnUpdate(object sender, RoutedEventArgs e) => UpdateClick?.Invoke(this, EventArgs.Empty);

    private void OnHelp(object sender, RoutedEventArgs e) => HelpClick?.Invoke(this, EventArgs.Empty);
}
