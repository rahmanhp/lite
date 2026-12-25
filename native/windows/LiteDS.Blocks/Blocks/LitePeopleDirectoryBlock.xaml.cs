using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Somebody in <see cref="LitePeopleDirectoryBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Their name.</param>
/// <param name="role">What they do.</param>
/// <param name="team">Their team.</param>
/// <param name="city">Where they work.</param>
/// <param name="isHere">They are in the office today.</param>
public sealed class LiteColleague(string id, string name, string role, string team, string city, bool isHere = false)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Role { get; } = role;
    public string Team { get; } = team;
    public string City { get; } = city;
    public bool IsHere { get; } = isHere;

    /// <summary>The line under the name.</summary>
    public string About => $"{Role} · {Team} · {City}";

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Name}, {Role}";
}

/// <summary>The words of <see cref="LitePeopleDirectoryBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LitePeopleDirectoryWords
{
    public string Heading { get; set; } = "People";
    public string Search { get; set; } = "Name, role or city";
    public string Team { get; set; } = "Team";
    public string City { get; set; } = "City";
    public string Today { get; set; } = "In the office today";
    public string One { get; set; } = "1 person";

    /// <summary>{0} is how many people there are.</summary>
    public string Many { get; set; } = "{0} people";
    public string Office { get; set; } = "In the office";

    /// <summary>{0} is the name of the person.</summary>
    public string Mail { get; set; } = "Write to {0}";
    public string None { get; set; } = "No one matches";
    public string NoneText { get; set; } = "Check the spelling, or remove a filter.";
    public string Clear { get; set; } = "Clear all";
    public IReadOnlyList<LiteColleague> People { get; set; } =
    [
        new("ana", "Ana Putri", "Product designer", "Design", "Jakarta", isHere: true),
        new("bima", "Bima Surya", "Head of finance", "Finance", "Jakarta"),
        new("citra", "Citra Lestari", "Engineer", "Engineering", "Bandung", isHere: true),
        new("dina", "Dina Kusuma", "Support lead", "Support", "Surabaya", isHere: true),
        new("eko", "Eko Wijaya", "Engineer", "Engineering", "Jakarta", isHere: true),
        new("nadia", "Nadia Rahma", "Illustrator", "Design", "Bandung"),
    ];
}

/// <summary>Everyone in the company: search by name, role or city, and narrow it down by team, by city or by who is in today.</summary>
public sealed partial class LitePeopleDirectoryBlock : UserControl
{
    private List<string> _teams = [];
    private List<string> _cities = [];

    public LitePeopleDirectoryBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            _teams = [.. Words.People.Select(person => person.Team).Distinct().Order()];
            _cities = [.. Words.People.Select(person => person.City).Distinct().Order()];
            if (Chips.Filters.Count == 0) Reset();
            Show();
        };
    }

    /// <summary>The person opens the page of the colleague with this id.</summary>
    public event EventHandler<string>? OpenClick;

    /// <summary>The person writes to the colleague with this id.</summary>
    public event EventHandler<string>? MailClick;

    /// <summary>Set it before the block is shown.</summary>
    public LitePeopleDirectoryWords Words { get; set; } = new();

    /// <summary>What is in the search field.</summary>
    public string Query { get => Search.Text; set => Search.Text = value; }

    private void Reset() => Chips.Filters =
        [new("team", Words.Team, _teams), new("city", Words.City, _cities), new("today", Words.Today)];

    private void Show()
    {
        if (Chips.Filters.Count == 0) return;
        string query = Query.Trim();
        var (team, city, today) = (Chips.Filters[0].Chosen, Chips.Filters[1].Chosen, Chips.Filters[2].IsOn);
        var found = Words.People.Where(person =>
            (Has(person.Name, query) || Has(person.Role, query) || Has(person.City, query)) &&
            (team.Count == 0 || team.Contains(_teams.IndexOf(person.Team))) &&
            (city.Count == 0 || city.Contains(_cities.IndexOf(person.City))) &&
            (!today || person.IsHere)).ToList();
        List.ItemsSource = found;
        Count.Text = found.Count == 1 ? Words.One : string.Format(Words.Many, found.Count);
        Count.Visibility = found.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        Nobody.Visibility = found.Count > 0 ? Visibility.Collapsed : Visibility.Visible;
    }

    private static bool Has(string text, string query) => text.Contains(query, StringComparison.CurrentCultureIgnoreCase);

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args) => Show();

    private void OnFilters(object? sender, EventArgs e) => Show();

    private void OnClear(object sender, RoutedEventArgs e)
    {
        Reset();
        Query = "";
        Show();
    }

    private void OnOfficeLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Office;

    private void OnRow(FrameworkElement sender, DataContextChangedEventArgs args)
    {
        if (args.NewValue is not LiteColleague person) return;
        string name = string.Format(Words.Mail, person.Name);
        AutomationProperties.SetName(sender, name);
        ToolTipService.SetToolTip(sender, name);
    }

    private void OnOpen(object sender, ItemClickEventArgs e) => OpenClick?.Invoke(this, ((LiteColleague)e.ClickedItem).Id);

    private void OnMail(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LiteColleague person) MailClick?.Invoke(this, person.Id);
    }
}
