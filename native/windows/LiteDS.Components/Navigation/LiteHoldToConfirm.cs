using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Windows.Foundation;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// A button for something that can't be undone: people keep it pressed until it is full. A short press says what to do. With
/// the keyboard and Narrator, a second press confirms.
/// </summary>
public sealed partial class LiteHoldToConfirm : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteHoldToConfirm, string>(nameof(Text), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Glyph"/>.</summary>
    public static readonly DependencyProperty GlyphProperty = Property<LiteHoldToConfirm, string>(nameof(Glyph), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsDangerous"/>.</summary>
    public static readonly DependencyProperty IsDangerousProperty = Property<LiteHoldToConfirm, bool>(nameof(IsDangerous), true, c => c._kit.Changed());

    /// <summary>Identifies <see cref="HoldTime"/>.</summary>
    public static readonly DependencyProperty HoldTimeProperty = Property<LiteHoldToConfirm, TimeSpan>(nameof(HoldTime), TimeSpan.FromMilliseconds(1200), c => { });

    private readonly Kit _kit;
    private readonly ScaleTransform _fill = new() { ScaleX = 0 };
    private readonly RectangleGeometry _part = new();
    // These two stay: a clip belongs to one element only.
    private readonly Grid _face = new() { MinHeight = 36, CornerRadius = new CornerRadius(4) }, _full = new();
    private Storyboard? _filling;
    private DispatcherTimer? _holding, _hinting;
    private string? _hint;
    private bool _isDone, _isPointer;

    /// <summary>Creates it without a text.</summary>
    public LiteHoldToConfirm()
    {
        HorizontalAlignment = HorizontalAlignment.Left;
        _part.Transform = _fill;
        _full.Clip = _part;
        _full.SizeChanged += (_, e) => _part.Rect = new Rect(0, 0, e.NewSize.Width, e.NewSize.Height);
        AutomationProperties.SetAccessibilityView(_face, AccessibilityView.Raw);
        IsEnabledChanged += (_, _) => _kit?.Changed();
        Unloaded += (_, _) => _holding?.Stop();
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People held the button long enough.</summary>
    public event EventHandler? Confirmed;

    /// <summary>What the button does, such as Hold to delete.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>An icon before the text.</summary>
    public string Glyph { get => (string)GetValue(GlyphProperty); set => SetValue(GlyphProperty, value); }

    /// <summary>Red, for deleting. Turn it off for something big that is not dangerous, such as publishing.</summary>
    public bool IsDangerous { get => (bool)GetValue(IsDangerousProperty); set => SetValue(IsDangerousProperty, value); }

    /// <summary>How long to hold.</summary>
    public TimeSpan HoldTime { get => (TimeSpan)GetValue(HoldTimeProperty); set => SetValue(HoldTimeProperty, value); }

    private void Update()
    {
        var words = NavigationKit.Words;
        string shown = _isDone ? words.Done : _hint ?? Text;
        string? glyph = _isDone ? Kit.Check : Glyph.Length > 0 ? Glyph : null;
        string tone = IsDangerous ? "LiteDanger" : "LiteLink";
        StackPanel Row(string text, string? icon, string color)
        {
            var label = _kit.Text(text, "ChatStrong", color, oneLine: true);
            var row = Kit.Row(8, icon is null ? null : _kit.Icon(icon, color, 14), label);
            (row.HorizontalAlignment, row.Margin) = (HorizontalAlignment.Center, new Thickness(20, 0, 20, 0));
            return row;
        }

        _face.Children.Clear();
        _face.Background = _kit.Brush(!IsEnabled ? "LiteMuted" : IsDangerous ? "LiteDangerSubtle" : "LitePrimarySubtle");
        // The widest text decides the size, so the button does not jump.
        foreach (string text in new[] { Text, words.KeepHolding, words.PressAgain })
        {
            var wide = Row(text, Glyph.Length > 0 ? Glyph : null, tone);
            wide.Opacity = 0;
            _face.Children.Add(wide);
        }
        _face.Children.Add(Row(shown, glyph, IsEnabled ? tone : "LiteFgSubtle"));
        // The same words in white, over the part that is full.
        _full.Background = _kit.Brush(IsDangerous ? "LiteDangerSolid" : "LitePrimary");
        _full.Children.Clear();
        _full.Children.Add(Row(shown, glyph, "LitePrimaryFg"));
        _face.Children.Add(_full);

        if (Content is Button old)
        {
            AutomationProperties.SetItemStatus(old, shown == Text ? "" : shown);
            AutomationProperties.SetName(old, Text);
            return;
        }
        var button = _kit.RowButton(_face, Text, Click, 0);
        button.Padding = default;
        button.BorderThickness = default;
        button.AddHandler(PointerPressedEvent, new PointerEventHandler((_, _) => Start()), true);
        button.AddHandler(PointerReleasedEvent, new PointerEventHandler((_, _) => Stop()), true);
        button.PointerCaptureLost += (_, _) => Stop();
        button.PointerCanceled += (_, _) => Stop();
        Content = button;
    }

    private void Start()
    {
        _isPointer = true;
        if (_isDone || _holding is not null) return;
        _filling = NavigationKit.Fill(_fill, "ScaleX", 1, HoldTime.TotalMilliseconds);
        _holding = NavigationKit.After(HoldTime.TotalMilliseconds, Finish);
    }

    private void Stop()
    {
        // The click of the same press comes before this is over.
        DispatcherQueue.TryEnqueue(() => _isPointer = false);
        if (_holding is null) return;
        _holding.Stop();
        _holding = null;
        if (_isDone) return;
        Hint(NavigationKit.Words.KeepHolding);
        _filling = DataKit.Glide(_fill, "ScaleX", 0, 350);
    }

    private void Click()
    {
        if (_isPointer || _isDone) return;
        if (_hint != NavigationKit.Words.PressAgain)
        {
            Hint(NavigationKit.Words.PressAgain);
            return;
        }
        _filling = NavigationKit.Fill(_fill, "ScaleX", 1, 1);
        Finish();
    }

    private void Hint(string text)
    {
        _hint = text;
        _kit.Update();
        this.Announce(text);
        _hinting?.Stop();
        _hinting = NavigationKit.After(2500, () =>
        {
            _hint = null;
            _kit.Update();
        });
    }

    private void Finish()
    {
        _holding = null;
        _hinting?.Stop();
        _hint = null;
        _isDone = true;
        _kit.Update();
        this.Announce(NavigationKit.Words.Done);
        Confirmed?.Invoke(this, EventArgs.Empty);
        NavigationKit.After(2000, () =>
        {
            _isDone = false;
            _kit.Update();
            _filling = DataKit.Glide(_fill, "ScaleX", 0, 350);
        });
    }
}
