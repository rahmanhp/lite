using System;
using System.Collections.Generic;
using System.Linq;
using Windows.Foundation;

namespace LiteDS.Components;

/// <summary>Where a value starts and ends on the axis.</summary>
internal readonly record struct Span(double From, double To);

/// <summary>The sums behind the charts.</summary>
internal static class ChartMath
{
    public static readonly double[] HeatSteps = [0.1, 0.25, 0.45, 0.6, 1];

    /// <summary>Round, evenly spaced numbers that cover low to high: 0, 20, 40, 60.</summary>
    public static double[] NiceTicks(double low, double high, int count = 4)
    {
        if (!double.IsFinite(low) || !double.IsFinite(high)) return [0, 1];
        if (low == high) return low == 0 ? [0, 1] : NiceTicks(Math.Min(0, low), Math.Max(0, high), count);
        double rough = (high - low) / count;
        double power = Math.Pow(10, Math.Floor(Math.Log10(rough)));
        double step = new[] { 1, 2, 2.5, 5, 10 }.First(factor => factor == 10 || factor * power >= rough * 0.999) * power;
        int first = (int)Math.Floor(low / step + 1e-9), last = (int)Math.Ceiling(high / step - 1e-9);
        // Through a power of ten, so 3 × 0.1 is 0.3.
        double digits = Math.Pow(10, Math.Max(0, 2 - Math.Floor(Math.Log10(step))));
        return [.. Enumerable.Range(first, last - first + 1).Select(i => Math.Round(i * step * digits) / digits)];
    }

    /// <summary>Ticks that cover the values and, unless <paramref name="fromZero"/> is off, zero.</summary>
    public static double[] Ticks(IReadOnlyCollection<double> values, bool fromZero = true) =>
        values.Count == 0 ? [0, 1]
        : fromZero ? NiceTicks(Math.Min(0, values.Min()), Math.Max(0, values.Max()))
        : NiceTicks(values.Min(), values.Max());

    /// <summary>Where a value sits between two ends: 0 at low, 1 at high.</summary>
    public static double Part(double value, double low, double high) => high == low ? 0 : (value - low) / (high - low);

    public static double Part(double value, double[] ticks) => Part(value, ticks[0], ticks[^1]);

    /// <summary>The same, but never outside.</summary>
    public static double Share(double value, double low, double high) => Math.Clamp(Part(value, low, high), 0, 1);

    /// <summary>A point on a circle; 0 is the top and a full turn is 1.</summary>
    public static Point Polar(Point center, double radius, double turn) =>
        new(center.X + radius * Math.Sin(turn * Math.Tau), center.Y - radius * Math.Cos(turn * Math.Tau));

    /// <summary>The part of a full turn, from the top, at which a place lies.</summary>
    public static double Turn(Point place, Point center)
    {
        double turn = Math.Atan2(place.X - center.X, center.Y - place.Y) / Math.Tau;
        return turn < 0 ? turn + 1 : turn;
    }

    public static double Distance(Point a, Point b) => Math.Sqrt((a.X - b.X) * (a.X - b.X) + (a.Y - b.Y) * (a.Y - b.Y));

    /// <summary>Where every value starts and ends: from zero, or on top of the values before it. Values below zero stack down.</summary>
    public static Span[] Spans(IEnumerable<double> values, bool isStacked)
    {
        double up = 0, down = 0;
        return
        [
            .. values.Select(value =>
            {
                if (!isStacked) return new Span(0, value);
                double from = value < 0 ? down : up;
                if (value < 0) down += value;
                else up += value;
                return new Span(from, from + value);
            }),
        ];
    }

    /// <summary>From where to where each step goes.</summary>
    public static Span[] Waterfall(IEnumerable<LiteWaterfallStep> steps)
    {
        double balance = 0;
        return
        [
            .. steps.Select(step =>
            {
                double from = step.IsTotal ? 0 : balance;
                balance = step.IsTotal ? step.Value ?? balance : balance + (step.Value ?? 0);
                return new Span(from, balance);
            }),
        ];
    }

    /// <summary>Which of the five steps of color a value gets.</summary>
    public static int HeatStep(double value, double low, double high) => Math.Min(HeatSteps.Length - 1, (int)(Part(value, low, high) * HeatSteps.Length));

    /// <summary>Lays the values, the largest first, out in rows that keep each tile close to a square.</summary>
    public static List<Rect> Treemap(IReadOnlyList<double> values, Size size)
    {
        var tiles = new List<Rect>();
        double total = values.Sum();
        if (total <= 0 || size.Width <= 0 || size.Height <= 0) return tiles;
        double[] areas = [.. values.Select(value => value / total * size.Width * size.Height)];
        double x = 0, y = 0, width = size.Width, height = size.Height;
        while (tiles.Count < areas.Length)
        {
            double[] rest = areas[tiles.Count..];
            double side = Math.Max(Math.Min(width, height), 0.001);
            // The least square tile when the first items share the short side.
            double Worst(int items)
            {
                double deep = rest.Take(items).Sum() / side;
                return rest.Take(items).Max(area => Math.Max(deep * deep / area, area / (deep * deep)));
            }
            int count = 1;
            while (count < rest.Length && Worst(count + 1) <= Worst(count)) count++;
            double depth = rest.Take(count).Sum() / side, along = 0;
            bool isWide = width >= height;
            foreach (double area in rest.Take(count))
            {
                double length = area / depth;
                tiles.Add(isWide ? new Rect(x, y + along, depth, length) : new Rect(x + along, y, length, depth));
                along += length;
            }
            if (isWide)
            {
                x += depth;
                width = Math.Max(0, width - depth);
            }
            else
            {
                y += depth;
                height = Math.Max(0, height - depth);
            }
        }
        return tiles;
    }
}

/// <summary>Blocks in columns with the flows between them, from 0 to 1.</summary>
internal sealed class SankeyLayout
{
    /// <summary>The width of a block and the space between two.</summary>
    private const double Width = 0.025, Gap = 0.07;

    public SankeyLayout(IReadOnlyList<LiteChartFlow> links)
    {
        if (links.Count == 0) return;
        List<string> names = [.. links.SelectMany(link => new[] { link.From, link.To }).Distinct()];
        var depth = names.ToDictionary(name => name, _ => 0);
        // Each pass moves targets one column past their sources; a loop in the data can't go on for ever.
        foreach (string _ in names)
        {
            foreach (var link in links.Where(link => link.From != link.To))
            {
                depth[link.To] = Math.Min(names.Count - 1, Math.Max(depth[link.To], depth[link.From] + 1));
            }
        }
        List<List<string>> columns = [.. names.GroupBy(name => depth[name]).OrderBy(column => column.Key).Select(column => column.ToList())];
        double Total(string name) => Math.Max(links.Where(link => link.From == name).Sum(link => link.Value), links.Where(link => link.To == name).Sum(link => link.Value));
        double Sum(List<string> column) => column.Sum(Total) is var sum and > 0 ? sum : 1;
        double scale = columns.Min(column => (1 - Gap * (column.Count - 1)) / Sum(column));
        for (int c = 0; c < columns.Count; c++)
        {
            double y = (1 - columns[c].Sum(Total) * scale - Gap * (columns[c].Count - 1)) / 2;
            double x = columns.Count > 1 ? (double)c / (columns.Count - 1) * (1 - Width) : 0;
            foreach (string name in columns[c])
            {
                Nodes.Add(new Node(name, Total(name), x, y, Width, Total(name) * scale, c > 0 && c == columns.Count - 1));
                y += Total(name) * scale + Gap;
            }
        }
        int Place(string name) => Nodes.FindIndex(node => node.Name == name);
        // Flows leave and arrive in the order of the blocks at their other end, so they cross as little as possible.
        double Offset(int i, Func<LiteChartFlow, string> own, Func<LiteChartFlow, string> other)
        {
            var here = (Place(other(links[i])), i);
            double before = Enumerable.Range(0, links.Count)
                .Where(j => own(links[j]) == own(links[i]) && (Place(other(links[j])), j).CompareTo(here) < 0).Sum(j => links[j].Value);
            return Nodes[Place(own(links[i]))].Y + before * scale;
        }
        for (int i = 0; i < links.Count; i++)
        {
            Flows.Add(new Flow(links[i], Nodes[Place(links[i].From)].X + Width, Offset(i, link => link.From, link => link.To),
                Nodes[Place(links[i].To)].X, Offset(i, link => link.To, link => link.From), links[i].Value * scale));
        }
    }

    public List<Node> Nodes { get; } = [];

    public List<Flow> Flows { get; } = [];

    /// <summary>The block or the flow at a place. Flows count on after the blocks.</summary>
    public int? Mark(Point place)
    {
        // Blocks are thin, so they are easier to hit than they look.
        int node = Nodes.FindIndex(node => place.X >= node.X - 0.02 && place.X <= node.X + node.Width + 0.02 && place.Y >= node.Y && place.Y <= node.Y + node.Height);
        if (node >= 0) return node;
        int flow = Flows.FindLastIndex(flow =>
        {
            double way = (place.X - flow.X1) / (flow.X2 - flow.X1);
            double top = flow.Y1 + (flow.Y2 - flow.Y1) * Bend(way);
            return way is >= 0 and <= 1 && place.Y >= top && place.Y <= top + flow.Height;
        });
        return flow >= 0 ? Nodes.Count + flow : null;
    }

    /// <summary>How far down a flow is, for how far across it is.</summary>
    private static double Bend(double way)
    {
        // x(t) = 1.5t − 1.5t² + t³ and y(t) = 3t² − 2t³. A few halvings find t.
        double low = 0, high = 1;
        for (int i = 0; i < 12; i++)
        {
            double t = (low + high) / 2;
            if (1.5 * t - 1.5 * t * t + t * t * t < way) low = t;
            else high = t;
        }
        return 3 * low * low - 2 * low * low * low;
    }

    public sealed record Node(string Name, double Value, double X, double Y, double Width, double Height, bool IsLast);

    public sealed record Flow(LiteChartFlow Link, double X1, double Y1, double X2, double Y2, double Height);
}
