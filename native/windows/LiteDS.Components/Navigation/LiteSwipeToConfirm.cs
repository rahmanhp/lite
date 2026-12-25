using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using System.Threading.Tasks;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// People drag the handle to the end to confirm, so nothing happens by accident. For paying or sending. A click only shakes the
/// handle. With the keyboard and Narrator, a normal press confirms.
/// </summary>
public sealed partial class LiteSwipeToConfirm : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteSwipeToConfirm, string>(nameof(Text), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Glyph"/>.</summary>
    public static readonly DependencyProperty GlyphProperty = Property<LiteSwipeToConfirm, string>(nameof(Glyph), "\uE72A", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Confirm"/>.</summary>
    public static readonly DependencyProperty ConfirmProperty = Property<LiteSwipeToConfirm, Func<Task<bool>>?>(nameof(Confirm), null, c => { });

    private const double HandleSize = 40, Edge = 4;
    private readonly Kit _kit;
    private readonly Grid _track = new() { Height = HandleSize + (Edge * 2), CornerRadius = new CornerRadius(24) };
    private readonly Border _fill = new() { HorizontalAlignment = HorizontalAlignment.Left, CornerRadius = new CornerRadius(24) };
    private readonly Border _handle = new() { Width = HandleSize, Height = HandleSize, CornerRadius = new CornerRadius(20), HorizontalAlignment = HorizontalAlignment.Left };
    private readonly Border _ring = new() { BorderThickness = new Thickness(2), CornerRadius = new CornerRadius(24), IsHitTestVisible = false };
    private readonly TranslateTransform _move = new();
    private double _place, _from;
    private uint? _pointer;
    private DispatcherTimer? _coming;
    private State _state = State.Ready;

    private enum State
    {
        Ready,
        Working,
        Done,
    }

    /// <summary>Creates it without a text.</summary>
    public LiteSwipeToConfirm()
    {
        MaxWidth = 360;
        IsEnabledChanged += (_, _) => _kit?.Changed();
        SizeChanged += (_, _) => Draw();
        _handle.RenderTransform = _move;
        _handle.Margin = new Thickness(Edge, 0, 0, 0);
        _handle.ManipulationMode = ManipulationModes.System | ManipulationModes.TranslateX;
        _handle.PointerPressed += (_, e) =>
        {
            if (!IsEnabled || _state != State.Ready) return;
            _coming?.Stop();
            (_pointer, _from) = (e.Pointer.PointerId, e.GetCurrentPoint(this).Position.X);
            _handle.CapturePointer(e.Pointer);
        };
        _handle.PointerMoved += (_, e) =>
        {
            if (_pointer == e.Pointer.PointerId) Go(Math.Clamp((e.GetCurrentPoint(this).Position.X - _from) / Room, 0, 1));
        };
        _handle.PointerReleased += (_, e) => _handle.ReleasePointerCapture(e.Pointer);
        _handle.PointerCaptureLost += async (_, _) =>
        {
            if (_pointer is null) return;
            _pointer = null;
            if (_place >= 0.9) await Run();
            else if (_place < 0.02) Shake();
            else Back();
        };
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What it does, such as Swipe to pay $24.00.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>The icon on the handle.</summary>
    public string Glyph { get => (string)GetValue(GlyphProperty); set => SetValue(GlyphProperty, value); }

    /// <summary>What happens at the end. It may take its time: a ring turns until it returns. Return false when it failed, and the handle goes back.</summary>
    public Func<Task<bool>>? Confirm { get => (Func<Task<bool>>?)GetValue(ConfirmProperty); set => SetValue(ConfirmProperty, value); }

    private double Room => Math.Max(1, ActualWidth - HandleSize - (Edge * 2));

    private void Update()
    {
        _track.Children.Clear();
        _track.Background = _kit.Brush("LiteMuted");
        _ring.BorderBrush = _kit.Brush("LiteRing");
        _ring.Opacity = 0;
        // The keyboard and Narrator use this button; the mouse goes to the handle under it.
        var button = _kit.RowButton(new Grid(), Shown, async () => await Run(), 0);
        (button.Opacity, button.IsHitTestVisible, button.VerticalAlignment) = (0, false, VerticalAlignment.Stretch);
        button.GotFocus += (_, _) => _ring.Opacity = button.FocusState == FocusState.Keyboard ? 1 : 0;
        button.LostFocus += (_, _) => _ring.Opacity = 0;
        _track.Children.Add(_fill);
        _track.Children.Add(_label = _kit.Text(Shown, "ChatStrong", oneLine: true));
        (_label.HorizontalAlignment, _label.Margin) = (HorizontalAlignment.Center, new Thickness(HandleSize + 12, 0, HandleSize + 12, 0));
        AutomationProperties.SetAccessibilityView(_label, AccessibilityView.Raw);
        foreach (var part in new UIElement[] { _handle, button, _ring }) _track.Children.Add(part);
        Content = _track;
        Draw();
    }

    private TextBlock? _label;

    private string Shown => _state switch { State.Working => NavigationKit.Words.Working, State.Done => NavigationKit.Words.Done, _ => Text };

    private void Go(double place)
    {
        _place = place;
        Draw();
    }

    private void Draw()
    {
        if (_label is null) return;
        string fill = _state == State.Done ? "LiteSuccess" : "LitePrimary";
        _move.X = Room * _place;
        _fill.Width = _place > 0 ? HandleSize + (Edge * 2) + (Room * _place) : 0;
        _fill.Background = _kit.Brush(fill);
        _handle.Background = _kit.Brush(!IsEnabled ? "LiteLineStrong" : _place > 0 ? "LiteBg" : "LitePrimary");
        if (_state == State.Working)
        {
            if (_handle.Child is not ProgressRing) _handle.Child = _kit.Spinner(18);
        }
        else
        {
            var icon = _kit.Icon(_state == State.Done ? Kit.Check : Glyph, !IsEnabled ? "LiteFgMuted" : _place > 0 ? fill : "LitePrimaryFg");
            icon.HorizontalAlignment = HorizontalAlignment.Center;
            _handle.Child = icon;
        }
        // The green turns light in Dark, so the text on it takes the color of the page.
        _label.Foreground = _kit.Brush(!IsEnabled ? "LiteFgSubtle" : _place <= 0.5 ? "LiteFg" : _state == State.Done ? "LiteBg" : "LitePrimaryFg");
        _label.Opacity = _state == State.Ready ? Math.Max(0, 1 - (_place * 2)) : 1;
    }

    private void Back()
    {
        _coming?.Stop();
        double from = _place;
        int steps = Kit.Moves ? 12 : 1, step = 0;
        _coming = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(16) };
        _coming.Tick += (_, _) =>
        {
            double left = 1 - (++step / (double)steps);
            Go(from * left * left);
            if (step == steps) _coming.Stop();
        };
        _coming.Start();
    }

    private void Shake()
    {
        if (!Kit.Moves) return;
        var frames = new DoubleAnimationUsingKeyFrames { EnableDependentAnimation = true };
        foreach (var (time, value) in new[] { (0, 0d), (120, 14), (240, 0), (330, 6), (420, 0) }) frames.KeyFrames.Add(new EasingDoubleKeyFrame { KeyTime = KeyTime.FromTimeSpan(TimeSpan.FromMilliseconds(time)), Value = value });
        Storyboard.SetTarget(frames, _move);
        Storyboard.SetTargetProperty(frames, "X");
        var shake = new Storyboard { Children = { frames } };
        shake.Completed += (_, _) => shake.Stop();
        shake.Begin();
    }

    private async Task Run()
    {
        if (_state != State.Ready || !IsEnabled) return;
        _state = State.Working;
        _kit.Update();
        this.Announce(NavigationKit.Words.Working);
        Go(1);
        bool worked = Confirm is null || await Confirm();
        _state = worked ? State.Done : State.Ready;
        _kit.Update();
        if (worked) this.Announce(NavigationKit.Words.Done);
        else Back();
    }
}
