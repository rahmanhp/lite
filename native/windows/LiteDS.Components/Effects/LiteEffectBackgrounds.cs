using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A field of dots behind something. Put it first in the same <c>Grid</c>.</summary>
public sealed partial class LiteDotPattern : UserControl
{
    /// <summary>Identifies <see cref="Gap"/>.</summary>
    public static readonly DependencyProperty GapProperty = Property<LiteDotPattern, double>(nameof(Gap), 16d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="DotSize"/>.</summary>
    public static readonly DependencyProperty DotSizeProperty = Property<LiteDotPattern, double>(nameof(DotSize), 2d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Fade"/>.</summary>
    public static readonly DependencyProperty FadeProperty = Property<LiteDotPattern, LiteFade>(nameof(Fade), LiteFade.Edges, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Shines"/>.</summary>
    public static readonly DependencyProperty ShinesProperty = Property<LiteDotPattern, bool>(nameof(Shines), false, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates the dots.</summary>
    public LiteDotPattern()
    {
        EffectKit.Decorative(this);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>From one dot to the next.</summary>
    public double Gap { get => (double)GetValue(GapProperty); set => SetValue(GapProperty, value); }

    /// <summary>How wide a dot is.</summary>
    public double DotSize { get => (double)GetValue(DotSizeProperty); set => SetValue(DotSizeProperty, value); }

    /// <summary>Where the dots fade out.</summary>
    public LiteFade Fade { get => (LiteFade)GetValue(FadeProperty); set => SetValue(FadeProperty, value); }

    /// <summary>Lets a band of light pass over the dots.</summary>
    public bool Shines { get => (bool)GetValue(ShinesProperty); set => SetValue(ShinesProperty, value); }

    private void Update()
    {
        var picture = new DotPicture();
        var room = new Canvas { Children = { picture.Image } };
        Windows.UI.Color quiet = _kit.Color("LiteLineStrongColor"), bright = _kit.Color("LiteLinkColor");
        Content = EffectKit.Moving(room, seconds =>
        {
            double width = room.ActualWidth, height = room.ActualHeight, gap = Math.Max(Gap, 4);
            if (!picture.Begin(width, height, XamlRoot?.RasterizationScale ?? 1)) return;
            int columns = (int)(width / gap), rows = (int)(height / gap);
            double left = (width - columns * gap) / 2, top = (height - rows * gap) / 2;
            // Nothing shines while it stands still.
            double at = seconds == 0 ? -1 : EffectKit.Share(seconds / 5) * 2.2 - 0.6;
            for (int row = 0; row <= rows; row++)
            {
                for (int column = 0; column <= columns; column++)
                {
                    double x = left + column * gap, y = top + row * gap, opacity = EffectKit.Left(Fade, x / width, y / height);
                    if (opacity <= 0) continue;
                    picture.Dot(x, y, DotSize, quiet, opacity);
                    double light = Shines ? 1 - Math.Abs(x / width + (y / height - 0.5) * 0.2 - at) / 0.3 : 0;
                    if (light > 0) picture.Dot(x, y, DotSize, bright, opacity * light);
                }
            }
            picture.End();
        }, () => Shines, 30);
    }
}

/// <summary>A filled square of a <see cref="LiteGridPattern"/>, counted from 0 at the top left.</summary>
/// <param name="Column">From the left.</param>
/// <param name="Row">From the top.</param>
public sealed record LiteGridSquare(int Column, int Row);

/// <summary>A grid of thin lines behind something. Put it first in the same <c>Grid</c>.</summary>
public sealed partial class LiteGridPattern : UserControl
{
    /// <summary>Identifies <see cref="SquareSize"/>.</summary>
    public static readonly DependencyProperty SquareSizeProperty = Property<LiteGridPattern, double>(nameof(SquareSize), 40d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsDashed"/>.</summary>
    public static readonly DependencyProperty IsDashedProperty = Property<LiteGridPattern, bool>(nameof(IsDashed), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Squares"/>.</summary>
    public static readonly DependencyProperty SquaresProperty = Property<LiteGridPattern, IReadOnlyList<LiteGridSquare>>(nameof(Squares), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Pulses"/>.</summary>
    public static readonly DependencyProperty PulsesProperty = Property<LiteGridPattern, bool>(nameof(Pulses), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Fade"/>.</summary>
    public static readonly DependencyProperty FadeProperty = Property<LiteGridPattern, LiteFade>(nameof(Fade), LiteFade.Edges, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates the lines.</summary>
    public LiteGridPattern()
    {
        EffectKit.Decorative(this);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The side of a square.</summary>
    public double SquareSize { get => (double)GetValue(SquareSizeProperty); set => SetValue(SquareSizeProperty, value); }

    /// <summary>Draws the lines in dashes.</summary>
    public bool IsDashed { get => (bool)GetValue(IsDashedProperty); set => SetValue(IsDashedProperty, value); }

    /// <summary>The squares that are filled.</summary>
    public IReadOnlyList<LiteGridSquare> Squares { get => (IReadOnlyList<LiteGridSquare>)GetValue(SquaresProperty); set => SetValue(SquaresProperty, value); }

    /// <summary>Lets the filled squares come and go, one after the other.</summary>
    public bool Pulses { get => (bool)GetValue(PulsesProperty); set => SetValue(PulsesProperty, value); }

    /// <summary>Where the lines fade out.</summary>
    public LiteFade Fade { get => (LiteFade)GetValue(FadeProperty); set => SetValue(FadeProperty, value); }

    private void Update()
    {
        var picture = new DotPicture();
        var room = new Canvas { Children = { picture.Image } };
        double side = Math.Max(SquareSize, 8);
        var squares = Squares.Select((square, i) =>
        {
            var box = new Rectangle { Width = side - 1, Height = side - 1, Fill = _kit.Brush("LiteLink") };
            // The box pulses, and its holder has the quiet color of the square.
            var holder = new Grid { Children = { box } };
            if (Pulses)
            {
                Kit.Animate(box, box, "Opacity", new DoubleAnimation
                {
                    From = 1,
                    To = 0.4,
                    AutoReverse = true,
                    BeginTime = TimeSpan.FromSeconds(i * 1.3),
                    Duration = TimeSpan.FromSeconds(2),
                });
            }
            room.Children.Add(DataKit.Place(holder, square.Column * side + 1, square.Row * side + 1));
            return holder;
        }).ToList();
        room.SizeChanged += (_, e) =>
        {
            double width = e.NewSize.Width, height = e.NewSize.Height;
            room.Clip = new RectangleGeometry { Rect = new Rect(0, 0, width, height) };
            for (int i = 0; i < squares.Count; i++)
            {
                squares[i].Opacity = 0.12 * EffectKit.Left(Fade, (Squares[i].Column + 0.5) * side / width, (Squares[i].Row + 0.5) * side / height);
            }
            double scale = XamlRoot?.RasterizationScale ?? 1;
            if (!picture.Begin(width, height, scale)) return;
            var color = _kit.Color("LiteLineColor");
            double Opacity(double x, double y, double along) => IsDashed && along % 8 >= 4 ? 0 : EffectKit.Left(Fade, x / width, y / height);
            for (double x = 0; x < width; x += side) picture.Box(x, 0, 1, height, color, (column, row) => Opacity(column, row, row));
            for (double y = 0; y < height; y += side) picture.Box(0, y, width, 1, color, (column, row) => Opacity(column, row, column));
            picture.End();
        };
        Content = room;
    }
}

/// <summary>Small dots that drift behind something. When people turned animations off, they stand still.</summary>
public sealed partial class LiteParticles : UserControl
{
    /// <summary>Identifies <see cref="Count"/>.</summary>
    public static readonly DependencyProperty CountProperty = Property<LiteParticles, int>(nameof(Count), 60, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Speed"/>.</summary>
    public static readonly DependencyProperty SpeedProperty = Property<LiteParticles, double>(nameof(Speed), 1d, _ => { });

    /// <summary>Identifies <see cref="DotSize"/>.</summary>
    public static readonly DependencyProperty DotSizeProperty = Property<LiteParticles, double>(nameof(DotSize), 3d, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates the dots.</summary>
    public LiteParticles()
    {
        EffectKit.Decorative(this);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>How many. Fewer is calmer.</summary>
    public int Count { get => (int)GetValue(CountProperty); set => SetValue(CountProperty, value); }

    /// <summary>1 is a slow drift.</summary>
    public double Speed { get => (double)GetValue(SpeedProperty); set => SetValue(SpeedProperty, value); }

    /// <summary>The biggest one.</summary>
    public double DotSize { get => (double)GetValue(DotSizeProperty); set => SetValue(DotSizeProperty, value); }

    private void Update()
    {
        var random = Random.Shared;
        var room = new Canvas();
        var specks = Enumerable.Range(0, Math.Max(0, Count)).Select(_ =>
        {
            double size = (0.3 + 0.7 * random.NextDouble()) * DotSize, way = random.NextDouble() * 2 * Math.PI;
            var place = new TranslateTransform();
            room.Children.Add(new Ellipse { Width = size, Height = size, Fill = _kit.Brush("LiteLink"), Opacity = 0.25 + 0.6 * random.NextDouble(), RenderTransform = place });
            return (Place: place, X: random.NextDouble(), Y: random.NextDouble(), Way: way);
        }).ToList();
        Content = EffectKit.Moving(room, seconds =>
        {
            double width = Math.Max(1, room.ActualWidth), height = Math.Max(1, room.ActualHeight), far = 11 * Speed * seconds;
            foreach (var (place, x, y, way) in specks)
            {
                place.X = EffectKit.Share(x + Math.Cos(way) * far / width) * width;
                place.Y = EffectKit.Share(y + Math.Sin(way) * far / height) * height;
            }
        });
    }
}

/// <summary>
/// Confetti over what is under it. Put it last in the <c>Grid</c> that fills the window and call <see cref="Fire"/>. When people
/// turned animations off, nothing happens, so always say what went well in words too.
/// </summary>
public sealed partial class LiteConfetti : UserControl
{
    private const double Life = 2.6;
    private static readonly string[] Colors = ["LiteBlue500", "LiteCyan400", "LiteGreen500", "LiteAmber400", "LiteRed500"];

    private readonly Canvas _room = new();
    private readonly List<Bit> _bits = [];
    private double _now;

    /// <summary>Creates it without confetti.</summary>
    public LiteConfetti()
    {
        IsTabStop = false;
        EffectKit.Decorative(this);
        Content = EffectKit.Moving(_room, Draw, () => _bits.Count > 0);
    }

    /// <summary>How many pieces are in the air.</summary>
    internal int Flying => _bits.Count;

    /// <summary>Throws confetti.</summary>
    /// <param name="x">Where it starts, as a share of the width.</param>
    /// <param name="y">Where it starts, as a share of the height.</param>
    /// <param name="count">How many pieces.</param>
    /// <param name="spread">How wide it opens, in degrees.</param>
    public void Fire(double x = 0.5, double y = 0.8, int count = 90, double spread = 70)
    {
        if (!Kit.Moves || !IsLoaded) return;
        var random = Random.Shared;
        for (int i = 0; i < count; i++)
        {
            double way = (-90 + (random.NextDouble() - 0.5) * spread) * Math.PI / 180, force = 480 + 620 * random.NextDouble();
            double width = 6 + 5 * random.NextDouble(), height = 8 + 6 * random.NextDouble();
            var turn = new CompositeTransform();
            Shape shape = i % 4 == 0 ? new Ellipse { Height = width } : new Rectangle { Height = height };
            shape.Width = width;
            shape.Fill = new SolidColorBrush((Windows.UI.Color)Application.Current.Resources[Colors[i % Colors.Length]]);
            shape.RenderTransform = turn;
            shape.RenderTransformOrigin = new Point(0.5, 0.5);
            _room.Children.Add(shape);
            _bits.Add(new Bit(shape, turn, _now, x * _room.ActualWidth, y * _room.ActualHeight, Math.Cos(way) * force, Math.Sin(way) * force,
                360 * random.NextDouble(), 800 * random.NextDouble() - 400, 2 * Math.PI * random.NextDouble()));
        }
    }

    /// <summary>How far a piece is from where it started. The air slows it down, and it swings on the way down.</summary>
    internal static Point Place(double t, double vx, double vy, double flip)
    {
        double slowed = (1 - Math.Exp(-2.2 * t)) / 2.2, fall = 900 / 2.2;
        return new Point(vx * slowed + 4.8 * (Math.Cos(flip) - Math.Cos(5 * t + flip)), fall * t + (vy - fall) * slowed);
    }

    private void Draw(double seconds)
    {
        _now = seconds;
        for (int i = _bits.Count - 1; i >= 0; i--)
        {
            var bit = _bits[i];
            double t = seconds - bit.Start;
            if (t >= Life)
            {
                _room.Children.Remove(bit.Shape);
                _bits.RemoveAt(i);
                continue;
            }
            var place = Place(t, bit.VX, bit.VY, bit.Flip);
            bit.Transform.TranslateX = bit.X + place.X - bit.Shape.Width / 2;
            bit.Transform.TranslateY = bit.Y + place.Y - bit.Shape.Height / 2;
            bit.Transform.Rotation = bit.Turn + bit.Spin * t;
            bit.Transform.ScaleX = Math.Cos(t * 8 + bit.Flip);
            bit.Shape.Opacity = Math.Clamp((Life - t) * 2, 0, 1);
        }
    }

    private sealed record Bit(Shape Shape, CompositeTransform Transform, double Start, double X, double Y, double VX, double VY, double Turn, double Spin, double Flip);
}
