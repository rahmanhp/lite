using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Markup;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// What the assistant thinks before it replies. The steps close by themselves when it is done, unless people opened them.
/// </summary>
[ContentProperty(Name = nameof(Body))]
public sealed partial class LiteReasoning : UserControl
{
    /// <summary>Identifies <see cref="IsThinking"/>.</summary>
    public static readonly DependencyProperty IsThinkingProperty =
        Property<LiteReasoning, bool>(nameof(IsThinking), false, c => c.OnThinking());

    /// <summary>Identifies <see cref="Seconds"/>.</summary>
    public static readonly DependencyProperty SecondsProperty = Property<LiteReasoning, int>(nameof(Seconds), 0, c => c.Update());

    /// <summary>Identifies <see cref="Body"/>.</summary>
    public static readonly DependencyProperty BodyProperty = Property<LiteReasoning, object>(nameof(Body), null, c => c.Update());

    private bool _chosen, _byItself;

    /// <summary>Closed.</summary>
    public LiteReasoning()
    {
        InitializeComponent();
        Update();
    }

    /// <summary>True until the thinking is done.</summary>
    public bool IsThinking { get => (bool)GetValue(IsThinkingProperty); set => SetValue(IsThinkingProperty, value); }

    /// <summary>How long it took, for the label once it is done. 0 when you don't know.</summary>
    public int Seconds { get => (int)GetValue(SecondsProperty); set => SetValue(SecondsProperty, value); }

    /// <summary>A clear summary of the thinking: a text, or a StackPanel with one TextBlock per step.</summary>
    public object? Body { get => GetValue(BodyProperty); set => SetValue(BodyProperty, value); }

    /// <summary>The steps are open.</summary>
    public bool IsOpen
    {
        get => Steps.IsExpanded;
        set
        {
            _byItself = Steps.IsExpanded != value;
            Steps.IsExpanded = value;
        }
    }

    private void OnThinking()
    {
        Update();
        if (IsThinking) return;
        this.Announce(Title.Text);
        if (!_chosen) IsOpen = false;
    }

    private void Update()
    {
        Ring.IsActive = IsThinking;
        Ring.Visibility = Shown(IsThinking);
        Brain.Visibility = Shown(!IsThinking);
        Title.Text = IsThinking ? Labels.Thinking : Seconds > 0 ? Labels.ThoughtFor(Seconds) : Labels.Thought;
        AutomationProperties.SetName(Steps, Title.Text);
        Slot.Content = Body;
    }

    private void OnExpanding(Expander sender, ExpanderExpandingEventArgs args) => Moved();

    private void OnCollapsed(Expander sender, ExpanderCollapsedEventArgs args) => Moved();

    private void Moved()
    {
        if (!_byItself) _chosen = true;
        _byItself = false;
    }
}
