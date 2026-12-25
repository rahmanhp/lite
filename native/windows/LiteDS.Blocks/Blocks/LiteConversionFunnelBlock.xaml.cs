using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>How many people of one group reached every step, in <see cref="LiteConversionFunnelBlock"/>.</summary>
/// <param name="Name">How the group is called.</param>
/// <param name="Counts">One count for each step.</param>
public sealed record LiteFunnelGroup(string Name, IReadOnlyList<int> Counts);

/// <summary>The words of <see cref="LiteConversionFunnelBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteConversionFunnelWords
{
    public string Heading { get; set; } = "Checkout";
    public string Lead { get; set; } = "From cart to paid order, last 30 days";
    public string Device { get; set; } = "Device";
    public string All { get; set; } = "All";
    public string Funnel { get; set; } = "People at every step";
    public string Compare { get; set; } = "Finished each step";
    public string CompareNote { get; set; } = "Share of people who went on from the step before";

    /// <summary>{0} and {1} are the steps before and after the biggest loss.</summary>
    public string Drop { get; set; } = "Most people leave between {0} and {1}";

    /// <summary>{0} is how many people stopped, {1} their share.</summary>
    public string DropText { get; set; } = "{0:#,0} people stopped here, {1:0%} of those who got this far.";
    public IReadOnlyList<string> Steps { get; set; } = ["Cart", "Address", "Delivery", "Payment", "Order"];
}

/// <summary>Where people stop on the way to an order: the steps, the biggest loss in words, and phones next to computers.</summary>
public sealed partial class LiteConversionFunnelBlock : UserControl
{
    private const double Narrow = 680;

    public LiteConversionFunnelBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>Set it before the block is shown.</summary>
    public LiteConversionFunnelWords Words { get; set; } = new();

    /// <summary>Set it before the block is shown.</summary>
    public IReadOnlyList<LiteFunnelGroup> Groups { get; set; } =
    [
        new("Phone", [2900, 2210, 1890, 1460, 930]),
        new("Computer", [1640, 1420, 1310, 1190, 1060]),
    ];

    private void Fill()
    {
        if (Tabs.Items.Count > 0) return;
        Tabs.Items.Add(new SelectorBarItem { Text = Words.All });
        foreach (var group in Groups) Tabs.Items.Add(new SelectorBarItem { Text = group.Name });
        Tabs.SelectedItem = Tabs.Items[0];
        Compare.Format = LiteChartFormat.Percent;
        Compare.Series = Groups.Select(group => group.Name).ToList();
        Compare.Data = Words.Steps.Skip(1).Select((step, i) => new LiteChartValues(step, Groups.Select(group => PartOf(group, i)).ToArray())).ToList();
    }

    /// <summary>How many people of a group went on after this step.</summary>
    private static double PartOf(LiteFunnelGroup group, int step) => (double)group.Counts[step + 1] / Math.Max(1, group.Counts[step]);

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (sender.SelectedItem is null) return;
        int tab = sender.Items.IndexOf(sender.SelectedItem);
        var counts = Words.Steps.Select((_, i) => tab == 0 ? Groups.Sum(group => group.Counts[i]) : Groups[tab - 1].Counts[i]).ToList();
        Funnel.Data = Words.Steps.Select((step, i) => new LiteChartItem(step, counts[i])).ToList();
        var losses = counts.Skip(1).Select((count, i) => (double)(counts[i] - count) / Math.Max(1, counts[i])).ToList();
        Loss.IsOpen = losses.Count > 0;
        if (losses.Count == 0) return;
        double share = losses.Max();
        int at = losses.IndexOf(share);
        Loss.Title = string.Format(Words.Drop, Words.Steps[at], Words.Steps[at + 1]);
        Loss.Message = string.Format(Words.DropText, counts[at] - counts[at + 1], share);
    }

    /// <summary>Puts the two charts below each other in a narrow window.</summary>
    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Right.Width = new GridLength(isNarrow ? 0 : 1, isNarrow ? GridUnitType.Pixel : GridUnitType.Star);
        Parts.ColumnSpacing = isNarrow ? 0 : 16;
        Grid.SetColumn(Compare, isNarrow ? 0 : 1);
        Grid.SetRow(Compare, isNarrow ? 1 : 0);
    }
}
