using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One step of the run in <see cref="LiteRunTraceBlock"/>.</summary>
/// <param name="agent">The id of the agent that did it.</param>
/// <param name="span">What it was and how long it took.</param>
public sealed class LiteTraceStep(string agent, LiteRunSpan span)
{
    public string Agent { get; } = agent;
    public LiteRunSpan Span { get; } = span;
}

/// <summary>The words of <see cref="LiteRunTraceBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteRunTraceWords
{
    public string Heading { get; set; } = "Weekly sales report";
    public string Time { get; set; } = "Today, 9:00";
    public string Status { get; set; } = "Done, 1 step failed";
    public string Again { get; set; } = "Run again";
    public IReadOnlyList<LiteAgentFact> Facts { get; set; } =
        [new("Time", "24s"), new("Steps", "7"), new("Tokens", "18,240"), new("Cost", "$0.06")];
    public string AgentsHeading { get; set; } = "Agents";
    public string StepsHeading { get; set; } = "Steps";
    public IReadOnlyList<LiteAgentNode> Agents { get; set; } =
    [
        new("lead", "Report writer", LiteWorkStatus.Done, Time: "24s")
        {
            Children =
            [
                new("data", "Data reader", LiteWorkStatus.Done, Time: "9s"),
                new("chart", "Chart maker", LiteWorkStatus.Error, Time: "5s"),
            ],
        },
    ];
    public IReadOnlyList<LiteTraceStep> Steps { get; set; } =
    [
        new("lead", new("plan", "Plan the report", 0, 2.6, LiteRunKind.Model, Details: "1,120 tokens in, 340 out")),
        new("data", new("data", "Data reader", 2.6, 11.8, LiteRunKind.Agent, Details: "Started by Report writer")),
        new("data", new("query", "Read the sales table", 3.1, 9.4, Depth: 1, Details: "4,812 rows from 14 to 20 December")),
        new("data", new("sum", "Add up by city", 9.4, 11.8, LiteRunKind.Model, Depth: 1, Details: "6,300 tokens in, 210 out")),
        new("chart", new("chart", "Chart maker", 11.8, 16.5, LiteRunKind.Agent, Details: "Started by Report writer")),
        new(
            "chart",
            new(
                "draw",
                "Draw the chart",
                12.3,
                16.5,
                Depth: 1,
                HasFailed: true,
                Details: "The image service did not answer within 4 seconds")),
        new(
            "lead",
            new(
                "write",
                "Write the report",
                16.5,
                24,
                LiteRunKind.Model,
                Details: "8,900 tokens in, 1,370 out. A table took the place of the chart.")),
    ];
}

/// <summary>
/// One finished run, step by step: which agent did what, how long it took and what failed. Choose an agent to see only its steps
/// and those of the agents it started.
/// </summary>
public sealed partial class LiteRunTraceBlock : UserControl
{
    private const double Narrow = 640;

    public LiteRunTraceBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            Facts.ItemsSource = Words.Facts;
            Tree.Agents = Words.Agents;
            SelectedId ??= Words.Agents.FirstOrDefault()?.Id;
            Update();
        };
    }

    public event EventHandler? RunAgainClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteRunTraceWords Words { get; set; } = new();

    /// <summary>The agent whose steps show, with those of the agents it started. The first one at the start.</summary>
    public string? SelectedId
    {
        get => Tree.SelectedId;
        set
        {
            Tree.SelectedId = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        var ids = Ids(Words.Agents, SelectedId, isInside: false).ToHashSet();
        Timeline.Spans = Words.Steps.Where(step => ids.Contains(step.Agent)).Select(step => step.Span).ToList();
    }

    /// <summary>The ids of the chosen agent and of every agent it started.</summary>
    private static IEnumerable<string> Ids(IReadOnlyList<LiteAgentNode> agents, string? id, bool isInside)
    {
        foreach (var agent in agents)
        {
            bool isShown = isInside || agent.Id == id;
            if (isShown) yield return agent.Id;
            foreach (string deeper in Ids(agent.Children, id, isShown)) yield return deeper;
        }
    }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        First.Width = isNarrow ? new GridLength(1, GridUnitType.Star) : new GridLength(256);
        Second.Width = isNarrow ? new GridLength(0) : new GridLength(1, GridUnitType.Star);
        Grid.SetColumn(Steps, isNarrow ? 0 : 1);
        Grid.SetRow(Steps, isNarrow ? 1 : 0);
    }

    private void OnAgent(object? sender, EventArgs e) => Update();

    private void OnRunAgain(object sender, RoutedEventArgs e) => RunAgainClick?.Invoke(this, EventArgs.Empty);
}
