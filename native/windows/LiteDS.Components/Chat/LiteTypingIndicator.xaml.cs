using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Windows.UI.ViewManagement;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Three dots until the first words of a reply. Replace it with a <see cref="LiteMessage"/> that is <c>Writing</c>.</summary>
public sealed partial class LiteTypingIndicator : UserControl
{
    /// <summary>Starts to move when it shows, unless animations are off in Windows.</summary>
    public LiteTypingIndicator()
    {
        InitializeComponent();
        AutomationProperties.SetName(this, Labels.Typing);
        Loaded += (_, _) =>
        {
            this.Announce(AutomationProperties.GetName(this));
            if (new UISettings().AnimationsEnabled) Pulse.Begin();
        };
        Unloaded += (_, _) => Pulse.Stop();
    }
}
