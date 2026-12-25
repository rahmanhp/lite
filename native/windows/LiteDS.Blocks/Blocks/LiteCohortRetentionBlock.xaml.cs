using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The people who signed up in one month, in <see cref="LiteCohortRetentionBlock"/>.</summary>
/// <param name="Name">The month.</param>
/// <param name="People">How many signed up.</param>
/// <param name="Back">How many were still here after each month.</param>
public sealed record LiteCohort(string Name, int People, IReadOnlyList<int> Back);

/// <summary>The words of <see cref="LiteCohortRetentionBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteCohortRetentionWords
{
    public string Heading { get; set; } = "Do people come back?";
    public string Lead { get; set; } = "Everyone who signed up in a month is one group. Each column is one month later.";
    public string Unit { get; set; } = "Show as";
    public string Share { get; set; } = "Share";
    public string People { get; set; } = "People";
    public string Table { get; set; } = "Groups by sign-up month";
    public string TableNote { get; set; } = "Months after sign-up";
    public string Average { get; set; } = "Average of all groups";
    public string AverageNote { get; set; } = "How many are still here after each month";

    /// <summary>{0} is the number of months after sign-up.</summary>
    public string Month { get; set; } = "Month {0}";
}

/// <summary>How many people of every sign-up month are still here later, as a share or as people, with the average curve.</summary>
public sealed partial class LiteCohortRetentionBlock : UserControl
{
    private const double Narrow = 680;

    public LiteCohortRetentionBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>Set it before the block is shown.</summary>
    public LiteCohortRetentionWords Words { get; set; } = new();

    /// <summary>The oldest first. Set it before the block is shown.</summary>
    public IReadOnlyList<LiteCohort> Cohorts { get; set; } =
    [
        new("Jul", 412, [251, 198, 169, 152, 144]),
        new("Aug", 460, [290, 226, 198, 179]),
        new("Sep", 438, [289, 237, 205]),
        new("Oct", 521, [359, 297]),
        new("Nov", 604, [441]),
    ];

    private int Months => Cohorts.Count > 0 ? Cohorts.Max(cohort => cohort.Back.Count) : 0;

    private void Fill()
    {
        Tabs.SelectedItem ??= Tabs.Items[0];
        Average.Format = LiteChartFormat.Percent;
        Average.Series = [Words.Average];
        Average.Data = Enumerable.Range(0, Months + 1).Select(month => new LiteChartValues(string.Format(Words.Month, month), After(month))).ToList();
    }

    /// <summary>Every cohort counts by its people. The ones that are not that old yet are left out.</summary>
    private double After(int month)
    {
        if (month == 0) return 1;
        var old = Cohorts.Where(cohort => cohort.Back.Count >= month).ToList();
        return (double)old.Sum(cohort => cohort.Back[month - 1]) / Math.Max(1, old.Sum(cohort => cohort.People));
    }

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (sender.SelectedItem is null) return;
        bool showsPeople = sender.SelectedItem == sender.Items[1];
        double? Cell(LiteCohort cohort, int month) =>
            month >= cohort.Back.Count ? null : showsPeople ? cohort.Back[month] : (double)cohort.Back[month] / cohort.People;
        Table.Format = showsPeople ? LiteChartFormat.Number : LiteChartFormat.Percent;
        Table.Columns = Enumerable.Range(1, Months).Select(month => $"{month}").ToList();
        Table.Rows = Cohorts
            .Select(cohort => new LiteHeatmapRow($"{cohort.Name} · {cohort.People}", Enumerable.Range(0, Months).Select(month => Cell(cohort, month)).ToArray()))
            .ToList();
    }

    /// <summary>Puts the two charts below each other in a narrow window.</summary>
    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Right.Width = new GridLength(isNarrow ? 0 : 2, isNarrow ? GridUnitType.Pixel : GridUnitType.Star);
        Parts.ColumnSpacing = isNarrow ? 0 : 16;
        Grid.SetColumn(Average, isNarrow ? 0 : 1);
        Grid.SetRow(Average, isNarrow ? 1 : 0);
    }
}
