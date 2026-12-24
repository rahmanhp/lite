using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace ComponentsTestApp;

/// <summary>Every component in one theme, and a check of the colors the running controls ended up with.</summary>
public sealed partial class Gallery : UserControl
{
    public Gallery()
    {
        InitializeComponent();
        Path.ItemsSource = new[] { "Notes", "Work", "Launch plan" };
    }

    internal Button Anchor => Standard;

    /// <summary>One line per wrong color. The expected values come from the tokens of this theme.</summary>
    internal List<string> Check()
    {
        var problems = new List<string>();
        void Same(string name, Brush? actual, string token)
        {
            string found = Hex(actual), wanted = Hex((Brush)Token(token));
            if (found != wanted) problems.Add($"{RequestedTheme} {name} is {found}, not {token} {wanted}");
        }

        Same("Accent button", Accent.Background, "LitePrimaryBrush");
        Same("Accent button text", Accent.Foreground, "LitePrimaryFgBrush");
        Same("Standard button", Standard.Background, "LiteBgBrush");
        Same("Standard button text", Standard.Foreground, "LiteFgBrush");
        Same("Standard button border", Standard.BorderBrush, "LiteLineBrush");
        Same("Link", Link.Foreground, "LiteLinkBrush");
        Same("Text box", Field.Background, "LiteBgBrush");
        Same("Combo box", Combo.Background, "LiteBgBrush");
        Same("Check box text", Tick.Foreground, "LiteFgBrush");
        Same("Slider", Volume.Foreground, "LitePrimaryBrush");
        Same("Slider track", Volume.Background, "LiteLineStrongBrush");
        Same("Progress bar", Progress.Foreground, "LitePrimaryBrush");
        Same("Person picture", Person.Background, "LiteMutedBrush");
        Same("Expander", Settings.Background, "LiteBgBrush");
        return problems;
    }

    /// <summary>A token in this theme (a plain lookup in code gives the theme of the app).</summary>
    private object Token(string key)
    {
        var dictionaries = new Queue<ResourceDictionary>(Application.Current.Resources.MergedDictionaries);
        while (dictionaries.TryDequeue(out var dictionary))
        {
            if (dictionary.ThemeDictionaries.TryGetValue(RequestedTheme.ToString(), out object theme)
                && ((ResourceDictionary)theme).TryGetValue(key, out object value)) return value;
        }
        throw new KeyNotFoundException(key);
    }

    private static string Hex(Brush? brush) => brush is SolidColorBrush solid ? solid.Color.ToString() : brush?.GetType().Name ?? "none";
}
