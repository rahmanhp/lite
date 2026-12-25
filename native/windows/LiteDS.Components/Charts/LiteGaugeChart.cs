using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One value between its lowest and highest, with zones that say if it is good.</summary>
public sealed partial class LiteGaugeChart : LiteChart
{
    /// <summary>Identifies <see cref="Value"/>.</summary>
    public static readonly DependencyProperty ValueProperty = Property<LiteGaugeChart, double>(nameof(Value), 0d, c => c.Changed());

    /// <summary>Identifies <see cref="Minimum"/>.</summary>
    public static readonly DependencyProperty MinimumProperty = Property<LiteGaugeChart, double>(nameof(Minimum), 0d, c => c.Changed());

    /// <summary>Identifies <see cref="Maximum"/>.</summary>
    public static readonly DependencyProperty MaximumProperty = Property<LiteGaugeChart, double>(nameof(Maximum), 100d, c => c.Changed());

    /// <summary>Identifies <see cref="Zones"/>.</summary>
    public static readonly DependencyProperty ZonesProperty = Property<LiteGaugeChart, IReadOnlyList<LiteGaugeZone>>(nameof(Zones), [], c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteGaugeChart() => Kit.Update();

    /// <summary>The value.</summary>
    public double Value { get => (double)GetValue(ValueProperty); set => SetValue(ValueProperty, value); }

    /// <summary>The start of the arc.</summary>
    public double Minimum { get => (double)GetValue(MinimumProperty); set => SetValue(MinimumProperty, value); }

    /// <summary>The end of the arc.</summary>
    public double Maximum { get => (double)GetValue(MaximumProperty); set => SetValue(MaximumProperty, value); }

    /// <summary>From low to high. The arc takes the color of the zone the value is in, and its label is written below.</summary>
    public IReadOnlyList<LiteGaugeZone> Zones { get => (IReadOnlyList<LiteGaugeZone>)GetValue(ZonesProperty); set => SetValue(ZonesProperty, value); }

    /// <summary>The zone the value is in.</summary>
    internal static LiteGaugeZone? Zone(double value, IReadOnlyList<LiteGaugeZone> zones) => zones.FirstOrDefault(zone => value <= zone.To) ?? (zones.Count > 0 ? zones[^1] : null);

    internal override IEnumerable<UIElement?> Build()
    {
        var zone = Zone(Value, Zones);
        var color = Kit.Tone(zone?.Tone ?? LiteChartTone.Primary);
        double Share(double value) => ChartMath.Share(value, Minimum, Maximum);
        var plot = new ChartPlot(this, 144, _ => [], ChartPicks.Near, (pen, _) =>
        {
            double size = pen.Width, width = size * 0.08;
            Point center = new(size / 2, size / 2);
            pen.Ring(center, size * 0.44, -0.25, 0.5, width, Kit.Brush("LiteMuted"), isRound: true);
            pen.Ring(center, size * 0.44, -0.25, Share(Value) / 2, width, color, isRound: true);
            foreach (var end in Zones.SkipLast(1))
            {
                double turn = Share(end.To) / 2 - 0.25;
                Point from = ChartMath.Polar(center, size * 0.4, turn), to = ChartMath.Polar(center, size * 0.48, turn);
                pen.Line(from.X, from.Y, to.X, to.Y, Kit.Brush("LiteBg"), size * 0.0125);
            }
            var number = Quiet(Kit.Text(Write(Value), "ChatStrong", oneLine: true));
            number.FontSize = 28;
            number.LineHeight = 36;
            pen.Put(number, center.X - ChartPen.WidthOf(number) / 2, size * 0.54 - 36);
            double under = size * 0.54 + 8;
            pen.Text(Write(Minimum), 0, under);
            pen.Text(Write(Maximum), size, under, 1);
            if (zone is null) return;
            double text = pen.Text(zone.Label, center.X + 7, under, 0.5, "LiteFg", isStrong: true, most: size * 0.5);
            pen.Circle(new Point(center.X - text / 2 - 3, under + 8), 8, color);
        }) { MaxWidth = 220 };
        yield return Kit.Say(plot, Kit.Join(Title, Write(Value), zone?.Label));
    }
}
