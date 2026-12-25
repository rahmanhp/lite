using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Where someone is signed in, in <see cref="LiteSecuritySettingsBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">The app and the device.</param>
/// <param name="details">Where and when it was used.</param>
/// <param name="glyph">A character of Segoe Fluent Icons.</param>
/// <param name="isCurrent">It is this device.</param>
public sealed class LiteSession(string id, string name, string details, string glyph, bool isCurrent = false)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public string Glyph { get; } = glyph;
    public bool IsCurrent { get; } = isCurrent;
    public bool IsOther => !IsCurrent;
}

/// <summary>A passkey in <see cref="LiteSecuritySettingsBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">A name people know.</param>
/// <param name="details">When it was added and used.</param>
public sealed class LitePasskey(string id, string name, string details)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
}

/// <summary>The words of <see cref="LiteSecuritySettingsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteSecuritySettingsWords
{
    public string Heading { get; set; } = "Security";
    public string TwoStep { get; set; } = "Two-step sign-in";
    public string TwoStepDetails { get; set; } = "Ask for a code from your authenticator app.";
    public string Passkeys { get; set; } = "Passkeys";
    public IReadOnlyList<LitePasskey> PasskeyList { get; set; } = [new("laptop", "Windows Hello", "Added 12 November, last used today")];
    public string AddPasskey { get; set; } = "Add passkey";

    /// <summary>{0} is the name of the passkey.</summary>
    public string RemovePasskey { get; set; } = "Remove {0}";
    public string Sessions { get; set; } = "Active sessions";
    public IReadOnlyList<LiteSession> SessionList { get; set; } =
    [
        new("laptop", "Lite on Windows", "Jakarta, now", "\uE7F8", isCurrent: true),
        new("phone", "Lite on a phone", "Jakarta, 2 hours ago", "\uE8EA"),
        new("tablet", "Browser on a tablet", "Bandung, 3 days ago", "\uE70A"),
    ];
    public string Current { get; set; } = "This device";
    public string SignOut { get; set; } = "Sign out";

    /// <summary>{0} is the name of the session.</summary>
    public string SignOutOf { get; set; } = "Sign out of {0}";
    public string SignOutAll { get; set; } = "Sign out of all other devices";
}

/// <summary>Two-step sign-in, passkeys and the devices in use, each with a way to sign it out.</summary>
public sealed partial class LiteSecuritySettingsBlock : UserControl
{
    public LiteSecuritySettingsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => TwoStepSwitch.IsOn = IsTwoStepOn;
    }

    /// <summary>The person turned two-step sign-in on or off: <see cref="IsTwoStepOn"/> has the new value.</summary>
    public event EventHandler? TwoStepChanged;
    public event EventHandler? AddPasskeyClick;

    /// <summary>The person removes the passkey with this id. Ask first.</summary>
    public event EventHandler<string>? RemovePasskeyClick;

    /// <summary>The person signs out the session with this id.</summary>
    public event EventHandler<string>? SignOutClick;
    public event EventHandler? SignOutAllClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteSecuritySettingsWords Words { get; set; } = new();

    /// <summary>Set it before the block is shown.</summary>
    public bool IsTwoStepOn { get; set; } = true;

    private static void Describe(FrameworkElement button, string name)
    {
        AutomationProperties.SetName(button, name);
        ToolTipService.SetToolTip(button, name);
    }

    private void OnTwoStep(object sender, RoutedEventArgs e)
    {
        if (TwoStepSwitch.IsOn == IsTwoStepOn) return;
        IsTwoStepOn = TwoStepSwitch.IsOn;
        TwoStepChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnPasskeyRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is LitePasskey passkey) Describe(sender, string.Format(Words.RemovePasskey, passkey.Name));
    }

    private void OnSessionRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LiteSession session) return;
        ((Button)sender).Content = Words.SignOut;
        AutomationProperties.SetName(sender, string.Format(Words.SignOutOf, session.Name));
    }

    private void OnCurrentLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Current;

    private void OnAddPasskey(object sender, RoutedEventArgs e) => AddPasskeyClick?.Invoke(this, EventArgs.Empty);

    private void OnRemovePasskey(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LitePasskey passkey) RemovePasskeyClick?.Invoke(this, passkey.Id);
    }

    private void OnSignOut(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LiteSession session) SignOutClick?.Invoke(this, session.Id);
    }

    private void OnSignOutAll(object sender, RoutedEventArgs e) => SignOutAllClick?.Invoke(this, EventArgs.Empty);
}
