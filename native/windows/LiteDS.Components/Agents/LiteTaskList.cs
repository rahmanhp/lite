using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.UI.Text;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One task of a <see cref="LiteTaskList"/>.</summary>
/// <param name="Title">What has to be done.</param>
/// <param name="Status">How far it is.</param>
/// <param name="Details">What it is doing now, or why it stopped.</param>
public sealed record LiteTask(string Title, LiteWorkStatus Status = LiteWorkStatus.Pending, string? Details = null);

/// <summary>
/// The work of an agent as a checklist that changes while it runs. The header holds the count and a thin bar, and closes the
/// list to one line with the task that runs now.
/// </summary>
public sealed partial class LiteTaskList : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteTaskList, string>(nameof(Title), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Tasks"/>.</summary>
    public static readonly DependencyProperty TasksProperty = Property<LiteTaskList, IReadOnlyList<LiteTask>>(nameof(Tasks), [], c => c.OnTasksChanged());

    /// <summary>Identifies <see cref="IsOpen"/>.</summary>
    public static readonly DependencyProperty IsOpenProperty = Property<LiteTaskList, bool>(nameof(IsOpen), true, c => c._kit.Changed());

    private readonly Kit _kit;
    private int _done;

    /// <summary>Creates an empty list.</summary>
    public LiteTaskList()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The text of the header. "Tasks" when it is empty.</summary>
    public string? Title { get => (string?)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>The tasks, in order. Give a new list when something changes.</summary>
    public IReadOnlyList<LiteTask> Tasks { get => (IReadOnlyList<LiteTask>)GetValue(TasksProperty); set => SetValue(TasksProperty, value); }

    /// <summary>Shows the tasks under the header.</summary>
    public bool IsOpen { get => (bool)GetValue(IsOpenProperty); set => SetValue(IsOpenProperty, value); }

    /// <summary>How many tasks are done or left out.</summary>
    public int DoneCount => Tasks.Count(task => IsQuiet(task.Status));

    private static bool IsQuiet(LiteWorkStatus status) => status is LiteWorkStatus.Done or LiteWorkStatus.Skipped;

    private void OnTasksChanged()
    {
        _kit.Changed();
        if (DoneCount == _done) return;
        _done = DoneCount;
        this.Announce(Kit.Words.TasksDone(_done, Tasks.Count));
    }

    private void Update()
    {
        int done = DoneCount;
        string title = string.IsNullOrEmpty(Title) ? Kit.Words.Tasks : Title;
        var now = Tasks.FirstOrDefault(t => t.Status == LiteWorkStatus.Running) ?? Tasks.FirstOrDefault(t => t.Status == LiteWorkStatus.Waiting);
        string current = IsOpen ? "" : now?.Title ?? "";
        var header = Kit.Columns("Auto,*,Auto,Auto", 12,
            _kit.Text(title, "ChatStrong"),
            _kit.Text(current, "ChatCaption", oneLine: true),
            _kit.Text(LiteChatLabels.Current.Version(done, Tasks.Count), "ChatCaption"),
            _kit.Chevron(IsOpen));
        var button = _kit.Disclosure(header, Kit.Join(title, Kit.Words.TasksDone(done, Tasks.Count), current), IsOpen, () => IsOpen = !IsOpen);
        button.MinHeight = 40;

        string tone = Tasks.Any(t => t.Status == LiteWorkStatus.Error) ? "LiteDanger" : done == Tasks.Count ? "LiteSuccess" : "LitePrimary";
        var bar = Kit.Shares(0, (done, new Border { Background = _kit.Brush(tone) }), (Math.Max(Tasks.Count - done, Tasks.Count == 0 ? 1 : 0), null));
        bar.Height = 2;
        bar.Background = _kit.Brush("LiteLine");

        var rows = new StackPanel { Padding = new Thickness(4) };
        foreach (var task in Tasks) rows.Children.Add(Row(task));
        var card = _kit.Card(Kit.Column(0, new Border { Padding = new Thickness(4), Child = button }, bar, IsOpen ? rows : null), 0);
        Content = card;
    }

    private Border Row(LiteTask task)
    {
        var title = _kit.Text(task.Title, "ChatText", IsQuiet(task.Status) ? "LiteFgMuted" : null);
        if (task.Status == LiteWorkStatus.Running) title.FontWeight = FontWeights.SemiBold;
        if (task.Status == LiteWorkStatus.Done) title.TextDecorations = TextDecorations.Strikethrough;
        var details = string.IsNullOrEmpty(task.Details) ? null : _kit.Text(task.Details, task.Status == LiteWorkStatus.Error ? "ChatCaptionDanger" : "ChatCaption");
        var mark = _kit.Mark(task.Status);
        mark.VerticalAlignment = VerticalAlignment.Top;
        mark.Margin = new Thickness(0, 1, 0, 0);
        return Kit.Say(new Border
        {
            Padding = new Thickness(8),
            CornerRadius = new CornerRadius(4),
            Background = task.Status == LiteWorkStatus.Running ? _kit.Brush("LiteSurface") : null,
            Child = Kit.Columns("Auto,*", 12, mark, Kit.Column(2, title, details)),
        }, Kit.Join(task.Title, Kit.Words.For(task.Status), task.Details));
    }
}
