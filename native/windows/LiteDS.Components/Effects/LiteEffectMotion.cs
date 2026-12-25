using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>The way something moves while it comes in.</summary>
public enum LiteFadeDirection
{
    /// <summary>From a little lower.</summary>
    Up,

    /// <summary>From a little higher.</summary>
    Down,

    /// <summary>From a little to the right.</summary>
    Left,

    /// <summary>From a little to the left.</summary>
    Right,

    /// <summary>Stays in its place.</summary>
    None,
}

/// <summary>
/// Brings its content in once it is on the screen: from see-through to solid, with a small move. WinUI has no blur for the
/// content of a control, so unlike on the other systems the content is sharp from the start.
/// </summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Body))]
public sealed partial class LiteBlurFade : UserControl
{
    /// <summary>Identifies <see cref="Body"/>.</summary>
    public static readonly DependencyProperty BodyProperty = Property<LiteBlurFade, UIElement>(nameof(Body), null, c => c._room.Child = c.Body);

    /// <summary>Identifies <see cref="Delay"/>.</summary>
    public static readonly DependencyProperty DelayProperty = Property<LiteBlurFade, double>(nameof(Delay), 0d, _ => { });

    /// <summary>Identifies <see cref="Direction"/>.</summary>
    public static readonly DependencyProperty DirectionProperty = Property<LiteBlurFade, LiteFadeDirection>(nameof(Direction), LiteFadeDirection.Up, _ => { });

    /// <summary>Identifies <see cref="Repeats"/>.</summary>
    public static readonly DependencyProperty RepeatsProperty = Property<LiteBlurFade, bool>(nameof(Repeats), false, _ => { });

    private readonly Border _room = new();
    private bool _isIn;

    /// <summary>Creates it without content.</summary>
    public LiteBlurFade()
    {
        IsTabStop = false;
        Content = _room;
        if (!Kit.Moves) return;
        _room.Opacity = 0;
        EffectKit.Seen(this, isSeen =>
        {
            if (isSeen && !_isIn) ComeIn();
            else if (!isSeen && Repeats)
            {
                _isIn = false;
                EffectKit.Glide(_room, "Opacity", 0, 0);
            }
        });
    }

    /// <summary>What comes in.</summary>
    public UIElement? Body { get => (UIElement?)GetValue(BodyProperty); set => SetValue(BodyProperty, value); }

    /// <summary>Seconds to wait. Count up in a group: 0, 0.08, 0.16…</summary>
    public double Delay { get => (double)GetValue(DelayProperty); set => SetValue(DelayProperty, value); }

    /// <summary>The way it moves.</summary>
    public LiteFadeDirection Direction { get => (LiteFadeDirection)GetValue(DirectionProperty); set => SetValue(DirectionProperty, value); }

    /// <summary>Comes in again every time it gets on the screen.</summary>
    public bool Repeats { get => (bool)GetValue(RepeatsProperty); set => SetValue(RepeatsProperty, value); }

    private void ComeIn()
    {
        _isIn = true;
        var (property, from) = Direction switch
        {
            LiteFadeDirection.Down => ("Y", new TranslateTransform { Y = -12 }),
            LiteFadeDirection.Left => ("X", new TranslateTransform { X = 12 }),
            LiteFadeDirection.Right => ("X", new TranslateTransform { X = -12 }),
            LiteFadeDirection.None => ("Y", new TranslateTransform()),
            _ => ("Y", new TranslateTransform { Y = 12 }),
        };
        _room.RenderTransform = from;
        EffectKit.Glide(from, property, 0, EffectKit.Motion("Slower"), Delay * 1000);
        EffectKit.Glide(_room, "Opacity", 1, EffectKit.Motion("Slower"), Delay * 1000);
    }
}

/// <summary>The end of a <see cref="LiteAnimatedList"/> where new items come in.</summary>
public enum LiteListEnd
{
    /// <summary>At the top.</summary>
    Top,

    /// <summary>At the bottom.</summary>
    Bottom,
}

/// <summary>
/// A short list whose items come in one after the other and push the rest away, such as notes or orders. An item you add later
/// moves in the same way, with the list animation of Windows.
/// </summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Items))]
public sealed partial class LiteAnimatedList : UserControl
{
    /// <summary>Identifies <see cref="Interval"/>.</summary>
    public static readonly DependencyProperty IntervalProperty = Property<LiteAnimatedList, double>(nameof(Interval), 0d, c => c.Show());

    /// <summary>Identifies <see cref="From"/>.</summary>
    public static readonly DependencyProperty FromProperty = Property<LiteAnimatedList, LiteListEnd>(nameof(From), LiteListEnd.Top, c =>
    {
        c._list.Children.Clear();
        c.Show();
    });

    /// <summary>Identifies <see cref="Spacing"/>.</summary>
    public static readonly DependencyProperty SpacingProperty = Property<LiteAnimatedList, double>(nameof(Spacing), 8d, c => c._list.Spacing = c.Spacing);

    private readonly StackPanel _list = new() { Spacing = 8, ChildrenTransitions = [new AddDeleteThemeTransition(), new RepositionThemeTransition()] };
    private readonly ObservableCollection<object> _items = [];
    private readonly Microsoft.UI.Dispatching.DispatcherQueueTimer _timer;
    private int _count = 1;
    private bool _isSeen;

    /// <summary>Creates an empty list.</summary>
    public LiteAnimatedList()
    {
        IsTabStop = false;
        Content = _list;
        _timer = DispatcherQueue.CreateTimer();
        _timer.IsRepeating = false;
        _timer.Tick += (_, _) =>
        {
            _count++;
            Show();
        };
        _items.CollectionChanged += (_, _) => Show();
        Unloaded += (_, _) => _timer.Stop();
        EffectKit.Seen(this, isSeen =>
        {
            _isSeen = isSeen;
            Show();
        });
    }

    /// <summary>The items, from the oldest to the newest.</summary>
    public IList<object> Items => _items;

    /// <summary>Seconds between two items at the start. 0 shows what is there, and only moves in new ones.</summary>
    public double Interval { get => (double)GetValue(IntervalProperty); set => SetValue(IntervalProperty, value); }

    /// <summary>Where new items come in.</summary>
    public LiteListEnd From { get => (LiteListEnd)GetValue(FromProperty); set => SetValue(FromProperty, value); }

    /// <summary>The space between two items.</summary>
    public double Spacing { get => (double)GetValue(SpacingProperty); set => SetValue(SpacingProperty, value); }

    private void Show()
    {
        bool waits = Interval > 0 && Kit.Moves;
        var shown = _items.Take(waits ? _count : _items.Count).Cast<UIElement>().ToList();
        foreach (var old in _list.Children.Except(shown).ToList()) _list.Children.Remove(old);
        for (int i = 0; i < shown.Count; i++)
        {
            if (!_list.Children.Contains(shown[i])) _list.Children.Insert(From == LiteListEnd.Top ? _list.Children.Count - i : i, shown[i]);
        }
        if (!waits || !_isSeen || _count >= _items.Count) return;
        _timer.Interval = TimeSpan.FromSeconds(Interval);
        _timer.Start();
    }
}

/// <summary>A line with light between two elements in a <see cref="LiteAnimatedBeam"/>, named with <c>lite:LiteAnimatedBeam.End</c>.</summary>
/// <param name="From">The name of the first element.</param>
/// <param name="To">The name of the other one.</param>
/// <param name="Curve">How far the line bends up. Less than 0 bends it down.</param>
/// <param name="Duration">Seconds for one trip of the light.</param>
/// <param name="Delay">Seconds before the first trip.</param>
/// <param name="IsReversed">The light goes from <paramref name="To"/> back to <paramref name="From"/>.</param>
public sealed record LiteBeam(string From, string To, double Curve = 0, double Duration = 3, double Delay = 0, bool IsReversed = false);

/// <summary>
/// Lines between elements, with light that runs along them. Give the elements a name with <c>lite:LiteAnimatedBeam.End="files"</c>
/// and the lines go there, also after they moved. Say in words what the picture shows; Narrator doesn't read the lines.
/// </summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Body))]
public sealed partial class LiteAnimatedBeam : UserControl
{
    /// <summary>Identifies the End attached property.</summary>
    public static readonly DependencyProperty EndProperty = DependencyProperty.RegisterAttached("End", typeof(string), typeof(LiteAnimatedBeam), new PropertyMetadata(null));

    /// <summary>Identifies <see cref="Body"/>.</summary>
    public static readonly DependencyProperty BodyProperty = Property<LiteAnimatedBeam, FrameworkElement>(nameof(Body), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Beams"/>.</summary>
    public static readonly DependencyProperty BeamsProperty = Property<LiteAnimatedBeam, IReadOnlyList<LiteBeam>>(nameof(Beams), [], c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly Dictionary<string, FrameworkElement> _ends = [];

    /// <summary>Creates it without lines.</summary>
    public LiteAnimatedBeam()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>Your elements, over the lines.</summary>
    public FrameworkElement? Body { get => (FrameworkElement?)GetValue(BodyProperty); set => SetValue(BodyProperty, value); }

    /// <summary>The lines.</summary>
    public IReadOnlyList<LiteBeam> Beams { get => (IReadOnlyList<LiteBeam>)GetValue(BeamsProperty); set => SetValue(BeamsProperty, value); }

    /// <summary>The name of an element for the lines.</summary>
    public static string? GetEnd(FrameworkElement element) => (string?)element.GetValue(EndProperty);

    /// <summary>Lines with this name start and end at the middle of the element.</summary>
    public static void SetEnd(FrameworkElement element, string? value) => element.SetValue(EndProperty, value);

    /// <summary>The point of a bent line at a share of it, from 0 to 1.</summary>
    internal static Point On(Point from, Point to, double curve, double share)
    {
        double middleX = (from.X + to.X) / 2, middleY = (from.Y + to.Y) / 2 - curve, rest = 1 - share;
        return new Point(
            rest * rest * from.X + 2 * rest * share * middleX + share * share * to.X,
            rest * rest * from.Y + 2 * rest * share * middleY + share * share * to.Y);
    }

    private void Update()
    {
        var room = new Grid();
        var canvas = EffectKit.Decorative(new Canvas());
        room.Children.Add(canvas);
        if (Body is not null) room.Children.Add(_kit.Host(Body));
        Content = room;

        var drawn = Beams.Select(beam =>
        {
            var figure = new PathFigure();
            var bend = new QuadraticBezierSegment();
            figure.Segments.Add(bend);
            canvas.Children.Add(new Path { Stroke = _kit.Brush("LiteLine"), StrokeThickness = 1.5, Data = new PathGeometry { Figures = { figure } } });
            return (Beam: beam, Figure: figure, Bend: bend);
        }).ToList();
        // The light is over every line.
        var lights = Beams.Select(_ => new Light(canvas, _kit.Brush("LiteLink"), 2)).ToList();
        EffectKit.Moving(canvas, seconds =>
        {
            for (int i = 0; i < drawn.Count; i++)
            {
                var (beam, figure, bend) = drawn[i];
                if (Middle(beam.From, canvas) is not { } from || Middle(beam.To, canvas) is not { } to) continue;
                if (figure.StartPoint != from) figure.StartPoint = from;
                var pull = new Point((from.X + to.X) / 2, (from.Y + to.Y) / 2 - beam.Curve);
                if (bend.Point1 != pull) bend.Point1 = pull;
                if (bend.Point2 != to) bend.Point2 = to;
                if (!Kit.Moves || seconds < beam.Delay) continue;
                double head = EffectKit.EaseInOut(EffectKit.Share((seconds - beam.Delay) / beam.Duration)) * 1.3;
                lights[i].Draw(share => On(from, to, beam.Curve, share), head, 0.3, beam.IsReversed);
            }
        });
    }

    private Point? Middle(string name, UIElement room)
    {
        if (!_ends.TryGetValue(name, out var element) || !element.IsLoaded)
        {
            if (Body is null || Search(Body, name) is not { } found) return null;
            _ends[name] = element = found;
        }
        return element.TransformToVisual(room).TransformPoint(new Point(element.ActualWidth / 2, element.ActualHeight / 2));
    }

    private static FrameworkElement? Search(DependencyObject root, string name)
    {
        if (root is FrameworkElement element && GetEnd(element) == name) return element;
        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
        {
            if (Search(VisualTreeHelper.GetChild(root, i), name) is { } found) return found;
        }
        return null;
    }
}

/// <summary>
/// Light that runs around a border. Put it over a card in the same <c>Grid</c>, with the same <c>CornerRadius</c>. When people
/// turned animations off, it stands still.
/// </summary>
public sealed partial class LiteBorderBeam : UserControl
{
    /// <summary>Identifies <see cref="Duration"/>.</summary>
    public static readonly DependencyProperty DurationProperty = Property<LiteBorderBeam, double>(nameof(Duration), 6d, _ => { });

    /// <summary>Identifies <see cref="Length"/>.</summary>
    public static readonly DependencyProperty LengthProperty = Property<LiteBorderBeam, double>(nameof(Length), 0.25, _ => { });

    /// <summary>Identifies <see cref="Offset"/>.</summary>
    public static readonly DependencyProperty OffsetProperty = Property<LiteBorderBeam, double>(nameof(Offset), 0d, _ => { });

    /// <summary>Identifies <see cref="Thickness"/>.</summary>
    public static readonly DependencyProperty ThicknessProperty = Property<LiteBorderBeam, double>(nameof(Thickness), 1.5, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsReversed"/>.</summary>
    public static readonly DependencyProperty IsReversedProperty = Property<LiteBorderBeam, bool>(nameof(IsReversed), false, _ => { });

    private readonly Kit _kit;

    /// <summary>Creates a beam.</summary>
    public LiteBorderBeam()
    {
        CornerRadius = new CornerRadius(8);
        EffectKit.Decorative(this);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>Seconds for one round.</summary>
    public double Duration { get => (double)GetValue(DurationProperty); set => SetValue(DurationProperty, value); }

    /// <summary>How much of the border it covers, from 0 to 1.</summary>
    public double Length { get => (double)GetValue(LengthProperty); set => SetValue(LengthProperty, value); }

    /// <summary>How far it is ahead, from 0 to 1, for a second beam on the same card.</summary>
    public double Offset { get => (double)GetValue(OffsetProperty); set => SetValue(OffsetProperty, value); }

    /// <summary>How thick the light is.</summary>
    public double Thickness { get => (double)GetValue(ThicknessProperty); set => SetValue(ThicknessProperty, value); }

    /// <summary>Runs the other way round.</summary>
    public bool IsReversed { get => (bool)GetValue(IsReversedProperty); set => SetValue(IsReversedProperty, value); }

    /// <summary>The point at a share of the way round a box with round corners, clockwise from the top left.</summary>
    internal static Point Around(double width, double height, double radius, double share)
    {
        radius = Math.Max(0, Math.Min(radius, Math.Min(width, height) / 2));
        double across = width - 2 * radius, down = height - 2 * radius, corner = radius * Math.PI / 2;
        double at = share * (2 * across + 2 * down + 4 * corner);
        Point Turn(double x, double y, double start)
        {
            double angle = start + (radius == 0 ? 0 : at / radius);
            return new Point(x + Math.Cos(angle) * radius, y + Math.Sin(angle) * radius);
        }
        if (at < across) return new Point(radius + at, 0);
        if ((at -= across) < corner) return Turn(width - radius, radius, -Math.PI / 2);
        if ((at -= corner) < down) return new Point(width, radius + at);
        if ((at -= down) < corner) return Turn(width - radius, height - radius, 0);
        if ((at -= corner) < across) return new Point(width - radius - at, height);
        if ((at -= across) < corner) return Turn(radius, height - radius, Math.PI / 2);
        if ((at -= corner) < down) return new Point(0, height - radius - at);
        at -= down;
        return Turn(radius, radius, Math.PI);
    }

    private void Update()
    {
        var canvas = new Canvas();
        // More parts than on a line, so that the corners stay round.
        var light = new Light(canvas, _kit.Brush("LiteLink"), Thickness, 48);
        Content = EffectKit.Moving(canvas, seconds =>
        {
            double inset = Thickness / 2, width = canvas.ActualWidth - Thickness, height = canvas.ActualHeight - Thickness;
            if (width <= 0 || height <= 0) return;
            light.Draw(share =>
            {
                var point = Around(width, height, CornerRadius.TopLeft - inset, share);
                return new Point(point.X + inset, point.Y + inset);
            }, EffectKit.Share(seconds / Duration + Offset), Length, IsReversed, true);
        });
    }
}

/// <summary>
/// One orbit of <see cref="LiteOrbitingCircles"/>. Its elements stand at the same distance from each other, stay upright and go
/// round.
/// </summary>
public sealed partial class LiteOrbitRing : Panel
{
    /// <summary>Identifies <see cref="Radius"/>.</summary>
    public static readonly DependencyProperty RadiusProperty = Property<LiteOrbitRing, double>(nameof(Radius), 0.4, c => c.InvalidateArrange());

    /// <summary>Identifies <see cref="Duration"/>.</summary>
    public static readonly DependencyProperty DurationProperty = Property<LiteOrbitRing, double>(nameof(Duration), 24d, _ => { });

    /// <summary>Identifies <see cref="IsReversed"/>.</summary>
    public static readonly DependencyProperty IsReversedProperty = Property<LiteOrbitRing, bool>(nameof(IsReversed), false, _ => { });

    /// <summary>Identifies <see cref="ShowsLine"/>.</summary>
    public static readonly DependencyProperty ShowsLineProperty = Property<LiteOrbitRing, bool>(nameof(ShowsLine), true, _ => { });

    private double _seconds;

    /// <summary>Creates an empty ring.</summary>
    public LiteOrbitRing() => EffectKit.Moving(this, seconds =>
    {
        _seconds = seconds;
        InvalidateArrange();
    });

    /// <summary>From the middle to the ring, as a share of the width: up to 0.45.</summary>
    public double Radius { get => (double)GetValue(RadiusProperty); set => SetValue(RadiusProperty, value); }

    /// <summary>Seconds for one round.</summary>
    public double Duration { get => (double)GetValue(DurationProperty); set => SetValue(DurationProperty, value); }

    /// <summary>Goes the other way round.</summary>
    public bool IsReversed { get => (bool)GetValue(IsReversedProperty); set => SetValue(IsReversedProperty, value); }

    /// <summary>Draws the orbit as a thin line. Set it before the ring is shown.</summary>
    public bool ShowsLine { get => (bool)GetValue(ShowsLineProperty); set => SetValue(ShowsLineProperty, value); }

    /// <inheritdoc/>
    protected override Size MeasureOverride(Size availableSize)
    {
        foreach (var child in Children) child.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
        return new Size(0, 0);
    }

    /// <inheritdoc/>
    protected override Size ArrangeOverride(Size finalSize)
    {
        double reach = Math.Min(finalSize.Width, finalSize.Height) * Radius;
        for (int i = 0; i < Children.Count; i++)
        {
            double angle = ((double)i / Children.Count + _seconds / Duration * (IsReversed ? -1 : 1)) * 2 * Math.PI;
            var size = Children[i].DesiredSize;
            Children[i].Arrange(new Rect(
                finalSize.Width / 2 + Math.Cos(angle) * reach - size.Width / 2, finalSize.Height / 2 + Math.Sin(angle) * reach - size.Height / 2, size.Width, size.Height));
        }
        return finalSize;
    }
}

/// <summary>Elements that go round something in the middle, such as a logo. Put one or more <see cref="LiteOrbitRing"/> in it.</summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Rings))]
public sealed partial class LiteOrbitingCircles : UserControl
{
    /// <summary>Identifies <see cref="Center"/>.</summary>
    public static readonly DependencyProperty CenterProperty = Property<LiteOrbitingCircles, FrameworkElement>(nameof(Center), null, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly ObservableCollection<object> _rings = [];

    /// <summary>Creates it without rings.</summary>
    public LiteOrbitingCircles()
    {
        MaxWidth = 384;
        _rings.CollectionChanged += (_, _) => _kit?.Changed();
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The rings, each a <see cref="LiteOrbitRing"/>.</summary>
    public IList<object> Rings => _rings;

    /// <summary>What stands in the middle.</summary>
    public FrameworkElement? Center { get => (FrameworkElement?)GetValue(CenterProperty); set => SetValue(CenterProperty, value); }

    private void Update()
    {
        var room = new Grid();
        var lines = new List<(Ellipse Line, LiteOrbitRing Ring)>();
        foreach (var ring in _rings.OfType<LiteOrbitRing>())
        {
            if (ring.ShowsLine)
            {
                var line = EffectKit.Decorative(new Ellipse
                {
                    Stroke = _kit.Brush("LiteLine"),
                    StrokeThickness = 1,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    VerticalAlignment = VerticalAlignment.Center,
                });
                lines.Add((line, ring));
                room.Children.Add(line);
            }
            room.Children.Add(_kit.Host(ring));
        }
        if (Center is not null)
        {
            var middle = _kit.Host(Center);
            (middle.HorizontalAlignment, middle.VerticalAlignment) = (HorizontalAlignment.Center, VerticalAlignment.Center);
            room.Children.Add(middle);
        }
        room.SizeChanged += (_, e) =>
        {
            // As high as it is wide.
            room.Height = e.NewSize.Width;
            foreach (var (line, ring) in lines) line.Width = line.Height = e.NewSize.Width * ring.Radius * 2;
        };
        Content = room;
    }
}
