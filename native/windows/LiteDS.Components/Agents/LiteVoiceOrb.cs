using System;
using System.Numerics;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What happens in a voice conversation.</summary>
public enum LiteVoiceOrbStatus
{
    /// <summary>Ready to listen.</summary>
    Idle,

    /// <summary>The person talks.</summary>
    Listening,

    /// <summary>The assistant thinks.</summary>
    Thinking,

    /// <summary>The assistant talks.</summary>
    Speaking,
}

/// <summary>The size of a <see cref="LiteVoiceOrb"/>.</summary>
public enum LiteVoiceOrbSize
{
    /// <summary>64 wide.</summary>
    Small,

    /// <summary>128 wide.</summary>
    Medium,

    /// <summary>192 wide.</summary>
    Large,
}

/// <summary>
/// The face of a voice conversation: a ball of slowly turning color. It swells with the voice while it listens or speaks, and
/// turns fast while it thinks. It stands still when animations are off in Windows.
/// </summary>
public sealed partial class LiteVoiceOrb : UserControl
{
    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty = Property<LiteVoiceOrb, LiteVoiceOrbStatus>(nameof(Status), LiteVoiceOrbStatus.Idle, c => c.OnStatusChanged());

    /// <summary>Identifies <see cref="Level"/>.</summary>
    public static readonly DependencyProperty LevelProperty = Property<LiteVoiceOrb, double>(nameof(Level), 0, c => c.Swell());

    /// <summary>Identifies <see cref="Size"/>.</summary>
    public static readonly DependencyProperty SizeProperty = Property<LiteVoiceOrb, LiteVoiceOrbSize>(nameof(Size), LiteVoiceOrbSize.Medium, c => c._kit.Changed());

    /// <summary>Identifies <see cref="ShowsLabel"/>.</summary>
    public static readonly DependencyProperty ShowsLabelProperty = Property<LiteVoiceOrb, bool>(nameof(ShowsLabel), false, c => c._kit.Changed());

    /// <summary>The colors inside: place and radius as parts of the orb, and how much faster or slower than the others they turn.</summary>
    private static readonly (string Color, double X, double Y, double Radius, double Speed)[] Clouds =
    [
        ("LiteBlue600", 0.3, 0.35, 0.62, 1),
        ("LiteCyan400", 0.72, 0.7, 0.55, -1.4),
        ("LiteBlue300", 0.8, 0.2, 0.5, 0.7),
        ("LiteCyan200", 0.3, 0.85, 0.42, -0.8),
    ];

    private readonly Kit _kit;
    private readonly RotateTransform[] _turns = [new(), new(), new(), new()];
    private Storyboard? _spin;
    private Border? _ball;
    private Ellipse? _halo;

    /// <summary>Creates an orb that is ready.</summary>
    public LiteVoiceOrb()
    {
        _kit = new Kit(this, Update);
        Unloaded += (_, _) => _spin?.Stop();
        _kit.Update();
    }

    /// <summary>What happens now. Narrator says it.</summary>
    public LiteVoiceOrbStatus Status { get => (LiteVoiceOrbStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>The loudness from 0 to 1, of the person or of the assistant.</summary>
    public double Level { get => (double)GetValue(LevelProperty); set => SetValue(LevelProperty, value); }

    /// <summary>How big it is.</summary>
    public LiteVoiceOrbSize Size { get => (LiteVoiceOrbSize)GetValue(SizeProperty); set => SetValue(SizeProperty, value); }

    /// <summary>Writes the state under the orb.</summary>
    public bool ShowsLabel { get => (bool)GetValue(ShowsLabelProperty); set => SetValue(ShowsLabelProperty, value); }

    private string Word => Status switch
    {
        LiteVoiceOrbStatus.Listening => Kit.Words.Listening,
        LiteVoiceOrbStatus.Thinking => Kit.Words.Thinking,
        LiteVoiceOrbStatus.Speaking => Kit.Words.Speaking,
        _ => Kit.Words.Ready,
    };

    /// <summary>Seconds for one turn of the colors.</summary>
    private double Turn => Status switch
    {
        LiteVoiceOrbStatus.Listening => 9,
        LiteVoiceOrbStatus.Thinking => 2.5,
        LiteVoiceOrbStatus.Speaking => 6,
        _ => 18,
    };

    private void OnStatusChanged()
    {
        _kit.Changed();
        this.Announce(Word);
    }

    private void Update()
    {
        double side = Size switch { LiteVoiceOrbSize.Small => 64, LiteVoiceOrbSize.Large => 192, _ => 128 };
        var colors = new Grid { Width = side, Height = side, Background = new SolidColorBrush(_kit.Color("LiteBlue500")) };
        for (int i = 0; i < Clouds.Length; i++)
        {
            var (color, x, y, radius, _) = Clouds[i];
            // An angle of its own per layer, going on from where the old one is.
            _turns[i] = new RotateTransform { Angle = _turns[i].Angle };
            var layer = new Grid { Width = side, Height = side, RenderTransform = _turns[i], RenderTransformOrigin = new Point(0.5, 0.5) };
            layer.Children.Add(Glow(_kit.Color(color), x * side, y * side, radius * side, (0, 1), (0.45, 0.85), (1, 0)));
            colors.Children.Add(layer);
        }
        // Light from above, and a soft edge.
        var white = _kit.Color("LiteWhite");
        colors.Children.Add(Glow(white, side * 0.35, side * 0.22, side * 0.42, (0, 0.55), (1, 0)));
        colors.Children.Add(Glow(white, side / 2, side / 2, side / 2, (0.75, 0), (1, 0.25)));

        var center = new Vector3((float)side / 2, (float)side / 2, 0);
        static Vector3Transition? Transition() => Kit.Moves ? new Vector3Transition { Duration = TimeSpan.FromMilliseconds(167) } : null;
        _halo = new Ellipse { Width = side, Height = side, Fill = _kit.Brush("LitePrimary"), CenterPoint = center, ScaleTransition = Transition() };
        _ball = new Border { Width = side, Height = side, CornerRadius = new CornerRadius(side / 2), Child = colors, CenterPoint = center, ScaleTransition = Transition() };
        var orb = new Grid { Margin = new Thickness(side * 0.12), HorizontalAlignment = HorizontalAlignment.Center };
        orb.Children.Add(_halo);
        orb.Children.Add(_ball);
        var label = ShowsLabel ? _kit.Text(Word, "ChatMuted") : null;
        if (label is not null) label.HorizontalAlignment = HorizontalAlignment.Center;
        Content = Kit.Column(16, orb, label);
        AutomationProperties.SetName(this, Word);
        Swell();
        Spin();
    }

    private static Ellipse Glow(Windows.UI.Color color, double x, double y, double radius, params (double Place, double Opacity)[] stops)
    {
        var brush = new RadialGradientBrush();
        foreach (var (place, opacity) in stops)
        {
            brush.GradientStops.Add(new GradientStop { Offset = place, Color = Windows.UI.Color.FromArgb((byte)(opacity * 255), color.R, color.G, color.B) });
        }
        return new Ellipse
        {
            Width = radius * 2,
            Height = radius * 2,
            Margin = new Thickness(x - radius, y - radius, -radius * 2, -radius * 2),
            HorizontalAlignment = HorizontalAlignment.Left,
            VerticalAlignment = VerticalAlignment.Top,
            Fill = brush,
        };
    }

    private void Swell()
    {
        if (_ball is null || _halo is null) return;
        bool isLoud = Kit.Moves && Status is LiteVoiceOrbStatus.Listening or LiteVoiceOrbStatus.Speaking;
        double loud = isLoud ? Math.Clamp(Level, 0, 1) : 0;
        double rest = Kit.Moves && Status == LiteVoiceOrbStatus.Thinking ? 0.92 : 1;
        _ball.Scale = new Vector3((float)(rest * (1 + loud * 0.14)));
        _halo.Scale = new Vector3((float)(1 + loud * 0.5));
        _halo.Opacity = 0.12 + loud * 0.2;
    }

    /// <summary>Turns the colors on from where they are, in the speed of the state.</summary>
    private void Spin()
    {
        if (!Kit.Moves || !IsLoaded) return;
        double[] angles = Array.ConvertAll(_turns, turn => turn.Angle);
        _spin?.Stop();
        _spin = new Storyboard();
        for (int i = 0; i < _turns.Length; i++)
        {
            double speed = Clouds[i].Speed;
            var turn = new DoubleAnimation
            {
                From = angles[i],
                To = angles[i] + 360 * Math.Sign(speed),
                Duration = TimeSpan.FromSeconds(Turn / Math.Abs(speed)),
                RepeatBehavior = RepeatBehavior.Forever,
            };
            Storyboard.SetTarget(turn, _turns[i]);
            Storyboard.SetTargetProperty(turn, "Angle");
            _spin.Children.Add(turn);
        }
        _spin.Begin();
    }
}
