using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How a <see cref="LiteContextMeter"/> looks.</summary>
public enum LiteContextMeterVariant
{
    /// <summary>A ring with a percentage, for the <see cref="LitePromptInput"/>. The amount is in a tooltip.</summary>
    Ring,

    /// <summary>A bar with the amount, for a panel or settings.</summary>
    Bar,
}

/// <summary>How much of the conversation the model can still take in. Turns to a warning at 80%.</summary>
public sealed partial class LiteContextMeter : UserControl
{
    /// <summary>Identifies <see cref="Used"/>.</summary>
    public static readonly DependencyProperty UsedProperty = Property<LiteContextMeter, long>(nameof(Used), 0, c => c.Update());

    /// <summary>Identifies <see cref="Total"/>.</summary>
    public static readonly DependencyProperty TotalProperty = Property<LiteContextMeter, long>(nameof(Total), 0, c => c.Update());

    /// <summary>Identifies <see cref="Variant"/>.</summary>
    public static readonly DependencyProperty VariantProperty =
        Property<LiteContextMeter, LiteContextMeterVariant>(nameof(Variant), LiteContextMeterVariant.Ring, c => c.Update());

    private string _level = "";

    /// <summary>An empty ring.</summary>
    public LiteContextMeter()
    {
        InitializeComponent();
        Update();
    }

    /// <summary>The tokens in use.</summary>
    public long Used { get => (long)GetValue(UsedProperty); set => SetValue(UsedProperty, value); }

    /// <summary>The tokens the model can take.</summary>
    public long Total { get => (long)GetValue(TotalProperty); set => SetValue(TotalProperty, value); }

    /// <summary>A ring or a bar.</summary>
    public LiteContextMeterVariant Variant
    {
        get => (LiteContextMeterVariant)GetValue(VariantProperty);
        set => SetValue(VariantProperty, value);
    }

    private void Update()
    {
        double fraction = Total > 0 ? Math.Clamp((double)Used / Total, 0, 1) : 0;
        string level = fraction >= 1 ? "Full" : fraction >= 0.8 ? "High" : "";
        string note = level switch { "Full" => Labels.ContextFull, "High" => Labels.ContextHigh, _ => "" };
        string amount = Labels.ContextAmount(ShortCount(Used), ShortCount(Total));

        Small.Visibility = Shown(Variant == LiteContextMeterVariant.Ring);
        Large.Visibility = Shown(Variant == LiteContextMeterVariant.Bar);
        Ring.Style = this.Find("ChatRing" + level);
        Bar.Style = this.Find("ChatBar" + level);
        Ring.Value = Bar.Value = fraction * 100;
        Share.Text = Percent(fraction);
        Title.Text = Labels.Context;
        Amount.Text = amount;
        Note.Show(note);
        ToolTipService.SetToolTip(Small, note.Length > 0 ? $"{amount}. {note}" : amount);
        AutomationProperties.SetName(Ring, $"{Labels.Context}, {amount}");
        AutomationProperties.SetName(Bar, Labels.Context);

        if (level != _level && note.Length > 0 && IsLoaded) this.Announce(note);
        _level = level;
    }
}
