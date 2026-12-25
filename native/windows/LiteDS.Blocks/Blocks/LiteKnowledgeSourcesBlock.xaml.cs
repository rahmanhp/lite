using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>How a <see cref="LiteKnowledgeSource"/> is doing.</summary>
public enum LiteKnowledgeStatus
{
    Ready,

    /// <summary>Being read: Progress says how much is done.</summary>
    Syncing,

    /// <summary>Details say what is wrong.</summary>
    Error,
}

/// <summary>A place the assistant reads from, in <see cref="LiteKnowledgeSourcesBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">A name people know.</param>
/// <param name="details">How fresh it is, or what is wrong with it.</param>
/// <param name="glyph">A character of Segoe Fluent Icons.</param>
public sealed class LiteKnowledgeSource(string id, string name, string details, string glyph)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public string Glyph { get; } = glyph;
    public LiteKnowledgeStatus Status { get; set; }

    /// <summary>From 0 to 1, while it is being read.</summary>
    public double Progress { get; set; }

    /// <summary>The assistant may use it.</summary>
    public bool IsOn { get; set; } = true;
    public bool IsSyncing => Status == LiteKnowledgeStatus.Syncing;
    public bool HasError => Status == LiteKnowledgeStatus.Error;
    public bool IsFine => !HasError;
}

/// <summary>The words of <see cref="LiteKnowledgeSourcesBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteKnowledgeSourcesWords
{
    public string Heading { get; set; } = "Knowledge";
    public string Text { get; set; } = "What the assistant can read when it answers.";
    public string Add { get; set; } = "Add source";
    public string Retry { get; set; } = "Sign in again";
}

/// <summary>The places the assistant reads from, how fresh each one is, what is wrong with it, and a switch to leave it out.</summary>
public sealed partial class LiteKnowledgeSourcesBlock : UserControl
{
    private IReadOnlyList<LiteKnowledgeSource> _sources =
    [
        new("handbook", "Company handbook", "42 pages, read today at 8:00", "\uE82D"),
        new("files", "Project files", "Reading 318 files", "\uE8B7") { Status = LiteKnowledgeStatus.Syncing, Progress = 0.6 },
        new("help", "Help center", "The sign-in has expired, so answers may be out of date.", "\uE774") { Status = LiteKnowledgeStatus.Error },
    ];

    public LiteKnowledgeSourcesBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => List.ItemsSource = Sources.ToList();
    }

    /// <summary>The person turned a source on or off: <see cref="Sources"/> has the new values.</summary>
    public event EventHandler? SourcesChanged;

    /// <summary>The person signs in again for the source with this id.</summary>
    public event EventHandler<string>? RetryClick;
    public event EventHandler? AddClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteKnowledgeSourcesWords Words { get; set; } = new();

    /// <summary>The defaults are an example. Set it again when a source changes.</summary>
    public IReadOnlyList<LiteKnowledgeSource> Sources
    {
        get => _sources;
        set
        {
            _sources = value;
            if (IsLoaded) List.ItemsSource = value.ToList();
        }
    }

    private void OnSwitch(object sender, RoutedEventArgs e)
    {
        var toggle = (ToggleSwitch)sender;
        if (toggle.DataContext is not LiteKnowledgeSource source || source.IsOn == toggle.IsOn) return;
        source.IsOn = toggle.IsOn;
        SourcesChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnRetryLoaded(object sender, RoutedEventArgs e) => ((Button)sender).Content = Words.Retry;

    private void OnRetry(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LiteKnowledgeSource source) RetryClick?.Invoke(this, source.Id);
    }

    private void OnAdd(object sender, RoutedEventArgs e) => AddClick?.Invoke(this, EventArgs.Empty);
}
