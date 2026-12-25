using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Shapes;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A small fact under a <see cref="LiteAgentCard"/>, such as the model, the time or the cost.</summary>
/// <param name="Label">What it is.</param>
/// <param name="Value">Its value.</param>
public sealed record LiteAgentFact(string Label, string Value);

/// <summary>One agent: who it is, what it is for and what it does now. The state is always written in words.</summary>
public sealed partial class LiteAgentCard : UserControl
{
    /// <summary>Identifies <see cref="AgentName"/>.</summary>
    public static readonly DependencyProperty AgentNameProperty = Property<LiteAgentCard, string>(nameof(AgentName), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Role"/>.</summary>
    public static readonly DependencyProperty RoleProperty = Property<LiteAgentCard, string>(nameof(Role), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty = Property<LiteAgentCard, LiteWorkStatus>(nameof(Status), LiteWorkStatus.Pending, c => c.OnStatusChanged());

    /// <summary>Identifies <see cref="Activity"/>.</summary>
    public static readonly DependencyProperty ActivityProperty = Property<LiteAgentCard, string>(nameof(Activity), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Tools"/>.</summary>
    public static readonly DependencyProperty ToolsProperty = Property<LiteAgentCard, IReadOnlyList<string>>(nameof(Tools), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Facts"/>.</summary>
    public static readonly DependencyProperty FactsProperty = Property<LiteAgentCard, IReadOnlyList<LiteAgentFact>>(nameof(Facts), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Glyph"/>.</summary>
    public static readonly DependencyProperty GlyphProperty = Property<LiteAgentCard, string>(nameof(Glyph), "\uE99A", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Actions"/>.</summary>
    public static readonly DependencyProperty ActionsProperty = Property<LiteAgentCard, FrameworkElement>(nameof(Actions), null, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates a card without a name.</summary>
    public LiteAgentCard()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The name of the agent.</summary>
    public string AgentName { get => (string)GetValue(AgentNameProperty); set => SetValue(AgentNameProperty, value); }

    /// <summary>What this agent is for, in one line.</summary>
    public string? Role { get => (string?)GetValue(RoleProperty); set => SetValue(RoleProperty, value); }

    /// <summary>Its state, in words and a color.</summary>
    public LiteWorkStatus Status { get => (LiteWorkStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>What it does right now, or what came out.</summary>
    public string? Activity { get => (string?)GetValue(ActivityProperty); set => SetValue(ActivityProperty, value); }

    /// <summary>The tools it can use.</summary>
    public IReadOnlyList<string> Tools { get => (IReadOnlyList<string>)GetValue(ToolsProperty); set => SetValue(ToolsProperty, value); }

    /// <summary>Small facts at the bottom.</summary>
    public IReadOnlyList<LiteAgentFact> Facts { get => (IReadOnlyList<LiteAgentFact>)GetValue(FactsProperty); set => SetValue(FactsProperty, value); }

    /// <summary>An icon from Segoe Fluent Icons.</summary>
    public string Glyph { get => (string)GetValue(GlyphProperty); set => SetValue(GlyphProperty, value); }

    /// <summary>Buttons at the bottom right, such as Open or Stop.</summary>
    public FrameworkElement? Actions { get => (FrameworkElement?)GetValue(ActionsProperty); set => SetValue(ActionsProperty, value); }

    private string Word => Status switch
    {
        LiteWorkStatus.Pending => Kit.Words.Idle,
        LiteWorkStatus.Skipped => Kit.Words.Stopped,
        _ => Kit.Words.For(Status),
    };

    private void OnStatusChanged()
    {
        _kit.Changed();
        this.Announce(Kit.Join(AgentName, Word));
    }

    private void Update()
    {
        var name = Kit.Column(0, _kit.Heading(AgentName), string.IsNullOrEmpty(Role) ? null : _kit.Text(Role, "ChatCaption"));
        name.VerticalAlignment = VerticalAlignment.Center;
        TextBlock? activity = null;
        if (!string.IsNullOrEmpty(Activity))
        {
            activity = _kit.Text(Activity, "ChatText", Status == LiteWorkStatus.Error ? "LiteDanger" : "LiteFgMuted");
            if (Status == LiteWorkStatus.Running) Kit.Pulse(activity);
        }
        var tools = Tools.Count == 0 ? null : Kit.Say(Kit.Wrap(Tools.Select(Tool)), $"{Kit.Words.Tools}: {string.Join(", ", Tools)}");
        bool hasFooter = Facts.Count > 0 || Actions is not null;
        Content = _kit.Card(Kit.Column(12,
            Kit.Columns("Auto,*,Auto", 12, _kit.Tile(Glyph, color: "LiteFg"), name, State()), activity, tools,
            hasFooter ? _kit.Line() : null, hasFooter ? Footer() : null));
    }

    private Border Tool(string tool) => new()
    {
        Background = _kit.Brush("LiteMuted"),
        CornerRadius = new CornerRadius(4),
        Padding = new Thickness(8, 2, 8, 2),
        Child = _kit.Text(tool, "ChatCaption"),
    };

    private Border State()
    {
        var (text, background) = Status switch
        {
            LiteWorkStatus.Running => ("LiteLink", "LitePrimarySubtle"),
            LiteWorkStatus.Waiting => ("LiteWarning", "LiteWarningSubtle"),
            LiteWorkStatus.Done => ("LiteSuccess", "LiteSuccessSubtle"),
            LiteWorkStatus.Error => ("LiteDanger", "LiteDangerSubtle"),
            _ => ("LiteFgMuted", "LiteMuted"),
        };
        var dot = new Ellipse { Width = 6, Height = 6, Fill = _kit.Brush(text), VerticalAlignment = VerticalAlignment.Center };
        if (Status == LiteWorkStatus.Running) Kit.Pulse(dot);
        var word = _kit.Text(Word, "ChatCaption", text);
        word.FontWeight = FontWeights.SemiBold;
        var pill = _kit.Pill(Kit.Row(6, dot, word), background);
        pill.VerticalAlignment = VerticalAlignment.Top;
        return pill;
    }

    private Grid Footer()
    {
        var facts = Kit.Row(20);
        foreach (var fact in Facts) facts.Children.Add(Kit.Column(2, _kit.Text(fact.Label, "ChatCaption"), Value(fact.Value)));
        return Kit.Columns("*,Auto", 12, facts, Actions is null ? null : _kit.Host(Actions));
    }

    private TextBlock Value(string value)
    {
        var text = _kit.Text(value, "ChatCaption", "LiteFg");
        text.FontWeight = FontWeights.SemiBold;
        return text;
    }
}
