using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Something the app may ask for, in <see cref="LitePermissionRequestBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">A short name.</param>
/// <param name="details">What people get from it.</param>
/// <param name="glyph">A character of Segoe Fluent Icons.</param>
public sealed class LitePermission(string id, string name, string details, string glyph)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public string Glyph { get; } = glyph;
}

/// <summary>The words of <see cref="LitePermissionRequestBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LitePermissionRequestWords
{
    public string Heading { get; set; } = "Before you start";
    public string Text { get; set; } = "Allow only what you need. You can change this later in Settings.";
    public IReadOnlyList<LitePermission> Permissions { get; set; } =
    [
        new("notifications", "Notifications", "Hear about replies and due dates. No marketing.", "\uEA8F"),
        new("camera", "Camera", "Scan a document straight into a project.", "\uE722"),
        new("location", "Location", "Find meeting rooms near you, only while the app is open.", "\uE81D"),
    ];
    public string Allow { get; set; } = "Allow";

    /// <summary>{0} is the name of the permission. Narrator reads it for each button.</summary>
    public string AllowThis { get; set; } = "Allow {0}";
    public string Allowed { get; set; } = "Allowed";
    public string Continue { get; set; } = "Continue";
}

/// <summary>Why each permission helps, before Windows asks. Every one is optional, and people can go on without them.</summary>
public sealed partial class LitePermissionRequestBlock : UserControl
{
    private IReadOnlyList<string> _allowed = [];

    public LitePermissionRequestBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Update();
    }

    /// <summary>The person allows the permission with this id: ask Windows for it, then add it to <see cref="Allowed"/>.</summary>
    public event EventHandler<string>? AllowClick;
    public event EventHandler? ContinueClick;

    /// <summary>Set it before the block is shown.</summary>
    public LitePermissionRequestWords Words { get; set; } = new();

    /// <summary>The ids of the permissions the app has.</summary>
    public IReadOnlyList<string> Allowed
    {
        get => _allowed;
        set
        {
            _allowed = value;
            if (IsLoaded) Update();
        }
    }

    // A new list draws every row again with its new state.
    private void Update() => List.ItemsSource = Words.Permissions.ToList();

    private bool IsAllowed(object sender) => ((FrameworkElement)sender).DataContext is LitePermission { Id: var id } && Allowed.Contains(id);

    private void OnButtonLoaded(object sender, RoutedEventArgs e)
    {
        var button = (Button)sender;
        if (button.DataContext is not LitePermission permission) return;
        button.Content = Words.Allow;
        button.Visibility = IsAllowed(sender) ? Visibility.Collapsed : Visibility.Visible;
        AutomationProperties.SetName(button, string.Format(Words.AllowThis, permission.Name.ToLowerInvariant()));
    }

    private void OnAllowedLoaded(object sender, RoutedEventArgs e)
    {
        var text = (TextBlock)sender;
        text.Text = Words.Allowed;
        text.Visibility = IsAllowed(sender) ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnAllow(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LitePermission permission) AllowClick?.Invoke(this, permission.Id);
    }

    private void OnContinue(object sender, RoutedEventArgs e) => ContinueClick?.Invoke(this, EventArgs.Empty);
}
