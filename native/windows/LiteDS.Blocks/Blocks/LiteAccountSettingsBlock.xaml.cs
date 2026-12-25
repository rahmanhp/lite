using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteAccountSettingsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAccountSettingsWords
{
    public string Heading { get; set; } = "General";
    public string Theme { get; set; } = "App theme";
    public string ThemeDetails { get; set; } = "Choose how Lite looks.";

    /// <summary>In the order of <see cref="ElementTheme"/>: system, light, dark.</summary>
    public IReadOnlyList<string> Themes { get; set; } = ["Use system setting", "Light", "Dark"];
    public string Sync { get; set; } = "Sync notes";
    public string SyncDetails { get; set; } = "Keep notes the same on all your devices.";
    public string Notifications { get; set; } = "Notifications";
    public string NotificationsDetails { get; set; } = "Alerts, sounds and badges";
    public string Alerts { get; set; } = "Show alerts";
    public string Sounds { get; set; } = "Play a sound";
    public string Badges { get; set; } = "Show a badge on the taskbar";
    public string Account { get; set; } = "Account";
    public string AccountDetails { get; set; } = "ana@example.com";
    public string SignOut { get; set; } = "Sign out";
}

/// <summary>What people chose in <see cref="LiteAccountSettingsBlock"/>.</summary>
public sealed class LiteSettings
{
    public ElementTheme Theme { get; set; } = ElementTheme.Default;
    public bool SyncsNotes { get; set; } = true;
    public bool ShowsAlerts { get; set; } = true;
    public bool PlaysSounds { get; set; }
    public bool ShowsBadges { get; set; } = true;
}

/// <summary>Settings as cards. A change works at once: there is no Save on a settings page.</summary>
public sealed partial class LiteAccountSettingsBlock : UserControl
{
    private bool _isReady;

    public LiteAccountSettingsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            _isReady = false;
            ThemeBox.SelectedIndex = (int)Settings.Theme;
            SyncSwitch.IsOn = Settings.SyncsNotes;
            AlertsBox.IsChecked = Settings.ShowsAlerts;
            SoundsBox.IsChecked = Settings.PlaysSounds;
            BadgesBox.IsChecked = Settings.ShowsBadges;
            _isReady = true;
        };
    }

    /// <summary>The person changed something: <see cref="Settings"/> has the new values.</summary>
    public event EventHandler? SettingsChanged;
    public event EventHandler? SignOutClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAccountSettingsWords Words { get; set; } = new();

    /// <summary>What is chosen. Set it before the block is shown.</summary>
    public LiteSettings Settings { get; set; } = new();

    private void OnChange(object sender, RoutedEventArgs e)
    {
        if (!_isReady) return;
        Settings.Theme = (ElementTheme)ThemeBox.SelectedIndex;
        Settings.SyncsNotes = SyncSwitch.IsOn;
        Settings.ShowsAlerts = AlertsBox.IsChecked == true;
        Settings.PlaysSounds = SoundsBox.IsChecked == true;
        Settings.ShowsBadges = BadgesBox.IsChecked == true;
        SettingsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnSignOut(object sender, RoutedEventArgs e) => SignOutClick?.Invoke(this, EventArgs.Empty);
}
