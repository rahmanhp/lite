using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.ApplicationModel.DataTransfer;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One card of a <see cref="LiteKanban"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Title">What has to be done.</param>
/// <param name="Details">More about it, at most three lines.</param>
/// <param name="Label">A short label on top, such as "Design", in the color of the tone.</param>
/// <param name="Tone">The color of the label.</param>
/// <param name="Person">Who does it.</param>
/// <param name="Note">Something small at the bottom, such as a date.</param>
public sealed record LiteKanbanCard(
    string Id, string Title, string? Details = null, string? Label = null, LiteDataTone Tone = LiteDataTone.Neutral, LitePerson? Person = null, string? Note = null);

/// <summary>A step of the work with its cards.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Title">The name of the step.</param>
/// <param name="Cards">The cards from top to bottom.</param>
/// <param name="Tone">The color of the dot.</param>
/// <param name="Limit">More cards than this shows a warning, but people can still add them.</param>
public sealed record LiteKanbanColumn(string Id, string Title, IReadOnlyList<LiteKanbanCard> Cards, LiteDataTone Tone = LiteDataTone.Neutral, int? Limit = null);

/// <summary>Where a card of a <see cref="LiteKanban"/> went.</summary>
/// <param name="CardId">The card.</param>
/// <param name="ColumnId">The column it is in now.</param>
/// <param name="Index">Its place there, from 0.</param>
public sealed record LiteKanbanMove(string CardId, string ColumnId, int Index);

/// <summary>Work in columns. People drag a card, or choose a column in its menu. A line shows where the card goes.</summary>
public sealed partial class LiteKanban : UserControl
{
    /// <summary>Identifies <see cref="Columns"/>.</summary>
    public static readonly DependencyProperty ColumnsProperty = Property<LiteKanban, IReadOnlyList<LiteKanbanColumn>>(nameof(Columns), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="ColumnWidth"/>.</summary>
    public static readonly DependencyProperty ColumnWidthProperty = Property<LiteKanban, double>(nameof(ColumnWidth), 280d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanAdd"/>.</summary>
    public static readonly DependencyProperty CanAddProperty = Property<LiteKanban, bool>(nameof(CanAdd), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanOpen"/>.</summary>
    public static readonly DependencyProperty CanOpenProperty = Property<LiteKanban, bool>(nameof(CanOpen), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly ScrollViewer _scroll = new()
    {
        HorizontalScrollMode = ScrollMode.Auto,
        HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
        VerticalScrollMode = ScrollMode.Disabled,
        VerticalScrollBarVisibility = ScrollBarVisibility.Disabled,
    };
    private string? _dragged;
    private Border? _marked;

    /// <summary>Creates an empty board.</summary>
    public LiteKanban()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person moved a card. <see cref="Columns"/> has the new order too.</summary>
    public event EventHandler<LiteKanbanMove>? CardMoved;

    /// <summary>The person wants a new card in a column.</summary>
    public event EventHandler<LiteKanbanColumn>? AddClick;

    /// <summary>The person chose a card.</summary>
    public event EventHandler<LiteKanbanCard>? CardClick;

    /// <summary>The columns with their cards.</summary>
    public IReadOnlyList<LiteKanbanColumn> Columns { get => (IReadOnlyList<LiteKanbanColumn>)GetValue(ColumnsProperty); set => SetValue(ColumnsProperty, value); }

    /// <summary>The width of every column.</summary>
    public double ColumnWidth { get => (double)GetValue(ColumnWidthProperty); set => SetValue(ColumnWidthProperty, value); }

    /// <summary>Shows a button at the end of each column.</summary>
    public bool CanAdd { get => (bool)GetValue(CanAddProperty); set => SetValue(CanAddProperty, value); }

    /// <summary>Makes the cards buttons.</summary>
    public bool CanOpen { get => (bool)GetValue(CanOpenProperty); set => SetValue(CanOpenProperty, value); }

    private void Update()
    {
        var board = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 12 };
        foreach (var column in Columns) board.Children.Add(Column(column));
        _scroll.Content = board;
        Content = _scroll;
    }

    private Border Column(LiteKanbanColumn column)
    {
        bool isOver = column.Cards.Count > column.Limit;
        string count = column.Limit is { } limit ? $"{column.Cards.Count}/{limit}" : column.Cards.Count.ToString(CultureInfo.CurrentCulture);
        var head = Kit.Columns("Auto,*,Auto", 8, _kit.Dot(column.Tone.Solid()), _kit.Heading(column.Title, oneLine: true), _kit.Text(count, isOver ? "ChatCaptionDanger" : "ChatCaption"));
        head.Padding = new Thickness(8, 6, 8, 8);
        Kit.Say(head, Kit.Join(column.Title, DataKit.Words.Cards(column.Cards.Count), isOver ? DataKit.Words.OverLimit : null));
        var cards = new StackPanel();
        for (int i = 0; i < column.Cards.Count; i++) cards.Children.Add(Slot(Card(column, i)));
        FrameworkElement? empty = null;
        if (column.Cards.Count == 0)
        {
            var text = _kit.Text(DataKit.Words.NoCards, "ChatCaption");
            text.HorizontalAlignment = HorizontalAlignment.Center;
            text.Margin = new Thickness(0, 20, 0, 20);
            empty = text;
        }
        // The end of the column takes cards too.
        cards.Children.Add(Slot(empty ?? new Border { Height = 12 }));
        Button? add = null;
        if (CanAdd)
        {
            add = _kit.RowButton(Kit.Row(8, _kit.Icon("\uE710", size: 14), _kit.Text(DataKit.Words.AddCard(column.Title), "ChatMuted", oneLine: true)), DataKit.Words.AddCard(column.Title), () => AddClick?.Invoke(this, column));
        }
        var panel = new Border
        {
            Width = ColumnWidth,
            Padding = new Thickness(8),
            CornerRadius = new CornerRadius(8),
            Background = _kit.Brush("LiteSurface"),
            AllowDrop = true,
            VerticalAlignment = VerticalAlignment.Top,
            Child = Kit.Column(0, head, cards, add),
        };
        panel.DragOver += (_, e) =>
        {
            if (_dragged is null) return;
            e.AcceptedOperation = DataPackageOperation.Move;
            e.DragUIOverride.IsCaptionVisible = false;
            Mark((Border)cards.Children[Place(cards, e.GetPosition(cards).Y)]);
        };
        panel.DragLeave += (_, _) => Mark(null);
        panel.Drop += (_, e) =>
        {
            Mark(null);
            if (_dragged is not { } id) return;
            int to = Place(cards, e.GetPosition(cards).Y);
            // Not while Windows still works on the drop.
            DispatcherQueue.TryEnqueue(() => Move(id, column.Id, to));
        };
        return Kit.Say(panel, column.Title);
    }

    /// <summary>A card with room for the line above it.</summary>
    private static Border Slot(FrameworkElement card) => new() { BorderThickness = new Thickness(0, 2, 0, 0), Padding = new Thickness(0, 0, 0, 6), Child = card };

    private void Mark(Border? slot)
    {
        if (_marked == slot) return;
        if (_marked is not null) _marked.BorderBrush = null;
        if (slot is not null) slot.BorderBrush = _kit.Brush("LiteLink");
        _marked = slot;
    }

    /// <summary>The card in front of which something at this height goes.</summary>
    private static int Place(StackPanel cards, double y)
    {
        double top = 0;
        for (int i = 0; i < cards.Children.Count - 1; i++)
        {
            double height = ((FrameworkElement)cards.Children[i]).ActualHeight;
            if (y < top + height / 2) return i;
            top += height;
        }
        return cards.Children.Count - 1;
    }

    private Border Card(LiteKanbanColumn column, int index)
    {
        var card = column.Cards[index];
        var title = _kit.Text(card.Title);
        title.FontWeight = FontWeights.Medium;
        TextBlock? details = card.Details is null ? null : _kit.Text(card.Details, "ChatCaption");
        if (details is not null)
        {
            details.MaxLines = 3;
            details.TextTrimming = TextTrimming.CharacterEllipsis;
        }
        var end = card.Person is null && card.Note is null ? null : Kit.Row(6,
            card.Person is null ? null : _kit.Person(card.Person, 24), card.Person is null ? null : _kit.Text(card.Person.Name, "ChatCaption", oneLine: true),
            card.Note is null ? null : _kit.Text(card.Person is null ? card.Note : "· " + card.Note, "ChatCaption", oneLine: true));
        var words = Kit.Column(6, card.Label is null ? null : _kit.Tag(card.Label, card.Tone.Solid(), card.Tone.Soft()), title, details, end);
        // Room for the menu.
        words.Margin = new Thickness(0, 0, 28, 0);
        var menu = _kit.Menu(card.Title,
            DataKit.Submenu(DataKit.Words.MoveTo, "\uE8DE", Columns.Where(other => other.Id != column.Id).Select(other => DataKit.Entry(other.Title, null, () => Move(card.Id, other.Id, other.Cards.Count)))),
            DataKit.Entry(DataKit.Words.MoveUp, Kit.Up, () => Move(card.Id, column.Id, index - 1), index > 0),
            DataKit.Entry(DataKit.Words.MoveDown, Kit.Down, () => Move(card.Id, column.Id, index + 2), index < column.Cards.Count - 1));
        menu.HorizontalAlignment = HorizontalAlignment.Right;
        menu.VerticalAlignment = VerticalAlignment.Top;
        menu.Margin = new Thickness(4);
        var inside = new Grid();
        var row = _kit.Row(words, Kit.Join(card.Label, card.Title, card.Details, card.Person?.Name, card.Note), CanOpen ? () => CardClick?.Invoke(this, card) : null, 10);
        inside.Children.Add(row);
        inside.Children.Add(menu);
        var box = _kit.Card(inside, 2);
        LetDrag(box, card);
        // A button keeps the mouse for itself, so it starts the drag too.
        if (CanOpen) LetDrag(row, card);
        return box;
    }

    private void LetDrag(FrameworkElement element, LiteKanbanCard card)
    {
        element.CanDrag = true;
        element.DragStarting += (_, e) =>
        {
            _dragged = card.Id;
            e.Data.RequestedOperation = DataPackageOperation.Move;
            e.Data.SetText(card.Title);
        };
        element.DropCompleted += (_, _) =>
        {
            Mark(null);
            _dragged = null;
        };
    }

    /// <summary>The columns with the card in front of the one that is at this place now, or null when there is no such card.</summary>
    internal static IReadOnlyList<LiteKanbanColumn>? Moved(IReadOnlyList<LiteKanbanColumn> columns, string cardId, string columnId, int before)
    {
        var from = columns.FirstOrDefault(column => column.Cards.Any(card => card.Id == cardId));
        if (from is null || !columns.Any(column => column.Id == columnId)) return null;
        var card = from.Cards.First(item => item.Id == cardId);
        int place = from.Cards.ToList().IndexOf(card);
        if (from.Id == columnId && place < before) before--;
        return [.. columns.Select(column =>
        {
            if (column != from && column.Id != columnId) return column;
            var cards = column.Cards.Where(item => item.Id != cardId).ToList();
            if (column.Id == columnId) cards.Insert(Math.Clamp(before, 0, cards.Count), card);
            return column with { Cards = cards };
        })];
    }

    private void Move(string cardId, string columnId, int before)
    {
        if (Moved(Columns, cardId, columnId, before) is not { } columns) return;
        Columns = columns;
        var column = columns.First(item => item.Id == columnId);
        int place = column.Cards.ToList().FindIndex(card => card.Id == cardId);
        this.Announce(DataKit.Words.MovedTo(column.Cards[place].Title, column.Title, place + 1, column.Cards.Count));
        CardMoved?.Invoke(this, new LiteKanbanMove(cardId, columnId, place));
    }
}
