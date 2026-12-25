using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One question of <see cref="LiteHelpBlock"/>.</summary>
/// <param name="question">Write it the way people ask it.</param>
/// <param name="answer">One or two sentences.</param>
/// <param name="isOpen">Open at the start.</param>
public sealed class LiteQuestion(string question, string answer, bool isOpen = false)
{
    public string Question { get; } = question;
    public string Answer { get; } = answer;
    public bool IsOpen { get; } = isOpen;
}

/// <summary>The words of <see cref="LiteHelpBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteHelpWords
{
    public string Heading { get; set; } = "Frequently asked questions";
    public string Search { get; set; } = "Search help";
    public IReadOnlyList<LiteQuestion> Questions { get; set; } =
    [
        new("How do I invite my team?", "Open a folder, choose Share, and enter their email.", isOpen: true),
        new("Can I use Lite offline?", "Yes. Changes sync when you are back online."),
        new("How do I change my plan?", "Go to Settings, then Account, then Plan."),
    ];
    public string NoResults { get; set; } = "Nothing found. Try other words, or contact us.";
    public string More { get; set; } = "Still need help?";
    public string Contact { get; set; } = "Contact support";
}

/// <summary>Common questions people can search and open, and a way to reach a person at the end.</summary>
public sealed partial class LiteHelpBlock : UserControl
{
    public LiteHelpBlock()
    {
        InitializeComponent();
        Loading += (_, _) => Show();
    }

    public event EventHandler? ContactClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteHelpWords Words { get; set; } = new();

    private void Show()
    {
        string query = Search.Text.Trim();
        var found = Words.Questions.Where(item => item.Question.Contains(query, StringComparison.CurrentCultureIgnoreCase)
            || item.Answer.Contains(query, StringComparison.CurrentCultureIgnoreCase)).ToList();
        Questions.ItemsSource = found;
        Nothing.Visibility = found.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args) => Show();

    private void OnContact(object sender, RoutedEventArgs e) => ContactClick?.Invoke(this, EventArgs.Empty);
}
