using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Automation.Provider;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Components.Primitives;

/// <summary>A button that opens and closes what is under it. Narrator says "expanded" or "collapsed".</summary>
public sealed partial class LiteDisclosureButton : Button
{
    private bool _isExpanded;

    /// <summary>What is under the button shows.</summary>
    public bool IsExpanded
    {
        get => _isExpanded;
        set
        {
            if (_isExpanded == value) return;
            _isExpanded = value;
            FrameworkElementAutomationPeer.FromElement(this)?.RaisePropertyChangedEvent(
                ExpandCollapsePatternIdentifiers.ExpandCollapseStateProperty, State(!value), State(value));
        }
    }

    /// <inheritdoc />
    protected override AutomationPeer OnCreateAutomationPeer() => new Peer(this);

    private static ExpandCollapseState State(bool isExpanded) =>
        isExpanded ? ExpandCollapseState.Expanded : ExpandCollapseState.Collapsed;

    private sealed partial class Peer(LiteDisclosureButton owner) : ButtonAutomationPeer(owner), IExpandCollapseProvider
    {
        public ExpandCollapseState ExpandCollapseState => State(owner.IsExpanded);

        public void Collapse()
        {
            if (owner.IsExpanded) Invoke();
        }

        public void Expand()
        {
            if (!owner.IsExpanded) Invoke();
        }

        protected override object GetPatternCore(PatternInterface patternInterface) =>
            patternInterface == PatternInterface.ExpandCollapse ? this : base.GetPatternCore(patternInterface);
    }
}
