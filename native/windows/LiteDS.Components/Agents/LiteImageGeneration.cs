using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Where one image is.</summary>
public enum LiteImageStatus
{
    /// <summary>It is there.</summary>
    Done,

    /// <summary>Its turn has not come.</summary>
    Waiting,

    /// <summary>It is being made.</summary>
    Creating,

    /// <summary>It could not be made.</summary>
    Error,
}

/// <summary>One image of a <see cref="LiteImageGeneration"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Description">What is on it, in words.</param>
/// <param name="Image">The picture. While it is made, a rough version shows up and gets clearer with the progress.</param>
/// <param name="Status">Where it is.</param>
/// <param name="Progress">0 to 1 while it is made. Null when you don't know.</param>
public sealed record LiteGeneratedImage(string Id, string Description, ImageSource? Image = null, LiteImageStatus Status = LiteImageStatus.Done, double? Progress = null);

/// <summary>
/// Images while they are made and after. The room for each one is there from the start, so nothing jumps; a field of dots
/// moves while it waits, then the picture comes up. One image, or two to four to choose from.
/// </summary>
public sealed partial class LiteImageGeneration : UserControl
{
    /// <summary>Identifies <see cref="Images"/>.</summary>
    public static readonly DependencyProperty ImagesProperty = Property<LiteImageGeneration, IReadOnlyList<LiteGeneratedImage>>(nameof(Images), [], c => c.OnImagesChanged());

    /// <summary>Identifies <see cref="Prompt"/>.</summary>
    public static readonly DependencyProperty PromptProperty = Property<LiteImageGeneration, string>(nameof(Prompt), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Ratio"/>.</summary>
    public static readonly DependencyProperty RatioProperty = Property<LiteImageGeneration, double>(nameof(Ratio), 1, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanChoose"/>.</summary>
    public static readonly DependencyProperty CanChooseProperty = Property<LiteImageGeneration, bool>(nameof(CanChoose), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="ChosenId"/>.</summary>
    public static readonly DependencyProperty ChosenIdProperty = Property<LiteImageGeneration, string>(nameof(ChosenId), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanDownload"/>.</summary>
    public static readonly DependencyProperty CanDownloadProperty = Property<LiteImageGeneration, bool>(nameof(CanDownload), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanRetry"/>.</summary>
    public static readonly DependencyProperty CanRetryProperty = Property<LiteImageGeneration, bool>(nameof(CanRetry), false, c => c._kit.Changed());

    private const double Gap = 8;

    private readonly Kit _kit;
    private bool _isBusy;

    /// <summary>Creates a control without images.</summary>
    public LiteImageGeneration()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person chose an image. <see cref="ChosenId"/> has the new value.</summary>
    public event EventHandler? ChosenIdChanged;

    /// <summary>The person pressed Download on an image.</summary>
    public event EventHandler<LiteGeneratedImage>? DownloadClick;

    /// <summary>The person pressed Try again on an image.</summary>
    public event EventHandler<LiteGeneratedImage>? RetryClick;

    /// <summary>The images. Give a new list when something changes.</summary>
    public IReadOnlyList<LiteGeneratedImage> Images { get => (IReadOnlyList<LiteGeneratedImage>)GetValue(ImagesProperty); set => SetValue(ImagesProperty, value); }

    /// <summary>What people asked for, shown under the images.</summary>
    public string? Prompt { get => (string?)GetValue(PromptProperty); set => SetValue(PromptProperty, value); }

    /// <summary>Width divided by height.</summary>
    public double Ratio { get => (double)GetValue(RatioProperty); set => SetValue(RatioProperty, value); }

    /// <summary>Makes the finished images buttons, to choose one to go on with.</summary>
    public bool CanChoose { get => (bool)GetValue(CanChooseProperty); set => SetValue(CanChooseProperty, value); }

    /// <summary>The chosen image.</summary>
    public string? ChosenId { get => (string?)GetValue(ChosenIdProperty); set => SetValue(ChosenIdProperty, value); }

    /// <summary>Shows Download on every finished image.</summary>
    public bool CanDownload { get => (bool)GetValue(CanDownloadProperty); set => SetValue(CanDownloadProperty, value); }

    /// <summary>Shows Try again on an image that failed.</summary>
    public bool CanRetry { get => (bool)GetValue(CanRetryProperty); set => SetValue(CanRetryProperty, value); }

    private static bool IsWaiting(LiteGeneratedImage image) => image.Status is LiteImageStatus.Waiting or LiteImageStatus.Creating;

    private static string Progress(LiteGeneratedImage image) =>
        image.Status == LiteImageStatus.Waiting ? Kit.Words.InQueue : Kit.Words.Creating(image.Progress is { } part ? (int)Math.Round(part * 100) : null);

    private void OnImagesChanged()
    {
        _kit.Changed();
        bool isBusy = Images.Any(IsWaiting);
        int done = Images.Count(image => image.Status == LiteImageStatus.Done);
        if (isBusy && !_isBusy) this.Announce(Kit.Words.Creating(null));
        if (!isBusy && _isBusy && done > 0) this.Announce(Kit.Words.ImagesReady(done));
        _isBusy = isBusy;
    }

    private void Update()
    {
        var grid = new Grid { ColumnSpacing = Gap, RowSpacing = Gap };
        int columns = Images.Count > 1 ? 2 : 1;
        for (int i = 0; i < columns; i++) grid.ColumnDefinitions.Add(new ColumnDefinition());
        for (int i = 0; i < Images.Count; i++)
        {
            if (i % columns == 0) grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            var tile = Tile(Images[i]);
            Grid.SetColumn(tile, i % columns);
            Grid.SetRow(tile, i / columns);
            grid.Children.Add(tile);
        }
        Content = Kit.Column(12, grid, string.IsNullOrEmpty(Prompt) ? null : _kit.Text(Prompt, "ChatCaption"));
    }

    private Border Tile(LiteGeneratedImage image)
    {
        bool isDone = image.Status == LiteImageStatus.Done, isChosen = isDone && CanChoose && ChosenId == image.Id;
        var picture = Picture(image);
        var tile = new Grid { CornerRadius = new CornerRadius(8) };
        if (isDone && CanChoose)
        {
            var button = _kit.RowButton(picture, Kit.Words.ChooseImage(image.Description), () => Choose(image.Id), 0);
            button.Padding = button.BorderThickness = new Thickness(0);
            button.CornerRadius = new CornerRadius(8);
            AutomationProperties.SetItemStatus(button, isChosen ? Kit.Words.Done : "");
            tile.Children.Add(button);
        }
        else
        {
            string state = image.Status switch
            {
                LiteImageStatus.Done => image.Description,
                LiteImageStatus.Error => Kit.Join(image.Description, Kit.Words.ImageFailed),
                _ => Kit.Join(image.Description, Progress(image)),
            };
            tile.Children.Add(Kit.Say(picture, state));
        }
        if (image.Status == LiteImageStatus.Error) tile.Children.Add(Failure(image));
        if (isChosen)
        {
            tile.Children.Add(new Border
            {
                Width = 24,
                Height = 24,
                Margin = new Thickness(8),
                CornerRadius = new CornerRadius(12),
                Background = _kit.Brush("LitePrimary"),
                HorizontalAlignment = HorizontalAlignment.Left,
                VerticalAlignment = VerticalAlignment.Top,
                Child = _kit.Icon(Kit.Check, "LitePrimaryFg", 12),
            });
        }
        if (isDone && CanDownload)
        {
            tile.Children.Add(new Border
            {
                Margin = new Thickness(8),
                CornerRadius = new CornerRadius(4),
                Background = _kit.Brush("LiteBg"),
                HorizontalAlignment = HorizontalAlignment.Right,
                VerticalAlignment = VerticalAlignment.Top,
                Child = _kit.IconButton("\uE896", Kit.Words.DownloadImage(image.Description), () => DownloadClick?.Invoke(this, image)),
            });
        }
        return new Border
        {
            CornerRadius = new CornerRadius(12),
            BorderThickness = new Thickness(isChosen ? 2 : 0),
            BorderBrush = _kit.Brush("LiteRing"),
            Padding = new Thickness(isChosen ? 2 : 0),
            VerticalAlignment = VerticalAlignment.Top,
            Child = tile,
        };
    }

    private Grid Picture(LiteGeneratedImage image)
    {
        bool isWaiting = IsWaiting(image);
        var picture = new Grid { Background = _kit.Brush("LiteMuted"), CornerRadius = new CornerRadius(8), HorizontalAlignment = HorizontalAlignment.Stretch };
        var dots = isWaiting ? Kit.Pulse(new Path { Fill = _kit.Brush("LiteLineStrong") }) : null;
        picture.SizeChanged += (_, e) =>
        {
            double height = Math.Round(e.NewSize.Width / Math.Max(Ratio, 0.01));
            if (Math.Abs(picture.Height - height) < 1) return;
            picture.Height = height;
            if (dots is not null) dots.Data = Dots(e.NewSize.Width, height);
        };
        picture.Height = 0;
        if (dots is not null) picture.Children.Add(dots);
        if (image.Image is not null && image.Status != LiteImageStatus.Error)
        {
            picture.Children.Add(new Image { Source = image.Image, Stretch = Stretch.UniformToFill, Opacity = isWaiting ? image.Progress ?? 0 : 1 });
        }
        if (isWaiting)
        {
            var text = _kit.Text(Progress(image), "ChatCaption", "LiteFg");
            text.FontWeight = FontWeights.SemiBold;
            var pill = _kit.Pill(text, "LiteBg");
            pill.Margin = new Thickness(8);
            pill.HorizontalAlignment = HorizontalAlignment.Left;
            pill.VerticalAlignment = VerticalAlignment.Bottom;
            picture.Children.Add(pill);
        }
        return picture;
    }

    private static GeometryGroup Dots(double width, double height)
    {
        const double step = 16;
        var dots = new GeometryGroup();
        for (double x = step / 2; x < width; x += step)
        {
            for (double y = step / 2; y < height; y += step)
            {
                double radius = 0.8 + (Math.Sin((x + y) / step * 0.45) + 1) / 2;
                dots.Children.Add(new EllipseGeometry { Center = new Point(x, y), RadiusX = radius, RadiusY = radius });
            }
        }
        return dots;
    }

    private StackPanel Failure(LiteGeneratedImage image)
    {
        var icon = _kit.Icon(Kit.Warning, "LiteDanger", 20);
        var text = _kit.Text(Kit.Words.ImageFailed, "ChatCaptionDanger");
        text.TextAlignment = TextAlignment.Center;
        var retry = CanRetry ? _kit.Button(LiteChatLabels.Current.Retry, () => RetryClick?.Invoke(this, image)) : null;
        if (retry is not null) retry.HorizontalAlignment = HorizontalAlignment.Center;
        var failure = Kit.Column(8, icon, text, retry);
        failure.Padding = new Thickness(12);
        failure.VerticalAlignment = VerticalAlignment.Center;
        return failure;
    }

    private void Choose(string id)
    {
        ChosenId = id;
        ChosenIdChanged?.Invoke(this, EventArgs.Empty);
    }
}
