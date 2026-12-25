using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;
using Windows.System;
using System.Threading.Tasks;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// Chooses the part of a picture to use. The frame stays and the picture moves under it: drag it, and zoom with the wheel, two
/// fingers or the slider. The picture always fills the frame. <see cref="Area"/> has the part, and <see cref="CropAsync"/> cuts it out.
/// </summary>
public sealed partial class LiteImageCropper : UserControl
{
    /// <summary>Identifies <see cref="Source"/>.</summary>
    public static readonly DependencyProperty SourceProperty = Property<LiteImageCropper, BitmapSource?>(nameof(Source), null, c => c.Load());

    /// <summary>Identifies <see cref="Aspect"/>.</summary>
    public static readonly DependencyProperty AspectProperty = Property<LiteImageCropper, double>(nameof(Aspect), 1d, c => c.Start());

    /// <summary>Identifies <see cref="MaxZoom"/>.</summary>
    public static readonly DependencyProperty MaxZoomProperty = Property<LiteImageCropper, double>(nameof(MaxZoom), 4d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsRound"/>.</summary>
    public static readonly DependencyProperty IsRoundProperty = Property<LiteImageCropper, bool>(nameof(IsRound), false, c => c.Draw());

    private readonly Kit _kit;
    private readonly Canvas _stage = new() { Height = 288 };
    private readonly Image _image = new() { Stretch = Stretch.Fill };
    private readonly Path _around = new(), _edge = new() { StrokeThickness = 2 }, _thirds = new() { StrokeThickness = 1, Opacity = 0 };
    private readonly Slider _slider = new() { Minimum = 1, StepFrequency = 0.05, SmallChange = 0.1, LargeChange = 0.5 };
    private CropMath _crop = new(1, 1, 1);
    private Rect _frame;

    /// <summary>Creates it without a picture.</summary>
    public LiteImageCropper()
    {
        _image.ImageOpened += (_, _) => Start();
        _slider.ValueChanged += (_, e) => ZoomTo(e.NewValue);
        _stage.SizeChanged += (_, _) => Draw();
        _stage.ManipulationMode = ManipulationModes.TranslateX | ManipulationModes.TranslateY | ManipulationModes.Scale;
        _stage.ManipulationStarted += (_, _) => DataKit.Glide(_thirds, "Opacity", 1);
        _stage.ManipulationCompleted += (_, _) => DataKit.Glide(_thirds, "Opacity", 0);
        _stage.ManipulationDelta += (_, e) =>
        {
            double scale = _frame.Width / _crop.Area.Width;
            _crop.Move(-e.Delta.Translation.X / scale, -e.Delta.Translation.Y / scale);
            if (e.Delta.Scale != 1) ZoomTo(_crop.Zoom * e.Delta.Scale);
            Draw();
        };
        _stage.PointerWheelChanged += (_, e) =>
        {
            ZoomTo(_crop.Zoom + (e.GetCurrentPoint(_stage).Properties.MouseWheelDelta / 1200d));
            e.Handled = true;
        };
        _stage.IsTabStop = true;
        _stage.KeyDown += (_, e) =>
        {
            double step = _crop.Area.Width / 10;
            var (x, y) = e.Key switch { VirtualKey.Left => (-step, 0d), VirtualKey.Right => (step, 0d), VirtualKey.Up => (0d, -step), VirtualKey.Down => (0d, step), _ => (0d, 0d) };
            if (x == 0 && y == 0) return;
            _crop.Move(x, y);
            Draw();
            e.Handled = true;
        };
        _stage.UseSystemFocusVisuals = true;
        _stage.Children.Add(_image);
        foreach (var part in new[] { _around, _thirds, _edge }) _stage.Children.Add(part);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People moved the picture or zoomed.</summary>
    public event EventHandler? AreaChanged;

    /// <summary>The picture.</summary>
    public BitmapSource? Source { get => (BitmapSource?)GetValue(SourceProperty); set => SetValue(SourceProperty, value); }

    /// <summary>The width of the part divided by its height.</summary>
    public double Aspect { get => (double)GetValue(AspectProperty); set => SetValue(AspectProperty, value); }

    /// <summary>How close people can zoom.</summary>
    public double MaxZoom { get => (double)GetValue(MaxZoomProperty); set => SetValue(MaxZoomProperty, value); }

    /// <summary>A round frame, for profile pictures. The result itself is still a square.</summary>
    public bool IsRound { get => (bool)GetValue(IsRoundProperty); set => SetValue(IsRoundProperty, value); }

    /// <summary>The chosen part, in pixels of the picture.</summary>
    public Rect Area => _crop.Area;

    /// <summary>From 1, where the picture just fills the frame, to <see cref="MaxZoom"/>.</summary>
    public double Zoom => _crop.Zoom;

    /// <summary>Zooms around the middle of the frame.</summary>
    public void ZoomTo(double zoom)
    {
        double before = _crop.Zoom;
        _crop.ZoomTo(Math.Clamp(zoom, 1, MaxZoom));
        _slider.Value = _crop.Zoom;
        if (_crop.Zoom != before) Draw();
    }

    /// <summary>Cuts the chosen part out of the file the picture came from.</summary>
    public async Task<SoftwareBitmap> CropAsync(IRandomAccessStream file)
    {
        var decoder = await BitmapDecoder.CreateAsync(file);
        // The file may have more pixels than the picture on the screen.
        double scale = _crop.Width > 0 ? decoder.OrientedPixelWidth / _crop.Width : 1;
        uint Cut(double value, uint most) => (uint)Math.Clamp(Math.Round(value * scale), 0, most);
        uint x = Cut(Area.X, decoder.OrientedPixelWidth - 1), y = Cut(Area.Y, decoder.OrientedPixelHeight - 1);
        var bounds = new BitmapBounds { X = x, Y = y, Width = Math.Clamp(Cut(Area.Width, decoder.OrientedPixelWidth), 1, decoder.OrientedPixelWidth - x), Height = Math.Clamp(Cut(Area.Height, decoder.OrientedPixelHeight), 1, decoder.OrientedPixelHeight - y) };
        return await decoder.GetSoftwareBitmapAsync(BitmapPixelFormat.Bgra8, BitmapAlphaMode.Premultiplied, new BitmapTransform { Bounds = bounds }, ExifOrientationMode.RespectExifOrientation, ColorManagementMode.ColorManageToSRgb);
    }

    private void Load()
    {
        _image.Source = Source;
        Start();
    }

    private void Start()
    {
        if (Source is { PixelWidth: > 0 } source) _crop = new CropMath(source.PixelWidth, source.PixelHeight, Aspect);
        _slider.Value = 1;
        Draw();
    }

    private void Update()
    {
        var words = NavigationKit.Words;
        _slider.Maximum = MaxZoom;
        AutomationProperties.SetName(_slider, words.Zoom);
        AutomationProperties.SetName(_stage, words.Picture);
        _stage.Background = _kit.Brush("LiteMuted");
        _around.Fill = _kit.Brush("LiteBg");
        _around.Opacity = 0.7;
        _edge.Stroke = _thirds.Stroke = new SolidColorBrush(Microsoft.UI.Colors.White);
        var stage = _kit.Host(_stage);
        stage.CornerRadius = new CornerRadius(8);
        Content = Kit.Column(12, stage, Kit.Columns("Auto,*", 12, _kit.Text(words.Zoom), _kit.Host(_slider)));
        Draw();
    }

    private void Draw()
    {
        double wide = _stage.ActualWidth, high = _stage.Height;
        if (wide <= 48) return;
        _stage.Clip = new RectangleGeometry { Rect = new Rect(0, 0, wide, high) };
        double width = Math.Min(wide - 48, (high - 48) * Aspect);
        _frame = new Rect((wide - width) / 2, (high - (width / Aspect)) / 2, width, width / Aspect);
        var area = _crop.Area;
        double scale = _frame.Width / area.Width;
        (_image.Width, _image.Height) = (_crop.Width * scale, _crop.Height * scale);
        DataKit.Place(_image, _frame.X - (area.X * scale), _frame.Y - (area.Y * scale));
        _edge.Data = Hole();
        _around.Data = new GeometryGroup { FillRule = FillRule.EvenOdd, Children = { new RectangleGeometry { Rect = new Rect(0, 0, wide, high) }, Hole() } };
        var lines = new GeometryGroup();
        for (int third = 1; third <= 2; third++)
        {
            double x = _frame.X + (_frame.Width * third / 3), y = _frame.Y + (_frame.Height * third / 3);
            lines.Children.Add(new LineGeometry { StartPoint = new Point(x, _frame.Top), EndPoint = new Point(x, _frame.Bottom) });
            lines.Children.Add(new LineGeometry { StartPoint = new Point(_frame.Left, y), EndPoint = new Point(_frame.Right, y) });
        }
        _thirds.Data = lines;
        AreaChanged?.Invoke(this, EventArgs.Empty);
    }

    private Geometry Hole() => IsRound
        ? new EllipseGeometry { Center = new Point(_frame.X + (_frame.Width / 2), _frame.Y + (_frame.Height / 2)), RadiusX = _frame.Width / 2, RadiusY = _frame.Height / 2 }
        : new RectangleGeometry { Rect = _frame };
}

/// <summary>The part of a picture in a frame. It never leaves the picture.</summary>
internal sealed class CropMath(double width, double height, double aspect)
{
    private double _x = width / 2, _y = height / 2;

    public double Width => width;

    public double Height => height;

    public double Zoom { get; private set; } = 1;

    public Rect Area
    {
        get
        {
            double wide = Math.Min(width, height * aspect) / Zoom, high = wide / aspect;
            return new Rect(Math.Max(0, _x - (wide / 2)), Math.Max(0, _y - (high / 2)), wide, high);
        }
    }

    public void ZoomTo(double zoom)
    {
        Zoom = zoom;
        Move(0, 0);
    }

    public void Move(double x, double y)
    {
        var part = Area;
        _x = (_x + x).Between(part.Width / 2, width - (part.Width / 2));
        _y = (_y + y).Between(part.Height / 2, height - (part.Height / 2));
    }
}
