using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Something that asks for attention, in <see cref="LiteNotificationsInboxBlock"/>.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Person">Who it is from.</param>
/// <param name="Title">What happened.</param>
/// <param name="Time">When it happened.</param>
/// <param name="Text">The whole message.</param>
public sealed record LiteInboxItem(string Id, string Person, string Title, string Time, string Text)
{
    /// <summary>The button under the message. An invite has Accept and Decline instead.</summary>
    public string? Action { get; init; }

    public bool IsInvite { get; init; }

    /// <summary>The answer to an invite, or null while there is none.</summary>
    public bool? IsAccepted { get; init; }

    public bool IsUnread { get; init; }
}

/// <summary>The words of <see cref="LiteNotificationsInboxBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteNotificationsInboxWords
{
    public string Back { get; set; } = "Back to all";
    public string Accept { get; set; } = "Accept";
    public string Decline { get; set; } = "Decline";
    public string Accepted { get; set; } = "You joined the project.";
    public string Declined { get; set; } = "You said no. They get a short message.";
    public string NothingOpen { get; set; } = "Choose a message to read it here.";
}

/// <summary>Everything that asks for attention, with the open message beside it. Reading one marks it as read. A narrow window
/// shows the list or the message.</summary>
public sealed partial class LiteNotificationsInboxBlock : UserControl
{
    private const double Narrow = 640;
    private IReadOnlyList<LiteInboxItem> _items =
    [
        new(
            "mention", "Dina Kusuma", "Dina mentioned you in Website refresh", "5 min ago",
            "Could you check the new menu on a small phone? The last item may be cut off.") { Action = "Open comment", IsUnread = true },
        new(
            "invite", "Bima Surya", "Bima invited you to Spring campaign", "1 hour ago",
            "You would be able to edit tasks and files in this project.") { IsInvite = true, IsUnread = true },
        new(
            "due", "Nadia Lestari", "Nadia finished Test the backup", "Yesterday",
            "The backup came back in four minutes. Nothing was missing.") { Action = "Open task" },
        new(
            "report", "Weekly Report", "Your weekly report is ready", "Monday",
            "18 tasks done, 4 new ones, and one that is late.") { Action = "Read report" },
    ];
    private string? _openId;
    private bool _isNarrow;

    public LiteNotificationsInboxBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person pressed the button of the message with this id.</summary>
    public event EventHandler<string>? ActionClick;

    /// <summary>People read a message or answered an invite. <see cref="Items"/> has the new state.</summary>
    public event EventHandler? ItemsChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteNotificationsInboxWords Words { get; set; } = new();

    /// <summary>The defaults are an example.</summary>
    public IReadOnlyList<LiteInboxItem> Items
    {
        get => _items;
        set
        {
            _items = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>The message that is open, or null when none is.</summary>
    public string? OpenId
    {
        get => _openId;
        set
        {
            _openId = value;
            if (IsLoaded) Open();
        }
    }

    private void Fill()
    {
        List.Items = Items.Select(item => new LiteNotification(
            item.Id, item.Title, item.Time, IsUnread: item.IsUnread, Person: new LitePerson(item.Id, item.Person))).ToList();
        Open();
    }

    private void Open()
    {
        var item = Items.FirstOrDefault(item => item.Id == OpenId);
        Page.Visibility = Shown(item is not null);
        Nothing.Visibility = Shown(item is null);
        Arrange();
        if (item is null) return;
        Face.DisplayName = Person.Text = item.Person;
        Time.Text = item.Time;
        MessageTitle.Text = item.Title;
        MessageText.Text = item.Text;
        Answer.Text = item.IsAccepted == true ? Words.Accepted : Words.Declined;
        Answer.Visibility = Shown(item.IsInvite && item.IsAccepted is not null);
        Invite.Visibility = Shown(item.IsInvite && item.IsAccepted is null);
        ActionButton.Content = item.Action;
        ActionButton.Visibility = Shown(!item.IsInvite && item.Action is not null);
    }

    private static Visibility Shown(bool isShown) => isShown ? Visibility.Visible : Visibility.Collapsed;

    /// <summary>Side by side, or only one of the two in a narrow window.</summary>
    private void Arrange()
    {
        bool isOpen = OpenId is not null;
        Left.Width = _isNarrow ? new GridLength(isOpen ? 0 : 1, isOpen ? GridUnitType.Pixel : GridUnitType.Star) : new GridLength(320);
        Right.Width = new GridLength(_isNarrow && !isOpen ? 0 : 1, _isNarrow && !isOpen ? GridUnitType.Pixel : GridUnitType.Star);
        ListBox.Visibility = Shown(!_isNarrow || !isOpen);
        Detail.Visibility = Shown(!_isNarrow || isOpen);
        BackButton.Visibility = Shown(_isNarrow);
    }

    private void Edit(Func<LiteInboxItem, LiteInboxItem> change)
    {
        Items = Items.Select(change).ToList();
        ItemsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        _isNarrow = e.NewSize.Width < Narrow;
        Arrange();
    }

    private void OnSelected(object? sender, LiteNotification e)
    {
        _openId = e.Id;
        Edit(item => item.Id == e.Id ? item with { IsUnread = false } : item);
    }

    private void OnAllRead(object? sender, EventArgs e) => Edit(item => item with { IsUnread = false });

    private void OnBack(object sender, RoutedEventArgs e) => OpenId = null;

    private void OnAccept(object sender, RoutedEventArgs e) => Reply(true);

    private void OnDecline(object sender, RoutedEventArgs e) => Reply(false);

    private void Reply(bool isAccepted) => Edit(item => item.Id == OpenId ? item with { IsAccepted = isAccepted } : item);

    private void OnAction(object sender, RoutedEventArgs e)
    {
        if (OpenId is not null) ActionClick?.Invoke(this, OpenId);
    }
}
