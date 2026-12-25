using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;
using Windows.System;
using System.Threading.Tasks;
using System.Globalization;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A part of what is used, in <see cref="LiteUsageMeter"/>.</summary>
/// <param name="Label">What people read in the legend.</param>
/// <param name="Value">How much of the used amount it is.</param>
public sealed record LiteUsagePart(string Label, double Value);

/// <summary>
/// How much of a limit is used, such as storage or seats. It turns amber near the limit and red at it, and the words under the
/// bar say the same.
/// </summary>
public sealed partial class LiteUsageMeter : UserControl
{
    /// <summary>Identifies <see cref="Header"/>.</summary>
    public static readonly DependencyProperty HeaderProperty = Property<LiteUsageMeter, string>(nameof(Header), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Used"/>.</summary>
    public static readonly DependencyProperty UsedProperty = Property<LiteUsageMeter, double>(nameof(Used), 0d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Limit"/>.</summary>
    public static readonly DependencyProperty LimitProperty = Property<LiteUsageMeter, double>(nameof(Limit), 100d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Parts"/>.</summary>
    public static readonly DependencyProperty PartsProperty = Property<LiteUsageMeter, IReadOnlyList<LiteUsagePart>>(nameof(Parts), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="WarnsAt"/>.</summary>
    public static readonly DependencyProperty WarnsAtProperty = Property<LiteUsageMeter, double>(nameof(WarnsAt), 0.8d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Note"/>.</summary>
    public static readonly DependencyProperty NoteProperty = Property<LiteUsageMeter, string>(nameof(Note), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Action"/>.</summary>
    public static readonly DependencyProperty ActionProperty = Property<LiteUsageMeter, FrameworkElement?>(nameof(Action), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Format"/>.</summary>
    public static readonly DependencyProperty FormatProperty = Property<LiteUsageMeter, Func<double, string>?>(nameof(Format), null, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates it empty.</summary>
    public LiteUsageMeter()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>What is counted, such as Storage.</summary>
    public string Header { get => (string)GetValue(HeaderProperty); set => SetValue(HeaderProperty, value); }

    /// <summary>How much is used.</summary>
    public double Used { get => (double)GetValue(UsedProperty); set => SetValue(UsedProperty, value); }

    /// <summary>How much there is.</summary>
    public double Limit { get => (double)GetValue(LimitProperty); set => SetValue(LimitProperty, value); }

    /// <summary>Up to five parts of <see cref="Used"/>, each with its own color and a legend.</summary>
    public IReadOnlyList<LiteUsagePart> Parts { get => (IReadOnlyList<LiteUsagePart>)GetValue(PartsProperty); set => SetValue(PartsProperty, value); }

    /// <summary>The share of the limit from which the bar turns amber.</summary>
    public double WarnsAt { get => (double)GetValue(WarnsAtProperty); set => SetValue(WarnsAtProperty, value); }

    /// <summary>Text at the end of the line, such as when it starts again.</summary>
    public string Note { get => (string)GetValue(NoteProperty); set => SetValue(NoteProperty, value); }

    /// <summary>Something to do about it, such as an Upgrade button.</summary>
    public FrameworkElement? Action { get => (FrameworkElement?)GetValue(ActionProperty); set => SetValue(ActionProperty, value); }

    /// <summary>Writes an amount, such as "48 GB". Without it, plain numbers.</summary>
    public Func<double, string>? Format { get => (Func<double, string>?)GetValue(FormatProperty); set => SetValue(FormatProperty, value); }

    private string Write(double value) => Format?.Invoke(value) ?? value.ToString("#,0.##", CultureInfo.CurrentCulture);

    private void Update()
    {
        var words = NavigationKit.Words;
        double part = Limit > 0 ? Used / Limit : 1;
        string? tone = part >= 1 ? "LiteDanger" : part >= WarnsAt ? "LiteWarning" : null;
        string used = words.UsedOf(Write(Used), Write(Limit));
        string state = Used > Limit ? words.Over(Write(Used - Limit)) : part >= 1 ? words.LimitReached : words.Left(Write(Limit - Used));
        var parts = Parts.Take(5).ToList();

        var bar = parts.Count == 0 || part >= 1
            ? Kit.Shares(0, (Math.Min(part, 1), new Border { Background = _kit.Brush(tone ?? "LitePrimary"), CornerRadius = new CornerRadius(4) }), (Math.Max(0, 1 - part), null))
            : Kit.Shares(2, [.. parts.Select((item, i) => (item.Value, (UIElement?)new Border { Background = _kit.Series(i) })), (Limit - parts.Sum(item => item.Value), null)]);
        bar.Height = 8;
        bar.Background = _kit.Brush("LiteMuted");
        bar.CornerRadius = new CornerRadius(4);

        var line = Kit.Columns("Auto,*,Auto", tone is null ? 0 : 4, tone is null ? null : _kit.Icon(Kit.Warning, tone, 12),
            _kit.Text(state, "ChatCaption", tone), Note.Length == 0 ? null : _kit.Text(Note, "ChatCaption"));
        var all = Kit.Column(8, Kit.Columns("*,Auto", 8, _kit.Text(Header, "ChatStrong", oneLine: true), _kit.Text(used, "ChatCaption")), bar, line);
        Kit.Say(all, Kit.Join([Header, used, state, .. parts.Select(item => $"{item.Label} {Write(item.Value)}"), Note]));
        if (parts.Count > 0)
        {
            all.Children.Add(Kit.Wrap(parts.Select((item, i) => (UIElement)Kit.Row(6,
                new Border { Width = 8, Height = 8, CornerRadius = new CornerRadius(2), Background = _kit.Series(i), VerticalAlignment = VerticalAlignment.Center },
                _kit.Text($"{item.Label} {Write(item.Value)}", "ChatCaption", oneLine: true)))));
        }
        if (Action is not null) all.Children.Add(_kit.Host(Action));
        Content = all;
    }
}
