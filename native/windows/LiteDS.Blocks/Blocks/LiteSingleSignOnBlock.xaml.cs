using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteSingleSignOnBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteSingleSignOnWords
{
    public string Heading { get; set; } = "Sign in with your company";
    public string Text { get; set; } = "Use your work email. We will open your company’s sign-in page.";
    public string Email { get; set; } = "Work email";
    public string Hint { get; set; } = "We look up your company by the part after @.";

    /// <summary>{0} is the name of the company.</summary>
    public string Found { get; set; } = "You will continue at {0}.";
    public string Continue { get; set; } = "Continue";
    public string Or { get; set; } = "or";
    public string Passkey { get; set; } = "Use a passkey";
    public string Password { get; set; } = "Sign in with a password";
}

/// <summary>Single sign-on by work email, which says where people go next, with a passkey and a password as other ways in.</summary>
public sealed partial class LiteSingleSignOnBlock : UserControl
{
    public LiteSingleSignOnBlock()
    {
        InitializeComponent();
        Loading += (_, _) => Update();
    }

    /// <summary>The person continues with this email: open the sign-in page of their company.</summary>
    public event EventHandler<string>? ContinueClick;
    public event EventHandler? PasskeyClick;
    public event EventHandler? PasswordClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteSingleSignOnWords Words { get; set; } = new();

    public string Email { get => EmailField.Text; set => EmailField.Text = value; }

    /// <summary>The name of the company with this domain, such as "example.com", or null when you don't know it.</summary>
    public Func<string, string?> CompanyFor { get; set; } = _ => null;

    private string? Domain
    {
        get
        {
            string[] parts = EmailField.Text.Trim().ToLowerInvariant().Split('@');
            return parts.Length == 2 && parts[0].Length > 0 && parts[1].Trim('.') == parts[1] && parts[1].Contains('.') ? parts[1] : null;
        }
    }

    private void Update()
    {
        ContinueButton.IsEnabled = Domain is not null;
        string text = Domain is { } domain && CompanyFor(domain) is { } company ? string.Format(Words.Found, company) : Words.Hint;
        if (Hint.Text != text) Hint.Text = text;
    }

    private void OnTyping(object sender, TextChangedEventArgs e) => Update();

    private void OnContinue(object sender, RoutedEventArgs e) => ContinueClick?.Invoke(this, EmailField.Text.Trim());

    private void OnPasskey(object sender, RoutedEventArgs e) => PasskeyClick?.Invoke(this, EventArgs.Empty);

    private void OnPassword(object sender, RoutedEventArgs e) => PasswordClick?.Invoke(this, EventArgs.Empty);
}
