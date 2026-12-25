using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>An app that can be linked, in <see cref="LiteConnectedAppsBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">The name of the app.</param>
/// <param name="details">What people get from it.</param>
/// <param name="glyph">A character of Segoe Fluent Icons.</param>
/// <param name="isConnected">It is linked.</param>
public sealed class LiteConnectedApp(string id, string name, string details, string glyph, bool isConnected = false)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public string Glyph { get; } = glyph;
    public bool IsConnected { get; } = isConnected;
}

/// <summary>The words of <see cref="LiteConnectedAppsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteConnectedAppsWords
{
    public string Heading { get; set; } = "Connected apps";
    public string Text { get; set; } = "Bring your other tools in. You can disconnect them at any time.";
    public string Connect { get; set; } = "Connect";
    public string Disconnect { get; set; } = "Disconnect";

    /// <summary>{0} is the action and {1} the app. Narrator reads it for each button.</summary>
    public string Label { get; set; } = "{0} {1}";
}

/// <summary>The apps people can link, what each one does, and whether it is on.</summary>
public sealed partial class LiteConnectedAppsBlock : UserControl
{
    private IReadOnlyList<LiteConnectedApp> _apps =
    [
        new("calendar", "Calendar", "Shows due dates next to your events.", "\uE787", isConnected: true),
        new("chat", "Team chat", "Posts updates to a channel you choose.", "\uE8BD", isConnected: true),
        new("storage", "Cloud storage", "Attaches files without uploading them again.", "\uE753"),
        new("code", "Code host", "Links branches and changes to tasks.", "\uE943"),
    ];

    public LiteConnectedAppsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => List.ItemsSource = Apps;
    }

    /// <summary>The person links the app with this id. Set <see cref="Apps"/> again once it is done.</summary>
    public event EventHandler<string>? ConnectClick;

    /// <summary>The person unlinks the app with this id. Set <see cref="Apps"/> again once it is done.</summary>
    public event EventHandler<string>? DisconnectClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteConnectedAppsWords Words { get; set; } = new();

    /// <summary>The defaults are an example.</summary>
    public IReadOnlyList<LiteConnectedApp> Apps
    {
        get => _apps;
        set
        {
            _apps = value;
            if (IsLoaded) List.ItemsSource = value;
        }
    }

    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LiteConnectedApp app) return;
        string action = app.IsConnected ? Words.Disconnect : Words.Connect;
        ((Button)sender).Content = action;
        AutomationProperties.SetName(sender, string.Format(Words.Label, action, app.Name));
    }

    private void OnAction(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is not LiteConnectedApp app) return;
        if (app.IsConnected) DisconnectClick?.Invoke(this, app.Id);
        else ConnectClick?.Invoke(this, app.Id);
    }
}
