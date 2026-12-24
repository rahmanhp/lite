using System;
using Microsoft.UI.Dispatching;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.ApplicationModel.DataTransfer;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What the person thinks of a reply.</summary>
public enum LiteMessageRating
{
    /// <summary>Not rated.</summary>
    None,

    /// <summary>A good reply.</summary>
    Good,

    /// <summary>A bad reply.</summary>
    Bad,
}

/// <summary>Copy, rate and try again, under a reply.</summary>
public sealed partial class LiteMessageActions : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteMessageActions, string>(nameof(Text), "", c => c.Update());

    /// <summary>Identifies <see cref="Rating"/>.</summary>
    public static readonly DependencyProperty RatingProperty =
        Property<LiteMessageActions, LiteMessageRating>(nameof(Rating), LiteMessageRating.None, c => c.Update());

    /// <summary>Identifies <see cref="CanRate"/>.</summary>
    public static readonly DependencyProperty CanRateProperty = Property<LiteMessageActions, bool>(nameof(CanRate), false, c => c.Update());

    /// <summary>Identifies <see cref="CanRetry"/>.</summary>
    public static readonly DependencyProperty CanRetryProperty = Property<LiteMessageActions, bool>(nameof(CanRetry), false, c => c.Update());

    private readonly DispatcherQueueTimer _timer;
    private bool _copied;

    /// <summary>Only Copy, until you turn on the others.</summary>
    public LiteMessageActions()
    {
        InitializeComponent();
        _timer = DispatcherQueue.CreateTimer();
        _timer.Interval = TimeSpan.FromSeconds(2);
        _timer.IsRepeating = false;
        _timer.Tick += (_, _) => SetCopied(false);
        Update();
    }

    /// <summary>The person rated the reply, or took the rating back. <see cref="Rating"/> has the new value.</summary>
    public event EventHandler? RatingChanged;

    /// <summary>The person asked for another version of the reply.</summary>
    public event EventHandler? RetryClick;

    /// <summary>What Copy puts on the clipboard.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>The rating. A second click takes it back.</summary>
    public LiteMessageRating Rating { get => (LiteMessageRating)GetValue(RatingProperty); set => SetValue(RatingProperty, value); }

    /// <summary>Shows the thumbs.</summary>
    public bool CanRate { get => (bool)GetValue(CanRateProperty); set => SetValue(CanRateProperty, value); }

    /// <summary>Shows Try again.</summary>
    public bool CanRetry { get => (bool)GetValue(CanRetryProperty); set => SetValue(CanRetryProperty, value); }

    private void Update()
    {
        Good.Describe(Labels.GoodReply);
        Bad.Describe(Labels.BadReply);
        Retry.Describe(Labels.Retry);
        Good.Visibility = Bad.Visibility = Shown(CanRate);
        Retry.Visibility = Shown(CanRetry);
        Good.IsChecked = Rating == LiteMessageRating.Good;
        Bad.IsChecked = Rating == LiteMessageRating.Bad;
        GoodIcon.Style = this.Find(Rating == LiteMessageRating.Good ? "ChatIconLink" : "ChatIcon");
        BadIcon.Style = this.Find(Rating == LiteMessageRating.Bad ? "ChatIconLink" : "ChatIcon");
        SetCopied(_copied);
    }

    private void SetCopied(bool copied)
    {
        _copied = copied;
        Copy.Describe(copied ? Labels.Copied : Labels.Copy);
        CopyIcon.Glyph = copied ? "\uE73E" : "\uE8C8";
        CopyIcon.Style = this.Find(copied ? "ChatIconSuccess" : "ChatIcon");
    }

    private void OnCopy(object sender, RoutedEventArgs e)
    {
        var data = new DataPackage();
        data.SetText(Text);
        Clipboard.SetContent(data);
        SetCopied(true);
        this.Announce(Labels.Copied);
        _timer.Start();
    }

    private void OnGood(object sender, RoutedEventArgs e) => Rate(LiteMessageRating.Good);

    private void OnBad(object sender, RoutedEventArgs e) => Rate(LiteMessageRating.Bad);

    private void Rate(LiteMessageRating rating)
    {
        Rating = Rating == rating ? LiteMessageRating.None : rating;
        RatingChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnRetry(object sender, RoutedEventArgs e) => RetryClick?.Invoke(this, EventArgs.Empty);
}
