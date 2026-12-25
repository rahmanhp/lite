using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Bars to compare the values of a few places: side by side, or stacked to compare totals and their parts.</summary>
public sealed partial class LiteBarChart : LiteChart
{
    /// <summary>Identifies <see cref="Series"/>.</summary>
    public static readonly DependencyProperty SeriesProperty = Property<LiteBarChart, IReadOnlyList<string>>(nameof(Series), [], c => c.Changed());

    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteBarChart, IReadOnlyList<LiteChartValues>>(nameof(Data), [], c => c.Changed());

    /// <summary>Identifies <see cref="IsStacked"/>.</summary>
    public static readonly DependencyProperty IsStackedProperty = Property<LiteBarChart, bool>(nameof(IsStacked), false, c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteBarChart() => Kit.Update();

    /// <summary>The names of the series, in the order of the values.</summary>
    public IReadOnlyList<string> Series { get => (IReadOnlyList<string>)GetValue(SeriesProperty); set => SetValue(SeriesProperty, value); }

    /// <summary>One item per place.</summary>
    public IReadOnlyList<LiteChartValues> Data { get => (IReadOnlyList<LiteChartValues>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    /// <summary>Puts the bars of a place on top of each other.</summary>
    public bool IsStacked { get => (bool)GetValue(IsStackedProperty); set => SetValue(IsStackedProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        var values = new SeriesValues(this, Series, Data, IsStacked);
        var spans = values.Spans;
        double[] ticks = values.Ticks;
        double X(int i) => (i + 0.5) / Data.Count;
        var axes = new ChartAxes(ticks, Format, [.. Data.Select((row, i) => new AxisLabel(X(i), row.Label))]);
        ChartPoint[] points = [.. Data.Select((row, i) => new ChartPoint(X(i), axes.At(spans[i].Select(span => span.To).Append(0).Max()), row.Label, values.Rows(row)))];
        yield return new ChartPlot(this, Tall(180), _ => points, ChartPicks.Across, (pen, active) =>
        {
            pen.Band(active, Data.Count);
            for (int i = 0; i < Data.Count; i++) DrawBars(pen, spans[i], X(i) * pen.Width, ticks);
        }, axes);
        yield return Legend(Series);
        yield return Table(values.Columns, values.Cells);
    }

    private void DrawBars(ChartPen pen, Span[] spans, double center, double[] ticks)
    {
        const double gap = 2;
        int slots = IsStacked ? 1 : Math.Max(1, spans.Length);
        double width = Math.Min(24, (pen.Width / Data.Count * 0.75 - gap * (slots - 1)) / slots);
        double start = center - (width * slots + gap * (slots - 1)) / 2 + width / 2;
        for (int s = 0; s < spans.Length; s++)
        {
            var span = spans[s];
            if (span.From == span.To) continue;
            // Parts of a stack keep a small gap, and only the end of the stack is round.
            double lift = IsStacked && span.From != 0 ? gap / pen.Height * (span.To > span.From ? 1 : -1) : 0;
            bool isEnd = !IsStacked || (span.To > 0 ? span.To == spans.Max(other => other.To) : span.To == spans.Min(other => other.To));
            pen.Bar(start + (IsStacked ? 0 : s * (width + gap)), width, ChartMath.Part(span.From, ticks) + lift, ChartMath.Part(span.To, ticks), Kit.Series(s), isEnd);
        }
    }
}
