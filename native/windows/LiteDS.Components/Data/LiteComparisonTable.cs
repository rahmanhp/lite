using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One plan or product of a <see cref="LiteComparisonTable"/>.</summary>
/// <param name="Name">What people choose.</param>
/// <param name="Details">One line under the name, such as the price.</param>
/// <param name="IsFeatured">Gives the column a quiet color.</param>
/// <param name="Badge">A short label above the name, such as "Popular".</param>
public sealed record LiteComparisonColumn(string Name, string? Details = null, bool IsFeatured = false, string? Badge = null);

/// <summary>One row of a <see cref="LiteComparisonTable"/>.</summary>
/// <param name="Label">What is compared.</param>
/// <param name="Values">A value for every column in their order: true, false or text.</param>
/// <param name="Details">One line under the label.</param>
public sealed record LiteComparisonRow(string Label, IReadOnlyList<object> Values, string? Details = null);

/// <summary>Rows of a <see cref="LiteComparisonTable"/> under one title.</summary>
/// <param name="Title">The title, or null for none.</param>
/// <param name="Rows">The rows.</param>
public sealed record LiteComparisonGroup(string? Title, IReadOnlyList<LiteComparisonRow> Rows);

/// <summary>What each plan or product has, next to each other. The names of the rows stay in view while the columns scroll.</summary>
public sealed partial class LiteComparisonTable : UserControl
{
    /// <summary>Identifies <see cref="Columns"/>.</summary>
    public static readonly DependencyProperty ColumnsProperty = Property<LiteComparisonTable, IReadOnlyList<LiteComparisonColumn>>(nameof(Columns), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Groups"/>.</summary>
    public static readonly DependencyProperty GroupsProperty = Property<LiteComparisonTable, IReadOnlyList<LiteComparisonGroup>>(nameof(Groups), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Label"/>.</summary>
    public static readonly DependencyProperty LabelProperty = Property<LiteComparisonTable, string>(nameof(Label), "", c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty table.</summary>
    public LiteComparisonTable()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The plans or products.</summary>
    public IReadOnlyList<LiteComparisonColumn> Columns { get => (IReadOnlyList<LiteComparisonColumn>)GetValue(ColumnsProperty); set => SetValue(ColumnsProperty, value); }

    /// <summary>What is compared.</summary>
    public IReadOnlyList<LiteComparisonGroup> Groups { get => (IReadOnlyList<LiteComparisonGroup>)GetValue(GroupsProperty); set => SetValue(GroupsProperty, value); }

    /// <summary>What the table is about, for Narrator.</summary>
    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    private void Update()
    {
        var table = new Grid();
        table.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1.4, GridUnitType.Star), MinWidth = 140 });
        foreach (var _ in Columns) table.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star), MinWidth = 120 });
        var still = new TranslateTransform();
        int row = 0;

        Border Put(UIElement? child, int column, bool hasLine = true)
        {
            var cell = new Border
            {
                Padding = new Thickness(12, 10, 12, 10),
                BorderBrush = _kit.Brush("LiteLine"),
                BorderThickness = new Thickness(0, hasLine ? 1 : 0, 0, 0),
                Background = _kit.Brush(column > 0 && Columns[column - 1].IsFeatured ? "LitePrimarySubtle" : "LiteBg"),
                Child = child,
            };
            Grid.SetRow(cell, row);
            Grid.SetColumn(cell, column);
            if (column == 0)
            {
                cell.RenderTransform = still;
                Canvas.SetZIndex(cell, 1);
            }
            table.Children.Add(cell);
            return cell;
        }

        table.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        Put(null, 0, false);
        for (int i = 0; i < Columns.Count; i++)
        {
            var column = Columns[i];
            var head = Kit.Column(2, column.Badge is null ? null : _kit.Tag(column.Badge, "LitePrimaryFg", "LitePrimary"), _kit.Heading(column.Name),
                column.Details is null ? null : _kit.Text(column.Details, "ChatCaption"));
            head.VerticalAlignment = VerticalAlignment.Bottom;
            Put(head, i + 1, false);
        }
        foreach (var group in Groups)
        {
            if (group.Title is not null)
            {
                row++;
                table.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
                for (int i = 1; i <= Columns.Count; i++) Put(null, i);
                Put(_kit.Heading(group.Title), 0);
            }
            foreach (var line in group.Rows)
            {
                row++;
                table.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
                Put(Kit.Column(0, _kit.Text(line.Label), line.Details is null ? null : _kit.Text(line.Details, "ChatCaption")), 0);
                for (int i = 0; i < Columns.Count; i++)
                {
                    object value = i < line.Values.Count ? line.Values[i] : false;
                    string said = value switch { true => DataKit.Words.Included, false => DataKit.Words.NotIncluded, _ => value.ToString() ?? "" };
                    FrameworkElement shown = value switch
                    {
                        true => _kit.Icon(Kit.Check, "LiteSuccess"),
                        false => _kit.Icon("\uE738", "LiteFgSubtle"),
                        _ => _kit.Text(said),
                    };
                    shown.HorizontalAlignment = HorizontalAlignment.Left;
                    Kit.Say(Put(shown, i + 1), Kit.Join(line.Label, Columns[i].Name, said));
                }
            }
        }
        var scroll = new ScrollViewer
        {
            Content = table,
            HorizontalScrollMode = ScrollMode.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
            VerticalScrollMode = ScrollMode.Disabled,
            VerticalScrollBarVisibility = ScrollBarVisibility.Disabled,
        };
        scroll.ViewChanging += (_, e) => still.X = e.NextView.HorizontalOffset;
        var card = _kit.Card(scroll, 0);
        // The table fills a wide card, and scrolls in a narrow one.
        scroll.SizeChanged += (_, e) => table.MinWidth = e.NewSize.Width;
        Content = Kit.Say(card, Label);
    }
}
