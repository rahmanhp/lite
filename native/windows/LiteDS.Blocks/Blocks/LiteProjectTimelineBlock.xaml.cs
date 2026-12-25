using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteProjectTimelineBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteProjectTimelineWords
{
    public string Heading { get; set; } = "Spring campaign";
    public string Lead { get; set; } = "Drag a bar to move it, or use the arrow keys on it.";
    public string OnTime { get; set; } = "It fits";

    /// <summary>{0} is the promised date.</summary>
    public string SameDay { get; set; } = "The plan ends on the day you promised, {0:M}.";

    /// <summary>{0} is the promised date.</summary>
    public string OneEarly { get; set; } = "The plan ends 1 day before {0:M}.";

    /// <summary>{0} is the promised date, {1} is how many days are left.</summary>
    public string Early { get; set; } = "The plan ends {1} days before {0:M}.";
    public string Late { get; set; } = "This plan is late";

    /// <summary>{0} is the promised date.</summary>
    public string OneLate { get; set; } = "The last task ends 1 day after {0:M}.";

    /// <summary>{0} is the promised date, {1} is how many days it is late.</summary>
    public string DaysLate { get; set; } = "The last task ends {1} days after {0:M}.";
    public string Reset { get; set; } = "Undo changes";
}

/// <summary>The plan of a project over time. Moving a task tells at once if the promised date still holds.</summary>
public sealed partial class LiteProjectTimelineBlock : UserControl
{
    /// <summary>The plan as it was set.</summary>
    private IReadOnlyList<LiteGanttTask> _saved;
    private IReadOnlyList<LiteGanttTask> _tasks =
    [
        new("talks", "Talk to customers", On(1, 4), On(1, 8), 1, Tone: LiteDataTone.Green),
        new("idea", "Agree on the idea", On(1, 11), On(1, 15), 0.6, ["talks"]),
        new("texts", "Write the texts", On(1, 18), On(1, 29), After: ["idea"]),
        new("pictures", "Take the pictures", On(1, 25), On(2, 5), After: ["idea"]),
        new("page", "Build the page", On(2, 8), On(2, 19), After: ["texts", "pictures"]),
        new("start", "Start", On(2, 24), On(2, 24), After: ["page"], Tone: LiteDataTone.Red, IsMilestone: true),
    ];

    public LiteProjectTimelineBlock()
    {
        _saved = _tasks;
        InitializeComponent();
        Loaded += (_, _) =>
        {
            Plan.Today = Today;
            Update();
        };
    }

    /// <summary>The person moves a task or undoes that: <see cref="Tasks"/> has the new plan.</summary>
    public event EventHandler? TasksChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteProjectTimelineWords Words { get; set; } = new();

    /// <summary>Set it before the block is shown. The example starts in January 2027.</summary>
    public DateTime Today { get; set; } = DateTime.Today;

    /// <summary>The promised date. Set it before the block is shown.</summary>
    public DateTime Goal { get; set; } = On(2, 26);

    public IReadOnlyList<LiteGanttTask> Tasks
    {
        get => _tasks;
        set
        {
            _saved = _tasks = value;
            if (IsLoaded) Update();
        }
    }

    private static DateTime On(int month, int day) => new(2027, month, day);

    private void Update()
    {
        Plan.Tasks = Tasks;
        ShowVerdict();
    }

    private void ShowVerdict()
    {
        ResetButton.Visibility = Tasks.SequenceEqual(_saved) ? Visibility.Collapsed : Visibility.Visible;
        int spare = Tasks.Count == 0 ? 0 : (Goal.Date - Tasks.Max(task => task.End).Date).Days;
        string text = spare switch
        {
            0 => Words.SameDay,
            1 => Words.OneEarly,
            > 1 => Words.Early,
            -1 => Words.OneLate,
            _ => Words.DaysLate,
        };
        Verdict.Severity = spare < 0 ? InfoBarSeverity.Warning : InfoBarSeverity.Success;
        Verdict.Title = spare < 0 ? Words.Late : Words.OnTime;
        Verdict.Message = string.Format(text, Goal, Math.Abs(spare));
    }

    private void OnTask(object? sender, LiteGanttTask e)
    {
        _tasks = Plan.Tasks;
        ShowVerdict();
        TasksChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnReset(object sender, RoutedEventArgs e)
    {
        _tasks = _saved;
        Update();
        TasksChanged?.Invoke(this, EventArgs.Empty);
    }
}
