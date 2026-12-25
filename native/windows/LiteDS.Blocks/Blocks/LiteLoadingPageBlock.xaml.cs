using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Windows.UI.ViewManagement;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteLoadingPageBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteLoadingPageWords
{
    public string Status { get; set; } = "Loading your projects";
}

/// <summary>
/// The shape of the page while it loads, so nothing jumps when the content arrives. Narrator hears one line. The shapes stay
/// still when animations are off in Windows.
/// </summary>
public sealed partial class LiteLoadingPageBlock : UserControl
{
    public LiteLoadingPageBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            AutomationProperties.SetName(this, Words.Status);
            var peer = FrameworkElementAutomationPeer.CreatePeerForElement(this);
            peer?.RaiseNotificationEvent(
                AutomationNotificationKind.Other, AutomationNotificationProcessing.ImportantMostRecent, Words.Status, "LiteLoading");
            if (new UISettings().AnimationsEnabled) Pulse.Begin();
        };
        Unloaded += (_, _) => Pulse.Stop();
    }

    /// <summary>Set it before the block is shown.</summary>
    public LiteLoadingPageWords Words { get; set; } = new();
}
