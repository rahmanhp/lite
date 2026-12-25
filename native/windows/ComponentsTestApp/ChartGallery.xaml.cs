using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace ComponentsTestApp;

/// <summary>The charts in one theme.</summary>
public sealed partial class ChartGallery : UserControl
{
    public ChartGallery()
    {
        InitializeComponent();
        var dollars = LiteChartFormat.Currency("USD", 0);
        Visitors.Series = ["This year", "Last year"];
        Visitors.Data = ByMonth([4200, 5100, 4800, 6400, 7100, 8300], [3100, 3600, 3900, 4100, 4700, 5200]);
        Devices.Series = ["Phone", "Computer", "Tablet"];
        Devices.Data = ByMonth([2100, 2700, 2600, 3500, 4000, 4900], [1600, 1800, 1700, 2200, 2400, 2600], [500, 600, 500, 700, 700, 800]);
        Orders.Series = ["New", "Returning"];
        Orders.Data = ByMonth([42, 58, 51, 74, 66, 88], [31, 36, 44, 49, 57, 62]);
        Revenue.Series = ["Starter", "Team", "Business"];
        Revenue.Data = ByMonth([2400, 2600, 2900, 3100, 3300, 3600], [4100, 4600, 4800, 5600, 6100, 6900], [1800, 1800, 2700, 2700, 3600, 4500]);
        Revenue.Format = dollars;
        Profit.Series = ["Shop", "Online"];
        Profit.Data = [new("Q1", 12, 30), new("Q2", -8, 24), new("Q3", 6, -14)];

        Sources.Data = [new("Search", 4820), new("Direct", 2640), new("Social", 1580), new("Email", 960)];
        Storage.Format = LiteChartFormat.Percent;
        Storage.Data = [new("Photos", 0.82), new("Files", 0.56), new("Mail", 0.31)];
        Phones.Series = ["Phone A", "Phone B"];
        Phones.Data = [new("Camera", 9, 7), new("Battery", 6, 9), new("Screen", 8, 8), new("Speed", 9, 6), new("Price", 4, 8)];
        Speed.Zones = [new(50, LiteChartTone.Danger, "Slow"), new(80, LiteChartTone.Warning, "Fair"), new(100, LiteChartTone.Success, "Good")];
        double[] trend = [12, 15, 13, 18, 17, 22, 21, 26, 24, 31];
        Line.Data = Area.Data = Bars.Data = trend;
        Falling.Data = [.. trend.Reverse()];

        Ratings.XFormat = dollars;
        Ratings.Series =
        [
            new("Headphones", [new(39, 3.4), new(59, 3.8), new(89, 4.1), new(119, 4), new(149, 4.4), new(199, 4.6), new(249, 4.5)]),
            new("Speakers", [new(29, 3.1), new(49, 3.9), new(79, 3.6), new(99, 4.3), new(159, 4.1), new(219, 4.8)]),
        ];
        Cash.Format = dollars;
        Cash.Data = [new("Start", 24000, true), new("Sales", 18500), new("Refunds", -2600), new("Pay", -11200), new("Ads", -4300), new("End", IsTotal: true)];
        Shares.Format = LiteChartFormat.Currency("USD");
        Shares.Data =
        [
            new("2 Jun", 42.1, 43.4, 41.6, 43), new("3 Jun", 43, 44.2, 42.7, 43.9), new("4 Jun", 43.8, 44, 42.2, 42.6), new("5 Jun", 42.6, 43.1, 41.2, 41.5),
            new("6 Jun", 41.7, 43.6, 41.4, 43.3), new("9 Jun", 43.4, 45.1, 43.2, 44.8), new("10 Jun", 44.7, 46, 44.1, 45.7), new("11 Jun", 45.6, 45.9, 44, 44.3),
            new("12 Jun", 44.4, 46.4, 44.2, 46.1), new("13 Jun", 46, 47.2, 45.5, 46.9),
        ];
        Delivery.Data = [new("North", 1, 2, 3, 4, 6, 9), new("East", 2, 3, 5, 6, 8), new("South", 1, 2, 2.5, 3.5, 5, 7, 8), new("West", 3, 4, 6, 8, 10)];
        Checkout.Data = [new("Cart", 4200), new("Address", 2940), new("Payment", 2310), new("Order", 1890)];

        Hours.Columns = [.. Enumerable.Range(9, 10).Select(hour => $"{hour}")];
        Hours.Rows =
        [
            new("Mon", 12, 24, 38, 46, 41, 30, 28, 22, 18, 9), new("Tue", 14, 28, 42, 52, 44, 36, 30, 25, 16, 11), new("Wed", 10, 22, 35, 48, 47, 33, 26, 21, 19, 12),
            new("Thu", 16, 31, 45, 58, 51, 40, 35, 27, 20, 14), new("Fri", 18, 34, 49, 61, 55, 38, 31, 20, 12, 6),
        ];
        Return.Format = LiteChartFormat.Percent;
        Return.Columns = ["Month 1", "Month 2", "Month 3", "Month 4"];
        Return.Rows = [new("Jan", 0.62, 0.48, 0.41, 0.38), new("Feb", 0.65, 0.51, 0.44), new("Mar", 0.71, 0.58), new("Apr", 0.74)];
        Goals.Data = [new("New customers", 270, 250, 300, [150, 225]), new("Demos booked", 84, 110, 130, [60, 95]), new("Reviews", 46, 60, 80, [30, 55])];
        Spending.Format = dollars;
        Spending.Data =
        [
            new("Salaries", 48000), new("Hosting", 21000), new("Marketing", 17500), new("Office", 12000), new("Travel", 7400), new("Tools", 6100), new("Training", 3200), new("Other", 1900),
        ];
        Visits.Flows =
        [
            new("Search", "Home", 420), new("Search", "Pricing", 260), new("Social", "Home", 310), new("Email", "Pricing", 180),
            new("Home", "Sign-up", 240), new("Home", "Left", 490), new("Pricing", "Sign-up", 270), new("Pricing", "Left", 170),
        ];
    }

    private static LiteChartValues[] ByMonth(params double[][] series) =>
        [.. new[] { "Jan", "Feb", "Mar", "Apr", "May", "Jun" }.Select((month, i) => new LiteChartValues(month, [.. series.Select(values => values[i])]))];

    /// <summary>Opens the values of a point in some charts, for the picture. Gives one line per chart that does not say or draw what it should.</summary>
    internal List<string> Check()
    {
        var problems = new List<string>();
        void Point(FrameworkElement chart, int index, string text)
        {
            var plot = Plot(chart);
            string said = plot is null ? "nothing" : AutomationProperties.GetFullDescription(plot);
            if (!said.Split("; ").Contains(text)) problems.Add($"{RequestedTheme} charts: {chart.Name} says {said} instead of {text}");
            // The plot is internal to the package. This is what the mouse and the keys call.
            plot?.GetType().GetMethod("Activate", BindingFlags.Instance | BindingFlags.NonPublic)?.Invoke(plot, [index]);
        }
        Point(Visitors, 3, "Apr: This year 6,400, Last year 4,100");
        Point(Orders, 4, "May: New 66, Returning 57");
        Point(Phones, 1, "Battery: Phone A 6, Phone B 9");
        Point(Ratings, 3, "Headphones: Price $119, Rating 4");
        Point(Delivery, 3, "West: Highest 10, Upper quarter 8, Median 6, Lower quarter 4, Lowest 3");
        Point(Checkout, 2, "Payment: 2,310, of all 55%, of the step before 79%");
        Point(Hours, 23, "Wed, 12: 48");
        Point(Visits, 3, "Email: 180");
        Point(Spending, 1, "Hosting: 17.9% $21,000");
        return problems;
    }

    private static Control? Plot(DependencyObject root)
    {
        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
        {
            var child = VisualTreeHelper.GetChild(root, i);
            if (child is UserControl { IsTabStop: true } plot) return plot;
            if (Plot(child) is { } found) return found;
        }
        return null;
    }
}
