using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;

namespace LiteDS.Components;

/// <summary>
/// A <see cref="SelectorBar"/> that always shows all its items. The one of Windows only makes the items it can see, and it
/// stays at one item when it starts below the edge of a page that scrolls. Use it in XAML: made only in code, Windows does
/// not know which control it is based on and cannot style it.
/// </summary>
public partial class LiteSelectorBar : SelectorBar
{
    /// <summary>Creates it without items.</summary>
    public LiteSelectorBar() => ShowAll(this);

    /// <summary>Makes any bar show all its items.</summary>
    internal static void ShowAll(SelectorBar bar)
    {
        // Loaded can come before the bar has its parts, the first size can not.
        bar.SizeChanged += (_, _) =>
        {
            if (Inside(bar) is { Layout: not ChoiceRow } items) items.Layout = new ChoiceRow();
        };
    }

    private static ItemsView? Inside(DependencyObject parent)
    {
        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(parent); i++)
        {
            var child = VisualTreeHelper.GetChild(parent, i);
            if ((child as ItemsView ?? Inside(child)) is { } found) return found;
        }
        return null;
    }
}

/// <summary>Puts all items next to each other, also the ones outside of the screen.</summary>
internal sealed partial class ChoiceRow : NonVirtualizingLayout
{
    public ChoiceRow() => SetIndexBasedLayoutOrientation(IndexBasedLayoutOrientation.LeftToRight);

    protected override Size MeasureOverride(NonVirtualizingLayoutContext context, Size availableSize)
    {
        double width = 0, height = 0;
        foreach (var child in context.Children)
        {
            child.Measure(new Size(double.PositiveInfinity, availableSize.Height));
            width += child.DesiredSize.Width;
            height = Math.Max(height, child.DesiredSize.Height);
        }
        return new Size(width, height);
    }

    protected override Size ArrangeOverride(NonVirtualizingLayoutContext context, Size finalSize)
    {
        double x = 0;
        foreach (var child in context.Children)
        {
            child.Arrange(new Rect(x, 0, child.DesiredSize.Width, finalSize.Height));
            x += child.DesiredSize.Width;
        }
        return finalSize;
    }
}
