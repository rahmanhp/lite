using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A grid where a darker cell is a higher number, to find busy hours or how groups come back over time.</summary>
public sealed partial class LiteHeatmap : LiteChart
{
    /// <summary>Identifies <see cref="Columns"/>.</summary>
    public static readonly DependencyProperty ColumnsProperty = Property<LiteHeatmap, IReadOnlyList<string>>(nameof(Columns), [], c => c.Changed());

    /// <summary>Identifies <see cref="Rows"/>.</summary>
    public static readonly DependencyProperty RowsProperty = Property<LiteHeatmap, IReadOnlyList<LiteHeatmapRow>>(nameof(Rows), [], c => c.Changed());

    /// <summary>Identifies <see cref="ShowsValues"/>.</summary>
    public static readonly DependencyProperty ShowsValuesProperty = Property<LiteHeatmap, bool>(nameof(ShowsValues), false, c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteHeatmap() => Kit.Update();

    /// <summary>The names across the top, such as hours.</summary>
    public IReadOnlyList<string> Columns { get => (IReadOnlyList<string>)GetValue(ColumnsProperty); set => SetValue(ColumnsProperty, value); }

    /// <summary>The rows from top to bottom.</summary>
    public IReadOnlyList<LiteHeatmapRow> Rows { get => (IReadOnlyList<LiteHeatmapRow>)GetValue(RowsProperty); set => SetValue(RowsProperty, value); }

    /// <summary>Writes the number in every cell. Use it with a few columns only.</summary>
    public bool ShowsValues { get => (bool)GetValue(ShowsValuesProperty); set => SetValue(ShowsValuesProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        double tall = ShowsValues ? 32 : 24;
        var cells = Rows.SelectMany((row, r) => Columns.Select((_, c) => (Row: r, Column: c, Value: row.Value(c)))).Where(cell => cell.Value is not null)
            .Select(cell => (cell.Row, cell.Column, Value: cell.Value!.Value)).ToList();
        ChartPoint[] points =
        [
            .. cells.Select(cell => new ChartPoint((cell.Column + 0.5) / Columns.Count, (cell.Row + 0.5) / Rows.Count,
                $"{Rows[cell.Row].Label}, {Columns[cell.Column]}", new ChartRow(Write(cell.Value)))),
        ];
        var pick = ChartPicks.Mark(place =>
        {
            int index = cells.FindIndex(cell => cell.Row == (int)(place.Y * Rows.Count) && cell.Column == (int)(place.X * Columns.Count));
            return index < 0 ? null : index;
        });
        var plot = new ChartPlot(this, Rows.Count * tall, _ => points, pick, (pen, active) =>
        {
            DrawColumns(pen);
            double low = cells.Count == 0 ? 0 : cells.Min(cell => cell.Value), high = cells.Count == 0 ? 0 : cells.Max(cell => cell.Value), wide = pen.Width / Math.Max(1, Columns.Count);
            for (int i = 0; i < cells.Count; i++)
            {
                var (row, column, value) = cells[i];
                int step = ChartMath.HeatStep(value, low, high);
                pen.Box(column * wide + 1, row * tall + 1, wide - 2, tall - 2, Kit.Brush("LitePrimary").Faded(ChartMath.HeatSteps[step]), new CornerRadius(4),
                    i == active ? Kit.Brush("LiteFg") : null, 2);
                if (ShowsValues) pen.Text(Write(value), (column + 0.5) * wide, row * tall + tall / 2 - 8, 0.5, step == ChartMath.HeatSteps.Length - 1 ? "LitePrimaryFg" : "LiteFg", most: wide - 4);
            }
        }, step: Math.Max(1, Columns.Count));
        // The names of the columns are drawn above the plot.
        plot.Margin = new Thickness(0, 22, 0, 0);
        var names = Kit.Column(0);
        names.VerticalAlignment = VerticalAlignment.Bottom;
        foreach (var row in Rows)
        {
            names.Children.Add(new Border { Height = tall, Child = Quiet(Kit.Text(row.Label, "ChatCaption", oneLine: true)) });
        }
        var map = Kit.Columns("Auto,*", 12, names, plot);
        Canvas.SetZIndex(map, 1);
        yield return map;
        var steps = Kit.Row(4, Quiet(Kit.Text(Words.Less, "ChatCaption")));
        foreach (double step in ChartMath.HeatSteps)
        {
            steps.Children.Add(new Border { Width = 12, Height = 12, CornerRadius = new CornerRadius(2), Background = Kit.Brush("LitePrimary").Faded(step), VerticalAlignment = VerticalAlignment.Center });
        }
        steps.Children.Add(Quiet(Kit.Text(Words.More, "ChatCaption")));
        steps.HorizontalAlignment = HorizontalAlignment.Right;
        yield return steps;
        yield return Table([Words.Name, .. Columns],
            Rows.Select(row => (row.Label, (IReadOnlyList<string>)[.. Columns.Select((_, c) => row.Value(c) is { } value ? Write(value) : "–")])));
    }

    /// <summary>The names over their columns. Only every second or third one when they do not all fit.</summary>
    private void DrawColumns(ChartPen pen)
    {
        if (Columns.Count == 0) return;
        double one = pen.Width / Columns.Count, widest = Columns.Max(name => ChartPen.WidthOf(Kit.Text(name, "ChatCaption", oneLine: true))) + 4;
        int every = Math.Clamp((int)Math.Ceiling(widest / one), 1, Columns.Count);
        for (int c = 0; c < Columns.Count; c += every) pen.Text(Columns[c], (c + 0.5) * one, -22, 0.5, most: one * every);
    }
}
