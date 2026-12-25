using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Something the agent of <see cref="LiteAgentSetupBlock"/> may use.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people read.</param>
/// <param name="details">What the agent can do with it.</param>
/// <param name="isOn">The agent may use it.</param>
public sealed class LiteAgentTool(string id, string name, string details, bool isOn = false)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public bool IsOn { get; set; } = isOn;
}

/// <summary>What people filled in on <see cref="LiteAgentSetupBlock"/>.</summary>
public sealed class LiteAgentDraftEventArgs : EventArgs
{
    public string Name { get; init; } = "";
    public string Task { get; init; } = "";
    public string Model { get; init; } = "";
    public IReadOnlyList<string> ToolIds { get; init; } = [];

    /// <summary>The most steps in one run.</summary>
    public int Steps { get; init; }

    /// <summary>The most money for a month.</summary>
    public double Budget { get; init; }
    public IReadOnlyList<string> ApproverIds { get; init; } = [];
}

/// <summary>The words of <see cref="LiteAgentSetupBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAgentSetupWords
{
    public string Heading { get; set; } = "New agent";
    public string Lead { get; set; } = "Say what it is for, what it may do and when it has to ask.";
    public string Name { get; set; } = "Name";
    public string NameValue { get; set; } = "Inbox helper";
    public string Task { get; set; } = "What should it do?";
    public string TaskValue { get; set; } =
        "Read new mail every morning. Sort it by customer, and draft an answer to simple questions.";
    public string Model { get; set; } = "Model";
    public IReadOnlyList<string> Models { get; set; } = ["Fast, for simple work", "Deep, thinks longer"];
    public string Tools { get; set; } = "Tools";
    public string ToolsLead { get; set; } = "It can only use what you turn on.";
    public IReadOnlyList<LiteAgentTool> ToolList { get; set; } =
    [
        new("mail", "Mail", "Read messages and write drafts", isOn: true),
        new("calendar", "Calendar", "See when you are free", isOn: true),
        new("send", "Send mail", "Answer without asking you"),
    ];
    public string Limits { get; set; } = "Limits";
    public string LimitsLead { get; set; } = "It stops and asks when it reaches one.";
    public string Steps { get; set; } = "Steps in one run";
    public string Budget { get; set; } = "Budget for a month";

    /// <summary>The three letters of the currency.</summary>
    public string Currency { get; set; } = "USD";
    public string Approvers { get; set; } = "Who can say yes";
    public string ApproversHint { get; set; } = "They get a message when the agent needs an answer.";
    public IReadOnlyList<LitePerson> People { get; set; } =
        [new("ana", "Ana Putri", "Design"), new("bima", "Bima Surya", "Finance"), new("dina", "Dina Kusuma", "Support")];
    public string Test { get; set; } = "Try it first";
    public string Create { get; set; } = "Create agent";
}

/// <summary>A new agent in three parts: its job, the tools it may use, and the limits where it stops and asks a person.</summary>
public sealed partial class LiteAgentSetupBlock : UserControl
{
    private bool _isFilled;

    public LiteAgentSetupBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            if (_isFilled) return;
            _isFilled = true;
            NameBox.Text = Words.NameValue;
            TaskBox.Text = Words.TaskValue;
            Model.SelectedIndex = 0;
            Approvers.Selection = [.. Words.People.Take(1)];
        };
    }

    /// <summary>The person creates the agent.</summary>
    public event EventHandler<LiteAgentDraftEventArgs>? CreateClick;

    /// <summary>The person wants to try the agent before it is created.</summary>
    public event EventHandler<LiteAgentDraftEventArgs>? TestClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAgentSetupWords Words { get; set; } = new();

    private LiteAgentDraftEventArgs Draft() => new()
    {
        Name = NameBox.Text.Trim(),
        Task = TaskBox.Text.Trim(),
        Model = Words.Models[Model.SelectedIndex],
        ToolIds = [.. Words.ToolList.Where(tool => tool.IsOn).Select(tool => tool.Id)],
        Steps = (int)Steps.Value,
        Budget = Budget.Value,
        ApproverIds = [.. Approvers.Selection.Select(person => person.Id)],
    };

    private void Update() => TestButton.IsEnabled = CreateButton.IsEnabled =
        NameBox.Text.Trim().Length > 0 && TaskBox.Text.Trim().Length > 0 && !double.IsNaN(Steps.Value) && !double.IsNaN(Budget.Value);

    private void OnText(object sender, TextChangedEventArgs e) => Update();

    private void OnNumber(NumberBox sender, NumberBoxValueChangedEventArgs args)
    {
        if (IsLoaded) Update();
    }

    private void OnTest(object sender, RoutedEventArgs e) => TestClick?.Invoke(this, Draft());

    private void OnCreate(object sender, RoutedEventArgs e) => CreateClick?.Invoke(this, Draft());
}
