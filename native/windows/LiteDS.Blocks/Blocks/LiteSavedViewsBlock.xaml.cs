using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Windows.System;

namespace LiteDS.Blocks;

/// <summary>A row of <see cref="LiteSavedViewsBlock"/>.</summary>
/// <param name="Name">Who it is.</param>
/// <param name="Plan">The name of a plan.</param>
/// <param name="Seats">How many people use it.</param>
/// <param name="State">The id of a state in the words.</param>
public sealed record LiteSavedCustomer(string Name, string Plan, int Seats, string State)
{
    /// <summary>Whether the row fits a filter. A rule without a value is not finished yet, so it hides nothing.</summary>
    public bool Fits(LiteFilterItem item)
    {
        if (item is LiteFilterGroup group)
        {
            return group.Items.Count == 0 || (group.MatchesAll ? group.Items.All(Fits) : group.Items.Any(Fits));
        }
        if (item is not LiteFilterRule rule) return true;
        string own = rule.Field switch
        {
            "name" => Name,
            "plan" => Plan,
            "seats" => Seats.ToString(CultureInfo.InvariantCulture),
            _ => State,
        };
        string value = rule.Value.Trim();
        if (rule.Comparison == LiteFilterOperator.Empty) return own.Length == 0;
        if (rule.Comparison == LiteFilterOperator.NotEmpty) return own.Length > 0;
        if (value.Length == 0) return true;
        return rule.Comparison switch
        {
            LiteFilterOperator.Contains => own.Contains(value, StringComparison.CurrentCultureIgnoreCase),
            LiteFilterOperator.NotContains => !own.Contains(value, StringComparison.CurrentCultureIgnoreCase),
            LiteFilterOperator.IsNot => !own.Equals(value, StringComparison.CurrentCultureIgnoreCase),
            LiteFilterOperator.More => Number(own) > Number(value),
            LiteFilterOperator.Less => Number(own) < Number(value),
            _ => own.Equals(value, StringComparison.CurrentCultureIgnoreCase),
        };
    }

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => Name;

    private static double Number(string text) =>
        double.TryParse(text, NumberStyles.Float, CultureInfo.InvariantCulture, out double number) ? number : 0;
}

/// <summary>A filter with a name, in <see cref="LiteSavedViewsBlock"/>.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Name">What people call it.</param>
/// <param name="Filter">What it shows.</param>
public sealed record LiteSavedView(string Id, string Name, LiteFilterGroup Filter);

/// <summary>The words of <see cref="LiteSavedViewsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteSavedViewsWords
{
    public string Heading { get; set; } = "Customers";
    public string Views { get; set; } = "Saved views";
    public string Filter { get; set; } = "Filter";
    public string Save { get; set; } = "Save as view";
    public string Name { get; set; } = "Name of the view";
    public string Placeholder { get; set; } = "Big teams";
    public string Confirm { get; set; } = "Save";
    public string One { get; set; } = "1 customer";
    public string Many { get; set; } = "{0} customers";
    public string Empty { get; set; } = "No customer fits these filters.";
    public string Customer { get; set; } = "Customer";
    public string Plan { get; set; } = "Plan";
    public string Seats { get; set; } = "Seats";
    public string State { get; set; } = "State";
    public IReadOnlyList<string> Plans { get; set; } = ["Starter", "Team", "Business"];
    public IReadOnlyList<(string Id, string Label)> States { get; set; } =
        [("active", "Active"), ("trial", "Trial"), ("late", "Payment late")];
}

/// <summary>A table with views to come back to: each one is a set of filters with a name, and people save their own.</summary>
public sealed partial class LiteSavedViewsBlock : UserControl
{
    private IReadOnlyList<LiteSavedView> _views =
    [
        new("all", "All", new("all")),
        new("trials", "Trials", new("trials") { Items = [new LiteFilterRule("state", "state", LiteFilterOperator.Is, "trial")] }),
        new("large", "Large teams", new("large") { Items = [new LiteFilterRule("seats", "seats", LiteFilterOperator.More, "30")] }),
    ];
    private string _chosen = "trials";

    /// <summary>What people changed in the filter of the view, or null while it is as it was saved.</summary>
    private LiteFilterGroup? _changed;

    public LiteSavedViewsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>People saved a view of their own: it is the last one of <see cref="Views"/>.</summary>
    public event EventHandler? ViewsChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteSavedViewsWords Words { get; set; } = new();

    /// <summary>The defaults are an example. Set it before the block is shown.</summary>
    public IReadOnlyList<LiteSavedCustomer> Customers { get; set; } =
    [
        new("Northwind Studio", "Business", 48, "active"),
        new("Kopi Pagi", "Team", 9, "late"),
        new("Harbor Labs", "Business", 31, "trial"),
        new("Batik Muda", "Team", 14, "active"),
        new("Lumen Press", "Starter", 3, "trial"),
        new("Riverbank School", "Business", 120, "active"),
    ];

    /// <summary>The defaults are an example.</summary>
    public IReadOnlyList<LiteSavedView> Views
    {
        get => _views;
        set
        {
            _views = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>The id of the view that is open.</summary>
    public string Chosen
    {
        get => _chosen;
        set
        {
            _chosen = value;
            if (IsLoaded) Fill();
        }
    }

    private void Fill()
    {
        Builder.Fields =
        [
            new("name", Words.Customer),
            new("plan", Words.Plan, LiteFilterFieldType.Select) { Options = Words.Plans.Select(plan => (plan, plan)).ToList() },
            new("seats", Words.Seats, LiteFilterFieldType.Number),
            new("state", Words.State, LiteFilterFieldType.Select) { Options = Words.States },
        ];
        var chosen = Views.FirstOrDefault(view => view.Id == Chosen);
        Tabs.Items.Clear();
        foreach (var view in Views) Tabs.Items.Add(new SelectorBarItem { Tag = view.Id, Text = view.Name });
        Tabs.SelectedItem = Tabs.Items.FirstOrDefault(tab => (string)tab.Tag == chosen?.Id);
    }

    /// <summary>Shows the rows that fit the filter as it is now.</summary>
    private void Show()
    {
        var filter = _changed ?? Views.First(view => view.Id == Chosen).Filter;
        var rows = Customers.Where(customer => customer.Fits(filter)).ToList();
        List.ItemsSource = rows;
        Nothing.Visibility = rows.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        Count.Text = rows.Count == 1 ? Words.One : string.Format(Words.Many, rows.Count);
        FilterButton.Content = filter.Items.Count == 0 ? Words.Filter : $"{Words.Filter} ({filter.Items.Count})";
        SaveButton.Visibility = _changed is null ? Visibility.Collapsed : Visibility.Visible;
    }

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (sender.SelectedItem is not { Tag: string id }) return;
        _chosen = id;
        Builder.Filter = Views.First(view => view.Id == id).Filter;
        _changed = null;
        Show();
    }

    private void OnFilter(object? sender, EventArgs e)
    {
        _changed = Builder.Filter;
        Show();
    }

    private void Save()
    {
        string name = ViewName.Text.Trim();
        if (name.Length == 0 || _changed is null) return;
        var view = new LiteSavedView(Guid.NewGuid().ToString(), name, _changed);
        SaveFlyout.Hide();
        ViewName.Text = "";
        _chosen = view.Id;
        Views = [.. Views, view];
        ViewsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnName(object sender, TextChangedEventArgs e) => ConfirmButton.IsEnabled = ViewName.Text.Trim().Length > 0;

    private void OnNameKey(object sender, KeyRoutedEventArgs e)
    {
        if (e.Key != VirtualKey.Enter) return;
        e.Handled = true;
        Save();
    }

    private void OnSave(object sender, RoutedEventArgs e) => Save();

    /// <summary>The name and the color of a state.</summary>
    private void OnRow(ListViewBase sender, ContainerContentChangingEventArgs args)
    {
        if (args.InRecycleQueue) return;
        string state = ((LiteSavedCustomer)args.Item).State;
        var pill = ((Grid)args.ItemContainer.ContentTemplateRoot).Children.OfType<Border>().First();
        string look = state switch
        {
            "active" => "Success",
            "late" => "Danger",
            _ => "Neutral",
        };
        pill.Style = (Style)Resources[$"{look}Pill"];
        var label = (TextBlock)pill.Child;
        label.Style = (Style)Resources[$"{look}Label"];
        label.Text = Words.States.FirstOrDefault(item => item.Id == state).Label ?? state;
    }
}
