using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One step of a <see cref="LitePlan"/>.</summary>
/// <param name="Title">What happens, in a few words.</param>
/// <param name="Details">More about it, in one line.</param>
public sealed record LitePlanStep(string Title, string? Details = null);

/// <summary>Where a <see cref="LitePlan"/> is.</summary>
public enum LitePlanStatus
{
    /// <summary>Waits for Start.</summary>
    Ready,

    /// <summary>Steps are still coming in.</summary>
    Writing,

    /// <summary>People pressed Start.</summary>
    Approved,
}

/// <summary>What the assistant wants to do, before it does it: numbered steps on one line, with Start and Edit plan at the end.</summary>
public sealed partial class LitePlan : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LitePlan, string>(nameof(Title), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Summary"/>.</summary>
    public static readonly DependencyProperty SummaryProperty = Property<LitePlan, string>(nameof(Summary), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Steps"/>.</summary>
    public static readonly DependencyProperty StepsProperty = Property<LitePlan, IReadOnlyList<LitePlanStep>>(nameof(Steps), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty = Property<LitePlan, LitePlanStatus>(nameof(Status), LitePlanStatus.Ready, c => c.OnStatusChanged());

    /// <summary>Identifies <see cref="Note"/>.</summary>
    public static readonly DependencyProperty NoteProperty = Property<LitePlan, string>(nameof(Note), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanEdit"/>.</summary>
    public static readonly DependencyProperty CanEditProperty = Property<LitePlan, bool>(nameof(CanEdit), false, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty plan.</summary>
    public LitePlan()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person pressed Start.</summary>
    public event EventHandler? StartClick;

    /// <summary>The person pressed Edit plan.</summary>
    public event EventHandler? EditClick;

    /// <summary>The goal in a few words.</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>One line under the title.</summary>
    public string? Summary { get => (string?)GetValue(SummaryProperty); set => SetValue(SummaryProperty, value); }

    /// <summary>The steps, in order.</summary>
    public IReadOnlyList<LitePlanStep> Steps { get => (IReadOnlyList<LitePlanStep>)GetValue(StepsProperty); set => SetValue(StepsProperty, value); }

    /// <summary>Start only shows while the plan is ready.</summary>
    public LitePlanStatus Status { get => (LitePlanStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>A line next to the buttons, such as "About 10 minutes".</summary>
    public string? Note { get => (string?)GetValue(NoteProperty); set => SetValue(NoteProperty, value); }

    /// <summary>Shows Edit plan.</summary>
    public bool CanEdit { get => (bool)GetValue(CanEditProperty); set => SetValue(CanEditProperty, value); }

    private void OnStatusChanged()
    {
        _kit.Changed();
        this.Announce(Status switch
        {
            LitePlanStatus.Writing => Kit.Words.WritingPlan,
            LitePlanStatus.Ready => Kit.Words.PlanReady,
            _ => Kit.Words.PlanApproved,
        });
    }

    private void Update()
    {
        bool isApproved = Status == LitePlanStatus.Approved;
        var tile = isApproved ? _kit.Tile(Kit.Check, "LiteSuccessSubtle", "LiteSuccess") : _kit.Tile("\uE9D5", "LitePrimarySubtle", "LiteLink");
        var title = Kit.Column(0, _kit.Heading(Title), string.IsNullOrEmpty(Summary) ? null : _kit.Text(Summary, "ChatCaption"));
        title.VerticalAlignment = VerticalAlignment.Center;
        var steps = new StackPanel();
        for (int i = 0; i < Steps.Count; i++) steps.Children.Add(Step(i));
        if (Status == LitePlanStatus.Writing) steps.Children.Add(NextStep());
        Content = _kit.Card(Kit.Column(16, Kit.Columns("Auto,*", 12, tile, title), steps, Status == LitePlanStatus.Ready ? Buttons() : null));
    }

    private Grid Step(int index)
    {
        var step = Steps[index];
        bool isLast = index == Steps.Count - 1;
        var number = _kit.Text($"{index + 1}", "ChatCaption");
        number.HorizontalAlignment = HorizontalAlignment.Center;
        var circle = new Border
        {
            Width = 24,
            Height = 24,
            CornerRadius = new CornerRadius(12),
            BorderThickness = new Thickness(1),
            BorderBrush = _kit.Brush("LiteLineStrong"),
            Child = number,
        };
        var line = isLast ? null : new Border { Width = 1, Margin = new Thickness(0, 4, 0, 4), Background = _kit.Brush("LiteLine") };
        var text = Kit.Column(2, _kit.Text(step.Title), string.IsNullOrEmpty(step.Details) ? null : _kit.Text(step.Details, "ChatCaption"));
        text.Margin = new Thickness(0, 2, 0, isLast ? 0 : 16);
        return Kit.Columns("32,*", 12, Kit.Rows("Auto,*", circle, line), text);
    }

    private Grid NextStep()
    {
        var circle = new Border { Width = 24, Height = 24, CornerRadius = new CornerRadius(12), Background = _kit.Brush("LiteMuted") };
        var text = new Border { Width = 140, Height = 12, CornerRadius = new CornerRadius(6), Background = _kit.Brush("LiteMuted"), HorizontalAlignment = HorizontalAlignment.Left };
        var row = Kit.Columns("32,*", 12, circle, text);
        row.Margin = new Thickness(0, Steps.Count == 0 ? 0 : 16, 0, 0);
        return Kit.Pulse(row);
    }

    private Grid Buttons() => Kit.Columns("*,Auto", 8,
        _kit.Text(Note, "ChatCaption"),
        Kit.Row(8,
            CanEdit ? _kit.Button(Kit.Words.EditPlan, () => EditClick?.Invoke(this, EventArgs.Empty)) : null,
            _kit.Button(Kit.Words.Start, () => StartClick?.Invoke(this, EventArgs.Empty), "AccentButtonStyle")));
}
