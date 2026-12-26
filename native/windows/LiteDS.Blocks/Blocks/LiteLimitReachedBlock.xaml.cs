using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteLimitReachedBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteLimitReachedWords
{
    public string Heading { get; set; } = "Your storage is full";
    public string Text { get; set; } = "Everything you saved is safe and you can still open it. New uploads wait until there is room.";
    public string Meter { get; set; } = "Storage";
    public string Note { get; set; } = "Files in the trash count too.";

    /// <summary>How an amount is written. {0} is the number.</summary>
    public string Amount { get; set; } = "{0:#,0.##} GB";
    public string Room { get; set; } = "Make room";
    public string RoomText { get; set; } = "Empty the trash and remove large files. This frees 3.2 GB right away.";
    public string Review { get; set; } = "Review large files";
    public string More { get; set; } = "Get more space";
    public string MoreText { get; set; } = "100 GB for $2 a month. You can go back at any time.";
    public string Upgrade { get; set; } = "Upgrade";
}

/// <summary>A limit that people ran into: what still works, what fills it up, and two ways on. One of them is free.</summary>
public sealed partial class LiteLimitReachedBlock : UserControl
{
    private const double Narrow = 560;

    public LiteLimitReachedBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>People want to see what takes the most room.</summary>
    public event EventHandler? ReviewClick;

    /// <summary>People want a higher limit.</summary>
    public event EventHandler? UpgradeClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteLimitReachedWords Words { get; set; } = new();

    /// <summary>What fills it up. Set it before the block is shown.</summary>
    public IReadOnlyList<LiteUsagePart> Parts { get; set; } = [new("Videos", 8.6), new("Images", 4.1), new("Documents", 1.5), new("Trash", 0.8)];

    /// <summary>Set it before the block is shown.</summary>
    public double Limit { get; set; } = 15;

    private void Fill()
    {
        Meter.Format = value => string.Format(Words.Amount, value);
        Meter.Used = Parts.Sum(part => part.Value);
    }

    /// <summary>Puts the two ways below each other in a narrow window.</summary>
    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Right.Width = new GridLength(isNarrow ? 0 : 1, isNarrow ? GridUnitType.Pixel : GridUnitType.Star);
        Ways.ColumnSpacing = isNarrow ? 0 : 16;
        Grid.SetColumn(MoreBox, isNarrow ? 0 : 1);
        Grid.SetRow(MoreBox, isNarrow ? 1 : 0);
    }

    private void OnReview(object sender, RoutedEventArgs e) => ReviewClick?.Invoke(this, EventArgs.Empty);

    private void OnUpgrade(object sender, RoutedEventArgs e) => UpgradeClick?.Invoke(this, EventArgs.Empty);
}
