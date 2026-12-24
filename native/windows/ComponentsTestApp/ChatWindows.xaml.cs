using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using System.Threading.Tasks;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace ComponentsTestApp;

/// <summary>The controls that fill a window: the list of chats and the conversation.</summary>
public sealed partial class ChatWindows : UserControl
{
    private readonly ObservableCollection<LiteMessage> _messages = [];

    public ChatWindows()
    {
        InitializeComponent();
        string[] titles = ["Three days in Kyoto", "A very long title about the numbers of the last quarter", "Dinner ideas", "Old plans"];
        Chats.Menu = _ => new MenuFlyout { Items = { new MenuFlyoutItem { Text = "Rename" } } };
        Chats.Conversations = titles.Select((title, index) =>
            new LiteConversationItem($"{index}", title, DateTimeOffset.Now.AddDays(-index * index * 4))).ToList();
        Conversation.ItemsSource = _messages;
    }

    /// <summary>Adds messages, scrolls up while one grows, and goes back to the end.</summary>
    internal async Task<List<string>> Check()
    {
        var problems = new List<string>();
        for (int turn = 1; turn <= 6; turn++)
        {
            _messages.Add(new LiteMessage { Sender = LiteMessageSender.User, Text = $"Question {turn}" });
            _messages.Add(new LiteMessage { Text = string.Concat(Enumerable.Repeat("Kyoto is a good start for a first trip. ", 8)) });
        }
        await Task.Delay(800);
        var scroller = Find<ScrollViewer>(Conversation) ?? throw new InvalidOperationException("The conversation has no scroll viewer");
        double Left() => scroller.ScrollableHeight - scroller.VerticalOffset;
        void Is(string what, bool right)
        {
            if (!right) problems.Add($"{RequestedTheme} conversation: {what} ({scroller.VerticalOffset} of {scroller.ScrollableHeight})");
        }

        Is("starts at the end", scroller.ScrollableHeight > 0 && Left() < 2);
        _messages[^1].Text += string.Concat(Enumerable.Repeat("One more sentence. ", 40));
        await Task.Delay(500);
        Is("follows a reply that grows", Left() < 2);

        scroller.ChangeView(null, scroller.ScrollableHeight - 200, null, true);
        await Task.Delay(500);
        _messages[^1].Text += string.Concat(Enumerable.Repeat("And another one. ", 40));
        await Task.Delay(500);
        Is("stays where the person scrolled to", Left() > 100);
        return problems;
    }

    internal void ScrollToLatest() => Conversation.ScrollToLatest();

    private static T? Find<T>(DependencyObject parent) where T : DependencyObject
    {
        for (int index = 0; index < VisualTreeHelper.GetChildrenCount(parent); index++)
        {
            var child = VisualTreeHelper.GetChild(parent, index);
            if ((child as T ?? Find<T>(child)) is { } found) return found;
        }
        return null;
    }
}
