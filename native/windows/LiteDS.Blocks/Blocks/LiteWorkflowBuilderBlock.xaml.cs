using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>What a <see cref="LiteWorkflowItem"/> does.</summary>
public enum LiteWorkflowKind
{
    Start,
    Model,
    Tool,
    Mail,
}

/// <summary>A step people can change in <see cref="LiteWorkflowBuilderBlock"/>.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Kind">What it uses.</param>
/// <param name="Title">What people call it.</param>
/// <param name="Does">What it does, in their words.</param>
public sealed record LiteWorkflowItem(string Id, LiteWorkflowKind Kind, string Title, string Does = "");

/// <summary>The words of <see cref="LiteWorkflowBuilderBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteWorkflowBuilderWords
{
    public string Heading { get; set; } = "Answer new requests";
    public string Test { get; set; } = "Test it";
    public string Testing { get; set; } = "Testing";
    public string Passed { get; set; } = "The test went through";
    public string Add { get; set; } = "Add a step";
    public string Start { get; set; } = "Start";
    public string Model { get; set; } = "Ask the assistant";
    public string Tool { get; set; } = "Use a tool";
    public string Mail { get; set; } = "Send an email";
    public string Fresh { get; set; } = "New step";
    public string Name { get; set; } = "Name";
    public string Does { get; set; } = "What it does";
    public string Remove { get; set; } = "Remove step";
    public string First { get; set; } = "The start of a workflow cannot be removed.";
    public string Empty { get; set; } = "Pick a step to change it.";
}

/// <summary>
/// An automation as a drawing: pick a step to change it, add one after it, and test the whole way before turning it on. In a narrow
/// window the fields go under the drawing.
/// </summary>
public sealed partial class LiteWorkflowBuilderBlock : UserControl
{
    private const double Narrow = 640;
    private IReadOnlyList<LiteWorkflowItem> _steps =
    [
        new("form", LiteWorkflowKind.Start, "New request", "Runs when someone sends the form."),
        new("sort", LiteWorkflowKind.Model, "Sort it", "Decide if this is a question or a bug."),
        new("ticket", LiteWorkflowKind.Tool, "Make a ticket", "Add it to the list of the support team."),
        new("send", LiteWorkflowKind.Mail, "Send answer", "Email the person who asked."),
    ];
    private int? _testStep;

    public LiteWorkflowBuilderBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            if (Kinds.Items.Count == 0)
            {
                foreach (var kind in new[] { LiteWorkflowKind.Model, LiteWorkflowKind.Tool, LiteWorkflowKind.Mail })
                {
                    var item = new MenuFlyoutItem { Text = Word(kind), Icon = new FontIcon { Glyph = Glyph(kind) } };
                    item.Click += (_, _) => Add(kind);
                    Kinds.Items.Add(item);
                }
            }
            Update();
        };
    }

    /// <summary>The person tests the workflow: set <see cref="TestStep"/> while it goes on.</summary>
    public event EventHandler? TestClick;

    /// <summary>The person changed, added or removed a step: <see cref="Steps"/> has the new list.</summary>
    public event EventHandler? StepsChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteWorkflowBuilderWords Words { get; set; } = new();

    /// <summary>What the workflow does, in order. The defaults are an example.</summary>
    public IReadOnlyList<LiteWorkflowItem> Steps
    {
        get => _steps;
        set
        {
            _steps = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The index of the step the test is at, or the number of steps once it went through. Null without a test.</summary>
    public int? TestStep
    {
        get => _testStep;
        set
        {
            _testStep = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The step that is open, or null.</summary>
    public string? SelectedId
    {
        get => Drawing.SelectedId;
        set
        {
            Drawing.SelectedId = value;
            if (IsLoaded) Update();
        }
    }

    private bool IsTesting => TestStep < Steps.Count;

    private void Update()
    {
        // Without a test, nothing is done yet.
        int now = TestStep ?? -1;
        Drawing.Steps = Steps.Select((step, i) => new LiteWorkflowStep(
            step.Id,
            step.Title.Length > 0 ? step.Title : Words.Fresh,
            Word(step.Kind),
            i < now ? LiteWorkStatus.Done : i == now ? LiteWorkStatus.Running : LiteWorkStatus.Pending,
            Glyph(step.Kind))).ToList();
        Drawing.Links = Steps.Zip(Steps.Skip(1), (from, to) => new LiteWorkflowLink(from.Id, to.Id)).ToList();
        Status.Text = IsTesting ? Words.Testing : TestStep is null ? "" : Words.Passed;
        Status.Visibility = TestStep is null ? Visibility.Collapsed : Visibility.Visible;
        AddButton.IsEnabled = TestButton.IsEnabled = RemoveButton.IsEnabled = !IsTesting;

        var open = Steps.FirstOrDefault(step => step.Id == SelectedId);
        Fields.Visibility = open is null ? Visibility.Collapsed : Visibility.Visible;
        Empty.Visibility = open is null ? Visibility.Visible : Visibility.Collapsed;
        if (open is null) return;
        Kind.Text = Word(open.Kind);
        // Setting the same text again would move the cursor.
        if (NameBox.Text != open.Title) NameBox.Text = open.Title;
        if (Does != open.Does) DoesBox.Text = open.Does;
        FirstNote.Visibility = open.Kind == LiteWorkflowKind.Start ? Visibility.Visible : Visibility.Collapsed;
        RemoveButton.Visibility = open.Kind == LiteWorkflowKind.Start ? Visibility.Collapsed : Visibility.Visible;
    }

    /// <summary>A text box ends its lines with \r.</summary>
    private string Does => DoesBox.Text.Replace('\r', '\n');

    private string Word(LiteWorkflowKind kind) => kind switch
    {
        LiteWorkflowKind.Start => Words.Start,
        LiteWorkflowKind.Model => Words.Model,
        LiteWorkflowKind.Tool => Words.Tool,
        _ => Words.Mail,
    };

    private static string Glyph(LiteWorkflowKind kind) => kind switch
    {
        LiteWorkflowKind.Start => "\uE8A5",
        LiteWorkflowKind.Model => "\uE99A",
        LiteWorkflowKind.Tool => "\uE90F",
        _ => "\uE715",
    };

    private void Change(IReadOnlyList<LiteWorkflowItem> steps, string? selectedId)
    {
        _steps = steps;
        SelectedId = selectedId;
        StepsChanged?.Invoke(this, EventArgs.Empty);
    }

    private int IndexOf(string? id)
    {
        for (int i = 0; i < Steps.Count; i++)
        {
            if (Steps[i].Id == id) return i;
        }
        return -1;
    }

    /// <summary>A new step comes after the chosen one, or at the end, and is named first.</summary>
    private void Add(LiteWorkflowKind kind)
    {
        int index = IndexOf(SelectedId);
        var steps = Steps.ToList();
        var step = new LiteWorkflowItem(Guid.NewGuid().ToString(), kind, "");
        steps.Insert(index < 0 ? steps.Count : index + 1, step);
        Change(steps, step.Id);
        DispatcherQueue.TryEnqueue(() => NameBox.Focus(FocusState.Programmatic));
    }

    private void OnText(object sender, TextChangedEventArgs e)
    {
        int index = IndexOf(SelectedId);
        if (index < 0 || (Steps[index].Title == NameBox.Text && Steps[index].Does == Does)) return;
        var steps = Steps.ToList();
        steps[index] = steps[index] with { Title = NameBox.Text, Does = Does };
        Change(steps, SelectedId);
    }

    private void OnRemove(object sender, RoutedEventArgs e)
    {
        int index = IndexOf(SelectedId);
        if (index < 1) return;
        Change(Steps.Where(step => step.Id != SelectedId).ToList(), Steps[index - 1].Id);
        NameBox.Focus(FocusState.Programmatic);
    }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Side.Width = new GridLength(isNarrow ? 0 : 272);
        Grid.SetColumn(Editor, isNarrow ? 0 : 1);
        Grid.SetRow(Editor, isNarrow ? 2 : 1);
        Editor.BorderThickness = isNarrow ? new Thickness(0, 1, 0, 0) : new Thickness(1, 0, 0, 0);
    }

    private void OnStep(object? sender, EventArgs e) => Update();

    private void OnTest(object sender, RoutedEventArgs e) => TestClick?.Invoke(this, EventArgs.Empty);
}
