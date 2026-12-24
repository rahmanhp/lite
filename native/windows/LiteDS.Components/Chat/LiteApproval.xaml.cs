using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>The answer to a <see cref="LiteApproval"/>.</summary>
public enum LiteApprovalStatus
{
    /// <summary>The assistant stops until there is an answer.</summary>
    Waiting,

    /// <summary>The person said yes.</summary>
    Approved,

    /// <summary>The person said no.</summary>
    Denied,
}

/// <summary>How far a yes goes.</summary>
public enum LiteApprovalScope
{
    /// <summary>This time only.</summary>
    Once,

    /// <summary>From now on.</summary>
    Always,
}

/// <summary>
/// Asks for a yes before the assistant does something that matters. The buttons go away once <see cref="Status"/> has the
/// answer.
/// </summary>
public sealed partial class LiteApproval : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteApproval, string>(nameof(Title), "", c => c.Update());

    /// <summary>Identifies <see cref="Details"/>.</summary>
    public static readonly DependencyProperty DetailsProperty = Property<LiteApproval, string>(nameof(Details), "", c => c.Update());

    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty =
        Property<LiteApproval, LiteApprovalStatus>(nameof(Status), LiteApprovalStatus.Waiting, c => c.Update());

    /// <summary>Identifies <see cref="Result"/>.</summary>
    public static readonly DependencyProperty ResultProperty = Property<LiteApproval, string>(nameof(Result), "", c => c.Update());

    /// <summary>Identifies <see cref="AllowsAlways"/>.</summary>
    public static readonly DependencyProperty AllowsAlwaysProperty = Property<LiteApproval, bool>(nameof(AllowsAlways), true, c => c.Update());

    /// <summary>Waits for an answer.</summary>
    public LiteApproval()
    {
        InitializeComponent();
        Update();
        Loaded += (_, _) =>
        {
            if (Status == LiteApprovalStatus.Waiting) this.Announce($"{Title}, {Details}");
        };
    }

    /// <summary>The person said yes. The argument says how far it goes.</summary>
    public event EventHandler<LiteApprovalScope>? Allowed;

    /// <summary>The person said no.</summary>
    public event EventHandler? Denied;

    /// <summary>The action as a short question, such as "Send this email?".</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>Who or what it touches, and if it can be undone.</summary>
    public string Details { get => (string)GetValue(DetailsProperty); set => SetValue(DetailsProperty, value); }

    /// <summary>The answer. Set it in <see cref="Allowed"/> and <see cref="Denied"/>.</summary>
    public LiteApprovalStatus Status { get => (LiteApprovalStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>What was chosen, such as "Allowed once, at 9:41".</summary>
    public string Result { get => (string)GetValue(ResultProperty); set => SetValue(ResultProperty, value); }

    /// <summary>False for actions that need a yes every time, such as a payment.</summary>
    public bool AllowsAlways { get => (bool)GetValue(AllowsAlwaysProperty); set => SetValue(AllowsAlwaysProperty, value); }

    private void Update()
    {
        bool waiting = Status == LiteApprovalStatus.Waiting, yes = Status == LiteApprovalStatus.Approved;
        Question.Text = Title;
        Info.Show(waiting ? Details : Result.Length > 0 ? Result : yes ? Labels.Allowed : Labels.NotAllowed);
        Shield.Visibility = Buttons.Visibility = Shown(waiting);
        Icon.Visibility = Shown(!waiting);
        Icon.Glyph = yes ? "\uE73E" : "\uE711";
        Icon.Style = this.Find(yes ? "ChatIconSuccess" : "ChatIcon");
        Tile.Style = this.Find(waiting ? "ChatTileWarning" : yes ? "ChatTileSuccess" : "ChatTile");
        Once.Content = Labels.AllowOnce;
        Always.Content = Labels.AlwaysAllow;
        Always.Visibility = Shown(AllowsAlways);
        Deny.Content = Labels.DoNotAllow;
    }

    private void OnOnce(object sender, RoutedEventArgs e) => Allowed?.Invoke(this, LiteApprovalScope.Once);

    private void OnAlways(object sender, RoutedEventArgs e) => Allowed?.Invoke(this, LiteApprovalScope.Always);

    private void OnDeny(object sender, RoutedEventArgs e) => Denied?.Invoke(this, EventArgs.Empty);
}
