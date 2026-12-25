using System;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteTwoStepBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteTwoStepWords
{
    public string Heading { get; set; } = "Check your email";
    public string Lead { get; set; } = "Enter the 6-digit code we sent to you@example.com.";
    public string Label { get; set; } = "Verification code";
    public string Error { get; set; } = "That code isn’t right. Check it and try again.";
    public string Verify { get; set; } = "Verify";
    public string Cancel { get; set; } = "Cancel";
    public string Resend { get; set; } = "Resend code";

    /// <summary>{0} is the time until the code can be sent again, such as 0:42.</summary>
    public string ResendIn { get; set; } = "Resend code in {0}";
}

/// <summary>
/// A six-digit code sent by email, with the time left before it can be sent again. It is one text field, so pasting works and
/// Narrator reads a single field.
/// </summary>
public sealed partial class LiteTwoStepBlock : UserControl
{
    private readonly DispatcherTimer _timer = new() { Interval = TimeSpan.FromSeconds(1) };
    private int _secondsLeft;

    public LiteTwoStepBlock()
    {
        InitializeComponent();
        _timer.Tick += (_, _) =>
        {
            _secondsLeft--;
            ShowTime();
        };
        Loaded += (_, _) => Wait();
        Unloaded += (_, _) => _timer.Stop();
    }

    /// <summary>The person entered this code.</summary>
    public event EventHandler<string>? VerifyClick;
    public event EventHandler? ResendClick;
    public event EventHandler? CancelClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteTwoStepWords Words { get; set; } = new();

    /// <summary>Seconds until the code can be sent again.</summary>
    public int ResendAfter { get; set; } = 42;

    public string Code { get => CodeField.Text; set => CodeField.Text = value; }

    /// <summary>The last code was not right. Typing takes the message away.</summary>
    public bool IsWrong
    {
        get => ErrorText.Visibility == Visibility.Visible;
        set => ErrorText.Visibility = value ? Visibility.Visible : Visibility.Collapsed;
    }

    private void Wait()
    {
        _secondsLeft = ResendAfter;
        _timer.Start();
        ShowTime();
    }

    private void ShowTime()
    {
        bool waits = _secondsLeft > 0;
        if (!waits) _timer.Stop();
        Resend.IsEnabled = !waits;
        Resend.Content = waits ? string.Format(Words.ResendIn, $"{_secondsLeft / 60}:{_secondsLeft % 60:00}") : Words.Resend;
    }

    private void OnBeforeTyping(TextBox sender, TextBoxBeforeTextChangingEventArgs args) => args.Cancel = !args.NewText.All(char.IsAsciiDigit);

    private void OnTyping(object sender, TextChangedEventArgs e)
    {
        IsWrong = false;
        VerifyButton.IsEnabled = CodeField.Text.Length == CodeField.MaxLength;
    }

    private void OnVerify(object sender, RoutedEventArgs e) => VerifyClick?.Invoke(this, CodeField.Text);

    private void OnResend(object sender, RoutedEventArgs e)
    {
        Wait();
        ResendClick?.Invoke(this, EventArgs.Empty);
    }

    private void OnCancel(object sender, RoutedEventArgs e) => CancelClick?.Invoke(this, EventArgs.Empty);
}
