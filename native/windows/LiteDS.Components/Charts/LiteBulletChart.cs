using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A value against its target in one thin row, with ranges behind it, for a list of goals.</summary>
public sealed partial class LiteBulletChart : LiteChart
{
    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteBulletChart, IReadOnlyList<LiteBulletItem>>(nameof(Data), [], c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteBulletChart() => Kit.Update();

    /// <summary>The goals.</summary>
    public IReadOnlyList<LiteBulletItem> Data { get => (IReadOnlyList<LiteBulletItem>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    /// <summary>The end of the row and of every shade.</summary>
    internal static (double End, IReadOnlyList<double> Ends) Reach(LiteBulletItem item)
    {
        IReadOnlyList<double> ranges = item.Ranges ?? [];
        double end = item.Max ?? ranges.Append(item.Value).Append(item.Target ?? 0).Max();
        return (end, [.. ranges.Where(to => to < end), end]);
    }

    internal override IEnumerable<UIElement?> Build()
    {
        const double tall = 60;
        ChartPoint[] points =
        [
            .. Data.Select((item, i) =>
            {
                var value = new ChartRow(Write(item.Value), Color: Kit.Series(0));
                return new ChartPoint(ChartMath.Share(item.Value, 0, Reach(item).End), (i + 0.5) / Data.Count, item.Label,
                    item.Target is { } target ? [value, new ChartRow(Write(target), Words.Target)] : [value]);
            }),
        ];
        yield return new ChartPlot(this, Data.Count * tall, _ => points, ChartPicks.Down, (pen, _) =>
        {
            for (int i = 0; i < Data.Count; i++) DrawRow(pen, Data[i], i * tall + 9);
        });
        yield return Kit.Row(6, new Border { Width = 2, Height = 12, CornerRadius = new CornerRadius(1), Background = Kit.Brush("LiteFg"), VerticalAlignment = VerticalAlignment.Center },
            Quiet(Kit.Text(Words.Target, "ChatCaption")));
        yield return Table([Words.Name, Words.Value, Words.Target],
            Data.Select(item => (item.Label, (IReadOnlyList<string>)[Write(item.Value), item.Target is { } target ? Write(target) : "–"])));
    }

    private void DrawRow(ChartPen pen, LiteBulletItem item, double top)
    {
        double value = pen.Text(Write(item.Value), pen.Width, top, 1, "LiteFg", isStrong: true);
        pen.Text(item.Label, 0, top, most: pen.Width - value - 12);
        // The darkest shade is for the lowest range.
        string[] shades = ["LiteLineStrong", "LiteLine", "LiteMuted"];
        var (end, ends) = Reach(item);
        double X(double at) => ChartMath.Share(at, 0, end) * pen.Width;
        double y = top + 22;
        // The widest range first, so the shorter ones lie on top of it.
        for (int i = ends.Count - 1; i >= 0; i--) pen.Box(0, y, X(ends[i]), 20, Kit.Brush(shades[Math.Max(0, shades.Length - ends.Count + i)]), new CornerRadius(4));
        pen.Box(0, y + 6, X(item.Value), 8, Kit.Series(0), new CornerRadius(0, 4, 4, 0));
        if (item.Target is { } target) pen.Box(Math.Clamp(X(target) - 1, 0, pen.Width - 2), y + 2, 2, 16, Kit.Brush("LiteFg"), new CornerRadius(1));
    }
}
