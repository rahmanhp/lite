using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteAssistantPanelBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAssistantPanelWords
{
    public string Heading { get; set; } = "Assistant";
    public string Open { get; set; } = "Ask about this page";
    public string Close { get; set; } = "Close assistant";
    public string Welcome { get; set; } = "Ask about this page";
    public IReadOnlyList<string> Suggestions { get; set; } = ["Summarize it", "What needs attention?"];
}

/// <summary>An assistant for the page it talks about: beside the page in a wide window, over it in a narrow one.</summary>
public sealed partial class LiteAssistantPanelBlock : UserControl
{
    private const double Narrow = 640;
    private IReadOnlyList<LiteChatTurn> _messages = [];
    private bool _isOpen;

    public LiteAssistantPanelBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Starters.Suggestions = Words.Suggestions;
    }

    /// <summary>The person opened or closed the assistant: <see cref="IsOpen"/> has the new value.</summary>
    public event EventHandler? IsOpenChanged;

    /// <summary>The person sends this message.</summary>
    public event EventHandler<string>? SendClick;
    public event EventHandler? StopClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAssistantPanelWords Words { get; set; } = new();

    public bool IsOpen
    {
        get => _isOpen;
        set
        {
            if (_isOpen == value) return;
            _isOpen = value;
            Split.IsPaneOpen = value;
            OpenButton.Visibility = value ? Visibility.Collapsed : Visibility.Visible;
            IsOpenChanged?.Invoke(this, EventArgs.Empty);
        }
    }

    /// <summary>The page itself.</summary>
    public object? Page { get => PagePresenter.Content; set => PagePresenter.Content = value; }

    /// <summary>
    /// The turns so far. In an ObservableCollection new turns show up by themselves: add the reply at once with IsWriting, and let
    /// its Text grow.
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

    /// <summary>The assistant is reading or writing: Send turns into Stop.</summary>
    public bool IsWriting { get => Prompt.IsWriting; set => Prompt.IsWriting = value; }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        var mode = e.NewSize.Width < Narrow ? SplitViewDisplayMode.Overlay : SplitViewDisplayMode.Inline;
        if (Split.DisplayMode != mode) Split.DisplayMode = mode;
    }

    // A click beside the assistant closes it in a narrow window.
    private void OnClosed(SplitView sender, object args) => IsOpen = false;

    private void OnToggle(object sender, RoutedEventArgs e) => IsOpen = !IsOpen;

    private void OnSuggestion(object? sender, string text) => SendClick?.Invoke(this, text);

    private void OnSend(object? sender, EventArgs e)
    {
        string text = Prompt.Text.Trim();
        Prompt.Text = "";
        SendClick?.Invoke(this, text);
        Chat.ScrollToLatest();
    }

    private void OnStop(object? sender, EventArgs e) => StopClick?.Invoke(this, EventArgs.Empty);
}
