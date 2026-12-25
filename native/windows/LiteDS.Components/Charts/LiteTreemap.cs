using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Many parts of one whole as tiles, the largest first, when a donut would have too many.</summary>
public sealed partial class LiteTreemap : LiteChart
{
    /// <summary>Identifies <see cref="Data"/>.</summary>
    public static readonly DependencyProperty DataProperty = Property<LiteTreemap, IReadOnlyList<LiteChartItem>>(nameof(Data), [], c => c.Changed());

    /// <summary>Creates an empty chart.</summary>
    public LiteTreemap() => Kit.Update();

    /// <summary>The parts. The control sorts them and leaves out what is not above zero.</summary>
    public IReadOnlyList<LiteChartItem> Data { get => (IReadOnlyList<LiteChartItem>)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    internal override IEnumerable<UIElement?> Build()
    {
        var items = Data.Where(item => item.Value > 0).OrderByDescending(item => item.Value).ToList();
        double total = items.Sum(item => item.Value);
        var share = LiteChartFormat.PercentWith(1);
        string[] percents = [.. items.Select(item => share.Write(item.Value / total))];
        List<Rect> tiles = [];
        // The tiles are laid out for the real size, so they stay close to squares in every window.
        IReadOnlyList<ChartPoint> Points(Size size)
        {
            tiles = ChartMath.Treemap([.. items.Select(item => item.Value)], size);
            return
            [
                .. tiles.Select((tile, i) => new ChartPoint((tile.X + tile.Width / 2) / size.Width, (tile.Y + tile.Height / 2) / size.Height, items[i].Label,
                    new ChartRow(Write(items[i].Value), percents[i]))),
            ];
        }
        int? Pick(IReadOnlyList<ChartPoint> points, Point place, Size size)
        {
            int index = tiles.FindIndex(tile => tile.Contains(place));
            return index < 0 ? null : index;
        }
        yield return new ChartPlot(this, Tall(220), Points, Pick, (pen, active) =>
        {
            for (int i = 0; i < tiles.Count; i++)
            {
                var tile = tiles[i];
                pen.Opacity = active is null || active == i ? 1 : 0.4;
                pen.Box(tile.X + 1, tile.Y + 1, tile.Width - 2, tile.Height - 2, Kit.Brush("LitePrimary"), new CornerRadius(4));
                // A tile too small for its words stays empty: the mouse, a tap and the table say what it is.
                bool Fits(string text, double height) => ChartPen.WidthOf(Kit.Text(text, "ChatCaption", oneLine: true)) + 20 <= tile.Width && height <= tile.Height;
                if (!Fits(items[i].Label, 26)) continue;
                pen.Text(items[i].Label, tile.X + 9, tile.Y + 7, color: "LitePrimaryFg", isStrong: true);
                if (Fits(percents[i], 42)) pen.Text(percents[i], tile.X + 9, tile.Y + 23, color: "LitePrimaryFg");
            }
        });
        yield return Table([Words.Name, Words.Value, "%"], items.Select((item, i) => (item.Label, (IReadOnlyList<string>)[Write(item.Value), percents[i]])));
    }
}
