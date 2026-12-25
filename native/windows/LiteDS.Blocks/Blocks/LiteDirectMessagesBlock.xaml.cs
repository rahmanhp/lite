using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Windows.System;

namespace LiteDS.Blocks;

/// <summary>One message of a <see cref="LiteDirectChat"/>.</summary>
/// <param name="text">What it says.</param>
/// <param name="time">When it was sent.</param>
/// <param name="isMine">The person who uses the app wrote it.</param>
public sealed class LiteDirectMessage(string text, string time, bool isMine = false)
{
    public string Text { get; } = text;
    public string Time { get; } = time;
    public bool IsMine { get; } = isMine;
    public bool IsTheirs => !IsMine;
}

/// <summary>A conversation with one person, in <see cref="LiteDirectMessagesBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Who it is with.</param>
/// <param name="time">When the last message came.</param>
public sealed class LiteDirectChat(string id, string name, string time) : INotifyPropertyChanged
{
    private bool _isUnread;
    private ObservableCollection<LiteDirectMessage> _messages = [];

    public event PropertyChangedEventHandler? PropertyChanged;

    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Time { get; } = time;

    /// <summary>The oldest first. Add what the person sends: the block shows it at once.</summary>
    public ObservableCollection<LiteDirectMessage> Messages
    {
        get => _messages;
        set
        {
            _messages = value;
            value.CollectionChanged += (_, _) => PropertyChanged?.Invoke(this, new(nameof(Latest)));
        }
    }

    /// <summary>The block turns it off when the person opens the chat.</summary>
    public bool IsUnread
    {
        get => _isUnread;
        set
        {
            _isUnread = value;
            PropertyChanged?.Invoke(this, new(nameof(IsUnread)));
        }
    }

    public string Latest => Messages.LastOrDefault()?.Text ?? "";

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => Name;
}

/// <summary>What the person sends from <see cref="LiteDirectMessagesBlock"/>.</summary>
public sealed class LiteDirectSendEventArgs(string chatId, string text) : EventArgs
{
    public string ChatId { get; } = chatId;
    public string Text { get; } = text;
}

/// <summary>The words of <see cref="LiteDirectMessagesBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteDirectMessagesWords
{
    public string Heading { get; set; } = "Messages";
    public string Unread { get; set; } = "Unread";
    public string NothingOpen { get; set; } = "Choose a conversation to read it here.";
    public string Placeholder { get; set; } = "Write a message";
    public string Send { get; set; } = "Send";
}

/// <summary>Conversations between people: the list beside the open chat. In a narrow window the list opens over the chat.</summary>
public sealed partial class LiteDirectMessagesBlock : UserControl
{
    private const double Narrow = 640;
    private IReadOnlyList<LiteDirectChat> _chats =
    [
        new("dina", "Dina Kusuma", "9:12")
        {
            Messages = [new("The new header is live on the test site.", "9:10"), new("Can you check it on your phone?", "9:12")],
            IsUnread = true,
        },
        new("bima", "Bima Surya", "Yesterday")
        {
            Messages =
            [
                new("Could you send me the numbers for the report?", "16:40", isMine: true),
                new("Sent. The totals are on the second page.", "16:52"),
            ],
        },
        new("nadia", "Nadia Lestari", "Monday")
        {
            Messages = [new("Lunch on Thursday?", "11:03"), new("Yes, see you at 12.", "11:20", isMine: true)],
        },
    ];
    private string? _selectedId;

    public LiteDirectMessagesBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person opened the conversation with this id.</summary>
    public event EventHandler<string>? OpenClick;

    /// <summary>The person sends a message: add it to the Messages of the chat.</summary>
    public event EventHandler<LiteDirectSendEventArgs>? SendClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteDirectMessagesWords Words { get; set; } = new();

    /// <summary>The defaults are an example.</summary>
    public IReadOnlyList<LiteDirectChat> Chats
    {
        get => _chats;
        set
        {
            _chats = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>The open conversation, or null when none is.</summary>
    public string? SelectedId
    {
        get => _selectedId;
        set
        {
            _selectedId = value;
            if (IsLoaded) Open();
        }
    }

    private void Fill()
    {
        List.ItemsSource = Chats;
        Open();
    }

    private void Open()
    {
        var chat = Chats.FirstOrDefault(item => item.Id == SelectedId);
        List.SelectedItem = chat;
        if (chat is not null) chat.IsUnread = false;
        Title.Text = chat?.Name ?? "";
        Messages.ItemsSource = chat?.Messages;
        Nothing.Visibility = chat is null ? Visibility.Visible : Visibility.Collapsed;
        Field.Visibility = chat is null ? Visibility.Collapsed : Visibility.Visible;
        Draft.Text = "";
        ScrollToLatest();
    }

    private void ScrollToLatest() => DispatcherQueue.TryEnqueue(() =>
    {
        Scroll.UpdateLayout();
        Scroll.ChangeView(null, Scroll.ScrollableHeight, null, disableAnimation: true);
    });

    private void Send()
    {
        string text = Draft.Text.Trim();
        if (text.Length == 0 || SelectedId is null) return;
        Draft.Text = "";
        SendClick?.Invoke(this, new(SelectedId, text));
        ScrollToLatest();
    }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        if (isNarrow == (Split.DisplayMode == SplitViewDisplayMode.Overlay)) return;
        Split.DisplayMode = isNarrow ? SplitViewDisplayMode.Overlay : SplitViewDisplayMode.Inline;
        Split.IsPaneOpen = !isNarrow || SelectedId is null;
        MenuButton.Visibility = isNarrow ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnMenu(object sender, RoutedEventArgs e) => Split.IsPaneOpen = true;

    private void OnSelect(object sender, SelectionChangedEventArgs e)
    {
        if (List.SelectedItem is not LiteDirectChat chat || chat.Id == SelectedId) return;
        SelectedId = chat.Id;
        if (Split.DisplayMode == SplitViewDisplayMode.Overlay) Split.IsPaneOpen = false;
        OpenClick?.Invoke(this, chat.Id);
    }

    private void OnUnreadLoaded(object sender, RoutedEventArgs e) => AutomationProperties.SetName((InfoBadge)sender, Words.Unread);

    private void OnDraft(object sender, TextChangedEventArgs e) => SendButton.IsEnabled = Draft.Text.Trim().Length > 0;

    private void OnKey(object sender, KeyRoutedEventArgs e)
    {
        if (e.Key != VirtualKey.Enter) return;
        e.Handled = true;
        Send();
    }

    private void OnSend(object sender, RoutedEventArgs e) => Send();
}
