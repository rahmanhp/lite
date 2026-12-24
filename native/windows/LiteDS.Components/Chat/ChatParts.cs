using System;
using System.Globalization;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Windows.Foundation;

namespace LiteDS.Components;

/// <summary>What the AI chat controls share.</summary>
internal static class ChatParts
{
    public static LiteChatLabels Labels => LiteChatLabels.Current;

    /// <summary>A dependency property that calls <paramref name="changed"/> with its control after a change.</summary>
    public static DependencyProperty Property<TOwner, TValue>(string name, TValue? initial, Action<TOwner> changed)
        where TOwner : DependencyObject =>
        DependencyProperty.Register(name, typeof(TValue), typeof(TOwner), new PropertyMetadata(initial, (d, _) => changed((TOwner)d)));

    public static Visibility Shown(bool isShown) => isShown ? Visibility.Visible : Visibility.Collapsed;

    public static Style Find(this FrameworkElement control, string key) => (Style)control.Resources[key];

    /// <summary>Sets the text and hides the block when there is none.</summary>
    public static void Show(this TextBlock block, string? text)
    {
        block.Text = text ?? "";
        block.Visibility = Shown(!string.IsNullOrEmpty(text));
    }

    /// <summary>Names a button that has only an icon, for Narrator and as a tooltip.</summary>
    public static void Describe(this Control button, string name)
    {
        AutomationProperties.SetName(button, name);
        ToolTipService.SetToolTip(button, name);
    }

    /// <summary>Narrator reads the text without moving its focus.</summary>
    public static void Announce(this UIElement element, string text)
    {
        var peer = FrameworkElementAutomationPeer.FromElement(element) ?? FrameworkElementAutomationPeer.CreatePeerForElement(element);
        peer?.RaiseNotificationEvent(
            AutomationNotificationKind.Other, AutomationNotificationProcessing.ImportantMostRecent, text, "LiteChat");
    }

    public static string Percent(double fraction) => Math.Clamp(fraction, 0, 1).ToString("P0", CultureInfo.CurrentCulture);

    /// <summary>64000 as "64K" and 1200000 as "1.2M".</summary>
    public static string ShortCount(long count) => count switch
    {
        >= 1_000_000 => (count / 1_000_000d).ToString("0.#", CultureInfo.CurrentCulture) + "M",
        >= 1_000 => (count / 1_000d).ToString("0.#", CultureInfo.CurrentCulture) + "K",
        _ => count.ToString(CultureInfo.CurrentCulture),
    };

    public static string FileSize(long bytes) => bytes switch
    {
        >= 1_000_000 => (bytes / 1_000_000d).ToString("0.#", CultureInfo.CurrentCulture) + " MB",
        >= 1_000 => (bytes / 1_000d).ToString("0", CultureInfo.CurrentCulture) + " KB",
        _ => bytes.ToString(CultureInfo.CurrentCulture) + " B",
    };
}

/// <summary>The first letter of a source in a circle.</summary>
internal static class ChatLetter
{
    public static Border Create(FrameworkElement owner, string name, int index, double size, double ring = 0)
    {
        var letter = new TextBlock
        {
            Text = name.Length > 0 ? StringInfo.GetNextTextElement(name).ToUpper(CultureInfo.CurrentCulture) : "",
            FontSize = size / 2,
            Style = owner.Find($"ChatLetterText{index % 3}"),
        };
        // The number and the title say it all to Narrator.
        AutomationProperties.SetAccessibilityView(letter, AccessibilityView.Raw);
        return new Border
        {
            Width = size + ring * 2,
            Height = size + ring * 2,
            BorderThickness = new Thickness(ring),
            Style = owner.Find($"ChatLetter{index % 3}"),
            VerticalAlignment = VerticalAlignment.Center,
            Child = letter,
        };
    }
}

/// <summary>Puts elements next to each other and starts a new line when the width runs out.</summary>
internal sealed partial class ChatWrapPanel : Panel
{
    private const double Gap = 8;

    protected override Size MeasureOverride(Size available) => Walk(available.Width, child => child.Measure(available), null);

    protected override Size ArrangeOverride(Size final)
    {
        Walk(final.Width, null, (child, place) => child.Arrange(place));
        return final;
    }

    private Size Walk(double limit, Action<UIElement>? measure, Action<UIElement, Rect>? arrange)
    {
        double x = 0, y = 0, line = 0, widest = 0;
        foreach (var child in Children)
        {
            measure?.Invoke(child);
            var size = child.DesiredSize;
            if (x > 0 && x + size.Width > limit)
            {
                x = 0;
                y += line + Gap;
                line = 0;
            }
            arrange?.Invoke(child, new Rect(x, y, size.Width, size.Height));
            widest = Math.Max(widest, x + size.Width);
            x += size.Width + Gap;
            line = Math.Max(line, size.Height);
        }
        return new Size(widest, y + line);
    }
}
