using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Windows.System;

namespace LiteDS.Blocks;

/// <summary>One product in <see cref="LiteCartBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people read.</param>
/// <param name="details">Such as its color or size.</param>
/// <param name="price">The price of one of them.</param>
/// <param name="amount">How many there are.</param>
/// <param name="glyph">A character of Segoe Fluent Icons.</param>
public sealed class LiteCartItem(string id, string name, string details, double price, int amount = 1, string glyph = "\uE7BF")
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public double Price { get; } = price;
    public int Amount { get; internal set; } = amount;
    public string Glyph { get; } = glyph;
}

/// <summary>The words of <see cref="LiteCartBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteCartWords
{
    public string Heading { get; set; } = "Your cart";

    /// <summary>{0} is the name of the product.</summary>
    public string Amount { get; set; } = "Amount of {0}";

    /// <summary>{0} is what the product is like, {1} is the price of one.</summary>
    public string Each { get; set; } = "{0} · {1} each";

    /// <summary>{0} is the name of the product.</summary>
    public string Remove { get; set; } = "Remove {0}";

    /// <summary>{0} is the name of the product.</summary>
    public string Removed { get; set; } = "{0} was removed.";
    public string Undo { get; set; } = "Undo";
    public string Summary { get; set; } = "Summary";
    public string Subtotal { get; set; } = "Products";
    public string Delivery { get; set; } = "Delivery";
    public string Free { get; set; } = "Free";

    /// <summary>{0} is the amount that is missing.</summary>
    public string FreeFrom { get; set; } = "{0} more and delivery is free";
    public string Discount { get; set; } = "Discount";
    public string Total { get; set; } = "Total";
    public string Code { get; set; } = "Discount code";
    public string Apply { get; set; } = "Apply";
    public string Wrong { get; set; } = "This code does not work. Check the spelling.";
    public string Checkout { get; set; } = "Go to checkout";
    public string Empty { get; set; } = "Your cart is empty";
    public string EmptyText { get; set; } = "Products you add will wait for you here.";
    public string Shop { get; set; } = "Back to the shop";

    /// <summary>{0} is the amount.</summary>
    public string Money { get; set; } = "${0:N2}";
}

/// <summary>A cart with the full price before checkout: change amounts, undo a removal, and see how far free delivery is.</summary>
public sealed partial class LiteCartBlock : UserControl
{
    private const double Narrow = 600;
    private IReadOnlyList<LiteCartItem> _items =
    [
        new("lamp", "Desk lamp", "Black", 48, glyph: "\uEA80"),
        new("mug", "Stone mug", "Sand, 300 ml", 18, 2, "\uEC32"),
        new("notebook", "Dotted notebook", "A5, 160 pages", 12, glyph: "\uE70B"),
    ];
    private double _discount;

    /// <summary>What was removed last and its place, while it can come back.</summary>
    private (int Index, LiteCartItem Item)? _removed;

    public LiteCartBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person changed an amount, removed a product or took it back: <see cref="Items"/> has the new cart.</summary>
    public event EventHandler? ItemsChanged;
    public event EventHandler? CheckoutClick;
    public event EventHandler? ShopClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteCartWords Words { get; set; } = new();

    /// <summary>What is in the cart. The defaults are an example.</summary>
    public IReadOnlyList<LiteCartItem> Items
    {
        get => _items;
        set
        {
            _items = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>The part of the price that a code takes off, such as 0.1.</summary>
    public double Discount
    {
        get => _discount;
        set
        {
            _discount = value;
            if (IsLoaded) Count();
        }
    }

    /// <summary>The discount of a code, or 0 for a code that does not work.</summary>
    public Func<string, double> DiscountFor { get; set; } = _ => 0;

    /// <summary>What delivery costs. Set it before the block is shown.</summary>
    public double Delivery { get; set; } = 8;

    /// <summary>From this amount delivery is free. Set it before the block is shown.</summary>
    public double FreeAbove { get; set; } = 120;

    private string Money(double amount) => string.Format(Words.Money, amount);

    private void Fill()
    {
        List.ItemsSource = Items.ToList();
        Full.Visibility = Items.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        Nothing.Visibility = Items.Count > 0 ? Visibility.Collapsed : Visibility.Visible;
        Removed.Visibility = _removed is null ? Visibility.Collapsed : Visibility.Visible;
        if (_removed is { } last) RemovedText.Text = string.Format(Words.Removed, last.Item.Name);
        Count();
    }

    private void Count()
    {
        double subtotal = Items.Sum(item => item.Price * item.Amount);
        double delivery = subtotal >= FreeAbove ? 0 : Delivery;
        SubtotalText.Text = Money(subtotal);
        DiscountRow.Visibility = Discount > 0 ? Visibility.Visible : Visibility.Collapsed;
        DiscountText.Text = "−" + Money(subtotal * Discount);
        DeliveryText.Text = delivery == 0 ? Words.Free : Money(delivery);
        FreeText.Visibility = delivery == 0 ? Visibility.Collapsed : Visibility.Visible;
        FreeText.Text = string.Format(Words.FreeFrom, Money(FreeAbove - subtotal));
        TotalText.Text = Money(subtotal * (1 - Discount) + delivery);
    }

    private void OnRow(ItemsRepeater sender, ItemsRepeaterElementPreparedEventArgs args)
    {
        var row = (FrameworkElement)args.Element;
        var item = Items[args.Index];
        ((TextBlock)row.FindName("Each")).Text = string.Format(Words.Each, item.Details, Money(item.Price));
        ((TextBlock)row.FindName("Price")).Text = Money(item.Price * item.Amount);
        var amount = (NumberBox)row.FindName("Amount");
        amount.Value = item.Amount;
        AutomationProperties.SetName(amount, string.Format(Words.Amount, item.Name));
        var remove = (Button)row.FindName("Remove");
        string name = string.Format(Words.Remove, item.Name);
        AutomationProperties.SetName(remove, name);
        ToolTipService.SetToolTip(remove, name);
    }

    private void OnAmount(NumberBox sender, NumberBoxValueChangedEventArgs args)
    {
        if (Items.FirstOrDefault(one => one.Id == sender.Tag as string) is not { } item) return;
        if (item.Amount == (int)args.NewValue) return;
        if (double.IsNaN(args.NewValue))
        {
            // An empty field goes back to the last amount.
            sender.Value = item.Amount;
            return;
        }
        item.Amount = (int)args.NewValue;
        if (sender.Parent is FrameworkElement row) ((TextBlock)row.FindName("Price")).Text = Money(item.Price * item.Amount);
        Count();
        ItemsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnRemove(object sender, RoutedEventArgs e)
    {
        var item = Items.First(one => one.Id == (string)((Button)sender).Tag);
        _removed = (Items.ToList().IndexOf(item), item);
        Items = [.. Items.Where(one => one != item)];
        ItemsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnUndo(object sender, RoutedEventArgs e)
    {
        if (_removed is not { } last) return;
        _removed = null;
        Items = [.. Items.Take(last.Index), last.Item, .. Items.Skip(last.Index)];
        ItemsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnCode(object sender, TextChangedEventArgs e)
    {
        ApplyButton.IsEnabled = CodeBox.Text.Trim().Length > 0;
        Wrong.Visibility = Visibility.Collapsed;
    }

    private void OnKey(object sender, KeyRoutedEventArgs e)
    {
        if (e.Key == VirtualKey.Enter && ApplyButton.IsEnabled) Apply();
    }

    private void OnApply(object sender, RoutedEventArgs e) => Apply();

    private void Apply()
    {
        Discount = DiscountFor(CodeBox.Text.Trim());
        Wrong.Visibility = Discount > 0 ? Visibility.Collapsed : Visibility.Visible;
    }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Second.Width = new GridLength(isNarrow ? 0 : 256);
        Grid.SetColumn(Summary, isNarrow ? 0 : 1);
        Grid.SetRow(Summary, isNarrow ? 1 : 0);
    }

    private void OnCheckout(object sender, RoutedEventArgs e) => CheckoutClick?.Invoke(this, EventArgs.Empty);

    private void OnShop(object sender, RoutedEventArgs e) => ShopClick?.Invoke(this, EventArgs.Empty);
}
