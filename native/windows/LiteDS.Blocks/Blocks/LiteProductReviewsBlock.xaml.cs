using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>What one buyer wrote in <see cref="LiteProductReviewsBlock"/>.</summary>
/// <param name="name">Who wrote it.</param>
/// <param name="date">When, as people read it.</param>
/// <param name="stars">From 1 to 5.</param>
/// <param name="text">What they wrote.</param>
public sealed class LiteReview(string name, string date, double stars, string text)
{
    public string Name { get; } = name;
    public string Date { get; } = date;
    public double Stars { get; } = stars;
    public string Text { get; } = text;
}

/// <summary>How many buyers gave a score, in <see cref="LiteProductReviewsBlock"/>.</summary>
/// <param name="stars">From 1 to 5.</param>
/// <param name="label">What people read, such as 5 stars.</param>
/// <param name="count">How many buyers gave it.</param>
public sealed class LiteScoreCount(int stars, string label, int count)
{
    public int Stars { get; } = stars;
    public string Label { get; } = label;
    public int Count { get; } = count;
    public string Text => Count.ToString();

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Label}: {Count}";
}

/// <summary>A review that somebody just wrote.</summary>
public sealed class LiteReviewEventArgs(int stars, string text) : EventArgs
{
    public int Stars { get; } = stars;
    public string Text { get; } = text;
}

/// <summary>The words of <see cref="LiteProductReviewsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteProductReviewsWords
{
    public string Heading { get; set; } = "Reviews of the desk lamp";
    public double Average { get; set; } = 4.6;

    /// <summary>{0} is how many buyers gave a score.</summary>
    public string Based { get; set; } = "From {0} buyers";
    public string Filter { get; set; } = "Choose a score";
    public IReadOnlyList<LiteScoreCount> Counts { get; set; } =
        [new(5, "5 stars", 152), new(4, "4 stars", 41), new(3, "3 stars", 12), new(2, "2 stars", 4), new(1, "1 star", 3)];

    /// <summary>{0} is the score.</summary>
    public string Only { get; set; } = "Only {0}";
    public string All { get; set; } = "Show all";
    public string Write { get; set; } = "Write a review";
    public string Score { get; set; } = "Your score";
    public string Text { get; set; } = "Your review";
    public string Placeholder { get; set; } = "What do you use it for? What would you change?";
    public string Post { get; set; } = "Post review";
    public string Cancel { get; set; } = "Cancel";
    public string Sort { get; set; } = "Sort by";
    public string Newest { get; set; } = "Newest";
    public string High { get; set; } = "Highest score";
    public string Low { get; set; } = "Lowest score";
    public string None { get; set; } = "No one wrote a review with this score yet.";
}

/// <summary>
/// What buyers think: the average, how the scores are spread (click a row to filter), and a short form to add your own.
/// </summary>
public sealed partial class LiteProductReviewsBlock : UserControl
{
    private IReadOnlyList<LiteReview> _reviews =
    [
        new("Dina K.", "12 December 2026", 5, "Warm light, and it stays where you put it. I read under it every evening."),
        new("Eko W.", "3 December 2026", 4, "Good lamp for a small desk. The cable could be longer."),
        new("Nadia R.", "20 November 2026", 2, "Mine came with a scratch. The shop sent a new one within two days."),
    ];

    public LiteProductReviewsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            AverageText.Text = $"{Words.Average:0.0}";
            AverageStars.Value = Words.Average;
            Based.Text = string.Format(Words.Based, Words.Counts.Sum(count => count.Count));
            Sort.ItemsSource = new[] { Words.Newest, Words.High, Words.Low };
            Sort.SelectedIndex = 0;
            Show();
        };
    }

    /// <summary>The person wrote a review. Save it and add it to the start of <see cref="Reviews"/>.</summary>
    public event EventHandler<LiteReviewEventArgs>? PostClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteProductReviewsWords Words { get; set; } = new();

    /// <summary>The reviews, the newest first. The defaults are an example.</summary>
    public IReadOnlyList<LiteReview> Reviews
    {
        get => _reviews;
        set
        {
            _reviews = value;
            if (IsLoaded) Show();
        }
    }

    private void Show()
    {
        var only = Scores.SelectedItem as LiteScoreCount;
        var found = Reviews.Where(review => only is null || (int)review.Stars == only.Stars);
        List<LiteReview> shown = Sort.SelectedIndex switch
        {
            1 => [.. found.OrderByDescending(review => review.Stars)],
            2 => [.. found.OrderBy(review => review.Stars)],
            _ => [.. found],
        };
        List.ItemsSource = shown;
        Nothing.Visibility = shown.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        Filtered.Visibility = only is null ? Visibility.Collapsed : Visibility.Visible;
        FilteredText.Text = string.Format(Words.Only, only?.Label);
    }

    private void ShowForm(bool isOpen)
    {
        Form.Visibility = isOpen ? Visibility.Visible : Visibility.Collapsed;
        WriteButton.IsEnabled = !isOpen;
        YourStars.Value = -1;
        Draft.Text = "";
        if (isOpen) YourStars.Focus(FocusState.Programmatic);
    }

    private void Check() => PostButton.IsEnabled = YourStars.Value > 0 && Draft.Text.Trim().Length > 0;

    private void OnBarLoaded(object sender, RoutedEventArgs e)
    {
        var bar = (ProgressBar)sender;
        if (bar.DataContext is not LiteScoreCount score) return;
        bar.Maximum = Math.Max(1, Words.Counts.Sum(count => count.Count));
        bar.Value = score.Count;
    }

    private void OnScore(object sender, SelectionChangedEventArgs e) => Show();

    private void OnSort(object sender, SelectionChangedEventArgs e) => Show();

    private void OnAll(object sender, RoutedEventArgs e) => Scores.SelectedItem = null;

    private void OnWrite(object sender, RoutedEventArgs e) => ShowForm(true);

    private void OnCancel(object sender, RoutedEventArgs e) => ShowForm(false);

    private void OnStars(RatingControl sender, object args) => Check();

    private void OnText(object sender, TextChangedEventArgs e) => Check();

    private void OnPost(object sender, RoutedEventArgs e)
    {
        var review = new LiteReviewEventArgs((int)YourStars.Value, Draft.Text.Trim());
        ShowForm(false);
        // The new review is the first one, so it has to be in the list.
        Scores.SelectedItem = null;
        Sort.SelectedIndex = 0;
        PostClick?.Invoke(this, review);
    }
}
