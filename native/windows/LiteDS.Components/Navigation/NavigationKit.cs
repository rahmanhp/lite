using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Windows.Foundation;

namespace LiteDS.Components;

/// <summary>An action with an icon and a name.</summary>
/// <param name="Name">What people read.</param>
/// <param name="Glyph">A character of Segoe Fluent Icons.</param>
/// <param name="Invoke">What it does.</param>
/// <param name="Tone">The color of the icon and the name. Red is for deleting.</param>
/// <param name="IsEnabled">False shows it in gray.</param>
public sealed record LiteAction(string Name, string Glyph, Action Invoke, LiteDataTone Tone = LiteDataTone.Neutral, bool IsEnabled = true);

/// <summary>What the navigation, overlay and feedback controls share, next to <see cref="Kit"/>.</summary>
internal static class NavigationKit
{
    public static LiteNavigationLabels Words => LiteNavigationLabels.Current;

    public static string Color(this LiteAction action) => !action.IsEnabled ? "LiteFgSubtle" : action.Tone == LiteDataTone.Neutral ? "LiteFg" : action.Tone.Solid();

    /// <summary>The look of things that float over the page: a thin line and a soft shadow.</summary>
    public static Border Floating(this Kit kit, UIElement content, double radius, double padding = 4) => new()
    {
        Background = kit.Brush("LiteBg"),
        BorderBrush = kit.Brush("LiteLine"),
        BorderThickness = new Thickness(1),
        CornerRadius = new CornerRadius(radius),
        Padding = new Thickness(padding),
        Shadow = new ThemeShadow(),
        Translation = new System.Numerics.Vector3(0, 0, 16),
        Child = content,
    };

    /// <summary>An icon button in the color of its action.</summary>
    public static Button ActionButton(this Kit kit, LiteAction action, bool isNamed)
    {
        if (!isNamed)
        {
            var small = kit.IconButton(action.Glyph, action.Name, action.Invoke, action.IsEnabled);
            ((FontIcon)small.Content).Foreground = kit.Brush(action.Color());
            return small;
        }
        var button = kit.Button(action.Name, action.Invoke, "SubtleButtonStyle");
        button.IsEnabled = action.IsEnabled;
        button.Content = Kit.Row(8, kit.Icon(action.Glyph, action.Color(), 14), kit.Text(action.Name, color: action.Color(), oneLine: true));
        AutomationProperties.SetName(button, action.Name);
        return button;
    }

    /// <summary>Two or more choices next to each other. The chosen one is told to <paramref name="pick"/>.</summary>
    public static SelectorBar Choices(this Kit kit, string name, int chosen, Action<int> pick, params string[] texts)
    {
        var bar = kit.Keep(new SelectorBar { HorizontalAlignment = HorizontalAlignment.Left });
        AutomationProperties.SetName(bar, name);
        for (int i = 0; i < texts.Length; i++) bar.Items.Add(new SelectorBarItem { Text = texts[i], IsSelected = i == chosen });
        bar.SelectionChanged += (_, _) =>
        {
            int now = bar.SelectedItem is null ? -1 : bar.Items.IndexOf(bar.SelectedItem);
            if (now >= 0 && now != chosen) pick(now);
        };
        return bar;
    }

    /// <summary>Calls <paramref name="tick"/> once after a time, unless the timer is stopped before.</summary>
    public static DispatcherTimer After(double milliseconds, Action tick)
    {
        var timer = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(milliseconds) };
        timer.Tick += (_, _) =>
        {
            timer.Stop();
            tick();
        };
        timer.Start();
        return timer;
    }

    /// <summary>Moves at the same speed all the way, also when animations are off: it shows how far something is.</summary>
    public static Storyboard Fill(DependencyObject target, string property, double to, double milliseconds)
    {
        var animation = new DoubleAnimation { To = to, Duration = TimeSpan.FromMilliseconds(milliseconds), EnableDependentAnimation = true };
        Storyboard.SetTarget(animation, target);
        Storyboard.SetTargetProperty(animation, property);
        var storyboard = new Storyboard { Children = { animation } };
        storyboard.Begin();
        return storyboard;
    }

    /// <summary>A popup over the whole window that <paramref name="fill"/> is as large as.</summary>
    public static Popup Cover(XamlRoot root, FrameworkElement fill)
    {
        var popup = new Popup { XamlRoot = root, Child = fill };
        void Size(XamlRoot sender, XamlRootChangedEventArgs? args) => (fill.Width, fill.Height) = (root.Size.Width, root.Size.Height);
        Size(root, null);
        root.Changed += Size;
        popup.Closed += (_, _) =>
        {
            root.Changed -= Size;
            popup.Child = null;
        };
        return popup;
    }

    /// <summary>Where an element is in its window.</summary>
    public static Rect Place(FrameworkElement element) => element.TransformToVisual(null).TransformBounds(new Rect(0, 0, element.ActualWidth, element.ActualHeight));

    /// <summary>Between two values; the lower one wins when there is no room.</summary>
    public static double Between(this double value, double low, double high) => Math.Max(low, Math.Min(value, high));
}
