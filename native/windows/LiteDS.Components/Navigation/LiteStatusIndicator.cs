using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A dot with a word that says how something is doing. The word always says the state, so nobody has to know the color.</summary>
public sealed partial class LiteStatusIndicator : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteStatusIndicator, string>(nameof(Text), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Tone"/>.</summary>
    public static readonly DependencyProperty ToneProperty = Property<LiteStatusIndicator, LiteDataTone>(nameof(Tone), LiteDataTone.Neutral, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Pulses"/>.</summary>
    public static readonly DependencyProperty PulsesProperty = Property<LiteStatusIndicator, bool>(nameof(Pulses), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="HidesLabel"/>.</summary>
    public static readonly DependencyProperty HidesLabelProperty = Property<LiteStatusIndicator, bool>(nameof(HidesLabel), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsSmall"/>.</summary>
    public static readonly DependencyProperty IsSmallProperty = Property<LiteStatusIndicator, bool>(nameof(IsSmall), false, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates it without a word.</summary>
    public LiteStatusIndicator()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The state, such as Online. With <see cref="HidesLabel"/> only Narrator and the tooltip say it.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>Green for fine, amber for a warning, red for trouble, blue for news.</summary>
    public LiteDataTone Tone { get => (LiteDataTone)GetValue(ToneProperty); set => SetValue(ToneProperty, value); }

    /// <summary>For something live. It stays still when people turned animations off.</summary>
    public bool Pulses { get => (bool)GetValue(PulsesProperty); set => SetValue(PulsesProperty, value); }

    /// <summary>Shows only the dot.</summary>
    public bool HidesLabel { get => (bool)GetValue(HidesLabelProperty); set => SetValue(HidesLabelProperty, value); }

    /// <summary>A smaller dot and text, for tables.</summary>
    public bool IsSmall { get => (bool)GetValue(IsSmallProperty); set => SetValue(IsSmallProperty, value); }

    private void Update()
    {
        double size = IsSmall ? 6 : 8;
        var brush = _kit.Brush(Tone.Solid());
        var dot = new Grid { Width = size, Height = size, VerticalAlignment = VerticalAlignment.Center };
        if (Pulses && Kit.Moves)
        {
            var wave = new Ellipse { Fill = brush, RenderTransformOrigin = new Point(0.5, 0.5), Opacity = 0.5 };
            var grow = new ScaleTransform();
            wave.RenderTransform = grow;
            foreach (string side in new[] { "ScaleX", "ScaleY" }) Kit.Animate(wave, grow, side, new DoubleAnimation { From = 1, To = 2.4, Duration = TimeSpan.FromMilliseconds(1500) });
            dot.Children.Add(Kit.Animate(wave, wave, "Opacity", new DoubleAnimation { From = 0.5, To = 0, Duration = TimeSpan.FromMilliseconds(1500) }));
        }
        // Neutral is an open ring, for off or away.
        dot.Children.Add(Tone == LiteDataTone.Neutral ? new Ellipse { Stroke = brush, StrokeThickness = 2 } : new Ellipse { Fill = brush });
        if (HidesLabel) ToolTipService.SetToolTip(dot, Text);
        Content = Kit.Say(Kit.Row(8, dot, HidesLabel ? null : _kit.Text(Text, IsSmall ? "ChatCaption" : "ChatText", oneLine: true)), Text);
        AutomationProperties.SetName(this, Text);
    }
}
