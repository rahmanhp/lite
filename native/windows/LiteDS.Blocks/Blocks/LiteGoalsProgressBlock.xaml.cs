using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>How a <see cref="LiteGoal"/> stands.</summary>
public enum LiteGoalState
{
    OnTrack,
    AtRisk,
    Behind,
}

/// <summary>One goal in <see cref="LiteGoalsProgressBlock"/>.</summary>
/// <param name="name">What it is about.</param>
/// <param name="owner">Who works on it.</param>
/// <param name="value">Where it is now.</param>
/// <param name="target">Where it should end.</param>
/// <param name="next">The next step.</param>
public sealed class LiteGoal(string name, string owner, double value, double target, string next)
{
    /// <summary>How far behind the time a goal can be before it is no longer only at risk.</summary>
    internal const double Slack = 0.85;

    public string Name { get; } = name;
    public string Owner { get; } = owner;
    public double Value { get; } = value;
    public double Target { get; } = target;
    public string Next { get; } = next;

    /// <summary>A goal is on track when it is at least as far as the time, and at risk when it is a little behind.</summary>
    /// <param name="elapsed">How much of the time is over, from 0 to 1.</param>
    /// <returns>How it stands.</returns>
    public LiteGoalState StateAt(double elapsed)
    {
        double pace = Value / Target / elapsed;
        return pace >= 1 ? LiteGoalState.OnTrack : pace >= Slack ? LiteGoalState.AtRisk : LiteGoalState.Behind;
    }
}

/// <summary>The words of <see cref="LiteGoalsProgressBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteGoalsProgressWords
{
    public string Heading { get; set; } = "Goals for this quarter";
    public string Time { get; set; } = "9 of 13 weeks are over";
    public string Show { get; set; } = "Show goals";
    public string All { get; set; } = "All";
    public string Attention { get; set; } = "Needs attention";
    public string Overall { get; set; } = "Overall";
    public string OverallNote { get; set; } = "Average of all goals";
    public string Numbers { get; set; } = "Now and target";
    public string Owners { get; set; } = "Status by owner";
    public string OnTrack { get; set; } = "On track";
    public string AtRisk { get; set; } = "At risk";
    public string Behind { get; set; } = "Behind";

    /// <summary>{0} is the next step of a goal.</summary>
    public string Next { get; set; } = "Next: {0}";
    public string Nothing { get; set; } = "Every goal is on track.";
}

/// <summary>Goals with their number, target, owner and next step. The state comes from the pace, so nobody has to guess it.</summary>
public sealed partial class LiteGoalsProgressBlock : UserControl
{
    private const double Narrow = 680;

    public LiteGoalsProgressBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Tabs.SelectedItem ??= Tabs.Items[0];
    }

    /// <summary>Set it before the block is shown.</summary>
    public LiteGoalsProgressWords Words { get; set; } = new();

    /// <summary>How much of the time is over, from 0 to 1. Set it before the block is shown.</summary>
    public double Elapsed { get; set; } = 9 / 13d;

    /// <summary>Set it before the block is shown.</summary>
    public IReadOnlyList<LiteGoal> Goals { get; set; } =
    [
        new("New customers", "Dina Kusuma", 214, 250, "Launch the student plan"),
        new("Demos booked", "Bima Surya", 64, 120, "Add booking to the pricing page"),
        new("Reviews", "Nadia Lestari", 32, 50, "Ask 30 days after sign-up"),
        new("Help articles", "Raka Putra", 23, 30, "Write the three billing articles"),
    ];

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (sender.SelectedItem is null) return;
        bool showsAll = sender.SelectedItem == sender.Items[0];
        var shown = Goals.Where(goal => showsAll || goal.StateAt(Elapsed) != LiteGoalState.OnTrack).ToList();
        Gauge.Format = LiteChartFormat.Percent;
        Gauge.Zones =
        [
            new(Elapsed * LiteGoal.Slack, LiteChartTone.Danger, Words.Behind),
            new(Elapsed, LiteChartTone.Warning, Words.AtRisk),
            new(1, LiteChartTone.Success, Words.OnTrack),
        ];
        Gauge.Value = Goals.Sum(goal => Math.Min(1, goal.Value / goal.Target)) / Math.Max(1, Goals.Count);
        Bullets.Data = shown.Select(Bullet).ToList();
        GoalList.ItemsSource = shown;
        Bullets.Visibility = OwnersBox.Visibility = shown.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        NothingText.Visibility = shown.Count > 0 ? Visibility.Collapsed : Visibility.Visible;
    }

    private LiteBulletItem Bullet(LiteGoal goal) =>
        new(goal.Name, goal.Value, goal.Target, Math.Round(goal.Target * 1.15), [goal.Target * Elapsed * LiteGoal.Slack, goal.Target * Elapsed]);

    /// <summary>Fills the parts of a goal that need the words of the block.</summary>
    private void OnGoal(object sender, RoutedEventArgs e)
    {
        var row = (FrameworkElement)sender;
        var goal = (LiteGoal)row.Tag;
        ((TextBlock)row.FindName("NextText")).Text = string.Format(Words.Next, goal.Next);
        var (name, words) = goal.StateAt(Elapsed) switch
        {
            LiteGoalState.OnTrack => ("OnTrackPill", Words.OnTrack),
            LiteGoalState.AtRisk => ("AtRiskPill", Words.AtRisk),
            _ => ("BehindPill", Words.Behind),
        };
        var pill = (Border)row.FindName(name);
        ((TextBlock)pill.Child).Text = words;
        pill.Visibility = Visibility.Visible;
    }

    /// <summary>Puts the two charts below each other in a narrow window.</summary>
    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        First.Width = isNarrow ? new GridLength(1, GridUnitType.Star) : new GridLength(320);
        Right.Width = isNarrow ? new GridLength(0) : new GridLength(1, GridUnitType.Star);
        Parts.ColumnSpacing = isNarrow ? 0 : 16;
        Grid.SetColumn(Bullets, isNarrow ? 0 : 1);
        Grid.SetRow(Bullets, isNarrow ? 1 : 0);
    }
}
