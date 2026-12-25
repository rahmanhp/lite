using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Lines over a light fill for a trend over time, with one series or a few.</summary>
public sealed partial class LiteAreaChart : LiteChart
{
    /// <summary>Identifies <see cref="Series"/>.</summary>
    public static readonly DependencyProperty SeriesProperty = Property<LiteAreaChart, IReadOnlyList<string>>(nameof(Series), [], c => c.Changed());

    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteAreaChart, IReadOnlyList<LiteChartValues>>(nameof(Data), [], c => c.Changed());

    /// <summary>Identifies <see cref="IsStacked"/>.</summary>
    public static readonly DependencyProperty IsStackedProperty = Property<LiteAreaChart, bool>(nameof(IsStacked), false, c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteAreaChart() => Kit.Update();

    /// <summary>The names of the series, in the order of the values.</summary>
    public IReadOnlyList<string> Series { get => (IReadOnlyList<string>)GetValue(SeriesProperty); set => SetValue(SeriesProperty, value); }

    /// <summary>One item per point in time.</summary>
    public IReadOnlyList<LiteChartValues> Data { get => (IReadOnlyList<LiteChartValues>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    /// <summary>Adds the series up, so the top line is the total.</summary>
    public bool IsStacked { get => (bool)GetValue(IsStackedProperty); set => SetValue(IsStackedProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        var values = new SeriesValues(this, Series, Data, IsStacked);
        var spans = values.Spans;
        double[] ticks = values.Ticks;
        double X(int i) => Data.Count > 1 ? (double)i / (Data.Count - 1) : 0.5;
        var axes = new ChartAxes(ticks, Format, [.. Data.Select((row, i) => new AxisLabel(X(i), row.Label))], IsThin: true);
        ChartPoint[] points = [.. Data.Select((row, i) => new ChartPoint(X(i), axes.At(spans[i].Select(span => span.To).Append(ticks[0]).Max()), row.Label, values.Rows(row)))];
        yield return new ChartPlot(this, Tall(180), _ => points, ChartPicks.Across, (pen, active) =>
        {
            Point Place(int i, double value) => new(X(i) * pen.Width, axes.At(value) * pen.Height);
            var all = Enumerable.Range(0, Data.Count);
            for (int s = 0; s < Series.Count && Data.Count > 0; s++)
            {
                // Fills on top of each other turn muddy, so only the first series has one when they are not stacked.
                if (IsStacked || s == 0)
                {
                    pen.Fill([.. all.Select(i => Place(i, spans[i][s].To)), .. all.Reverse().Select(i => Place(i, spans[i][s].From))], Kit.Series(s).Faded(IsStacked ? 0.25 : 0.1));
                }
                pen.Trend(all.Select(i => Place(i, spans[i][s].To)), Kit.Series(s));
            }
            if (active is not { } index) return;
            pen.Line(X(index) * pen.Width, 0, X(index) * pen.Width, pen.Height, Kit.Brush("LiteLineStrong"));
            for (int s = 0; s < Series.Count; s++) pen.Dot(Place(index, spans[index][s].To), Kit.Series(s));
        }, axes);
        yield return Legend(Series);
        yield return Table(values.Columns, values.Cells);
    }
}
