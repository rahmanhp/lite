using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Input;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One step of a <see cref="LiteWorkflowCanvas"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Title">What people see.</param>
/// <param name="Details">The kind of step, or what it does now.</param>
/// <param name="Status">Its state.</param>
/// <param name="Glyph">An icon from Segoe Fluent Icons.</param>
/// <param name="Position">Its place on the canvas. Steps are laid out from the first to the last when it is null.</param>
public sealed record LiteWorkflowStep(
    string Id, string Title, string? Details = null, LiteWorkStatus Status = LiteWorkStatus.Pending, string? Glyph = null, Point? Position = null);

/// <summary>A line between two steps.</summary>
/// <param name="From">The id of the step before.</param>
/// <param name="To">The id of the step after.</param>
/// <param name="Label">A condition, such as "Approved".</param>
public sealed record LiteWorkflowLink(string From, string To, string? Label = null);

/// <summary>Where the steps of a <see cref="LiteWorkflowCanvas"/> go.</summary>
public enum LiteWorkflowDirection
{
    /// <summary>From top to bottom.</summary>
    Down,

    /// <summary>From left to right.</summary>
    Right,
}

/// <summary>The step a person moved, and its new place.</summary>
/// <param name="Id">The id of the step.</param>
/// <param name="Position">Its new place on the canvas.</param>
public sealed record LiteWorkflowMove(string Id, Point Position);

/// <summary>
/// The steps of an automation and how they connect. The line into a running step moves, and finished lines turn green. Drag or
/// scroll to look around, pinch or Ctrl and the wheel to zoom. Give it a height.
/// </summary>
public sealed partial class LiteWorkflowCanvas : UserControl
{
    /// <summary>Identifies <see cref="Steps"/>.</summary>
    public static readonly DependencyProperty StepsProperty = Property<LiteWorkflowCanvas, IReadOnlyList<LiteWorkflowStep>>(nameof(Steps), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Links"/>.</summary>
    public static readonly DependencyProperty LinksProperty = Property<LiteWorkflowCanvas, IReadOnlyList<LiteWorkflowLink>>(nameof(Links), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Direction"/>.</summary>
    public static readonly DependencyProperty DirectionProperty = Property<LiteWorkflowCanvas, LiteWorkflowDirection>(nameof(Direction), LiteWorkflowDirection.Down, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanSelect"/>.</summary>
    public static readonly DependencyProperty CanSelectProperty = Property<LiteWorkflowCanvas, bool>(nameof(CanSelect), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="SelectedId"/>.</summary>
    public static readonly DependencyProperty SelectedIdProperty = Property<LiteWorkflowCanvas, string>(nameof(SelectedId), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanMoveSteps"/>.</summary>
    public static readonly DependencyProperty CanMoveStepsProperty = Property<LiteWorkflowCanvas, bool>(nameof(CanMoveSteps), false, c => c._kit.Changed());

    private const double StepWidth = 208, StepHeight = 64, Edge = 16;

    private readonly Kit _kit;
    private readonly ScrollViewer _scroll = new()
    {
        ZoomMode = ZoomMode.Enabled,
        MinZoomFactor = 0.3f,
        MaxZoomFactor = 1.5f,
        HorizontalScrollMode = ScrollMode.Auto,
        HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
        IsTabStop = true,
    };

    private readonly Dictionary<string, Point> _moved = [];
    private readonly Canvas _lines = new();
    private Dictionary<string, Point> _spots = [];
    private Rect _bounds;
    private bool _isFitted;

    /// <summary>Creates an empty canvas.</summary>
    public LiteWorkflowCanvas()
    {
        MinHeight = 240;
        _kit = new Kit(this, Update);
        _scroll.SizeChanged += (_, _) =>
        {
            // At the first size, and not again: people may have looked around since.
            if (_isFitted || Steps.Count == 0) return;
            _isFitted = true;
            ShowEverything();
        };
        LetMouseDrag();
        _kit.Update();
    }

    /// <summary>The person chose another step. <see cref="SelectedId"/> has the new value.</summary>
    public event EventHandler? SelectedIdChanged;

    /// <summary>The person moved a step.</summary>
    public event EventHandler<LiteWorkflowMove>? StepMoved;

    /// <summary>The steps.</summary>
    public IReadOnlyList<LiteWorkflowStep> Steps { get => (IReadOnlyList<LiteWorkflowStep>)GetValue(StepsProperty); set => SetValue(StepsProperty, value); }

    /// <summary>The lines between them.</summary>
    public IReadOnlyList<LiteWorkflowLink> Links { get => (IReadOnlyList<LiteWorkflowLink>)GetValue(LinksProperty); set => SetValue(LinksProperty, value); }

    /// <summary>Where the steps go.</summary>
    public LiteWorkflowDirection Direction { get => (LiteWorkflowDirection)GetValue(DirectionProperty); set => SetValue(DirectionProperty, value); }

    /// <summary>Lets people choose a step.</summary>
    public bool CanSelect { get => (bool)GetValue(CanSelectProperty); set => SetValue(CanSelectProperty, value); }

    /// <summary>The chosen step.</summary>
    public string? SelectedId { get => (string?)GetValue(SelectedIdProperty); set => SetValue(SelectedIdProperty, value); }

    /// <summary>Lets people drag the steps.</summary>
    public bool CanMoveSteps { get => (bool)GetValue(CanMoveStepsProperty); set => SetValue(CanMoveStepsProperty, value); }

    /// <summary>Columns by the longest way from a first step; inside a column, each step sits near the steps it comes from.</summary>
    internal static Dictionary<string, Point> Layout(IReadOnlyList<LiteWorkflowStep> steps, IReadOnlyList<LiteWorkflowLink> links, LiteWorkflowDirection direction)
    {
        var rank = new Dictionary<string, int>();
        foreach (var step in steps) rank[step.Id] = 0;
        // At most one round per step, so a loop in the workflow cannot run forever.
        bool hasChanged = true;
        for (int round = 0; round < steps.Count && hasChanged; round++)
        {
            hasChanged = false;
            foreach (var link in links)
            {
                if (!rank.TryGetValue(link.From, out int from) || !rank.TryGetValue(link.To, out int to)) continue;
                if (from + 1 >= steps.Count || from + 1 <= to) continue;
                rank[link.To] = from + 1;
                hasChanged = true;
            }
        }
        bool isDown = direction == LiteWorkflowDirection.Down;
        double across = (isDown ? StepWidth : StepHeight) + 32, along = isDown ? StepHeight + 56 : StepWidth + 64;
        var place = new Dictionary<string, double>();
        var spots = new Dictionary<string, Point>();
        int row = 0;
        foreach (var column in rank.Keys.GroupBy(id => rank[id]).OrderBy(group => group.Key))
        {
            double Pull(string id) => links.Where(link => link.To == id && place.ContainsKey(link.From)).Select(link => place[link.From]).DefaultIfEmpty().Average();
            var sorted = column.OrderBy(Pull).ToList();
            for (int i = 0; i < sorted.Count; i++)
            {
                double at = (i - (sorted.Count - 1) / 2d) * across;
                place[sorted[i]] = at;
                spots[sorted[i]] = isDown ? new Point(at, row * along) : new Point(row * along, at);
            }
            row++;
        }
        return spots;
    }

    private void Update()
    {
        _spots = Layout(Steps, Links, Direction);
        foreach (var step in Steps)
        {
            if (step.Position is { } position) _spots[step.Id] = position;
            if (_moved.TryGetValue(step.Id, out var moved)) _spots[step.Id] = moved;
        }
        double left = _spots.Values.Select(spot => spot.X).DefaultIfEmpty().Min(), top = _spots.Values.Select(spot => spot.Y).DefaultIfEmpty().Min();
        double right = _spots.Values.Select(spot => spot.X).DefaultIfEmpty().Max(), bottom = _spots.Values.Select(spot => spot.Y).DefaultIfEmpty().Max();
        _bounds = new Rect(left, top, right - left + StepWidth, bottom - top + StepHeight);

        var canvas = new Canvas
        {
            Width = _bounds.Width,
            Height = _bounds.Height,
            Margin = new Thickness(Edge),
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center,
        };
        canvas.Children.Add(_kit.Host(_lines));
        DrawLines();
        foreach (var step in Steps) canvas.Children.Add(Card(step));
        _scroll.Content = canvas;

        var controls = new Border
        {
            Background = _kit.Brush("LiteBg"),
            BorderBrush = _kit.Brush("LiteLine"),
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(8),
            Margin = new Thickness(12),
            Padding = new Thickness(2),
            HorizontalAlignment = HorizontalAlignment.Left,
            VerticalAlignment = VerticalAlignment.Bottom,
            Child = Kit.Row(0,
                _kit.IconButton("\uE738", Kit.Words.ZoomOut, () => Zoom(0.8)),
                _kit.IconButton("\uE710", Kit.Words.ZoomIn, () => Zoom(1.25)),
                _kit.IconButton("\uE9A6", Kit.Words.ShowEverything, ShowEverything)),
        };
        var room = new Grid();
        room.Children.Add(_kit.Host(_scroll));
        room.Children.Add(controls);
        var card = _kit.Card(room, 0);
        card.Background = _kit.Brush("LiteSurface");
        Content = Kit.Say(card, Kit.Words.Workflow);
    }

    private Point Spot(string id) => new(_spots[id].X - _bounds.X, _spots[id].Y - _bounds.Y);

    private Button Card(LiteWorkflowStep step)
    {
        bool isSelected = SelectedId == step.Id;
        string border = isSelected ? "LiteRing" : step.Status switch
        {
            LiteWorkStatus.Running => "LiteLink",
            LiteWorkStatus.Waiting => "LiteWarning",
            LiteWorkStatus.Error => "LiteDanger",
            _ => "LiteLine",
        };
        var title = _kit.Text(step.Title, oneLine: true);
        title.FontWeight = FontWeights.SemiBold;
        var details = string.IsNullOrEmpty(step.Details) ? null : _kit.Text(step.Details, step.Status == LiteWorkStatus.Error ? "ChatCaptionDanger" : "ChatCaption", oneLine: true);
        var text = Kit.Column(0, title, details);
        text.VerticalAlignment = VerticalAlignment.Center;
        var content = Kit.Columns("Auto,*,Auto", 10, step.Glyph is null ? null : _kit.Tile(step.Glyph), text, _kit.Mark(step.Status));
        var titles = Steps.ToDictionary(item => item.Id, item => item.Title);
        var next = Links.Where(link => link.From == step.Id && titles.ContainsKey(link.To)).Select(link => titles[link.To]).ToList();
        string name = Kit.Join(step.Title, step.Details, Kit.Words.For(step.Status), next.Count == 0 ? null : Kit.Words.LeadsTo(next));
        var card = _kit.RowButton(content, name, () => Select(step.Id), 12);
        card.Width = StepWidth;
        card.Height = StepHeight;
        card.CornerRadius = new CornerRadius(8);
        card.Background = _kit.Brush("LiteBg");
        card.BorderBrush = _kit.Brush(border);
        card.BorderThickness = new Thickness(isSelected ? 2 : 1);
        if (isSelected) AutomationProperties.SetItemStatus(card, Kit.Words.Done);
        var spot = Spot(step.Id);
        Canvas.SetLeft(card, spot.X);
        Canvas.SetTop(card, spot.Y);
        if (CanMoveSteps) LetMove(card, step.Id);
        return card;
    }

    private void LetMove(Button card, string id)
    {
        card.ManipulationMode = ManipulationModes.TranslateX | ManipulationModes.TranslateY;
        card.ManipulationDelta += (_, e) =>
        {
            double zoom = _scroll.ZoomFactor;
            _spots[id] = new Point(_spots[id].X + e.Delta.Translation.X / zoom, _spots[id].Y + e.Delta.Translation.Y / zoom);
            var spot = Spot(id);
            Canvas.SetLeft(card, spot.X);
            Canvas.SetTop(card, spot.Y);
            DrawLines();
        };
        card.ManipulationCompleted += (_, _) =>
        {
            _moved[id] = _spots[id];
            _kit.Update();
            StepMoved?.Invoke(this, new LiteWorkflowMove(id, _spots[id]));
        };
    }

    private void DrawLines()
    {
        _lines.Children.Clear();
        var status = Steps.ToDictionary(step => step.Id, step => step.Status);
        foreach (var link in Links)
        {
            if (!status.TryGetValue(link.From, out var from) || !status.TryGetValue(link.To, out var to)) continue;
            bool isLive = from == LiteWorkStatus.Done && to is LiteWorkStatus.Running or LiteWorkStatus.Waiting;
            bool isDone = from == LiteWorkStatus.Done && to == LiteWorkStatus.Done;
            Draw(link, isLive, isLive ? "LiteLink" : isDone ? "LiteSuccess" : "LiteLineStrong");
        }
    }

    /// <summary>A line with two round corners halfway, and a head.</summary>
    private void Draw(LiteWorkflowLink link, bool isLive, string color)
    {
        bool isDown = Direction == LiteWorkflowDirection.Down;
        Point a = Spot(link.From), b = Spot(link.To);
        var start = isDown ? new Point(a.X + StepWidth / 2, a.Y + StepHeight) : new Point(a.X + StepWidth, a.Y + StepHeight / 2);
        var end = isDown ? new Point(b.X + StepWidth / 2, b.Y) : new Point(b.X, b.Y + StepHeight / 2);
        var middle = new Point((start.X + end.X) / 2, (start.Y + end.Y) / 2);
        Point corner = isDown ? new(start.X, middle.Y) : new(middle.X, start.Y), next = isDown ? new(end.X, middle.Y) : new(middle.X, end.Y);
        double radius = Math.Min(8, Math.Min(Math.Abs(end.X - start.X), Math.Abs(end.Y - start.Y)) / 2);
        var line = new PathFigure { StartPoint = start };
        line.Segments.Add(new LineSegment { Point = Toward(corner, start, radius) });
        line.Segments.Add(new QuadraticBezierSegment { Point1 = corner, Point2 = Toward(corner, next, radius) });
        line.Segments.Add(new LineSegment { Point = Toward(next, corner, radius) });
        line.Segments.Add(new QuadraticBezierSegment { Point1 = next, Point2 = Toward(next, end, radius) });
        line.Segments.Add(new LineSegment { Point = end });
        var path = Stroke(line, color);
        if (isLive)
        {
            path.StrokeDashArray = [4, 3];
            Kit.Animate(path, path, "StrokeDashOffset", new DoubleAnimation { From = 7, To = 0, Duration = TimeSpan.FromMilliseconds(667) });
        }
        _lines.Children.Add(path);

        var head = new PathFigure { StartPoint = new Point(end.X - 4, end.Y - 4) };
        head.Segments.Add(new LineSegment { Point = end });
        head.Segments.Add(new LineSegment { Point = isDown ? new Point(end.X + 4, end.Y - 4) : new Point(end.X - 4, end.Y + 4) });
        _lines.Children.Add(Stroke(head, color));

        if (string.IsNullOrEmpty(link.Label)) return;
        var label = new Border { Background = _kit.Brush("LiteSurface"), Padding = new Thickness(4, 0, 4, 0), Child = _kit.Text(link.Label, "ChatCaption") };
        AutomationProperties.SetAccessibilityView(label.Child, AccessibilityView.Raw);
        label.Measure(new Size(200, 40));
        // On the last stretch, where lines to different steps are apart.
        Canvas.SetLeft(label, (isDown ? end.X : middle.X) - label.DesiredSize.Width / 2);
        Canvas.SetTop(label, middle.Y - label.DesiredSize.Height / 2);
        _lines.Children.Add(label);
    }

    private Path Stroke(PathFigure figure, string color)
    {
        var geometry = new PathGeometry();
        geometry.Figures.Add(figure);
        return new Path { Data = geometry, Stroke = _kit.Brush(color), StrokeThickness = 1.5, StrokeLineJoin = PenLineJoin.Round };
    }

    /// <summary>The point at a distance from one place on the way to another.</summary>
    private static Point Toward(Point from, Point to, double distance)
    {
        double dx = to.X - from.X, dy = to.Y - from.Y, length = Math.Sqrt(dx * dx + dy * dy);
        double part = length < 0.01 ? 0 : Math.Min(1, distance / length);
        return new Point(from.X + dx * part, from.Y + dy * part);
    }

    private void Select(string id)
    {
        if (!CanSelect) return;
        SelectedId = id;
        SelectedIdChanged?.Invoke(this, EventArgs.Empty);
    }

    /// <summary>Zooms around the middle of the view.</summary>
    private void Zoom(double by)
    {
        float zoom = (float)Math.Clamp(_scroll.ZoomFactor * by, 0.3, 1.5);
        double ratio = zoom / _scroll.ZoomFactor;
        double x = (_scroll.HorizontalOffset + _scroll.ViewportWidth / 2) * ratio - _scroll.ViewportWidth / 2;
        double y = (_scroll.VerticalOffset + _scroll.ViewportHeight / 2) * ratio - _scroll.ViewportHeight / 2;
        _scroll.ChangeView(Math.Max(0, x), Math.Max(0, y), zoom, !Kit.Moves);
    }

    /// <summary>Everything in view, at most at its own size.</summary>
    private void ShowEverything()
    {
        double zoom = Math.Min(1, Math.Min(_scroll.ActualWidth / (_bounds.Width + Edge * 2), _scroll.ActualHeight / (_bounds.Height + Edge * 2)));
        _scroll.ChangeView(0, 0, (float)Math.Clamp(zoom, 0.3, 1.5), true);
    }

    /// <summary>Touch already moves the view; this does it for the mouse.</summary>
    private void LetMouseDrag()
    {
        Point? last = null;
        _scroll.PointerPressed += (_, e) =>
        {
            if (e.Pointer.PointerDeviceType != PointerDeviceType.Mouse || !e.GetCurrentPoint(_scroll).Properties.IsLeftButtonPressed) return;
            last = e.GetCurrentPoint(_scroll).Position;
            _scroll.CapturePointer(e.Pointer);
        };
        _scroll.PointerMoved += (_, e) =>
        {
            if (last is not { } from) return;
            var to = e.GetCurrentPoint(_scroll).Position;
            _scroll.ChangeView(_scroll.HorizontalOffset + from.X - to.X, _scroll.VerticalOffset + from.Y - to.Y, null, true);
            last = to;
        };
        _scroll.PointerReleased += (_, e) => _scroll.ReleasePointerCapture(e.Pointer);
        _scroll.PointerCaptureLost += (_, _) => last = null;
    }
}
