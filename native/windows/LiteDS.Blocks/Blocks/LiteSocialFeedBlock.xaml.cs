using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Markup;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;

namespace LiteDS.Blocks;

/// <summary>One post in <see cref="LiteSocialFeedBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Who wrote it.</param>
/// <param name="details">Where and when.</param>
/// <param name="text">What they wrote.</param>
public sealed class LiteSocialPost(string id, string name, string details, string text)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public string Text { get; } = text;

    /// <summary>What each photo shows, for Narrator.</summary>
    public IReadOnlyList<string> Photos { get; init; } = [];

    /// <summary>The photos, in the order of <see cref="Photos"/>. Without them the block shows a drawing.</summary>
    public IReadOnlyList<ImageSource> Pictures { get; init; } = [];
    public IReadOnlyList<LiteReaction> Reactions { get; set; } = [];
    public int Comments { get; init; }
    public bool IsSaved { get; set; }
    public bool HasPhotos => Photos.Count > 0;
}

/// <summary>The words of <see cref="LiteSocialFeedBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteSocialFeedWords
{
    public string Heading { get; set; } = "Home";

    /// <summary>The name of the person who looks.</summary>
    public string You { get; set; } = "Raka Putra";
    public string Field { get; set; } = "Write a post";
    public string Prompt { get; set; } = "What did you make today?";
    public string Post { get; set; } = "Post";
    public string Photos { get; set; } = "Photos";

    /// <summary>{0} is the name of the person who wrote the post.</summary>
    public string Save { get; set; } = "Save the post of {0}";
    public string One { get; set; } = "1 comment";

    /// <summary>{0} is how many comments there are.</summary>
    public string Many { get; set; } = "{0} comments";
}

/// <summary>Posts from people you follow, with photos to swipe and reactions. A new post is written on top.</summary>
public sealed partial class LiteSocialFeedBlock : UserControl
{
    private IReadOnlyList<LiteSocialPost> _posts =
    [
        new("hike", "Nadia Lestari", "Bandung · 2 hours ago", "Up at four for this. Worth every step.")
        {
            Photos = ["Red hills at sunrise", "Blue hills an hour later"],
            Reactions = [new("❤️", 24, true), new("🎉", 5)],
            Comments = 8,
        },
        new("shelf", "Bima Surya", "Jakarta · Yesterday",
            "My first shelf is on the wall, and it is almost straight. Any tips for the next one?")
        {
            Reactions = [new("👍", 11)],
            Comments = 14,
        },
    ];

    public LiteSocialFeedBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => List.ItemsSource = Posts;
    }

    /// <summary>The person posts this text: put it on top of <see cref="Posts"/>.</summary>
    public event EventHandler<string>? PostClick;

    /// <summary>The person opens the comments of the post with this id.</summary>
    public event EventHandler<string>? CommentsClick;

    /// <summary>The person saves the post with this id or reacts to it. The post has the new values.</summary>
    public event EventHandler<string>? PostChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteSocialFeedWords Words { get; set; } = new();

    /// <summary>The newest first.</summary>
    public IReadOnlyList<LiteSocialPost> Posts
    {
        get => _posts;
        set
        {
            _posts = value;
            if (IsLoaded) List.ItemsSource = value;
        }
    }

    private LiteSocialPost PostOf(object part) => Posts.First(post => post.Id == (string)((FrameworkElement)part).Tag);

    /// <summary>Fills the parts of a post that need the words of the block.</summary>
    private void OnPostLoaded(object sender, RoutedEventArgs e)
    {
        var card = (FrameworkElement)sender;
        var post = PostOf(card);
        var save = (ToggleButton)card.FindName("Save");
        save.IsChecked = post.IsSaved;
        AutomationProperties.SetName(save, string.Format(Words.Save, post.Name));
        ((LiteReactionBar)card.FindName("Reactions")).Reactions = post.Reactions;
        ((HyperlinkButton)card.FindName("Comments")).Content = post.Comments == 1 ? Words.One : string.Format(Words.Many, post.Comments);
        var photos = (LiteCarousel)card.FindName("Photos");
        if (photos.Slides.Count > 0) return;
        photos.Label = Words.Photos;
        for (int i = 0; i < post.Photos.Count; i++) photos.Slides.Add(Photo(post, i));
    }

    /// <summary>A photo, or a drawing of hills.</summary>
    private static Grid Photo(LiteSocialPost post, int at)
    {
        var photo = new Grid { Width = 400, Height = 225, CornerRadius = new CornerRadius(8) };
        if (at < post.Pictures.Count)
        {
            photo.Children.Add(new Image { Source = post.Pictures[at], Stretch = Stretch.UniformToFill });
        }
        else
        {
            bool isEarly = at % 2 == 0;
            photo.Background = isEarly ? Ink(250, 204, 163) : Ink(222, 235, 255);
            photo.Children.Add(Shape("M256,75 a30,30 0 1 0 60,0 a30,30 0 1 0 -60,0", Ink(255, 245, 240)));
            photo.Children.Add(Shape("M0,160 C120,90 240,143 400,119 V225 H0 Z", isEarly ? Ink(255, 158, 148) : Ink(107, 153, 255)));
            photo.Children.Add(Shape("M0,200 C120,140 240,197 400,164 V225 H0 Z", isEarly ? Ink(102, 0, 5) : Ink(8, 51, 176)));
        }
        AutomationProperties.SetName(photo, post.Photos[at]);
        return photo;
    }

    private static SolidColorBrush Ink(byte red, byte green, byte blue) => new(ColorHelper.FromArgb(255, red, green, blue));

    private static Path Shape(string data, SolidColorBrush fill) =>
        new() { Data = (Geometry)XamlBindingHelper.ConvertValue(typeof(Geometry), data), Fill = fill };

    private void OnDraft(object sender, TextChangedEventArgs e) => PostButton.IsEnabled = Draft.Text.Trim().Length > 0;

    private void OnPost(object sender, RoutedEventArgs e)
    {
        string text = Draft.Text.Trim();
        Draft.Text = "";
        PostClick?.Invoke(this, text);
    }

    private void OnSave(object sender, RoutedEventArgs e)
    {
        var post = PostOf(sender);
        post.IsSaved = ((ToggleButton)sender).IsChecked == true;
        PostChanged?.Invoke(this, post.Id);
    }

    private void OnReactions(object? sender, EventArgs e)
    {
        if (sender is not LiteReactionBar bar) return;
        var post = PostOf(bar);
        post.Reactions = bar.Reactions;
        PostChanged?.Invoke(this, post.Id);
    }

    private void OnComments(object sender, RoutedEventArgs e) => CommentsClick?.Invoke(this, PostOf(sender).Id);
}
