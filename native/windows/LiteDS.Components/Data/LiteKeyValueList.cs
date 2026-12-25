using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Shapes;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One fact of a <see cref="LiteKeyValueList"/>.</summary>
/// <param name="Label">What it is.</param>
/// <param name="Value">What it says. Null shows "Not set".</param>
/// <param name="Copy">Adds a button that copies this.</param>
public sealed record LiteKeyValue(string Label, string? Value = null, string? Copy = null);

/// <summary>How a <see cref="LiteKeyValueList"/> puts its facts.</summary>
public enum LiteKeyValueLayout
{
    /// <summary>The value on the other side of the row, with lines between the rows.</summary>
    Rows,

    /// <summary>The value under its label.</summary>
    Stacked,

    /// <summary>The value under its label, in two columns.</summary>
    Grid,
}

/// <summary>Facts about one thing, each with its label: an order, a server, a person.</summary>
public sealed partial class LiteKeyValueList : UserControl
{
    /// <summary>Identifies <see cref="Items"/>.</summary>
    public static readonly DependencyProperty ItemsProperty = Property<LiteKeyValueList, IReadOnlyList<LiteKeyValue>>(nameof(Items), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Layout"/>.</summary>
    public static readonly DependencyProperty LayoutProperty = Property<LiteKeyValueList, LiteKeyValueLayout>(nameof(Layout), LiteKeyValueLayout.Rows, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty list.</summary>
    public LiteKeyValueList()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The facts in their order.</summary>
    public IReadOnlyList<LiteKeyValue> Items { get => (IReadOnlyList<LiteKeyValue>)GetValue(ItemsProperty); set => SetValue(ItemsProperty, value); }

    /// <summary>How the facts are put.</summary>
    public LiteKeyValueLayout Layout { get => (LiteKeyValueLayout)GetValue(LayoutProperty); set => SetValue(LayoutProperty, value); }

    private void Update()
    {
        if (Layout == LiteKeyValueLayout.Grid)
        {
            var grid = Kit.Columns("*,*", 16);
            grid.RowSpacing = 16;
            for (int i = 0; i < Items.Count; i++)
            {
                if (i % 2 == 0) grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
                var fact = Stacked(Items[i]);
                Grid.SetColumn(fact, i % 2);
                Grid.SetRow(fact, i / 2);
                grid.Children.Add(fact);
            }
            Content = grid;
            return;
        }
        var list = new StackPanel { Spacing = Layout == LiteKeyValueLayout.Stacked ? 16 : 0 };
        foreach (var item in Items)
        {
            if (Layout == LiteKeyValueLayout.Stacked)
            {
                list.Children.Add(Stacked(item));
                continue;
            }
            if (list.Children.Count > 0) list.Children.Add(_kit.Line());
            var value = Value(item);
            value.HorizontalAlignment = HorizontalAlignment.Right;
            var row = Kit.Columns("*,*", 16, _kit.Text(item.Label, "ChatMuted"), value);
            row.MinHeight = 44;
            row.Padding = new Thickness(0, 6, 0, 6);
            list.Children.Add(row);
        }
        Content = list;
    }

    private StackPanel Stacked(LiteKeyValue item) => Kit.Column(2, _kit.Text(item.Label, "ChatCaption"), Value(item));

    private Grid Value(LiteKeyValue item)
    {
        var text = _kit.Text(item.Value ?? DataKit.Words.NotSet, item.Value is null ? "ChatMuted" : "ChatText");
        text.IsTextSelectionEnabled = item.Value is not null;
        Button? copy = null;
        if (item.Copy is not null)
        {
            copy = _kit.Copy(() => item.Copy);
            copy.Describe(DataKit.Words.CopyItem(item.Label));
        }
        return Kit.Columns("Auto,Auto", 4, text, copy);
    }
}
