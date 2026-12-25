using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One number of <see cref="LiteStatsOverviewBlock"/>.</summary>
/// <param name="name">What it counts.</param>
/// <param name="value">The number.</param>
/// <param name="change">How it changed. Its arrow and sign say what its color says.</param>
/// <param name="isGood">Green when true, red when false.</param>
public sealed class LiteStat(string name, string value, string change, bool isGood = true)
{
    public string Name { get; } = name;
    public string Value { get; } = value;
    public string Change { get; } = change;
    public bool IsGood { get; } = isGood;
    public bool IsBad => !IsGood;
}

/// <summary>What <see cref="LiteStatsOverviewBlock"/> shows for one period.</summary>
/// <param name="name">Such as "Week".</param>
/// <param name="stats">Two to four numbers.</param>
public sealed class LiteStatsPeriod(string name, IReadOnlyList<LiteStat> stats)
{
    public string Name { get; } = name;
    public IReadOnlyList<LiteStat> Stats { get; } = stats;
}

/// <summary>The words and numbers of <see cref="LiteStatsOverviewBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteStatsOverviewWords
{
    public IReadOnlyList<LiteStatsPeriod> Periods { get; set; } =
    [
        new("Week",
        [
            new("Revenue", "Rp48,2 jt", "↑ +12% vs last week"),
            new("Orders", "1.284", "↑ +4% vs last week"),
            new("Customers", "312", "↑ +9% vs last week"),
        ]),
        new("Month",
        [
            new("Revenue", "Rp192 jt", "↑ +9% vs last month"),
            new("Orders", "5.106", "↑ +6% vs last month"),
            new("Customers", "1.190", "↓ −1% vs last month", isGood: false),
        ]),
        new("Year",
        [
            new("Revenue", "Rp2,1 M", "↑ +21% vs last year"),
            new("Orders", "58.940", "↑ +18% vs last year"),
            new("Customers", "9.402", "↑ +15% vs last year"),
        ]),
    ];
    public string GoalTitle { get; set; } = "Monthly goal";
    public string Goal { get; set; } = "Rp48,2 jt of Rp70 jt";

    /// <summary>From 0 to 1.</summary>
    public double GoalProgress { get; set; } = 0.69;
}

/// <summary>Key numbers with their change, and progress toward a goal.</summary>
public sealed partial class LiteStatsOverviewBlock : UserControl
{
    public LiteStatsOverviewBlock()
    {
        InitializeComponent();
        Loading += (_, _) =>
        {
            if (Periods.Items.Count > 0) return;
            foreach (var period in Words.Periods) Periods.Items.Add(new SelectorBarItem { Text = period.Name });
            Periods.SelectedItem = Periods.Items[0];
        };
    }

    /// <summary>Set it before the block is shown.</summary>
    public LiteStatsOverviewWords Words { get; set; } = new();

    private void OnPeriod(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        int index = sender.Items.IndexOf(sender.SelectedItem);
        if (index >= 0) Stats.ItemsSource = Words.Periods[index].Stats;
    }
}
