using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Storage.Streams;
using Windows.System;
using System.Threading.Tasks;
using System.Globalization;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A step of <see cref="LiteCoachmark"/>.</summary>
/// <param name="Target">What it points at.</param>
/// <param name="Title">Two or three words.</param>
/// <param name="Description">What it is for, in one or two sentences.</param>
public sealed record LiteCoachmarkStep(FrameworkElement Target, string Title, string Description);

/// <summary>
/// A short tour of a new screen, in a <see cref="TeachingTip"/>: it points at one thing at a time and says what it is for. Two to
/// four steps are enough. Show it once, and let people start it again from the help.
/// </summary>
public sealed partial class LiteCoachmark : UserControl
{
    /// <summary>Identifies <see cref="Steps"/>.</summary>
    public static readonly DependencyProperty StepsProperty = Property<LiteCoachmark, IReadOnlyList<LiteCoachmarkStep>>(nameof(Steps), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Step"/>.</summary>
    public static readonly DependencyProperty StepProperty = Property<LiteCoachmark, int>(nameof(Step), -1, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly TeachingTip _tip = new() { PreferredPlacement = TeachingTipPlacementMode.Auto };

    /// <summary>Creates it closed. Put it anywhere on the page.</summary>
    public LiteCoachmark()
    {
        _tip.Closed += (_, e) =>
        {
            if (e.Reason != TeachingTipCloseReason.Programmatic) Step = -1;
        };
        _kit = new Kit(this, Update);
        Content = _tip;
        _kit.Update();
    }

    /// <summary>People saw the last step. It does not come when they close the tour before.</summary>
    public event EventHandler? Completed;

    /// <summary>The steps, in order.</summary>
    public IReadOnlyList<LiteCoachmarkStep> Steps { get => (IReadOnlyList<LiteCoachmarkStep>)GetValue(StepsProperty); set => SetValue(StepsProperty, value); }

    /// <summary>The open step from 0, and -1 while the tour is closed.</summary>
    public int Step { get => (int)GetValue(StepProperty); set => SetValue(StepProperty, value); }

    /// <summary>Opens the first step.</summary>
    public void Start() => Step = 0;

    private void Update()
    {
        if (Step < 0 || Step >= Steps.Count)
        {
            _tip.IsOpen = false;
            return;
        }
        var words = NavigationKit.Words;
        var step = Steps[Step];
        bool isLast = Step == Steps.Count - 1;
        _tip.RequestedTheme = ActualTheme;
        _tip.Title = step.Title;
        _tip.Subtitle = step.Description;
        _tip.Target = step.Target;
        step.Target.StartBringIntoView();
        var buttons = Kit.Row(8, Step > 0 ? _kit.Button(words.Back, () => Step--) : null, _kit.Button(isLast ? words.Done : words.Next, () =>
        {
            if (!isLast)
            {
                Step++;
                return;
            }
            Step = -1;
            Completed?.Invoke(this, EventArgs.Empty);
        }, "AccentButtonStyle"));
        var row = Kit.Columns("*,Auto", 16, Steps.Count > 1 ? _kit.Text(words.Counter(Step + 1, Steps.Count), "ChatCaption") : null, buttons);
        row.Margin = new Thickness(0, 12, 0, 0);
        _tip.Content = row;
        _tip.IsOpen = true;
    }
}
