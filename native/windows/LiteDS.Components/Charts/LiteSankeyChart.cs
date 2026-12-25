using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How an amount splits and joins on its way, such as from traffic source to page to result.</summary>
public sealed partial class LiteSankeyChart : LiteChart
{
    /// <summary>Identifies <see cref="Flows"/>.</summary>
    public static readonly DependencyProperty FlowsProperty = Property<LiteSankeyChart, IReadOnlyList<LiteChartFlow>>(nameof(Flows), [], c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteSankeyChart() => Kit.Update();

    /// <summary>The amounts. Every name used in them becomes a block.</summary>
    public IReadOnlyList<LiteChartFlow> Flows { get => (IReadOnlyList<LiteChartFlow>)GetValue(FlowsProperty); set => SetValue(FlowsProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        var layout = new SankeyLayout(Flows);
        static string Name(LiteChartFlow flow) => $"{flow.From} → {flow.To}";
        ChartPoint[] points =
        [
            .. layout.Nodes.Select(node => new ChartPoint(node.X + node.Width / 2, node.Y + node.Height / 2, node.Name, new ChartRow(Write(node.Value)))),
            .. layout.Flows.Select(flow => new ChartPoint((flow.X1 + flow.X2) / 2, (flow.Y1 + flow.Y2 + flow.Height) / 2, Name(flow.Link), new ChartRow(Write(flow.Link.Value)))),
        ];
        // A block lights up its flows, a flow lights up only itself.
        bool IsLit(int i, int? active)
        {
            if (active is not { } index) return false;
            if (index >= layout.Nodes.Count) return index - layout.Nodes.Count == i;
            string name = layout.Nodes[index].Name;
            return layout.Flows[i].Link.From == name || layout.Flows[i].Link.To == name;
        }
        yield return new ChartPlot(this, Tall(240), _ => points, ChartPicks.Mark(layout.Mark), (pen, active) =>
        {
            for (int i = 0; i < layout.Flows.Count; i++)
            {
                var flow = layout.Flows[i];
                double x1 = flow.X1 * pen.Width, x2 = flow.X2 * pen.Width, y1 = flow.Y1 * pen.Height, y2 = flow.Y2 * pen.Height, height = flow.Height * pen.Height, middle = (x1 + x2) / 2;
                var ribbon = new PathFigure { StartPoint = new Point(x1, y1), IsClosed = true };
                ribbon.Segments.Add(new BezierSegment { Point1 = new Point(middle, y1), Point2 = new Point(middle, y2), Point3 = new Point(x2, y2) });
                ribbon.Segments.Add(new LineSegment { Point = new Point(x2, y2 + height) });
                ribbon.Segments.Add(new BezierSegment { Point1 = new Point(middle, y2 + height), Point2 = new Point(middle, y1 + height), Point3 = new Point(x1, y1 + height) });
                pen.Path(ribbon, Kit.Series(0).Faded(IsLit(i, active) ? 0.45 : 0.2));
            }
            foreach (var node in layout.Nodes)
            {
                double x = node.X * pen.Width, y = node.Y * pen.Height, width = node.Width * pen.Width, height = node.Height * pen.Height;
                pen.Box(x, y, width, height, Kit.Series(0), new CornerRadius(2));
                pen.Text(node.Name, node.IsLast ? x - 6 : x + width + 6, y + height / 2 - 8, node.IsLast ? 1 : 0, "LiteFg", isStrong: true);
            }
        });
        yield return Table([Words.Name, Words.Value], Flows.Select(flow => (Name(flow), (IReadOnlyList<string>)[Write(flow.Value)])));
    }
}
