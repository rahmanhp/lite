using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Input;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using Windows.System;

namespace LiteDS.Components;

/// <summary>The colors of the charts.</summary>
internal static class ChartColors
{
    /// <summary>The colors of the series in their fixed order. Everything after the fifth is gray: combine it into "Other".</summary>
    public static Brush Series(this Kit kit, int index) => index switch
    {
        0 => kit.IsDark ? new SolidColorBrush(kit.Color("LiteBlue500")) : kit.Brush("LitePrimary"),
        _ => new SolidColorBrush(kit.Color(index switch { 1 => "LiteAmber400", 2 => "LiteCyan600", 3 => "LiteGreen400", 4 => "LiteRed600", _ => "LiteNeutral400" })),
    };

    public static Brush Tone(this Kit kit, LiteChartTone tone) => tone switch
    {
        LiteChartTone.Muted => kit.Brush("LiteFgSubtle"),
        LiteChartTone.Success => kit.Brush("LiteSuccess"),
        LiteChartTone.Warning => kit.Brush("LiteWarning"),
        LiteChartTone.Danger => kit.Brush("LiteDanger"),
        _ => kit.Series(0),
    };

    /// <summary>The same color, let through.</summary>
    public static Brush Faded(this Brush brush, double opacity) => new SolidColorBrush(((SolidColorBrush)brush).Color) { Opacity = opacity };

    public static LegendItem Named(this Brush color, string label, string? value = null) => new(label, color, value);
}

/// <summary>One line of the values of a point.</summary>
internal sealed record ChartRow(string Value, string? Label = null, Brush? Color = null);

/// <summary>A mark or a place on the axis that can be read: where its values show (from 0 to 1), and what they say.</summary>
internal sealed record ChartPoint(double X, double Y, string Label, params ChartRow[] Rows)
{
    public string Text => Label + ": " + string.Join(", ", Rows.Select(row => row.Label is null ? row.Value : $"{row.Label} {row.Value}"));
}

/// <summary>A name under the axis. <c>At</c> is from 0 to 1.</summary>
internal sealed record AxisLabel(double At, string Text);

/// <summary>
/// The numbers on the left and the names under a plot. Names that do not fit are left out when the axis is thin, for points in time;
/// otherwise they are cut short.
/// </summary>
internal sealed record ChartAxes(double[] Ticks, LiteChartFormat Format, IReadOnlyList<AxisLabel> Across, bool IsThin = false)
{
    public double At(double value) => 1 - ChartMath.Part(value, Ticks);

    public string[] Numbers { get; } = Write(Ticks, Format);

    /// <summary>Shorter from 10,000 up, so the numbers stay narrow.</summary>
    public static string[] Write(double[] ticks, LiteChartFormat format)
    {
        bool isLong = ticks.Any(tick => Math.Abs(tick) >= 10_000);
        return [.. ticks.Select(tick => isLong ? format.Short(tick) : format.Write(tick))];
    }
}

/// <summary>Finds the point at a place in a plot of this size, in pixels.</summary>
internal delegate int? ChartPick(IReadOnlyList<ChartPoint> points, Point place, Size size);

internal static class ChartPicks
{
    /// <summary>The nearest place across.</summary>
    public static int? Across(IReadOnlyList<ChartPoint> points, Point place, Size size) => Nearest(points, point => Math.Abs(point.X * size.Width - place.X));

    /// <summary>The nearest place down.</summary>
    public static int? Down(IReadOnlyList<ChartPoint> points, Point place, Size size) => Nearest(points, point => Math.Abs(point.Y * size.Height - place.Y));

    /// <summary>The nearest dot, when it is close.</summary>
    public static int? Near(IReadOnlyList<ChartPoint> points, Point place, Size size)
    {
        double Away(ChartPoint point) => ChartMath.Distance(new Point(point.X * size.Width, point.Y * size.Height), place);
        return Nearest(points, Away) is { } index && Away(points[index]) <= 32 ? index : null;
    }

    /// <summary>The mark that is there. The place is from 0 to 1.</summary>
    public static ChartPick Mark(Func<Point, int?> at) => (_, place, size) => at(new Point(place.X / size.Width, place.Y / size.Height));

    private static int? Nearest(IReadOnlyList<ChartPoint> points, Func<ChartPoint, double> away) =>
        points.Count == 0 ? null : Enumerable.Range(0, points.Count).MinBy(i => away(points[i]));
}

/// <summary>
/// The plot. The mouse, a tap or the arrow keys show the values of a point; Escape hides them. Narrator says every point with the arrow
/// keys and has all of them in the full description. Time and numbers run from left to right in every language.
/// </summary>
internal sealed partial class ChartPlot : UserControl
{
    private const double AxisGap = 12, LabelRoom = 24, TopRoom = 6;

    private readonly Kit _kit;
    private readonly Canvas _canvas = new() { Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent) };
    private readonly Func<Size, IReadOnlyList<ChartPoint>> _read;
    private readonly ChartPick _pick;
    private readonly ChartAxes? _axes;
    private readonly int _step;
    private readonly Action<ChartPen, int?> _draw;
    private IReadOnlyList<ChartPoint> _points;
    private Rect _area;
    private int? _active;

    /// <param name="chart">The chart the plot belongs to.</param>
    /// <param name="height">The height without the names under the axis.</param>
    /// <param name="points">What can be read, for a size of the plot.</param>
    /// <param name="pick">What the mouse or a finger points at.</param>
    /// <param name="draw">Draws the marks; it gets the point that is active.</param>
    /// <param name="axes">Without it the plot has the whole width.</param>
    /// <param name="step">How many points the up and down keys move, for a grid.</param>
    public ChartPlot(LiteChart chart, double height, Func<Size, IReadOnlyList<ChartPoint>> points, ChartPick pick, Action<ChartPen, int?> draw, ChartAxes? axes = null, int step = 1)
    {
        _kit = chart.Kit;
        _read = points;
        _points = points(new Size(360, height));
        _pick = pick;
        _draw = draw;
        _axes = axes;
        _step = step;
        Height = axes is null ? height : height + TopRoom + LabelRoom;
        FlowDirection = FlowDirection.LeftToRight;
        IsTabStop = _points.Count > 0;
        UseSystemFocusVisuals = true;
        Content = _canvas;
        Canvas.SetZIndex(this, 1);
        AutomationProperties.SetName(this, chart.Title);
        AutomationProperties.SetLocalizedControlType(this, LiteChart.Words.Chart);
        AutomationProperties.SetFullDescription(this, string.Join("; ", _points.Select(point => point.Text)));
        _kit.Keep(this);

        SizeChanged += (_, _) => Draw();
        PointerMoved += (_, e) =>
        {
            if (e.Pointer.PointerDeviceType != PointerDeviceType.Touch) Activate(At(e.GetCurrentPoint(_canvas).Position));
        };
        PointerExited += (_, e) =>
        {
            if (e.Pointer.PointerDeviceType != PointerDeviceType.Touch) Activate(null);
        };
        Tapped += (_, e) =>
        {
            if (e.PointerDeviceType != PointerDeviceType.Touch) return;
            int? next = At(e.GetPosition(_canvas));
            Activate(next == _active ? null : next);
        };
        LostFocus += (_, _) => Activate(null);
        KeyDown += OnKeyDown;
    }

    private void OnKeyDown(object sender, KeyRoutedEventArgs e)
    {
        int move = e.Key switch { VirtualKey.Right => 1, VirtualKey.Left => -1, VirtualKey.Down => _step, VirtualKey.Up => -_step, _ => 0 };
        if (e.Key == VirtualKey.Escape && _active is not null)
        {
            Activate(null);
            e.Handled = true;
        }
        if (move == 0) return;
        e.Handled = true;
        int next = _active is { } active ? active + move : 0;
        if (next < 0 || next >= _points.Count) return;
        Activate(next);
        this.Announce(_points[next].Text);
    }

    private int? At(Point place)
    {
        place = new Point(place.X - _area.X, place.Y - _area.Y);
        bool isInside = _area.Width > 0 && place.X >= 0 && place.Y >= 0 && place.X < _area.Width && place.Y < _area.Height;
        return isInside ? _pick(_points, place, new Size(_area.Width, _area.Height)) : null;
    }

    /// <summary>Shows the values of a point, or none.</summary>
    internal void Activate(int? index)
    {
        if (index == _active) return;
        _active = index;
        Draw();
    }

    private void Draw()
    {
        if (ActualWidth <= 0 || ActualHeight <= 0) return;
        _canvas.Children.Clear();
        var numbers = _axes?.Numbers.Select(number => _kit.Text(number, "ChatCaption", oneLine: true)).ToList() ?? [];
        double left = numbers.Count == 0 ? 0 : numbers.Max(ChartPen.WidthOf) + AxisGap;
        double top = _axes is null ? 0 : TopRoom;
        _area = new Rect(left, top, Math.Max(1, ActualWidth - left), Math.Max(1, ActualHeight - top - (_axes is null ? 0 : LabelRoom)));
        _points = _read(new Size(_area.Width, _area.Height));
        if (_active >= _points.Count) _active = null;
        var pen = new ChartPen(_kit, _canvas, _area);
        if (_axes is not null) DrawAxes(pen, _axes, numbers);
        _draw(pen, _active);
        if (_active is { } active) DrawValues(_points[active]);
    }

    private void DrawAxes(ChartPen pen, ChartAxes axes, List<TextBlock> numbers)
    {
        for (int i = 0; i < axes.Ticks.Length; i++)
        {
            double y = axes.At(axes.Ticks[i]) * pen.Height;
            pen.Line(0, y, pen.Width, y, _kit.Brush(axes.Ticks[i] == 0 ? "LiteLineStrong" : "LiteLine"));
            pen.Put(numbers[i], -AxisGap - ChartPen.WidthOf(numbers[i]), y - 8);
        }
        if (axes.Across.Count == 0) return;
        var names = axes.Across.Select(name => _kit.Text(name.Text, "ChatCaption", oneLine: true)).ToList();
        double one = pen.Width / names.Count, widest = names.Max(ChartPen.WidthOf) + 8;
        int every = (int)Math.Ceiling(names.Count / 7d);
        while (axes.IsThin && every < names.Count && one * every < widest) every++;
        for (int i = 0; i < names.Count; i += every)
        {
            double width = Math.Min(ChartPen.WidthOf(names[i]), one * every);
            names[i].MaxWidth = width;
            pen.Put(names[i], Math.Clamp(axes.Across[i].At * pen.Width - width / 2, 0, Math.Max(0, pen.Width - width)), pen.Height + 8);
        }
    }

    private void DrawValues(ChartPoint point)
    {
        var lines = Kit.Column(2, _kit.Text(point.Label, "ChatCaption", oneLine: true));
        foreach (var row in point.Rows)
        {
            var value = _kit.Text(row.Value, "ChatCaption", "LiteFg", oneLine: true);
            value.FontWeight = FontWeights.SemiBold;
            lines.Children.Add(Kit.Row(8,
                row.Color is null ? null : new Rectangle { Width = 10, Height = 2, RadiusX = 1, RadiusY = 1, Fill = row.Color, VerticalAlignment = VerticalAlignment.Center },
                value, row.Label is null ? null : _kit.Text(row.Label, "ChatCaption", oneLine: true)));
        }
        var box = _kit.Card(lines, 0);
        box.Padding = new Thickness(10, 8, 10, 8);
        box.BorderBrush = _kit.Brush("LiteLineStrong");
        box.IsHitTestVisible = false;
        box.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
        var size = box.DesiredSize;
        double y = point.Y * _area.Height;
        double x = point.X * _area.Width - size.Width * (point.X < 0.3 ? 0 : point.X > 0.7 ? 1 : 0.5);
        Canvas.SetLeft(box, _area.X + x);
        Canvas.SetTop(box, _area.Y + (point.Y < 0.12 ? y + 12 : y - 12 - size.Height));
        _canvas.Children.Add(box);
    }
}

/// <summary>Draws on the plot. Places are in pixels from the top left of the area inside the axes.</summary>
internal sealed class ChartPen(Kit kit, Canvas canvas, Rect area)
{
    public double Width => area.Width;

    public double Height => area.Height;

    /// <summary>For the marks that follow: fainter while another one is active.</summary>
    public double Opacity { get; set; } = 1;

    public static double WidthOf(TextBlock text)
    {
        text.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
        return Math.Ceiling(text.DesiredSize.Width);
    }

    public void Put(FrameworkElement element, double x, double y)
    {
        element.Opacity = Opacity;
        Canvas.SetLeft(element, area.X + x);
        Canvas.SetTop(element, area.Y + y);
        canvas.Children.Add(element);
    }

    public void Line(double x1, double y1, double x2, double y2, Brush color, double width = 1, bool isRound = false)
    {
        var cap = isRound ? PenLineCap.Round : PenLineCap.Flat;
        Put(new Line { X1 = x1, Y1 = y1, X2 = x2, Y2 = y2, Stroke = color, StrokeThickness = width, StrokeStartLineCap = cap, StrokeEndLineCap = cap }, 0, 0);
    }

    public void Trend(IEnumerable<Point> points, Brush color, double width = 2, bool isClosed = false)
    {
        var list = Points(points);
        Shape shape = isClosed ? new Polygon { Points = list } : new Polyline { Points = list, StrokeStartLineCap = PenLineCap.Round, StrokeEndLineCap = PenLineCap.Round };
        shape.Stroke = color;
        shape.StrokeThickness = width;
        shape.StrokeLineJoin = PenLineJoin.Round;
        Put(shape, 0, 0);
    }

    public void Fill(IEnumerable<Point> points, Brush color) => Put(new Polygon { Points = Points(points), Fill = color }, 0, 0);

    /// <summary>A box; with <paramref name="stroke"/> its line is inside.</summary>
    public void Box(double x, double y, double width, double height, Brush? color, CornerRadius radius = default, Brush? stroke = null, double line = 1)
    {
        if (width <= 0 || height <= 0) return;
        Put(new Border { Width = width, Height = height, Background = color, CornerRadius = radius, BorderBrush = stroke, BorderThickness = new Thickness(stroke is null ? 0 : line) }, x, y);
    }

    public void Circle(Point center, double size, Brush? color, Brush? stroke = null, double width = 1) =>
        Put(new Ellipse { Width = size, Height = size, Fill = color, Stroke = stroke, StrokeThickness = stroke is null ? 0 : width }, center.X - size / 2, center.Y - size / 2);

    /// <summary>A dot with a ring in the color of the card, so it stands out on lines.</summary>
    public void Dot(Point center, Brush color, double size = 8) => Circle(center, size + 4, color, kit.Brush("LiteBg"), 2);

    /// <summary>The column behind the active place.</summary>
    public void Band(int? active, int count)
    {
        if (active is { } index) Box(Width / count * index, 0, Width / count, Height, kit.Brush("LiteMuted"), new CornerRadius(4));
    }

    /// <summary>A bar between two parts of the height, counted from the bottom. Only the end at <paramref name="to"/> is round.</summary>
    public void Bar(double center, double width, double from, double to, Brush color, bool isRound = true)
    {
        double start = Height * (1 - from), end = Height * (1 - to), height = Math.Abs(end - start);
        double radius = isRound ? Math.Min(4, Math.Min(width / 2, height)) : 0;
        Box(center - width / 2, Math.Min(start, end), width, height, color, end < start ? new CornerRadius(radius, radius, 0, 0) : new CornerRadius(0, 0, radius, radius));
    }

    /// <summary>An arc from <paramref name="start"/> for <paramref name="share"/> of a full turn; 0 is the top.</summary>
    public void Ring(Point center, double radius, double start, double share, double width, Brush color, bool isRound = false)
    {
        if (share <= 0) return;
        if (share >= 1)
        {
            Circle(center, radius * 2 + width, null, color, width);
            return;
        }
        var figure = new PathFigure { StartPoint = ChartMath.Polar(center, radius, start), IsClosed = false };
        figure.Segments.Add(new ArcSegment
        {
            Point = ChartMath.Polar(center, radius, start + share),
            Size = new Size(radius, radius),
            IsLargeArc = share > 0.5,
            SweepDirection = SweepDirection.Clockwise,
        });
        var cap = isRound ? PenLineCap.Round : PenLineCap.Flat;
        Path(figure, stroke: color, width: width, cap: cap);
    }

    public void Path(PathFigure figure, Brush? fill = null, Brush? stroke = null, double width = 0, PenLineCap cap = PenLineCap.Flat)
    {
        var shape = new PathGeometry();
        shape.Figures.Add(figure);
        Put(new Microsoft.UI.Xaml.Shapes.Path { Data = shape, Fill = fill, Stroke = stroke, StrokeThickness = width, StrokeStartLineCap = cap, StrokeEndLineCap = cap }, 0, 0);
    }

    /// <summary>One line of text. <paramref name="anchor"/> is the part of its width that lies left of <paramref name="x"/>.</summary>
    /// <returns>The width it got.</returns>
    public double Text(string text, double x, double y, double anchor = 0, string? color = null, bool isStrong = false, double most = double.PositiveInfinity)
    {
        var block = kit.Text(text, "ChatCaption", color, oneLine: true);
        if (isStrong) block.FontWeight = FontWeights.SemiBold;
        double width = Math.Min(WidthOf(block), Math.Max(0, most));
        block.MaxWidth = width;
        Put(block, x - width * anchor, y);
        return width;
    }

    private static PointCollection Points(IEnumerable<Point> points)
    {
        var list = new PointCollection();
        foreach (var point in points) list.Add(point);
        return list;
    }
}

/// <summary>A round plot with its legend beside it, or under it where that does not fit.</summary>
internal sealed partial class ChartSplitPanel : Panel
{
    private const double Gap = 24, LegendWidth = 112;

    private static bool IsWide(double width, double plot) => width >= plot + Gap + LegendWidth;

    protected override Size MeasureOverride(Size available)
    {
        Children[0].Measure(available);
        var plot = Children[0].DesiredSize;
        bool isWide = IsWide(available.Width, plot.Width) && !double.IsInfinity(available.Width);
        Children[1].Measure(new Size(isWide ? available.Width - plot.Width - Gap : available.Width, double.PositiveInfinity));
        var legend = Children[1].DesiredSize;
        return isWide ? new Size(available.Width, Math.Max(plot.Height, legend.Height)) : new Size(Math.Max(plot.Width, legend.Width), plot.Height + 16 + legend.Height);
    }

    protected override Size ArrangeOverride(Size final)
    {
        Size plot = Children[0].DesiredSize, legend = Children[1].DesiredSize;
        if (IsWide(final.Width, plot.Width))
        {
            Children[0].Arrange(new Rect(0, (final.Height - plot.Height) / 2, plot.Width, plot.Height));
            Children[1].Arrange(new Rect(plot.Width + Gap, (final.Height - legend.Height) / 2, final.Width - plot.Width - Gap, legend.Height));
        }
        else
        {
            Children[0].Arrange(new Rect((final.Width - plot.Width) / 2, 0, plot.Width, plot.Height));
            Children[1].Arrange(new Rect(0, plot.Height + 16, final.Width, legend.Height));
        }
        return final;
    }
}
