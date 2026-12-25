using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteKanbanBoardBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteKanbanBoardWords
{
    public string Heading { get; set; } = "Website refresh";

    /// <summary>{0} is how many tasks are done, {1} is how many there are.</summary>
    public string Progress { get; set; } = "{0} of {1} done";
}

/// <summary>One project as a board. Cards move between columns, and one press shows the tasks of one person.</summary>
public sealed partial class LiteKanbanBoardBlock : UserControl
{
    private static readonly LitePerson Dina = new("dina", "Dina Kusuma"), Bima = new("bima", "Bima Surya"), Nadia = new("nadia", "Nadia Lestari");
    private readonly HashSet<string> _people = [];
    private IReadOnlyList<LiteKanbanColumn> _columns =
    [
        new("todo", "To do",
        [
            new("photos", "Choose photos for the team page", Label: "Content", Tone: LiteDataTone.Amber, Person: Nadia, Note: "12 Jan"),
            new("forms", "Test the forms with a screen reader", Label: "Quality", Tone: LiteDataTone.Cyan, Person: Bima),
        ]),
        new("doing", "In progress",
        [
            new("menu", "Menu for small phones", Label: "Code", Tone: LiteDataTone.Blue, Person: Bima, Note: "6 Jan"),
            new("pricing", "Rewrite the pricing page", Label: "Content", Tone: LiteDataTone.Amber, Person: Dina, Note: "8 Jan"),
        ], LiteDataTone.Blue, 3),
        new("review", "Review", [new("speed", "Load the first page in a second", Label: "Code", Tone: LiteDataTone.Blue, Person: Bima)],
            LiteDataTone.Amber),
        new("done", "Done", [new("colors", "Agree on the colors", Label: "Design", Tone: LiteDataTone.Red, Person: Dina)], LiteDataTone.Green),
    ];

    public LiteKanbanBoardBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Show();
    }

    /// <summary>The person moves a card: <see cref="Columns"/> has the new board.</summary>
    public event EventHandler? ColumnsChanged;

    /// <summary>The person adds a card to the column with this id.</summary>
    public event EventHandler<string>? AddClick;

    /// <summary>The person opens the card with this id.</summary>
    public event EventHandler<string>? CardClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteKanbanBoardWords Words { get; set; } = new();

    /// <summary>The whole board. The last column holds what is done.</summary>
    public IReadOnlyList<LiteKanbanColumn> Columns
    {
        get => _columns;
        set
        {
            _columns = value;
            if (IsLoaded) Show();
        }
    }

    private void Show()
    {
        var people = Columns.SelectMany(column => column.Cards).Select(card => card.Person).OfType<LitePerson>().DistinctBy(one => one.Id);
        Chips.Filters = [.. people.OrderBy(one => one.Name)
            .Select(one => new LiteFilter(one.Id, one.Name.Split(' ')[0]) { IsOn = _people.Contains(one.Id) })];
        Update();
    }

    private void Update()
    {
        Board.Columns = [.. Columns.Select(column => column with { Cards = [.. column.Cards.Where(IsShown)] })];
        Progress.Text = string.Format(Words.Progress, Columns.LastOrDefault()?.Cards.Count ?? 0, Columns.Sum(column => column.Cards.Count));
    }

    private bool IsShown(LiteKanbanCard card) => _people.Count == 0 || (card.Person is { } person && _people.Contains(person.Id));

    /// <summary>Puts the hidden cards back behind the card they came after.</summary>
    private List<LiteKanbanCard> Merge(IReadOnlyList<LiteKanbanCard> shown, IReadOnlyList<LiteKanbanCard> old)
    {
        List<LiteKanbanCard> cards = [.. shown];
        for (int i = 0; i < old.Count; i++)
        {
            if (IsShown(old[i])) continue;
            var before = old.Take(i).LastOrDefault(one => cards.Any(card => card.Id == one.Id));
            cards.Insert(before is null ? 0 : cards.FindIndex(card => card.Id == before.Id) + 1, old[i]);
        }
        return cards;
    }

    private void OnMoved(object? sender, LiteKanbanMove e)
    {
        _columns = [.. Board.Columns.Zip(_columns, (shown, old) => old with { Cards = Merge(shown.Cards, old.Cards) })];
        Progress.Text = string.Format(Words.Progress, _columns[^1].Cards.Count, _columns.Sum(column => column.Cards.Count));
        ColumnsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnFilters(object? sender, EventArgs e)
    {
        _people.Clear();
        foreach (var filter in Chips.Filters.Where(filter => filter.IsOn)) _people.Add(filter.Id);
        Update();
    }

    private void OnAdd(object? sender, LiteKanbanColumn e) => AddClick?.Invoke(this, e.Id);

    private void OnCard(object? sender, LiteKanbanCard e) => CardClick?.Invoke(this, e.Id);
}
