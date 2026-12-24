using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace TestApp;

public sealed partial class MainWindow : Window
{
    public MainWindow()
    {
        InitializeComponent();
        Root.Loaded += (_, _) => App.Finish(Check());
    }

    private string? Check()
    {
        string light = Hex(Light), dark = Hex(Dark);
        if (light != "#FFFFFFFF") return $"LiteBgBrush in Light is {light}";
        if (dark != "#FF0A0A0A") return $"LiteBgBrush in Dark is {dark}";
        if (Root.Spacing != 16) return $"LiteSpace4 is {Root.Spacing}";
        if (Light.Height != 40) return $"LitePlatformSizeTarget is {Light.Height}";
        if (Light.CornerRadius.TopLeft != 8) return $"LitePlatformRadiusCard is {Light.CornerRadius.TopLeft}";
        if (Math.Abs(Dark.Opacity - 0.85) > 0.001) return $"LiteSpringGentleDampingRatio is {Dark.Opacity}";
        return null;
    }

    private static string Hex(Border border) => ((SolidColorBrush)border.Background).Color.ToString();
}
