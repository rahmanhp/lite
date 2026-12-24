using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Data;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One chat in a <see cref="LiteConversationList"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="title">A short title.</param>
/// <param name="time">When it was last used.</param>
public sealed class LiteConversationItem(string id, string title, DateTimeOffset time)
{
    /// <summary>What you use in code.</summary>
    public string Id { get; } = id;

    /// <summary>A short title.</summary>
    public string Title { get; } = title;

    /// <summary>When it was last used.</summary>
    public DateTimeOffset Time { get; } = time;
}

/// <summary>The chats of one day or month. <see cref="LiteConversationList"/> makes these by itself.</summary>
public sealed partial class LiteConversationGroup : List<LiteConversationItem>
{
    internal LiteConversationGroup(string title, IEnumerable<LiteConversationItem> items)
        : base(items) => Title = title;

    /// <summary>Such as "Today" or "November 2026".</summary>
    public string Title { get; }

    /// <summary>Today, Yesterday, Last 7 days, then months, with the newest first.</summary>
    internal static List<LiteConversationGroup> ByDate(IEnumerable<LiteConversationItem> items, DateTime today)
    {
        string Title(LiteConversationItem item)
        {
            var day = item.Time.LocalDateTime.Date;
            return day >= today ? Labels.Today
                : day >= today.AddDays(-1) ? Labels.Yesterday
                : day >= today.AddDays(-7) ? Labels.LastWeek
                : day.ToString("Y", CultureInfo.CurrentCulture);
        }
        return items.OrderByDescending(item => item.Time).GroupBy(Title).Select(group => new LiteConversationGroup(group.Key, group)).ToList();
    }
}

/// <summary>Earlier chats grouped by date, for the side of a window.</summary>
public sealed partial class LiteConversationList : UserControl
{
    /// <summary>Identifies <see cref="SelectedId"/>.</summary>
    public static readonly DependencyProperty SelectedIdProperty =
        Property<LiteConversationList, string>(nameof(SelectedId), "", c => c.Select());

    /// <summary>Identifies <see cref="CanCreate"/>.</summary>
    public static readonly DependencyProperty CanCreateProperty =
        Property<LiteConversationList, bool>(nameof(CanCreate), true, c => c.Update());

    private IReadOnlyList<LiteConversationItem> _conversations = [];

    /// <summary>Empty: set <see cref="Conversations"/>.</summary>
    public LiteConversationList()
    {
        InitializeComponent();
        AutomationProperties.SetName(Chats, Labels.Conversation);
        NewText.Text = Labels.NewChat;
        AutomationProperties.SetName(New, Labels.NewChat);
        EmptyTitle.Text = Labels.NoConversations;
        EmptyHint.Text = Labels.NoConversationsHint;
        Update();
    }

    /// <summary>The person opened another chat. <see cref="SelectedId"/> has the new value.</summary>
    public event EventHandler? SelectionChanged;

    /// <summary>The person starts a new chat.</summary>
    public event EventHandler? NewClick;

    /// <summary>The chats, in any order.</summary>
    public IReadOnlyList<LiteConversationItem> Conversations
    {
        get => _conversations;
        set
        {
            _conversations = value;
            var groups = LiteConversationGroup.ByDate(value, DateTime.Today);
            Chats.ItemsSource = new CollectionViewSource { IsSourceGrouped = true, Source = groups }.View;
            Update();
        }
    }

    /// <summary>The <see cref="LiteConversationItem.Id"/> of the chat that is open.</summary>
    public string SelectedId { get => (string)GetValue(SelectedIdProperty); set => SetValue(SelectedIdProperty, value); }

    /// <summary>Shows New chat.</summary>
    public bool CanCreate { get => (bool)GetValue(CanCreateProperty); set => SetValue(CanCreateProperty, value); }

    /// <summary>Makes the menu of a chat, such as Rename and Delete. Set it before <see cref="Conversations"/>.</summary>
    public Func<LiteConversationItem, FlyoutBase>? Menu { get; set; }

    private void Update()
    {
        New.Visibility = Shown(CanCreate);
        Empty.Visibility = Shown(_conversations.Count == 0);
        Chats.Visibility = Shown(_conversations.Count > 0);
        Select();
    }

    private void Select() => Chats.SelectedItem = _conversations.FirstOrDefault(item => item.Id == SelectedId);

    private void OnItemClick(object sender, ItemClickEventArgs e)
    {
        string id = ((LiteConversationItem)e.ClickedItem).Id;
        if (id == SelectedId) return;
        SelectedId = id;
        SelectionChanged?.Invoke(this, EventArgs.Empty);
    }

    // Rows are used again for other chats while people scroll.
    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LiteConversationItem item) return;
        sender.Visibility = Shown(Menu is not null);
        ((Button)sender).Describe(Labels.Options(item.Title));
    }

    private void OnOptions(object sender, RoutedEventArgs e)
    {
        var button = (Button)sender;
        if (button.DataContext is LiteConversationItem item) Menu?.Invoke(item).ShowAt(button);
    }

    private void OnNew(object sender, RoutedEventArgs e) => NewClick?.Invoke(this, EventArgs.Empty);
}
