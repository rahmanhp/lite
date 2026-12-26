using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One row of <see cref="LiteBulkEditBlock"/>.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Name">What there is to do.</param>
/// <param name="Team">Who does it.</param>
/// <param name="IsDone">Shows a mark at the end of the row.</param>
public sealed record LiteBulkTask(string Id, string Name, string Team, bool IsDone = false)
{
    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{Name}, {Team}";
}

/// <summary>The words of <see cref="LiteBulkEditBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteBulkEditWords
{
    public string Heading { get; set; } = "Tasks";
    public string All { get; set; } = "Select all";
    public string Done { get; set; } = "Mark as done";
    public string Archive { get; set; } = "Archive";
    public string Delete { get; set; } = "Delete";
    public string Undo { get; set; } = "Undo";
    public string Empty { get; set; } = "Nothing left here.";
    public string IsDone { get; set; } = "Done";

    /// <summary>What happened, in the bar with Undo. {0} is the number of tasks.</summary>
    public string Marked { get; set; } = "{0} marked as done";
    public string Archived { get; set; } = "{0} archived";
    public string Deleted { get; set; } = "{0} deleted";
}

/// <summary>A list to clean up in one go: select rows, act on all of them from the bar, and undo when it was a mistake.</summary>
public sealed partial class LiteBulkEditBlock : UserControl
{
    private IReadOnlyList<LiteBulkTask> _tasks =
    [
        new("copy", "Rewrite the pricing page", "Marketing"),
        new("logos", "Collect customer logos", "Marketing"),
        new("invoice", "Send December invoices", "Finance"),
        new("backup", "Test the backup", "Engineering", IsDone: true),
        new("guide", "Update the welcome guide", "Support"),
    ];
    private IReadOnlyList<LiteBulkTask> _before = [];

    public LiteBulkEditBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>People changed, archived or deleted tasks, or took that back. <see cref="Tasks"/> has the new list.</summary>
    public event EventHandler? TasksChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteBulkEditWords Words { get; set; } = new();

    /// <summary>The ids of the tasks that are selected first. Set it before the block is shown.</summary>
    public IReadOnlyList<string> Selected { get; set; } = [];

    /// <summary>The defaults are an example.</summary>
    public IReadOnlyList<LiteBulkTask> Tasks
    {
        get => _tasks;
        set
        {
            _tasks = value;
            if (IsLoaded) Show();
        }
    }

    private void Fill()
    {
        Bar.Actions =
        [
            new(Words.Done, "\uE930", () => Run(Words.Marked, task => task with { IsDone = true })),
            new(Words.Archive, "\uE7B8", () => Run(Words.Archived, _ => null)),
            new(Words.Delete, "\uE74D", () => Run(Words.Deleted, _ => null), LiteDataTone.Red),
        ];
        Show();
        foreach (var task in Tasks.Where(task => Selected.Contains(task.Id))) List.SelectedItems.Add(task);
    }

    private void Show()
    {
        List.ItemsSource = Tasks;
        All.Visibility = Tasks.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        Nothing.Visibility = Tasks.Count > 0 ? Visibility.Collapsed : Visibility.Visible;
        Count();
    }

    /// <summary>Changes the selected tasks. One that becomes null leaves the list.</summary>
    private void Run(string told, Func<LiteBulkTask, LiteBulkTask?> change)
    {
        var selected = List.SelectedItems.Cast<LiteBulkTask>().ToHashSet();
        _before = Tasks;
        Tasks = Tasks.Select(task => selected.Contains(task) ? change(task) : task).OfType<LiteBulkTask>().ToList();
        Changed.Title = string.Format(told, selected.Count);
        Changed.IsOpen = true;
        TasksChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Count()
    {
        int count = List.SelectedItems.Count;
        Bar.Count = count;
        All.IsChecked = count == 0 ? false : count == Tasks.Count ? true : null;
        if (count > 0) Changed.IsOpen = false;
    }

    private void OnSelection(object sender, SelectionChangedEventArgs e) => Count();

    private void OnAll(object sender, RoutedEventArgs e)
    {
        if (List.SelectedItems.Count == Tasks.Count) List.SelectedItems.Clear();
        else List.SelectAll();
        Count();
    }

    private void OnCleared(object? sender, EventArgs e) => List.SelectedItems.Clear();

    private void OnUndo(object sender, RoutedEventArgs e)
    {
        Changed.IsOpen = false;
        Tasks = _before;
        TasksChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnDoneLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.IsDone;
}
