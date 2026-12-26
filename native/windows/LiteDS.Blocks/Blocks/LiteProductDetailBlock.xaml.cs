using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.UI;

namespace LiteDS.Blocks;

/// <summary>One color of the product in <see cref="LiteProductDetailBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people read.</param>
/// <param name="color">The color of the drawing that stands in for a photo.</param>
public sealed class LiteProductColor(string id, string name, Color color)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public Color Color { get; } = color;

    /// <summary>What each photo shows, for Narrator.</summary>
    public IReadOnlyList<string> Views { get; init; } = ["from the front", "turned to the left", "turned to the right"];

    /// <summary>Your photos, in the order of <see cref="Views"/>. Without them the block shows a drawing.</summary>
    public IReadOnlyList<ImageSource> Photos { get; init; } = [];
}

/// <summary>What someone puts in the cart from <see cref="LiteProductDetailBlock"/>.</summary>
/// <param name="colorId">The color.</param>
/// <param name="amount">How many.</param>
public sealed class LiteProductAddEventArgs(string colorId, int amount) : EventArgs
{
    public string ColorId { get; } = colorId;
    public int Amount { get; } = amount;
}

/// <summary>The words of <see cref="LiteProductDetailBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteProductDetailWords
{
    public string Photos { get; set; } = "Photos of the desk lamp";
    public string Heading { get; set; } = "Desk lamp";
    public string Price { get; set; } = "$48.00";
    public double Rating { get; set; } = 4.6;
    public string Reviews { get; set; } = "128 reviews";
    public string Stock { get; set; } = "In stock";
    public string Text { get; set; } = "A warm light that turns to where you need it. The shade is made of recycled steel.";
    public string Color { get; set; } = "Color";
    public IReadOnlyList<LiteProductColor> Colors { get; set; } =
    [
        new("blue", "Blue", ColorHelper.FromArgb(255, 23, 89, 255)),
        new("sand", "Sand", ColorHelper.FromArgb(255, 226, 132, 13)),
        new("green", "Green", ColorHelper.FromArgb(255, 0, 132, 57)),
    ];
    public string Amount { get; set; } = "How many";
    public string Add { get; set; } = "Add to cart";
    public string Added { get; set; } = "In your cart";
    public string Save { get; set; } = "Save for later";
    public string Delivery { get; set; } = "Free delivery in 2 to 4 days. Send it back within 30 days.";
    public string FactsTitle { get; set; } = "Size and material";
    public IReadOnlyList<LiteKeyValue> Facts { get; set; } =
    [
        new("Height", "42 cm"), new("Weight", "1.8 kg"), new("Material", "Recycled steel"), new("Bulb", "E27, 8 W, included"),
    ];
    public string CareTitle { get; set; } = "Care";
    public string Care { get; set; } = "Wipe it with a dry cloth. Unplug it first.";
}

/// <summary>One product to buy: photos that follow the color, the price, how many, and one button.</summary>
public sealed partial class LiteProductDetailBlock : UserControl
{
    private const double Narrow = 640;
    private bool _isAdded;

    public LiteProductDetailBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            Update();
            if (ColorPicker.ItemsSource is not null) return;
            ColorPicker.ItemsSource = Words.Colors.Select(color => color.Name).ToList();
            // Without its buttons it would not show the choice.
            ColorPicker.UpdateLayout();
            ColorPicker.SelectedIndex = 0;
        };
    }

    /// <summary>The person puts the product in the cart. Set <see cref="IsAdded"/> once it is there.</summary>
    public event EventHandler<LiteProductAddEventArgs>? AddClick;

    /// <summary>The person chooses the color with this id.</summary>
    public event EventHandler<string>? ColorChanged;

    /// <summary>The person saves the product for later, or not anymore: <see cref="IsSaved"/> has the new value.</summary>
    public event EventHandler? SavedChanged;
    public event EventHandler? ReviewsClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteProductDetailWords Words { get; set; } = new();

    public bool IsSaved { get => SaveButton.IsChecked == true; set => SaveButton.IsChecked = value; }

    /// <summary>The chosen color is in the cart. Another color turns it off.</summary>
    public bool IsAdded
    {
        get => _isAdded;
        set
        {
            _isAdded = value;
            if (IsLoaded) Update();
        }
    }

    private LiteProductColor Chosen => Words.Colors[Math.Max(0, ColorPicker.SelectedIndex)];

    private void Update() => AddButton.Content = IsAdded ? Words.Added : Words.Add;

    private void ShowPhotos()
    {
        Photos.Slides.Clear();
        for (int i = 0; i < Chosen.Views.Count; i++) Photos.Slides.Add(Photo(Chosen, i));
        Photos.GoTo(0);
    }

    /// <summary>A photo, or a drawing of the lamp in its color.</summary>
    private Grid Photo(LiteProductColor color, int view)
    {
        var (r, g, b) = (color.Color.R, color.Color.G, color.Color.B);
        FrameworkElement picture = view < color.Photos.Count
            ? new Image { Source = color.Photos[view], Stretch = Stretch.UniformToFill }
            : new FontIcon
            {
                Glyph = "\uEA80",
                FontSize = 128,
                Foreground = new SolidColorBrush(color.Color),
                RenderTransformOrigin = new(0.5, 0.5),
                RenderTransform = new RotateTransform { Angle = (view % 3) switch { 1 => -14, 2 => 12, _ => 0 } },
            };
        AutomationProperties.SetName(picture, $"{Words.Heading}, {color.Name}, {color.Views[view]}");
        var photo = new Grid
        {
            Height = 288,
            CornerRadius = new CornerRadius(8),
            Background = new SolidColorBrush(ColorHelper.FromArgb(40, r, g, b)),
        };
        photo.Children.Add(picture);
        return photo;
    }

    private void OnColor(object sender, SelectionChangedEventArgs e)
    {
        if (ColorPicker.SelectedIndex < 0) return;
        bool isFirst = Photos.Slides.Count == 0;
        ShowPhotos();
        if (isFirst) return;
        IsAdded = false;
        ColorChanged?.Invoke(this, Chosen.Id);
    }

    private void OnAdd(object sender, RoutedEventArgs e) =>
        AddClick?.Invoke(this, new(Chosen.Id, double.IsNaN(Amount.Value) ? 1 : (int)Amount.Value));

    private void OnSave(object sender, RoutedEventArgs e) => SavedChanged?.Invoke(this, EventArgs.Empty);

    private void OnReviews(object sender, RoutedEventArgs e) => ReviewsClick?.Invoke(this, EventArgs.Empty);

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        double width = isNarrow ? Math.Max(200, e.NewSize.Width - 48) : 352;
        First.Width = new GridLength(width);
        Photos.SlideWidth = width;
        Parts.ColumnSpacing = isNarrow ? 0 : 32;
        Grid.SetColumn(Facts, isNarrow ? 0 : 1);
        Grid.SetRow(Facts, isNarrow ? 1 : 0);
    }
}
