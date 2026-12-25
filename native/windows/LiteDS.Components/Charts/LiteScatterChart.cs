using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One dot per item on two measures, to see if they move together and which items stand out. Keep it to three series.</summary>
public sealed partial class LiteScatterChart : LiteChart
{
    /// <summary>Identifies <see cref="Series"/>.</summary>
    public static readonly DependencyProperty SeriesProperty = Property<LiteScatterChart, IReadOnlyList<LiteScatterSeries>>(nameof(Series), [], c => c.Changed());

    /// <summary>Identifies <see cref="XLabel"/>.</summary>
    public static readonly DependencyProperty XLabelProperty = Property<LiteScatterChart, string>(nameof(XLabel), "", c => c.Changed());

    /// <summary>Identifies <see cref="YLabel"/>.</summary>
    public static readonly DependencyProperty YLabelProperty = Property<LiteScatterChart, string>(nameof(YLabel), "", c => c.Changed());

    /// <summary>Identifies <see cref="XFormat"/>.</summary>
    public static readonly DependencyProperty XFormatProperty = Property<LiteScatterChart, LiteChartFormat>(nameof(XFormat), LiteChartFormat.Number, c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteScatterChart() => Kit.Update();

    /// <summary>The dots, one series per color.</summary>
    public IReadOnlyList<LiteScatterSeries> Series { get => (IReadOnlyList<LiteScatterSeries>)GetValue(SeriesProperty); set => SetValue(SeriesProperty, value); }

    /// <summary>What the horizontal axis measures.</summary>
    public string XLabel { get => (string)GetValue(XLabelProperty); set => SetValue(XLabelProperty, value); }

    /// <summary>What the vertical axis measures.</summary>
    public string YLabel { get => (string)GetValue(YLabelProperty); set => SetValue(YLabelProperty, value); }

    /// <summary>How numbers on the horizontal axis are written. <c>Format</c> is for the vertical one.</summary>
    public LiteChartFormat XFormat { get => (LiteChartFormat)GetValue(XFormatProperty); set => SetValue(XFormatProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        var dots = Series.SelectMany((group, s) => group.Points.Select(dot => (Color: Kit.Series(s), Name: dot.Label ?? group.Name, dot.X, dot.Y))).ToList();
        double[] across = ChartMath.Ticks([.. dots.Select(dot => dot.X)], fromZero: false), ticks = ChartMath.Ticks([.. dots.Select(dot => dot.Y)], fromZero: false);
        string[] names = ChartAxes.Write(across, XFormat);
        var axes = new ChartAxes(ticks, Format, [.. across.Select((tick, i) => new AxisLabel(ChartMath.Part(tick, across), names[i]))]);
        ChartPoint[] points =
        [
            .. dots.Select(dot => new ChartPoint(ChartMath.Part(dot.X, across), axes.At(dot.Y), dot.Name, new ChartRow(XFormat.Write(dot.X), XLabel), new ChartRow(Write(dot.Y), YLabel))),
        ];
        var plot = new ChartPlot(this, Tall(220), _ => points, ChartPicks.Near, (pen, active) =>
        {
            Point Place(int i) => new(points[i].X * pen.Width, points[i].Y * pen.Height);
            for (int i = 0; i < dots.Count; i++)
            {
                if (i != active) pen.Dot(Place(i), dots[i].Color, 10);
            }
            if (active is { } index) pen.Dot(Place(index), dots[index].Color, 15);
        }, axes);
        var under = Quiet(Kit.Text(XLabel, "ChatCaption"));
        under.HorizontalAlignment = HorizontalAlignment.Right;
        var chart = Kit.Column(4, Quiet(Kit.Text(YLabel, "ChatCaption")), plot, under);
        Canvas.SetZIndex(chart, 1);
        yield return chart;
        yield return Legend([.. Series.Select(group => group.Name)]);
        yield return Table([Words.Name, XLabel, YLabel], dots.Select(dot => (dot.Name, (IReadOnlyList<string>)[XFormat.Write(dot.X), Write(dot.Y)])));
    }
}
