using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One column people can show or hide in <see cref="LiteColumnChooserBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="title">What people read.</param>
/// <param name="width">How wide it is.</param>
public sealed class LiteTableField(string id, string title, double width = 136)
{
    public string Id { get; } = id;
    public string Title { get; } = title;
    public double Width { get; } = width;
    public bool IsNumber { get; init; }
    public bool IsShown { get; set; }

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => Title;
}

/// <summary>The words of <see cref="LiteColumnChooserBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteColumnChooserWords
{
    public string Heading { get; set; } = "Projects";
    public string Button { get; set; } = "Columns";

    /// <summary>{0} is <see cref="Button"/>, {1} is how many columns are in view.</summary>
    public string ButtonCount { get; set; } = "{0} ({1})";
    public string Hint { get; set; } = "Tick what you want to see and drag it into your order.";

    /// <summary>{0} is how many columns are in view, {1} is how many there are.</summary>
    public string Shown { get; set; } = "{0} of {1} shown";
    public string Reset { get; set; } = "Reset";

    /// <summary>The column that is always there.</summary>
    public LiteTableField First { get; set; } = new("name", "Project", 176);
    public IReadOnlyList<LiteTableField> Fields { get; set; } =
    [
        new("owner", "Owner", 144) { IsShown = true },
        new("state", "State", 104) { IsShown = true },
        new("due", "Due", 88) { IsShown = true },
        new("budget", "Budget", 96) { IsNumber = true },
        new("updated", "Last change"),
    ];
    public IReadOnlyList<IReadOnlyDictionary<string, string>> Rows { get; set; } =
    [
        Row("Website refresh", "Dina Kusuma", "On track", "16 Jan", "$18,000", "Today"),
        Row("Spring campaign", "Bima Surya", "At risk", "2 Mar", "$9,500", "Yesterday"),
        Row("New billing", "Nadia Lestari", "On track", "30 Mar", "$32,000", "Monday"),
        Row("Help center", "Raka Putra", "Paused", "None", "$4,200", "3 Dec"),
    ];

    private static Dictionary<string, string> Row(string name, string owner, string state, string due, string budget, string updated) => new()
    {
        ["name"] = name, ["owner"] = owner, ["state"] = state, ["due"] = due, ["budget"] = budget, ["updated"] = updated,
    };
}

/// <summary>A table that shows only what people need: they pick the columns and put them in their own order.</summary>
public sealed partial class LiteColumnChooserBlock : UserControl
{
    private readonly ObservableCollection<LiteTableField> _fields = [];
    private HashSet<string> _start = [];
    private bool _isUpdating;

    public LiteColumnChooserBlock()
    {
        InitializeComponent();
        _fields.CollectionChanged += (_, _) =>
        {
            // Dragging takes a column out first and then puts it back.
            if (!_isUpdating && _fields.Count == Words.Fields.Count) Change();
        };
        Loaded += (_, _) =>
        {
            if (_fields.Count > 0) return;
            _start = [.. Words.Fields.Where(field => field.IsShown).Select(field => field.Id)];
            Fill();
        };
    }

    /// <summary>The person shows, hides or moves a column: <see cref="Columns"/> has the new ones. Keep them for next time.</summary>
    public event EventHandler? ColumnsChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteColumnChooserWords Words { get; set; } = new();

    /// <summary>The ids of the columns in view, in their order.</summary>
    public IReadOnlyList<string> Columns => [.. _fields.Where(field => field.IsShown).Select(field => field.Id)];

    private void Fill()
    {
        _isUpdating = true;
        Fields.ItemsSource = null;
        _fields.Clear();
        foreach (var field in Words.Fields) _fields.Add(field);
        Fields.ItemsSource = _fields;
        _isUpdating = false;
        Update();
    }

    private void Change()
    {
        Update();
        ColumnsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Update()
    {
        List<LiteTableField> shown = [Words.First, .. _fields.Where(field => field.IsShown)];
        ChooseButton.Content = string.Format(Words.ButtonCount, Words.Button, shown.Count);
        Count.Text = string.Format(Words.Shown, shown.Count, _fields.Count + 1);
        Table.Children.Clear();
        Table.ColumnDefinitions.Clear();
        Table.RowDefinitions.Clear();
        foreach (var field in shown) Table.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(field.Width) });
        for (int row = 0; row <= Words.Rows.Count; row++)
        {
            Table.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            if (row > 0)
            {
                var line = new Border { Style = (Style)Resources["Line"], VerticalAlignment = VerticalAlignment.Top };
                Grid.SetRow(line, row);
                Grid.SetColumnSpan(line, shown.Count);
                Table.Children.Add(line);
            }
            for (int column = 0; column < shown.Count; column++)
            {
                var field = shown[column];
                string text = row == 0 ? field.Title : Words.Rows[row - 1].GetValueOrDefault(field.Id, "");
                Table.Children.Add(Cell(text, field, row, column));
            }
        }
    }

    private TextBlock Cell(string text, LiteTableField field, int row, int column)
    {
        var cell = new TextBlock
        {
            Text = text,
            Margin = new Thickness(8),
            VerticalAlignment = VerticalAlignment.Center,
            HorizontalAlignment = field.IsNumber ? HorizontalAlignment.Right : HorizontalAlignment.Left,
            Style = (Style)(row == 0 ? Resources["Details"] : column == 0 ? Application.Current.Resources["BodyTextBlockStyle"] : Resources["Muted"]),
            TextTrimming = TextTrimming.CharacterEllipsis,
        };
        if (row > 0) AutomationProperties.SetName(cell, $"{field.Title}: {text}");
        Grid.SetRow(cell, row);
        Grid.SetColumn(cell, column);
        return cell;
    }

    private void OnField(object sender, RoutedEventArgs e)
    {
        var box = (CheckBox)sender;
        _fields.First(field => field.Id == (string)box.Tag).IsShown = box.IsChecked == true;
        Change();
    }

    private void OnReset(object sender, RoutedEventArgs e)
    {
        foreach (var field in Words.Fields) field.IsShown = _start.Contains(field.Id);
        Fill();
        ColumnsChanged?.Invoke(this, EventArgs.Empty);
    }
}
