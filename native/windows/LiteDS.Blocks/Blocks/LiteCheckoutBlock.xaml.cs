using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A way to get the order in <see cref="LiteCheckoutBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people read.</param>
/// <param name="details">When the order is there.</param>
/// <param name="price">What it costs; 0 is shown as free.</param>
public sealed class LiteDeliveryWay(string id, string name, string details, double price)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public double Price { get; } = price;
}

/// <summary>One line of the order in <see cref="LiteCheckoutBlock"/>.</summary>
/// <param name="name">The product.</param>
/// <param name="amount">How many there are.</param>
/// <param name="price">The price of all of them together.</param>
public sealed class LiteOrderLine(string name, int amount, double price)
{
    public string Name { get; } = name;
    public int Amount { get; } = amount;
    public double Price { get; } = price;
    public string Text => $"{Amount} × {Name}";
}

/// <summary>
/// What people filled in on <see cref="LiteCheckoutBlock"/>. Send the card details only to your payment service, and never
/// keep them.
/// </summary>
public sealed class LiteCheckoutEventArgs : EventArgs
{
    public string Email { get; init; } = "";
    public string Phone { get; init; } = "";

    /// <summary>The two letters of the country.</summary>
    public string Country { get; init; } = "";
    public string Name { get; init; } = "";
    public string Street { get; init; } = "";
    public string City { get; init; } = "";
    public string PostalCode { get; init; } = "";
    public string DeliveryId { get; init; } = "";
    public string CardNumber { get; init; } = "";

    /// <summary>Four digits: the month and the year.</summary>
    public string CardEnd { get; init; } = "";
    public string CardCode { get; init; } = "";
}

/// <summary>The words of <see cref="LiteCheckoutBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteCheckoutWords
{
    public string Heading { get; set; } = "Checkout";
    public string Contact { get; set; } = "Contact";
    public string Email { get; set; } = "Email";
    public string Phone { get; set; } = "Phone";
    public string PhoneHint { get; set; } = "Only for questions about the delivery.";
    public string Address { get; set; } = "Delivery address";
    public string Country { get; set; } = "Country";
    public string DefaultCountry { get; set; } = "ID";
    public IReadOnlyList<string> SuggestedCountries { get; set; } = ["ID", "SG", "MY"];
    public string Name { get; set; } = "Full name";
    public string Street { get; set; } = "Street and number";
    public string City { get; set; } = "City";
    public string PostalCode { get; set; } = "Postal code";
    public string Delivery { get; set; } = "Delivery";
    public IReadOnlyList<LiteDeliveryWay> Ways { get; set; } =
    [
        new("normal", "Normal", "Monday 4 January", 8),
        new("fast", "Fast", "Tomorrow, before 18:00", 16),
        new("pickup", "Pick it up", "Today, at the Senayan shop", 0),
    ];
    public string Free { get; set; } = "Free";
    public string Payment { get; set; } = "Card";
    public string Card { get; set; } = "Card number";
    public string End { get; set; } = "End date";
    public string EndHint { get; set; } = "MM / YY";
    public string Code { get; set; } = "Security code";
    public string Safe { get; set; } = "Your card details are encrypted.";

    /// <summary>{0} is the full amount.</summary>
    public string Pay { get; set; } = "Pay {0}";
    public string Order { get; set; } = "Your order";
    public IReadOnlyList<LiteOrderLine> Items { get; set; } = [new("Desk lamp", 1, 48), new("Stone mug", 2, 36)];
    public string Total { get; set; } = "Total";

    /// <summary>{0} is the amount.</summary>
    public string Money { get; set; } = "${0:N2}";
    public string Paid { get; set; } = "Thank you for your order";

    /// <summary>{0} is the email of the person.</summary>
    public string PaidText { get; set; } = "We sent the receipt to {0}.";
    public string Again { get; set; } = "Back to the shop";
}

/// <summary>Checkout on one page: contact, address, delivery and card, with the full price on the button all the time.</summary>
public sealed partial class LiteCheckoutBlock : UserControl
{
    private const double Narrow = 600;
    private string _wayId = "";
    private string? _paidEmail;

    public LiteCheckoutBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Update();
    }

    /// <summary>The person pays. Then set <see cref="PaidEmail"/>.</summary>
    public event EventHandler<LiteCheckoutEventArgs>? PayClick;

    /// <summary>The person goes back to the shop after the payment.</summary>
    public event EventHandler? DoneClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteCheckoutWords Words { get; set; } = new();

    /// <summary>Where the receipt went, once the payment went through: it shows the thank you page. Null until then.</summary>
    public string? PaidEmail
    {
        get => _paidEmail;
        set
        {
            _paidEmail = value;
            if (IsLoaded) Update();
        }
    }

    private LiteDeliveryWay Way => Words.Ways.FirstOrDefault(way => way.Id == _wayId) ?? Words.Ways[0];

    private string Money(double amount) => string.Format(Words.Money, amount);

    private string Price(double amount) => amount == 0 ? Words.Free : Money(amount);

    private void Update()
    {
        Form.Visibility = PaidEmail is null ? Visibility.Visible : Visibility.Collapsed;
        Paid.Visibility = PaidEmail is null ? Visibility.Collapsed : Visibility.Visible;
        PaidText.Text = string.Format(Words.PaidText, PaidEmail);
        string total = Money(Words.Items.Sum(line => line.Price) + Way.Price);
        DeliveryText.Text = Price(Way.Price);
        TotalText.Text = total;
        PayButton.Content = string.Format(Words.Pay, total);
        Check();
    }

    private void Check() => PayButton.IsEnabled =
        Regex.IsMatch(EmailBox.Text.Trim(), @"^[^@\s]+@[^@\s]+\.[^@\s]+$") &&
        new[] { NameBox, StreetBox, CityBox, PostalCodeBox }.All(box => box.Text.Trim().Length > 0) &&
        Digits(CardBox.Text).Length >= 12 && Digits(EndBox.Text).Length == 4 && CodeBox.Password.Length >= 3;

    private static string Digits(string text) => string.Concat(text.Where(char.IsAsciiDigit));

    /// <summary>Shows only digits, in groups. The caret stays behind the same digit.</summary>
    private static void Group(TextBox box, int size, string space, int max)
    {
        string digits = Digits(box.Text);
        if (digits.Length > max) digits = digits[..max];
        string shown = string.Join(space, digits.Chunk(size).Select(group => new string(group)));
        if (box.Text == shown) return;
        int before = Math.Min(Digits(box.Text[..Math.Min(box.SelectionStart, box.Text.Length)]).Length, digits.Length);
        box.Text = shown;
        box.SelectionStart = before == 0 ? 0 : before + (before - 1) / size * space.Length;
    }

    private void OnText(object sender, TextChangedEventArgs e) => Check();

    private void OnCard(object sender, TextChangedEventArgs e)
    {
        Group(CardBox, 4, " ", 19);
        Check();
    }

    private void OnEnd(object sender, TextChangedEventArgs e)
    {
        Group(EndBox, 2, " / ", 4);
        Check();
    }

    private void OnCode(object sender, RoutedEventArgs e)
    {
        string digits = Digits(CodeBox.Password);
        if (CodeBox.Password != digits) CodeBox.Password = digits;
        Check();
    }

    private void OnWayRow(ItemsRepeater sender, ItemsRepeaterElementPreparedEventArgs args)
    {
        var row = (FrameworkElement)args.Element;
        var way = Words.Ways[args.Index];
        ((TextBlock)row.FindName("Price")).Text = Price(way.Price);
        ((RadioButton)row.FindName("Choice")).IsChecked = way == Way;
    }

    private void OnWay(object sender, RoutedEventArgs e)
    {
        _wayId = (string)((RadioButton)sender).Tag;
        Update();
    }

    private void OnLine(ItemsRepeater sender, ItemsRepeaterElementPreparedEventArgs args) =>
        ((TextBlock)((FrameworkElement)args.Element).FindName("Price")).Text = Money(Words.Items[args.Index].Price);

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Second.Width = new GridLength(isNarrow ? 0 : 256);
        Grid.SetColumn(Order, isNarrow ? 0 : 1);
        Grid.SetRow(Order, isNarrow ? 1 : 0);
    }

    private void OnPay(object sender, RoutedEventArgs e) => PayClick?.Invoke(this, new()
    {
        Email = EmailBox.Text.Trim(),
        Phone = Phone.Value,
        Country = CountryBox.Country ?? "",
        Name = NameBox.Text.Trim(),
        Street = StreetBox.Text.Trim(),
        City = CityBox.Text.Trim(),
        PostalCode = PostalCodeBox.Text.Trim(),
        DeliveryId = Way.Id,
        CardNumber = Digits(CardBox.Text),
        CardEnd = Digits(EndBox.Text),
        CardCode = CodeBox.Password,
    });

    private void OnDone(object sender, RoutedEventArgs e) => DoneClick?.Invoke(this, EventArgs.Empty);
}
