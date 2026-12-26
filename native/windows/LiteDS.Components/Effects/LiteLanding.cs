using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// Cards of different sizes that fit together: one column, then two from 480, then three from 720, by the width it gets. A card
/// says how much it takes with <see cref="LiteBentoCard.Columns"/> and <see cref="LiteBentoCard.Rows"/>.
/// </summary>
public sealed partial class LiteBentoGrid : Panel
{
    /// <summary>Identifies <see cref="RowHeight"/>.</summary>
    public static readonly DependencyProperty RowHeightProperty = Property<LiteBentoGrid, double>(nameof(RowHeight), 200d, c => c.InvalidateMeasure());

    /// <summary>Identifies <see cref="Spacing"/>.</summary>
    public static readonly DependencyProperty SpacingProperty = Property<LiteBentoGrid, double>(nameof(Spacing), 16d, c => c.InvalidateMeasure());

    private List<Cell> _cells = [];
    private double[] _heights = [];

    /// <summary>The least height of a row.</summary>
    public double RowHeight { get => (double)GetValue(RowHeightProperty); set => SetValue(RowHeightProperty, value); }

    /// <summary>The space between two cards.</summary>
    public double Spacing { get => (double)GetValue(SpacingProperty); set => SetValue(SpacingProperty, value); }

    /// <summary>Puts each card in the first free place, so that small cards fill the holes next to large ones.</summary>
    internal static List<Cell> Plan(IEnumerable<(int Columns, int Rows)> spans, int columns)
    {
        var taken = new HashSet<(int, int)>();
        var cells = new List<Cell>();
        foreach (var span in spans)
        {
            // On one column a card is as high as it needs to be.
            int wide = Math.Clamp(span.Columns, 1, columns), high = columns == 1 ? 1 : Math.Max(1, span.Rows);
            for (int at = 0; ; at++)
            {
                var (row, column) = (at / columns, at % columns);
                if (column + wide > columns) continue;
                var spots = Enumerable.Range(row, high).SelectMany(y => Enumerable.Range(column, wide).Select(x => (y, x))).ToList();
                if (spots.Any(taken.Contains)) continue;
                taken.UnionWith(spots);
                cells.Add(new Cell(column, row, wide, high));
                break;
            }
        }
        return cells;
    }

    /// <inheritdoc/>
    protected override Size MeasureOverride(Size availableSize)
    {
        double width = double.IsInfinity(availableSize.Width) ? 720 : availableSize.Width;
        int columns = width < 480 ? 1 : width < 720 ? 2 : 3;
        _cells = Plan(Children.Select(child => child is LiteBentoCard card ? (card.Columns, card.Rows) : (1, 1)), columns);
        _heights = [.. Enumerable.Repeat(RowHeight, _cells.Count == 0 ? 0 : _cells.Max(cell => cell.Row + cell.Rows))];
        double side = Side(width, columns);
        // Small cards first: a large one may already have the room it needs then.
        foreach (int i in Enumerable.Range(0, _cells.Count).OrderBy(i => _cells[i].Rows))
        {
            var cell = _cells[i];
            Children[i].Measure(new Size(Span(side, cell.Columns), double.PositiveInfinity));
            double missing = Children[i].DesiredSize.Height - Tall(cell);
            if (missing > 0) _heights[cell.Row + cell.Rows - 1] += missing;
        }
        return new Size(width, _heights.Sum() + Spacing * Math.Max(0, _heights.Length - 1));
    }

    /// <inheritdoc/>
    protected override Size ArrangeOverride(Size finalSize)
    {
        int columns = finalSize.Width < 480 ? 1 : finalSize.Width < 720 ? 2 : 3;
        double side = Side(finalSize.Width, columns);
        for (int i = 0; i < _cells.Count; i++)
        {
            var cell = _cells[i];
            double top = _heights.Take(cell.Row).Sum() + Spacing * cell.Row;
            Children[i].Arrange(new Rect(cell.Column * (side + Spacing), top, Span(side, cell.Columns), Tall(cell)));
        }
        return finalSize;
    }

    private double Side(double width, int columns) => Math.Max(0, (width - Spacing * (columns - 1)) / columns);

    private double Span(double side, int count) => side * count + Spacing * (count - 1);

    private double Tall(Cell cell) => _heights.Skip(cell.Row).Take(cell.Rows).Sum() + Spacing * (cell.Rows - 1);

    internal readonly record struct Cell(int Column, int Row, int Columns, int Rows);
}

/// <summary>One card of a <see cref="LiteBentoGrid"/>: a picture or a small demo, with the title and a line of text under it.</summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Picture))]
public sealed partial class LiteBentoCard : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteBentoCard, string>(nameof(Title), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Description"/>.</summary>
    public static readonly DependencyProperty DescriptionProperty = Property<LiteBentoCard, string>(nameof(Description), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Glyph"/>.</summary>
    public static readonly DependencyProperty GlyphProperty = Property<LiteBentoCard, string>(nameof(Glyph), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Picture"/>.</summary>
    public static readonly DependencyProperty PictureProperty = Property<LiteBentoCard, FrameworkElement>(nameof(Picture), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Columns"/>.</summary>
    public static readonly DependencyProperty ColumnsProperty = Property<LiteBentoCard, int>(nameof(Columns), 1, c => (c.Parent as LiteBentoGrid)?.InvalidateMeasure());

    /// <summary>Identifies <see cref="Rows"/>.</summary>
    public static readonly DependencyProperty RowsProperty = Property<LiteBentoCard, int>(nameof(Rows), 1, c => (c.Parent as LiteBentoGrid)?.InvalidateMeasure());

    private readonly Kit _kit;
    private EventHandler? _click;

    /// <summary>Creates an empty card.</summary>
    public LiteBentoCard()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People chose the card. With a handler, the whole card is a button.</summary>
    public event EventHandler? Click
    {
        add
        {
            _click += value;
            _kit.Changed();
        }
        remove
        {
            _click -= value;
            _kit.Changed();
        }
    }

    /// <summary>The title.</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>One line or two under the title.</summary>
    public string? Description { get => (string?)GetValue(DescriptionProperty); set => SetValue(DescriptionProperty, value); }

    /// <summary>A sign of Segoe Fluent Icons over the title.</summary>
    public string? Glyph { get => (string?)GetValue(GlyphProperty); set => SetValue(GlyphProperty, value); }

    /// <summary>The picture or demo at the top.</summary>
    public FrameworkElement? Picture { get => (FrameworkElement?)GetValue(PictureProperty); set => SetValue(PictureProperty, value); }

    /// <summary>How many columns it takes, when there is space for them.</summary>
    public int Columns { get => (int)GetValue(ColumnsProperty); set => SetValue(ColumnsProperty, value); }

    /// <summary>How many rows it takes, when there is more than one column.</summary>
    public int Rows { get => (int)GetValue(RowsProperty); set => SetValue(RowsProperty, value); }

    private void Update()
    {
        FontIcon? icon = null;
        if (Glyph is not null)
        {
            icon = _kit.Icon(Glyph, "LiteLink", 20);
            (icon.HorizontalAlignment, icon.Margin) = (HorizontalAlignment.Left, new Thickness(0, 0, 0, 8));
        }
        var words = Kit.Column(4, icon, _kit.Heading(Title), string.IsNullOrEmpty(Description) ? null : _kit.Text(Description, "ChatMuted"));
        words.Margin = new Thickness(20);
        FrameworkElement parts = Kit.Rows("*,Auto", Picture is null ? null : _kit.Host(Picture), words);
        if (_click is not null)
        {
            var button = _kit.RowButton(parts, Kit.Join(Title, Description), () => _click?.Invoke(this, EventArgs.Empty), 0);
            button.Padding = new Thickness(0);
            (button.VerticalAlignment, button.VerticalContentAlignment) = (VerticalAlignment.Stretch, VerticalAlignment.Stretch);
            parts = button;
        }
        Content = _kit.Card(parts, 0);
    }
}

/// <summary>How a <see cref="LiteTestimonialCard"/> looks.</summary>
public enum LiteTestimonialSize
{
    /// <summary>In a card of its own.</summary>
    Medium,

    /// <summary>In large words without a box.</summary>
    Large,
}

/// <summary>What somebody said about a product, with their name, picture and job.</summary>
public sealed partial class LiteTestimonialCard : UserControl
{
    /// <summary>Identifies <see cref="Quote"/>.</summary>
    public static readonly DependencyProperty QuoteProperty = Property<LiteTestimonialCard, string>(nameof(Quote), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Person"/>.</summary>
    public static readonly DependencyProperty PersonProperty = Property<LiteTestimonialCard, LitePerson>(nameof(Person), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Rating"/>.</summary>
    public static readonly DependencyProperty RatingProperty = Property<LiteTestimonialCard, double>(nameof(Rating), 0d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Size"/>.</summary>
    public static readonly DependencyProperty SizeProperty = Property<LiteTestimonialCard, LiteTestimonialSize>(nameof(Size), LiteTestimonialSize.Medium, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Logo"/>.</summary>
    public static readonly DependencyProperty LogoProperty = Property<LiteTestimonialCard, FrameworkElement>(nameof(Logo), null, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty card.</summary>
    public LiteTestimonialCard()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What they said.</summary>
    public string Quote { get => (string)GetValue(QuoteProperty); set => SetValue(QuoteProperty, value); }

    /// <summary>Who said it. Their details are the job and company.</summary>
    public LitePerson? Person { get => (LitePerson?)GetValue(PersonProperty); set => SetValue(PersonProperty, value); }

    /// <summary>Stars, from 1 to 5. 0 shows none.</summary>
    public double Rating { get => (double)GetValue(RatingProperty); set => SetValue(RatingProperty, value); }

    /// <summary>In a card or in large words.</summary>
    public LiteTestimonialSize Size { get => (LiteTestimonialSize)GetValue(SizeProperty); set => SetValue(SizeProperty, value); }

    /// <summary>The logo of the company.</summary>
    public FrameworkElement? Logo { get => (FrameworkElement?)GetValue(LogoProperty); set => SetValue(LogoProperty, value); }

    private void Update()
    {
        bool isLarge = Size == LiteTestimonialSize.Large;
        var side = isLarge ? HorizontalAlignment.Center : HorizontalAlignment.Left;
        var logo = Logo is null ? null : _kit.Host(Logo);
        if (logo is not null) logo.HorizontalAlignment = side;
        var stars = Rating <= 0 ? null : new RatingControl { Value = Rating, IsReadOnly = true, IsTabStop = false, HorizontalAlignment = side };
        var quote = _kit.Text(Quote);
        if (isLarge)
        {
            (quote.FontSize, quote.LineHeight, quote.TextAlignment) = (24, 32, TextAlignment.Center);
        }
        StackPanel? person = null;
        if (Person is not null)
        {
            person = Kit.Say(Kit.Row(12, _kit.Person(Person, 40), _kit.Lines(Person.Name, Person.Details)), Kit.Join(Person.Name, Person.Details));
            person.HorizontalAlignment = side;
        }
        var parts = Kit.Column(isLarge ? 24 : 16, logo, stars, quote, person);
        MaxWidth = isLarge ? 720 : 384;
        Content = isLarge ? parts : _kit.Card(parts, 20);
    }
}

/// <summary>A button with a light that passes over it now and then, for the one main action of a window.</summary>
public sealed partial class LiteShimmerButton : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteShimmerButton, string>(nameof(Text), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Duration"/>.</summary>
    public static readonly DependencyProperty DurationProperty = Property<LiteShimmerButton, double>(nameof(Duration), 4d, _ => { });

    private readonly Kit _kit;

    /// <summary>Creates a button without words.</summary>
    public LiteShimmerButton()
    {
        HorizontalAlignment = HorizontalAlignment.Left;
        IsEnabledChanged += (_, _) => _kit?.Changed();
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People pressed it.</summary>
    public event RoutedEventHandler? Click;

    /// <summary>What it does.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>Seconds from one pass of the light to the next.</summary>
    public double Duration { get => (double)GetValue(DurationProperty); set => SetValue(DurationProperty, value); }

    private void Update()
    {
        var button = _kit.Button(Text, () => Click?.Invoke(this, new RoutedEventArgs()), "AccentButtonStyle");
        button.HorizontalAlignment = HorizontalAlignment.Stretch;
        var room = new Grid { Children = { button } };
        if (IsEnabled)
        {
            var light = _kit.Color("LitePrimaryFgColor");
            var brush = EffectKit.Gradient(-0.6, -0.1, light.Fade(0), light.Fade(0.25), light.Fade(0));
            var band = EffectKit.Decorative(new Border { CornerRadius = button.CornerRadius, Background = brush });
            room.Children.Add(EffectKit.Moving(band, seconds =>
            {
                double at = EffectKit.EaseInOut(Math.Min(1, EffectKit.Share(seconds / Duration) * 2)) * 1.7 - 0.6;
                (brush.StartPoint, brush.EndPoint) = (new Point(at, 0.4), new Point(at + 0.5, 0.6));
            }));
        }
        Content = room;
    }
}

/// <summary>
/// A button that leans towards the pointer when it comes near, and goes back. When people turned animations off, it stays put.
/// </summary>
public sealed partial class LiteMagneticButton : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteMagneticButton, string>(nameof(Text), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Reach"/>.</summary>
    public static readonly DependencyProperty ReachProperty = Property<LiteMagneticButton, double>(nameof(Reach), 32d, _ => { });

    /// <summary>Identifies <see cref="Strength"/>.</summary>
    public static readonly DependencyProperty StrengthProperty = Property<LiteMagneticButton, double>(nameof(Strength), 0.3, _ => { });

    private readonly Kit _kit;
    private readonly TranslateTransform _lean = new();
    private readonly PointerEventHandler _moved, _left;
    private UIElement? _window;
    private bool _isNear;

    /// <summary>Creates a button without words.</summary>
    public LiteMagneticButton()
    {
        HorizontalAlignment = HorizontalAlignment.Left;
        // The window tells where the pointer is, so the room around the button takes no clicks from others.
        _moved = (_, e) => Follow(e.GetCurrentPoint(this).Position);
        _left = (_, _) => Follow(null);
        Loaded += (_, _) =>
        {
            if (!Kit.Moves) return;
            _window?.RemoveHandler(PointerMovedEvent, _moved);
            _window?.RemoveHandler(PointerExitedEvent, _left);
            _window = XamlRoot.Content;
            _window?.AddHandler(PointerMovedEvent, _moved, true);
            _window?.AddHandler(PointerExitedEvent, _left, true);
        };
        Kit.Gone(this, () =>
        {
            _window?.RemoveHandler(PointerMovedEvent, _moved);
            _window?.RemoveHandler(PointerExitedEvent, _left);
        });
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People pressed it.</summary>
    public event RoutedEventHandler? Click;

    /// <summary>What it does.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>How near the pointer has to be, from the edge.</summary>
    public double Reach { get => (double)GetValue(ReachProperty); set => SetValue(ReachProperty, value); }

    /// <summary>How much of the way it follows, from 0 to 1.</summary>
    public double Strength { get => (double)GetValue(StrengthProperty); set => SetValue(StrengthProperty, value); }

    /// <summary>How far the button moves for a pointer at this place, or nothing when it is too far away.</summary>
    internal static Point? Lean(Point pointer, double width, double height, double reach, double strength) =>
        pointer.X < -reach || pointer.Y < -reach || pointer.X > width + reach || pointer.Y > height + reach
            ? null : new Point((pointer.X - width / 2) * strength, (pointer.Y - height / 2) * strength);

    private void Update()
    {
        var button = _kit.Button(Text, () => Click?.Invoke(this, new RoutedEventArgs()), "AccentButtonStyle");
        button.RenderTransform = _lean;
        button.HorizontalAlignment = HorizontalAlignment.Stretch;
        Content = button;
    }

    private void Follow(Point? pointer)
    {
        var lean = pointer is { } at && IsEnabled ? Lean(at, ActualWidth, ActualHeight, Reach, Strength) : null;
        if (lean is null && !_isNear) return;
        _isNear = lean is not null;
        double milliseconds = EffectKit.Motion(_isNear ? "Fast" : "Slow");
        EffectKit.Glide(_lean, "X", lean?.X ?? 0, milliseconds);
        EffectKit.Glide(_lean, "Y", lean?.Y ?? 0, milliseconds);
    }
}

/// <summary>A card with a soft light under the pointer, on its face and on its border.</summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Body))]
public sealed partial class LiteSpotlightCard : UserControl
{
    /// <summary>Identifies <see cref="Body"/>.</summary>
    public static readonly DependencyProperty BodyProperty = Property<LiteSpotlightCard, FrameworkElement>(nameof(Body), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="LightSize"/>.</summary>
    public static readonly DependencyProperty LightSizeProperty = Property<LiteSpotlightCard, double>(nameof(LightSize), 360d, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty card.</summary>
    public LiteSpotlightCard()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What is on the card.</summary>
    public FrameworkElement? Body { get => (FrameworkElement?)GetValue(BodyProperty); set => SetValue(BodyProperty, value); }

    /// <summary>How wide the light is.</summary>
    public double LightSize { get => (double)GetValue(LightSizeProperty); set => SetValue(LightSizeProperty, value); }

    private void Update()
    {
        var card = _kit.Card(new Border { Child = Body is null ? null : _kit.Host(Body) }, 20);
        RadialGradientBrush face = Glow(0.12, LightSize * 0.35), edge = Glow(1, LightSize * 0.25);
        var light = EffectKit.Decorative(new Border { CornerRadius = card.CornerRadius, BorderThickness = card.BorderThickness, Background = face, BorderBrush = edge, Opacity = 0 });
        var room = new Grid { Children = { card, light } };
        room.PointerMoved += (_, e) => face.Center = face.GradientOrigin = edge.Center = edge.GradientOrigin = e.GetCurrentPoint(room).Position;
        room.PointerEntered += (_, _) => EffectKit.Glide(light, "Opacity", 1, EffectKit.Motion("Slow"));
        room.PointerExited += (_, _) => EffectKit.Glide(light, "Opacity", 0, EffectKit.Motion("Slow"));
        Content = room;
    }

    private RadialGradientBrush Glow(double opacity, double radius)
    {
        var color = _kit.Color("LiteLinkColor");
        var brush = new RadialGradientBrush { MappingMode = BrushMappingMode.Absolute, RadiusX = radius, RadiusY = radius };
        brush.GradientStops.Add(new GradientStop { Color = color.Fade(opacity), Offset = 0 });
        brush.GradientStops.Add(new GradientStop { Color = color.Fade(0), Offset = 1 });
        return brush;
    }
}

/// <summary>A card that leans towards the pointer, as if it had a depth. When people turned animations off, it lies flat.</summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Body))]
public sealed partial class LiteTiltCard : UserControl
{
    /// <summary>Identifies <see cref="Body"/>.</summary>
    public static readonly DependencyProperty BodyProperty = Property<LiteTiltCard, FrameworkElement>(nameof(Body), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Maximum"/>.</summary>
    public static readonly DependencyProperty MaximumProperty = Property<LiteTiltCard, double>(nameof(Maximum), 8d, _ => { });

    /// <summary>Identifies <see cref="Glares"/>.</summary>
    public static readonly DependencyProperty GlaresProperty = Property<LiteTiltCard, bool>(nameof(Glares), true, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty card.</summary>
    public LiteTiltCard()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What is on the card.</summary>
    public FrameworkElement? Body { get => (FrameworkElement?)GetValue(BodyProperty); set => SetValue(BodyProperty, value); }

    /// <summary>The steepest angle, in degrees.</summary>
    public double Maximum { get => (double)GetValue(MaximumProperty); set => SetValue(MaximumProperty, value); }

    /// <summary>A soft light that moves with the angle.</summary>
    public bool Glares { get => (bool)GetValue(GlaresProperty); set => SetValue(GlaresProperty, value); }

    private void Update()
    {
        var card = _kit.Card(new Border { Child = Body is null ? null : _kit.Host(Body) }, 0);
        var white = Microsoft.UI.Colors.White;
        var glow = new RadialGradientBrush();
        glow.GradientStops.Add(new GradientStop { Color = white.Fade(0.22), Offset = 0 });
        glow.GradientStops.Add(new GradientStop { Color = white.Fade(0), Offset = 1 });
        var light = EffectKit.Decorative(new Border { CornerRadius = card.CornerRadius, Background = glow, Opacity = 0 });
        var lean = new PlaneProjection();
        var face = new Grid { Projection = lean, Children = { card, light } };
        // The outer box stays flat, so the edge of the card can't run away from the pointer.
        var room = new Grid { Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent), Children = { face } };
        Content = room;
        if (!Kit.Moves) return;
        room.PointerMoved += (_, e) =>
        {
            var at = e.GetCurrentPoint(room).Position;
            double x = at.X / Math.Max(1, room.ActualWidth) - 0.5, y = at.Y / Math.Max(1, room.ActualHeight) - 0.5;
            glow.Center = glow.GradientOrigin = new Point(x + 0.5, y + 0.5);
            EffectKit.Glide(lean, "RotationX", y * 2 * Maximum, EffectKit.Motion("Fast"));
            EffectKit.Glide(lean, "RotationY", -x * 2 * Maximum, EffectKit.Motion("Fast"));
        };
        room.PointerEntered += (_, _) => EffectKit.Glide(light, "Opacity", Glares ? 1 : 0, EffectKit.Motion("Slow"));
        room.PointerExited += (_, _) =>
        {
            EffectKit.Glide(light, "Opacity", 0, EffectKit.Motion("Slow"));
            EffectKit.Glide(lean, "RotationX", 0, EffectKit.Motion("Slow"));
            EffectKit.Glide(lean, "RotationY", 0, EffectKit.Motion("Slow"));
        };
    }
}
