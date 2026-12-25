using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The connection as <see cref="LiteOfflineBlock"/> shows it.</summary>
public enum LiteConnection
{
    Offline,

    /// <summary>Back online: the changes are being sent.</summary>
    Syncing,
    Online,
}

/// <summary>A change made on this device, in <see cref="LiteOfflineBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What was changed.</param>
/// <param name="details">What happened and when.</param>
public sealed class LitePendingChange(string id, string name, string details)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Name}, {Details}";
}

/// <summary>The words of <see cref="LiteOfflineBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteOfflineWords
{
    public string Offline { get; set; } = "You are offline";
    public string OfflineText { get; set; } = "Keep working. We save your changes here and send them later.";
    public string Syncing { get; set; } = "Back online";
    public string SyncingText { get; set; } = "Sending your changes…";
    public string Online { get; set; } = "Everything is saved";
    public string OnlineText { get; set; } = "All your changes are up to date.";
    public string Changes { get; set; } = "Changes on this device";
    public IReadOnlyList<LitePendingChange> ChangeList { get; set; } =
    [
        new("website", "Website redesign", "Edited 2 minutes ago"),
        new("report", "Q3 report", "Edited 10 minutes ago"),
        new("notes", "Meeting notes", "Created 12 minutes ago"),
    ];
    public string Waiting { get; set; } = "Waiting";
    public string Saved { get; set; } = "Saved";
}

/// <summary>Offline without panic: work goes on, the waiting changes are listed, and they are sent when the connection is back.</summary>
public sealed partial class LiteOfflineBlock : UserControl
{
    private LiteConnection _connection;

    public LiteOfflineBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Update();
    }

    /// <summary>The person opens the change with this id.</summary>
    public event EventHandler<string>? ChangeClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteOfflineWords Words { get; set; } = new();

    /// <summary>Follow NetworkInformation.NetworkStatusChanged of Windows.Networking.Connectivity for it.</summary>
    public LiteConnection Connection
    {
        get => _connection;
        set
        {
            _connection = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        (Bar.Title, Bar.Message, Bar.Severity) = Connection switch
        {
            LiteConnection.Syncing => (Words.Syncing, Words.SyncingText, InfoBarSeverity.Informational),
            LiteConnection.Online => (Words.Online, Words.OnlineText, InfoBarSeverity.Success),
            _ => (Words.Offline, Words.OfflineText, InfoBarSeverity.Warning),
        };
        Progress.Visibility = Connection == LiteConnection.Syncing ? Visibility.Visible : Visibility.Collapsed;
        // A new list draws every row again with its new state.
        List.ItemsSource = Words.ChangeList.ToList();
    }

    private static void Show(object sender, string text, bool isShown)
    {
        var pill = (Border)sender;
        ((TextBlock)pill.Child).Text = text;
        pill.Visibility = isShown ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnWaitingLoaded(object sender, RoutedEventArgs e) => Show(sender, Words.Waiting, Connection != LiteConnection.Online);

    private void OnSavedLoaded(object sender, RoutedEventArgs e) => Show(sender, Words.Saved, Connection == LiteConnection.Online);

    private void OnOpen(object sender, ItemClickEventArgs e) => ChangeClick?.Invoke(this, ((LitePendingChange)e.ClickedItem).Id);
}
