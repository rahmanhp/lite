using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteSignInBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteSignInWords
{
    public string Heading { get; set; } = "Sign in to Lite";
    public string Email { get; set; } = "Email";
    public string Password { get; set; } = "Password";
    public string Keep { get; set; } = "Keep me signed in";
    public string Forgot { get; set; } = "Forgot password?";
    public string SignIn { get; set; } = "Sign in";
    public string Create { get; set; } = "Create account";
}

/// <summary>What people entered in <see cref="LiteSignInBlock"/>.</summary>
public sealed class LiteSignInEventArgs(string email, string password, bool keepSignedIn) : EventArgs
{
    public string Email { get; } = email;
    public string Password { get; } = password;
    public bool KeepSignedIn { get; } = keepSignedIn;
}

/// <summary>Email and password, with ways to reset the password and to create an account. Enter signs in.</summary>
public sealed partial class LiteSignInBlock : UserControl
{
    public LiteSignInBlock() => InitializeComponent();

    public event EventHandler<LiteSignInEventArgs>? SignInClick;
    public event EventHandler? ForgotClick;
    public event EventHandler? CreateClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteSignInWords Words { get; set; } = new();

    public string Email { get => EmailField.Text; set => EmailField.Text = value; }

    /// <summary>Why the last try failed, such as "That email and password don't match."</summary>
    public string Error
    {
        get => ErrorText.Text;
        set
        {
            ErrorText.Text = value;
            ErrorText.Visibility = value.Length > 0 ? Visibility.Visible : Visibility.Collapsed;
        }
    }

    private void OnTyping(object sender, RoutedEventArgs e) =>
        SignInButton.IsEnabled = EmailField.Text.Trim().Length > 0 && PasswordField.Password.Length > 0;

    private void OnSignIn(object sender, RoutedEventArgs e) =>
        SignInClick?.Invoke(this, new(EmailField.Text.Trim(), PasswordField.Password, Keep.IsChecked == true));

    private void OnForgot(object sender, RoutedEventArgs e) => ForgotClick?.Invoke(this, EventArgs.Empty);

    private void OnCreate(object sender, RoutedEventArgs e) => CreateClick?.Invoke(this, EventArgs.Empty);
}
