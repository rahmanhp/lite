using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One agent of <see cref="LiteAgentOverviewBlock"/>: what it is for and what it does now.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people call it.</param>
/// <param name="role">What it is for, in one line.</param>
/// <param name="status">Its state.</param>
/// <param name="activity">What it does now, or what it needs.</param>
/// <param name="runs">How often it ran today.</param>
/// <param name="time">How long it usually takes.</param>
/// <param name="glyph">An icon from Segoe Fluent Icons.</param>
public sealed class LiteAgentState(string id, string name, string role, LiteWorkStatus status, string activity, int runs, string time, string glyph = "\uE99A")
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Role { get; } = role;
    public LiteWorkStatus Status { get; } = status;
    public string Activity { get; } = activity;
    public int Runs { get; } = runs;
    public string Time { get; } = time;
    public string Glyph { get; } = glyph;
}

/// <summary>The words of <see cref="LiteAgentOverviewBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAgentOverviewWords
{
    public string Heading { get; set; } = "Agents";
    public string Add { get; set; } = "New agent";
    public string Filter { get; set; } = "Show";
    public string All { get; set; } = "All";
    public string Working { get; set; } = "Working";
    public string NeedsYou { get; set; } = "Needs you";
    public string Idle { get; set; } = "Idle";
    public string None { get; set; } = "No agent is in this state.";
    public string Runs { get; set; } = "Runs today";
    public string Time { get; set; } = "Usual time";
    public string Start { get; set; } = "Start";
    public string Stop { get; set; } = "Stop";
    public string Answer { get; set; } = "Answer";

    /// <summary>{0} is the action and {1} the agent. Narrator reads it for each button.</summary>
    public string Label { get; set; } = "{0}, {1}";
}

/// <summary>Every agent on one screen: what it is for, what it does now, and the one action it needs. Filter by state.</summary>
public sealed partial class LiteAgentOverviewBlock : UserControl
{
    private const double Narrow = 640;
    private static readonly LiteWorkStatus?[] States =
        [null, LiteWorkStatus.Running, LiteWorkStatus.Waiting, LiteWorkStatus.Pending];
    private IReadOnlyList<LiteAgentState> _agents =
    [
        new(
            "inbox",
            "Inbox helper",
            "Sorts new mail and drafts answers",
            LiteWorkStatus.Running,
            "Reading 6 new messages",
            14,
            "40s",
            "\uE715"),
        new(
            "research",
            "Researcher",
            "Finds facts and names the source",
            LiteWorkStatus.Waiting,
            "Which market first: Jakarta or Surabaya?",
            3,
            "5m",
            "\uE721"),
        new(
            "notes",
            "Note taker",
            "Writes a summary after each meeting",
            LiteWorkStatus.Pending,
            "Next: Weekly review, 14:00",
            2,
            "1m",
            "\uE8A5"),
        new(
            "crm",
            "Customer list",
            "Keeps names and companies up to date",
            LiteWorkStatus.Error,
            "Could not sign in to the customer list",
            1,
            "2m",
            "\uE716"),
    ];
    private int _columns = 2;

    public LiteAgentOverviewBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            if (Filter.Items.Count > 0) return;
            foreach (string name in new[] { Words.All, Words.Working, Words.NeedsYou, Words.Idle })
            {
                Filter.Items.Add(new SelectorBarItem { Text = name });
            }
            Filter.SelectedItem = Filter.Items[0];
        };
    }

    /// <summary>The person starts the agent with this id.</summary>
    public event EventHandler<string>? StartClick;

    /// <summary>The person stops the agent with this id.</summary>
    public event EventHandler<string>? StopClick;

    /// <summary>The person wants to answer the agent with this id.</summary>
    public event EventHandler<string>? AnswerClick;
    public event EventHandler? AddClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAgentOverviewWords Words { get; set; } = new();

    /// <summary>The defaults are an example. Give a new list when something changes.</summary>
    public IReadOnlyList<LiteAgentState> Agents
    {
        get => _agents;
        set
        {
            _agents = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        var state = Filter.SelectedItem is { } item ? States[Filter.Items.IndexOf(item)] : null;
        var shown = Agents.Where(agent => state is null || agent.Status == state).ToList();
        Cards.Children.Clear();
        Cards.RowDefinitions.Clear();
        for (int i = 0; i < shown.Count; i++)
        {
            if (i % _columns == 0) Cards.RowDefinitions.Add(new() { Height = GridLength.Auto });
            var card = Card(shown[i]);
            Grid.SetRow(card, i / _columns);
            Grid.SetColumn(card, i % _columns);
            Cards.Children.Add(card);
        }
        None.Text = shown.Count == 0 ? Words.None : "";
    }

    private LiteAgentCard Card(LiteAgentState agent) => new()
    {
        AgentName = agent.Name,
        Role = agent.Role,
        Status = agent.Status,
        Activity = agent.Activity,
        Glyph = agent.Glyph,
        Facts = [new(Words.Runs, agent.Runs.ToString()), new(Words.Time, agent.Time)],
        Actions = agent.Status switch
        {
            LiteWorkStatus.Running => Action(Words.Stop, agent, () => StopClick?.Invoke(this, agent.Id)),
            LiteWorkStatus.Waiting => Action(Words.Answer, agent, () => AnswerClick?.Invoke(this, agent.Id), "AccentButtonStyle"),
            _ => Action(Words.Start, agent, () => StartClick?.Invoke(this, agent.Id)),
        },
    };

    private Button Action(string text, LiteAgentState agent, Action act, string style = "DefaultButtonStyle")
    {
        var button = new Button { Content = text, Style = (Style)Application.Current.Resources[style] };
        AutomationProperties.SetName(button, string.Format(Words.Label, text, agent.Name));
        button.Click += (_, _) => act();
        return button;
    }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        int columns = e.NewSize.Width < Narrow ? 1 : 2;
        if (columns == Cards.ColumnDefinitions.Count) return;
        _columns = columns;
        Cards.ColumnDefinitions.Clear();
        for (int i = 0; i < columns; i++) Cards.ColumnDefinitions.Add(new());
        Update();
    }

    private void OnFilter(SelectorBar sender, SelectorBarSelectionChangedEventArgs args) => Update();

    private void OnAdd(object sender, RoutedEventArgs e) => AddClick?.Invoke(this, EventArgs.Empty);
}
