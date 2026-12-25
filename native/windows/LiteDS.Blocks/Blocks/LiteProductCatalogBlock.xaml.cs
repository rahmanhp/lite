using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace LiteDS.Blocks;

/// <summary>Something for sale in <see cref="LiteProductCatalogBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people read.</param>
/// <param name="kind">What sort of thing it is, for the filter.</param>
/// <param name="price">What it costs now.</param>
/// <param name="rating">The average of the reviews, from 1 to 5.</param>
/// <param name="reviews">How many people wrote a review.</param>
public sealed class LiteProduct(string id, string name, string kind, double price, double rating, int reviews)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Kind { get; } = kind;
    public double Price { get; } = price;
    public double Rating { get; } = rating;
    public int Reviews { get; } = reviews;

    /// <summary>The old price of a product on sale.</summary>
    public double? Before { get; init; }
    public bool InStock { get; init; } = true;

    /// <summary>A character of Segoe Fluent Icons, for a product without a picture.</summary>
    public string Glyph { get; init; } = "\uE7BF";
    public ImageSource? Picture { get; init; }
    public bool IsOnSale => Before is not null;

    /// <summary>How much of the old price is gone.</summary>
    public string Off => Before is { } before ? $"−{Math.Round((1 - Price / before) * 100)}%" : "";
}

/// <summary>The words of <see cref="LiteProductCatalogBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteProductCatalogWords
{
    public string Heading { get; set; } = "Everything for your desk";
    public string Search { get; set; } = "Search products";
    public string Kind { get; set; } = "Kind";
    public string Sale { get; set; } = "On sale";
    public string Stock { get; set; } = "In stock";
    public string Sort { get; set; } = "Sort by";
    public string Popular { get; set; } = "Most popular";
    public string Low { get; set; } = "Lowest price";
    public string High { get; set; } = "Highest price";
    public string One { get; set; } = "1 product";

    /// <summary>{0} is how many products there are.</summary>
    public string Many { get; set; } = "{0} products";
    public string None { get; set; } = "Nothing matches. Try another word or remove a filter.";
    public string Add { get; set; } = "Add to cart";

    /// <summary>{0} is the name of the product.</summary>
    public string AddName { get; set; } = "Add {0} to the cart";

    /// <summary>{0} is how many are in the cart.</summary>
    public string Added { get; set; } = "In cart: {0}";
    public string Gone { get; set; } = "Sold out";

    /// <summary>{0} is the old price.</summary>
    public string Was { get; set; } = "Before {0}";

    /// <summary>{0} is the average, {1} is how many reviews there are.</summary>
    public string Score { get; set; } = "{0:0.0} from {1} reviews";

    /// <summary>{0} is the amount.</summary>
    public string Money { get; set; } = "${0:N0}";
    public IReadOnlyList<LiteProduct> Products { get; set; } =
    [
        new("lamp", "Desk lamp", "Light", 48, 4.6, 212) { Before = 64, Glyph = "\uEA80" },
        new("speaker", "Shelf speaker", "Sound", 240, 4.8, 96) { Glyph = "\uE7F5" },
        new("mug", "Stone mug", "Kitchen", 18, 4.4, 341) { Glyph = "\uEC32" },
        new("notebook", "Dotted notebook", "Paper", 12, 4.7, 508) { Glyph = "\uE70B" },
        new("bag", "Day bag", "Bags", 86, 4.3, 74) { Before = 110, Glyph = "\uE821" },
        new("pen", "Brass pen", "Paper", 34, 4.9, 58) { InStock = false, Glyph = "\uE70F" },
    ];
}

/// <summary>A shop page: search, filters and an order that work together, with the price and the score on every card.</summary>
public sealed partial class LiteProductCatalogBlock : UserControl
{
    private readonly Dictionary<string, int> _cart = [];
    private List<string> _kinds = [];
    private List<LiteProduct> _shown = [];

    public LiteProductCatalogBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            _kinds = [.. Words.Products.Select(product => product.Kind).Distinct().Order()];
            if (Chips.Filters.Count == 0)
            {
                Chips.Filters = [new("kind", Words.Kind, _kinds), new("sale", Words.Sale), new("stock", Words.Stock)];
                Sort.ItemsSource = new[] { Words.Popular, Words.Low, Words.High };
                Sort.SelectedIndex = 0;
            }
            Show();
        };
    }

    /// <summary>The person opens the product with this id.</summary>
    public event EventHandler<string>? OpenClick;

    /// <summary>The person puts the product with this id in the cart. <see cref="Cart"/> already counts it.</summary>
    public event EventHandler<string>? AddClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteProductCatalogWords Words { get; set; } = new();

    /// <summary>How many of each product are in the cart, by id.</summary>
    public IReadOnlyDictionary<string, int> Cart
    {
        get => _cart;
        set
        {
            var items = value.ToList();
            _cart.Clear();
            foreach (var (id, amount) in items) _cart[id] = amount;
            if (IsLoaded) Show();
        }
    }

    /// <summary>What is in the search field.</summary>
    public string Query { get => Search.Text; set => Search.Text = value; }

    private void Show()
    {
        if (Chips.Filters.Count == 0) return;
        string query = Query.Trim();
        var (kinds, isSale, isStock) = (Chips.Filters[0].Chosen, Chips.Filters[1].IsOn, Chips.Filters[2].IsOn);
        var found = Words.Products.Where(product =>
            (Has(product.Name, query) || Has(product.Kind, query)) &&
            (kinds.Count == 0 || kinds.Contains(_kinds.IndexOf(product.Kind))) &&
            (!isSale || product.IsOnSale) &&
            (!isStock || product.InStock));
        _shown = Sort.SelectedIndex switch
        {
            1 => [.. found.OrderBy(product => product.Price)],
            2 => [.. found.OrderByDescending(product => product.Price)],
            _ => [.. found.OrderByDescending(product => product.Reviews)],
        };
        Products.ItemsSource = _shown;
        Count.Text = _shown.Count switch
        {
            0 => Words.None,
            1 => Words.One,
            _ => string.Format(Words.Many, _shown.Count),
        };
    }

    private static bool Has(string text, string query) => text.Contains(query, StringComparison.CurrentCultureIgnoreCase);

    /// <summary>Fills the parts of a card that need the words of the block.</summary>
    private void OnCard(ItemsRepeater sender, ItemsRepeaterElementPreparedEventArgs args)
    {
        var card = (FrameworkElement)args.Element;
        var product = _shown[args.Index];
        ((TextBlock)card.FindName("Score")).Text = string.Format(Words.Score, product.Rating, product.Reviews);
        ((TextBlock)card.FindName("Price")).Text = string.Format(Words.Money, product.Price);
        var before = (TextBlock)card.FindName("Before");
        before.Text = product.Before is { } price ? string.Format(Words.Money, price) : "";
        AutomationProperties.SetName(before, string.Format(Words.Was, before.Text));
        before.Visibility = product.IsOnSale ? Visibility.Visible : Visibility.Collapsed;
        ShowAmount((Button)card.FindName("Add"), product);
    }

    private void ShowAmount(Button add, LiteProduct product)
    {
        int amount = _cart.GetValueOrDefault(product.Id);
        string text = amount > 0 ? string.Format(Words.Added, amount) : Words.Add;
        add.Content = product.InStock ? text : Words.Gone;
        add.IsEnabled = product.InStock;
        AutomationProperties.SetName(add, product.InStock ? string.Format(Words.AddName, product.Name) : Words.Gone);
        AutomationProperties.SetItemStatus(add, amount > 0 ? text : "");
    }

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args) => Show();

    private void OnSort(object sender, SelectionChangedEventArgs e) => Show();

    private void OnFilters(object? sender, EventArgs e) => Show();

    private void OnOpen(object sender, RoutedEventArgs e) => OpenClick?.Invoke(this, (string)((FrameworkElement)sender).Tag);

    private void OnAdd(object sender, RoutedEventArgs e)
    {
        var button = (Button)sender;
        var product = Words.Products.First(one => one.Id == (string)button.Tag);
        _cart[product.Id] = _cart.GetValueOrDefault(product.Id) + 1;
        ShowAmount(button, product);
        AddClick?.Invoke(this, product.Id);
    }
}
