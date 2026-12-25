using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;

namespace LiteDS.Components;

/// <summary>
/// The words the effects say by themselves. For another language or tone, give your own once, before the first window:
/// <c>LiteEffectLabels.Current = new() { PauseRow = "Jeda" };</c>
/// </summary>
public sealed class LiteEffectLabels
{
    /// <summary>The words in use, in English unless you set your own.</summary>
    public static LiteEffectLabels Current { get; set; } = new();

    /// <summary>"Pause the moving row".</summary>
    public string PauseRow { get; init; } = "Pause the moving row";

    /// <summary>"Play the moving row".</summary>
    public string PlayRow { get; init; } = "Play the moving row";
}

/// <summary>Where a background fades out: all around, or towards one side.</summary>
public enum LiteFade
{
    /// <summary>Nowhere.</summary>
    None,

    /// <summary>Towards every edge.</summary>
    Edges,

    /// <summary>Towards the top.</summary>
    Top,

    /// <summary>Towards the bottom.</summary>
    Bottom,

    /// <summary>Towards the left.</summary>
    Left,

    /// <summary>Towards the right.</summary>
    Right,
}

/// <summary>What the effects share, next to <see cref="Kit"/>.</summary>
internal static class EffectKit
{
    /// <summary>The part after the point: 2.25 is 0.25, and -0.25 is 0.75.</summary>
    public static double Share(double value) => value - Math.Floor(value);

    /// <summary>Slow at both ends, for a share from 0 to 1.</summary>
    public static double EaseInOut(double t) => t * t * (3 - 2 * t);

    /// <summary>How much of a background is left at a place, both from 0 to 1.</summary>
    public static double Left(LiteFade fade, double x, double y)
    {
        double Line(double share) => 1 - Math.Clamp((share - 0.1) / 0.8, 0, 1);
        return fade switch
        {
            LiteFade.Edges => 1 - Math.Clamp((Math.Sqrt((x - 0.5) * (x - 0.5) + (y - 0.5) * (y - 0.5)) / 0.707 - 0.2) / 0.52, 0, 1),
            LiteFade.Top => Line(1 - y),
            LiteFade.Bottom => Line(y),
            LiteFade.Left => Line(1 - x),
            LiteFade.Right => Line(x),
            _ => 1,
        };
    }

    /// <summary>A Lite motion token in milliseconds: "Fast", "Normal", "Slow", "Slower" or "Slowest".</summary>
    public static double Motion(string name) => Application.Current.Resources[$"LitePlatformMotion{name}Ms"] is double milliseconds ? milliseconds : 250;

    /// <summary>
    /// Draws with the seconds that went by, for every frame while the element is on screen, and after a new size. It waits while
    /// it does not run and goes on from there. When people turned animations off, it draws once and stands still.
    /// </summary>
    public static T Moving<T>(T element, Action<double> draw, Func<bool>? runs = null, double perSecond = 60) where T : FrameworkElement
    {
        double seconds = 0, drawn = 0;
        TimeSpan? last = null;
        void Tick(object? sender, object e)
        {
            var now = ((RenderingEventArgs)e).RenderingTime;
            if (last is { } before && runs?.Invoke() != false) seconds += Math.Min((now - before).TotalSeconds, 0.25);
            last = now;
            if (seconds - drawn < 0.9 / perSecond) return;
            drawn = seconds;
            draw(seconds);
        }
        element.SizeChanged += (_, _) => draw(seconds);
        element.Loaded += (_, _) =>
        {
            draw(seconds);
            last = null;
            CompositionTarget.Rendering -= Tick;
            if (Kit.Moves) CompositionTarget.Rendering += Tick;
        };
        element.Unloaded += (_, _) => CompositionTarget.Rendering -= Tick;
        return element;
    }

    /// <summary>Says when the element comes on the screen and when it leaves it.</summary>
    public static void Seen(FrameworkElement element, Action<bool> changed)
    {
        bool isSeen = false;
        element.EffectiveViewportChanged += (_, e) =>
        {
            var view = e.EffectiveViewport;
            bool now = view.Width > 0 && view.Height > 0 && view.Right > 0 && view.Bottom > 0
                && view.X < Math.Max(1, element.ActualWidth) && view.Y < Math.Max(1, element.ActualHeight);
            if (now == isSeen) return;
            isSeen = now;
            changed(now);
        };
    }

    /// <summary>Moves a number to a value after a delay, at once when animations are off.</summary>
    public static void Glide(DependencyObject target, string property, double to, double milliseconds, double delay = 0, Action? done = null)
    {
        var animation = new DoubleAnimation
        {
            To = to,
            BeginTime = TimeSpan.FromMilliseconds(Kit.Moves ? delay : 0),
            Duration = TimeSpan.FromMilliseconds(Kit.Moves ? milliseconds : 0),
            EasingFunction = new CubicEase(),
            EnableDependentAnimation = true,
        };
        Storyboard.SetTarget(animation, target);
        Storyboard.SetTargetProperty(animation, property);
        var storyboard = new Storyboard { Children = { animation } };
        if (done is not null) storyboard.Completed += (_, _) => done();
        storyboard.Begin();
    }

    /// <summary>Something to look at only: Narrator skips it and clicks go through it.</summary>
    public static T Decorative<T>(T element) where T : UIElement
    {
        element.IsHitTestVisible = false;
        return Quiet(element);
    }

    /// <summary>A part whose whole has a name for Narrator.</summary>
    public static T Quiet<T>(T element) where T : UIElement
    {
        AutomationProperties.SetAccessibilityView(element, AccessibilityView.Raw);
        return element;
    }

    public static string[] Words(string text) => text.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);

    /// <summary>A gradient from one side to the other. The colors have the same distance from each other.</summary>
    public static LinearGradientBrush Gradient(double from, double to, params Windows.UI.Color[] colors)
    {
        var brush = new LinearGradientBrush { StartPoint = new Point(from, 0.5), EndPoint = new Point(to, 0.5) };
        for (int i = 0; i < colors.Length; i++) brush.GradientStops.Add(new GradientStop { Color = colors[i], Offset = i / (colors.Length - 1d) });
        return brush;
    }

    public static Windows.UI.Color Fade(this Windows.UI.Color color, double opacity) =>
        Windows.UI.Color.FromArgb((byte)Math.Round(color.A * Math.Clamp(opacity, 0, 1)), color.R, color.G, color.B);
}

/// <summary>
/// The room of one space in the font around it. A text block gives no width to a space at its end, so this takes the difference
/// between two letters with and without a space.
/// </summary>
internal sealed partial class Gap : Panel
{
    public Gap()
    {
        Opacity = 0;
        IsHitTestVisible = false;
        Children.Add(EffectKit.Quiet(new TextBlock { Text = "n n" }));
        Children.Add(EffectKit.Quiet(new TextBlock { Text = "nn" }));
    }

    protected override Size MeasureOverride(Size available)
    {
        foreach (var child in Children) child.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
        return new Size(Math.Max(0, Children[0].DesiredSize.Width - Children[1].DesiredSize.Width), Children[0].DesiredSize.Height);
    }

    protected override Size ArrangeOverride(Size final)
    {
        foreach (var child in Children) child.Arrange(new Rect(0, 0, child.DesiredSize.Width, child.DesiredSize.Height));
        return final;
    }
}

/// <summary>Puts words next to each other and starts a new line when the width runs out. Every word brings the space after it.</summary>
internal sealed partial class WordPanel : Panel
{
    protected override Size MeasureOverride(Size available)
    {
        foreach (var child in Children) child.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
        return Walk(available.Width, null);
    }

    protected override Size ArrangeOverride(Size final)
    {
        Walk(final.Width, (child, place) => child.Arrange(place));
        return final;
    }

    private Size Walk(double limit, Action<UIElement, Rect>? arrange)
    {
        double x = 0, y = 0, line = 0, widest = 0;
        foreach (var child in Children)
        {
            var size = child.DesiredSize;
            if (x > 0 && x + size.Width > limit + 0.5)
            {
                x = 0;
                y += line;
                line = 0;
            }
            arrange?.Invoke(child, new Rect(x, y, size.Width, size.Height));
            x += size.Width;
            widest = Math.Max(widest, x);
            line = Math.Max(line, size.Height);
        }
        return new Size(widest, y + line);
    }
}

/// <summary>Light on a line: bright at its head and softer towards its tail.</summary>
internal sealed class Light
{
    private readonly Line[] _parts;

    public Light(Panel room, Brush brush, double width, int parts = 16)
    {
        _parts = [.. Enumerable.Range(1, parts).Select(i => EffectKit.Quiet(new Line
        {
            Stroke = brush,
            StrokeThickness = width,
            Opacity = Math.Pow((double)i / parts, 2),
            StrokeEndLineCap = i == parts ? PenLineCap.Round : PenLineCap.Flat,
            Visibility = Visibility.Collapsed,
        }))];
        foreach (var part in _parts) room.Children.Add(part);
    }

    /// <param name="at">The point at a share of the line, from 0 to 1.</param>
    /// <param name="head">Where the light is, as a share of the line.</param>
    /// <param name="length">How much of the line it covers.</param>
    /// <param name="isReversed">Goes back from the end.</param>
    /// <param name="isClosed">The end of the line is its start too, so the tail goes on there.</param>
    public void Draw(Func<double, Point> at, double head, double length, bool isReversed = false, bool isClosed = false)
    {
        for (int i = 0; i < _parts.Length; i++)
        {
            double from = head - length + length * i / _parts.Length, to = from + length / _parts.Length;
            if (!isClosed) (from, to) = (Math.Max(from, 0), Math.Min(to, 1));
            _parts[i].Visibility = ChatParts.Shown(to > from);
            if (to <= from) continue;
            Point Place(double share) => at(isClosed ? EffectKit.Share(isReversed ? -share : share) : isReversed ? 1 - share : share);
            var (a, b) = (Place(from), Place(to));
            (_parts[i].X1, _parts[i].Y1, _parts[i].X2, _parts[i].Y2) = (a.X, a.Y, b.X, b.Y);
        }
    }
}
