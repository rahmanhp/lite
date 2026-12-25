using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A quick action in <see cref="LiteAssistantHomeBlock"/>.</summary>
/// <param name="label">What the button says.</param>
/// <param name="prompt">What it puts in the field, so people can finish it.</param>
public sealed class LiteQuickPrompt(string label, string prompt)
{
    public string Label { get; } = label;
    public string Prompt { get; } = prompt;
}

/// <summary>An earlier chat in <see cref="LiteAssistantHomeBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="title">A short title.</param>
/// <param name="details">A line of the last answer.</param>
/// <param name="time">When it was used.</param>
public sealed class LiteRecentChat(string id, string title, string details, string time)
{
    public string Id { get; } = id;
    public string Title { get; } = title;
    public string Details { get; } = details;
    public string Time { get; } = time;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Title}, {Time}";
}

/// <summary>The words of <see cref="LiteAssistantHomeBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAssistantHomeWords
{
    public string Heading { get; set; } = "Good morning, Ana";
    public string Text { get; set; } = "Ask a question, or pick up where you left off.";
    public IReadOnlyList<LiteQuickPrompt> Prompts { get; set; } =
    [
        new("Summarize a file", "Summarize this file in five points: "),
        new("Draft an email", "Draft a short email to "),
        new("Plan my week", "Plan my week around these goals: "),
        new("Explain a number", "Explain why this number changed: "),
    ];
    public string Recent { get; set; } = "Recent";
    public string All { get; set; } = "See all";
    public IReadOnlyList<LiteRecentChat> Chats { get; set; } =
    [
        new("launch", "Launch week plan", "Post one picture and one line on Monday.", "9:12"),
        new("names", "Names for the new plan", "Team is the clearest of the three.", "Yesterday"),
        new("survey", "Survey questions", "Ask one thing: what made you decide today?", "Sunday"),
    ];
}

/// <summary>Where a chat starts: the field, quick actions that fill it, and the last conversations.</summary>
public sealed partial class LiteAssistantHomeBlock : UserControl
{
    public LiteAssistantHomeBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Starters.Suggestions = Words.Prompts.Select(prompt => prompt.Label).ToList();
    }

    /// <summary>The person sends this message.</summary>
    public event EventHandler<string>? SendClick;

    /// <summary>The person wants to add files. The button shows when <see cref="CanAdd"/> is on.</summary>
    public event EventHandler? AddClick;

    /// <summary>The person opens the chat with this id.</summary>
    public event EventHandler<string>? ChatClick;
    public event EventHandler? SeeAllClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAssistantHomeWords Words { get; set; } = new();

    /// <summary>The assistant can read files. Set it before the block is shown.</summary>
    public bool CanAdd { get; set; }

    private void OnSend(object? sender, EventArgs e)
    {
        string text = Prompt.Text.Trim();
        Prompt.Text = "";
        SendClick?.Invoke(this, text);
    }

    private void OnPrompt(object? sender, string label)
    {
        Prompt.Text = Words.Prompts.FirstOrDefault(prompt => prompt.Label == label)?.Prompt ?? label;
        Prompt.Focus(FocusState.Programmatic);
    }

    private void OnAdd(object? sender, EventArgs e) => AddClick?.Invoke(this, EventArgs.Empty);

    private void OnChat(object sender, ItemClickEventArgs e) => ChatClick?.Invoke(this, ((LiteRecentChat)e.ClickedItem).Id);

    private void OnAll(object sender, RoutedEventArgs e) => SeeAllClick?.Invoke(this, EventArgs.Empty);
}
