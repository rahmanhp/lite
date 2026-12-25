using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Shapes;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What a step of a run was.</summary>
public enum LiteRunKind
{
    /// <summary>The model thinks or writes.</summary>
    Model,

    /// <summary>A tool works.</summary>
    Tool,

    /// <summary>Another agent.</summary>
    Agent,

    /// <summary>The run waits for people.</summary>
    Wait,
}

/// <summary>One step of a <see cref="LiteRunTimeline"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Name">What people see.</param>
/// <param name="Start">Seconds from the start of the run.</param>
/// <param name="End">Seconds from the start of the run. Null while it runs.</param>
/// <param name="Kind">What it was.</param>
/// <param name="Depth">1 for a step inside the step above it, 2 for one inside that.</param>
/// <param name="HasFailed">It went wrong.</param>
/// <param name="Details">Shown under the row when it is open: tokens, input, output.</param>
public sealed record LiteRunSpan(
    string Id, string Name, double Start, double? End = null, LiteRunKind Kind = LiteRunKind.Tool, int Depth = 0, bool HasFailed = false, string? Details = null);

/// <summary>
/// Every step of a run on one time axis, so the slow ones stand out. The bar shows when a step ran and for how long; its color
/// and icon say what kind it was.
/// </summary>
public sealed partial class LiteRunTimeline : UserControl
{
    /// <summary>Identifies <see cref="Spans"/>.</summary>
    public static readonly DependencyProperty SpansProperty = Property<LiteRunTimeline, IReadOnlyList<LiteRunSpan>>(nameof(Spans), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Now"/>.</summary>
    public static readonly DependencyProperty NowProperty = Property<LiteRunTimeline, double>(nameof(Now), 0, c => c._kit.Changed());

    /// <summary>Name, track and time go next to each other from this width.</summary>
    private const double Wide = 520;

    private readonly Kit _kit;
    private string? _open;
    private bool _isWide = true;

    /// <summary>Creates an empty timeline.</summary>
    public LiteRunTimeline()
    {
        _kit = new Kit(this, Update);
        SizeChanged += (_, e) =>
        {
            bool isWide = e.NewSize.Width >= Wide;
            if (isWide == _isWide) return;
            _isWide = isWide;
            _kit.Update();
        };
        _kit.Update();
    }

    /// <summary>The steps, in the order they started.</summary>
    public IReadOnlyList<LiteRunSpan> Spans { get => (IReadOnlyList<LiteRunSpan>)GetValue(SpansProperty); set => SetValue(SpansProperty, value); }

    /// <summary>How long the run has taken so far, in seconds. Needed while a step has no end.</summary>
    public double Now { get => (double)GetValue(NowProperty); set => SetValue(NowProperty, value); }

    /// <summary>How long the whole run takes, in seconds.</summary>
    public double Total => Math.Max(Math.Max(0.001, Now), Spans.Select(span => span.End ?? span.Start).DefaultIfEmpty().Max());

    private static (string Glyph, string Color, string Word) Look(LiteRunKind kind) => kind switch
    {
        LiteRunKind.Model => ("\uE99A", "LiteLink", Kit.Words.Model),
        LiteRunKind.Tool => ("\uE90F", "LiteInfo", Kit.Words.Tool),
        LiteRunKind.Agent => ("\uE77B", "LiteSuccess", Kit.Words.Agent),
        _ => ("\uE769", "LiteWarning", Kit.Words.Wait),
    };

    private IEnumerable<double> Ticks()
    {
        double step = CodeText.TickStep(Total);
        for (int i = 0; i * step <= Total; i++) yield return i * step;
    }

    private void Update()
    {
        var legend = new List<UIElement>();
        foreach (var kind in Enum.GetValues<LiteRunKind>().Where(kind => Spans.Any(span => span.Kind == kind)))
        {
            var (_, color, word) = Look(kind);
            legend.Add(Kit.Row(6, new Ellipse { Width = 8, Height = 8, Fill = _kit.Brush(color), VerticalAlignment = VerticalAlignment.Center }, _kit.Text(word, "ChatCaption")));
        }
        var total = _kit.Text($"{Kit.Words.Total} {CodeText.Duration(Total)}", "ChatCaption", "LiteFg");
        total.FontWeight = FontWeights.SemiBold;
        legend.Add(total);
        var axis = Line(null, Axis(), null);
        axis.Margin = new Thickness(8, 0, 8, 0);
        var rows = Kit.Column(0, axis);
        rows.Padding = new Thickness(4);
        foreach (var span in Spans) rows.Children.Add(Row(span));
        Content = Kit.Say(_kit.Card(Kit.Column(0, new Border { Padding = new Thickness(12), Child = Kit.Wrap(legend) }, _kit.Line(), rows), 0), Kit.Words.Run);
    }

    private Grid Line(FrameworkElement? name, FrameworkElement track, FrameworkElement? time)
    {
        if (_isWide) return Kit.Columns("176,*,56", 12, name, track, time);
        var grid = Kit.Rows("Auto,Auto", name is null ? null : Kit.Columns("*,Auto", 12, name, time), track);
        grid.RowSpacing = name is null ? 0 : 4;
        return grid;
    }

    private Grid Axis()
    {
        var axis = new Grid { Height = 20 };
        // A label at the very end would be cut off.
        foreach (double at in Ticks().Where(at => at <= Total * 0.92))
        {
            axis.Children.Add(Kit.Shares(0, (at, null), (Total - at, _kit.Text(at == 0 ? "0" : CodeText.Duration(at), "ChatCaption"))));
        }
        return axis;
    }

    private Grid Track(LiteRunSpan span)
    {
        var track = new Grid { Height = 20 };
        foreach (double at in Ticks())
        {
            track.Children.Add(Kit.Shares(0, (at, null), (Total - at, new Border { Width = 1, HorizontalAlignment = HorizontalAlignment.Left, Background = _kit.Brush("LiteLine") })));
        }
        double end = span.End ?? Total;
        string color = span.HasFailed ? "LiteDanger" : span.Kind == LiteRunKind.Model ? "LitePrimary" : Look(span.Kind).Color;
        var bar = new Border { Height = 12, CornerRadius = new CornerRadius(2), Background = _kit.Brush(color) };
        if (span.End is null) Kit.Pulse(bar);
        var place = Kit.Shares(0, (span.Start, null), (end - span.Start, bar), (Total - end, null));
        // A very short step still shows.
        place.ColumnDefinitions[1].MinWidth = 4;
        track.Children.Add(place);
        return track;
    }

    private Border Row(LiteRunSpan span)
    {
        var (glyph, color, word) = Look(span.Kind);
        bool isOpen = _open == span.Id;
        string time = CodeText.Duration((span.End ?? Total) - span.Start);
        var name = Kit.Columns("20,*", 8, _kit.Icon(glyph, span.HasFailed ? "LiteDanger" : color, 14), _kit.Text(span.Name, oneLine: true));
        name.Margin = new Thickness(span.Depth * 14, 0, 0, 0);
        var line = Line(name, Track(span), _kit.Text(time, span.HasFailed ? "ChatCaptionDanger" : "ChatCaption", oneLine: true));
        string spoken = Kit.Join(span.Name, word, span.End is null ? Kit.Words.Running : null, span.HasFailed ? Kit.Words.Failed : null, time);
        if (string.IsNullOrEmpty(span.Details)) return Kit.Say(new Border { Padding = new Thickness(8, 6, 8, 6), Child = line }, spoken);
        var details = isOpen ? _kit.Text(span.Details, "ChatCaption") : null;
        if (details is not null)
        {
            details.Margin = new Thickness(12, 4, 12, 8);
            details.IsTextSelectionEnabled = true;
        }
        return new Border
        {
            CornerRadius = new CornerRadius(4),
            Background = isOpen ? _kit.Brush("LiteSurface") : null,
            Child = Kit.Column(0, _kit.Disclosure(line, spoken, isOpen, () => Toggle(span.Id)), details),
        };
    }

    /// <summary>Opens the details of a step, or closes them.</summary>
    internal void Toggle(string id)
    {
        _open = _open == id ? null : id;
        _kit.Update();
    }
}
