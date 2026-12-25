using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A group of articles in <see cref="LiteHelpCenterBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="title">Its name.</param>
/// <param name="details">What people find in it.</param>
/// <param name="glyph">A character of Segoe Fluent Icons.</param>
public sealed class LiteHelpTopic(string id, string title, string details, string glyph)
{
    public string Id { get; } = id;
    public string Title { get; } = title;
    public string Details { get; } = details;
    public string Glyph { get; } = glyph;
}

/// <summary>The words of <see cref="LiteHelpCenterBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteHelpCenterWords
{
    public string Heading { get; set; } = "How can we help?";
    public string Search { get; set; } = "Search the help center";
    public IReadOnlyList<LiteHelpTopic> Topics { get; set; } =
    [
        new("start", "Getting started", "Set up your workspace and first project.", "\uE7C1"),
        new("team", "Your team", "Invite people and choose what they can do.", "\uE716"),
        new("billing", "Billing", "Plans, invoices and payment methods.", "\uE8C7"),
        new("security", "Security", "Passkeys, sessions and two-step sign-in.", "\uEA18"),
        new("connections", "Connections", "Link the tools you already use.", "\uE71B"),
        new("problems", "Something is wrong", "Fix the most common problems.", "\uE9CE"),
    ];
    public string Popular { get; set; } = "Popular articles";
    public IReadOnlyList<string> Articles { get; set; } =
    [
        "Invite people to your workspace",
        "Change your plan",
        "Sign in with a passkey",
        "Export your data",
        "Cancel a subscription",
    ];

    /// <summary>{0} is how many articles match and {1} what people typed.</summary>
    public string Results { get; set; } = "{0} for “{1}”";

    /// <summary>{0} is what people typed.</summary>
    public string NoResults { get; set; } = "Nothing for “{0}”. Try another word, or ask us.";
    public string Contact { get; set; } = "Still stuck?";
    public string ContactText { get; set; } = "A person answers within one working day.";
    public string Ask { get; set; } = "Contact support";
}

/// <summary>Search first, then topics, popular articles and a way to reach a person. Results follow what people type.</summary>
public sealed partial class LiteHelpCenterBlock : UserControl
{
    public LiteHelpCenterBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Show();
    }

    /// <summary>The person opens the topic with this id.</summary>
    public event EventHandler<string>? TopicClick;

    /// <summary>The person opens the article with this title.</summary>
    public event EventHandler<string>? ArticleClick;
    public event EventHandler? ContactClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteHelpCenterWords Words { get; set; } = new();

    /// <summary>What is in the search field.</summary>
    public string Query { get => Search.Text; set => Search.Text = value; }

    private void Show()
    {
        string query = Query.Trim();
        var found = Words.Articles.Where(article => article.Contains(query, StringComparison.CurrentCultureIgnoreCase)).ToList();
        Articles.ItemsSource = found;
        Topics.Visibility = query.Length == 0 ? Visibility.Visible : Visibility.Collapsed;
        if (query.Length == 0) Found.Text = Words.Popular;
        else if (found.Count > 0) Found.Text = string.Format(Words.Results, found.Count, query);
        else Found.Text = string.Format(Words.NoResults, query);
    }

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args) => Show();

    private void OnTopic(object sender, RoutedEventArgs e) => TopicClick?.Invoke(this, (string)((Button)sender).Tag);

    private void OnArticle(object sender, ItemClickEventArgs e) => ArticleClick?.Invoke(this, (string)e.ClickedItem);

    private void OnContact(object sender, RoutedEventArgs e) => ContactClick?.Invoke(this, EventArgs.Empty);
}
