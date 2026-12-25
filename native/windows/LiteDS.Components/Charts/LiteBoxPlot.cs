using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How values are spread in each group. The box holds the middle half, the line in it is the median.</summary>
public sealed partial class LiteBoxPlot : LiteChart
{
    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteBoxPlot, IReadOnlyList<LiteBoxItem>>(nameof(Data), [], c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteBoxPlot() => Kit.Update();

    /// <summary>The groups.</summary>
    public IReadOnlyList<LiteBoxItem> Data { get => (IReadOnlyList<LiteBoxItem>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        double[] ticks = ChartMath.Ticks([.. Data.SelectMany(box => box.Outliers.Append(box.Lowest).Append(box.Highest))], fromZero: false);
        double X(int i) => (i + 0.5) / Data.Count;
        string List(double[] values) => string.Join(", ", values.Select(Write));
        var axes = new ChartAxes(ticks, Format, [.. Data.Select((box, i) => new AxisLabel(X(i), box.Label))]);
        ChartPoint[] points =
        [
            .. Data.Select((box, i) =>
            {
                ChartRow[] rows =
                [
                    new(Write(box.Highest), Words.Highest), new(Write(box.UpperQuarter), Words.UpperQuarter), new(Write(box.Median), Words.Median),
                    new(Write(box.LowerQuarter), Words.LowerQuarter), new(Write(box.Lowest), Words.Lowest),
                ];
                return new ChartPoint(X(i), axes.At(box.Highest), box.Label, box.Outliers.Length == 0 ? rows : [.. rows, new ChartRow(List(box.Outliers), Words.Outliers)]);
            }),
        ];
        yield return new ChartPlot(this, Tall(220), _ => points, ChartPicks.Across, (pen, active) =>
        {
            pen.Band(active, Data.Count);
            for (int i = 0; i < Data.Count; i++) DrawBox(pen, Data[i], X(i) * pen.Width, axes);
        }, axes);
        yield return Table([Words.Name, Words.Lowest, Words.LowerQuarter, Words.Median, Words.UpperQuarter, Words.Highest, Words.Outliers],
            Data.Select(box => (box.Label, (IReadOnlyList<string>)
            [
                Write(box.Lowest), Write(box.LowerQuarter), Write(box.Median), Write(box.UpperQuarter), Write(box.Highest), box.Outliers.Length == 0 ? "–" : List(box.Outliers),
            ])));
    }

    private void DrawBox(ChartPen pen, LiteBoxItem box, double x, ChartAxes axes)
    {
        var color = Kit.Series(0);
        double half = Math.Min(32, pen.Width / Data.Count * 0.6) / 2;
        double Y(double value) => axes.At(value) * pen.Height;
        void Across(double value, double reach, double width) => pen.Line(x - reach, Y(value), x + reach, Y(value), color, width);
        pen.Line(x, Y(box.Highest), x, Y(box.Lowest), color);
        Across(box.Highest, 6, 1);
        Across(box.Lowest, 6, 1);
        double top = Y(box.UpperQuarter), height = Y(box.LowerQuarter) - top;
        pen.Box(x - half, top, half * 2, height, Kit.Brush("LiteBg"), new CornerRadius(4));
        pen.Box(x - half, top, half * 2, height, color.Faded(0.2), new CornerRadius(4), color);
        Across(box.Median, half, 2);
        foreach (double value in box.Outliers) pen.Circle(new Point(x, Y(value)), 7, Kit.Brush("LiteBg"), color);
    }
}
