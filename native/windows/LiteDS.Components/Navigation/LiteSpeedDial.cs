using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Where the actions of <see cref="LiteSpeedDial"/> open.</summary>
public enum LiteSpeedDialSide
{
    /// <summary>Above the button.</summary>
    Up,

    /// <summary>Under the button.</summary>
    Down,

    /// <summary>Before the button.</summary>
    Left,

    /// <summary>After the button.</summary>
    Right,
}

/// <summary>
/// One round button that opens two to five actions. The plus turns into a cross while it is open. Names stand next to the icons
/// when it opens up or down; to the sides only the icons fit, and the tooltip and Narrator say the names.
/// </summary>
public sealed partial class LiteSpeedDial : UserControl
{
    /// <summary>Identifies <see cref="Label"/>.</summary>
    public static readonly DependencyProperty LabelProperty = Property<LiteSpeedDial, string>(nameof(Label), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Glyph"/>.</summary>
    public static readonly DependencyProperty GlyphProperty = Property<LiteSpeedDial, string>(nameof(Glyph), "\uE710", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Actions"/>.</summary>
    public static readonly DependencyProperty ActionsProperty = Property<LiteSpeedDial, IReadOnlyList<LiteAction>>(nameof(Actions), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Side"/>.</summary>
    public static readonly DependencyProperty SideProperty = Property<LiteSpeedDial, LiteSpeedDialSide>(nameof(Side), LiteSpeedDialSide.Up, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsSmall"/>.</summary>
    public static readonly DependencyProperty IsSmallProperty = Property<LiteSpeedDial, bool>(nameof(IsSmall), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsOpen"/>.</summary>
    public static readonly DependencyProperty IsOpenProperty = Property<LiteSpeedDial, bool>(nameof(IsOpen), false, c => c.Toggle());

    private readonly Kit _kit;
    private readonly RotateTransform _turn = new();

    /// <summary>Creates it without actions.</summary>
    public LiteSpeedDial()
    {
        KeyDown += (_, e) =>
        {
            if (e.Key != VirtualKey.Escape || !IsOpen) return;
            IsOpen = false;
            e.Handled = true;
        };
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What the button is for, such as Create.</summary>
    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    /// <summary>The icon of the button. A plus turns into a cross.</summary>
    public string Glyph { get => (string)GetValue(GlyphProperty); set => SetValue(GlyphProperty, value); }

    /// <summary>Two to five actions.</summary>
    public IReadOnlyList<LiteAction> Actions { get => (IReadOnlyList<LiteAction>)GetValue(ActionsProperty); set => SetValue(ActionsProperty, value); }

    /// <summary>Where the actions open.</summary>
    public LiteSpeedDialSide Side { get => (LiteSpeedDialSide)GetValue(SideProperty); set => SetValue(SideProperty, value); }

    /// <summary>A smaller button.</summary>
    public bool IsSmall { get => (bool)GetValue(IsSmallProperty); set => SetValue(IsSmallProperty, value); }

    /// <summary>The actions are shown.</summary>
    public bool IsOpen { get => (bool)GetValue(IsOpenProperty); set => SetValue(IsOpenProperty, value); }

    private void Toggle()
    {
        _kit.Changed();
        DataKit.Glide(_turn, "Angle", IsOpen ? 45 : 0);
    }

    private void Update()
    {
        bool isUpright = Side is LiteSpeedDialSide.Up or LiteSpeedDialSide.Down;
        double size = IsSmall ? 40 : 56;
        if (!IsLoaded) _turn.Angle = IsOpen ? 45 : 0;
        var main = _kit.Disclosure(new Grid(), Label, IsOpen, () => IsOpen = !IsOpen, 0);
        var icon = _kit.Icon(Glyph, "LitePrimaryFg", IsSmall ? 16 : 20);
        icon.HorizontalAlignment = HorizontalAlignment.Center;
        icon.RenderTransformOrigin = new Point(0.5, 0.5);
        icon.RenderTransform = _turn;
        main.Content = icon;
        main.Style = (Style)Application.Current.Resources["AccentButtonStyle"];
        main.CornerRadius = new CornerRadius(size / 2);
        (main.Width, main.Height, main.HorizontalAlignment) = (size, size, HorizontalAlignment.Right);
        ToolTipService.SetToolTip(main, Label);

        var parts = new List<UIElement>();
        if (IsOpen)
        {
            for (int i = 0; i < Actions.Count; i++)
            {
                var action = Actions[i];
                var button = _kit.ActionButton(action with { Invoke = () => { IsOpen = false; action.Invoke(); } }, isUpright);
                button.CornerRadius = new CornerRadius(18);
                button.Height = 36;
                if (!isUpright) button.Width = 36;
                var item = _kit.Floating(button, 20, 1);
                item.HorizontalAlignment = HorizontalAlignment.Right;
                int order = Side is LiteSpeedDialSide.Up or LiteSpeedDialSide.Left ? Actions.Count - 1 - i : i;
                if (Kit.Moves)
                {
                    item.Opacity = 0;
                    item.Loaded += (_, _) => NavigationKit.After(1 + (order * 30), () => DataKit.Glide(item, "Opacity", 1));
                }
                parts.Add(item);
            }
        }
        parts.Insert(Side is LiteSpeedDialSide.Up or LiteSpeedDialSide.Left ? parts.Count : 0, main);
        var panel = new StackPanel { Spacing = 12, Orientation = isUpright ? Orientation.Vertical : Orientation.Horizontal };
        foreach (var part in parts) panel.Children.Add(part);
        Content = panel;
    }
}
