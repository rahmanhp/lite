using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A line of the preview in <see cref="LiteAppearanceSettingsBlock"/>.</summary>
/// <param name="name">The text at the start.</param>
/// <param name="details">The text at the end.</param>
public sealed class LitePreviewRow(string name, string details)
{
    public string Name { get; } = name;
    public string Details { get; } = details;
}

/// <summary>The words of <see cref="LiteAppearanceSettingsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAppearanceSettingsWords
{
    public string Heading { get; set; } = "Appearance";
    public string Theme { get; set; } = "Theme";
    public string System { get; set; } = "System";
    public string Light { get; set; } = "Light";
    public string Dark { get; set; } = "Dark";
    public string Compact { get; set; } = "Compact lists";
    public string CompactDetails { get; set; } = "Fit more rows on the screen.";
    public string Preview { get; set; } = "Preview";
    public IReadOnlyList<LitePreviewRow> Rows { get; set; } =
    [
        new("Website redesign", "Due 12 January"),
        new("Mobile app", "Due 3 February"),
    ];
}

/// <summary>
/// Theme and density, with a preview that follows each choice. The size of the text stays with Windows: people set it once
/// for all their apps.
/// </summary>
public sealed partial class LiteAppearanceSettingsBlock : UserControl
{
    public LiteAppearanceSettingsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            var chosen = Theme switch { ElementTheme.Light => LightButton, ElementTheme.Dark => DarkButton, _ => SystemButton };
            chosen.IsChecked = true;
            CompactSwitch.IsOn = IsCompact;
        };
    }

    /// <summary>The person changed something: <see cref="Theme"/> and <see cref="IsCompact"/> have the new values.</summary>
    public event EventHandler? SettingsChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAppearanceSettingsWords Words { get; set; } = new();

    /// <summary>For the RequestedTheme of the first element of your window. Set it before the block is shown.</summary>
    public ElementTheme Theme { get; set; } = ElementTheme.Default;

    /// <summary>Set it before the block is shown.</summary>
    public bool IsCompact { get; set; }

    private void OnTheme(object sender, RoutedEventArgs e)
    {
        var theme = sender == LightButton ? ElementTheme.Light : sender == DarkButton ? ElementTheme.Dark : ElementTheme.Default;
        if (theme == Theme) return;
        Theme = theme;
        SettingsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnCompact(object sender, RoutedEventArgs e)
    {
        Rows.Spacing = CompactSwitch.IsOn ? 8 : 24;
        if (CompactSwitch.IsOn == IsCompact) return;
        IsCompact = CompactSwitch.IsOn;
        SettingsChanged?.Invoke(this, EventArgs.Empty);
    }
}
