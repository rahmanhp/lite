using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// Plays a sound: a song, a podcast or a voice message. With <see cref="Peaks"/> it draws the sound itself as the slider. The
/// speed is in the menu.
/// </summary>
public sealed partial class LiteAudioPlayer : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteAudioPlayer, string>(nameof(Title), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Details"/>.</summary>
    public static readonly DependencyProperty DetailsProperty = Property<LiteAudioPlayer, string>(nameof(Details), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Source"/>.</summary>
    public static readonly DependencyProperty SourceProperty = Property<LiteAudioPlayer, Uri>(nameof(Source), null, c => c.Open());

    /// <summary>Identifies <see cref="Duration"/>.</summary>
    public static readonly DependencyProperty DurationProperty = Property<LiteAudioPlayer, double>(nameof(Duration), 0d, c => c.Open());

    /// <summary>Identifies <see cref="Peaks"/>.</summary>
    public static readonly DependencyProperty PeaksProperty = Property<LiteAudioPlayer, IReadOnlyList<double>>(nameof(Peaks), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Cover"/>.</summary>
    public static readonly DependencyProperty CoverProperty = Property<LiteAudioPlayer, ImageSource>(nameof(Cover), null, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly LiteMediaSource _media;
    private readonly Slider _slider = new() { VerticalAlignment = VerticalAlignment.Center, SmallChange = 5, LargeChange = 15, IsThumbToolTipEnabled = false };
    private readonly Border _ring = new() { CornerRadius = new CornerRadius(4), BorderThickness = new Thickness(2), Margin = new Thickness(-4) };
    private readonly List<Border> _bars = [];
    private Button? _play;
    private TextBlock? _time;
    private bool _isShowing, _hadFailed;

    /// <summary>Creates a player without a sound.</summary>
    public LiteAudioPlayer()
    {
        _media = new LiteMediaSource(this, Show);
        _slider.ValueChanged += (_, e) =>
        {
            if (!_isShowing) _media.Seek(e.NewValue);
        };
        _slider.GotFocus += (_, _) => _ring.BorderBrush = _slider.FocusState == FocusState.Keyboard ? _kit?.Brush("LiteRing") : null;
        _slider.LostFocus += (_, _) => _ring.BorderBrush = null;
        Unloaded += (_, _) => _media.Close();
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What people hear.</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>One line under the title, such as the artist.</summary>
    public string? Details { get => (string?)GetValue(DetailsProperty); set => SetValue(DetailsProperty, value); }

    /// <summary>The sound, on the web or in your app.</summary>
    public Uri? Source { get => (Uri?)GetValue(SourceProperty); set => SetValue(SourceProperty, value); }

    /// <summary>How long it is in seconds, to show before it is loaded.</summary>
    public double Duration { get => (double)GetValue(DurationProperty); set => SetValue(DurationProperty, value); }

    /// <summary>How loud the sound is over time, from 0 to 1. About 60 numbers look right.</summary>
    public IReadOnlyList<double> Peaks { get => (IReadOnlyList<double>)GetValue(PeaksProperty); set => SetValue(PeaksProperty, value); }

    /// <summary>A square picture next to the title.</summary>
    public ImageSource? Cover { get => (ImageSource?)GetValue(CoverProperty); set => SetValue(CoverProperty, value); }

    private void Open()
    {
        if (_media.Source != Source) _media.Open(Source);
        _media.Duration = Duration;
        _kit.Changed();
    }

    private void Update()
    {
        var play = _play = _kit.Button("", _media.Toggle, "AccentButtonStyle");
        play.Content = new FontIcon { FontSize = 16 };
        play.Width = play.Height = 40;
        play.Padding = new Thickness(0);
        play.CornerRadius = new CornerRadius(20);
        _time = _kit.Text("", "ChatCaption", oneLine: true);
        _hadFailed = _media.HasFailed;

        FrameworkElement track = _kit.Host(_slider);
        _bars.Clear();
        _slider.Opacity = Peaks.Count > 0 ? 0 : 1;
        if (Peaks.Count > 0)
        {
            foreach (double peak in Peaks) _bars.Add(new Border { Height = Math.Max(3, 36 * Math.Clamp(peak, 0, 1)), CornerRadius = new CornerRadius(1), VerticalAlignment = VerticalAlignment.Center });
            // The slider lies on the bars without being seen: it takes the mouse, the keys and Narrator.
            var wave = new Grid { Height = 40 };
            wave.Children.Add(Kit.Shares(2, [.. _bars.Select(bar => (1d, (UIElement?)bar))]));
            wave.Children.Add(_kit.Host(_ring));
            wave.Children.Add(track);
            track = wave;
        }

        var speed = DataKit.Submenu(DataKit.Words.Speed, "\uEC4A", new[] { 0.75, 1, 1.25, 1.5, 2 }.Select(value =>
        {
            var item = new RadioMenuFlyoutItem { Text = value.ToString("0.##", CultureInfo.CurrentCulture) + "×", IsChecked = _media.Speed == value };
            item.Click += (_, _) => _media.SetSpeed(value);
            return item;
        }));
        var menu = _kit.Menu(Title, DataKit.Entry(DataKit.Words.Back15, "\uED3C", () => _media.Seek(_media.Position - 15)),
            DataKit.Entry(DataKit.Words.Forward15, "\uED3D", () => _media.Seek(_media.Position + 15)), speed);
        var cover = Cover is null ? null : new Border { Width = 40, Height = 40, CornerRadius = new CornerRadius(4), Background = new ImageBrush { ImageSource = Cover, Stretch = Stretch.UniformToFill } };
        var head = Kit.Columns("Auto,Auto,*,Auto", 12, cover, play, _kit.Lines(Title, Details), menu);
        var under = _media.HasFailed ? _kit.Text(DataKit.Words.MediaFailed, "ChatCaptionDanger") : _time;
        Content = _kit.Card(Kit.Column(8, head, track, under));
        Show();
    }

    /// <summary>Changes only what moves, so the focus and the menu stay.</summary>
    private void Show()
    {
        if (_play is null || _time is null) return;
        if (_hadFailed != _media.HasFailed)
        {
            _kit.Update();
            if (_media.HasFailed) this.Announce(DataKit.Words.MediaFailed);
            return;
        }
        ((FontIcon)_play.Content).Glyph = _media.IsPlaying ? "\uE769" : "\uE768";
        _play.Describe(_media.IsPlaying ? DataKit.Words.Pause : DataKit.Words.Play);
        string time = $"{LiteMediaSource.Clock(_media.Position)} / {LiteMediaSource.Clock(_media.Duration)}";
        _time.Text = _media.Speed == 1 ? time : $"{time} · {_media.Speed.ToString("0.##", CultureInfo.CurrentCulture)}×";
        _isShowing = true;
        _slider.IsEnabled = _media.Duration > 0;
        _slider.Maximum = Math.Max(1, _media.Duration);
        _slider.Value = _media.Position;
        _isShowing = false;
        AutomationProperties.SetName(_slider, DataKit.Words.Position);
        AutomationProperties.SetItemStatus(_slider, time);
        double part = _media.Duration > 0 ? _media.Position / _media.Duration * _bars.Count : 0;
        Brush played = _kit.Brush("LitePrimary"), left = _kit.Brush("LiteLineStrong");
        for (int i = 0; i < _bars.Count; i++) _bars[i].Background = i < part ? played : left;
    }
}
