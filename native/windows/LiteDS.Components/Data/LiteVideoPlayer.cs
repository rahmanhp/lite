using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// A video with a poster and a play button in the style of Lite. Once it plays, it has the controls people know from Windows,
/// with full screen and subtitles.
/// </summary>
public sealed partial class LiteVideoPlayer : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteVideoPlayer, string>(nameof(Title), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Source"/>.</summary>
    public static readonly DependencyProperty SourceProperty = Property<LiteVideoPlayer, Uri>(nameof(Source), null, c => c.Open());

    /// <summary>Identifies <see cref="Poster"/>.</summary>
    public static readonly DependencyProperty PosterProperty = Property<LiteVideoPlayer, ImageSource>(nameof(Poster), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Ratio"/>.</summary>
    public static readonly DependencyProperty RatioProperty = Property<LiteVideoPlayer, double>(nameof(Ratio), 1.7777777777777777d, c => c.Fit());

    private readonly Kit _kit;
    private readonly LiteMediaSource _media;
    private MediaPlayerElement? _screen;

    /// <summary>Creates a player without a video.</summary>
    public LiteVideoPlayer()
    {
        _media = new LiteMediaSource(this, Show);
        SizeChanged += (_, _) => Fit();
        Unloaded += (_, _) =>
        {
            _media.Close();
            _screen = null;
        };
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What people see, for Narrator.</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>The video, on the web or in your app.</summary>
    public Uri? Source { get => (Uri?)GetValue(SourceProperty); set => SetValue(SourceProperty, value); }

    /// <summary>The picture before the video starts.</summary>
    public ImageSource? Poster { get => (ImageSource?)GetValue(PosterProperty); set => SetValue(PosterProperty, value); }

    /// <summary>The width divided by the height.</summary>
    public double Ratio { get => (double)GetValue(RatioProperty); set => SetValue(RatioProperty, value); }

    private void Open()
    {
        _media.Open(Source);
        _screen = null;
        _kit.Changed();
    }

    private void Fit()
    {
        if (Content is FrameworkElement content && ActualWidth > 0 && Ratio > 0) content.Height = ActualWidth / Ratio;
    }

    private void Update()
    {
        FrameworkElement inside;
        if (_screen is not null)
        {
            inside = _kit.Host(_screen);
        }
        else
        {
            var button = _kit.Button("", () =>
            {
                _media.Play();
                Show();
            }, "AccentButtonStyle");
            button.Content = new FontIcon { Glyph = "\uE768", FontSize = 24 };
            button.Width = button.Height = 64;
            button.CornerRadius = new CornerRadius(32);
            button.HorizontalAlignment = HorizontalAlignment.Center;
            button.VerticalAlignment = VerticalAlignment.Center;
            button.Describe(Kit.Join(DataKit.Words.Play, Title));
            var cover = new Grid();
            if (Poster is not null) cover.Children.Add(new Image { Source = Poster, Stretch = Stretch.UniformToFill });
            cover.Children.Add(button);
            if (_media.HasFailed)
            {
                var pill = _kit.Tag(DataKit.Words.MediaFailed, "LiteDanger", "LiteBg");
                pill.HorizontalAlignment = HorizontalAlignment.Center;
                pill.VerticalAlignment = VerticalAlignment.Bottom;
                pill.Margin = new Thickness(12);
                cover.Children.Add(pill);
            }
            inside = cover;
        }
        Content = Kit.Say(new Border { CornerRadius = new CornerRadius(8), Background = _kit.Brush("LiteMuted"), Child = inside }, Title);
        Fit();
    }

    private void Show()
    {
        bool hasScreen = _screen is not null;
        if (_media.Player is not null && !hasScreen)
        {
            _screen = new MediaPlayerElement { AreTransportControlsEnabled = true, Stretch = Stretch.Uniform };
            _screen.SetMediaPlayer(_media.Player);
            _kit.Update();
        }
        else if (_media.HasFailed)
        {
            _screen = null;
            _kit.Update();
            this.Announce(DataKit.Words.MediaFailed);
        }
    }
}
