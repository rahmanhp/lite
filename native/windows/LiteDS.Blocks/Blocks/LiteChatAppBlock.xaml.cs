using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A message for the assistant, from <see cref="LiteChatAppBlock"/>.</summary>
public sealed class LiteChatSendEventArgs(string text, string modelId) : EventArgs
{
    public string Text { get; } = text;
    public string ModelId { get; } = modelId;
}

/// <summary>The words of <see cref="LiteChatAppBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteChatAppWords
{
    public string Conversations { get; set; } = "Conversations";
    public string Untitled { get; set; } = "New chat";
    public string Delete { get; set; } = "Delete";
    public string Welcome { get; set; } = "What are we working on?";
    public IReadOnlyList<string> Suggestions { get; set; } = ["Plan a launch week", "Rewrite a paragraph", "Compare two options"];
    public IReadOnlyList<LiteModel> Models { get; set; } =
    [
        new("fast", "Fast", "Quick answers for daily work"),
        new("deep", "Deep", "Takes longer, thinks further"),
    ];
}

/// <summary>
/// A whole chat app: earlier conversations, the open one, and the field to write in. In a narrow window the conversations open
/// over the chat.
/// </summary>
public sealed partial class LiteChatAppBlock : UserControl
{
    private const double Narrow = 640;
    private IReadOnlyList<LiteConversationItem> _conversations = [];
    private IReadOnlyList<LiteChatTurn> _messages = [];
    private string? _selectedId;

    public LiteChatAppBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person opened a conversation: set <see cref="Messages"/> for <see cref="SelectedId"/>.</summary>
    public event EventHandler? SelectionChanged;

    /// <summary>The person starts a new chat: set empty <see cref="Messages"/>.</summary>
    public event EventHandler? NewClick;

    /// <summary>The person deletes the conversation with this id.</summary>
    public event EventHandler<string>? DeleteClick;
    public event EventHandler<LiteChatSendEventArgs>? SendClick;
    public event EventHandler? StopClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteChatAppWords Words { get; set; } = new();

    /// <summary>In any order: the list groups them by date.</summary>
    public IReadOnlyList<LiteConversationItem> Conversations
    {
        get => _conversations;
        set
        {
            _conversations = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The open conversation, or null for a new chat.</summary>
    public string? SelectedId
    {
        get => _selectedId;
        set
        {
            _selectedId = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>
    /// The turns of the open conversation. In an ObservableCollection new turns show up by themselves: add the reply at once with
    /// IsWriting, and let its Text grow.
    /// </summary>
    public IReadOnlyList<LiteChatTurn> Messages
    {
        get => _messages;
        set
        {
            _messages = value;
            Chat.ItemsSource = value;
        }
    }

    /// <summary>The assistant is writing: Send turns into Stop.</summary>
    public bool IsWriting { get => Prompt.IsWriting; set => Prompt.IsWriting = value; }

    private void Fill()
    {
        List.Menu = item =>
        {
            var delete = new MenuFlyoutItem { Text = Words.Delete };
            delete.Click += (_, _) => DeleteClick?.Invoke(this, item.Id);
            return new MenuFlyout { Items = { delete } };
        };
        Starters.Suggestions = Words.Suggestions;
        Picker.Models = Words.Models;
        if (Picker.SelectedId.Length == 0) Picker.SelectedId = Words.Models.FirstOrDefault()?.Id ?? "";
        Picker.Visibility = Words.Models.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        Update();
    }

    private void Update()
    {
        List.Conversations = Conversations;
        List.SelectedId = SelectedId ?? "";
        Title.Text = Conversations.FirstOrDefault(item => item.Id == SelectedId)?.Title ?? Words.Untitled;
    }

    private void CloseList()
    {
        if (Split.DisplayMode == SplitViewDisplayMode.Overlay) Split.IsPaneOpen = false;
    }

    private void Send(string text) => SendClick?.Invoke(this, new(text, Picker.SelectedId));

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        if (isNarrow == (Split.DisplayMode == SplitViewDisplayMode.Overlay)) return;
        Split.DisplayMode = isNarrow ? SplitViewDisplayMode.Overlay : SplitViewDisplayMode.Inline;
        Split.IsPaneOpen = !isNarrow;
        MenuButton.Visibility = isNarrow ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnMenu(object sender, RoutedEventArgs e) => Split.IsPaneOpen = true;

    private void OnSelect(object? sender, EventArgs e)
    {
        if (List.SelectedId.Length == 0 || List.SelectedId == SelectedId) return;
        _selectedId = List.SelectedId;
        Title.Text = Conversations.FirstOrDefault(item => item.Id == SelectedId)?.Title ?? Words.Untitled;
        CloseList();
        SelectionChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnNew(object? sender, EventArgs e)
    {
        SelectedId = null;
        CloseList();
        NewClick?.Invoke(this, EventArgs.Empty);
    }

    private void OnSuggestion(object? sender, string text) => Send(text);

    private void OnSend(object? sender, EventArgs e)
    {
        string text = Prompt.Text.Trim();
        Prompt.Text = "";
        Send(text);
        Chat.ScrollToLatest();
    }

    private void OnStop(object? sender, EventArgs e) => StopClick?.Invoke(this, EventArgs.Empty);
}
