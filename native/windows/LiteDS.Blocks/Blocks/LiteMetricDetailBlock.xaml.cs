using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One way to split the number of <see cref="LiteMetricDetailBlock"/> into parts.</summary>
/// <param name="Name">How the split is called.</param>
/// <param name="Parts">The biggest part first.</param>
public sealed record LiteMetricSplit(string Name, IReadOnlyList<LiteChartItem> Parts);

/// <summary>The words of <see cref="LiteMetricDetailBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteMetricDetailWords
{
    public string Heading { get; set; } = "Monthly revenue";
    public string Value { get; set; } = "$48,200";
    public string Change { get; set; } = "+14% in a month";
    public string About { get; set; } = "What customers pay each month for their plans, without taxes and one-time payments.";
    public string Chart { get; set; } = "Revenue, last 8 months";
    public IReadOnlyList<string> Series { get; set; } = ["Revenue", "Target"];
    public string Split { get; set; } = "What it is made of";
    public string Changes { get; set; } = "Why it changed";
    public string Sum { get; set; } = "Together";

    /// <summary>How an amount is written. {0} is the amount.</summary>
    public string Money { get; set; } = "${0:#,0}";
}

/// <summary>One number in full: what it means, its trend against the target, its parts, and why it moved.</summary>
public sealed partial class LiteMetricDetailBlock : UserControl
{
    private const double Narrow = 680;

    public LiteMetricDetailBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>Set it before the block is shown.</summary>
    public LiteMetricDetailWords Words { get; set; } = new();

    /// <summary>The number and its target over time. Set it before the block is shown.</summary>
    public IReadOnlyList<LiteChartValues> Trend { get; set; } =
    [
        new("May", 30_100, 30_000), new("Jun", 32_400, 32_000), new("Jul", 33_900, 34_000), new("Aug", 35_200, 36_000),
        new("Sep", 38_800, 38_000), new("Oct", 40_100, 40_000), new("Nov", 42_300, 43_000), new("Dec", 48_200, 46_000),
    ];

    /// <summary>How the chart writes its numbers. Set it before the block is shown.</summary>
    public LiteChartFormat Format { get; set; } = LiteChartFormat.Currency("USD", 0);

    /// <summary>Set it before the block is shown.</summary>
    public IReadOnlyList<LiteMetricSplit> Splits { get; set; } =
    [
        new("By plan", [new("Team", 24_100), new("Business", 17_600), new("Starter", 6_500)]),
        new("By country", [new("Indonesia", 19_800), new("Singapore", 14_300), new("Malaysia", 8_900), new("Other", 5_200)]),
    ];

    /// <summary>What added to the number and what took from it. Set it before the block is shown.</summary>
    public IReadOnlyList<LiteChartItem> Reasons { get; set; } =
    [
        new("New customers", 5_200), new("Bigger plans", 2_900), new("Smaller plans", -700), new("Customers who left", -1_500),
    ];

    private void Fill()
    {
        if (Tabs.Items.Count > 0) return;
        foreach (var split in Splits) Tabs.Items.Add(new SelectorBarItem { Text = split.Name });
        if (Tabs.Items.Count > 0) Tabs.SelectedItem = Tabs.Items[0];
        ReasonList.ItemsSource = Reasons.Select(reason => new LiteKeyValue(reason.Label, Signed(reason.Value))).ToList();
        SumText.Text = Signed(Reasons.Sum(reason => reason.Value));
    }

    /// <summary>An amount with a plus or a minus in front.</summary>
    private string Signed(double value) => (value < 0 ? "−" : "+") + string.Format(Words.Money, Math.Abs(value));

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (sender.SelectedItem is null) return;
        var parts = Splits[sender.Items.IndexOf(sender.SelectedItem)].Parts;
        double total = parts.Sum(part => part.Value);
        SplitList.Children.Clear();
        foreach (var part in parts)
        {
            double share = part.Value / total;
            SplitList.Children.Add(Share(part.Label, $"{string.Format(Words.Money, part.Value)} · {share:0%}", share));
        }
    }

    /// <summary>A name with its number, and a bar that repeats it.</summary>
    private StackPanel Share(string name, string amount, double share)
    {
        var top = new Grid();
        top.Children.Add(new TextBlock { Text = name });
        top.Children.Add(new TextBlock { HorizontalAlignment = HorizontalAlignment.Right, Style = (Style)Resources["Muted"], Text = amount });
        var bar = new ProgressBar { Maximum = 1, Value = share };
        AutomationProperties.SetAccessibilityView(bar, AccessibilityView.Raw);
        return new StackPanel { Spacing = 4, Children = { top, bar } };
    }

    /// <summary>Puts the two boxes below each other in a narrow window.</summary>
    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Right.Width = new GridLength(isNarrow ? 0 : 1, isNarrow ? GridUnitType.Pixel : GridUnitType.Star);
        Parts.ColumnSpacing = isNarrow ? 0 : 16;
        Grid.SetColumn(ReasonsBox, isNarrow ? 0 : 1);
        Grid.SetRow(ReasonsBox, isNarrow ? 1 : 0);
    }
}
