using System;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Globalization.NumberFormatting;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// An amount of money: a NumberBox that writes it as the language does, with the symbol and the separators. <c>Value</c> is a
/// plain number, NaN while the field is empty.
/// </summary>
public sealed partial class LiteCurrencyInput : NumberBox
{
    /// <summary>Identifies <see cref="Currency"/>.</summary>
    public static readonly DependencyProperty CurrencyProperty = Property<LiteCurrencyInput, string>(nameof(Currency), "USD", c => c.NumberFormatter = new MoneyFormat(c.Currency));

    /// <summary>Creates an empty field for dollars, from 0 up.</summary>
    public LiteCurrencyInput()
    {
        NumberFormatter = new MoneyFormat(Currency);
        Minimum = 0;
    }

    /// <summary>The three letters of the currency, such as "IDR".</summary>
    public string Currency { get => (string)GetValue(CurrencyProperty); set => SetValue(CurrencyProperty, value); }
}

/// <summary>Writes an amount as Windows does and reads what people type, with or without the symbol.</summary>
internal sealed partial class MoneyFormat : INumberFormatter2, INumberParser
{
    private readonly CurrencyFormatter _formatter;
    private readonly char _point;

    public MoneyFormat(string currency)
    {
        _formatter = new CurrencyFormatter(currency) { IsGrouped = true };
        _formatter.ApplyRoundingForCurrency(RoundingAlgorithm.RoundHalfAwayFromZero);
        string half = new CurrencyFormatter(currency) { FractionDigits = 1 }.FormatDouble(1.5);
        _point = half.Contains(',') ? ',' : '.';
    }

    public string FormatInt(long value) => FormatDouble(value);

    public string FormatUInt(ulong value) => FormatDouble(value);

    public string FormatDouble(double value) => _formatter.FormatDouble(value);

    public long? ParseInt(string text) => ParseDouble(text) is { } value ? (long)value : null;

    public ulong? ParseUInt(string text) => ParseDouble(text) is { } value and >= 0 ? (ulong)value : null;

    public double? ParseDouble(string text) =>
        double.TryParse(InputRules.Money(text, _point, _formatter.FractionDigits), NumberStyles.Float, CultureInfo.InvariantCulture, out double value) ? value : null;
}
