using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What one person said, for a <see cref="LiteTranscript"/>.</summary>
/// <param name="Speaker">Who said it.</param>
/// <param name="Start">Seconds from the start of the recording.</param>
/// <param name="End">Seconds from the start of the recording.</param>
/// <param name="Text">The words.</param>
/// <param name="IsInterim">Still being heard: the words can change.</param>
public sealed record LiteTranscriptSegment(string Speaker, double Start, double End, string Text, bool IsInterim = false);

/// <summary>
/// What was said, by whom and when. With a recording, it lights up the words as they play, scrolls along, and plays from any
/// line. Live, new lines come in at the end and words that can still change are muted.
/// </summary>
public sealed partial class LiteTranscript : UserControl
{
    /// <summary>Identifies <see cref="Segments"/>.</summary>
    public static readonly DependencyProperty SegmentsProperty = Property<LiteTranscript, IReadOnlyList<LiteTranscriptSegment>>(nameof(Segments), [], c => c.OnSegmentsChanged());

    /// <summary>Identifies <see cref="Time"/>.</summary>
    public static readonly DependencyProperty TimeProperty = Property<LiteTranscript, double>(nameof(Time), double.NaN, c => c.OnTimeChanged());

    /// <summary>Identifies <see cref="CanSeek"/>.</summary>
    public static readonly DependencyProperty CanSeekProperty = Property<LiteTranscript, bool>(nameof(CanSeek), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly ScrollViewer _scroll = new() { MaxHeight = 360 };
    private readonly Button _back;
    private FrameworkElement? _row;
    private TextBlock? _words;
    private bool _isFollowing = true;
    private int _shown = -1;
    private DateTime _ownScroll;

    /// <summary>Creates an empty transcript.</summary>
    public LiteTranscript()
    {
        _back = new Button { HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Bottom, Margin = new Thickness(0, 0, 0, 12), Visibility = Visibility.Collapsed };
        _back.Click += (_, _) => FollowAgain();
        // Only the reader stops following, not the scroll this control starts.
        _scroll.ViewChanged += (_, _) =>
        {
            if (DateTime.UtcNow < _ownScroll) return;
            _isFollowing = double.IsNaN(Time) && _scroll.VerticalOffset >= _scroll.ScrollableHeight - 24;
            _back.Visibility = Shown(!_isFollowing);
        };
        _kit = new Kit(this, Update);
        Loaded += (_, _) => Follow();
        _kit.Update();
    }

    /// <summary>The person wants to play from this place, in seconds.</summary>
    public event EventHandler<double>? SeekRequested;

    /// <summary>What was said, in order.</summary>
    public IReadOnlyList<LiteTranscriptSegment> Segments { get => (IReadOnlyList<LiteTranscriptSegment>)GetValue(SegmentsProperty); set => SetValue(SegmentsProperty, value); }

    /// <summary>Where the recording is, in seconds. Leave it out for a live transcript.</summary>
    public double Time { get => (double)GetValue(TimeProperty); set => SetValue(TimeProperty, value); }

    /// <summary>Makes every line a button that plays from there.</summary>
    public bool CanSeek { get => (bool)GetValue(CanSeekProperty); set => SetValue(CanSeekProperty, value); }

    /// <summary>The line that plays, or the last one while it is live.</summary>
    internal int NowIndex => double.IsNaN(Time) ? Segments.Count - 1 : Math.Max(0, Segments.TakeWhile(segment => segment.Start <= Time).Count() - 1);

    private void OnSegmentsChanged()
    {
        _kit.Changed();
        Follow();
    }

    private void OnTimeChanged()
    {
        if (NowIndex == _shown && _words is not null && !double.IsNaN(Time))
        {
            Write(_words, Segments[_shown], true);
            return;
        }
        _kit.Changed();
        Follow();
    }

    private void FollowAgain()
    {
        _isFollowing = true;
        _back.Visibility = Visibility.Collapsed;
        Follow();
    }

    /// <summary>The line that plays in the middle, or the end while it is live.</summary>
    private void Follow()
    {
        if (!_isFollowing || !IsLoaded || _row is null) return;
        _scroll.UpdateLayout();
        double top = _row.TransformToVisual((UIElement)_scroll.Content).TransformPoint(new Point()).Y;
        double place = double.IsNaN(Time) ? _scroll.ScrollableHeight : top - (_scroll.ViewportHeight - _row.ActualHeight) / 2;
        place = Math.Clamp(place, 0, _scroll.ScrollableHeight);
        if (Math.Abs(place - _scroll.VerticalOffset) < 1) return;
        _ownScroll = DateTime.UtcNow.AddMilliseconds(800);
        _scroll.ChangeView(null, place, null, !Kit.Moves);
    }

    private void Update()
    {
        _shown = NowIndex;
        _row = null;
        _words = null;
        var speakers = Segments.Select(segment => segment.Speaker).Distinct().ToList();
        var lines = new StackPanel { Padding = new Thickness(8) };
        for (int i = 0; i < Segments.Count; i++) lines.Children.Add(Row(i, speakers.IndexOf(Segments[i].Speaker)));
        _scroll.Content = lines;
        _back.Content = Kit.Row(8, new FontIcon { Glyph = Kit.Down, FontSize = 12 }, new TextBlock { Text = Kit.Words.BackToNow });
        var body = new Grid();
        body.Children.Add(_kit.Host(_scroll));
        body.Children.Add(_kit.Host(_back));
        Content = Kit.Say(_kit.Card(body, 0), Kit.Words.Transcript);
    }

    private Grid Row(int index, int speaker)
    {
        var segment = Segments[index];
        bool isFirst = index == 0 || Segments[index - 1].Speaker != segment.Speaker, isPlaying = index == _shown && !double.IsNaN(Time);
        var words = _kit.Text("");
        Write(words, segment, isPlaying);
        string start = CodeText.Clock(segment.Start);
        var line = Kit.Columns("*,Auto", 12, words, _kit.Text(start, "ChatCaption"));
        string spoken = Kit.Join(segment.Speaker, segment.Text);
        FrameworkElement body = CanSeek
            ? _kit.RowButton(line, Kit.Join(spoken, Kit.Words.PlayFrom(start)), () =>
            {
                SeekRequested?.Invoke(this, segment.Start);
                FollowAgain();
            })
            : Kit.Say(new Border { Padding = new Thickness(8, 6, 8, 6), Child = line }, spoken);
        var place = new Border { CornerRadius = new CornerRadius(4), Background = isPlaying ? _kit.Brush("LiteSurface") : null, Child = body };
        if (index == _shown)
        {
            _row = place;
            _words = words;
        }
        TextBlock? name = null;
        Border? letter = null;
        if (isFirst)
        {
            name = _kit.Text(segment.Speaker, "ChatCaption", "LiteFg");
            name.FontWeight = FontWeights.SemiBold;
            name.Margin = new Thickness(8, 4, 8, 4);
            letter = ChatLetter.Create(this, segment.Speaker, speaker, 24);
            letter.VerticalAlignment = VerticalAlignment.Top;
        }
        var row = Kit.Columns("24,*", 8, letter, Kit.Column(0, name, place));
        row.Margin = new Thickness(0, isFirst && index > 0 ? 12 : 0, 0, 0);
        return row;
    }

    private void Write(TextBlock words, LiteTranscriptSegment segment, bool isPlaying)
    {
        words.Inlines.Clear();
        int said = isPlaying ? CodeText.Said(segment.Text, segment.Start, segment.End, Time)
            : segment.IsInterim || segment.Start > Time ? 0 : segment.Text.Length;
        if (said > 0) words.Inlines.Add(_kit.Run(segment.Text[..said], "LiteFg"));
        if (said < segment.Text.Length) words.Inlines.Add(_kit.Run(segment.Text[said..], "LiteFgMuted"));
    }
}
