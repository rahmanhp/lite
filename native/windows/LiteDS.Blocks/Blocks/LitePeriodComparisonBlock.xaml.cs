using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace LiteDS.Blocks;

/// <summary>One number in <see cref="LitePeriodComparisonBlock"/>, with a value for every step of the period.</summary>
/// <param name="name">What it counts.</param>
/// <param name="now">The values of this period.</param>
/// <param name="before">The values of each period to compare with.</param>
public sealed class LiteComparedNumber(string name, IReadOnlyList<double> now, IReadOnlyList<IReadOnlyList<double>> before)
{
    public string Name { get; } = name;
    public IReadOnlyList<double> Now { get; } = now;
    public IReadOnlyList<IReadOnlyList<double>> Before { get; } = before;

    /// <summary>The total is the average of the values, not their sum.</summary>
    public bool IsAverage { get; init; }
    public bool LowerIsBetter { get; init; }

    /// <summary>How a value is written. {0} is the value.</summary>
    public string Format { get; init; } = "{0:#,0}";

    internal double Total(IReadOnlyList<double> values) => IsAverage ? values.Average() : values.Sum();

    /// <summary>0.1 for 10% more than in the period at this place.</summary>
    internal double Change(int period) => (Total(Now) / Total(Before[period])) - 1;

    internal string Write(double value) => string.Format(Format, value);
}

/// <summary>The words of <see cref="LitePeriodComparisonBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LitePeriodComparisonWords
{
    public string Heading { get; set; } = "Compare periods";
    public string Now { get; set; } = "December 2026";
    public string With { get; set; } = "Compare with";
    public IReadOnlyList<string> Periods { get; set; } = ["November 2026", "December 2025"];
    public IReadOnlyList<string> Steps { get; set; } = ["Week 1", "Week 2", "Week 3", "Week 4"];
    public string Hint { get; set; } = "Choose a row to see it in the chart.";

    /// <summary>{0} is the number in the other period.</summary>
    public string Before { get; set; } = "Before: {0}";
}

/// <summary>This month next to another one: every number with its change, and the chosen one week by week.</summary>
public sealed partial class LitePeriodComparisonBlock : UserControl
{
    private int _chosen;

    public LitePeriodComparisonBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            PeriodBox.ItemsSource ??= Words.Periods;
            if (PeriodBox.SelectedIndex < 0) PeriodBox.SelectedIndex = 0;
        };
    }

    /// <summary>Set it before the block is shown.</summary>
    public LitePeriodComparisonWords Words { get; set; } = new();

    /// <summary>Set it before the block is shown.</summary>
    public IReadOnlyList<LiteComparedNumber> Numbers { get; set; } =
    [
        new("Revenue", [11_200, 12_400, 14_100, 10_500], [[10_100, 10_600, 11_200, 10_400], [7_800, 8_300, 9_600, 7_100]]) { Format = "${0:#,0}" },
        new("Orders", [310, 342, 398, 286], [[298, 305, 322, 300], [240, 251, 290, 214]]),
        new("Average order", [36.13, 36.26, 35.43, 36.71], [[33.89, 34.75, 34.78, 34.67], [32.5, 33.07, 33.1, 33.18]])
        {
            Format = "${0:0.00}",
            IsAverage = true,
        },
        new("Returns", [14, 17, 21, 18], [[16, 15, 14, 15], [15, 19, 22, 17]]) { LowerIsBetter = true },
    ];

    private void OnPeriod(object sender, SelectionChangedEventArgs e)
    {
        if (PeriodBox.SelectedIndex < 0) return;
        int chosen = _chosen;
        NumberList.Items.Clear();
        foreach (var number in Numbers) NumberList.Items.Add(Row(number, PeriodBox.SelectedIndex));
        NumberList.SelectedIndex = chosen;
    }

    private void OnNumber(object sender, SelectionChangedEventArgs e)
    {
        if (NumberList.SelectedIndex < 0) return;
        _chosen = NumberList.SelectedIndex;
        int period = PeriodBox.SelectedIndex;
        var number = Numbers[_chosen];
        Chart.Title = number.Name;
        Chart.Format = new LiteChartFormat(number.Write);
        Chart.Series = [Words.Now, Words.Periods[period]];
        Chart.Data = Words.Steps.Select((step, i) => new LiteChartValues(step, number.Now[i], number.Before[period][i])).ToList();
    }

    private ListViewItem Row(LiteComparedNumber number, int period)
    {
        double change = number.Change(period);
        string changed = change.ToString("+0.#%;−0.#%;0%", CultureInfo.CurrentCulture);
        string now = number.Write(number.Total(number.Now));
        string before = string.Format(Words.Before, number.Write(number.Total(number.Before[period])));
        var names = new StackPanel
        {
            Children =
            {
                new TextBlock { Style = Style("BodyStrongTextBlockStyle"), Text = number.Name },
                new TextBlock { Style = (Style)Resources["Details"], Text = before },
            },
        };
        var amount = new TextBlock { Style = Style("BodyStrongTextBlockStyle"), Text = now, VerticalAlignment = VerticalAlignment.Center };
        bool isGood = number.LowerIsBetter ? change < 0 : change > 0;
        var pill = new ContentPresenter
        {
            Content = changed,
            ContentTemplate = (DataTemplate)Page.Resources[isGood ? "GoodPill" : "BadPill"],
            MinWidth = 64,
        };
        var row = new Grid
        {
            ColumnSpacing = 12,
            Padding = new Thickness(0, 8, 0, 8),
            ColumnDefinitions =
            {
                new ColumnDefinition(),
                new ColumnDefinition { Width = GridLength.Auto },
                new ColumnDefinition { Width = GridLength.Auto },
            },
            Children = { names, amount, pill },
        };
        Grid.SetColumn(amount, 1);
        Grid.SetColumn(pill, 2);
        var item = new ListViewItem { Content = row, HorizontalContentAlignment = HorizontalAlignment.Stretch };
        AutomationProperties.SetName(item, $"{number.Name}, {now}, {changed}, {before}");
        return item;
    }

    private static Style Style(string key) => (Style)Application.Current.Resources[key];
}
