using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What the inputs share: the label above the field, and the help or the mistake below it.</summary>
public abstract partial class LiteInputField : UserControl
{
    /// <summary>Identifies <see cref="Header"/>.</summary>
    public static readonly DependencyProperty HeaderProperty = Property<LiteInputField, string>(nameof(Header), "", c => c.Parts.Changed());

    /// <summary>Identifies <see cref="Description"/>.</summary>
    public static readonly DependencyProperty DescriptionProperty = Property<LiteInputField, string>(nameof(Description), "", c => c.Parts.Changed());

    /// <summary>Identifies <see cref="PlaceholderText"/>.</summary>
    public static readonly DependencyProperty PlaceholderTextProperty = Property<LiteInputField, string>(nameof(PlaceholderText), "", c => c.Parts.Changed());

    /// <summary>Identifies <see cref="IsInvalid"/>.</summary>
    public static readonly DependencyProperty IsInvalidProperty = Property<LiteInputField, bool>(nameof(IsInvalid), false, c => c.Parts.Changed());

    private readonly TextBlock _header;
    private readonly TextBlock _description;
    private readonly StackPanel _stack = new() { Spacing = 6 };

    private protected LiteInputField()
    {
        Parts = new Kit(this, Update);
        _header = Parts.Text("");
        _description = Parts.Text("", "ChatCaption");
        // The field says its label itself.
        AutomationProperties.SetAccessibilityView(_header, Microsoft.UI.Xaml.Automation.Peers.AccessibilityView.Raw);
        Content = _stack;
    }

    /// <summary>The label above the field. Narrator reads it with the field.</summary>
    public string Header { get => (string)GetValue(HeaderProperty); set => SetValue(HeaderProperty, value); }

    /// <summary>One line of help below the field. With <see cref="IsInvalid"/>, what is wrong.</summary>
    public string Description { get => (string)GetValue(DescriptionProperty); set => SetValue(DescriptionProperty, value); }

    /// <summary>What an empty field shows.</summary>
    public string PlaceholderText { get => (string)GetValue(PlaceholderTextProperty); set => SetValue(PlaceholderTextProperty, value); }

    /// <summary>The value is wrong: the field and the line below it turn red.</summary>
    public bool IsInvalid { get => (bool)GetValue(IsInvalidProperty); set => SetValue(IsInvalidProperty, value); }

    internal Kit Parts { get; }

    private protected static LiteInputLabels Words => LiteInputLabels.Current;

    /// <summary>The line below the field for now, in place of <see cref="Description"/>.</summary>
    private protected string? Note { get; set; }

    /// <summary>Puts the field in place. Call it at the end of the constructor.</summary>
    private protected void Start(params UIElement[] field)
    {
        _stack.Children.Add(_header);
        foreach (var part in field) _stack.Children.Add(part);
        _stack.Children.Add(_description);
        Parts.Update();
    }

    /// <summary>Shows the state again. The fields people type in stay the same elements, so the focus stays in them.</summary>
    private protected abstract void Refresh();

    private void Update()
    {
        _header.Show(Header);
        _header.Foreground = Parts.Brush("LiteFg");
        _description.Show(Note ?? Description);
        _description.Foreground = Parts.Brush(IsInvalid ? "LiteDanger" : "LiteFgMuted");
        Refresh();
    }

    /// <summary>A red edge around a system field, or its own.</summary>
    private protected void Mark(Control field)
    {
        AutomationProperties.SetName(field, Header);
        AutomationProperties.SetHelpText(field, Note ?? Description);
        if (IsInvalid) field.BorderBrush = Parts.Brush("LiteDanger");
        else field.ClearValue(BorderBrushProperty);
    }
}

/// <summary>A text box without its own edge, for a field that draws one around it and around other things.</summary>
internal static class InputParts
{
    public static T Bare<T>(T box) where T : Control
    {
        foreach (string state in new[] { "", "PointerOver", "Focused", "Disabled" })
        {
            box.Resources["TextControlBackground" + state] = new SolidColorBrush(Microsoft.UI.Colors.Transparent);
            box.Resources["TextControlBorderBrush" + state] = new SolidColorBrush(Microsoft.UI.Colors.Transparent);
        }
        box.Resources["TextControlBorderThemeThickness"] = new Thickness(0);
        box.Resources["TextControlBorderThemeThicknessFocused"] = new Thickness(0);
        box.BorderThickness = new Thickness(0);
        return box;
    }

    public static Button Small(Button button, double size = 20)
    {
        button.Width = button.Height = size;
        button.MinWidth = button.MinHeight = 0;
        ((FontIcon)button.Content).FontSize = 10;
        return button;
    }

    /// <summary>The edge of a field that is drawn here: blue while people type, red when it is wrong.</summary>
    public static void Edge(this Kit kit, FrameworkElement owner, Border box, bool isFocused, bool isInvalid, double padding = 6)
    {
        box.Style = owner.Find(isFocused ? "ChatFieldFocused" : "ChatField");
        box.CornerRadius = new CornerRadius(4);
        box.Padding = new Thickness(isFocused ? padding - 1 : padding);
        if (isInvalid) box.BorderBrush = kit.Brush("LiteDanger");
        else box.ClearValue(Border.BorderBrushProperty);
    }
}

/// <summary>Chips and a text box after them, in one field.</summary>
internal sealed class ChipBox
{
    private readonly FrameworkElement _owner;
    private readonly Kit _kit;
    private readonly ChatWrapPanel _panel = new();

    public ChipBox(FrameworkElement owner, Kit kit, Action removeLast)
    {
        _owner = owner;
        _kit = kit;
        _panel.Children.Add(Box);
        Root.Child = _panel;
        // A click anywhere in the field starts typing.
        Root.PointerPressed += (_, _) => _owner.DispatcherQueue.TryEnqueue(() => Box.Focus(FocusState.Pointer));
        Box.GotFocus += (_, _) => Edge();
        Box.LostFocus += (_, _) => Edge();
        Box.PreviewKeyDown += (_, e) =>
        {
            if (e.Key != VirtualKey.Back || Box.Text.Length > 0) return;
            removeLast();
            e.Handled = true;
        };
    }

    public Border Root { get; } = new() { Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent) };

    public TextBox Box { get; } = InputParts.Bare(new TextBox { MinWidth = 140, MinHeight = 24, Padding = new Thickness(4, 2, 4, 2) });

    public void Show(IEnumerable<UIElement> chips)
    {
        while (_panel.Children.Count > 1) _panel.Children.RemoveAt(0);
        int at = 0;
        foreach (var chip in chips) _panel.Children.Insert(at++, chip);
        Edge();
    }

    public Border Chip(string text, Action remove, UIElement? leading = null, bool isInvalid = false)
    {
        var button = InputParts.Small(_kit.IconButton(Kit.Close, LiteInputLabels.Current.Remove(text), remove));
        return new Border
        {
            MinHeight = 24,
            CornerRadius = new CornerRadius(4),
            Background = _kit.Brush(isInvalid ? "LiteDangerSubtle" : "LiteMuted"),
            Padding = new Thickness(leading is null ? 8 : 2, 0, 2, 0),
            Child = Kit.Row(4, leading, _kit.Text(text, "ChatText", isInvalid ? "LiteDanger" : null, oneLine: true), button),
        };
    }

    private void Edge() => _kit.Edge(_owner, Root, Box.FocusState != FocusState.Unfocused, (_owner as LiteInputField)?.IsInvalid == true, 3);
}

/// <summary>A list under a field that keeps the focus in the field. The arrows choose, Enter picks and Escape closes.</summary>
internal sealed class Suggestions
{
    private readonly FrameworkElement _owner;
    private readonly Kit _kit;
    private readonly StackPanel _rows = new();
    private readonly Border _card = new() { MinWidth = 240, CornerRadius = new CornerRadius(8), BorderThickness = new Thickness(1), Padding = new Thickness(4) };
    private readonly Popup _popup = new();
    private readonly List<(Button Button, string Name, Action Pick)> _list = [];
    private int _index;

    public Suggestions(FrameworkElement owner, Kit kit, FrameworkElement anchor)
    {
        _owner = owner;
        _kit = kit;
        _card.Child = new ScrollViewer { MaxHeight = 280, Content = _rows };
        _popup.Child = _card;
        _popup.PlacementTarget = anchor;
        _popup.DesiredPlacement = PopupPlacementMode.BottomEdgeAlignedLeft;
        _popup.ShouldConstrainToRootBounds = true;
        owner.Unloaded += (_, _) => Close();
    }

    public bool IsOpen => _popup.IsOpen;

    public void Close() => _popup.IsOpen = false;

    public void Show(IEnumerable<(UIElement Content, string Name, Action Pick)> rows)
    {
        if (_owner.XamlRoot is null) return;
        _list.Clear();
        _rows.Children.Clear();
        foreach (var (content, name, pick) in rows)
        {
            var button = new Button
            {
                Content = content,
                Style = _owner.Find("ChatRowButton"),
                Padding = new Thickness(8, 6, 8, 6),
                AllowFocusOnInteraction = false,
                IsTabStop = false,
            };
            AutomationProperties.SetName(button, name);
            button.Click += (_, _) => pick();
            _list.Add((button, name, pick));
            _rows.Children.Add(button);
        }
        if (_list.Count == 0)
        {
            Close();
            return;
        }
        _card.Background = _kit.Brush("LiteBg");
        _card.BorderBrush = _kit.Brush("LiteLine");
        _card.RequestedTheme = _owner.ActualTheme;
        _index = 0;
        Mark();
        _popup.XamlRoot = _owner.XamlRoot;
        _popup.IsOpen = true;
        _owner.Announce(_list[0].Name);
    }

    /// <summary>True when the list used the key.</summary>
    public bool Use(VirtualKey key)
    {
        if (!IsOpen) return false;
        switch (key)
        {
            case VirtualKey.Down or VirtualKey.Up:
                _index = (_index + (key == VirtualKey.Down ? 1 : -1) + _list.Count) % _list.Count;
                Mark();
                _list[_index].Button.StartBringIntoView();
                _owner.Announce(_list[_index].Name);
                return true;
            case VirtualKey.Enter or VirtualKey.Tab:
                _list[_index].Pick();
                return true;
            case VirtualKey.Escape:
                Close();
                return true;
            default:
                return false;
        }
    }

    private void Mark()
    {
        for (int i = 0; i < _list.Count; i++)
        {
            if (i == _index) _list[i].Button.Background = _kit.Brush("LiteMuted");
            else _list[i].Button.ClearValue(Control.BackgroundProperty);
        }
    }
}
