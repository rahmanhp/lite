using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;
using Windows.System;
using System.Threading.Tasks;
using System.Globalization;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// A button that switches between Light and Dark. Set <see cref="Theme"/> on the content of your window in
/// <see cref="ThemeChanged"/>, and save it for the next start.
/// </summary>
public sealed partial class LiteThemeToggle : UserControl
{
    /// <summary>Identifies <see cref="Theme"/>.</summary>
    public static readonly DependencyProperty ThemeProperty = Property<LiteThemeToggle, ElementTheme>(nameof(Theme), ElementTheme.Default, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates it with the theme of the device.</summary>
    public LiteThemeToggle()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People chose a theme.</summary>
    public event EventHandler? ThemeChanged;

    /// <summary>The chosen theme. Default follows the device.</summary>
    public ElementTheme Theme { get => (ElementTheme)GetValue(ThemeProperty); set => SetValue(ThemeProperty, value); }

    private void Update()
    {
        var words = NavigationKit.Words;
        bool isDark = Theme == ElementTheme.Default ? _kit.IsDark : Theme == ElementTheme.Dark;
        Content = _kit.IconButton(isDark ? "\uE708" : "\uE706", isDark ? words.ToLight : words.ToDark, () =>
        {
            Theme = isDark ? ElementTheme.Light : ElementTheme.Dark;
            ThemeChanged?.Invoke(this, EventArgs.Empty);
        });
    }
}

/// <summary>Light, Dark and System next to each other, for a settings page.</summary>
public sealed partial class LiteThemePicker : UserControl
{
    /// <summary>Identifies <see cref="Theme"/>.</summary>
    public static readonly DependencyProperty ThemeProperty = Property<LiteThemePicker, ElementTheme>(nameof(Theme), ElementTheme.Default, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates it with the theme of the device.</summary>
    public LiteThemePicker()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People chose a theme.</summary>
    public event EventHandler? ThemeChanged;

    /// <summary>The chosen theme. Default follows the device.</summary>
    public ElementTheme Theme { get => (ElementTheme)GetValue(ThemeProperty); set => SetValue(ThemeProperty, value); }

    private void Update()
    {
        var words = NavigationKit.Words;
        ElementTheme[] themes = [ElementTheme.Light, ElementTheme.Dark, ElementTheme.Default];
        Content = _kit.Choices(words.Theme, Array.IndexOf(themes, Theme), i =>
        {
            Theme = themes[i];
            ThemeChanged?.Invoke(this, EventArgs.Empty);
        }, words.Light, words.Dark, words.System);
    }
}
