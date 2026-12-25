using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What every chart in a card has: a title, a description, a way to write numbers and a table with all of them.</summary>
public abstract partial class LiteChart : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteChart, string>(nameof(Title), "", c => c.Changed());

    /// <summary>Identifies <see cref="Description"/>.</summary>
    public static readonly DependencyProperty DescriptionProperty = Property<LiteChart, string>(nameof(Description), null, c => c.Changed());

    /// <summary>Identifies <see cref="Format"/>.</summary>
    public static readonly DependencyProperty FormatProperty = Property<LiteChart, LiteChartFormat>(nameof(Format), LiteChartFormat.Number, c => c.Changed());

    /// <summary>Identifies <see cref="PlotHeight"/>.</summary>
    public static readonly DependencyProperty PlotHeightProperty = Property<LiteChart, double>(nameof(PlotHeight), double.NaN, c => c.Changed());

    /// <summary>Identifies <see cref="ShowsTable"/>.</summary>
    public static readonly DependencyProperty ShowsTableProperty = Property<LiteChart, bool>(nameof(ShowsTable), false, c => c.Changed());

    private protected LiteChart() => Kit = new Kit(this, Update);

    /// <summary>What the chart measures, such as "Visitors".</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>One line under the title, such as the period.</summary>
    public string? Description { get => (string?)GetValue(DescriptionProperty); set => SetValue(DescriptionProperty, value); }

    /// <summary>How the numbers are written. Set it in code.</summary>
    public LiteChartFormat Format { get => (LiteChartFormat)GetValue(FormatProperty); set => SetValue(FormatProperty, value); }

    /// <summary>The height of the plot, for the charts that can be higher or lower. Auto takes the usual height.</summary>
    public double PlotHeight { get => (double)GetValue(PlotHeightProperty); set => SetValue(PlotHeightProperty, value); }

    /// <summary>Shows a table with the numbers under the chart.</summary>
    public bool ShowsTable { get => (bool)GetValue(ShowsTableProperty); set => SetValue(ShowsTableProperty, value); }

    internal static LiteChartLabels Words => LiteChartLabels.Current;

    internal Kit Kit { get; }

    internal void Changed() => Kit.Changed();

    /// <summary>The parts under the title.</summary>
    internal abstract IEnumerable<UIElement?> Build();

    internal string Write(double value) => Format.Write(value);

    internal double Tall(double usual) => double.IsNaN(PlotHeight) ? usual : PlotHeight;

    private void Update()
    {
        var heading = Kit.Column(2, Kit.Heading(Title), string.IsNullOrEmpty(Description) ? null : Kit.Text(Description, "ChatCaption"));
        Content = Kit.Card(Kit.Column(16, [heading, .. Build()]), 16);
    }

    /// <summary>The names of the series. The plot says them too, so Narrator skips these.</summary>
    internal UIElement? Legend(IReadOnlyList<string> series) => series.Count < 2 ? null : Legend(series.Select((name, i) => Kit.Series(i).Named(name)));

    internal UIElement Legend(IEnumerable<LegendItem> items) => Kit.Wrap(items.Select(item =>
    {
        var row = Kit.Row(6, Swatch(item), Quiet(Kit.Text(item.Label, "ChatCaption", oneLine: true)));
        row.Margin = new Thickness(0, 0, 4, 0);
        return row;
    }));

    /// <summary>A round chart with its legend: beside each other, or under each other where that does not fit.</summary>
    internal UIElement WithLegend(FrameworkElement plot, IEnumerable<LegendItem> items)
    {
        var list = Kit.Column(8, [.. items.Select(item =>
            Kit.Columns("Auto,*,Auto", 6, Swatch(item), Quiet(Kit.Text(item.Label, "ChatCaption", oneLine: true)), Quiet(Kit.Text(item.Value, "ChatCaption", "LiteFg", oneLine: true))))]);
        Canvas.SetZIndex(plot, 1);
        return new ChartSplitPanel { Children = { plot, list } };
    }

    /// <summary>A table with every number.</summary>
    internal UIElement? Table(IReadOnlyList<string> columns, IEnumerable<(string Name, IReadOnlyList<string> Cells)> rows)
    {
        if (!ShowsTable) return null;
        var grid = new Grid { ColumnSpacing = 12 };
        for (int c = 0; c < columns.Count; c++) grid.ColumnDefinitions.Add(new ColumnDefinition { Width = c == 0 ? new GridLength(1, GridUnitType.Star) : GridLength.Auto });
        void Add(int row, int column, TextBlock text)
        {
            text.TextWrapping = TextWrapping.NoWrap;
            text.Margin = new Thickness(0, 6, 0, 6);
            text.HorizontalAlignment = column == 0 ? HorizontalAlignment.Left : HorizontalAlignment.Right;
            Grid.SetRow(text, row);
            Grid.SetColumn(text, column);
            grid.Children.Add(text);
        }
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        for (int c = 0; c < columns.Count; c++) Add(0, c, Kit.Text(columns[c], "ChatCaption"));
        int r = 0;
        foreach (var (name, cells) in rows)
        {
            grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            r++;
            var line = new Border { BorderBrush = Kit.Brush("LiteLine"), BorderThickness = new Thickness(0, 1, 0, 0) };
            Grid.SetRow(line, r);
            Grid.SetColumnSpan(line, columns.Count);
            grid.Children.Add(line);
            Add(r, 0, Kit.Text(name, "ChatCaption", "LiteFg"));
            for (int c = 0; c < cells.Count; c++) Add(r, c + 1, Kit.Say(Kit.Text(cells[c], "ChatCaption"), Kit.Join(name, columns[c + 1], cells[c])));
        }
        var scroller = new ScrollViewer
        {
            Content = grid,
            HorizontalScrollMode = ScrollMode.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
            VerticalScrollMode = ScrollMode.Disabled,
            VerticalScrollBarVisibility = ScrollBarVisibility.Disabled,
        };
        scroller.SizeChanged += (_, size) => grid.MinWidth = size.NewSize.Width;
        return scroller;
    }

    internal static TextBlock Quiet(TextBlock text)
    {
        AutomationProperties.SetAccessibilityView(text, AccessibilityView.Raw);
        return text;
    }

    private static Border Swatch(LegendItem item) => new()
    {
        Width = 8,
        Height = 8,
        CornerRadius = new CornerRadius(2),
        Background = item.IsHollow ? null : item.Color,
        BorderBrush = item.Color,
        BorderThickness = new Thickness(item.IsHollow ? 1 : 0),
        VerticalAlignment = VerticalAlignment.Center,
    };
}

/// <summary>A name with its color in a legend.</summary>
internal sealed record LegendItem(string Label, Brush Color, string? Value = null, bool IsHollow = false);
