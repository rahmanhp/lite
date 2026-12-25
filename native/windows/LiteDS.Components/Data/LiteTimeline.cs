using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How far one event of a <see cref="LiteTimeline"/> is.</summary>
public enum LiteTimelineState
{
    /// <summary>It happened.</summary>
    Done,

    /// <summary>It happens now.</summary>
    Current,

    /// <summary>It comes later.</summary>
    Upcoming,
}

/// <summary>One event of a <see cref="LiteTimeline"/>.</summary>
/// <param name="Title">What happened.</param>
/// <param name="Time">As people read it: "Mon 9:12".</param>
/// <param name="Details">More about it.</param>
/// <param name="State">Done, now or later.</param>
/// <param name="Glyph">A symbol from Segoe Fluent Icons instead of the dot.</param>
/// <param name="Tone">The color of the symbol.</param>
public sealed record LiteTimelineItem(
    string Title, string? Time = null, string? Details = null, LiteTimelineState State = LiteTimelineState.Done, string? Glyph = null, LiteDataTone Tone = LiteDataTone.Blue);

/// <summary>What happened and what comes next, from top to bottom: an order on its way, the history of a company.</summary>
public sealed partial class LiteTimeline : UserControl
{
    /// <summary>Identifies <see cref="Items"/>.</summary>
    public static readonly DependencyProperty ItemsProperty = Property<LiteTimeline, IReadOnlyList<LiteTimelineItem>>(nameof(Items), [], c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty timeline.</summary>
    public LiteTimeline()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The events in their order.</summary>
    public IReadOnlyList<LiteTimelineItem> Items { get => (IReadOnlyList<LiteTimelineItem>)GetValue(ItemsProperty); set => SetValue(ItemsProperty, value); }

    private void Update()
    {
        double side = Items.Any(item => item.Glyph is not null) ? 32 : 16;
        var rows = new StackPanel();
        for (int i = 0; i < Items.Count; i++)
        {
            var item = Items[i];
            bool isLast = i == Items.Count - 1, isLater = item.State == LiteTimelineState.Upcoming;
            var mark = Mark(item);
            mark.HorizontalAlignment = HorizontalAlignment.Center;
            mark.Margin = new Thickness(0, item.Glyph is null ? 4 : 0, 0, 4);
            var line = isLast ? null : new Border { Width = 2, MinHeight = 12, CornerRadius = new CornerRadius(1), Background = _kit.Brush("LiteLine") };
            var title = _kit.Text(item.Title, isLater ? "ChatMuted" : "ChatStrong");
            var text = Kit.Column(2,
                Kit.Columns("*,Auto", 12, title, string.IsNullOrEmpty(item.Time) ? null : _kit.Text(item.Time, "ChatCaption")),
                string.IsNullOrEmpty(item.Details) ? null : _kit.Text(item.Details, "ChatMuted"));
            text.Padding = new Thickness(0, item.Glyph is null ? 0 : 6, 0, isLast ? 0 : 20);
            string? state = item.State switch { LiteTimelineState.Current => DataKit.Words.Now, LiteTimelineState.Upcoming => DataKit.Words.Later, _ => null };
            rows.Children.Add(Kit.Say(Kit.Columns(side.ToString(CultureInfo.InvariantCulture) + ",*", 12, Kit.Rows("Auto,*", mark, line), text), Kit.Join(item.Title, item.Time, state, item.Details)));
        }
        Content = rows;
    }

    private FrameworkElement Mark(LiteTimelineItem item)
    {
        bool isLater = item.State == LiteTimelineState.Upcoming;
        if (item.Glyph is not null)
        {
            var tile = _kit.Tile(item.Glyph, isLater ? "LiteMuted" : item.Tone.Soft(), isLater ? "LiteFgMuted" : item.Tone.Solid());
            tile.CornerRadius = new CornerRadius(16);
            return tile;
        }
        string color = isLater ? "LiteLineStrong" : item.Tone.Solid();
        return new Border
        {
            Width = 12,
            Height = 12,
            CornerRadius = new CornerRadius(6),
            BorderBrush = _kit.Brush(color),
            BorderThickness = new Thickness(item.State == LiteTimelineState.Done ? 0 : item.State == LiteTimelineState.Current ? 3 : 2),
            Background = _kit.Brush(item.State == LiteTimelineState.Done ? color : "LiteBg"),
        };
    }
}
