using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One row of a <see cref="LiteLeaderboard"/>.</summary>
/// <param name="Person">A person, a team or a shop.</param>
/// <param name="Score">The order of the rows follows it.</param>
/// <param name="Change">Places up or down since last time. Null shows nothing.</param>
/// <param name="IsYou">The person who looks: the row stands out.</param>
public sealed record LiteLeaderboardEntry(LitePerson Person, double Score, int? Change = null, bool IsYou = false);

/// <summary>Who has the most points. The same score has the same place.</summary>
public sealed partial class LiteLeaderboard : UserControl
{
    /// <summary>Identifies <see cref="Entries"/>.</summary>
    public static readonly DependencyProperty EntriesProperty = Property<LiteLeaderboard, IReadOnlyList<LiteLeaderboardEntry>>(nameof(Entries), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Unit"/>.</summary>
    public static readonly DependencyProperty UnitProperty = Property<LiteLeaderboard, string>(nameof(Unit), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="ShowsBars"/>.</summary>
    public static readonly DependencyProperty ShowsBarsProperty = Property<LiteLeaderboard, bool>(nameof(ShowsBars), false, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty leaderboard.</summary>
    public LiteLeaderboard()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The rows. The control sorts them.</summary>
    public IReadOnlyList<LiteLeaderboardEntry> Entries { get => (IReadOnlyList<LiteLeaderboardEntry>)GetValue(EntriesProperty); set => SetValue(EntriesProperty, value); }

    /// <summary>After every score: "pts".</summary>
    public string? Unit { get => (string?)GetValue(UnitProperty); set => SetValue(UnitProperty, value); }

    /// <summary>Shows a bar under each name.</summary>
    public bool ShowsBars { get => (bool)GetValue(ShowsBarsProperty); set => SetValue(ShowsBarsProperty, value); }

    /// <summary>The place of each entry, first to last.</summary>
    internal static IReadOnlyList<(LiteLeaderboardEntry Entry, int Place)> Places(IReadOnlyList<LiteLeaderboardEntry> entries) =>
        [.. entries.OrderByDescending(entry => entry.Score).Select(entry => (entry, 1 + entries.Count(other => other.Score > entry.Score)))];

    private void Update()
    {
        var rows = new StackPanel();
        double most = Entries.Count == 0 ? 1 : Math.Max(1e-9, Entries.Max(entry => entry.Score));
        foreach (var (entry, place) in Places(Entries))
        {
            string score = entry.Score.ToString("#,0.##", CultureInfo.CurrentCulture) + (string.IsNullOrEmpty(Unit) ? "" : " " + Unit);
            var number = _kit.Text(place.ToString(CultureInfo.CurrentCulture), "ChatStrong", place > 3 ? "LiteFgMuted" : null);
            number.HorizontalAlignment = HorizontalAlignment.Center;
            var badge = new Border
            {
                Width = 28,
                Height = 28,
                CornerRadius = new CornerRadius(14),
                Background = place == 1 ? _kit.Brush("LiteWarningSubtle") : place <= 3 ? _kit.Brush("LiteMuted") : null,
                VerticalAlignment = VerticalAlignment.Center,
                Child = number,
            };
            var name = Kit.Row(8, _kit.Text(entry.Person.Name, "ChatStrong", oneLine: true), entry.IsYou ? _kit.Tag(DataKit.Words.You) : null);
            FrameworkElement? under = ShowsBars ? Bar(Math.Clamp(entry.Score / most, 0, 1), entry.IsYou)
                : string.IsNullOrEmpty(entry.Person.Details) ? null : _kit.Text(entry.Person.Details, "ChatCaption", oneLine: true);
            var middle = Kit.Column(ShowsBars ? 6 : 0, name, under);
            middle.VerticalAlignment = VerticalAlignment.Center;
            var end = Kit.Column(0, Right(_kit.Text(score, "ChatStrong", oneLine: true)), Change(entry.Change));
            end.VerticalAlignment = VerticalAlignment.Center;
            var row = new Border
            {
                CornerRadius = new CornerRadius(8),
                Padding = new Thickness(12, 8, 12, 8),
                Background = entry.IsYou ? _kit.Brush("LitePrimarySubtle") : null,
                Child = Kit.Columns("Auto,Auto,*,Auto", 12, badge, _kit.Person(entry.Person, 32), middle, end),
            };
            string? change = entry.Change switch { null => null, 0 => DataKit.Words.SamePlace, > 0 => DataKit.Words.Up(entry.Change.Value), _ => DataKit.Words.Down(-entry.Change.Value) };
            rows.Children.Add(Kit.Say(row, Kit.Join(DataKit.Words.Rank(place), entry.Person.Name, entry.IsYou ? DataKit.Words.You : null, score, change)));
        }
        Content = _kit.Card(rows, 8);
    }

    private static TextBlock Right(TextBlock text)
    {
        text.HorizontalAlignment = HorizontalAlignment.Right;
        return text;
    }

    private Border Bar(double share, bool isYou) => new()
    {
        Height = 6,
        CornerRadius = new CornerRadius(3),
        Background = _kit.Brush(isYou ? "LiteBg" : "LiteMuted"),
        Child = Kit.Shares(0, (share, new Border { CornerRadius = new CornerRadius(3), Background = _kit.Brush("LitePrimary") }), (1 - share, null)),
    };

    private StackPanel? Change(int? change)
    {
        if (change is null) return null;
        string color = change > 0 ? "LiteSuccess" : change < 0 ? "LiteDanger" : "LiteFgMuted";
        var row = Kit.Row(2, _kit.Icon(change > 0 ? Kit.Up : change < 0 ? Kit.Down : "\uE738", color, 10),
            change == 0 ? null : _kit.Text(Math.Abs(change.Value).ToString(CultureInfo.CurrentCulture), "ChatCaption", color));
        row.HorizontalAlignment = HorizontalAlignment.Right;
        return row;
    }
}
