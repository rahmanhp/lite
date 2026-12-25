using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>What an entry of <see cref="LiteAuditLogBlock"/> is about.</summary>
public enum LiteAuditKind
{
    /// <summary>Someone signed in or tried to.</summary>
    Access,

    /// <summary>Someone joined, left or got another role.</summary>
    People,

    /// <summary>A key for the API.</summary>
    Keys,

    /// <summary>Something was changed or deleted.</summary>
    Data,
}

/// <summary>One thing someone did, in <see cref="LiteAuditLogBlock"/>.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Kind">What it is about.</param>
/// <param name="Person">Who did it.</param>
/// <param name="Action">What they did.</param>
/// <param name="Day">The day, as text.</param>
/// <param name="Time">The time, as text.</param>
/// <param name="Place">Where they were.</param>
/// <param name="Address">The IP address it was done from.</param>
public sealed record LiteAuditEntry(
    string Id, LiteAuditKind Kind, LitePerson Person, string Action, string Day, string Time, string Place, string Address);

/// <summary>The words of <see cref="LiteAuditLogBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAuditLogWords
{
    public string Heading { get; set; } = "Audit log";
    public string Lead { get; set; } = "Who did what in this workspace. Entries stay for one year.";
    public string Download { get; set; } = "Download CSV";
    public string Search { get; set; } = "Search the log";
    public string Kind { get; set; } = "Kind";

    /// <summary>The names of the kinds, in the order of <see cref="LiteAuditKind"/>.</summary>
    public IReadOnlyList<string> Kinds { get; set; } = ["Sign-in", "People", "API keys", "Data"];
    public string Person { get; set; } = "Person";
    public string One { get; set; } = "1 entry";

    /// <summary>{0} is how many entries there are.</summary>
    public string Many { get; set; } = "{0} entries";

    /// <summary>{0} is the place, {1} is the IP address.</summary>
    public string From { get; set; } = "From {0}, IP address {1}";
    public string Nothing { get; set; } = "Nothing matches. Try another word or remove a filter.";
}

/// <summary>What happened in a workspace, by day: search it, filter by kind and person, and see from where it was done.</summary>
public sealed partial class LiteAuditLogBlock : UserControl
{
    private static readonly LitePerson Dina = new("dina", "Dina Kusuma"), Bima = new("bima", "Bima Surya"), Nadia = new("nadia", "Nadia Lestari");
    private List<LitePerson> _people = [];
    private IReadOnlyList<LiteAuditEntry> _entries =
    [
        new("1", LiteAuditKind.Keys, Dina, "created the API key “Website”", "Today", "10:24", "Jakarta", "203.0.113.24"),
        new("2", LiteAuditKind.Access, Bima, "signed in with a passkey", "Today", "9:02", "Bandung", "203.0.113.87"),
        new("3", LiteAuditKind.People, Dina, "made Nadia Lestari an admin", "Yesterday", "16:40", "Jakarta", "203.0.113.24"),
        new("4", LiteAuditKind.Data, Nadia, "deleted the project “Old site”", "Yesterday", "14:11", "Surabaya", "198.51.100.7"),
        new("5", LiteAuditKind.Access, Nadia, "typed a wrong password three times", "Yesterday", "14:02", "Surabaya", "198.51.100.7"),
        new("6", LiteAuditKind.People, Bima, "invited Raka Putra", "Monday", "11:30", "Bandung", "203.0.113.87"),
    ];

    public LiteAuditLogBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    public event EventHandler? DownloadClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAuditLogWords Words { get; set; } = new();

    /// <summary>What is in the search field.</summary>
    public string Query { get => Search.Text; set => Search.Text = value; }

    /// <summary>The newest first.</summary>
    public IReadOnlyList<LiteAuditEntry> Entries
    {
        get => _entries;
        set
        {
            _entries = value;
            if (IsLoaded) Fill();
        }
    }

    private void Fill()
    {
        _people = [.. Entries.Select(entry => entry.Person).DistinctBy(person => person.Id).OrderBy(person => person.Name)];
        Chips.Filters = [new("kind", Words.Kind, Words.Kinds), new("person", Words.Person, [.. _people.Select(person => person.Name)])];
        Update();
    }

    private void Update()
    {
        if (Chips.Filters.Count == 0) return;
        string query = Query.Trim();
        var kinds = Chips.Filters[0].Chosen;
        var people = Chips.Filters[1].Chosen.Select(at => _people[at].Id).ToList();
        var shown = Entries.Where(entry =>
            (kinds.Count == 0 || kinds.Contains((int)entry.Kind)) &&
            (people.Count == 0 || people.Contains(entry.Person.Id)) &&
            $"{entry.Person.Name} {entry.Action} {entry.Address} {entry.Place}".Contains(query, StringComparison.CurrentCultureIgnoreCase)).ToList();
        Feed.Items = [.. shown.Select(Item)];
        Count.Text = shown.Count == 1 ? Words.One : string.Format(Words.Many, shown.Count);
        Nothing.Visibility = shown.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
    }

    private LiteFeedItem Item(LiteAuditEntry entry)
    {
        var (glyph, tone) = entry.Kind switch
        {
            LiteAuditKind.Access => ("\uE8D7", LiteDataTone.Neutral),
            LiteAuditKind.People => ("\uE716", LiteDataTone.Blue),
            LiteAuditKind.Keys => ("\uE943", LiteDataTone.Amber),
            _ => ("\uE74D", LiteDataTone.Red),
        };
        string from = string.Format(Words.From, entry.Place, entry.Address);
        return new(entry.Id, entry.Person, entry.Action, entry.Time, Day: entry.Day, Note: from, Glyph: glyph, Tone: tone);
    }

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args) => Update();

    private void OnFilters(object? sender, EventArgs e) => Update();

    private void OnDownload(object sender, RoutedEventArgs e) => DownloadClick?.Invoke(this, EventArgs.Empty);
}
