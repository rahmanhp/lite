using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.UI;

namespace LiteDS.Blocks;

/// <summary>One video to watch next on <see cref="LiteVideoPageBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="title">Its name.</param>
/// <param name="length">How long it is, as text.</param>
/// <param name="color">What the block shows without a picture.</param>
public sealed class LiteNextVideo(string id, string title, string length, Color color)
{
    public string Id { get; } = id;
    public string Title { get; } = title;
    public string Length { get; } = length;
    public ImageSource? Picture { get; init; }
    internal SolidColorBrush Fill => new(color);

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Title}, {Length}";
}

/// <summary>The words of <see cref="LiteVideoPageBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteVideoPageWords
{
    public string Heading { get; set; } = "Slow colors";
    public string Details { get; set; } = "12,480 views · 18 December 2026";
    public string Author { get; set; } = "Studio Kopi";
    public string Followers { get; set; } = "8,200 followers";
    public string Follow { get; set; } = "Follow";
    public string Following { get; set; } = "Following";
    public string About { get; set; } =
        "Three minutes of color to look at while you breathe. Made with paint, water and a lot of patience.";
    public string Comments { get; set; } = "Comments";
    public string Now { get; set; } = "Now";
    public string Next { get; set; } = "Up next";
    public IReadOnlyList<LiteNextVideo> Videos { get; set; } =
    [
        new("ink", "Ink in water", "4 min", ColorHelper.FromArgb(255, 23, 89, 255)),
        new("making", "The making of", "9 min", ColorHelper.FromArgb(255, 226, 132, 13)),
        new("paper", "Paper folds", "3 min", ColorHelper.FromArgb(255, 0, 132, 57)),
    ];
}

/// <summary>A video with who made it, reactions and the talk about it, and what to watch next beside it.</summary>
public sealed partial class LiteVideoPageBlock : UserControl
{
    private const double Narrow = 760;
    private bool _isFollowing;
    private IReadOnlyList<LiteComment> _comments =
    [
        new("1", new("dina", "Dina Kusuma"), "The blue at the end is my favorite part.", "9:40"),
        new("2", new("bima", "Bima Surya"), "How long did the green one take to dry?", "10:12"),
    ];

    public LiteVideoPageBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            Update();
            Thread.Me = Me;
            Thread.Comments = Comments;
        };
        ReactionBar.Reactions = [new("👍", 48), new("🎉", 12, true)];
    }

    /// <summary>The person follows or stops following: <see cref="IsFollowing"/> has the new value.</summary>
    public event EventHandler? FollowingChanged;

    /// <summary>The person reacts to the video: <see cref="Reactions"/> has the new ones.</summary>
    public event EventHandler? ReactionsChanged;

    /// <summary>The person writes, changes or deletes a comment: <see cref="Comments"/> has the new talk.</summary>
    public event EventHandler? CommentsChanged;

    /// <summary>The person opens the video with this id.</summary>
    public event EventHandler<string>? VideoClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteVideoPageWords Words { get; set; } = new();

    /// <summary>The file or web address of the video. Set it before the block is shown.</summary>
    public Uri? Source { get; set; }

    /// <summary>The picture before the video starts. Set it before the block is shown.</summary>
    public ImageSource? Poster { get; set; }

    /// <summary>The person who looks. Set it before the block is shown.</summary>
    public LitePerson Me { get; set; } = new("ana", "Ana Putri");

    public IReadOnlyList<LiteReaction> Reactions { get => ReactionBar.Reactions; set => ReactionBar.Reactions = value; }

    public bool IsFollowing
    {
        get => _isFollowing;
        set
        {
            _isFollowing = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The talk, oldest first.</summary>
    public IReadOnlyList<LiteComment> Comments
    {
        get => _comments;
        set
        {
            _comments = value;
            if (IsLoaded) Thread.Comments = value;
        }
    }

    private void Update()
    {
        FollowButton.Content = IsFollowing ? Words.Following : Words.Follow;
        FollowButton.Style = (Style)Application.Current.Resources[IsFollowing ? "DefaultButtonStyle" : "AccentButtonStyle"];
    }

    private void Say(IEnumerable<LiteComment> comments)
    {
        Comments = [.. comments];
        CommentsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnReply(object? sender, string e) =>
        Say([.. Comments, new LiteComment(Guid.NewGuid().ToString(), Me, e, Words.Now, IsMine: true)]);

    private void OnComment(object? sender, LiteComment e) => Say(Comments.Select(one => one.Id == e.Id ? e : one));

    private void OnDelete(object? sender, LiteComment e) => Say(Comments.Where(one => one.Id != e.Id));

    private void OnFollow(object sender, RoutedEventArgs e)
    {
        IsFollowing = !IsFollowing;
        FollowingChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnReactions(object? sender, EventArgs e) => ReactionsChanged?.Invoke(this, e);

    private void OnVideo(object sender, ItemClickEventArgs e) => VideoClick?.Invoke(this, ((LiteNextVideo)e.ClickedItem).Id);

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Second.Width = new GridLength(isNarrow ? 0 : 272);
        Parts.ColumnSpacing = isNarrow ? 0 : 24;
        Grid.SetColumn(Next, isNarrow ? 0 : 1);
        Grid.SetRow(Next, isNarrow ? 1 : 0);
        Grid.SetRowSpan(Next, isNarrow ? 1 : 2);
        Grid.SetRow(Talk, isNarrow ? 2 : 1);
    }
}
