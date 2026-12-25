using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Something in a <see cref="LiteOrder"/>.</summary>
/// <param name="name">What it is.</param>
/// <param name="count">How many.</param>
/// <param name="price">What one costs.</param>
public sealed class LiteOrderItem(string name, int count, decimal price)
{
    public string Name { get; } = name;
    public int Count { get; } = count;
    public decimal Price { get; } = price;
    public decimal Total => Count * Price;
    public string Text => $"{Name} × {Count}";
}

/// <summary>An order in <see cref="LiteExpandableTableBlock"/>, with what is in it.</summary>
/// <param name="id">Its number.</param>
/// <param name="customer">Who ordered.</param>
/// <param name="isSent">It is on its way.</param>
/// <param name="items">What is in it.</param>
public sealed class LiteOrder(string id, string customer, bool isSent, IReadOnlyList<LiteOrderItem> items)
{
    public string Id { get; } = id;
    public string Customer { get; } = customer;
    public bool IsSent { get; } = isSent;
    public bool IsPacking => !IsSent;
    public IReadOnlyList<LiteOrderItem> Items { get; } = items;

    /// <summary>What all items cost together.</summary>
    public decimal Total => Items.Sum(item => item.Total);
}

/// <summary>The words of <see cref="LiteExpandableTableBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteExpandableTableWords
{
    public string Heading { get; set; } = "Orders";
    public string Order { get; set; } = "Order";
    public string Customer { get; set; } = "Customer";
    public string Status { get; set; } = "Status";
    public string Total { get; set; } = "Total";
    public string Sent { get; set; } = "Sent";
    public string Packing { get; set; } = "Packing";

    /// <summary>{0} is a price.</summary>
    public string Money { get; set; } = "${0:N2}";
    public IReadOnlyList<LiteOrder> Orders { get; set; } =
    [
        new("LT-2041", "Studio Biru", isSent: false, [new("Notebook, A5", 4, 12), new("Pen, black", 10, 2)]),
        new("LT-2040", "Kopi Nusantara", isSent: true, [new("Poster, 50 by 70", 1, 35)]),
        new("LT-2039", "Rute Timur", isSent: true, [new("Sticker set", 3, 6), new("Tote bag", 2, 18)]),
    ];
}

/// <summary>A table whose rows open to show what is inside, so the overview stays short.</summary>
public sealed partial class LiteExpandableTableBlock : UserControl
{
    public LiteExpandableTableBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => List.ItemsSource ??= Words.Orders;
    }

    /// <summary>Set it before the block is shown.</summary>
    public LiteExpandableTableWords Words { get; set; } = new();

    /// <summary>The orders that are open first. Set it before the block is shown.</summary>
    public IReadOnlyList<string> Open { get; set; } = [];

    private void OnOrderLoaded(object sender, RoutedEventArgs e)
    {
        var row = (Expander)sender;
        if (row.DataContext is LiteOrder order && Open.Contains(order.Id)) row.IsExpanded = true;
    }

    private void OnSentLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Sent;

    private void OnPackingLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Packing;

    private void OnTotalLoaded(object sender, RoutedEventArgs e)
    {
        var text = (TextBlock)sender;
        if (text.DataContext is LiteOrder order) text.Text = string.Format(Words.Money, order.Total);
    }

    private void OnItemLoaded(object sender, RoutedEventArgs e)
    {
        var text = (TextBlock)sender;
        if (text.DataContext is LiteOrderItem item) text.Text = string.Format(Words.Money, item.Total);
    }
}
