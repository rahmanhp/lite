using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;
using Windows.System;
using System.Threading.Tasks;
using System.Globalization;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A thin line that shows how far people are in a long text. Put it above or over the <see cref="ScrollViewer"/> it watches.</summary>
public sealed partial class LiteScrollProgress : UserControl
{
    /// <summary>Identifies <see cref="Target"/>.</summary>
    public static readonly DependencyProperty TargetProperty = Property<LiteScrollProgress, ScrollViewer?>(nameof(Target), null, c => c._watch.Follow(c.Target));

    private readonly Kit _kit;
    private readonly ScrollWatch _watch;
    // Only for Narrator. Its own line comes loose from the start when the value goes down fast.
    private readonly ProgressBar _bar = new() { Maximum = 1, MinHeight = 3, Height = 3, Opacity = 0 };
    private readonly ScaleTransform _share = new() { ScaleX = 0 };

    /// <summary>Creates it without a place to watch.</summary>
    public LiteScrollProgress()
    {
        _watch = new ScrollWatch(this, value => _share.ScaleX = _bar.Value = value);
        _kit = new Kit(this, () =>
        {
            AutomationProperties.SetName(_bar, NavigationKit.Words.ReadingProgress);
            if (_bar.Parent is Grid old) old.Children.Clear();
            var track = new Border { Height = 1, Background = _kit!.Brush("LiteLineStrong"), VerticalAlignment = VerticalAlignment.Center };
            var line = new Border { Height = 3, CornerRadius = new CornerRadius(1.5), Background = _kit.Brush("LitePrimary"), RenderTransform = _share };
            Content = new Grid { Height = 3, Children = { track, line, _bar } };
        });
        _kit.Update();
    }

    /// <summary>The place it watches.</summary>
    public ScrollViewer? Target { get => (ScrollViewer?)GetValue(TargetProperty); set => SetValue(TargetProperty, value); }

    /// <summary>How far people are, from 0 to 1.</summary>
    public double Progress => _watch.Progress;
}

/// <summary>
/// A round button that goes back to the top. It shows up after a part of the page, and the ring around it shows how far people
/// are. Put it over the bottom corner of the <see cref="ScrollViewer"/> it watches.
/// </summary>
public sealed partial class LiteScrollToTop : UserControl
{
    /// <summary>Identifies <see cref="Target"/>.</summary>
    public static readonly DependencyProperty TargetProperty = Property<LiteScrollToTop, ScrollViewer?>(nameof(Target), null, c => c._watch.Follow(c.Target));

    /// <summary>Identifies <see cref="ShowsAfter"/>.</summary>
    public static readonly DependencyProperty ShowsAfterProperty = Property<LiteScrollToTop, double>(nameof(ShowsAfter), 0.1d, c => c.Draw());

    private readonly Kit _kit;
    private readonly ScrollWatch _watch;
    private readonly ProgressRing _ring = new() { Maximum = 1, IsHitTestVisible = false };
    private bool _isShown;

    /// <summary>Creates it without a place to watch.</summary>
    public LiteScrollToTop()
    {
        Opacity = 0;
        OpacityTransition = new ScalarTransition { Duration = TimeSpan.FromMilliseconds(Kit.Moves ? 250 : 0) };
        _watch = new ScrollWatch(this, _ => Draw());
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The place it watches.</summary>
    public ScrollViewer? Target { get => (ScrollViewer?)GetValue(TargetProperty); set => SetValue(TargetProperty, value); }

    /// <summary>The share of the page after which it shows up.</summary>
    public double ShowsAfter { get => (double)GetValue(ShowsAfterProperty); set => SetValue(ShowsAfterProperty, value); }

    private void Update()
    {
        var button = _kit.IconButton(Kit.Up, NavigationKit.Words.BackToTop, () => Target?.ChangeView(null, 0, null, !Kit.Moves));
        button.CornerRadius = new CornerRadius(20);
        button.Width = button.Height = 36;
        _ring.Style = this.Find("ChatRing");
        _ring.Width = _ring.Height = 40;
        AutomationProperties.SetAccessibilityView(_ring, AccessibilityView.Raw);
        var hosted = _kit.Host(_ring);
        hosted.IsHitTestVisible = false;
        var face = _kit.Floating(new Grid { Children = { hosted, button } }, 22, 1);
        face.Width = face.Height = 44;
        Content = face;
        Draw();
    }

    private void Draw()
    {
        _ring.Value = _watch.Progress;
        bool shows = _watch.Progress > ShowsAfter;
        if (shows == _isShown && Opacity == (shows ? 1 : 0)) return;
        _isShown = IsHitTestVisible = shows;
        Opacity = shows ? 1 : 0;
        // Hidden from the keyboard and Narrator too.
        if (Content is Border { Child: Grid grid } && grid.Children[^1] is Button button) button.IsEnabled = shows;
    }
}

/// <summary>Follows how far a <see cref="ScrollViewer"/> is scrolled.</summary>
internal sealed class ScrollWatch
{
    private readonly Action<double> _changed;
    private ScrollViewer? _target;

    public ScrollWatch(FrameworkElement owner, Action<double> changed)
    {
        _changed = changed;
        Kit.Gone(owner, Leave);
        owner.Loaded += (_, _) => Enter();
    }

    public double Progress { get; private set; }

    public void Follow(ScrollViewer? target)
    {
        Leave();
        _target = target;
        Enter();
    }

    private void Enter()
    {
        if (_target is null) return;
        Leave();
        _target.ViewChanged += Moved;
        _target.SizeChanged += Sized;
        Read();
    }

    private void Leave()
    {
        if (_target is null) return;
        _target.ViewChanged -= Moved;
        _target.SizeChanged -= Sized;
    }

    private void Moved(object? sender, ScrollViewerViewChangedEventArgs e) => Read();

    private void Sized(object sender, SizeChangedEventArgs e) => Read();

    private void Read()
    {
        Progress = _target is { ScrollableHeight: > 0 } ? Math.Clamp(_target.VerticalOffset / _target.ScrollableHeight, 0, 1) : 0;
        _changed(Progress);
    }
}
