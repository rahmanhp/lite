using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One message of a <see cref="LiteQueue"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Text">What will be sent.</param>
/// <param name="Details">One line under the text, such as the files that go with it.</param>
public sealed record LiteQueueItem(string Id, string Text, string? Details = null);

/// <summary>
/// Messages people wrote while the assistant was busy, in the order they will be sent. Drag a row to change the order, or use
/// Move up and Move down in its menu. Sits above the prompt input and shows nothing when it is empty.
/// </summary>
public sealed partial class LiteQueue : UserControl
{
    /// <summary>Identifies <see cref="Items"/>.</summary>
    public static readonly DependencyProperty ItemsProperty = Property<LiteQueue, IReadOnlyList<LiteQueueItem>>(nameof(Items), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteQueue, string>(nameof(Title), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanSendNow"/>.</summary>
    public static readonly DependencyProperty CanSendNowProperty = Property<LiteQueue, bool>(nameof(CanSendNow), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanEdit"/>.</summary>
    public static readonly DependencyProperty CanEditProperty = Property<LiteQueue, bool>(nameof(CanEdit), false, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty queue.</summary>
    public LiteQueue()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person moved or removed a message. <see cref="Items"/> has the new list.</summary>
    public event EventHandler? ItemsChanged;

    /// <summary>The person wants to stop the reply and send this one.</summary>
    public event EventHandler<LiteQueueItem>? SendNowClick;

    /// <summary>The person wants to change this one. Put its text back in the prompt input.</summary>
    public event EventHandler<LiteQueueItem>? EditClick;

    /// <summary>The messages, the next one first.</summary>
    public IReadOnlyList<LiteQueueItem> Items { get => (IReadOnlyList<LiteQueueItem>)GetValue(ItemsProperty); set => SetValue(ItemsProperty, value); }

    /// <summary>The text of the header. "Up next" when it is empty.</summary>
    public string? Title { get => (string?)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>Shows Send now.</summary>
    public bool CanSendNow { get => (bool)GetValue(CanSendNowProperty); set => SetValue(CanSendNowProperty, value); }

    /// <summary>Shows Edit.</summary>
    public bool CanEdit { get => (bool)GetValue(CanEditProperty); set => SetValue(CanEditProperty, value); }

    private void Update()
    {
        Visibility = Shown(Items.Count > 0);
        if (Items.Count == 0)
        {
            Content = null;
            return;
        }
        var header = Kit.Columns("*,Auto", 12,
            _kit.Heading(string.IsNullOrEmpty(Title) ? Kit.Words.Queue : Title), _kit.Text(Kit.Words.Queued(Items.Count), "ChatCaption"));
        header.Padding = new Thickness(8, 4, 8, 4);
        var list = new ListView { SelectionMode = ListViewSelectionMode.None, CanReorderItems = true, CanDragItems = true, AllowDrop = true };
        AutomationProperties.SetName(list, string.IsNullOrEmpty(Title) ? Kit.Words.Queue : Title);
        for (int i = 0; i < Items.Count; i++) list.Items.Add(Row(i));
        list.DragItemsCompleted += (_, _) =>
        {
            var order = list.Items.Cast<ListViewItem>().Select(row => (LiteQueueItem)row.Tag).ToList();
            if (!order.SequenceEqual(Items)) Set(order);
        };
        Content = _kit.Card(Kit.Column(0, header, list), 8);
    }

    private ListViewItem Row(int index)
    {
        var item = Items[index];
        var text = _kit.Text(item.Text);
        text.MaxLines = 2;
        text.TextTrimming = TextTrimming.CharacterEllipsis;
        var words = Kit.Column(2, text, string.IsNullOrEmpty(item.Details) ? null : _kit.Text(item.Details, "ChatCaption", oneLine: true));
        words.VerticalAlignment = VerticalAlignment.Center;
        var row = new ListViewItem
        {
            Tag = item,
            Padding = new Thickness(8, 4, 0, 4),
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
            Content = Kit.Columns("Auto,*,Auto", 12, _kit.Icon("\uE76F"), words, Menu(index)),
        };
        AutomationProperties.SetName(row, Kit.Join(item.Text, item.Details));
        return row;
    }

    private Button Menu(int index)
    {
        var item = Items[index];
        var menu = new MenuFlyout();
        void Add(string text, string glyph, Action click, bool isEnabled = true)
        {
            var entry = new MenuFlyoutItem { Text = text, Icon = new FontIcon { Glyph = glyph }, IsEnabled = isEnabled };
            entry.Click += (_, _) => click();
            menu.Items.Add(entry);
        }
        if (CanSendNow) Add(Kit.Words.SendNow, "\uE724", () => SendNowClick?.Invoke(this, item));
        if (CanEdit) Add(Kit.Words.Edit, "\uE70F", () => EditClick?.Invoke(this, item));
        Add(Kit.Words.MoveUp, Kit.Up, () => Move(item, -1), index > 0);
        Add(Kit.Words.MoveDown, Kit.Down, () => Move(item, 1), index < Items.Count - 1);
        Add(Kit.Words.Remove, "\uE74D", () => Set(Items.Where(other => other != item).ToList()));
        var button = _kit.IconButton(Kit.More, LiteChatLabels.Current.Options(item.Text), () => { });
        button.Flyout = menu;
        return button;
    }

    /// <summary>Moves a message up (-1) or down (1).</summary>
    internal void Move(LiteQueueItem item, int step)
    {
        var order = Items.ToList();
        int from = order.IndexOf(item), to = from + step;
        if (from < 0 || to < 0 || to >= order.Count) return;
        (order[from], order[to]) = (order[to], order[from]);
        Set(order);
        this.Announce(Kit.Words.Moved(to + 1, order.Count));
    }

    private void Set(IReadOnlyList<LiteQueueItem> items)
    {
        Items = items;
        ItemsChanged?.Invoke(this, EventArgs.Empty);
    }
}
