namespace LiteDS.Components;

/// <summary>
/// The words the charts say by themselves. For another language, give your own once, before the first window:
/// <c>LiteChartLabels.Current = new() { Total = "Jumlah" };</c>
/// </summary>
public sealed class LiteChartLabels
{
    /// <summary>The words in use, in English unless you set your own.</summary>
    public static LiteChartLabels Current { get; set; } = new();

    /// <summary>"Name".</summary>
    public string Name { get; init; } = "Name";

    /// <summary>"Value".</summary>
    public string Value { get; init; } = "Value";

    /// <summary>"Total".</summary>
    public string Total { get; init; } = "Total";

    /// <summary>"Less".</summary>
    public string Less { get; init; } = "Less";

    /// <summary>"More".</summary>
    public string More { get; init; } = "More";

    /// <summary>"of all".</summary>
    public string OfAll { get; init; } = "of all";

    /// <summary>"of the step before".</summary>
    public string OfPrevious { get; init; } = "of the step before";

    /// <summary>"Increase".</summary>
    public string Increase { get; init; } = "Increase";

    /// <summary>"Decrease".</summary>
    public string Decrease { get; init; } = "Decrease";

    /// <summary>"Balance".</summary>
    public string Balance { get; init; } = "Balance";

    /// <summary>"Open".</summary>
    public string Open { get; init; } = "Open";

    /// <summary>"High".</summary>
    public string High { get; init; } = "High";

    /// <summary>"Low".</summary>
    public string Low { get; init; } = "Low";

    /// <summary>"Close".</summary>
    public string Close { get; init; } = "Close";

    /// <summary>"Up".</summary>
    public string Up { get; init; } = "Up";

    /// <summary>"Down".</summary>
    public string Down { get; init; } = "Down";

    /// <summary>"Target".</summary>
    public string Target { get; init; } = "Target";

    /// <summary>"Lowest".</summary>
    public string Lowest { get; init; } = "Lowest";

    /// <summary>"Lower quarter".</summary>
    public string LowerQuarter { get; init; } = "Lower quarter";

    /// <summary>"Median".</summary>
    public string Median { get; init; } = "Median";

    /// <summary>"Upper quarter".</summary>
    public string UpperQuarter { get; init; } = "Upper quarter";

    /// <summary>"Highest".</summary>
    public string Highest { get; init; } = "Highest";

    /// <summary>"Outliers".</summary>
    public string Outliers { get; init; } = "Outliers";

    /// <summary>After a short number in thousands: the K of 20K.</summary>
    public string Thousand { get; init; } = "K";

    /// <summary>After a short number in millions.</summary>
    public string Million { get; init; } = "M";

    /// <summary>After a short number in billions.</summary>
    public string Billion { get; init; } = "B";

    /// <summary>What Narrator calls a plot.</summary>
    public string Chart { get; init; } = "chart";
}
