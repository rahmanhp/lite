using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A button that opens every country with a search. Windows draws no flags, so the two letters stand in their place.</summary>
internal sealed class CountryButton
{
    private readonly LiteInputField _owner;
    private readonly bool _showsDial;
    private readonly Action<Country> _pick;
    private readonly TextBox _search = new();
    private readonly ListView _list = new() { SelectionMode = ListViewSelectionMode.None, IsItemClickEnabled = true, Height = 280, Width = 300 };
    private readonly TextBlock _none;
    private IReadOnlyList<Country> _shown = [];

    public CountryButton(LiteInputField owner, bool showsDial, Action<Country> pick)
    {
        _owner = owner;
        _showsDial = showsDial;
        _pick = pick;
        _none = owner.Parts.Text("", "ChatMuted");
        var flyout = new Flyout { Placement = Microsoft.UI.Xaml.Controls.Primitives.FlyoutPlacementMode.BottomEdgeAlignedLeft, Content = Kit.Column(8, _search, _none, _list) };
        flyout.Opening += (_, _) =>
        {
            _search.Text = "";
            _search.PlaceholderText = LiteInputLabels.Current.SearchCountries;
            AutomationProperties.SetName(_search, _search.PlaceholderText);
            Find();
        };
        flyout.Opened += (_, _) => _search.Focus(FocusState.Programmatic);
        _search.TextChanged += (_, _) => Find();
        _search.PreviewKeyDown += (_, e) =>
        {
            if (e.Key != Windows.System.VirtualKey.Enter || _shown.Count == 0 || _search.Text.Length == 0) return;
            e.Handled = true;
            Choose(_shown[0]);
        };
        _list.ItemClick += (_, e) =>
        {
            int index = ((IList<string>)_list.ItemsSource).IndexOf((string)e.ClickedItem);
            if (index >= 0) Choose(_shown[index]);
        };
        Button.Flyout = flyout;
        void Choose(Country country)
        {
            flyout.Hide();
            _pick(country);
        }
    }

    public Button Button { get; } = new() { HorizontalContentAlignment = HorizontalAlignment.Stretch };

    /// <summary>The two letters of the countries to offer, or null for all of them.</summary>
    public IReadOnlyList<string>? Countries { get; set; }

    /// <summary>The countries to put first.</summary>
    public IReadOnlyList<string> Suggested { get; set; } = [];

    public void Show(Country? country, string placeholder)
    {
        var kit = _owner.Parts;
        string text = country is null ? placeholder : _showsDial ? "+" + country.Dial : country.Name;
        Button.Content = Kit.Columns("Auto,*,Auto", 8,
            country is null ? null : kit.Text(country.Id, "ChatMuted", oneLine: true),
            kit.Text(text, "ChatText", country is null ? "LiteFgMuted" : null, oneLine: true),
            kit.Icon("\uE70D", size: 12));
    }

    private void Find()
    {
        string words = InputRules.ForSearch(_search.Text);
        var all = Countries is null ? Country.All : [.. Country.All.Where(country => Countries.Contains(country.Id))];
        _shown =
        [
            .. all.Where(country => words.Length == 0 || InputRules.ForSearch(country.Name).Contains(words, StringComparison.Ordinal) || country.Id.Equals(words, StringComparison.OrdinalIgnoreCase)
                    || (_showsDial && words.Any(char.IsAsciiDigit) && country.Dial.StartsWith(words.TrimStart('+'), StringComparison.Ordinal)))
                .OrderBy(country => Suggested.Contains(country.Id) ? 0 : 1).ThenBy(country => country.Name, StringComparer.CurrentCulture),
        ];
        _list.ItemsSource = _shown.Select(country => _showsDial ? $"{country.Name} (+{country.Dial})" : country.Name).ToList();
        _none.Show(_shown.Count == 0 ? LiteInputLabels.Current.NoCountry : "");
    }
}

/// <summary>A country out of all of them, with a search. The names follow the language of the app.</summary>
public sealed partial class LiteCountryPicker : LiteInputField
{
    /// <summary>Identifies <see cref="Country"/>.</summary>
    public static readonly DependencyProperty CountryProperty = Property<LiteCountryPicker, string>(nameof(Country), null, c => c.OnCountryChanged());

    private readonly CountryButton _button;

    /// <summary>Creates a field without a country.</summary>
    public LiteCountryPicker()
    {
        _button = new CountryButton(this, false, country => Country = country.Id);
        _button.Button.HorizontalAlignment = HorizontalAlignment.Stretch;
        Start(_button.Button);
    }

    /// <summary>The person chose a country.</summary>
    public event EventHandler? CountryChanged;

    /// <summary>Two letters, such as "ID", or null while nothing is chosen.</summary>
    public string? Country { get => (string?)GetValue(CountryProperty); set => SetValue(CountryProperty, value); }

    /// <summary>The two letters of the countries to offer, or null for all of them.</summary>
    public IReadOnlyList<string>? Countries { get => _button.Countries; set => _button.Countries = value; }

    /// <summary>The countries to put first in the list.</summary>
    public IReadOnlyList<string> Suggested { get => _button.Suggested; set => _button.Suggested = value; }

    private void OnCountryChanged()
    {
        Parts.Changed();
        CountryChanged?.Invoke(this, EventArgs.Empty);
    }

    private protected override void Refresh()
    {
        var country = LiteDS.Components.Country.With(Country);
        _button.Show(country, PlaceholderText.Length > 0 ? PlaceholderText : Words.ChooseCountry);
        Mark(_button.Button);
        AutomationProperties.SetName(_button.Button, Kit.Join(Header, country?.Name ?? Words.ChooseCountry));
    }
}

/// <summary>
/// A phone number with the calling code of its country. The digits group themselves the way people in that country write them,
/// and a pasted full number finds its country.
/// </summary>
public sealed partial class LitePhoneInput : LiteInputField
{
    /// <summary>Identifies <see cref="Value"/>.</summary>
    public static readonly DependencyProperty ValueProperty = Property<LitePhoneInput, string>(nameof(Value), "", c => c.OnValueChanged());

    private readonly TextBox _box = new() { InputScope = new() { Names = { new() { NameValue = Microsoft.UI.Xaml.Input.InputScopeNameValue.TelephoneNumber } } } };
    private readonly CountryButton _button;
    private Country _country = Country.With("US")!;

    /// <summary>Creates an empty field.</summary>
    public LitePhoneInput()
    {
        _button = new CountryButton(this, true, country =>
        {
            string digits = _country.National(Value);
            _country = country;
            Write(digits);
            Parts.Update();
            _box.Focus(FocusState.Programmatic);
        });
        _button.Button.MinWidth = 96;
        _box.TextChanged += (_, _) => Read(_box.Text);
        Start(Kit.Columns("Auto,*", 4, _button.Button, _box));
    }

    /// <summary>The person typed. <see cref="Value"/> has the new number.</summary>
    public event EventHandler? ValueChanged;

    /// <summary>The full number, such as "+6281234567890". Empty while there are no digits.</summary>
    public string Value { get => (string)GetValue(ValueProperty); set => SetValue(ValueProperty, value); }

    /// <summary>Two letters of the country to start with while the number is empty.</summary>
    public string DefaultCountry
    {
        get => _country.Id;
        set
        {
            if (Value.Length > 0 || Country.With(value) is not { } country) return;
            _country = country;
            Parts.Changed();
        }
    }

    /// <summary>The two letters of the countries to offer, or null for all of them.</summary>
    public IReadOnlyList<string>? Countries { get => _button.Countries; set => _button.Countries = value; }

    /// <summary>The countries to put first in the list.</summary>
    public IReadOnlyList<string> Suggested { get => _button.Suggested; set => _button.Suggested = value; }

    private string Full(string digits) => digits.Length == 0 ? "" : $"+{_country.Dial}{digits}";

    private void OnValueChanged()
    {
        if (Value != Full(InputRules.Digits(_box.Text)))
        {
            // The app set another number.
            if (!Value.StartsWith("+" + _country.Dial, StringComparison.Ordinal) && Country.Of(Value) is { } country) _country = country;
            _box.Text = _country.Grouped(_country.National(Value));
        }
        Parts.Changed();
        ValueChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Read(string text)
    {
        if (text.TrimStart().StartsWith('+'))
        {
            // Wait for the calling code while somebody types it.
            if (Country.Of(text) is not { } country || country.National(text) is not { Length: > 0 } digits) return;
            _country = country;
            Write(digits);
            Parts.Update();
            return;
        }
        // The 0 people dial inside their own country is not part of the full number (Italy keeps it).
        string typed = InputRules.Digits(text);
        Write(_country.Dial == "39" ? typed : typed.TrimStart('0'));
    }

    /// <summary>The longest number the phone network allows has 15 digits, with the calling code.</summary>
    private void Write(string digits)
    {
        int longest = 15 - _country.Dial.Length;
        string kept = digits.Length > longest ? digits[..longest] : digits;
        string shown = _country.Grouped(kept);
        if (_box.Text != shown)
        {
            // The caret stays behind the same digit.
            int before = InputRules.Digits(_box.Text[..Math.Min(_box.SelectionStart, _box.Text.Length)]).Length + kept.Length - InputRules.Digits(_box.Text).Length;
            _box.Text = shown;
            int at = 0;
            for (int count = 0; at < shown.Length && count < before; at++) count += char.IsAsciiDigit(shown[at]) ? 1 : 0;
            _box.SelectionStart = at;
        }
        if (Value != Full(kept)) Value = Full(kept);
    }

    private protected override void Refresh()
    {
        _button.Show(_country, "");
        AutomationProperties.SetName(_button.Button, Kit.Join(Words.Country, _country.Name, "+" + _country.Dial));
        Mark(_box);
        _box.PlaceholderText = PlaceholderText;
    }
}
