using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One line of the budget in <see cref="LiteEditableSheetBlock"/>.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Item">What the money is for.</param>
/// <param name="Team">Who spends it.</param>
/// <param name="First">The first half of the year.</param>
/// <param name="Second">The second half of the year.</param>
public sealed record LiteBudgetRow(string Id, string Item, string Team, double First, double Second);

/// <summary>The words of <see cref="LiteEditableSheetBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteEditableSheetWords
{
    public string Heading { get; set; } = "Budget 2027";
    public string Lead { get; set; } = "Press a cell and type. Tab goes to the next one.";
    public string Sheet { get; set; } = "Budget by team";
    public string Item { get; set; } = "Item";
    public string Team { get; set; } = "Team";
    public string First { get; set; } = "Jan to Jun";
    public string Second { get; set; } = "Jul to Dec";
    public string Total { get; set; } = "Together";
    public string Saved { get; set; } = "Everything is saved";
    public string One { get; set; } = "1 row changed";

    /// <summary>{0} is how many rows are changed.</summary>
    public string Many { get; set; } = "{0} rows changed";
    public string Discard { get; set; } = "Discard";
    public string Save { get; set; } = "Save";
    public string Low { get; set; } = "Use 0 or more";

    /// <summary>{0} is the amount.</summary>
    public string Money { get; set; } = "${0:N0}";
}

/// <summary>A small spreadsheet with totals. Changes wait in a bar at the bottom until people save or discard them.</summary>
public sealed partial class LiteEditableSheetBlock : UserControl
{
    private IReadOnlyList<LiteBudgetRow> _rows =
    [
        new("tools", "Design tools", "Design", 2_400, 2_400),
        new("servers", "Servers", "Engineering", 9_600, 11_200),
        new("ads", "Ads", "Marketing", 7_000, 4_500),
        new("events", "Events", "Marketing", 3_000, 8_000),
        new("phones", "Phone line", "Support", 900, 900),
    ];

    public LiteEditableSheetBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            string? Check(string text) => text.Length == 0 || Number(text) >= 0 ? null : Words.Low;
            Sheet.Columns =
            [
                new("item", Words.Item, 192), new("team", Words.Team, 152),
                new("first", Words.First, 128, LiteGridKind.Number, Check: Check),
                new("second", Words.Second, 128, LiteGridKind.Number, Check: Check),
            ];
            if (Sheet.Rows.Count == 0) Fill();
        };
    }

    /// <summary>The person saves: <see cref="Rows"/> has the new rows.</summary>
    public event EventHandler? SaveClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteEditableSheetWords Words { get; set; } = new();

    /// <summary>What is saved.</summary>
    public IReadOnlyList<LiteBudgetRow> Rows
    {
        get => _rows;
        set
        {
            _rows = value;
            if (IsLoaded) Fill();
        }
    }

    private List<LiteBudgetRow> Draft => [.. Sheet.Rows.Select(row => new LiteBudgetRow(
        row.Id, row.Cells["item"], row.Cells["team"], Number(row.Cells["first"]) ?? 0, Number(row.Cells["second"]) ?? 0))];

    private static double? Number(string text) =>
        double.TryParse(text, NumberStyles.Number, CultureInfo.InvariantCulture, out double number) ? number : null;

    private static LiteGridRow Cells(LiteBudgetRow row) => new(row.Id, new Dictionary<string, string>
    {
        ["item"] = row.Item,
        ["team"] = row.Team,
        ["first"] = row.First.ToString(CultureInfo.InvariantCulture),
        ["second"] = row.Second.ToString(CultureInfo.InvariantCulture),
    });

    private void Fill()
    {
        Sheet.Rows = [.. Rows.Select(Cells)];
        Update();
    }

    private void Update()
    {
        var draft = Draft;
        int changes = draft.Count(row => !Rows.Contains(row));
        TotalText.Text = string.Format(Words.Money, draft.Sum(row => row.First + row.Second));
        StateText.Text = changes switch { 0 => Words.Saved, 1 => Words.One, _ => string.Format(Words.Many, changes) };
        DiscardButton.IsEnabled = SaveButton.IsEnabled = changes > 0;
    }

    private void OnCell(object? sender, LiteGridChange e) => Update();

    private void OnAddRow(object? sender, EventArgs e)
    {
        Sheet.Rows = [.. Sheet.Rows, Cells(new LiteBudgetRow(Guid.NewGuid().ToString(), "", "", 0, 0))];
        Update();
    }

    private void OnDiscard(object sender, RoutedEventArgs e) => Fill();

    private void OnSave(object sender, RoutedEventArgs e)
    {
        _rows = Draft;
        Update();
        SaveClick?.Invoke(this, EventArgs.Empty);
    }
}
