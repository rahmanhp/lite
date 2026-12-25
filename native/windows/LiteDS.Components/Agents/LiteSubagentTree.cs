using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One agent of a <see cref="LiteSubagentTree"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Name">What people see.</param>
/// <param name="Status">Its state.</param>
/// <param name="Task">What it was asked to do, or what it does now.</param>
/// <param name="Time">How long it has been running, such as "1m 12s".</param>
public sealed record LiteAgentNode(string Id, string Name, LiteWorkStatus Status = LiteWorkStatus.Pending, string? Task = null, string? Time = null)
{
    /// <summary>The agents it started.</summary>
    public IReadOnlyList<LiteAgentNode> Children { get; init; } = [];
}

/// <summary>
/// An agent and the agents it started, as a tree. Lines join each agent to its parent; the state, the task and the time are on
/// one row.
/// </summary>
public sealed partial class LiteSubagentTree : UserControl
{
    /// <summary>Identifies <see cref="Agents"/>.</summary>
    public static readonly DependencyProperty AgentsProperty = Property<LiteSubagentTree, IReadOnlyList<LiteAgentNode>>(nameof(Agents), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanSelect"/>.</summary>
    public static readonly DependencyProperty CanSelectProperty = Property<LiteSubagentTree, bool>(nameof(CanSelect), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="SelectedId"/>.</summary>
    public static readonly DependencyProperty SelectedIdProperty = Property<LiteSubagentTree, string>(nameof(SelectedId), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="ClosedIds"/>.</summary>
    public static readonly DependencyProperty ClosedIdsProperty = Property<LiteSubagentTree, IReadOnlyList<string>>(nameof(ClosedIds), [], c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty tree.</summary>
    public LiteSubagentTree()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person chose another agent. <see cref="SelectedId"/> has the new value.</summary>
    public event EventHandler? SelectedIdChanged;

    /// <summary>The agents at the top.</summary>
    public IReadOnlyList<LiteAgentNode> Agents { get => (IReadOnlyList<LiteAgentNode>)GetValue(AgentsProperty); set => SetValue(AgentsProperty, value); }

    /// <summary>Makes the rows buttons.</summary>
    public bool CanSelect { get => (bool)GetValue(CanSelectProperty); set => SetValue(CanSelectProperty, value); }

    /// <summary>The agent that is shown elsewhere on the page.</summary>
    public string? SelectedId { get => (string?)GetValue(SelectedIdProperty); set => SetValue(SelectedIdProperty, value); }

    /// <summary>The agents whose own agents are hidden. All others are open.</summary>
    public IReadOnlyList<string> ClosedIds { get => (IReadOnlyList<string>)GetValue(ClosedIdsProperty); set => SetValue(ClosedIdsProperty, value); }

    private void Update()
    {
        var rows = new StackPanel();
        Add(rows, Agents, []);
        Content = Kit.Say(_kit.Card(rows, 8), Kit.Words.Agents);
    }

    /// <param name="rows">Where the rows go.</param>
    /// <param name="agents">Agents with the same parent.</param>
    /// <param name="lines">For each level above, if the line of that level goes on below. Null at the top.</param>
    /// <param name="depth">0 at the top.</param>
    private void Add(StackPanel rows, IReadOnlyList<LiteAgentNode> agents, bool[] lines, int depth = 0)
    {
        for (int i = 0; i < agents.Count; i++)
        {
            bool[] own = depth == 0 ? [] : [.. lines, i < agents.Count - 1];
            rows.Children.Add(Row(agents[i], own));
            if (!ClosedIds.Contains(agents[i].Id)) Add(rows, agents[i].Children, own, depth + 1);
        }
    }

    private Grid Row(LiteAgentNode agent, bool[] lines)
    {
        bool isOpen = !ClosedIds.Contains(agent.Id), isSelected = SelectedId == agent.Id, hasChildren = agent.Children.Count > 0;
        var chat = LiteChatLabels.Current;
        var text = Kit.Column(0, _kit.Text(agent.Name, "ChatStrong", oneLine: true), string.IsNullOrEmpty(agent.Task) ? null : _kit.Text(agent.Task, "ChatCaption", oneLine: true));
        var content = Kit.Columns("Auto,*,Auto", 12, _kit.Mark(agent.Status), text, _kit.Text(agent.Time, "ChatCaption"));
        string name = Kit.Join(agent.Name, Kit.Words.For(agent.Status), agent.Task, agent.Time);
        FrameworkElement main = CanSelect
            ? _kit.RowButton(content, name, () => Select(agent.Id))
            : Kit.Say(new Border { Padding = new Thickness(8, 6, 8, 6), Child = content }, name);
        Button? toggle = null;
        if (hasChildren)
        {
            toggle = _kit.Disclosure(_kit.Chevron(isOpen), agent.Name, isOpen, () => ClosedIds = isOpen ? [.. ClosedIds, agent.Id] : ClosedIds.Where(id => id != agent.Id).ToList());
            toggle.Width = 32;
            toggle.VerticalAlignment = VerticalAlignment.Center;
        }
        var body = new Border
        {
            CornerRadius = new CornerRadius(4),
            Background = isSelected ? _kit.Brush("LiteMuted") : null,
            Child = Kit.Columns("*,Auto", 0, main, toggle),
        };
        var row = Kit.Columns(string.Concat(Enumerable.Repeat("24,", lines.Length)) + "*", 0, [.. lines.Select((goesOn, i) => Lines(goesOn, i == lines.Length - 1)), body]);
        row.MinHeight = 40;
        return row;
    }

    /// <summary>The line of one level: down to this row and to the right, or past it.</summary>
    private Grid Lines(bool goesOn, bool isOwn)
    {
        Border Line() => new() { Width = 1, Background = _kit.Brush("LiteLineStrong") };
        var grid = Kit.Rows("*,*", goesOn || isOwn ? Line() : null, goesOn ? Line() : null);
        if (isOwn)
        {
            grid.Children.Add(new Border { Height = 1, Width = 12, Background = _kit.Brush("LiteLineStrong"), HorizontalAlignment = HorizontalAlignment.Right, VerticalAlignment = VerticalAlignment.Bottom });
        }
        return grid;
    }

    private void Select(string id)
    {
        SelectedId = id;
        SelectedIdChanged?.Invoke(this, EventArgs.Empty);
    }
}
