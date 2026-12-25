using System;
using System.Collections.Generic;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteOrderTrackingBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteOrderTrackingWords
{
    public string Heading { get; set; } = "Arrives today, 14:00 to 15:00";
    public string Lead { get; set; } = "The driver is four stops away.";
    public string Route { get; set; } = "Way of the parcel";
    public IReadOnlyList<LiteTimelineItem> Steps { get; set; } =
    [
        new("Order placed", "Mon, 9:12", "We sent the receipt by email."),
        new("Packed", "Mon, 15:40", "Three items in one box."),
        new("With the driver", "Today, 8:05", "Left the center in Bandung.", LiteTimelineState.Current),
        new("At your door", "14:00 to 15:00", State: LiteTimelineState.Upcoming),
    ];
    public string Delivery { get; set; } = "Delivery";
    public IReadOnlyList<LiteKeyValue> Facts { get; set; } =
    [
        new("Order number", "10482", "10482"), new("Address", "Jl. Melati 12, Bandung"), new("Note for the driver", "Ring twice"),
        new("Parcel", "1 box, 4.2 kg"),
    ];
    public string Change { get; set; } = "Not home? You can still change this until 13:00.";
    public string Neighbor { get; set; } = "Leave it with a neighbor";
    public string OtherDay { get; set; } = "Choose another day";
}

/// <summary>Where a parcel is: the time first, then its way so far, and what people can still change.</summary>
public sealed partial class LiteOrderTrackingBlock : UserControl
{
    private const double Narrow = 640;

    public LiteOrderTrackingBlock() => InitializeComponent();

    public event EventHandler? NeighborClick;
    public event EventHandler? OtherDayClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteOrderTrackingWords Words { get; set; } = new();

    /// <summary>Shows the two ways to change the delivery. Set it before the block is shown.</summary>
    public bool CanChange { get; set; } = true;

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Second.Width = isNarrow ? new GridLength(0) : new GridLength(1, GridUnitType.Star);
        Parts.ColumnSpacing = isNarrow ? 0 : 16;
        Grid.SetColumn(Delivery, isNarrow ? 0 : 1);
        Grid.SetRow(Delivery, isNarrow ? 1 : 0);
    }

    private void OnNeighbor(object sender, RoutedEventArgs e) => NeighborClick?.Invoke(this, EventArgs.Empty);

    private void OnOtherDay(object sender, RoutedEventArgs e) => OtherDayClick?.Invoke(this, EventArgs.Empty);
}
