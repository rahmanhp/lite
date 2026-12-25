using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A shape of the pictures in <see cref="LiteImageStudioBlock"/>.</summary>
/// <param name="name">What people see.</param>
/// <param name="ratio">The width divided by the height.</param>
public sealed class LiteImageShape(string name, double ratio)
{
    public string Name { get; } = name;
    public double Ratio { get; } = ratio;

    /// <summary>What the list shows.</summary>
    public override string ToString() => Name;
}

/// <summary>What <see cref="LiteImageStudioBlock"/> asks for.</summary>
public sealed class LiteImageRequestEventArgs(string prompt, LiteImageShape shape, string style) : EventArgs
{
    public string Prompt { get; } = prompt;
    public LiteImageShape Shape { get; } = shape;
    public string Style { get; } = style;
}

/// <summary>The words of <see cref="LiteImageStudioBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteImageStudioWords
{
    public string Heading { get; set; } = "Image studio";
    public string Prompt { get; set; } = "Describe the picture";
    public string Shape { get; set; } = "Shape";
    public IReadOnlyList<LiteImageShape> Shapes { get; set; } = [new("Square", 1), new("Wide", 4.0 / 3), new("Tall", 3.0 / 4)];
    public string Style { get; set; } = "Style";
    public IReadOnlyList<string> Styles { get; set; } = ["Flat", "Painted", "Photo"];
    public string Create { get; set; } = "Create 4 pictures";
    public string Creating { get; set; } = "Creating";
    public string Stop { get; set; } = "Stop";
    public string Pick { get; set; } = "Pick one to go on with.";

    /// <summary>{0} is what is on the picture.</summary>
    public string Picked { get; set; } = "Picked: {0}";
    public string More { get; set; } = "Make more like it";
    public string Download { get; set; } = "Download";
}

/// <summary>
/// Pictures from a description: the words, the shape and the style, then the results to pick from. In a wide window the results
/// stay beside the choices.
/// </summary>
public sealed partial class LiteImageStudioBlock : UserControl
{
    private const double Narrow = 560;
    private IReadOnlyList<LiteGeneratedImage> _images = [];
    private bool _isCreating;

    public LiteImageStudioBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            Shape.ItemsSource = Words.Shapes;
            Shape.SelectedIndex = Math.Max(0, Shape.SelectedIndex);
            Look.ItemsSource = Words.Styles;
            Look.SelectedIndex = Math.Max(0, Look.SelectedIndex);
            Update();
        };
    }

    public event EventHandler<LiteImageRequestEventArgs>? CreateClick;
    public event EventHandler? StopClick;

    /// <summary>The person wants more like the picture with this id.</summary>
    public event EventHandler<string>? MoreClick;

    /// <summary>The person downloads the picture with this id.</summary>
    public event EventHandler<string>? DownloadClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteImageStudioWords Words { get; set; } = new();

    /// <summary>What the person asks for. The default is an example.</summary>
    public string Prompt { get => PromptBox.Text; set => PromptBox.Text = value; }

    /// <summary>The pictures, also while they are made. Give a new list when something changes.</summary>
    public IReadOnlyList<LiteGeneratedImage> Images
    {
        get => _images;
        set
        {
            _images = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>Pictures are being made: Create turns into Stop.</summary>
    public bool IsCreating
    {
        get => _isCreating;
        set
        {
            _isCreating = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The picture to go on with, or null.</summary>
    public string? SelectedId
    {
        get => Pictures.ChosenId;
        set
        {
            Pictures.ChosenId = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        var chosen = IsCreating ? null : Images.FirstOrDefault(image => image.Id == SelectedId);
        Results.Visibility = Images.Count > 0 ? Visibility.Visible : Visibility.Collapsed;
        Pictures.Images = Images;
        Pictures.CanChoose = !IsCreating;
        Status.Text = IsCreating ? Words.Creating : chosen is null ? Words.Pick : string.Format(Words.Picked, chosen.Description);
        Next.Visibility = chosen is null ? Visibility.Collapsed : Visibility.Visible;
        Shape.IsEnabled = Look.IsEnabled = !IsCreating;
        CreateButton.Visibility = IsCreating ? Visibility.Collapsed : Visibility.Visible;
        StopButton.Visibility = IsCreating ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        First.Width = isNarrow ? new GridLength(1, GridUnitType.Star) : new GridLength(240);
        Second.Width = isNarrow ? new GridLength(0) : new GridLength(1, GridUnitType.Star);
        Grid.SetColumn(Results, isNarrow ? 0 : 1);
        Grid.SetRow(Results, isNarrow ? 1 : 0);
    }

    private void OnPrompt(object sender, TextChangedEventArgs e) => CreateButton.IsEnabled = Prompt.Trim().Length > 0;

    private void OnShape(object sender, SelectionChangedEventArgs e)
    {
        if (Shape.SelectedItem is LiteImageShape shape) Pictures.Ratio = shape.Ratio;
    }

    private void OnChosen(object? sender, EventArgs e) => Update();

    private void OnCreate(object sender, RoutedEventArgs e) =>
        CreateClick?.Invoke(this, new(Prompt.Trim(), Words.Shapes[Shape.SelectedIndex], Words.Styles[Look.SelectedIndex]));

    private void OnStop(object sender, RoutedEventArgs e) => StopClick?.Invoke(this, EventArgs.Empty);

    private void OnMore(object sender, RoutedEventArgs e) => MoreClick?.Invoke(this, SelectedId ?? "");

    private void OnDownload(object sender, RoutedEventArgs e) => DownloadClick?.Invoke(this, SelectedId ?? "");
}
