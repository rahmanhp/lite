using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One record of <see cref="LiteRecentActivityBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="title">What it is, with its status.</param>
/// <param name="time">When it was.</param>
public sealed class LiteActivity(string id, string title, string time)
{
    public string Id { get; } = id;
    public string Title { get; } = title;
    public string Time { get; } = time;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Title}, {Time}";
}

/// <summary>The words of <see cref="LiteRecentActivityBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteRecentActivityWords
{
    public string Heading { get; set; } = "Recent activity";
    public string Search { get; set; } = "Search orders";
    public IReadOnlyList<LiteActivity> Activities { get; set; } =
    [
        new("1042", "#1042 · Paid", "Today, 09:20"),
        new("1041", "#1041 · Shipped", "Today, 08:05"),
        new("1040", "#1040 · Refunded", "Yesterday"),
        new("1039", "#1039 · Paid", "Yesterday"),
    ];
}

/// <summary>The latest records with their status, newest first, and a search.</summary>
public sealed partial class LiteRecentActivityBlock : UserControl
{
    public LiteRecentActivityBlock()
    {
        InitializeComponent();
        Loading += (_, _) => Show();
    }

    /// <summary>The person opens the record with this id.</summary>
    public event EventHandler<string>? ActivityClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteRecentActivityWords Words { get; set; } = new();

    private void Show() => Activities.ItemsSource = Words.Activities
        .Where(activity => activity.Title.Contains(Search.Text.Trim(), StringComparison.CurrentCultureIgnoreCase)).ToList();

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args) => Show();

    private void OnOpen(object sender, ItemClickEventArgs e) => ActivityClick?.Invoke(this, ((LiteActivity)e.ClickedItem).Id);
}
