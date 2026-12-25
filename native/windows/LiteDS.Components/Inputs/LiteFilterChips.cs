using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One filter. Without <paramref name="Options"/> it is on or off; with them it opens a menu.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Label">What people read.</param>
/// <param name="Options">What people choose from.</param>
public sealed record LiteFilter(string Id, string Label, IReadOnlyList<string>? Options = null)
{
    /// <summary>For a filter without options: it is on.</summary>
    public bool IsOn { get; init; }

    /// <summary>For a filter with options: the places of the ones that are on.</summary>
    public IReadOnlyList<int> Chosen { get; init; } = [];

    internal bool IsUsed => Options is null ? IsOn : Chosen.Count > 0;

    /// <summary>The option that is on, or how many are.</summary>
    internal string Text => Options is null || Chosen.Count == 0 ? Label : $"{Label}: {(Chosen.Count == 1 ? Options[Chosen[0]] : Chosen.Count)}";
}

/// <summary>A row of filters over a list.</summary>
public sealed partial class LiteFilterChips : UserControl
{
    /// <summary>Identifies <see cref="Filters"/>.</summary>
    public static readonly DependencyProperty FiltersProperty = Property<LiteFilterChips, IReadOnlyList<LiteFilter>>(nameof(Filters), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanClear"/>.</summary>
    public static readonly DependencyProperty CanClearProperty = Property<LiteFilterChips, bool>(nameof(CanClear), true, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates it without filters.</summary>
    public LiteFilterChips()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person changed a filter. <see cref="Filters"/> has the new state.</summary>
    public event EventHandler? FiltersChanged;

    /// <summary>The filters and what is on in them.</summary>
    public IReadOnlyList<LiteFilter> Filters { get => (IReadOnlyList<LiteFilter>)GetValue(FiltersProperty); set => SetValue(FiltersProperty, value); }

    /// <summary>Shows Clear all while a filter is on.</summary>
    public bool CanClear { get => (bool)GetValue(CanClearProperty); set => SetValue(CanClearProperty, value); }

    private void Set(IReadOnlyList<LiteFilter> filters)
    {
        Filters = filters;
        FiltersChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Set(LiteFilter filter) => Set([.. Filters.Select(other => other.Id == filter.Id ? filter : other)]);

    private void Update()
    {
        var chips = Filters.Select(filter => (UIElement)(filter.Options is null ? Chip(filter) : Menu(filter, filter.Options))).ToList();
        if (CanClear && Filters.Any(filter => filter.IsUsed))
        {
            chips.Add(_kit.Button(LiteInputLabels.Current.ClearAll, () => Set([.. Filters.Select(filter => filter with { IsOn = false, Chosen = [] })]), "SubtleButtonStyle"));
        }
        Content = Kit.Wrap(chips);
    }

    private ToggleButton Chip(LiteFilter filter)
    {
        var chip = _kit.Keep(new ToggleButton { IsChecked = filter.IsOn, Content = Kit.Row(6, filter.IsOn ? Glyph(Kit.Check) : null, new TextBlock { Text = filter.Label }) });
        Paint(chip, "ToggleButton", filter.IsOn ? "Checked" : "", filter.IsOn);
        chip.Click += (_, _) => Set(filter with { IsOn = !filter.IsOn });
        return chip;
    }

    private DropDownButton Menu(LiteFilter filter, IReadOnlyList<string> options)
    {
        var menu = new MenuFlyout();
        for (int i = 0; i < options.Count; i++)
        {
            int index = i;
            var entry = new ToggleMenuFlyoutItem { Text = options[i], IsChecked = filter.Chosen.Contains(i) };
            entry.Click += (_, _) => Set(filter with { Chosen = [.. filter.Chosen.Contains(index) ? filter.Chosen.Where(other => other != index) : filter.Chosen.Append(index).Order()] });
            menu.Items.Add(entry);
        }
        var chip = _kit.Keep(new DropDownButton { Content = filter.Text, Flyout = menu });
        Paint(chip, "Button", "", filter.IsUsed);
        return chip;
    }

    private static FontIcon Glyph(string glyph) => new() { Glyph = glyph, FontSize = 12 };

    /// <summary>A round shape, and a quiet blue while the filter is on.</summary>
    private void Paint(Control chip, string control, string state, bool isOn)
    {
        chip.CornerRadius = new CornerRadius(16);
        chip.Padding = new Thickness(12, 5, 12, 6);
        if (!isOn) return;
        foreach (string moment in new[] { "", "PointerOver", "Pressed" })
        {
            chip.Resources[$"{control}Background{state}{moment}"] = _kit.Brush("LitePrimarySubtle");
            chip.Resources[$"{control}Foreground{state}{moment}"] = _kit.Brush("LiteLink");
            chip.Resources[$"{control}BorderBrush{state}{moment}"] = _kit.Brush("LiteLink");
        }
    }
}
