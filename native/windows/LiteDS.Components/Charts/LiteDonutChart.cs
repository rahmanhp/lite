using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>The parts of one whole, with the total in the middle and every part named beside it. Keep it to five parts and combine the rest into "Other".</summary>
public sealed partial class LiteDonutChart : LiteChart
{
    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteDonutChart, IReadOnlyList<LiteChartItem>>(nameof(Data), [], c => c.Changed());

    /// <summary>Identifies <see cref="CenterLabel"/>.</summary>
    public static readonly DependencyProperty CenterLabelProperty = Property<LiteDonutChart, string>(nameof(CenterLabel), null, c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteDonutChart() => Kit.Update();

    /// <summary>The parts, the largest first.</summary>
    public IReadOnlyList<LiteChartItem> Data { get => (IReadOnlyList<LiteChartItem>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    /// <summary>The words under the total in the middle. Null says "Total".</summary>
    public string? CenterLabel { get => (string?)GetValue(CenterLabelProperty); set => SetValue(CenterLabelProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        double total = Data.Sum(item => item.Value);
        double[] shares = [.. Data.Select(item => total == 0 ? 0 : item.Value / total)];
        double[] starts = [.. Enumerable.Range(0, Data.Count + 1).Select(i => shares[..i].Sum())];
        string[] percents = [.. shares.Select(LiteChartFormat.Percent.Write)];
        Point middle = new(0.5, 0.5);
        ChartPoint[] points =
        [
            .. Data.Select((item, i) =>
            {
                var at = ChartMath.Polar(middle, 0.42, (starts[i] + starts[i + 1]) / 2);
                return new ChartPoint(at.X, at.Y, item.Label, new ChartRow(Write(item.Value), percents[i]));
            }),
        ];
        var pick = ChartPicks.Mark(place =>
        {
            double turn = ChartMath.Turn(place, middle);
            if (ChartMath.Distance(place, middle) is < 0.28 or > 0.54) return null;
            int part = Enumerable.Range(0, Data.Count).FirstOrDefault(i => turn >= starts[i] && turn < starts[i + 1], -1);
            return part < 0 ? null : part;
        });
        var plot = new ChartPlot(this, 160, _ => points, pick, (pen, active) =>
        {
            Point center = new(pen.Width / 2, pen.Height / 2);
            for (int i = 0; i < Data.Count; i++)
            {
                pen.Opacity = active is null || active == i ? 1 : 0.4;
                pen.Ring(center, pen.Width * 0.42, starts[i], shares[i] < 1 ? Math.Max(0, shares[i] - 0.0057) : 1, pen.Width * 0.12, Kit.Series(i));
            }
            pen.Opacity = 1;
            var sum = Quiet(Kit.Text(Write(total), "ChatStrong", oneLine: true));
            sum.FontSize = 20;
            sum.LineHeight = 28;
            pen.Put(sum, center.X - ChartPen.WidthOf(sum) / 2, center.Y - 22);
            pen.Text(CenterLabel ?? Words.Total, center.X, center.Y + 6, 0.5, most: pen.Width * 0.6);
        }) { Width = 160 };
        yield return WithLegend(plot, Data.Select((item, i) => Kit.Series(i).Named(item.Label, percents[i])));
        yield return Table([Words.Name, Words.Value, "%"], Data.Select((item, i) => (item.Label, (IReadOnlyList<string>)[Write(item.Value), percents[i]])));
    }
}
