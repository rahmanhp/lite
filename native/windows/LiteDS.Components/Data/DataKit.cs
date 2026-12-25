using System;
using System.Collections.Generic;
using System.Globalization;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;

namespace LiteDS.Components;

/// <summary>The color of a kind of thing: an event, a task, a column. Say in words what it means too.</summary>
public enum LiteDataTone
{
    /// <summary>Grey.</summary>
    Neutral,

    /// <summary>Blue.</summary>
    Blue,

    /// <summary>Green.</summary>
    Green,

    /// <summary>Amber.</summary>
    Amber,

    /// <summary>Red.</summary>
    Red,

    /// <summary>Cyan.</summary>
    Cyan,
}

/// <summary>Somebody who takes part.</summary>
/// <param name="Id">Your own name for them.</param>
/// <param name="Name">The name people read.</param>
/// <param name="Details">One line under the name, such as a role.</param>
/// <param name="Picture">Without it the letters of the name are shown.</param>
public sealed record LitePerson(string Id, string Name, string? Details = null, ImageSource? Picture = null);

/// <summary>What the data and collaboration controls share, next to <see cref="Kit"/>.</summary>
internal static class DataKit
{
    public static LiteDataLabels Words => LiteDataLabels.Current;

    /// <summary>The color itself, for text, dots and bars.</summary>
    public static string Solid(this LiteDataTone tone) => tone switch
    {
        LiteDataTone.Blue => "LiteLink",
        LiteDataTone.Green => "LiteSuccess",
        LiteDataTone.Amber => "LiteWarning",
        LiteDataTone.Red => "LiteDanger",
        LiteDataTone.Cyan => "LiteInfo",
        _ => "LiteFgMuted",
    };

    /// <summary>The quiet background for text in the solid color.</summary>
    public static string Soft(this LiteDataTone tone) => tone switch
    {
        LiteDataTone.Blue => "LitePrimarySubtle",
        LiteDataTone.Green => "LiteSuccessSubtle",
        LiteDataTone.Amber => "LiteWarningSubtle",
        LiteDataTone.Red => "LiteDangerSubtle",
        LiteDataTone.Cyan => "LiteInfoSubtle",
        _ => "LiteMuted",
    };

    /// <summary>Colors that tell people apart: the same in Light and Dark, and dark enough for white text.</summary>
    public static SolidColorBrush PersonBrush(this Kit kit, int index) =>
        new(kit.Color(new[] { "LiteBlue600", "LiteRed600", "LiteGreen600", "LiteAmber600", "LiteCyan600", "LiteNeutral600" }[index % 6]));

    public static string Initials(string name)
    {
        var words = name.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        string First(int i) => StringInfo.GetNextTextElement(words[i]);
        return (words.Length switch { 0 => "", 1 => First(0), _ => First(0) + First(words.Length - 1) }).ToUpper(CultureInfo.CurrentCulture);
    }

    /// <summary>The picture of somebody, or the letters of the name. The name next to it says it to Narrator.</summary>
    public static Border Person(this Kit kit, LitePerson person, double size, Brush? ring = null)
    {
        double inner = ring is null ? size : size - 6;
        var letters = kit.Text(person.Picture is null ? Initials(person.Name) : "", color: "LiteLink", oneLine: true);
        letters.FontSize = inner * 0.36;
        letters.LineHeight = 0;
        letters.FontWeight = FontWeights.SemiBold;
        letters.HorizontalAlignment = HorizontalAlignment.Center;
        AutomationProperties.SetAccessibilityView(letters, AccessibilityView.Raw);
        var face = new Border
        {
            Width = inner,
            Height = inner,
            CornerRadius = new CornerRadius(inner / 2),
            Background = person.Picture is null ? kit.Brush("LitePrimarySubtle") : new ImageBrush { ImageSource = person.Picture, Stretch = Stretch.UniformToFill },
            Child = letters,
        };
        if (ring is null)
        {
            face.VerticalAlignment = VerticalAlignment.Center;
            return face;
        }
        return new Border
        {
            Width = size,
            Height = size,
            CornerRadius = new CornerRadius(size / 2),
            BorderBrush = ring,
            BorderThickness = new Thickness(2),
            Padding = new Thickness(1),
            Background = kit.Brush("LiteBg"),
            VerticalAlignment = VerticalAlignment.Center,
            Child = face,
        };
    }

    public static Ellipse Dot(this Kit kit, string color, double size = 8) =>
        new() { Width = size, Height = size, Fill = kit.Brush(color), VerticalAlignment = VerticalAlignment.Center };

    /// <summary>A small rounded label, such as Current.</summary>
    public static Border Tag(this Kit kit, string text, string color = "LiteLink", string background = "LitePrimarySubtle")
    {
        var pill = kit.Pill(kit.Text(text, "ChatCaption", color, oneLine: true), background);
        pill.Padding = new Thickness(8, 1, 8, 1);
        pill.HorizontalAlignment = HorizontalAlignment.Left;
        return pill;
    }

    /// <summary>Three dots that open a menu.</summary>
    public static Button Menu(this Kit kit, string name, params MenuFlyoutItemBase?[] items)
    {
        var menu = new MenuFlyout();
        foreach (var item in items)
        {
            if (item is not null) menu.Items.Add(item);
        }
        var button = kit.IconButton(Kit.More, LiteChatLabels.Current.Options(name), () => { });
        button.Flyout = menu;
        return button;
    }

    public static MenuFlyoutItem Entry(string text, string? glyph, Action click, bool isEnabled = true)
    {
        var entry = new MenuFlyoutItem { Text = text, IsEnabled = isEnabled };
        if (glyph is not null) entry.Icon = new FontIcon { Glyph = glyph };
        entry.Click += (_, _) => click();
        return entry;
    }

    public static MenuFlyoutSubItem Submenu(string text, string glyph, IEnumerable<MenuFlyoutItemBase> items)
    {
        var menu = new MenuFlyoutSubItem { Text = text, Icon = new FontIcon { Glyph = glyph } };
        foreach (var item in items) menu.Items.Add(item);
        return menu;
    }

    /// <summary>A row that works as a button when there is something to do, and is read as one line when there is not.</summary>
    public static FrameworkElement Row(this Kit kit, UIElement content, string name, Action? click, double padding = 8) =>
        click is not null ? kit.RowButton(content, name, click, padding)
            : Kit.Say(new Border { Padding = new Thickness(padding, 6, padding, 6), Child = content }, name);

    /// <summary>A name with one line under it.</summary>
    public static StackPanel Lines(this Kit kit, string title, string? details, string style = "ChatStrong")
    {
        var lines = Kit.Column(0, kit.Text(title, style, oneLine: true), string.IsNullOrEmpty(details) ? null : kit.Text(details, "ChatCaption", oneLine: true));
        lines.VerticalAlignment = VerticalAlignment.Center;
        return lines;
    }

    /// <summary>Moves something to a place, at once when animations are off.</summary>
    public static Storyboard Glide(DependencyObject target, string property, double to, double milliseconds = 250, Action? done = null)
    {
        var animation = new DoubleAnimation
        {
            To = to,
            Duration = TimeSpan.FromMilliseconds(Kit.Moves ? milliseconds : 0),
            EasingFunction = new CubicEase(),
            EnableDependentAnimation = true,
        };
        Storyboard.SetTarget(animation, target);
        Storyboard.SetTargetProperty(animation, property);
        var storyboard = new Storyboard { Children = { animation } };
        if (done is not null) storyboard.Completed += (_, _) => done();
        storyboard.Begin();
        return storyboard;
    }

    public static T Place<T>(T element, double x, double y) where T : UIElement
    {
        Canvas.SetLeft(element, x);
        Canvas.SetTop(element, y);
        return element;
    }
}
