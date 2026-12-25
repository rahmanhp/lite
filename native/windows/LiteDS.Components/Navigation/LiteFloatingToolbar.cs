using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A tool in <see cref="LiteFloatingToolbar"/>.</summary>
/// <param name="Name">What the tooltip and Narrator say.</param>
/// <param name="Glyph">A character of Segoe Fluent Icons.</param>
/// <param name="Invoke">What it does.</param>
/// <param name="IsOn">For tools that are on or off, such as Bold. Null for tools that do something once.</param>
/// <param name="IsSeparated">Puts a line before it.</param>
public sealed record LiteTool(string Name, string Glyph, Action Invoke, bool? IsOn = null, bool IsSeparated = false);

/// <summary>
/// Tools that float above selected text, such as Bold and Comment. They are there while something is selected in
/// <see cref="Body"/>, stay inside its width, and go under the selection when there is no room above it.
/// </summary>
public sealed partial class LiteFloatingToolbar : UserControl
{
    /// <summary>Identifies <see cref="Tools"/>.</summary>
    public static readonly DependencyProperty ToolsProperty = Property<LiteFloatingToolbar, IReadOnlyList<LiteTool>>(nameof(Tools), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Body"/>.</summary>
    public static readonly DependencyProperty BodyProperty = Property<LiteFloatingToolbar, FrameworkElement?>(nameof(Body), null, c => c.Follow());

    /// <summary>Identifies <see cref="Selection"/>.</summary>
    public static readonly DependencyProperty SelectionProperty = Property<LiteFloatingToolbar, Rect?>(nameof(Selection), null, c => c.Move());

    private readonly Kit _kit;
    private Border? _bar;

    /// <summary>Creates it without tools.</summary>
    public LiteFloatingToolbar()
    {
        SizeChanged += (_, _) => Move();
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The tools.</summary>
    public IReadOnlyList<LiteTool> Tools { get => (IReadOnlyList<LiteTool>)GetValue(ToolsProperty); set => SetValue(ToolsProperty, value); }

    /// <summary>What people select in. A <see cref="TextBlock"/> or <see cref="TextBox"/> sets <see cref="Selection"/> by itself.</summary>
    public FrameworkElement? Body { get => (FrameworkElement?)GetValue(BodyProperty); set => SetValue(BodyProperty, value); }

    /// <summary>Where the selection is inside <see cref="Body"/>, and null when nothing is selected.</summary>
    public Rect? Selection { get => (Rect?)GetValue(SelectionProperty); set => SetValue(SelectionProperty, value); }

    internal static Point Origin(Size bar, Rect selection, double width, double top)
    {
        double above = selection.Top - bar.Height - 8;
        return new Point((selection.Left + ((selection.Width - bar.Width) / 2)).Between(0, width - bar.Width), above + top >= 0 ? above : selection.Bottom + 8);
    }

    private void Follow()
    {
        _kit.Changed();
        if (Body is TextBlock text)
        {
            // The menu of the system would stand over the tools.
            text.SelectionFlyout = null;
            text.SelectionChanged += (_, _) => Selection = text.SelectionStart is { } start && text.SelectionEnd is { } end && start.Offset != end.Offset
                ? Around(text, start.GetCharacterRect(LogicalDirection.Forward), end.GetCharacterRect(LogicalDirection.Backward)) : null;
        }
        else if (Body is TextBox box)
        {
            box.SelectionFlyout = null;
            box.SelectionChanged += (_, _) => Selection = box.SelectionLength > 0
                ? Around(box, box.GetRectFromCharacterIndex(box.SelectionStart, false), box.GetRectFromCharacterIndex(box.SelectionStart + box.SelectionLength - 1, true)) : null;
        }
    }

    /// <summary>From the first letter to the last one, or over the whole width when the selection has more lines.</summary>
    private static Rect Around(FrameworkElement element, Rect first, Rect last)
    {
        if (Math.Abs(first.Top - last.Top) > 1) return new Rect(0, first.Top, element.ActualWidth, Math.Max(0, last.Bottom - first.Top));
        return new Rect(Math.Min(first.Left, last.Right), first.Top, Math.Abs(last.Right - first.Left), first.Height);
    }

    private void Update()
    {
        var row = Kit.Row(2);
        foreach (var tool in Tools)
        {
            if (tool.IsSeparated) row.Children.Add(new Border { Width = 1, Height = 20, Margin = new Thickness(4, 0, 4, 0), Background = _kit.Brush("LiteLine") });
            var button = _kit.IconButton(tool.Glyph, tool.Name, tool.Invoke);
            ((FontIcon)button.Content).Foreground = _kit.Brush(tool.IsOn == true ? "LiteLink" : "LiteFg");
            if (tool.IsOn == true)
            {
                button.Background = _kit.Brush("LitePrimarySubtle");
                AutomationProperties.SetItemStatus(button, NavigationKit.Words.IsSelected);
            }
            // The text keeps its selection while people press a tool.
            button.AllowFocusOnInteraction = false;
            row.Children.Add(button);
        }
        _bar = _kit.Floating(row, 8, 2);
        (_bar.HorizontalAlignment, _bar.VerticalAlignment) = (HorizontalAlignment.Left, VerticalAlignment.Top);
        _bar.SizeChanged += (_, _) => Move();
        // A canvas gives the bar all the room it wants, also outside the text.
        Content = new Grid { Children = { Body is null ? new Border() : _kit.Host(Body), new Canvas { Children = { _bar } } } };
        Move();
    }

    private void Move()
    {
        if (_bar is null) return;
        bool isShown = Selection is not null;
        _bar.Visibility = Shown(isShown);
        if (Selection is not { } selection || _bar.ActualWidth == 0) return;
        var at = Origin(new Size(_bar.ActualWidth, _bar.ActualHeight), selection, ActualWidth, NavigationKit.Place(this).Top);
        DataKit.Place(_bar, at.X, at.Y);
    }
}
