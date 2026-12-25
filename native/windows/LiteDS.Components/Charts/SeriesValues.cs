using System.Collections.Generic;
using System.Linq;

namespace LiteDS.Components;

/// <summary>What the area chart and the bar chart share.</summary>
internal sealed class SeriesValues(LiteChart chart, IReadOnlyList<string> series, IReadOnlyList<LiteChartValues> data, bool isStacked)
{
    private readonly bool _hasTotal = isStacked && series.Count > 1;

    public Span[][] Spans { get; } = [.. data.Select(row => ChartMath.Spans(series.Select((_, s) => row.Value(s)), isStacked))];

    public double[] Ticks => ChartMath.Ticks([.. Spans.SelectMany(row => row).SelectMany(span => new[] { span.From, span.To })]);

    public ChartRow[] Rows(LiteChartValues row)
    {
        var rows = series.Select((name, s) => new ChartRow(chart.Write(row.Value(s)), series.Count > 1 ? name : null, chart.Kit.Series(s)));
        return [.. _hasTotal ? rows.Append(new ChartRow(chart.Write(row.Values.Sum()), LiteChart.Words.Total)) : rows];
    }

    public IReadOnlyList<string> Columns => [LiteChart.Words.Name, .. series, .. _hasTotal ? [LiteChart.Words.Total] : Enumerable.Empty<string>()];

    public IEnumerable<(string, IReadOnlyList<string>)> Cells => data.Select(row => (row.Label, (IReadOnlyList<string>)[.. Rows(row).Select(cell => cell.Value)]));
}
