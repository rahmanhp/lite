using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How many people are left at every step, and where most of them stop. The largest step comes first.</summary>
public sealed partial class LiteFunnelChart : LiteChart
{
    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteFunnelChart, IReadOnlyList<LiteChartItem>>(nameof(Data), [], c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteFunnelChart() => Kit.Update();

    /// <summary>The steps in their order.</summary>
    public IReadOnlyList<LiteChartItem> Data { get => (IReadOnlyList<LiteChartItem>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        const double tall = 46;
        double first = Data.Count > 0 && Data[0].Value > 0 ? Data[0].Value : 1;
        string OfAll(int i) => LiteChartFormat.Percent.Write(Data[i].Value / first);
        string OfPrevious(int i) => i > 0 && Data[i - 1].Value > 0 ? LiteChartFormat.Percent.Write(Data[i].Value / Data[i - 1].Value) : "–";
        ChartPoint[] points =
        [
            .. Data.Select((step, i) =>
            {
                ChartRow[] rows = [new(Write(step.Value)), new(OfAll(i), Words.OfAll)];
                return new ChartPoint(0.5, (i + 0.5) / Data.Count, step.Label, i == 0 ? rows : [.. rows, new ChartRow(OfPrevious(i), Words.OfPrevious)]);
            }),
        ];
        yield return new ChartPlot(this, Data.Count * tall, _ => points, ChartPicks.Down, (pen, active) =>
        {
            double side = (pen.Width - 16) / 4, half = pen.Width / 2 - side - 8;
            for (int i = 0; i < Data.Count; i++)
            {
                pen.Opacity = active is null || active == i ? 1 : 0.4;
                double y = i * tall, center = pen.Width / 2, top = Data[i].Value / first * half, bottom = Data[Math.Min(i + 1, Data.Count - 1)].Value / first * half;
                pen.Fill([new(center - top, y), new(center + top, y), new(center + bottom, y + tall - 2), new(center - bottom, y + tall - 2)], Kit.Series(0));
                pen.Text(Data[i].Label, 0, y + tall / 2 - 9, most: side);
                pen.Text(Write(Data[i].Value), pen.Width, y + tall / 2 - 17, 1, "LiteFg", isStrong: true, most: side);
                pen.Text(OfAll(i), pen.Width, y + tall / 2 - 1, 1, most: side);
            }
        });
        yield return Table([Words.Name, Words.Value, "% " + Words.OfAll, "% " + Words.OfPrevious],
            Data.Select((step, i) => (step.Label, (IReadOnlyList<string>)[Write(step.Value), OfAll(i), OfPrevious(i)])));
    }
}
