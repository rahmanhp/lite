using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One row of <see cref="LiteFilteredListBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">The name; the search reads it.</param>
/// <param name="details">A short fact at the end of the row.</param>
/// <param name="group">One of the filters in <see cref="LiteFilteredListWords"/>.</param>
public sealed class LiteCustomer(string id, string name, string details, string group)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public string Group { get; } = group;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Name}, {Details}";
}

/// <summary>The words of <see cref="LiteFilteredListBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteFilteredListWords
{
    public string Search { get; set; } = "Search customers";
    public string All { get; set; } = "All";
    public IReadOnlyList<string> Filters { get; set; } = ["Active", "Archived"];
    public string OneFound { get; set; } = "1 customer";

    /// <summary>{0} is how many customers match.</summary>
    public string Found { get; set; } = "{0} customers";
    public IReadOnlyList<LiteCustomer> Customers { get; set; } =
    [
        new("1", "Andi Pratama", "12 orders", "Active"),
        new("2", "Budi Santoso", "8 orders", "Active"),
        new("3", "Citra Lestari", "5 orders", "Archived"),
        new("4", "Dewi Anggraini", "3 orders", "Active"),
        new("5", "Eko Saputra", "1 order", "Active"),
    ];
}

/// <summary>A list with search and a filter, showing how many items match. It filters as people type.</summary>
public sealed partial class LiteFilteredListBlock : UserControl
{
    public LiteFilteredListBlock()
    {
        InitializeComponent();
        Loading += (_, _) =>
        {
            if (Filters.Items.Count > 0) return;
            foreach (string name in Words.Filters.Prepend(Words.All)) Filters.Items.Add(new SelectorBarItem { Text = name });
            Filters.SelectedItem = Filters.Items[0];
            Show();
        };
    }

    /// <summary>The person opens the customer with this id.</summary>
    public event EventHandler<string>? CustomerClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteFilteredListWords Words { get; set; } = new();

    /// <summary>What is in the search field.</summary>
    public string Query
    {
        get => Search.Text;
        set
        {
            Search.Text = value;
            Show();
        }
    }

    internal static List<LiteCustomer> Find(IEnumerable<LiteCustomer> customers, string query, string? group) => customers
        .Where(customer => (group is null || customer.Group == group)
            && customer.Name.Contains(query.Trim(), StringComparison.CurrentCultureIgnoreCase))
        .ToList();

    private void Show()
    {
        int filter = Filters.Items.IndexOf(Filters.SelectedItem);
        var found = Find(Words.Customers, Search.Text, filter > 0 ? Words.Filters[filter - 1] : null);
        Customers.ItemsSource = found;
        CountText.Text = found.Count == 1 ? Words.OneFound : string.Format(Words.Found, found.Count);
    }

    private void OnFilter(SelectorBar sender, SelectorBarSelectionChangedEventArgs args) => Show();

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args) => Show();

    private void OnOpen(object sender, ItemClickEventArgs e) => CustomerClick?.Invoke(this, ((LiteCustomer)e.ClickedItem).Id);
}
