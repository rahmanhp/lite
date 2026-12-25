using System;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// Two pictures on top of each other. People drag the line, or use the arrow keys, to see more of one or the other. Give it a
/// height, and pictures of the same size.
/// </summary>
public sealed partial class LiteImageCompare : UserControl
{
    /// <summary>Identifies <see cref="Before"/>.</summary>
    public static readonly DependencyProperty BeforeProperty = Property<LiteImageCompare, UIElement?>(nameof(Before), null, c => c.Fill());

    /// <summary>Identifies <see cref="After"/>.</summary>
    public static readonly DependencyProperty AfterProperty = Property<LiteImageCompare, UIElement?>(nameof(After), null, c => c.Fill());

    /// <summary>Identifies <see cref="Position"/>.</summary>
    public static readonly DependencyProperty PositionProperty = Property<LiteImageCompare, double>(nameof(Position), 0.5d, c => c.Draw());

    /// <summary>Identifies <see cref="ShowsTags"/>.</summary>
    public static readonly DependencyProperty ShowsTagsProperty = Property<LiteImageCompare, bool>(nameof(ShowsTags), true, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly Border _before = new(), _after = new(), _line = new() { Width = 2, HorizontalAlignment = HorizontalAlignment.Left };
    private readonly Border _handle = new() { Width = 32, Height = 32, CornerRadius = new CornerRadius(16), HorizontalAlignment = HorizontalAlignment.Left, VerticalAlignment = VerticalAlignment.Center };
    private readonly Slider _slider = new() { Maximum = 100, SmallChange = 5, LargeChange = 10, Opacity = 0, IsHitTestVisible = false, VerticalAlignment = VerticalAlignment.Center };
    private readonly Grid _area = new();

    /// <summary>Creates it without pictures.</summary>
    public LiteImageCompare()
    {
        _slider.ValueChanged += (_, e) => Position = e.NewValue / 100;
        _slider.GotFocus += (_, _) => ShowFocus(_slider.FocusState == FocusState.Keyboard);
        _slider.LostFocus += (_, _) => ShowFocus(false);
        _area.SizeChanged += (_, _) => Draw();
        _area.PointerPressed += (_, e) =>
        {
            _area.CapturePointer(e.Pointer);
            Point(e.GetCurrentPoint(_area).Position.X);
        };
        _area.PointerMoved += (_, e) =>
        {
            if (_area.PointerCaptures is { Count: > 0 }) Point(e.GetCurrentPoint(_area).Position.X);
        };
        _area.PointerReleased += (_, e) => _area.ReleasePointerCapture(e.Pointer);
        // A finger that goes up or down still scrolls the page.
        _area.ManipulationMode = ManipulationModes.System | ManipulationModes.TranslateX;
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The picture on the left.</summary>
    public UIElement? Before { get => (UIElement?)GetValue(BeforeProperty); set => SetValue(BeforeProperty, value); }

    /// <summary>The picture on the right.</summary>
    public UIElement? After { get => (UIElement?)GetValue(AfterProperty); set => SetValue(AfterProperty, value); }

    /// <summary>Where the line is, from 0 to 1.</summary>
    public double Position { get => (double)GetValue(PositionProperty); set => SetValue(PositionProperty, value); }

    /// <summary>Shows "Before" and "After" on the pictures.</summary>
    public bool ShowsTags { get => (bool)GetValue(ShowsTagsProperty); set => SetValue(ShowsTagsProperty, value); }

    private void Fill()
    {
        _before.Child = Before;
        _after.Child = After;
    }

    private void Update()
    {
        _line.Background = _handle.Background = _kit.Brush("LiteBg");
        _handle.BorderBrush = _kit.Brush("LiteLineStrong");
        _handle.Child = _kit.Icon("\uE8AB", "LiteFg", 14);
        AutomationProperties.SetName(_slider, DataKit.Words.Compare);
        _area.Children.Clear();
        _area.Background = _kit.Brush("LiteMuted");
        _area.CornerRadius = new CornerRadius(8);
        foreach (var part in new UIElement[] { _before, _after }) _area.Children.Add(part);
        if (ShowsTags)
        {
            _area.Children.Add(Label(DataKit.Words.Before, HorizontalAlignment.Left));
            _area.Children.Add(Label(DataKit.Words.After, HorizontalAlignment.Right));
        }
        foreach (var part in new UIElement[] { _line, _handle, _slider }) _area.Children.Add(part);
        ShowFocus(false);
        Content = _area;
        Draw();
    }

    private Border Label(string text, HorizontalAlignment side)
    {
        var tag = _kit.Tag(text, "LiteFg", "LiteMaterialOverlay");
        tag.HorizontalAlignment = side;
        tag.VerticalAlignment = VerticalAlignment.Top;
        tag.Margin = new Thickness(8);
        return tag;
    }

    private void ShowFocus(bool isFocused)
    {
        _handle.BorderBrush = _kit.Brush(isFocused ? "LiteRing" : "LiteLineStrong");
        _handle.BorderThickness = new Thickness(isFocused ? 2 : 1);
    }

    private void Point(double x)
    {
        if (_area.ActualWidth > 0) Position = Math.Clamp(x / _area.ActualWidth, 0, 1);
    }

    private void Draw()
    {
        double width = _area.ActualWidth, x = width * Math.Clamp(Position, 0, 1);
        _slider.Value = Position * 100;
        _after.Clip = new RectangleGeometry { Rect = new Rect(x, 0, Math.Max(0, width - x), _area.ActualHeight) };
        _line.Margin = new Thickness(Math.Max(0, x - 1), 0, 0, 0);
        _handle.Margin = new Thickness(Math.Clamp(x - 16, 0, Math.Max(0, width - 32)), 0, 0, 0);
    }
}
