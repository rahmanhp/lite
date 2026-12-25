using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One step of a task.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Title">What people read.</param>
/// <param name="IsDone">It is ticked off.</param>
public sealed record LiteTaskStep(string Id, string Title, bool IsDone = false);

/// <summary>The task in <see cref="LiteTaskDetailBlock"/>.</summary>
public sealed record LiteTaskDetails
{
    /// <summary>The task of the example.</summary>
    public static LiteTaskDetails Example { get; } = new()
    {
        Title = "Menu for small phones",
        State = 1,
        Steps =
        [
            new("scroll", "Let the menu scroll", true),
            new("button", "Keep the button at the bottom", true),
            new("test", "Try it on three real phones"),
        ],
        People = [new("bima", "Bima Surya", "Engineering")],
        Due = new DateTime(2027, 1, 6),
        Labels = ["Code", "Phone"],
    };

    public string Title { get; init; } = "";

    /// <summary>A place in the states of <see cref="LiteTaskDetailWords"/>. The last one means that the task is done.</summary>
    public int State { get; init; }
    public IReadOnlyList<LiteTaskStep> Steps { get; init; } = [];
    public IReadOnlyList<LitePerson> People { get; init; } = [];
    public DateTime? Due { get; init; }
    public IReadOnlyList<string> Labels { get; init; } = [];
}

/// <summary>The words of <see cref="LiteTaskDetailBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteTaskDetailWords
{
    public string Project { get; set; } = "Website refresh";
    public string Name { get; set; } = "Task name";
    public string Text { get; set; } =
        "The last item is cut off below 360 pixels. Let the menu scroll, and keep the sign-up button in view.";
    public string Done { get; set; } = "Mark as done";
    public string Open { get; set; } = "Open again";
    public string Steps { get; set; } = "Steps";

    /// <summary>{0} is how many steps are done, {1} is how many there are.</summary>
    public string Count { get; set; } = "{0} of {1}";
    public string State { get; set; } = "State";
    public IReadOnlyList<string> States { get; set; } = ["To do", "In progress", "Review", "Done"];
    public string People { get; set; } = "People";
    public IReadOnlyList<LitePerson> Team { get; set; } =
    [
        new("dina", "Dina Kusuma", "Design"), new("bima", "Bima Surya", "Engineering"), new("nadia", "Nadia Lestari", "Marketing"),
    ];
    public string Due { get; set; } = "Due";
    public string AddDate { get; set; } = "Add a date";
    public string Labels { get; set; } = "Labels";
    public string Talk { get; set; } = "Comments";
    public string Now { get; set; } = "Now";
}

/// <summary>One task in full: a name to edit in place, steps, the talk about it, and the facts on the side.</summary>
public sealed partial class LiteTaskDetailBlock : UserControl
{
    private const double Narrow = 640;
    private LiteTaskDetails _task = LiteTaskDetails.Example;
    private IReadOnlyList<LiteComment> _comments =
    [
        new("1", new("dina", "Dina Kusuma"), "It still jumps on the smallest phone. Can you look at it?", "9:40"),
        new("2", new("bima", "Bima Surya"), "Fixed. I will test it today.", "10:12"),
    ];
    private bool _isUpdating;

    public LiteTaskDetailBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            Update();
            Thread.Me = Me;
            Thread.Comments = Comments;
        };
    }

    /// <summary>The person changes the task: <see cref="Task"/> has the new one.</summary>
    public event EventHandler? TaskChanged;

    /// <summary>The person writes, changes or deletes a comment: <see cref="Comments"/> has the new talk.</summary>
    public event EventHandler? CommentsChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteTaskDetailWords Words { get; set; } = new();

    /// <summary>The person who looks. Set it before the block is shown.</summary>
    public LitePerson Me { get; set; } = new("ana", "Ana Putri");

    public LiteTaskDetails Task
    {
        get => _task;
        set
        {
            _task = value;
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

    private bool IsDone => Task.State == Words.States.Count - 1;

    private void Update()
    {
        _isUpdating = true;
        NameEdit.Text = Task.Title;
        StateBox.SelectedIndex = Task.State;
        DoneButton.Content = IsDone ? Words.Open : Words.Done;
        DoneButton.Style = (Style)Application.Current.Resources[IsDone ? "DefaultButtonStyle" : "AccentButtonStyle"];
        Count.Text = string.Format(Words.Count, Task.Steps.Count(step => step.IsDone), Task.Steps.Count);
        if (!Picker.Selection.SequenceEqual(Task.People)) Picker.Selection = Task.People;
        if (!Tags.Tags.SequenceEqual(Task.Labels)) Tags.Tags = Task.Labels;
        DueBox.Date = Task.Due is { } due ? new DateTimeOffset(due) : null;
        if (StepList.Children.Count != Task.Steps.Count) AddSteps();
        for (int i = 0; i < Task.Steps.Count; i++)
        {
            var box = (CheckBox)StepList.Children[i];
            box.Content = Task.Steps[i].Title;
            box.IsChecked = Task.Steps[i].IsDone;
        }
        _isUpdating = false;
    }

    private void AddSteps()
    {
        StepList.Children.Clear();
        for (int i = 0; i < Task.Steps.Count; i++)
        {
            int at = i;
            var box = new CheckBox();
            box.Click += (_, _) =>
                Change(Task with { Steps = [.. Task.Steps.Select((step, n) => n == at ? step with { IsDone = box.IsChecked == true } : step)] });
            StepList.Children.Add(box);
        }
    }

    private void Change(LiteTaskDetails task)
    {
        if (_isUpdating) return;
        Task = task;
        TaskChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Say(IEnumerable<LiteComment> comments)
    {
        Comments = [.. comments];
        CommentsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnName(object? sender, EventArgs e) => Change(Task with { Title = NameEdit.Text });

    private void OnDone(object sender, RoutedEventArgs e) => Change(Task with { State = IsDone ? 1 : Words.States.Count - 1 });

    private void OnState(object sender, SelectionChangedEventArgs e) => Change(Task with { State = StateBox.SelectedIndex });

    private void OnPeople(object? sender, EventArgs e) => Change(Task with { People = Picker.Selection });

    private void OnTags(object? sender, EventArgs e) => Change(Task with { Labels = Tags.Tags });

    private void OnDue(CalendarDatePicker sender, CalendarDatePickerDateChangedEventArgs args) =>
        Change(Task with { Due = args.NewDate?.Date });

    private void OnReply(object? sender, string e) =>
        Say([.. Comments, new LiteComment(Guid.NewGuid().ToString(), Me, e, Words.Now, IsMine: true)]);

    private void OnComment(object? sender, LiteComment e) => Say(Comments.Select(one => one.Id == e.Id ? e : one));

    private void OnDelete(object? sender, LiteComment e) => Say(Comments.Where(one => one.Id != e.Id));

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Second.Width = new GridLength(isNarrow ? 0 : 256);
        Parts.ColumnSpacing = isNarrow ? 0 : 24;
        Grid.SetColumn(Facts, isNarrow ? 0 : 1);
        Grid.SetRow(Facts, isNarrow ? 1 : 0);
        Grid.SetRowSpan(Facts, isNarrow ? 1 : 2);
        Grid.SetRow(Talk, isNarrow ? 2 : 1);
    }
}
