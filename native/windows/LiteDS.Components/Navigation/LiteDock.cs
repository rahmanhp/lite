using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>An app or page in <see cref="LiteDock"/>.</summary>
/// <param name="Name">What the tooltip and Narrator say.</param>
/// <param name="Glyph">A character of Segoe Fluent Icons.</param>
/// <param name="Open">Opens it.</param>
/// <param name="IsActive">A dot marks it as open.</param>
/// <param name="Badge">New things in it; 0 shows no badge.</param>
/// <param name="IsSeparated">Puts a line before it.</param>
public sealed record LiteDockItem(string Name, string Glyph, Action Open, bool IsActive = false, int Badge = 0, bool IsSeparated = false);

/// <summary>
/// A floating bar of icons, for a tool or a canvas. A dot marks the open one. Icons grow under a mouse, and stay still for touch
/// and when people turned animations off. For the pages of an app, use a <see cref="NavigationView"/>.
/// </summary>
public sealed partial class LiteDock : UserControl
{
    /// <summary>Identifies <see cref="Items"/>.</summary>
    public static readonly DependencyProperty ItemsProperty = Property<LiteDock, IReadOnlyList<LiteDockItem>>(nameof(Items), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Magnifies"/>.</summary>
    public static readonly DependencyProperty MagnifiesProperty = Property<LiteDock, bool>(nameof(Magnifies), true, c => { });

    private readonly Kit _kit;
    private List<(ScaleTransform Scale, FrameworkElement Cell)> _icons = [];

    /// <summary>Creates it empty.</summary>
    public LiteDock()
    {
        HorizontalAlignment = HorizontalAlignment.Center;
        PointerMoved += (_, e) =>
        {
            if (Magnifies && Kit.Moves && e.Pointer.PointerDeviceType == Microsoft.UI.Input.PointerDeviceType.Mouse) Grow(e.GetCurrentPoint(this).Position.X);
        };
        PointerExited += (_, _) => Grow(null);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The icons.</summary>
    public IReadOnlyList<LiteDockItem> Items { get => (IReadOnlyList<LiteDockItem>)GetValue(ItemsProperty); set => SetValue(ItemsProperty, value); }

    /// <summary>Icons grow under a mouse.</summary>
    public bool Magnifies { get => (bool)GetValue(MagnifiesProperty); set => SetValue(MagnifiesProperty, value); }

    /// <summary>1.4 right under the pointer, and 1 from two icons away.</summary>
    internal static double Growth(double distance) => 1 + (0.4 * Math.Max(0, 1 - (Math.Abs(distance) / 96)));

    private void Update()
    {
        _icons = [];
        var row = Kit.Row(0);
        foreach (var item in Items)
        {
            if (item.IsSeparated) row.Children.Add(new Border { Width = 1, Height = 32, Margin = new Thickness(8, 0, 8, 0), Background = _kit.Brush("LiteLineStrong") });
            var icon = _kit.Icon(item.Glyph, item.IsActive ? "LiteLink" : "LiteFg", 20);
            var scale = new ScaleTransform();
            icon.RenderTransform = scale;
            icon.RenderTransformOrigin = new Point(0.5, 1);
            var top = new Grid { Height = 28, Children = { icon } };
            if (item.Badge > 0)
            {
                top.Children.Add(new InfoBadge { Value = item.Badge, HorizontalAlignment = HorizontalAlignment.Right, VerticalAlignment = VerticalAlignment.Top, Margin = new Thickness(0, -4, -2, 0) });
            }
            var dot = _kit.Dot("LiteLink", 4);
            dot.Opacity = item.IsActive ? 1 : 0;
            var button = _kit.IconButton(item.Glyph, Kit.Join(item.Name, item.Badge > 0 ? $"{item.Badge}" : null), item.Open);
            ToolTipService.SetToolTip(button, item.Name);
            button.Content = Kit.Column(4, top, dot);
            ((StackPanel)button.Content).Width = 36;
            (button.Width, button.Height) = (48, 48);
            if (item.IsActive) AutomationProperties.SetItemStatus(button, NavigationKit.Words.IsSelected);
            _icons.Add((scale, button));
            row.Children.Add(button);
        }
        Content = _kit.Floating(row, 12);
    }

    private void Grow(double? pointer)
    {
        foreach (var (scale, cell) in _icons)
        {
            double middle = cell.TransformToVisual(this).TransformPoint(new Point(cell.ActualWidth / 2, 0)).X;
            double to = pointer is { } x ? Growth(middle - x) : 1;
            if (Math.Abs(scale.ScaleX - to) < 0.01) continue;
            DataKit.Glide(scale, "ScaleX", to, 100);
            DataKit.Glide(scale, "ScaleY", to, 100);
        }
    }
}
