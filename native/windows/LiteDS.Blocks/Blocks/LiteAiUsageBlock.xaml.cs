using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>What one agent or person used, in <see cref="LiteAiUsageBlock"/>.</summary>
/// <param name="name">The agent or the person.</param>
/// <param name="used">How much, as text.</param>
/// <param name="cost">What it cost, as text.</param>
public sealed class LiteAiUsageRow(string name, string used, string cost)
{
    public string Name { get; } = name;
    public string Used { get; } = used;
    public string Cost { get; } = cost;
}

/// <summary>One way to group the costs in <see cref="LiteAiUsageBlock"/>.</summary>
/// <param name="Name">How the group is called.</param>
/// <param name="Rows">The most expensive first.</param>
public sealed record LiteAiUsageGroup(string Name, IReadOnlyList<LiteAiUsageRow> Rows);

/// <summary>The words of <see cref="LiteAiUsageBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAiUsageWords
{
    public string Heading { get; set; } = "AI usage and spend";
    public string Lead { get; set; } = "December, until today";
    public string Budget { get; set; } = "Budget for this month";
    public string Note { get; set; } = "Starts again on 1 January";
    public string Change { get; set; } = "Change budget";
    public string Stop { get; set; } = "Stop agents at the budget";
    public string StopText { get; set; } = "People can still use the chat.";

    /// <summary>How an amount is written. {0} is the amount.</summary>
    public string Money { get; set; } = "${0:#,0.00}";
    public string Chart { get; set; } = "Spend per week";
    public string ChartNote { get; set; } = "By the first day of the week";
    public IReadOnlyList<string> Models { get; set; } = ["Large", "Fast", "Pictures"];
    public string Group { get; set; } = "Group by";
}

/// <summary>
/// What the AI costs this month: the budget, the weeks by model, and who or what uses the most. The weeks add up to what is
/// used of the budget.
/// </summary>
public sealed partial class LiteAiUsageBlock : UserControl
{
    private bool _stops = true;

    public LiteAiUsageBlock()
    {
        InitializeComponent();
        StopSwitch.IsOn = _stops;
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person wants another budget.</summary>
    public event EventHandler? ChangeBudgetClick;

    /// <summary>The person turned <see cref="StopsAtBudget"/> on or off.</summary>
    public event EventHandler<bool>? StopsAtBudgetChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAiUsageWords Words { get; set; } = new();

    /// <summary>Set it before the block is shown.</summary>
    public double Budget { get; set; } = 200;

    /// <summary>What each model cost every week. Set it before the block is shown.</summary>
    public IReadOnlyList<LiteChartValues> Weeks { get; set; } =
    [
        new("1 Dec", 24.1, 6.4, 3.2), new("8 Dec", 31.6, 7.9, 2.4), new("15 Dec", 38.2, 9.1, 6.8), new("22 Dec", 21.5, 5.2, 3.6),
    ];

    /// <summary>How the chart writes its numbers. Set it before the block is shown.</summary>
    public LiteChartFormat Format { get; set; } = LiteChartFormat.Currency("USD");

    /// <summary>Set it before the block is shown.</summary>
    public IReadOnlyList<LiteAiUsageGroup> Groups { get; set; } =
    [
        new(
            "By agent",
            [
                new("Support replies", "1,840 runs · 9.2M tokens", "$78.40"),
                new("Weekly research", "62 runs · 4.1M tokens", "$49.30"),
                new("Code review", "214 runs · 2.6M tokens", "$21.10"),
                new("Picture studio", "97 runs · 310K tokens", "$11.20"),
            ]),
        new(
            "By person",
            [
                new("Dina Kusuma", "1,210 runs · 7.4M tokens", "$71.60"),
                new("Bima Surya", "698 runs · 5.9M tokens", "$58.70"),
                new("Nadia Lestari", "305 runs · 2.9M tokens", "$29.70"),
            ]),
    ];

    /// <summary>Agents stop when the budget is used.</summary>
    public bool StopsAtBudget
    {
        get => _stops;
        set
        {
            _stops = value;
            StopSwitch.IsOn = value;
        }
    }

    private void Fill()
    {
        if (Tabs.Items.Count > 0) return;
        Meter.Format = amount => string.Format(Words.Money, amount);
        Meter.Used = Weeks.Sum(week => week.Values.Sum());
        foreach (var group in Groups) Tabs.Items.Add(new SelectorBarItem { Text = group.Name });
        if (Tabs.Items.Count > 0) Tabs.SelectedItem = Tabs.Items[0];
    }

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (sender.SelectedItem is not null) RowList.ItemsSource = Groups[sender.Items.IndexOf(sender.SelectedItem)].Rows;
    }

    private void OnChange(object sender, RoutedEventArgs e) => ChangeBudgetClick?.Invoke(this, EventArgs.Empty);

    private void OnStop(object sender, RoutedEventArgs e)
    {
        if (StopSwitch.IsOn == _stops) return;
        _stops = StopSwitch.IsOn;
        StopsAtBudgetChanged?.Invoke(this, _stops);
    }
}
