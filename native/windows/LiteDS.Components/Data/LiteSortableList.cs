using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One row of a <see cref="LiteSortableList"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Title">What it is.</param>
/// <param name="Details">One line under the title.</param>
/// <param name="IsFixed">Keeps its place.</param>
public sealed record LiteSortableItem(string Id, string Title, string? Details = null, bool IsFixed = false);

/// <summary>A list people put in their own order: they drag a row, or use Move up and Move down in its menu.</summary>
public sealed partial class LiteSortableList : UserControl
{
    /// <summary>Identifies <see cref="Items"/>.</summary>
    public static readonly DependencyProperty ItemsProperty = Property<LiteSortableList, IReadOnlyList<LiteSortableItem>>(nameof(Items), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Label"/>.</summary>
    public static readonly DependencyProperty LabelProperty = Property<LiteSortableList, string>(nameof(Label), "", c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty list.</summary>
    public LiteSortableList()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person changed the order. <see cref="Items"/> has the new list.</summary>
    public event EventHandler? ItemsChanged;

    /// <summary>The rows in their order.</summary>
    public IReadOnlyList<LiteSortableItem> Items { get => (IReadOnlyList<LiteSortableItem>)GetValue(ItemsProperty); set => SetValue(ItemsProperty, value); }

    /// <summary>What is in the list, for Narrator.</summary>
    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    private void Update()
    {
        var list = new ListView { SelectionMode = ListViewSelectionMode.None, CanReorderItems = true, CanDragItems = true, AllowDrop = true };
        AutomationProperties.SetName(list, Label);
        for (int i = 0; i < Items.Count; i++) list.Items.Add(Row(i));
        list.DragItemsStarting += (_, e) => e.Cancel = e.Items.Any(row => ((LiteSortableItem)((ListViewItem)row).Tag).IsFixed);
        list.DragItemsCompleted += (_, _) =>
        {
            var order = list.Items.Cast<ListViewItem>().Select(row => (LiteSortableItem)row.Tag).ToList();
            if (order.SequenceEqual(Items)) return;
            // A fixed row that lost its place puts everything back.
            if (order.Where((item, i) => item.IsFixed && item != Items[i]).Any()) _kit.Update();
            else Set(order);
        };
        Content = list;
    }

    private ListViewItem Row(int index)
    {
        var item = Items[index];
        var menu = item.IsFixed ? null : _kit.Menu(item.Title,
            DataKit.Entry(DataKit.Words.MoveUp, Kit.Up, () => Move(item, -1), Moved(Items, item, -1) is not null),
            DataKit.Entry(DataKit.Words.MoveDown, Kit.Down, () => Move(item, 1), Moved(Items, item, 1) is not null));
        var row = new ListViewItem
        {
            Tag = item,
            Margin = new Thickness(0, 0, 0, 8),
            Padding = new Thickness(12, 6, 4, 6),
            MinHeight = 48,
            CornerRadius = new CornerRadius(8),
            Background = _kit.Brush(item.IsFixed ? "LiteSurface" : "LiteBg"),
            BorderBrush = _kit.Brush("LiteLine"),
            BorderThickness = new Thickness(1),
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
            Content = Kit.Columns("Auto,*,Auto", 12, _kit.Icon(item.IsFixed ? "\uE72E" : "\uE76F"), _kit.Lines(item.Title, item.Details), menu),
        };
        AutomationProperties.SetName(row, Kit.Join(item.Title, item.Details));
        return row;
    }

    /// <summary>The list after a step up (-1) or down (1), or null when that can't be.</summary>
    internal static IReadOnlyList<LiteSortableItem>? Moved(IReadOnlyList<LiteSortableItem> items, LiteSortableItem item, int step)
    {
        var order = items.ToList();
        int from = order.IndexOf(item), to = from + step;
        if (from < 0 || to < 0 || to >= order.Count || item.IsFixed || order[to].IsFixed) return null;
        (order[from], order[to]) = (order[to], order[from]);
        return order;
    }

    private void Move(LiteSortableItem item, int step)
    {
        if (Moved(Items, item, step) is not { } order) return;
        Set(order);
        this.Announce(DataKit.Words.Moved(item.Title, order.ToList().IndexOf(item) + 1, order.Count));
    }

    private void Set(IReadOnlyList<LiteSortableItem> items)
    {
        Items = items;
        ItemsChanged?.Invoke(this, EventArgs.Empty);
    }
}
