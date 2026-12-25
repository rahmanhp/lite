using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A piece of work in <see cref="LiteUserProfileBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="title">Its name.</param>
/// <param name="details">What it is.</param>
public sealed class LiteWorkItem(string id, string title, string details)
{
    public string Id { get; } = id;
    public string Title { get; } = title;
    public string Details { get; } = details;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => Title;
}

/// <summary>A number about someone, in <see cref="LiteUserProfileBlock"/>.</summary>
/// <param name="name">What it counts.</param>
/// <param name="value">The number, as text.</param>
public sealed class LiteProfileNumber(string name, string value)
{
    public string Name { get; } = name;
    public string Value { get; } = value;
}

/// <summary>The words of <see cref="LiteUserProfileBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteUserProfileWords
{
    /// <summary>The name of the person.</summary>
    public string Heading { get; set; } = "Ana Putri";
    public string Role { get; set; } = "Product designer at Lite Design";
    public string About { get; set; } = "I design the parts of an app you never notice, and write about how they came to be.";
    public string Place { get; set; } = "Jakarta";
    public string Site { get; set; } = "ana.example.com";
    public string Joined { get; set; } = "Joined March 2025";
    public string Follow { get; set; } = "Follow";
    public string Following { get; set; } = "Following";
    public string Message { get; set; } = "Message";
    public IReadOnlyList<LiteProfileNumber> Numbers { get; set; } = [new("Projects", "24"), new("Followers", "1,280"), new("Following", "96")];
    public string Work { get; set; } = "Work";
    public string More { get; set; } = "About";
    public IReadOnlyList<LiteWorkItem> Items { get; set; } =
    [
        new("website", "Website redesign", "A calmer home page with one clear action."),
        new("icons", "Icon set", "Forty icons drawn on one grid."),
    ];
    public string SkillsTitle { get; set; } = "Good at";
    public IReadOnlyList<string> Skills { get; set; } = ["Interface design", "Writing", "Accessibility", "Prototyping"];
}

/// <summary>A public profile: who someone is, how to follow or reach them, and their work.</summary>
public sealed partial class LiteUserProfileBlock : UserControl
{
    private bool _isFollowing;

    public LiteUserProfileBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Update();
    }

    /// <summary>The person follows or stops following: <see cref="IsFollowing"/> has the new value.</summary>
    public event EventHandler? FollowingChanged;
    public event EventHandler? MessageClick;
    public event EventHandler? SiteClick;

    /// <summary>The person opens the work with this id.</summary>
    public event EventHandler<string>? WorkClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteUserProfileWords Words { get; set; } = new();

    public bool IsFollowing
    {
        get => _isFollowing;
        set
        {
            _isFollowing = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        FollowButton.Content = IsFollowing ? Words.Following : Words.Follow;
        FollowButton.Style = (Style)Application.Current.Resources[IsFollowing ? "DefaultButtonStyle" : "AccentButtonStyle"];
    }

    private void OnFollow(object sender, RoutedEventArgs e)
    {
        IsFollowing = !IsFollowing;
        FollowingChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        bool isWork = sender.SelectedItem == WorkTab;
        WorkList.Visibility = isWork ? Visibility.Visible : Visibility.Collapsed;
        Skills.Visibility = isWork ? Visibility.Collapsed : Visibility.Visible;
    }

    private void OnWork(object sender, ItemClickEventArgs e) => WorkClick?.Invoke(this, ((LiteWorkItem)e.ClickedItem).Id);

    private void OnMessage(object sender, RoutedEventArgs e) => MessageClick?.Invoke(this, EventArgs.Empty);

    private void OnSite(object sender, RoutedEventArgs e) => SiteClick?.Invoke(this, EventArgs.Empty);
}
