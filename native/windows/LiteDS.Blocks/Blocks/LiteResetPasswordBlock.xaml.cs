using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteResetPasswordBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteResetPasswordWords
{
    public string Lead { get; set; } = "Enter the email for your account. We’ll send a link to reset your password.";
    public string Email { get; set; } = "Email";
    public string Sent { get; set; } = "Check your email for the link.";
    public string Send { get; set; } = "Send link";
    public string Cancel { get; set; } = "Cancel";
}

/// <summary>
/// Asks for the email and says that the link is sent. Say the same for an email you don't know, so nobody can find out who
/// has an account.
/// </summary>
public sealed partial class LiteResetPasswordBlock : UserControl
{
    public LiteResetPasswordBlock() => InitializeComponent();

    /// <summary>The person wants the link, at this email.</summary>
    public event EventHandler<string>? SendClick;
    public event EventHandler? CancelClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteResetPasswordWords Words { get; set; } = new();

    public string Email { get => EmailField.Text; set => EmailField.Text = value; }

    private void OnTyping(object sender, TextChangedEventArgs e) => SendButton.IsEnabled = EmailField.Text.Trim().Length > 0;

    private void OnSend(object sender, RoutedEventArgs e)
    {
        Sent.IsOpen = true;
        SendClick?.Invoke(this, EmailField.Text.Trim());
    }

    private void OnCancel(object sender, RoutedEventArgs e) => CancelClick?.Invoke(this, EventArgs.Empty);
}
