using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// A card that grows into a dialog and shrinks back into its place, so people see where it came from. The picture and the title
/// move along; <see cref="Body"/> fades in when it is open. With animations turned off it opens at once.
/// </summary>
public sealed partial class LiteMorphingDialog : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteMorphingDialog, string>(nameof(Title), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Details"/>.</summary>
    public static readonly DependencyProperty DetailsProperty = Property<LiteMorphingDialog, string>(nameof(Details), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Picture"/>.</summary>
    public static readonly DependencyProperty PictureProperty = Property<LiteMorphingDialog, ImageSource?>(nameof(Picture), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="PictureRatio"/>.</summary>
    public static readonly DependencyProperty PictureRatioProperty = Property<LiteMorphingDialog, double>(nameof(PictureRatio), 16d / 9, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Body"/>.</summary>
    public static readonly DependencyProperty BodyProperty = Property<LiteMorphingDialog, FrameworkElement?>(nameof(Body), null, c => { });

    /// <summary>Identifies <see cref="IsOpen"/>.</summary>
    public static readonly DependencyProperty IsOpenProperty = Property<LiteMorphingDialog, bool>(nameof(IsOpen), false, c => c.Changed());

    private readonly Kit _kit;
    private Popup? _popup;

    /// <summary>Creates it closed.</summary>
    public LiteMorphingDialog()
    {
        HorizontalAlignment = HorizontalAlignment.Left;
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What the card and the dialog are about.</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>One line under the title.</summary>
    public string Details { get => (string)GetValue(DetailsProperty); set => SetValue(DetailsProperty, value); }

    /// <summary>A picture at the top.</summary>
    public ImageSource? Picture { get => (ImageSource?)GetValue(PictureProperty); set => SetValue(PictureProperty, value); }

    /// <summary>The width of the picture divided by its height.</summary>
    public double PictureRatio { get => (double)GetValue(PictureRatioProperty); set => SetValue(PictureRatioProperty, value); }

    /// <summary>What only the open dialog shows.</summary>
    public FrameworkElement? Body { get => (FrameworkElement?)GetValue(BodyProperty); set => SetValue(BodyProperty, value); }

    /// <summary>The dialog is open.</summary>
    public bool IsOpen { get => (bool)GetValue(IsOpenProperty); set => SetValue(IsOpenProperty, value); }

    private void Update()
    {
        var button = _kit.RowButton(Head(false), Kit.Join(Title, Details), () => IsOpen = true, 0);
        button.Padding = default;
        button.CornerRadius = new CornerRadius(8);
        button.BorderBrush = _kit.Brush("LiteLine");
        button.BorderThickness = new Thickness(1);
        button.VerticalContentAlignment = VerticalAlignment.Top;
        Content = button;
    }

    private StackPanel Head(bool isOpen)
    {
        var picture = new Border { Background = Picture is null ? null : new ImageBrush { ImageSource = Picture, Stretch = Stretch.UniformToFill } };
        picture.SizeChanged += (_, e) => picture.Height = e.NewSize.Width / PictureRatio;
        picture.Height = Picture is null ? 0 : 1;
        var title = isOpen ? _kit.Heading(Title) : _kit.Text(Title, "ChatStrong");
        if (isOpen) (title.FontSize, title.LineHeight) = (20, 28);
        var text = Kit.Column(2, title, Details.Length == 0 ? null : _kit.Text(Details, "ChatMuted"));
        text.Margin = new Thickness(isOpen ? 24 : 16);
        return Kit.Column(0, Picture is null ? null : picture, text);
    }

    private void Toggle()
    {
        if (!IsLoaded)
        {
            // Starts open: waits until the card has a place.
            if (IsOpen) Loaded += Late;
            return;
        }
        if (IsOpen && _popup is null) Grow();
    }

    private void Late(object sender, RoutedEventArgs e)
    {
        Loaded -= Late;
        DispatcherQueue.TryEnqueue(Toggle);
    }

    private void Grow()
    {
        var from = NavigationKit.Place(this);
        double width = Math.Min(480, XamlRoot.Size.Width - 32);
        var body = _kit.Host(Body ?? new Border());
        body.Padding = new Thickness(24, 0, 24, 24);
        var head = Head(true);
        var words = ((StackPanel)head.Children[^1]).Children;
        // The title and the line under it start as they are on the card, so nothing jumps.
        CompositeTransform title = new() { ScaleX = 0.7, ScaleY = 0.7, TranslateX = -8, TranslateY = -8 }, details = new() { TranslateX = -8, TranslateY = -16 };
        words[0].RenderTransform = title;
        if (words.Count > 1) words[1].RenderTransform = details;
        var inside = Kit.Column(0, head, body);
        var close = _kit.IconButton(Kit.Close, NavigationKit.Words.CloseOverlay, () => IsOpen = false);
        (close.HorizontalAlignment, close.VerticalAlignment, close.Margin) = (HorizontalAlignment.Right, VerticalAlignment.Top, new Thickness(8));
        close.Background = _kit.Brush("LiteBg");
        var dialog = _kit.Floating(new Grid { Children = { new ScrollViewer { Content = inside, VerticalScrollBarVisibility = ScrollBarVisibility.Auto }, close } }, 8, 0);
        AutomationProperties.SetName(dialog, Title);
        var shade = new Border { Background = _kit.Brush("LiteMaterialScrim"), Opacity = 0 };
        var room = new Grid { RequestedTheme = ActualTheme, TabFocusNavigation = KeyboardNavigationMode.Cycle, Children = { shade, new Canvas { Children = { dialog } } } };

        // How high the open dialog is.
        inside.Measure(new Size(width, double.PositiveInfinity));
        double height = Math.Min(inside.DesiredSize.Height + (Picture is null ? 0 : width / PictureRatio) + 2, XamlRoot.Size.Height - 32);
        var to = new Rect((XamlRoot.Size.Width - width) / 2, Math.Max(16, (XamlRoot.Size.Height - height) / 2), width, height);

        void Go(Rect place, double shown, Action? done)
        {
            const double time = 300;
            DataKit.Glide(dialog, "(Canvas.Left)", place.X, time);
            DataKit.Glide(dialog, "(Canvas.Top)", place.Y, time);
            DataKit.Glide(dialog, "Width", place.Width, time);
            DataKit.Glide(dialog, "Height", place.Height, time);
            DataKit.Glide(title, "ScaleX", 0.7 + (0.3 * shown), time);
            DataKit.Glide(title, "ScaleY", 0.7 + (0.3 * shown), time);
            DataKit.Glide(title, "TranslateX", -8 * (1 - shown), time);
            DataKit.Glide(title, "TranslateY", -8 * (1 - shown), time);
            DataKit.Glide(details, "TranslateX", -8 * (1 - shown), time);
            DataKit.Glide(details, "TranslateY", -16 * (1 - shown), time);
            DataKit.Glide(body, "Opacity", shown, time);
            DataKit.Glide(close, "Opacity", shown, time);
            DataKit.Glide(shade, "Opacity", shown, time, done);
        }

        DataKit.Place(dialog, from.X, from.Y);
        (dialog.Width, dialog.Height) = (from.Width, from.Height);
        (body.Opacity, close.Opacity) = (0, 0);
        shade.Tapped += (_, _) => IsOpen = false;
        room.KeyDown += (_, e) =>
        {
            if (e.Key != VirtualKey.Escape) return;
            e.Handled = true;
            IsOpen = false;
        };
        _popup = NavigationKit.Cover(XamlRoot, room);
        _shrink = () => Go(NavigationKit.Place(this), 0, () =>
        {
            _popup.IsOpen = false;
            _popup = null;
            Opacity = 1;
            (Content as Control)?.Focus(FocusState.Programmatic);
        });
        _popup.IsOpen = true;
        Opacity = 0;
        Go(to, 1, null);
        DispatcherQueue.TryEnqueue(() => close.Focus(FocusState.Programmatic));
    }

    private Action? _shrink;

    private void Changed()
    {
        if (IsOpen) Toggle();
        else if (_shrink is { } shrink)
        {
            _shrink = null;
            shrink();
        }
    }
}
