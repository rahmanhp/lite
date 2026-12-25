using System;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Media.Core;
using Windows.Media.Playback;

namespace LiteDS.Components;

/// <summary>
/// Plays one sound or video for its control. The player of Windows is made on the first press of play, so a page with many
/// players stays light.
/// </summary>
internal sealed class LiteMediaSource(FrameworkElement owner, Action changed)
{
    private readonly DispatcherTimer _clock = new() { Interval = TimeSpan.FromMilliseconds(250) };
    private bool _isReady;

    public MediaPlayer? Player { get; private set; }

    public Uri? Source { get; private set; }

    public bool IsPlaying { get; private set; }

    public bool HasFailed { get; private set; }

    /// <summary>In seconds. 0 while it is not known.</summary>
    public double Duration { get; set; }

    public double Position { get; private set; }

    public double Speed { get; private set; } = 1;

    /// <summary>Another file: stops the old one.</summary>
    public void Open(Uri? source)
    {
        Close();
        Source = source;
        Position = 0;
        HasFailed = false;
    }

    public void Toggle()
    {
        if (IsPlaying) Player?.Pause();
        else Play();
    }

    public void Play()
    {
        try
        {
            if (Player is null || HasFailed) Start();
            if (Duration > 0 && Position >= Duration - 0.3) Seek(0);
            Player?.Play();
        }
        catch (Exception)
        {
            // Windows without its media parts, such as Windows N.
            Fail();
        }
    }

    public void Seek(double seconds)
    {
        Position = Math.Clamp(seconds, 0, Duration > 0 ? Duration : double.MaxValue);
        if (Player is not null && _isReady) Player.PlaybackSession.Position = TimeSpan.FromSeconds(Position);
        changed();
    }

    public void SetSpeed(double speed)
    {
        Speed = speed;
        if (Player is not null) Player.PlaybackSession.PlaybackRate = speed;
        changed();
    }

    public void Close()
    {
        _clock.Stop();
        Player?.Dispose();
        Player = null;
        _isReady = false;
        IsPlaying = false;
    }

    private void Start()
    {
        Close();
        HasFailed = false;
        if (Source is null) throw new InvalidOperationException("There is nothing to play.");
        var player = new MediaPlayer { Source = MediaSource.CreateFromUri(Source) };
        Player = player;
        _clock.Tick -= OnTick;
        _clock.Tick += OnTick;
        // Its events come from another thread.
        void Later(Action action) => owner.DispatcherQueue.TryEnqueue(() =>
        {
            if (Player != player) return;
            action();
            changed();
        });
        player.MediaOpened += (_, _) => Later(() =>
        {
            _isReady = true;
            Duration = player.PlaybackSession.NaturalDuration.TotalSeconds;
            player.PlaybackSession.PlaybackRate = Speed;
            if (Position > 0) player.PlaybackSession.Position = TimeSpan.FromSeconds(Position);
        });
        player.MediaFailed += (_, _) => Later(Fail);
        player.MediaEnded += (_, _) => Later(() => Position = Duration);
        player.PlaybackSession.PlaybackStateChanged += (_, _) => Later(() =>
        {
            IsPlaying = player.PlaybackSession.PlaybackState is MediaPlaybackState.Playing or MediaPlaybackState.Buffering;
            if (IsPlaying) _clock.Start();
            else _clock.Stop();
        });
    }

    private void OnTick(object? sender, object e)
    {
        if (Player is null) return;
        Position = Player.PlaybackSession.Position.TotalSeconds;
        changed();
    }

    private void Fail()
    {
        Close();
        HasFailed = true;
        changed();
    }

    public static string Clock(double seconds)
    {
        var time = TimeSpan.FromSeconds(double.IsFinite(seconds) ? Math.Max(0, seconds) : 0);
        return time.ToString(time.TotalHours >= 1 ? @"h\:mm\:ss" : @"m\:ss", CultureInfo.InvariantCulture);
    }
}
