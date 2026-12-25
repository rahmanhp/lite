using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One episode in <see cref="LiteAudioPageBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="title">Its name.</param>
/// <param name="details">Its number and day.</param>
/// <param name="length">How long it is, as text.</param>
public sealed class LiteEpisode(string id, string title, string details, string length)
{
    public string Id { get; } = id;
    public string Title { get; } = title;
    public string Details { get; } = details;
    public string Length { get; } = length;

    /// <summary>A file or a web address. The examples have no sound.</summary>
    public Uri? Source { get; init; }

    /// <summary>How long it is, to show before the file is loaded.</summary>
    public double Seconds { get; init; }
    public IReadOnlyList<string> Notes { get; init; } = [];

    /// <summary>Who says what.</summary>
    public IReadOnlyList<LiteKeyValue> Lines { get; init; } = [];

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Title}, {Details}, {Length}";
}

/// <summary>The words of <see cref="LiteAudioPageBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAudioPageWords
{
    public string Heading { get; set; } = "Small talks";
    public string About { get; set; } = "People who make things, ten minutes at a time. New on Mondays.";
    public string Follow { get; set; } = "Follow";
    public string Following { get; set; } = "Following";
    public string View { get; set; } = "About this episode";
    public string Notes { get; set; } = "Notes";
    public string Transcript { get; set; } = "Transcript";
    public string More { get; set; } = "More episodes";
}

/// <summary>One episode to listen to, with its notes and its words, and the other ones below.</summary>
public sealed partial class LiteAudioPageBlock : UserControl
{
    private bool _isFollowing;
    private string? _chosen;
    private IReadOnlyList<LiteEpisode> _episodes =
    [
        new("14", "A slow morning", "Episode 14 · 21 December", "10 min")
        {
            Seconds = 600,
            Notes =
            [
                "Why Dina starts every day without a screen, and what she draws instead.",
                "Her three tools: a pencil, a kitchen timer and a window.",
            ],
            Lines =
            [
                new("Host", "What do you do first in the morning?"),
                new("Dina", "I make tea, and I look outside until it is cold enough to drink."),
            ],
        },
        new("13", "Wood remembers", "Episode 13 · 14 December", "12 min")
        {
            Seconds = 720,
            Notes = ["Bima on shelves, mistakes and measuring twice."],
            Lines = [new("Host", "How did you begin?"), new("Bima", "With a chair that fell apart.")],
        },
        new("12", "One color a week", "Episode 12 · 7 December", "9 min")
        {
            Seconds = 540,
            Notes = ["Nadia painted with one color at a time for a year."],
            Lines = [new("Host", "Which one was the hardest?"), new("Nadia", "Yellow. It is never quiet.")],
        },
    ];

    public LiteAudioPageBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Update();
    }

    /// <summary>The person follows or stops following: <see cref="IsFollowing"/> has the new value.</summary>
    public event EventHandler? FollowingChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAudioPageWords Words { get; set; } = new();

    public bool IsFollowing
    {
        get => _isFollowing;
        set
        {
            _isFollowing = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The newest first. It is the one in the player at the start.</summary>
    public IReadOnlyList<LiteEpisode> Episodes
    {
        get => _episodes;
        set
        {
            _episodes = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        Letter.Text = Words.Heading[..Math.Min(1, Words.Heading.Length)];
        FollowButton.Content = IsFollowing ? Words.Following : Words.Follow;
        FollowButton.Style = (Style)Application.Current.Resources[IsFollowing ? "DefaultButtonStyle" : "AccentButtonStyle"];
        var episode = Episodes.FirstOrDefault(one => one.Id == _chosen) ?? Episodes.FirstOrDefault();
        if (episode is null) return;
        if (Player.Title != episode.Title)
        {
            Player.Title = episode.Title;
            Player.Details = episode.Details;
            Player.Duration = episode.Seconds;
            Player.Source = episode.Source;
        }
        NoteList.ItemsSource = episode.Notes;
        LineList.ItemsSource = episode.Lines;
        Others.ItemsSource = Episodes.Where(one => one.Id != episode.Id).ToList();
    }

    private void OnFollow(object sender, RoutedEventArgs e)
    {
        IsFollowing = !IsFollowing;
        FollowingChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        bool isNotes = sender.Items.IndexOf(sender.SelectedItem) == 0;
        NoteList.Visibility = isNotes ? Visibility.Visible : Visibility.Collapsed;
        LineList.Visibility = isNotes ? Visibility.Collapsed : Visibility.Visible;
    }

    private void OnEpisode(object sender, ItemClickEventArgs e)
    {
        _chosen = ((LiteEpisode)e.ClickedItem).Id;
        Update();
    }
}
