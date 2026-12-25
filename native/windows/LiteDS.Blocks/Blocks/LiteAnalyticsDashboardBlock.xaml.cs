using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One number on top of <see cref="LiteAnalyticsDashboardBlock"/>.</summary>
/// <param name="name">What it counts.</param>
/// <param name="value">The number as text.</param>
/// <param name="change">0.12 for 12% more than in the period before.</param>
/// <param name="isGood">Gives the change its color.</param>
/// <param name="trend">The values of the small line.</param>
public sealed class LiteAnalyticsStat(string name, string value, double change, bool isGood, IReadOnlyList<double> trend)
{
    public string Name { get; } = name;
    public string Value { get; } = value;
    public double Change { get; } = change;
    public bool IsGood { get; } = isGood;
    public bool IsBad => !IsGood;
    public IReadOnlyList<double> Trend { get; } = trend;
    public string ChangeText => Change.ToString("+0%;−0%;0%", CultureInfo.CurrentCulture);
}

/// <summary>Everything <see cref="LiteAnalyticsDashboardBlock"/> shows for one period.</summary>
/// <param name="Name">How the period is called.</param>
/// <param name="Stats">The numbers on top.</param>
/// <param name="Visitors">This period and the one before, over time.</param>
/// <param name="Sources">Where people come from.</param>
/// <param name="Pages">The most visited pages, the first on top.</param>
public sealed record LiteAnalyticsPeriod(
    string Name,
    IReadOnlyList<LiteAnalyticsStat> Stats,
    IReadOnlyList<LiteChartValues> Visitors,
    IReadOnlyList<LiteChartItem> Sources,
    IReadOnlyList<LiteChartItem> Pages);

/// <summary>The words of <see cref="LiteAnalyticsDashboardBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAnalyticsDashboardWords
{
    public string Heading { get; set; } = "Website";
    public string Period { get; set; } = "Period";

    /// <summary>What Narrator reads for a change. {0} is the change.</summary>
    public string Compared { get; set; } = "{0} compared with the period before";
    public string Chart { get; set; } = "Visitors";
    public IReadOnlyList<string> Series { get; set; } = ["This period", "Period before"];
    public string Sources { get; set; } = "Where people come from";
    public string Visits { get; set; } = "Visits";
    public string Pages { get; set; } = "Most visited pages";

    /// <summary>{0} is how often a page was opened.</summary>
    public string Views { get; set; } = "{0:#,0} views";
}

/// <summary>The page people open every morning: one period on top changes the numbers, the trend, the sources and the pages.</summary>
public sealed partial class LiteAnalyticsDashboardBlock : UserControl
{
    private const double Narrow = 680;
    private int _selected = 1;

    public LiteAnalyticsDashboardBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>Set it before the block is shown.</summary>
    public LiteAnalyticsDashboardWords Words { get; set; } = new();

    /// <summary>Set it before the block is shown.</summary>
    public IReadOnlyList<LiteAnalyticsPeriod> Periods { get; set; } =
    [
        new(
            "7 days",
            [
                new("Visitors", "5,810", 0.1, true, [820, 910, 880, 1040, 990, 610, 560]),
                new("Sign-ups", "142", 0.18, true, [16, 19, 18, 25, 28, 17, 19]),
                new("Time on page", "2 min 10 s", -0.04, false, [140, 138, 135, 131, 128, 126, 127]),
                new("Left at once", "38%", -0.06, true, [42, 41, 41, 39, 38, 37, 37]),
            ],
            [
                new("Mon", 820, 760), new("Tue", 910, 800), new("Wed", 880, 840), new("Thu", 1040, 860), new("Fri", 990, 900),
                new("Sat", 610, 580), new("Sun", 560, 540),
            ],
            [new("Search", 2760), new("Direct", 1580), new("Social", 910), new("Email", 560)],
            [new("/", 3120), new("/pricing", 1840), new("/docs", 1410), new("/blog/dark-mode", 760)]),
        new(
            "30 days",
            [
                new("Visitors", "24,580", 0.12, true, [39, 42, 41, 47, 50, 53, 56]),
                new("Sign-ups", "604", 0.08, true, [78, 80, 84, 83, 89, 94, 96]),
                new("Time on page", "2 min 24 s", 0.05, true, [132, 136, 134, 140, 143, 146, 150]),
                new("Left at once", "41%", 0.02, false, [38, 39, 39, 40, 41, 41, 42]),
            ],
            [
                new("26 Nov", 3900, 3700), new("1 Dec", 4200, 3800), new("6 Dec", 4100, 4000), new("11 Dec", 4700, 3900),
                new("16 Dec", 5000, 4200), new("21 Dec", 5300, 4400), new("25 Dec", 5600, 4300),
            ],
            [new("Search", 11800), new("Direct", 6640), new("Social", 3690), new("Email", 2450)],
            [new("/", 12900), new("/pricing", 7350), new("/docs", 6820), new("/blog/dark-mode", 3180)]),
        new(
            "12 months",
            [
                new("Visitors", "230,900", 0.53, true, [142, 164, 160, 178, 189, 196, 214, 228, 259]),
                new("Sign-ups", "6,120", 0.41, true, [360, 410, 430, 470, 500, 530, 570, 640, 740]),
                new("Time on page", "2 min 18 s", 0.09, true, [118, 124, 127, 130, 133, 138, 141, 148]),
                new("Left at once", "42%", -0.11, true, [51, 49, 47, 46, 44, 42, 41, 39, 38]),
            ],
            [
                new("Jan", 14200, 9800), new("Feb", 15100, 10200), new("Mar", 16400, 11000), new("Apr", 16000, 11900),
                new("May", 17800, 12100), new("Jun", 18900, 12800), new("Jul", 18200, 12400), new("Aug", 19600, 13100),
                new("Sep", 21400, 13900), new("Oct", 22800, 14100), new("Nov", 24600, 14600), new("Dec", 25900, 14900),
            ],
            [new("Search", 113000), new("Direct", 58400), new("Social", 36900), new("Email", 22600)],
            [new("/", 121000), new("/pricing", 66200), new("/docs", 61900), new("/blog/dark-mode", 24800)]),
    ];

    /// <summary>The place of the period on screen.</summary>
    public int SelectedPeriod
    {
        get => _selected;
        set
        {
            _selected = value;
            if (Tabs.Items.Count > value) Tabs.SelectedItem = Tabs.Items[value];
        }
    }

    private void Fill()
    {
        if (Tabs.Items.Count > 0) return;
        foreach (var period in Periods) Tabs.Items.Add(new SelectorBarItem { Text = period.Name });
        SelectedPeriod = _selected;
    }

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (sender.SelectedItem is null) return;
        _selected = sender.Items.IndexOf(sender.SelectedItem);
        var period = Periods[_selected];
        Cards.ItemsSource = period.Stats;
        Visitors.Description = period.Name;
        Visitors.Data = period.Visitors;
        Sources.Data = period.Sources;
        PageList.Children.Clear();
        double most = period.Pages.Max(page => page.Value);
        foreach (var page in period.Pages) PageList.Children.Add(Share(page.Label, string.Format(Words.Views, page.Value), page.Value / most));
    }

    private void OnCard(ItemsRepeater sender, ItemsRepeaterElementPreparedEventArgs args)
    {
        var card = (FrameworkElement)args.Element;
        string words = string.Format(Words.Compared, Periods[_selected].Stats[args.Index].ChangeText);
        foreach (string name in new[] { "Good", "Bad" }) AutomationProperties.SetName((TextBlock)card.FindName(name), words);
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
        Grid.SetColumn(PagesBox, isNarrow ? 0 : 1);
        Grid.SetRow(PagesBox, isNarrow ? 1 : 0);
    }
}
