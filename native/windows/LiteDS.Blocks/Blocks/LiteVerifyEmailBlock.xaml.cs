using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteVerifyEmailBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteVerifyEmailWords
{
    public string Heading { get; set; } = "Check your inbox";
    public string Text { get; set; } = "We sent a link to ana@example.com. Open it to finish creating your account. It works for 24 hours.";
    public string Open { get; set; } = "Open email app";
    public string Resend { get; set; } = "Send it again";

    /// <summary>{0} is how many seconds are left.</summary>
    public string ResendIn { get; set; } = "Send it again in {0}s";
    public string Sent { get; set; } = "Sent. It can take a minute to arrive.";
    public string Change { get; set; } = "Use another email";
}

/// <summary>After sign-up: where the link went, how long it works, and what to do when it does not arrive.</summary>
public sealed partial class LiteVerifyEmailBlock : UserControl
{
    private readonly DispatcherTimer _timer = new() { Interval = TimeSpan.FromSeconds(1) };
    private int _seconds;

    public LiteVerifyEmailBlock()
    {
        InitializeComponent();
        _timer.Tick += (_, _) =>
        {
            _seconds--;
            Count();
        };
        Unloaded += (_, _) => _timer.Stop();
    }

    public event EventHandler? OpenEmailClick;

    /// <summary>The person asks for the link once more: send it.</summary>
    public event EventHandler? ResendClick;
    public event EventHandler? ChangeEmailClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteVerifyEmailWords Words { get; set; } = new();

    /// <summary>Seconds until the link can be sent once more, after it was sent again.</summary>
    public int ResendAfter { get; set; } = 30;

    private void Count()
    {
        if (_seconds == 0) _timer.Stop();
        ResendButton.IsEnabled = _seconds == 0;
        ResendButton.Content = _seconds == 0 ? Words.Resend : string.Format(Words.ResendIn, _seconds);
    }

    private void OnOpen(object sender, RoutedEventArgs e) => OpenEmailClick?.Invoke(this, EventArgs.Empty);

    private void OnResend(object sender, RoutedEventArgs e)
    {
        ResendClick?.Invoke(this, EventArgs.Empty);
        SentText.Visibility = Visibility.Visible;
        SentText.Text = Words.Sent;
        _seconds = ResendAfter;
        _timer.Start();
        Count();
    }

    private void OnChange(object sender, RoutedEventArgs e) => ChangeEmailClick?.Invoke(this, EventArgs.Empty);
}
