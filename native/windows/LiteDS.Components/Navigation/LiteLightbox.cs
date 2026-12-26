using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A picture in <see cref="LiteLightbox"/>.</summary>
/// <param name="Source">The picture.</param>
/// <param name="Description">What it shows. Narrator reads it.</param>
/// <param name="Caption">What it does not show, under the picture.</param>
public sealed record LiteLightboxPicture(ImageSource Source, string Description, string? Caption = null);

/// <summary>
/// Pictures over the whole window. The arrow keys go to the next one, and people zoom with two fingers, Ctrl and the wheel, or
/// a double click. Make one and call <see cref="Open"/>; Escape closes it.
/// </summary>
public sealed partial class LiteLightbox : UserControl
{
    /// <summary>Identifies <see cref="Pictures"/>.</summary>
    public static readonly DependencyProperty PicturesProperty = Property<LiteLightbox, IReadOnlyList<LiteLightboxPicture>>(nameof(Pictures), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Index"/>.</summary>
    public static readonly DependencyProperty IndexProperty = Property<LiteLightbox, int>(nameof(Index), 0, c => c._kit.Changed());

    /// <summary>Identifies <see cref="ShowsThumbnails"/>.</summary>
    public static readonly DependencyProperty ShowsThumbnailsProperty = Property<LiteLightbox, bool>(nameof(ShowsThumbnails), true, c => c._kit.Changed());

    private readonly Kit _kit;
    private Popup? _popup;
    private ScrollViewer? _stage;
    private Button? _zoom;

    /// <summary>Creates it without pictures.</summary>
    public LiteLightbox()
    {
        RequestedTheme = ElementTheme.Dark;
        KeyDown += (_, e) => e.Handled = Key(e.Key);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People closed it.</summary>
    public event EventHandler? Closed;

    /// <summary>The pictures.</summary>
    public IReadOnlyList<LiteLightboxPicture> Pictures { get => (IReadOnlyList<LiteLightboxPicture>)GetValue(PicturesProperty); set => SetValue(PicturesProperty, value); }

    /// <summary>The picture to show, from 0.</summary>
    public int Index { get => (int)GetValue(IndexProperty); set => SetValue(IndexProperty, value); }

    /// <summary>A strip with all pictures, when there is more than one.</summary>
    public bool ShowsThumbnails { get => (bool)GetValue(ShowsThumbnailsProperty); set => SetValue(ShowsThumbnailsProperty, value); }

    /// <summary>Shows the pictures over the window of <paramref name="root"/>.</summary>
    public void Open(XamlRoot root, int index = 0)
    {
        if (_popup is not null) return;
        Index = index;
        var back = FocusManager.GetFocusedElement(root) as Control;
        _popup = NavigationKit.Cover(root, this);
        _popup.Closed += (_, _) =>
        {
            _popup = null;
            back?.Focus(FocusState.Programmatic);
            Closed?.Invoke(this, EventArgs.Empty);
        };
        _popup.IsOpen = true;
        DispatcherQueue.TryEnqueue(() => (FocusManager.FindFirstFocusableElement(this) as Control)?.Focus(FocusState.Programmatic));
    }

    /// <summary>Goes back to the window.</summary>
    public void Close()
    {
        if (_popup is not null) _popup.IsOpen = false;
        else Closed?.Invoke(this, EventArgs.Empty);
    }

    private int At => Math.Clamp(Index, 0, Math.Max(0, Pictures.Count - 1));

    private bool Key(VirtualKey key)
    {
        switch (key)
        {
            case VirtualKey.Escape: Close(); return true;
            case VirtualKey.Left: Step(-1); return true;
            case VirtualKey.Right: Step(1); return true;
            default: return false;
        }
    }

    private void Step(int by) => Index = Math.Clamp(At + by, 0, Math.Max(0, Pictures.Count - 1));

    private void Update()
    {
        var words = NavigationKit.Words;
        int count = Pictures.Count;
        if (count == 0)
        {
            Content = null;
            return;
        }
        var picture = Pictures[At];
        var image = new Image { Source = picture.Source, Stretch = Stretch.Uniform };
        AutomationProperties.SetName(image, picture.Description);
        // The grid keeps a picture with another shape in the middle.
        var room = new Grid { Children = { image } };
        _stage = new ScrollViewer
        {
            Content = room,
            ZoomMode = ZoomMode.Enabled,
            MinZoomFactor = 1,
            MaxZoomFactor = 4,
            HorizontalScrollMode = ScrollMode.Enabled,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Hidden,
            VerticalScrollBarVisibility = ScrollBarVisibility.Hidden,
            IsTabStop = false,
        };
        // At its normal size the picture just fits.
        _stage.SizeChanged += (_, e) => (room.Width, room.Height) = (e.NewSize.Width, e.NewSize.Height);
        _stage.ViewChanged += (_, _) => DescribeZoom();
        image.DoubleTapped += (_, _) => Zoom();

        _zoom = _kit.IconButton("\uE8A3", words.ZoomIn, Zoom);
        var top = Kit.Columns("*,Auto,Auto", 4, count > 1 ? _kit.Text(words.Counter(At + 1, count), "ChatCaption") : null, _zoom, _kit.IconButton(Kit.Close, words.CloseOverlay, Close));
        var middle = new Grid { Margin = new Thickness(0, 8, 0, 8), Children = { _stage } };
        if (count > 1)
        {
            var previous = _kit.IconButton("\uE76B", words.PreviousPicture, () => Step(-1), At > 0);
            var next = _kit.IconButton("\uE76C", words.NextPicture, () => Step(1), At < count - 1);
            previous.HorizontalAlignment = HorizontalAlignment.Left;
            next.HorizontalAlignment = HorizontalAlignment.Right;
            foreach (var button in new[] { previous, next })
            {
                button.Width = button.Height = 40;
                button.VerticalAlignment = VerticalAlignment.Center;
                middle.Children.Add(button);
            }
        }
        var caption = _kit.Text(picture.Caption, "ChatText");
        caption.Foreground = new SolidColorBrush(Microsoft.UI.Colors.White);
        (caption.HorizontalAlignment, caption.TextAlignment) = (HorizontalAlignment.Center, TextAlignment.Center);
        Content = new Grid
        {
            Background = new SolidColorBrush(Microsoft.UI.Colors.Black),
            Padding = new Thickness(16, 8, 8, 16),
            Children = { Kit.Rows("Auto,*,Auto,Auto", top, middle, picture.Caption is null ? null : caption, ShowsThumbnails && count > 1 ? Strip() : null) },
        };
    }

    private ScrollViewer Strip()
    {
        var row = Kit.Row(8);
        row.HorizontalAlignment = HorizontalAlignment.Center;
        for (int i = 0; i < Pictures.Count; i++)
        {
            int index = i;
            var button = _kit.Button("", () => Index = index, "SubtleButtonStyle");
            button.Content = new Border { Width = 56, Height = 40, CornerRadius = new CornerRadius(4), Background = new ImageBrush { ImageSource = Pictures[i].Source, Stretch = Stretch.UniformToFill }, Opacity = i == At ? 1 : 0.6 };
            (button.Padding, button.BorderThickness) = (new Thickness(2), new Thickness(2));
            button.BorderBrush = i == At ? new SolidColorBrush(Microsoft.UI.Colors.White) : new SolidColorBrush(Microsoft.UI.Colors.Transparent);
            AutomationProperties.SetName(button, NavigationKit.Words.ShowPicture(i + 1, Pictures[i].Description));
            if (i == At) AutomationProperties.SetItemStatus(button, NavigationKit.Words.IsSelected);
            row.Children.Add(button);
        }
        return new ScrollViewer { Content = row, Margin = new Thickness(0, 12, 0, 0), HorizontalScrollMode = ScrollMode.Enabled, HorizontalScrollBarVisibility = ScrollBarVisibility.Auto, VerticalScrollMode = ScrollMode.Disabled, VerticalScrollBarVisibility = ScrollBarVisibility.Disabled };
    }

    private void Zoom()
    {
        if (_stage is null) return;
        bool isClose = _stage.ZoomFactor > 1.01;
        _stage.ChangeView(isClose ? 0 : _stage.ViewportWidth / 2, isClose ? 0 : _stage.ViewportHeight / 2, isClose ? 1 : 2, !Kit.Moves);
    }

    private void DescribeZoom()
    {
        if (_stage is null || _zoom is null) return;
        bool isClose = _stage.ZoomFactor > 1.01;
        ((FontIcon)_zoom.Content).Glyph = isClose ? "\uE71F" : "\uE8A3";
        _zoom.Describe(isClose ? NavigationKit.Words.ZoomOut : NavigationKit.Words.ZoomIn);
    }
}
