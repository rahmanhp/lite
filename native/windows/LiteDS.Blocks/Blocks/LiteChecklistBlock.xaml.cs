using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One step of <see cref="LiteChecklistBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="title">What to do.</param>
/// <param name="text">One short line about it.</param>
/// <param name="isDone">It is done.</param>
public sealed class LiteChecklistStep(string id, string title, string text, bool isDone = false)
{
    public string Id { get; } = id;
    public string Title { get; } = title;
    public string Text { get; } = text;
    public bool IsDone { get; } = isDone;
    public bool IsOpen => !IsDone;
}

/// <summary>The words of <see cref="LiteChecklistBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteChecklistWords
{
    public string Heading { get; set; } = "Finish setting up";

    /// <summary>{0} is how many steps are done and {1} how many there are.</summary>
    public string Progress { get; set; } = "{0} of {1} done";
    public IReadOnlyList<LiteChecklistStep> Steps { get; set; } =
    [
        new("account", "Create your account", "Done", isDone: true),
        new("kit", "Duplicate a Figma kit", "Done", isDone: true),
        new("team", "Invite your team", "Share a link or send emails"),
        new("library", "Publish your library", "Make components available to every file"),
    ];
}

/// <summary>
/// What is done and what is next, with progress at the top and the open steps as buttons. It is a card: put it on a home page.
/// </summary>
public sealed partial class LiteChecklistBlock : UserControl
{
    public LiteChecklistBlock()
    {
        InitializeComponent();
        Loading += (_, _) =>
        {
            int done = Words.Steps.Count(step => step.IsDone);
            Bar.Maximum = Words.Steps.Count;
            Bar.Value = done;
            ProgressText.Text = string.Format(Words.Progress, done, Words.Steps.Count);
        };
    }

    /// <summary>The person opens the step with this id.</summary>
    public event EventHandler<string>? StepClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteChecklistWords Words { get; set; } = new();

    private void OnOpen(object sender, RoutedEventArgs e)
    {
        if (((Button)sender).DataContext is LiteChecklistStep step) StepClick?.Invoke(this, step.Id);
    }
}
