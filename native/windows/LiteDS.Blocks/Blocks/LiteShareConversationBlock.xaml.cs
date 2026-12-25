using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>What people share from <see cref="LiteShareConversationBlock"/>.</summary>
public sealed class LiteShareConversationEventArgs(bool isOnlyLastAnswer, string access) : EventArgs
{
    public bool IsOnlyLastAnswer { get; } = isOnlyLastAnswer;

    /// <summary>One of the choices in <see cref="LiteShareConversationWords"/>.</summary>
    public string Access { get; } = access;
}

/// <summary>The words of <see cref="LiteShareConversationBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteShareConversationWords
{
    public string Heading { get; set; } = "Share this chat";
    public string Text { get; set; } = "People see a copy as it is now. New messages stay private.";
    public string Part { get; set; } = "What to share";
    public string Whole { get; set; } = "Whole chat";
    public string Last { get; set; } = "Last answer";
    public string Access { get; set; } = "Who can open it";
    public IReadOnlyList<string> Accesses { get; set; } = ["People in Lite Design", "Anyone with the link"];
    public string Preview { get; set; } = "Preview";
    public IReadOnlyList<LiteChatTurn> Turns { get; set; } =
    [
        new("Give me three names for our team plan.", isFromUser: true),
        new("Team, Studio and Together. Team is the clearest: people know what it is before they read more."),
    ];
    public string Share { get; set; } = "Copy link";
}

/// <summary>A link to a copy of a chat: how much of it, who can open it, and exactly what they will see.</summary>
public sealed partial class LiteShareConversationBlock : UserControl
{
    public LiteShareConversationBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            if (Part.SelectedIndex < 0) Part.SelectedIndex = 0;
            if (AccessBox.SelectedIndex < 0) AccessBox.SelectedIndex = 0;
        };
    }

    /// <summary>The person shares: make the link and put it on the clipboard, or open the share window of Windows.</summary>
    public event EventHandler<LiteShareConversationEventArgs>? ShareClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteShareConversationWords Words { get; set; } = new();

    private bool IsOnlyLastAnswer => Part.SelectedIndex == 1;

    private void OnPart(object sender, SelectionChangedEventArgs e)
    {
        Preview.Children.Clear();
        foreach (var turn in Words.Turns.TakeLast(IsOnlyLastAnswer ? 1 : Words.Turns.Count))
        {
            Preview.Children.Add(new LiteMessage
            {
                Text = turn.Text,
                Sender = turn.IsFromUser ? LiteMessageSender.User : LiteMessageSender.Assistant,
            });
        }
    }

    private void OnShare(object sender, RoutedEventArgs e) =>
        ShareClick?.Invoke(this, new(IsOnlyLastAnswer, AccessBox.SelectedItem as string ?? ""));
}
