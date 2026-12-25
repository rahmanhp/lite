using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How a number got from its start to its end, one gain or loss at a time.</summary>
public sealed partial class LiteWaterfallChart : LiteChart
{
    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteWaterfallChart, IReadOnlyList<LiteWaterfallStep>>(nameof(Data), [], c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteWaterfallChart() => Kit.Update();

    /// <summary>The steps in their order.</summary>
    public IReadOnlyList<LiteWaterfallStep> Data { get => (IReadOnlyList<LiteWaterfallStep>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        var steps = ChartMath.Waterfall(Data);
        double[] ticks = ChartMath.Ticks([.. steps.SelectMany(step => new[] { step.From, step.To })]);
        double X(int i) => (i + 0.5) / Data.Count;
        Brush Color(int i) => Data[i].IsTotal ? Kit.Series(0) : Kit.Brush(steps[i].To >= steps[i].From ? "LiteSuccess" : "LiteDanger");
        string Change(int i) => (!Data[i].IsTotal && steps[i].To > steps[i].From ? "+" : "") + Write(steps[i].To - steps[i].From);
        var axes = new ChartAxes(ticks, Format, [.. Data.Select((step, i) => new AxisLabel(X(i), step.Label))]);
        ChartPoint[] points =
        [
            .. Data.Select((step, i) =>
            {
                var change = new ChartRow(Change(i), Color: Color(i));
                return new ChartPoint(X(i), axes.At(Math.Max(steps[i].From, steps[i].To)), step.Label, step.IsTotal ? [change] : [change, new ChartRow(Write(steps[i].To), Words.Balance)]);
            }),
        ];
        yield return new ChartPlot(this, Tall(200), _ => points, ChartPicks.Across, (pen, active) =>
        {
            pen.Band(active, Data.Count);
            double width = Math.Min(24, pen.Width / Data.Count * 0.6);
            for (int i = 0; i < Data.Count; i++)
            {
                double y = axes.At(steps[i].To) * pen.Height;
                if (i < Data.Count - 1) pen.Line(X(i) * pen.Width, y, X(i + 1) * pen.Width, y, Kit.Brush("LiteFgSubtle"));
                pen.Bar(X(i) * pen.Width, width, ChartMath.Part(steps[i].From, ticks), ChartMath.Part(steps[i].To, ticks), Color(i));
            }
        }, axes);
        yield return Legend([Kit.Series(0).Named(Words.Total), Kit.Brush("LiteSuccess").Named(Words.Increase), Kit.Brush("LiteDanger").Named(Words.Decrease)]);
        yield return Table([Words.Name, Words.Value, Words.Balance], Data.Select((step, i) => (step.Label, (IReadOnlyList<string>)[Change(i), Write(steps[i].To)])));
    }
}
