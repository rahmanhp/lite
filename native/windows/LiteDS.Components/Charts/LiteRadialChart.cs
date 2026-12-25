using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A few values against the same whole, each as its own ring. Keep it to four, the first one is outside.</summary>
public sealed partial class LiteRadialChart : LiteChart
{
    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteRadialChart, IReadOnlyList<LiteChartItem>>(nameof(Data), [], c => c.Changed());

    /// <summary>Identifies <see cref="Maximum"/>.</summary>
    public static readonly DependencyProperty MaximumProperty = Property<LiteRadialChart, double>(nameof(Maximum), 100d, c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteRadialChart() => Kit.Update();

    /// <summary>The rings from the outside in.</summary>
    public IReadOnlyList<LiteChartItem> Data { get => (IReadOnlyList<LiteChartItem>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    /// <summary>The value of a full ring.</summary>
    public double Maximum { get => (double)GetValue(MaximumProperty); set => SetValue(MaximumProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        static double Radius(int i) => 0.45 - i * 0.11;
        double Share(int i) => ChartMath.Share(Data[i].Value, 0, Maximum);
        Point middle = new(0.5, 0.5);
        ChartPoint[] points =
        [
            .. Data.Select((item, i) =>
            {
                var at = ChartMath.Polar(middle, Radius(i), Share(i));
                return new ChartPoint(at.X, at.Y, item.Label, new ChartRow(Write(item.Value)));
            }),
        ];
        var pick = ChartPicks.Mark(place =>
        {
            int ring = Enumerable.Range(0, Data.Count).FirstOrDefault(i => Math.Abs(Radius(i) - ChartMath.Distance(place, middle)) <= 0.055, -1);
            return ring < 0 ? null : ring;
        });
        var plot = new ChartPlot(this, 160, _ => points, pick, (pen, active) =>
        {
            Point center = new(pen.Width / 2, pen.Height / 2);
            for (int i = 0; i < Data.Count; i++)
            {
                pen.Opacity = active is null || active == i ? 1 : 0.4;
                pen.Ring(center, pen.Width * Radius(i), 0, 1, pen.Width * 0.07, Kit.Series(i).Faded(0.15));
                pen.Ring(center, pen.Width * Radius(i), 0, Share(i), pen.Width * 0.07, Kit.Series(i), isRound: true);
            }
        }) { Width = 160 };
        yield return WithLegend(plot, Data.Select((item, i) => Kit.Series(i).Named(item.Label, Write(item.Value))));
        yield return Table([Words.Name, Words.Value], Data.Select(item => (item.Label, (IReadOnlyList<string>)[Write(item.Value)])));
    }
}
