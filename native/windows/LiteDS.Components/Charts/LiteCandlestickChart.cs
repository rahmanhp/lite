using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>The open, high, low and close of a price per day. Days up are hollow, days down are filled.</summary>
public sealed partial class LiteCandlestickChart : LiteChart
{
    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteCandlestickChart, IReadOnlyList<LiteCandle>>(nameof(Data), [], c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteCandlestickChart() => Kit.Update();

    /// <summary>The days in their order.</summary>
    public IReadOnlyList<LiteCandle> Data { get => (IReadOnlyList<LiteCandle>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        double[] ticks = ChartMath.Ticks([.. Data.SelectMany(day => new[] { day.Low, day.High })], fromZero: false);
        double X(int i) => (i + 0.5) / Data.Count;
        var axes = new ChartAxes(ticks, Format, [.. Data.Select((day, i) => new AxisLabel(X(i), day.Label))], IsThin: true);
        ChartPoint[] points =
        [
            .. Data.Select((day, i) => new ChartPoint(X(i), axes.At(day.High), day.Label,
                new ChartRow(Write(day.Open), Words.Open), new ChartRow(Write(day.High), Words.High), new ChartRow(Write(day.Low), Words.Low), new ChartRow(Write(day.Close), Words.Close))),
        ];
        Brush up = Kit.Brush("LiteSuccess"), down = Kit.Brush("LiteDanger");
        yield return new ChartPlot(this, Tall(220), _ => points, ChartPicks.Across, (pen, active) =>
        {
            pen.Band(active, Data.Count);
            double width = Math.Min(12, pen.Width / Data.Count * 0.6);
            for (int i = 0; i < Data.Count; i++)
            {
                var day = Data[i];
                bool isUp = day.Close >= day.Open;
                double x = X(i) * pen.Width, top = axes.At(Math.Max(day.Open, day.Close)) * pen.Height;
                pen.Line(x, axes.At(day.High) * pen.Height, x, axes.At(day.Low) * pen.Height, isUp ? up : down);
                pen.Box(x - width / 2, top, width, Math.Max(2, axes.At(Math.Min(day.Open, day.Close)) * pen.Height - top), isUp ? Kit.Brush("LiteBg") : down, stroke: isUp ? up : down);
            }
        }, axes);
        yield return Legend([up.Named(Words.Up) with { IsHollow = true }, down.Named(Words.Down)]);
        yield return Table([Words.Name, Words.Open, Words.High, Words.Low, Words.Close],
            Data.Select(day => (day.Label, (IReadOnlyList<string>)[Write(day.Open), Write(day.High), Write(day.Low), Write(day.Close)])));
    }
}
