using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>What other people see of someone, in <see cref="LiteProfileSettingsBlock"/>.</summary>
public sealed class LiteProfile
{
    public string Name { get; set; } = "";
    public string Role { get; set; } = "";
    public string About { get; set; } = "";

    /// <summary>One of the time zones in <see cref="LiteProfileSettingsWords"/>.</summary>
    public string TimeZone { get; set; } = "";
}

/// <summary>The words of <see cref="LiteProfileSettingsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteProfileSettingsWords
{
    public string Heading { get; set; } = "Profile";
    public string Text { get; set; } = "This is what other people in your workspace see.";
    public string ChangePhoto { get; set; } = "Change photo";
    public string PhotoHint { get; set; } = "JPG or PNG, at least 200 by 200 pixels.";
    public string Name { get; set; } = "Name";
    public string Role { get; set; } = "Role";
    public string About { get; set; } = "About";
    public int AboutLength { get; set; } = 160;

    /// <summary>{0} is how many characters are left.</summary>
    public string AboutLeft { get; set; } = "{0} characters left";
    public string TimeZone { get; set; } = "Time zone";
    public IReadOnlyList<string> TimeZones { get; set; } = ["Jakarta (GMT+7)", "Singapore (GMT+8)", "London (GMT+0)"];
    public string Unsaved { get; set; } = "You have unsaved changes.";
    public string Save { get; set; } = "Save";
    public string Discard { get; set; } = "Discard";
}

/// <summary>Photo, name, role and time zone, with a save bar that appears only when something changed.</summary>
public sealed partial class LiteProfileSettingsBlock : UserControl
{
    private LiteProfile _profile = new()
    {
        Name = "Ana Putri",
        Role = "Product designer",
        About = "I work on the design system and the mobile app.",
        TimeZone = "Jakarta (GMT+7)",
    };
    private bool _isReady;

    public LiteProfileSettingsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    public event EventHandler? ChangePhotoClick;

    /// <summary>The person saves: <see cref="Profile"/> has the new values.</summary>
    public event EventHandler? SaveClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteProfileSettingsWords Words { get; set; } = new();

    /// <summary>What is saved. The default is an example.</summary>
    public LiteProfile Profile
    {
        get => _profile;
        set
        {
            _profile = value;
            if (IsLoaded) Fill();
        }
    }

    // A TextBox ends its lines with \r.
    private string About => AboutBox.Text.Replace('\r', '\n');

    private void Fill()
    {
        _isReady = false;
        Picture.DisplayName = Profile.Name;
        NameBox.Text = Profile.Name;
        RoleBox.Text = Profile.Role;
        AboutBox.Text = Profile.About;
        ZoneBox.SelectedItem = Profile.TimeZone;
        _isReady = true;
        Update();
    }

    private void Update()
    {
        if (!_isReady) return;
        bool isChanged = NameBox.Text != Profile.Name || RoleBox.Text != Profile.Role || About != Profile.About
            || ZoneBox.SelectedItem as string != Profile.TimeZone;
        SaveBar.Visibility = isChanged ? Visibility.Visible : Visibility.Collapsed;
        SaveButton.IsEnabled = isChanged && !string.IsNullOrWhiteSpace(NameBox.Text);
        AboutLeft.Text = string.Format(Words.AboutLeft, Words.AboutLength - AboutBox.Text.Length);
    }

    private void OnChange(object sender, RoutedEventArgs e) => Update();

    private void OnPhoto(object sender, RoutedEventArgs e) => ChangePhotoClick?.Invoke(this, EventArgs.Empty);

    private void OnSave(object sender, RoutedEventArgs e)
    {
        Profile = new()
        {
            Name = NameBox.Text.Trim(),
            Role = RoleBox.Text.Trim(),
            About = About.Trim(),
            TimeZone = ZoneBox.SelectedItem as string ?? "",
        };
        SaveClick?.Invoke(this, EventArgs.Empty);
    }

    private void OnDiscard(object sender, RoutedEventArgs e) => Fill();
}
