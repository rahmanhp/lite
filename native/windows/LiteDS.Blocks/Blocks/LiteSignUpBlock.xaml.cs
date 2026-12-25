using System;
using System.Text.RegularExpressions;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteSignUpBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteSignUpWords
{
    public string Heading { get; set; } = "Create your account";
    public string Name { get; set; } = "Name";
    public string Email { get; set; } = "Email";
    public string EmailError { get; set; } = "Enter a full email, like name@example.com.";
    public string Password { get; set; } = "Password";
    public string PasswordHint { get; set; } = "At least 8 characters";
    public string Agree { get; set; } = "I agree to the Terms and Privacy";
    public string Create { get; set; } = "Create account";
    public string Cancel { get; set; } = "Cancel";
}

/// <summary>What people entered in <see cref="LiteSignUpBlock"/>.</summary>
public sealed class LiteSignUpEventArgs(string name, string email, string password) : EventArgs
{
    public string Name { get; } = name;
    public string Email { get; } = email;
    public string Password { get; } = password;
}

/// <summary>Name, email, password and a check box for the terms. A wrong email is explained below its field.</summary>
public sealed partial class LiteSignUpBlock : UserControl
{
    public LiteSignUpBlock() => InitializeComponent();

    public event EventHandler<LiteSignUpEventArgs>? CreateClick;
    public event EventHandler? CancelClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteSignUpWords Words { get; set; } = new();

    public string Email
    {
        get => EmailField.Text;
        set
        {
            EmailField.Text = value;
            CheckEmail();
        }
    }

    internal static bool IsEmail(string text) => Regex.IsMatch(text.Trim(), @"^\S+@\S+\.\S+$");

    /// <summary>An empty field is not wrong yet.</summary>
    private void CheckEmail() =>
        EmailError.Visibility = EmailField.Text.Length == 0 || IsEmail(EmailField.Text) ? Visibility.Collapsed : Visibility.Visible;

    private void OnEmailLeft(object sender, RoutedEventArgs e) => CheckEmail();

    private void OnTyping(object sender, RoutedEventArgs e)
    {
        if (IsEmail(EmailField.Text)) EmailError.Visibility = Visibility.Collapsed;
        CreateButton.IsEnabled = NameField.Text.Trim().Length > 0 && IsEmail(EmailField.Text)
            && PasswordField.Password.Length >= 8 && Agree.IsChecked == true;
    }

    private void OnCreate(object sender, RoutedEventArgs e) =>
        CreateClick?.Invoke(this, new(NameField.Text.Trim(), EmailField.Text.Trim(), PasswordField.Password));

    private void OnCancel(object sender, RoutedEventArgs e) => CancelClick?.Invoke(this, EventArgs.Empty);
}
