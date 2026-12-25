using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A place on a <see cref="LiteGlobe"/>, such as -6.2 and 106.8 for Jakarta.</summary>
/// <param name="Latitude">From -90 in the south to 90 in the north.</param>
/// <param name="Longitude">From -180 in the west to 180 in the east.</param>
public sealed record LiteGlobePlace(double Latitude, double Longitude);

/// <summary>A line between two places on a <see cref="LiteGlobe"/>.</summary>
/// <param name="From">Where it starts.</param>
/// <param name="To">Where it ends.</param>
public sealed record LiteGlobeArc(LiteGlobePlace From, LiteGlobePlace To);

/// <summary>A point of a ball with a radius of 1: x to the right, y up and z towards people.</summary>
internal readonly record struct GlobeSpot(double X, double Y, double Z)
{
    /// <summary>A dot for every bit of land, at the same distance from each other.</summary>
    public static readonly GlobeSpot[] Earth = [.. Enumerable.Range(0, Land.Rows).SelectMany(row =>
    {
        double latitude = 90 - (row + 0.5) * 180 / Land.Rows;
        int count = Math.Max(1, (int)Math.Round(Land.Columns * Math.Cos(latitude * Math.PI / 180)));
        return Enumerable.Range(0, count).Select(i => (i + 0.5) / count)
            .Where(part => Land.At(row, (int)(part * Land.Columns)))
            .Select(part => At(new LiteGlobePlace(latitude, part * 360 - 180)));
    })];

    public static GlobeSpot At(LiteGlobePlace place)
    {
        double latitude = place.Latitude * Math.PI / 180, longitude = place.Longitude * Math.PI / 180;
        return new(Math.Cos(latitude) * Math.Sin(longitude), Math.Sin(latitude), Math.Cos(latitude) * Math.Cos(longitude));
    }

    /// <summary>After the earth turned by <paramref name="turn"/> and leaned towards people by <paramref name="lean"/>.</summary>
    public GlobeSpot Turned(double turn, double lean)
    {
        double a = X * Math.Cos(turn) + Z * Math.Sin(turn), b = Z * Math.Cos(turn) - X * Math.Sin(turn);
        return new(a, Y * Math.Cos(lean) - b * Math.Sin(lean), Y * Math.Sin(lean) + b * Math.Cos(lean));
    }

    /// <summary>The points of a line that rises from one place and comes down at the other.</summary>
    public static GlobeSpot[] Arc(LiteGlobeArc arc)
    {
        var (a, b) = (At(arc.From), At(arc.To));
        double angle = Math.Acos(Math.Clamp(a.X * b.X + a.Y * b.Y + a.Z * b.Z, -1, 1));
        if (angle <= 0.001) return [];
        return [.. Enumerable.Range(0, 41).Select(step =>
        {
            double t = step / 40d, rise = 1 + 0.12 * angle * Math.Sin(t * Math.PI);
            double p = Math.Sin((1 - t) * angle) / Math.Sin(angle) * rise, q = Math.Sin(t * angle) / Math.Sin(angle) * rise;
            return new GlobeSpot(a.X * p + b.X * q, a.Y * p + b.Y * q, a.Z * p + b.Z * q);
        })];
    }
}

/// <summary>
/// The earth in small dots, with places and lines between them. It turns slowly and people can drag it to the side. When people
/// turned animations off, it only moves when they drag it.
/// </summary>
public sealed partial class LiteGlobe : UserControl
{
    /// <summary>Identifies <see cref="Description"/>.</summary>
    public static readonly DependencyProperty DescriptionProperty = Property<LiteGlobe, string>(nameof(Description), "", c => AutomationProperties.SetName(c, c.Description));

    /// <summary>Identifies <see cref="Places"/>.</summary>
    public static readonly DependencyProperty PlacesProperty = Property<LiteGlobe, IReadOnlyList<LiteGlobePlace>>(nameof(Places), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Arcs"/>.</summary>
    public static readonly DependencyProperty ArcsProperty = Property<LiteGlobe, IReadOnlyList<LiteGlobeArc>>(nameof(Arcs), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Speed"/>.</summary>
    public static readonly DependencyProperty SpeedProperty = Property<LiteGlobe, double>(nameof(Speed), 1d, _ => { });

    /// <summary>Identifies <see cref="Longitude"/>.</summary>
    public static readonly DependencyProperty LongitudeProperty = Property<LiteGlobe, double>(nameof(Longitude), 105d, c => c._kit.Changed());

    private const double Lean = 0.25;

    private readonly Kit _kit;
    private double _turned, _seconds, _from;
    private bool _isDragged;

    /// <summary>Creates an earth without places.</summary>
    public LiteGlobe()
    {
        MaxWidth = 480;
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What the globe shows, for Narrator: "Our offices in Jakarta, Berlin and Austin".</summary>
    public string Description { get => (string)GetValue(DescriptionProperty); set => SetValue(DescriptionProperty, value); }

    /// <summary>The places with a mark.</summary>
    public IReadOnlyList<LiteGlobePlace> Places { get => (IReadOnlyList<LiteGlobePlace>)GetValue(PlacesProperty); set => SetValue(PlacesProperty, value); }

    /// <summary>The lines.</summary>
    public IReadOnlyList<LiteGlobeArc> Arcs { get => (IReadOnlyList<LiteGlobeArc>)GetValue(ArcsProperty); set => SetValue(ArcsProperty, value); }

    /// <summary>1 turns slowly, and 0 stands still.</summary>
    public double Speed { get => (double)GetValue(SpeedProperty); set => SetValue(SpeedProperty, value); }

    /// <summary>The longitude that faces people at first.</summary>
    public double Longitude { get => (double)GetValue(LongitudeProperty); set => SetValue(LongitudeProperty, value); }

    /// <inheritdoc/>
    protected override AutomationPeer OnCreateAutomationPeer() => new GlobePeer(this);

    private void Update()
    {
        // What was turned by itself stays when the control is built again.
        _turned += _seconds * 0.18 * Speed;
        _seconds = 0;
        var room = new Canvas { Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent) };
        var ball = new Ellipse { Fill = _kit.Brush("LiteSurface"), Stroke = _kit.Brush("LiteLine"), StrokeThickness = 1 };
        var picture = new DotPicture();
        var marks = Places.Select(place => (Spot: GlobeSpot.At(place), Halo: _kit.Dot("LiteLink"), Dot: _kit.Dot("LiteLink"))).ToList();
        var lines = Arcs.Select(arc => (Spots: GlobeSpot.Arc(arc), Path: new Path
        {
            Stroke = _kit.Brush("LiteLink"),
            StrokeThickness = 1.5,
            StrokeLineJoin = PenLineJoin.Round,
            StrokeStartLineCap = PenLineCap.Round,
            StrokeEndLineCap = PenLineCap.Round,
        })).ToList();
        room.Children.Add(ball);
        room.Children.Add(picture.Image);
        foreach (var line in lines) room.Children.Add(line.Path);
        foreach (var mark in marks)
        {
            mark.Halo.Opacity = 0.2;
            room.Children.Add(mark.Halo);
            room.Children.Add(mark.Dot);
        }
        foreach (var child in room.Children) EffectKit.Quiet(child);

        var color = _kit.Color("LiteFgMutedColor");
        void Draw()
        {
            double side = room.ActualWidth, middle = side / 2, radius = side * 0.42;
            double turn = _turned + _seconds * 0.18 * Speed - Longitude * Math.PI / 180;
            if (!picture.Begin(side, side, XamlRoot?.RasterizationScale ?? 1)) return;
            foreach (var earth in GlobeSpot.Earth)
            {
                var spot = earth.Turned(turn, Lean);
                if (spot.Z <= 0.04) continue;
                // Dots near the edge are smaller and lighter, which makes it round.
                int ring = Math.Min(3, (int)(spot.Z * 4));
                picture.Dot(middle + spot.X * radius, middle - spot.Y * radius, radius * (0.011 + 0.004 * ring), color, 0.3 + 0.2 * ring);
            }
            picture.End();
            Set(ball, middle, middle, radius * 2);
            foreach (var (spots, path) in lines) path.Data = Line([.. spots.Select(spot => spot.Turned(turn, Lean))], middle, radius);
            foreach (var (at, halo, dot) in marks)
            {
                var spot = at.Turned(turn, Lean);
                halo.Visibility = dot.Visibility = Shown(spot.Z >= 0);
                Set(halo, middle + spot.X * radius, middle - spot.Y * radius, radius * 0.11);
                Set(dot, middle + spot.X * radius, middle - spot.Y * radius, radius * 0.05);
            }
        }
        // As high as it is wide.
        room.SizeChanged += (_, e) => room.Height = e.NewSize.Width;
        EffectKit.Moving(room, seconds =>
        {
            _seconds = seconds;
            Draw();
        }, () => Speed != 0 && !_isDragged, 30);
        room.ManipulationMode = ManipulationModes.TranslateX | ManipulationModes.System;
        room.ManipulationStarted += (_, _) =>
        {
            _isDragged = true;
            _from = _turned;
        };
        room.ManipulationDelta += (_, e) =>
        {
            _turned = _from + e.Cumulative.Translation.X / Math.Max(1, room.ActualWidth) * Math.PI;
            Draw();
        };
        room.ManipulationCompleted += (_, _) => _isDragged = false;
        Content = room;
    }

    private static void Set(Ellipse dot, double x, double y, double size)
    {
        dot.Width = dot.Height = size;
        DataKit.Place(dot, x - size / 2, y - size / 2);
    }

    /// <summary>A line that is hidden where the earth is in front of it.</summary>
    private static PathGeometry Line(GlobeSpot[] spots, double middle, double radius)
    {
        var geometry = new PathGeometry();
        PathFigure? figure = null;
        for (int i = 1; i < spots.Length; i++)
        {
            GlobeSpot a = spots[i - 1], b = spots[i];
            if (Math.Min(a.Z, b.Z) < 0 && a.X * a.X + a.Y * a.Y < 1)
            {
                figure = null;
                continue;
            }
            if (figure is null)
            {
                figure = new PathFigure { StartPoint = new Point(middle + a.X * radius, middle - a.Y * radius) };
                geometry.Figures.Add(figure);
            }
            figure.Segments.Add(new LineSegment { Point = new Point(middle + b.X * radius, middle - b.Y * radius) });
        }
        return geometry;
    }

    /// <summary>Narrator reads the globe as a picture with a name.</summary>
    private sealed partial class GlobePeer(LiteGlobe owner) : FrameworkElementAutomationPeer(owner)
    {
        protected override AutomationControlType GetAutomationControlTypeCore() => AutomationControlType.Image;
    }
}
