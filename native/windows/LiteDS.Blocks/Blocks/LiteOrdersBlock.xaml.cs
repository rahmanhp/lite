using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Where an order is.</summary>
public enum LitePurchaseState
{
    /// <summary>It comes to the person.</summary>
    OnTheWay,

    /// <summary>The person has it.</summary>
    Delivered,

    /// <summary>The person returned it.</summary>
    SentBack,
}

/// <summary>What people can do with an order.</summary>
public enum LitePurchaseAction
{
    /// <summary>See where it is.</summary>
    Track,

    /// <summary>Order the same again.</summary>
    BuyAgain,

    /// <summary>Return it.</summary>
    SendBack,

    /// <summary>Get the invoice.</summary>
    Invoice,
}

/// <summary>What someone does with an order in <see cref="LiteOrdersBlock"/>.</summary>
/// <param name="number">The order.</param>
/// <param name="action">What they do.</param>
public sealed class LitePurchaseEventArgs(string number, LitePurchaseAction action) : EventArgs
{
    public string Number { get; } = number;
    public LitePurchaseAction Action { get; } = action;
}

/// <summary>One order in <see cref="LiteOrdersBlock"/>.</summary>
/// <param name="number">The number of the order.</param>
/// <param name="state">Where it is.</param>
/// <param name="headline">The one thing people want to know about it.</param>
/// <param name="total">What it costs, as text.</param>
/// <param name="items">The products with what they cost.</param>
public sealed class LitePurchase(
    string number, LitePurchaseState state, string headline, string total, IReadOnlyList<LiteKeyValue> items)
{
    public string Number { get; } = number;
    public LitePurchaseState State { get; } = state;
    public string Headline { get; } = headline;
    public string Total { get; } = total;
    public IReadOnlyList<LiteKeyValue> Items { get; } = items;
    public string Placed { get; init; } = "";
    public string Paid { get; init; } = "";
    public string Address { get; init; } = "";
    public bool IsOnTheWay => State == LitePurchaseState.OnTheWay;
    public bool IsDelivered => State == LitePurchaseState.Delivered;
    public bool IsSentBack => State == LitePurchaseState.SentBack;
    public bool IsClosed => !IsOnTheWay;
}

/// <summary>The words of <see cref="LiteOrdersBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteOrdersWords
{
    public string Heading { get; set; } = "Your orders";
    public string Show { get; set; } = "Show orders";
    public string All { get; set; } = "All";
    public string OnTheWay { get; set; } = "On the way";
    public string Delivered { get; set; } = "Delivered";
    public string SentBack { get; set; } = "Sent back";

    /// <summary>{0} is the number of the order, {1} is what it costs.</summary>
    public string Summary { get; set; } = "Order {0} · {1}";
    public string OrderNumber { get; set; } = "Order number";
    public string Placed { get; set; } = "Placed";
    public string Paid { get; set; } = "Paid with";
    public string To { get; set; } = "Sent to";
    public string Track { get; set; } = "Track";
    public string Again { get; set; } = "Buy again";
    public string Return { get; set; } = "Send back";
    public string Invoice { get; set; } = "Invoice";
    public string Nothing { get; set; } = "No orders here.";
}

/// <summary>Everything someone bought. Each order says where it is, and opens to its products and the next step.</summary>
public sealed partial class LiteOrdersBlock : UserControl
{
    private IReadOnlyList<LitePurchase> _orders =
    [
        new("10482", LitePurchaseState.OnTheWay, "Arrives Tuesday", "$148.00",
            [new("Desk lamp", "2 × $39.00"), new("Wool rug, small", "$70.00")])
        {
            Placed = "24 December 2026", Paid = "Visa ending in 4242", Address = "Jl. Melati 12, Bandung",
        },
        new("10391", LitePurchaseState.Delivered, "Delivered on 11 December", "$120.00", [new("Oak shelf", "$120.00")])
        {
            Placed = "8 December 2026", Paid = "Bank transfer", Address = "Jl. Melati 12, Bandung",
        },
        new("10117", LitePurchaseState.SentBack, "Money sent on 25 November", "$89.00", [new("Floor lamp", "$89.00")])
        {
            Placed = "14 November 2026", Paid = "Visa ending in 4242", Address = "Pick-up point, Dago",
        },
    ];

    public LiteOrdersBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Show();
    }

    public event EventHandler<LitePurchaseEventArgs>? ActionClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteOrdersWords Words { get; set; } = new();

    /// <summary>The newest first. The first one is open.</summary>
    public IReadOnlyList<LitePurchase> Orders
    {
        get => _orders;
        set
        {
            _orders = value;
            if (IsLoaded) Show();
        }
    }

    private void Show()
    {
        int tab = Tabs.Items.IndexOf(Tabs.SelectedItem);
        List<LitePurchase> shown = [.. Orders.Where(order => tab == 0 || (tab == 1 ? order.IsOnTheWay : order.IsDelivered))];
        List.ItemsSource = shown;
        Nothing.Visibility = shown.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
    }

    /// <summary>Fills the parts of an order that need the words of the block.</summary>
    private void OnOrderLoaded(object sender, RoutedEventArgs e)
    {
        var card = (Expander)sender;
        var order = Orders.First(one => one.Number == (string)card.Tag);
        void Say(string name, string text) => ((TextBlock)card.FindName(name)).Text = text;
        void Label(string name, string text) => ((Button)card.FindName(name)).Content = text;
        Say("Summary", string.Format(Words.Summary, order.Number, order.Total));
        Say("WayText", Words.OnTheWay);
        Say("DeliveredText", Words.Delivered);
        Say("BackText", Words.SentBack);
        Label("Track", Words.Track);
        Label("Again", Words.Again);
        Label("Back", Words.Return);
        Label("Invoice", Words.Invoice);
        ((LiteKeyValueList)card.FindName("Facts")).Items =
        [
            new(Words.OrderNumber, order.Number, order.Number), new(Words.Placed, order.Placed), new(Words.Paid, order.Paid),
            new(Words.To, order.Address),
        ];
        if (order == Orders[0]) card.IsExpanded = true;
    }

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (IsLoaded) Show();
    }

    private void Send(object sender, LitePurchaseAction action) => ActionClick?.Invoke(this, new((string)((Button)sender).Tag, action));

    private void OnTrack(object sender, RoutedEventArgs e) => Send(sender, LitePurchaseAction.Track);

    private void OnAgain(object sender, RoutedEventArgs e) => Send(sender, LitePurchaseAction.BuyAgain);

    private void OnBack(object sender, RoutedEventArgs e) => Send(sender, LitePurchaseAction.SendBack);

    private void OnInvoice(object sender, RoutedEventArgs e) => Send(sender, LitePurchaseAction.Invoice);
}
