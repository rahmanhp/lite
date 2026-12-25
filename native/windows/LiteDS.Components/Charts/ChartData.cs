using System;
using System.Collections.Generic;
using System.Globalization;
using Windows.Globalization.NumberFormatting;

namespace LiteDS.Components;

/// <summary>What a color says about a value. Use success, warning and danger only when the value itself is good or bad.</summary>
public enum LiteChartTone
{
    /// <summary>The color of the first series.</summary>
    Primary,

    /// <summary>Gray.</summary>
    Muted,

    /// <summary>Green.</summary>
    Success,

    /// <summary>Amber.</summary>
    Warning,

    /// <summary>Red.</summary>
    Danger,
}

/// <summary>One place on the axis with a value for every series, in their order.</summary>
/// <param name="Label">The name under the axis, such as "Jan".</param>
/// <param name="Values">One value per series.</param>
public sealed record LiteChartValues(string Label, params double[] Values)
{
    internal double Value(int series) => series < Values.Length ? Values[series] : 0;
}

/// <summary>A name with one value.</summary>
/// <param name="Label">The name people read.</param>
/// <param name="Value">The value.</param>
public sealed record LiteChartItem(string Label, double Value);

/// <summary>One gain, loss or total of a <see cref="LiteWaterfallChart"/>.</summary>
/// <param name="Label">The name under the axis.</param>
/// <param name="Value">The change; below zero is a loss. A total without a value shows the balance so far.</param>
/// <param name="IsTotal">Starts at zero instead of at the balance.</param>
public sealed record LiteWaterfallStep(string Label, double? Value = null, bool IsTotal = false);

/// <summary>One day of a <see cref="LiteCandlestickChart"/>.</summary>
/// <param name="Label">The day.</param>
/// <param name="Open">The first price.</param>
/// <param name="High">The highest price.</param>
/// <param name="Low">The lowest price.</param>
/// <param name="Close">The last price.</param>
public sealed record LiteCandle(string Label, double Open, double High, double Low, double Close);

/// <summary>One group of a <see cref="LiteBoxPlot"/>.</summary>
/// <param name="Label">The name under the axis.</param>
/// <param name="Lowest">The lowest value that is no outlier.</param>
/// <param name="LowerQuarter">A quarter of the values is below it.</param>
/// <param name="Median">Half of the values is below it.</param>
/// <param name="UpperQuarter">Three quarters of the values are below it.</param>
/// <param name="Highest">The highest value that is no outlier.</param>
/// <param name="Outliers">Values far away from the others.</param>
public sealed record LiteBoxItem(string Label, double Lowest, double LowerQuarter, double Median, double UpperQuarter, double Highest, params double[] Outliers);

/// <summary>One dot of a <see cref="LiteScatterChart"/>.</summary>
/// <param name="X">Where it is across.</param>
/// <param name="Y">Where it is up.</param>
/// <param name="Label">Its own name. Without it the name of the series is shown.</param>
public sealed record LiteScatterPoint(double X, double Y, string? Label = null);

/// <summary>The dots of one color in a <see cref="LiteScatterChart"/>.</summary>
/// <param name="Name">The name in the legend.</param>
/// <param name="Points">The dots.</param>
public sealed record LiteScatterSeries(string Name, IReadOnlyList<LiteScatterPoint> Points);

/// <summary>One row of a <see cref="LiteHeatmap"/>.</summary>
/// <param name="Label">The name in front of the row.</param>
/// <param name="Values">One value per column. Null or a missing one stays empty.</param>
public sealed record LiteHeatmapRow(string Label, params double?[] Values)
{
    internal double? Value(int column) => column < Values.Length ? Values[column] : null;
}

/// <summary>One goal of a <see cref="LiteBulletChart"/>.</summary>
/// <param name="Label">The name above the bar.</param>
/// <param name="Value">How far it is.</param>
/// <param name="Target">Where it should be.</param>
/// <param name="Max">The end of the row. Null takes the highest of the numbers.</param>
/// <param name="Ranges">Where the shades behind the bar end, from low to high; the last one ends at the end of the row.</param>
public sealed record LiteBulletItem(string Label, double Value, double? Target = null, double? Max = null, IReadOnlyList<double>? Ranges = null);

/// <summary>An amount that goes from one block to the next in a <see cref="LiteSankeyChart"/>.</summary>
/// <param name="From">The name of the block it leaves.</param>
/// <param name="To">The name of the block it goes to.</param>
/// <param name="Value">The amount.</param>
public sealed record LiteChartFlow(string From, string To, double Value);

/// <summary>A stretch of a <see cref="LiteGaugeChart"/>.</summary>
/// <param name="To">The zone ends at this value and starts where the one before it ends.</param>
/// <param name="Tone">The color of the arc while the value is in the zone.</param>
/// <param name="Label">What the zone means, such as "Good".</param>
public sealed record LiteGaugeZone(double To, LiteChartTone Tone, string Label);

/// <summary>How a chart writes its numbers.</summary>
public sealed class LiteChartFormat
{
    private readonly Func<double, string> _write;
    private readonly Func<double, string> _short;

    /// <summary>Your own way to write numbers.</summary>
    /// <param name="write">Writes a number.</param>
    /// <param name="shorten">Writes a number beside an axis, from 10,000 up. Without it they are written like the others.</param>
    public LiteChartFormat(Func<double, string> write, Func<double, string>? shorten = null)
    {
        _write = write;
        _short = shorten ?? write;
    }

    /// <summary>"8,300", and "20K" beside an axis.</summary>
    public static LiteChartFormat Number { get; } = new(value => value.ToString("#,0.###", CultureInfo.CurrentCulture), value => (value < 0 ? "-" : "") + Compact(Math.Abs(value)));

    /// <summary>"62%" for 0.62.</summary>
    public static LiteChartFormat Percent { get; } = PercentWith(0);

    /// <summary>"62.5%" for 0.625, with at most this many digits.</summary>
    /// <param name="digits">The most digits after the point.</param>
    public static LiteChartFormat PercentWith(int digits) => new(value =>
    {
        // Through a whole number, because the place of the % sign is different per language.
        string sign = 1d.ToString("P0", CultureInfo.CurrentCulture);
        return sign.Replace("100", (value * 100).ToString(digits == 0 ? "#,0" : "#,0." + new string('#', digits), CultureInfo.CurrentCulture), StringComparison.Ordinal);
    });

    /// <summary>"$24,000", and "$24K" beside an axis.</summary>
    /// <param name="code">The code of the currency, such as "USD".</param>
    /// <param name="digits">The digits after the point. Null takes the usual number for the currency.</param>
    public static LiteChartFormat Currency(string code, int? digits = null)
    {
        string Write(double value, int? count)
        {
            var formatter = new CurrencyFormatter(code) { IsGrouped = true };
            if (count is not null) formatter.FractionDigits = count.Value;
            return formatter.Format(Math.Round(value, formatter.FractionDigits, MidpointRounding.AwayFromZero));
        }
        // Windows has no short amounts of money, so the short number takes the place of the 1 in "$1".
        return new(value => Write(value, digits), value => (value < 0 ? "-" : "") + Write(1, 0).Replace("1", Compact(Math.Abs(value)), StringComparison.Ordinal));
    }

    internal string Write(double value) => _write(value);

    internal string Short(double value) => _short(value);

    private static string Compact(double value)
    {
        var words = LiteChartLabels.Current;
        var (amount, word) = value switch
        {
            >= 1e9 => (value / 1e9, words.Billion),
            >= 1e6 => (value / 1e6, words.Million),
            >= 1e3 => (value / 1e3, words.Thousand),
            _ => (value, ""),
        };
        return amount.ToString("0.#", CultureInfo.CurrentCulture) + word;
    }
}
