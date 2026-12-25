using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What the cells of a <see cref="LiteGridColumn"/> hold.</summary>
public enum LiteGridKind
{
    /// <summary>Text.</summary>
    Text,

    /// <summary>A number, on the right side.</summary>
    Number,

    /// <summary>"true" or "false".</summary>
    Check,
}

/// <summary>A column of a <see cref="LiteEditableGrid"/>.</summary>
/// <param name="Key">The key of its cells in a <see cref="LiteGridRow"/>.</param>
/// <param name="Title">The name on top.</param>
/// <param name="Width">In pixels.</param>
/// <param name="Kind">What the cells hold.</param>
/// <param name="IsReadOnly">People can't change it.</param>
/// <param name="Check">Looks at what people wrote and says what is wrong, or gives null when it is fine.</param>
public sealed record LiteGridColumn(string Key, string Title, double Width = 140, LiteGridKind Kind = LiteGridKind.Text, bool IsReadOnly = false, Func<string, string?>? Check = null);

/// <summary>A row, with the text of each cell by the key of its column.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Cells">The texts.</param>
public sealed record LiteGridRow(string Id, IReadOnlyDictionary<string, string> Cells);

/// <summary>A cell of a <see cref="LiteEditableGrid"/> with its new value.</summary>
/// <param name="RowId">The row.</param>
/// <param name="Key">The column.</param>
/// <param name="Value">What it holds now.</param>
public sealed record LiteGridChange(string RowId, string Key, string Value);

/// <summary>
/// A small sheet: people change the cells in place, Enter goes one row down and Escape brings the old value back. A value that
/// is wrong stays in the cell with a message, and does not reach your data.
/// </summary>
public sealed partial class LiteEditableGrid : UserControl
{
    /// <summary>Identifies <see cref="Columns"/>.</summary>
    public static readonly DependencyProperty ColumnsProperty = Property<LiteEditableGrid, IReadOnlyList<LiteGridColumn>>(nameof(Columns), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Rows"/>.</summary>
    public static readonly DependencyProperty RowsProperty = Property<LiteEditableGrid, IReadOnlyList<LiteGridRow>>(nameof(Rows), [], c => c.OnRowsChanged());

    /// <summary>Identifies <see cref="Label"/>.</summary>
    public static readonly DependencyProperty LabelProperty = Property<LiteEditableGrid, string>(nameof(Label), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanAddRows"/>.</summary>
    public static readonly DependencyProperty CanAddRowsProperty = Property<LiteEditableGrid, bool>(nameof(CanAddRows), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly Dictionary<(string Row, string Key), TextBox> _boxes = [];
    private TextBlock? _message;
    private bool _isOwnChange;

    /// <summary>Creates an empty sheet.</summary>
    public LiteEditableGrid()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>A cell has a new value. <see cref="Rows"/> has it too.</summary>
    public event EventHandler<LiteGridChange>? CellChanged;

    /// <summary>The person wants another row.</summary>
    public event EventHandler? AddRowClick;

    /// <summary>The columns.</summary>
    public IReadOnlyList<LiteGridColumn> Columns { get => (IReadOnlyList<LiteGridColumn>)GetValue(ColumnsProperty); set => SetValue(ColumnsProperty, value); }

    /// <summary>The rows with their values.</summary>
    public IReadOnlyList<LiteGridRow> Rows { get => (IReadOnlyList<LiteGridRow>)GetValue(RowsProperty); set => SetValue(RowsProperty, value); }

    /// <summary>What is in it, for Narrator.</summary>
    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    /// <summary>Shows a button under the rows.</summary>
    public bool CanAddRows { get => (bool)GetValue(CanAddRowsProperty); set => SetValue(CanAddRowsProperty, value); }

    private void OnRowsChanged()
    {
        // The cells already show what people wrote.
        if (!_isOwnChange) _kit.Changed();
    }

    private void Update()
    {
        _boxes.Clear();
        var sheet = new StackPanel();
        string widths = string.Join(",", Columns.Select(column => column.Width.ToString(CultureInfo.InvariantCulture)).Prepend("40"));
        var head = Kit.Columns(widths, 0);
        head.Background = _kit.Brush("LiteSurface");
        head.Height = 36;
        for (int i = 0; i < Columns.Count; i++)
        {
            var title = _kit.Heading(Columns[i].Title, "ChatCaption", true);
            title.Margin = new Thickness(12, 0, 12, 0);
            title.HorizontalAlignment = Columns[i].Kind == LiteGridKind.Number ? HorizontalAlignment.Right : HorizontalAlignment.Left;
            Grid.SetColumn(title, i + 1);
            head.Children.Add(title);
        }
        sheet.Children.Add(head);
        for (int r = 0; r < Rows.Count; r++)
        {
            var number = _kit.Text((r + 1).ToString(CultureInfo.CurrentCulture), "ChatCaption");
            number.HorizontalAlignment = HorizontalAlignment.Center;
            AutomationProperties.SetAccessibilityView(number, AccessibilityView.Raw);
            var line = Kit.Columns(widths, 0, [number, .. Columns.Select(column => Cell(Rows[r], r, column))]);
            line.Height = 36;
            sheet.Children.Add(_kit.Line());
            sheet.Children.Add(line);
        }
        var scroll = new ScrollViewer
        {
            Content = sheet,
            HorizontalScrollMode = ScrollMode.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
            VerticalScrollMode = ScrollMode.Disabled,
            VerticalScrollBarVisibility = ScrollBarVisibility.Disabled,
        };
        _message = _kit.Text("", "ChatCaptionDanger");
        _message.Margin = new Thickness(12, 8, 12, 8);
        _message.Visibility = Visibility.Collapsed;
        var add = CanAddRows ? _kit.RowButton(Kit.Row(8, _kit.Icon("\uE710", size: 14), _kit.Text(DataKit.Words.AddRow)), DataKit.Words.AddRow, () => AddRowClick?.Invoke(this, EventArgs.Empty), 12) : null;
        Content = Kit.Say(_kit.Card(Kit.Column(0, scroll, _message, CanAddRows ? _kit.Line() : null, add), 0), Label);
    }

    private Border Cell(LiteGridRow row, int index, LiteGridColumn column)
    {
        string value = row.Cells.GetValueOrDefault(column.Key, "");
        FrameworkElement inside;
        if (column.Kind == LiteGridKind.Check)
        {
            var box = _kit.Keep(new CheckBox { IsChecked = value == "true", IsEnabled = !column.IsReadOnly, MinWidth = 0, HorizontalAlignment = HorizontalAlignment.Center });
            box.Click += (_, _) => Set(row.Id, column.Key, box.IsChecked == true ? "true" : "false");
            inside = box;
        }
        else if (column.IsReadOnly)
        {
            var text = _kit.Text(value, "ChatMuted", oneLine: true);
            text.Margin = new Thickness(12, 0, 12, 0);
            text.HorizontalAlignment = column.Kind == LiteGridKind.Number ? HorizontalAlignment.Right : HorizontalAlignment.Left;
            inside = text;
        }
        else
        {
            inside = Field(row.Id, column, value);
        }
        AutomationProperties.SetName(inside, $"{column.Title}, {DataKit.Words.Row(index + 1)}");
        return new Border { BorderBrush = _kit.Brush("LiteLine"), BorderThickness = new Thickness(1, 0, 0, 0), Child = inside };
    }

    private TextBox Field(string rowId, LiteGridColumn column, string value)
    {
        string saved = value;
        var box = _kit.Keep(new TextBox
        {
            Text = value,
            TextAlignment = column.Kind == LiteGridKind.Number ? TextAlignment.Right : TextAlignment.Left,
            BorderThickness = new Thickness(0),
            Background = _kit.Brush("LiteBg"),
            CornerRadius = new CornerRadius(0),
            Padding = new Thickness(12, 8, 12, 8),
            VerticalAlignment = VerticalAlignment.Stretch,
        });
        if (column.Kind == LiteGridKind.Number) box.InputScope = new InputScope { Names = { new InputScopeName(InputScopeNameValue.Number) } };
        _boxes[(rowId, column.Key)] = box;
        box.GotFocus += (_, _) => box.SelectAll();
        // What people wrote counts when they leave the cell.
        box.LostFocus += (_, _) =>
        {
            string? wrong = box.Text == saved ? null : column.Check?.Invoke(box.Text);
            ShowProblem(box, wrong);
            if (wrong is not null || box.Text == saved) return;
            saved = box.Text;
            Set(rowId, column.Key, saved);
        };
        box.PreviewKeyDown += (_, e) =>
        {
            if (e.Key == VirtualKey.Escape)
            {
                box.Text = saved;
                ShowProblem(box, null);
                e.Handled = true;
            }
            else if (e.Key == VirtualKey.Enter)
            {
                int next = Rows.ToList().FindIndex(row => row.Id == rowId) + 1;
                if (next < Rows.Count && _boxes.TryGetValue((Rows[next].Id, column.Key), out var below)) below.Focus(FocusState.Keyboard);
                else FocusManager.TryMoveFocus(FocusNavigationDirection.Next, new FindNextElementOptions { SearchRoot = XamlRoot.Content });
                e.Handled = true;
            }
        };
        return box;
    }

    private void ShowProblem(TextBox box, string? text)
    {
        box.BorderThickness = new Thickness(text is null ? 0 : 2);
        if (text is not null) box.BorderBrush = _kit.Brush("LiteDanger");
        AutomationProperties.SetItemStatus(box, text ?? "");
        if (_message is null) return;
        _message.Show(text);
        if (text is not null) this.Announce(text);
    }

    private void Set(string rowId, string key, string value)
    {
        _isOwnChange = true;
        Rows = [.. Rows.Select(row => row.Id == rowId ? row with { Cells = new Dictionary<string, string>(row.Cells) { [key] = value } } : row)];
        _isOwnChange = false;
        CellChanged?.Invoke(this, new LiteGridChange(rowId, key, value));
    }
}
