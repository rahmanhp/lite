using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Runtime.InteropServices.WindowsRuntime;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;

namespace LiteDS.Blocks;

/// <summary>A photo in <see cref="LitePhotoGalleryBlock"/>.</summary>
/// <param name="Image">The picture.</param>
/// <param name="Description">Says what the photo shows, for people who cannot see it.</param>
/// <param name="Caption">The line under the open photo.</param>
/// <param name="Tag">A place in the tags of the words, from 0.</param>
public sealed record LiteGalleryPhoto(ImageSource Image, string Description, string Caption, int Tag);

/// <summary>The words of <see cref="LitePhotoGalleryBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LitePhotoGalleryWords
{
    public string Heading { get; set; } = "A week in the hills";
    public string Lead { get; set; } = "Five photos, December 2026";

    /// <summary>What Narrator reads for a photo. {0} is its description.</summary>
    public string Open { get; set; } = "Open {0}";
    public IReadOnlyList<string> Tags { get; set; } = ["Morning", "Day", "Evening"];
}

/// <summary>Photos in a grid with a large first one. A click opens a photo in full, and the arrow keys go to the next.</summary>
public sealed partial class LitePhotoGalleryBlock : UserControl
{
    private const double Narrow = 680;
    private readonly LiteLightbox _lightbox = new();
    private List<LiteGalleryPhoto> _shown = [];
    private int _columns = 4;

    public LitePhotoGalleryBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>Set it before the block is shown.</summary>
    public LitePhotoGalleryWords Words { get; set; } = new();

    /// <summary>The defaults are drawings, so the example needs no files. Set it before the block is shown.</summary>
    public IReadOnlyList<LiteGalleryPhoto> Photos { get; set; } =
    [
        new(Hills(0.48, 0xDFEAFF, 0xFFF5EC, 0x6C9AFF, 0x0833AF), "First light over the hills", "Monday, 5:40", 0),
        new(Hills(0.22, 0xECF9FF, 0xFEE4CF, 0x7BD38F, 0x006C2F), "Green hills at noon", "Tuesday, 12:10", 1),
        new(Hills(0.5, 0xFBCBA3, 0xFFF4F2, 0xFF9E93, 0x660005), "A red evening", "Wednesday, 17:55", 2),
        new(Hills(0.25, 0x02165A, 0xDFEAFF, 0x0D41DA, 0x052482), "The moon above the valley", "Thursday, 21:30", 2),
        new(Hills(0.28, 0x65CBF1, 0xFFFFFF, 0x3BBA63, 0x006C2F), "A clear afternoon", "Saturday, 14:45", 1),
    ];

    private void Fill()
    {
        Chips.Filters = Words.Tags.Select((tag, i) => new LiteFilter(i.ToString(CultureInfo.InvariantCulture), tag)).ToList();
        Show();
    }

    /// <summary>Shows the photos with a chosen tag, or all of them.</summary>
    private void Show()
    {
        var tags = Chips.Filters.Select((filter, i) => (filter.IsOn, i)).Where(tag => tag.IsOn).Select(tag => tag.i).ToHashSet();
        _shown = Photos.Where(photo => tags.Count == 0 || tags.Contains(photo.Tag)).ToList();
        First.Child = _shown.Count > 0 ? Tile(0) : null;
        First.Visibility = _shown.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        Rest.Children.Clear();
        Rest.ColumnDefinitions.Clear();
        Rest.RowDefinitions.Clear();
        for (int i = 0; i < _columns; i++) Rest.ColumnDefinitions.Add(new ColumnDefinition());
        for (int i = 1; i < _shown.Count; i++)
        {
            int at = i - 1;
            if (at % _columns == 0) Rest.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            var tile = new Border { CornerRadius = new CornerRadius(8), Child = Tile(i) };
            // As high as it is wide.
            tile.SizeChanged += (_, e) => tile.Height = e.NewSize.Width;
            Grid.SetColumn(tile, at % _columns);
            Grid.SetRow(tile, at / _columns);
            Rest.Children.Add(tile);
        }
    }

    private Button Tile(int index)
    {
        var photo = _shown[index];
        var tile = new Button
        {
            Padding = new Thickness(0),
            BorderThickness = new Thickness(0),
            HorizontalAlignment = HorizontalAlignment.Stretch,
            VerticalAlignment = VerticalAlignment.Stretch,
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
            VerticalContentAlignment = VerticalAlignment.Stretch,
            Content = new Border { Background = new ImageBrush { ImageSource = photo.Image, Stretch = Stretch.UniformToFill } },
        };
        AutomationProperties.SetName(tile, string.Format(Words.Open, photo.Description));
        tile.Click += (_, _) =>
        {
            _lightbox.Pictures = _shown.Select(shown => new LiteLightboxPicture(shown.Image, shown.Description, shown.Caption)).ToList();
            _lightbox.Open(XamlRoot, index);
        };
        return tile;
    }

    /// <summary>Four photos in a row, or two in a narrow window.</summary>
    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        int columns = e.NewSize.Width < Narrow ? 2 : 4;
        if (columns == _columns) return;
        _columns = columns;
        First.Height = columns == 2 ? 240 : 320;
        if (IsLoaded) Show();
    }

    private void OnFilters(object? sender, EventArgs e) => Show();

    /// <summary>Stands in for a real photo: the colors of the sky, the sun, the far hill and the near one.</summary>
    private static WriteableBitmap Hills(double sun, params uint[] colors)
    {
        const int size = 600;
        byte[] pixels = new byte[size * size * 4];
        for (int x = 0; x < size; x++)
        {
            double far = Hill((double)x / size, 0.68, 0.44, 0.57);
            double near = Hill((double)x / size, 0.83, 0.64, 0.75);
            for (int y = 0; y < size; y++)
            {
                double away = Math.Sqrt(Math.Pow(x - (0.68 * size), 2) + Math.Pow(y - (sun * size), 2));
                // How much of the pixel the sun and each hill cover, so their edges are smooth.
                Span<double> covers = [(0.11 * size) - away, y - (far * size), y - (near * size)];
                int at = ((y * size) + x) * 4;
                for (int part = 0; part < 3; part++)
                {
                    double value = (byte)(colors[0] >> (part * 8));
                    for (int i = 0; i < 3; i++) value += ((byte)(colors[i + 1] >> (part * 8)) - value) * Math.Clamp(covers[i] + 0.5, 0, 1);
                    pixels[at + part] = (byte)value;
                }
                pixels[at + 3] = 255;
            }
        }
        var picture = new WriteableBitmap(size, size);
        using var stream = picture.PixelBuffer.AsStream();
        stream.Write(pixels, 0, pixels.Length);
        return picture;
    }

    /// <summary>The height of a hill at one place: a curve from the left, by the top, to the right.</summary>
    private static double Hill(double at, double left, double top, double right)
    {
        double rest = 1 - at;
        return (left * rest * rest * rest) + (3 * top * rest * rest * at) + (3 * 1.2 * right * rest * at * at) + (right * at * at * at);
    }
}
