using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Microsoft.UI.Xaml.Shapes;
using LiteDS.Components.Primitives;
using Windows.ApplicationModel.DataTransfer;
using Windows.Foundation;
using Windows.UI.ViewManagement;

namespace LiteDS.Components;

/// <summary>The state of one piece of work an agent does.</summary>
public enum LiteWorkStatus
{
    /// <summary>Has not started.</summary>
    Pending,

    /// <summary>Works on it now.</summary>
    Running,

    /// <summary>Stopped until people answer.</summary>
    Waiting,

    /// <summary>Done.</summary>
    Done,

    /// <summary>It went wrong.</summary>
    Error,

    /// <summary>Left out.</summary>
    Skipped,
}

/// <summary>
/// Builds the parts of a control in code, in the styles of the AI chat controls. The control is built again after a change;
/// the keyboard focus stays on the same button.
/// </summary>
internal sealed class Kit
{
    public const string Check = "\uE73E", Close = "\uE711", More = "\uE712", Up = "\uE74A", Down = "\uE74B", Warning = "\uE783";

    private static readonly FontFamily Mono = new("Cascadia Mono, Consolas");

    private readonly UserControl _owner;
    private readonly Action _update;
    private readonly Dictionary<FrameworkElement, Border> _hosts = [];
    private List<Control> _buttons = [];
    private bool _isReady;

    public Kit(UserControl owner, Action update)
    {
        _owner = owner;
        _update = update;
        owner.IsTabStop = false;
        owner.Resources.MergedDictionaries.Add(new ResourceDictionary { Source = new Uri("ms-appx:///LiteDS.Components/Chat/ChatStyles.xaml") });
        owner.ActualThemeChanged += (_, _) => Update();
        owner.Loaded += (_, _) => Update();
    }

    /// <summary>False when people turned animations off in Windows.</summary>
    public static bool Moves { get; } = new UISettings().AnimationsEnabled;

    public static LiteAgentLabels Words => LiteAgentLabels.Current;

    /// <summary>Builds the control again. Call it at the end of the constructor and after a change.</summary>
    public void Update()
    {
        _isReady = true;
        var old = _buttons;
        int focused = _owner.XamlRoot is { } root && FocusManager.GetFocusedElement(root) is Control control ? old.IndexOf(control) : -1;
        var state = focused < 0 ? FocusState.Unfocused : old[focused].FocusState;
        _buttons = [];
        _update();
        if (focused < 0 || _buttons.Count == 0) return;
        var next = _buttons[Math.Min(focused, _buttons.Count - 1)];
        _owner.DispatcherQueue.TryEnqueue(() => next.Focus(state));
    }

    /// <summary>For a dependency property: does nothing before the constructor is done.</summary>
    public void Changed()
    {
        if (_isReady) Update();
    }

    /// <summary>A Lite brush in the theme of the control, for what a style can't reach. Asked again when the theme changes.</summary>
    public Brush Brush(string name) => (Brush)Resource(name + "Brush");

    public Windows.UI.Color Color(string name) => (Windows.UI.Color)Resource(name);

    public bool IsDark => _owner.ActualTheme == ElementTheme.Dark;

    private object Resource(string key)
    {
        string theme = IsDark ? "Dark" : "Light";
        return Search(Application.Current.Resources, key, theme) ?? throw new InvalidOperationException($"Merge LiteTokens in App.xaml: {key} is missing.");
    }

    private static object? Search(ResourceDictionary dictionary, string key, string theme)
    {
        if (dictionary.ThemeDictionaries.TryGetValue(theme, out object? themed) && themed is ResourceDictionary colors && colors.TryGetValue(key, out object? color)) return color;
        for (int i = dictionary.MergedDictionaries.Count - 1; i >= 0; i--)
        {
            if (Search(dictionary.MergedDictionaries[i], key, theme) is { } found) return found;
        }
        return dictionary.ThemeDictionaries.Count == 0 && dictionary.MergedDictionaries.Count == 0 && dictionary.TryGetValue(key, out object? value) ? value
            : dictionary.Keys.Contains(key) ? dictionary[key] : null;
    }

    public TextBlock Text(string? text, string style = "ChatText", string? color = null, bool oneLine = false)
    {
        var block = new TextBlock { Text = text ?? "", Style = _owner.Find(style), VerticalAlignment = VerticalAlignment.Center };
        if (color is not null) block.Foreground = Brush(color);
        if (oneLine)
        {
            block.TextWrapping = TextWrapping.NoWrap;
            block.TextTrimming = TextTrimming.CharacterEllipsis;
        }
        return block;
    }

    public TextBlock Heading(string text, string style = "ChatStrong", bool oneLine = false)
    {
        var block = Text(text, style, oneLine: oneLine);
        AutomationProperties.SetHeadingLevel(block, AutomationHeadingLevel.Level3);
        return block;
    }

    public TextBlock Code(string text, string color = "LiteFg", double size = 13)
    {
        var block = Text(text, "ChatText", color);
        block.FontFamily = Mono;
        block.FontSize = size;
        block.IsTextSelectionEnabled = true;
        return block;
    }

    public TextBlock LineNumber(int? number, string color = "LiteFgMuted")
    {
        var text = Text(number?.ToString(CultureInfo.CurrentCulture), "ChatCaption", color);
        text.FontFamily = Mono;
        text.LineHeight = 20;
        text.HorizontalAlignment = HorizontalAlignment.Right;
        text.VerticalAlignment = VerticalAlignment.Top;
        text.Margin = new Thickness(0, 0, 4, 0);
        AutomationProperties.SetAccessibilityView(text, AccessibilityView.Raw);
        return text;
    }

    public Run Run(string text, string? color = null, bool isStrong = false)
    {
        var run = new Run { Text = text };
        if (color is not null) run.Foreground = Brush(color);
        if (isStrong) run.FontWeight = FontWeights.SemiBold;
        return run;
    }

    /// <summary>A picture that says nothing to Narrator; the words next to it do.</summary>
    public FontIcon Icon(string glyph, string color = "LiteFgMuted", double size = 16)
    {
        var icon = new FontIcon { Glyph = glyph, FontSize = size, Foreground = Brush(color), VerticalAlignment = VerticalAlignment.Center };
        AutomationProperties.SetAccessibilityView(icon, AccessibilityView.Raw);
        return icon;
    }

    public Border Tile(string? glyph, string background = "LiteMuted", string color = "LiteFgMuted", double size = 32) => new()
    {
        Width = size,
        Height = size,
        CornerRadius = new CornerRadius(4),
        Background = Brush(background),
        VerticalAlignment = VerticalAlignment.Top,
        Child = glyph is null ? Spinner() : Icon(glyph, color, size / 2),
    };

    public ProgressRing Spinner(double size = 16)
    {
        var ring = new ProgressRing { Width = size, Height = size, MinWidth = 0, MinHeight = 0, IsActive = true };
        AutomationProperties.SetAccessibilityView(ring, AccessibilityView.Raw);
        return ring;
    }

    /// <summary>A dashed ring that has not started, a ring that turns while it runs, then a check, a cross, a dash or a hand.</summary>
    public FrameworkElement Mark(LiteWorkStatus status, double size = 18)
    {
        switch (status)
        {
            case LiteWorkStatus.Pending:
                return new Ellipse
                {
                    Width = size,
                    Height = size,
                    Stroke = Brush("LiteFgMuted"),
                    StrokeThickness = 1.5,
                    StrokeDashArray = [2, 2],
                    VerticalAlignment = VerticalAlignment.Center,
                };
            case LiteWorkStatus.Running: return Spinner(size);
            default:
                var (glyph, tone) = status switch
                {
                    LiteWorkStatus.Waiting => ("\uE769", "LiteWarning"),
                    LiteWorkStatus.Done => (Check, "LiteSuccess"),
                    LiteWorkStatus.Error => (Close, "LiteDanger"),
                    _ => ("\uE738", "LiteFgMuted"),
                };
                return new Border
                {
                    Width = size,
                    Height = size,
                    CornerRadius = new CornerRadius(size / 2),
                    Background = Brush(tone == "LiteFgMuted" ? "LiteMuted" : tone + "Subtle"),
                    VerticalAlignment = VerticalAlignment.Center,
                    Child = Icon(glyph, tone, Math.Round(size * 0.56)),
                };
        }
    }

    public Button Button(string text, Action click, string? style = null)
    {
        var button = new Button { Content = text };
        if (style is not null) button.Style = (Style)Application.Current.Resources[style];
        return Keep(button, click);
    }

    public Button IconButton(string glyph, string name, Action click, bool isEnabled = true)
    {
        var button = new Button { Content = new FontIcon { Glyph = glyph, FontSize = 14 }, Style = _owner.Find("ChatIconButton"), IsEnabled = isEnabled };
        button.Describe(name);
        return Keep(button, click);
    }

    /// <summary>A row across the whole width that works as a button.</summary>
    public Button RowButton(UIElement content, string name, Action click, double padding = 8)
    {
        var button = new Button { Content = content, Style = _owner.Find("ChatRowButton"), Padding = new Thickness(padding, 6, padding, 6) };
        AutomationProperties.SetName(button, name);
        return Keep(button, click);
    }

    /// <summary>A row that opens and closes what is under it.</summary>
    public LiteDisclosureButton Disclosure(UIElement content, string name, bool isOpen, Action toggle, double padding = 8)
    {
        var button = new LiteDisclosureButton { Content = content, Style = _owner.Find("ChatRowButton"), IsExpanded = isOpen, Padding = new Thickness(padding, 6, padding, 6) };
        AutomationProperties.SetName(button, name);
        return Keep(button, toggle);
    }

    public FontIcon Chevron(bool isOpen) => Icon(isOpen ? "\uE70E" : "\uE70D", size: 12);

    public Button Copy(Func<string> text)
    {
        Button button = null!;
        button = IconButton("\uE8C8", LiteChatLabels.Current.Copy, () =>
        {
            var data = new DataPackage();
            data.SetText(text());
            Clipboard.SetContent(data);
            ((FontIcon)button.Content).Glyph = Check;
            button.Describe(LiteChatLabels.Current.Copied);
            button.Announce(LiteChatLabels.Current.Copied);
            var timer = _owner.DispatcherQueue.CreateTimer();
            timer.Interval = TimeSpan.FromSeconds(2);
            timer.IsRepeating = false;
            timer.Tick += (_, _) =>
            {
                ((FontIcon)button.Content).Glyph = "\uE8C8";
                button.Describe(LiteChatLabels.Current.Copy);
            };
            timer.Start();
        });
        return button;
    }

    /// <summary>Remembers a button, so the focus can go back to it.</summary>
    public T Keep<T>(T control, Action? click = null) where T : Control
    {
        _buttons.Add(control);
        if (click is not null && control is Button button) button.Click += (_, _) => click();
        return control;
    }

    /// <summary>
    /// A bar with choices next to each other. On its own the bar only makes the choices it can see, and it sees one
    /// when the control is built again while it loads, so it gets a row that always has them all.
    /// </summary>
    public SelectorBar Choices(string? name = null)
    {
        var bar = Keep(new SelectorBar());
        if (name is not null) AutomationProperties.SetName(bar, name);
        // Loaded can come before the bar has its parts, the first size can not.
        bar.SizeChanged += (_, _) =>
        {
            if (Inside(bar) is { Layout: not ChoiceRow } items) items.Layout = new ChoiceRow();
        };
        return bar;

        static ItemsView? Inside(DependencyObject parent)
        {
            for (int i = 0; i < VisualTreeHelper.GetChildrenCount(parent); i++)
            {
                var child = VisualTreeHelper.GetChild(parent, i);
                if ((child as ItemsView ?? Inside(child)) is { } found) return found;
            }
            return null;
        }
    }

    public Border Card(UIElement content, double padding = 12) =>
        new() { Style = _owner.Find("ChatCard"), Padding = new Thickness(padding), Child = content };

    public Border Line() => new() { Style = _owner.Find("ChatDivider") };

    public Border Pill(UIElement content, string background) =>
        new() { Background = Brush(background), CornerRadius = new CornerRadius(12), Padding = new Thickness(10, 3, 10, 3), VerticalAlignment = VerticalAlignment.Center, Child = content };

    /// <summary>Puts an element that stays the same in the new tree, and takes it out of the old one first.</summary>
    public Border Host(FrameworkElement element)
    {
        if (_hosts.Remove(element, out var old)) old.Child = null;
        return _hosts[element] = new Border { Child = element };
    }

    /// <summary>Runs an animation while the element is on screen. Does nothing when people turned animations off.</summary>
    public static T Animate<T>(T element, DependencyObject target, string property, DoubleAnimation animation) where T : FrameworkElement
    {
        if (!Moves) return element;
        animation.RepeatBehavior = RepeatBehavior.Forever;
        animation.EnableDependentAnimation = true;
        Storyboard.SetTarget(animation, target);
        Storyboard.SetTargetProperty(animation, property);
        var storyboard = new Storyboard { Children = { animation } };
        element.Loaded += (_, _) => storyboard.Begin();
        element.Unloaded += (_, _) => storyboard.Stop();
        return element;
    }

    /// <summary>Fades out and in while something is at work.</summary>
    public static T Pulse<T>(T element) where T : FrameworkElement => Animate(element, element, "Opacity", new DoubleAnimation
    {
        From = 1,
        To = 0.45,
        AutoReverse = true,
        Duration = TimeSpan.FromMilliseconds(750),
    });

    public static StackPanel Row(double spacing, params UIElement?[] children) => Fill(new StackPanel { Orientation = Orientation.Horizontal, Spacing = spacing }, children);

    public static StackPanel Column(double spacing, params UIElement?[] children) => Fill(new StackPanel { Spacing = spacing }, children);

    private static StackPanel Fill(StackPanel panel, UIElement?[] children)
    {
        foreach (var child in children)
        {
            if (child is not null) panel.Children.Add(child);
        }
        return panel;
    }

    /// <summary>Children next to each other. A width is "*", "Auto" or a number.</summary>
    public static Grid Columns(string widths, double spacing, params UIElement?[] children)
    {
        var grid = new Grid { ColumnSpacing = spacing };
        foreach (string width in widths.Split(',')) grid.ColumnDefinitions.Add(new ColumnDefinition { Width = Length(width) });
        for (int i = 0; i < children.Length; i++)
        {
            if (children[i] is not FrameworkElement child) continue;
            Grid.SetColumn(child, i);
            grid.Children.Add(child);
        }
        return grid;
    }

    /// <summary>Children under each other. A height is "*", "Auto" or a number.</summary>
    public static Grid Rows(string heights, params UIElement?[] children)
    {
        var grid = new Grid();
        foreach (string height in heights.Split(',')) grid.RowDefinitions.Add(new RowDefinition { Height = Length(height) });
        for (int i = 0; i < children.Length; i++)
        {
            if (children[i] is not FrameworkElement child) continue;
            Grid.SetRow(child, i);
            grid.Children.Add(child);
        }
        return grid;
    }

    private static GridLength Length(string text) =>
        text == "Auto" ? GridLength.Auto
        : text == "*" ? new GridLength(1, GridUnitType.Star)
        : new GridLength(double.Parse(text, CultureInfo.InvariantCulture));

    /// <summary>Boxes whose widths are shares of the whole.</summary>
    public static Grid Shares(double spacing, params (double Share, UIElement? Child)[] parts)
    {
        var grid = new Grid { ColumnSpacing = spacing };
        foreach (var (share, child) in parts)
        {
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(Math.Max(share, 0), GridUnitType.Star) });
            if (child is not FrameworkElement element) continue;
            Grid.SetColumn(element, grid.ColumnDefinitions.Count - 1);
            grid.Children.Add(element);
        }
        return grid;
    }

    public static ChatWrapPanel Wrap(IEnumerable<UIElement> children)
    {
        var panel = new ChatWrapPanel();
        foreach (var child in children) panel.Children.Add(child);
        return panel;
    }

    /// <summary>What Narrator says for a row that is no button: one line instead of many parts.</summary>
    public static T Say<T>(T element, string name) where T : FrameworkElement
    {
        AutomationProperties.SetName(element, name);
        return element;
    }

    public static string Join(params string?[] parts) => string.Join(", ", parts.Where(part => !string.IsNullOrEmpty(part)));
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
