using System;
using System.Collections;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// A row that runs past without an end, such as logos or quotes. It stops under the pointer, and people can stop it with its pause
/// button. When people turned animations off, it stands still and scrolls by hand.
/// </summary>
public sealed partial class LiteMarquee : UserControl
{
    /// <summary>Identifies <see cref="ItemsSource"/>.</summary>
    public static readonly DependencyProperty ItemsSourceProperty = Property<LiteMarquee, object>(nameof(ItemsSource), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="ItemTemplate"/>.</summary>
    public static readonly DependencyProperty ItemTemplateProperty = Property<LiteMarquee, DataTemplate>(nameof(ItemTemplate), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Duration"/>.</summary>
    public static readonly DependencyProperty DurationProperty = Property<LiteMarquee, double>(nameof(Duration), 40d, _ => { });

    /// <summary>Identifies <see cref="Spacing"/>.</summary>
    public static readonly DependencyProperty SpacingProperty = Property<LiteMarquee, double>(nameof(Spacing), 16d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsReversed"/>.</summary>
    public static readonly DependencyProperty IsReversedProperty = Property<LiteMarquee, bool>(nameof(IsReversed), false, _ => { });

    /// <summary>Identifies <see cref="Fades"/>.</summary>
    public static readonly DependencyProperty FadesProperty = Property<LiteMarquee, bool>(nameof(Fades), true, c => c._kit.Changed());

    private readonly Kit _kit;
    private bool _isHovered;

    /// <summary>Creates an empty row.</summary>
    public LiteMarquee()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The items. They are drawn more than once, so give data here and the look in <see cref="ItemTemplate"/>.</summary>
    public object? ItemsSource { get => GetValue(ItemsSourceProperty); set => SetValue(ItemsSourceProperty, value); }

    /// <summary>How an item looks. Without it the item is shown as text.</summary>
    public DataTemplate? ItemTemplate { get => (DataTemplate?)GetValue(ItemTemplateProperty); set => SetValue(ItemTemplateProperty, value); }

    /// <summary>Seconds for one round.</summary>
    public double Duration { get => (double)GetValue(DurationProperty); set => SetValue(DurationProperty, value); }

    /// <summary>The space between two items.</summary>
    public double Spacing { get => (double)GetValue(SpacingProperty); set => SetValue(SpacingProperty, value); }

    /// <summary>Runs to the right.</summary>
    public bool IsReversed { get => (bool)GetValue(IsReversedProperty); set => SetValue(IsReversedProperty, value); }

    /// <summary>Fades the two ends out into the Lite background.</summary>
    public bool Fades { get => (bool)GetValue(FadesProperty); set => SetValue(FadesProperty, value); }

    /// <summary>People stopped it with the button.</summary>
    public bool IsPaused { get; private set; }

    private StackPanel Row()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = Spacing };
        foreach (object item in ItemsSource as IEnumerable ?? Array.Empty<object>())
        {
            row.Children.Add(new ContentPresenter { Content = item, ContentTemplate = ItemTemplate, VerticalAlignment = VerticalAlignment.Center });
        }
        return row;
    }

    private void Update()
    {
        if (!Kit.Moves)
        {
            Content = new ScrollViewer
            {
                Content = Row(),
                HorizontalScrollMode = ScrollMode.Enabled,
                HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
                VerticalScrollMode = ScrollMode.Disabled,
                VerticalScrollBarVisibility = ScrollBarVisibility.Disabled,
            };
            return;
        }
        var belt = new Canvas();
        var rows = Enumerable.Range(0, 3).Select(_ => Row()).ToArray();
        for (int i = 0; i < rows.Length; i++)
        {
            // The same items again, so the row never shows its end.
            if (i > 0) EffectKit.Quiet(rows[i]);
            rows[i].RenderTransform = new TranslateTransform();
            belt.Children.Add(rows[i]);
        }
        rows[0].SizeChanged += (_, e) => belt.Height = e.NewSize.Height;
        belt.SizeChanged += (_, e) => belt.Clip = new RectangleGeometry { Rect = new Rect(0, 0, e.NewSize.Width, e.NewSize.Height) };
        EffectKit.Moving(belt, seconds =>
        {
            // A short row stands further apart, so that two copies always fill the width.
            double step = Math.Max(rows[0].ActualWidth + Spacing, belt.ActualWidth / 2 + 1), round = EffectKit.Share(seconds / Duration);
            for (int i = 0; i < rows.Length; i++) ((TranslateTransform)rows[i].RenderTransform).X = step * (i - (IsReversed ? 1 - round : round));
        }, () => !IsPaused && !_isHovered);

        Button button = null!;
        button = _kit.IconButton(IsPaused ? "\uE768" : "\uE769", IsPaused ? LiteEffectLabels.Current.PlayRow : LiteEffectLabels.Current.PauseRow, () =>
        {
            IsPaused = !IsPaused;
            ((FontIcon)button.Content).Glyph = IsPaused ? "\uE768" : "\uE769";
            button.Describe(IsPaused ? LiteEffectLabels.Current.PlayRow : LiteEffectLabels.Current.PauseRow);
        });
        (button.HorizontalAlignment, button.VerticalAlignment) = (HorizontalAlignment.Right, VerticalAlignment.Bottom);
        button.Background = _kit.Brush("LiteBg");
        void Show() => button.Opacity = _isHovered || IsPaused || button.FocusState == FocusState.Keyboard ? 1 : 0;
        button.GotFocus += (_, _) => Show();
        button.LostFocus += (_, _) => Show();
        Show();

        var room = new Grid { Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent), Children = { belt } };
        if (Fades)
        {
            var solid = _kit.Color("LiteBgColor");
            room.Children.Add(End(HorizontalAlignment.Left, EffectKit.Gradient(0, 1, solid, solid.Fade(0))));
            room.Children.Add(End(HorizontalAlignment.Right, EffectKit.Gradient(0, 1, solid.Fade(0), solid)));
        }
        room.Children.Add(button);
        room.PointerEntered += (_, _) => Hover(true);
        room.PointerExited += (_, _) => Hover(false);
        Content = room;

        void Hover(bool isHovered)
        {
            _isHovered = isHovered;
            Show();
        }
    }

    private static Rectangle End(HorizontalAlignment side, Brush brush) => EffectKit.Decorative(new Rectangle { Width = 48, HorizontalAlignment = side, Fill = brush });
}
