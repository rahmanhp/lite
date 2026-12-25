using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A few things scored on the same measures, to compare the shape of each. Keep it to three series and at least three measures.</summary>
public sealed partial class LiteRadarChart : LiteChart
{
    /// <summary>Identifies <see cref="Series"/>.</summary>
    public static readonly DependencyProperty SeriesProperty = Property<LiteRadarChart, IReadOnlyList<string>>(nameof(Series), [], c => c.Changed());

    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteRadarChart, IReadOnlyList<LiteChartValues>>(nameof(Data), [], c => c.Changed());

    /// <summary>Identifies <see cref="Maximum"/>.</summary>
    public static readonly DependencyProperty MaximumProperty = Property<LiteRadarChart, double>(nameof(Maximum), double.NaN, c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteRadarChart() => Kit.Update();

    /// <summary>The names of the series, in the order of the values.</summary>
    public IReadOnlyList<string> Series { get => (IReadOnlyList<string>)GetValue(SeriesProperty); set => SetValue(SeriesProperty, value); }

    /// <summary>One item per measure.</summary>
    public IReadOnlyList<LiteChartValues> Data { get => (IReadOnlyList<LiteChartValues>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    /// <summary>The value at the edge. Auto takes a round number above the highest value.</summary>
    public double Maximum { get => (double)GetValue(MaximumProperty); set => SetValue(MaximumProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        double top = double.IsNaN(Maximum) ? ChartMath.Ticks([.. Data.SelectMany(row => row.Values)])[^1] : Maximum;
        Point middle = new(0.5, 0.5);
        Point At(int i, double value) => ChartMath.Polar(middle, 0.4 * ChartMath.Share(value, 0, top), (double)i / Data.Count);
        ChartPoint[] points =
        [
            .. Data.Select((row, i) =>
            {
                var at = At(i, row.Values.Append(0).Max());
                return new ChartPoint(at.X, at.Y, row.Label, [.. Series.Select((name, s) => new ChartRow(Write(row.Value(s)), Series.Count > 1 ? name : null, Kit.Series(s)))]);
            }),
        ];
        // The measure whose direction is the nearest.
        var pick = ChartPicks.Mark(place => Data.Count == 0 ? null : (int)(ChartMath.Turn(place, middle) * Data.Count + 0.5) % Data.Count);
        yield return new ChartPlot(this, 260, _ => points, pick, (pen, active) =>
        {
            // Stays round in a narrow window.
            double size = Math.Min(pen.Width, pen.Height), left = (pen.Width - size) / 2, down = (pen.Height - size) / 2;
            Point Place(int i, double value) => At(i, value) is var at ? new Point(left + at.X * size, down + at.Y * size) : default;
            Point center = new(pen.Width / 2, pen.Height / 2);
            var all = Enumerable.Range(0, Data.Count);
            for (int ring = 1; ring <= 4; ring++) pen.Trend(all.Select(i => Place(i, top * ring / 4)), Kit.Brush("LiteLine"), 1, isClosed: true);
            foreach (int i in all) pen.Line(center.X, center.Y, Place(i, top).X, Place(i, top).Y, Kit.Brush(active == i ? "LiteFgMuted" : "LiteLine"));
            for (int s = 0; s < Series.Count; s++)
            {
                pen.Fill(all.Select(i => Place(i, Data[i].Value(s))), Kit.Series(s).Faded(0.1));
                pen.Trend(all.Select(i => Place(i, Data[i].Value(s))), Kit.Series(s), isClosed: true);
            }
            foreach (int i in all)
            {
                var corner = ChartMath.Polar(center, size * 0.44, (double)i / Data.Count);
                double side = (corner.X - center.X) / size, height = corner.Y < pen.Height * 0.3 ? 0.8 : corner.Y > pen.Height * 0.7 ? 0.1 : 0.5;
                pen.Text(Data[i].Label, corner.X, corner.Y - 16 * height, side > 0.05 ? 0 : side < -0.05 ? 1 : 0.5, active == i ? "LiteFg" : null);
            }
            if (active is not { } index) return;
            for (int s = 0; s < Series.Count; s++) pen.Dot(Place(index, Data[index].Value(s)), Kit.Series(s));
        }) { MaxWidth = 260 };
        if (Legend(Series) is FrameworkElement legend)
        {
            legend.HorizontalAlignment = HorizontalAlignment.Center;
            yield return legend;
        }
        yield return Table([Words.Name, .. Series], Data.Select(row => (row.Label, (IReadOnlyList<string>)[.. Series.Select((_, s) => Write(row.Value(s)))])));
    }
}
