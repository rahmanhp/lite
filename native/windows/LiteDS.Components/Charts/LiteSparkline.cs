using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How a <see cref="LiteSparkline"/> draws its values.</summary>
public enum LiteSparklineKind
{
    /// <summary>A line.</summary>
    Line,

    /// <summary>A line with a light fill.</summary>
    Area,

    /// <summary>A bar per value; the last one is the strongest.</summary>
    Bar,
}

/// <summary>A word-sized trend without axes, for a row, a card with a number or a sentence. It is 80 by 24 unless you set another size.</summary>
public sealed partial class LiteSparkline : UserControl
{
    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteSparkline, IReadOnlyList<double>>(nameof(Data), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Label"/>.</summary>
    public static readonly DependencyProperty LabelProperty = Property<LiteSparkline, string>(nameof(Label), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Kind"/>.</summary>
    public static readonly DependencyProperty KindProperty = Property<LiteSparkline, LiteSparklineKind>(nameof(Kind), LiteSparklineKind.Line, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Tone"/>.</summary>
    public static readonly DependencyProperty ToneProperty = Property<LiteSparkline, LiteChartTone>(nameof(Tone), LiteChartTone.Primary, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty sparkline.</summary>
    public LiteSparkline()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The values in their order.</summary>
    public IReadOnlyList<double> Data { get => (IReadOnlyList<double>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    /// <summary>The trend in words for Narrator, such as "Visitors, up 12% in 7 days". Leave it out when the text beside it says so.</summary>
    public string? Label { get => (string?)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    /// <summary>A line, a line with a light fill, or bars.</summary>
    public LiteSparklineKind Kind { get => (LiteSparklineKind)GetValue(KindProperty); set => SetValue(KindProperty, value); }

    /// <summary>The color.</summary>
    public LiteChartTone Tone { get => (LiteChartTone)GetValue(ToneProperty); set => SetValue(ToneProperty, value); }

    private void Update()
    {
        if (double.IsNaN(Width)) Width = 80;
        if (double.IsNaN(Height)) Height = 24;
        FlowDirection = FlowDirection.LeftToRight;
        AutomationProperties.SetName(this, Label ?? "");
        AutomationProperties.SetAccessibilityView(this, string.IsNullOrEmpty(Label) ? AccessibilityView.Raw : AccessibilityView.Content);
        var canvas = new Canvas();
        Content = canvas;
        if (Data.Count == 0) return;
        double high = Data.Max(), low = Kind == LiteSparklineKind.Line ? Data.Min() : Math.Min(0, Data.Min());
        var color = _kit.Tone(Tone);
        if (Kind == LiteSparklineKind.Bar)
        {
            var bars = new ChartPen(_kit, canvas, new Rect(0, 0, Width, Height));
            double width = Math.Max(1, (Width - 2 * (Data.Count - 1)) / Data.Count);
            for (int i = 0; i < Data.Count; i++)
            {
                bars.Bar(i * (width + 2) + width / 2, width, 0, Math.Max(0.04, ChartMath.Part(Data[i], low, high)), i == Data.Count - 1 ? color : color.Faded(0.4));
            }
            return;
        }
        var pen = new ChartPen(_kit, canvas, new Rect(4, 4, Math.Max(1, Width - 8), Math.Max(1, Height - 8)));
        Point[] points =
        [
            .. Data.Select((value, i) => new Point(Data.Count > 1 ? (double)i / (Data.Count - 1) * pen.Width : pen.Width / 2,
                pen.Height * (low == high ? 0.5 : 1 - ChartMath.Part(value, low, high)))),
        ];
        if (Kind == LiteSparklineKind.Area) pen.Fill([.. points, new Point(points[^1].X, pen.Height), new Point(points[0].X, pen.Height)], color.Faded(0.1));
        pen.Trend(points, color, 1.5);
        pen.Circle(points[^1], 6, color);
    }
}
