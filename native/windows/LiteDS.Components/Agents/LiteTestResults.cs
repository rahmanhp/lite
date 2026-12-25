using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How a test went.</summary>
public enum LiteTestStatus
{
    /// <summary>It worked.</summary>
    Passed,

    /// <summary>It went wrong.</summary>
    Failed,

    /// <summary>It was left out.</summary>
    Skipped,

    /// <summary>It runs now.</summary>
    Running,
}

/// <summary>One test of a <see cref="LiteTestSuite"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Name">What people see.</param>
/// <param name="Status">How it went.</param>
/// <param name="Seconds">How long it took.</param>
/// <param name="Error">What went wrong. The first failed test opens by itself.</param>
public sealed record LiteTestCase(string Id, string Name, LiteTestStatus Status, double? Seconds = null, string? Error = null);

/// <summary>The tests of one file.</summary>
/// <param name="Name">The file, or the class.</param>
/// <param name="Tests">Its tests.</param>
public sealed record LiteTestSuite(string Name, IReadOnlyList<LiteTestCase> Tests);

/// <summary>
/// How a test run went: one sentence, a bar with the share of each result, and the tests by file. Failed tests open to their
/// error. The filters only show up for results that exist.
/// </summary>
public sealed partial class LiteTestResults : UserControl
{
    /// <summary>Identifies <see cref="Suites"/>.</summary>
    public static readonly DependencyProperty SuitesProperty = Property<LiteTestResults, IReadOnlyList<LiteTestSuite>>(nameof(Suites), [], c => c.OnSuitesChanged());

    /// <summary>Identifies <see cref="CanRerun"/>.</summary>
    public static readonly DependencyProperty CanRerunProperty = Property<LiteTestResults, bool>(nameof(CanRerun), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly HashSet<string> _toggled = [];
    private LiteTestStatus? _filter;
    private string _summary = "";

    /// <summary>Creates an empty report.</summary>
    public LiteTestResults()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person wants to run the failed tests again.</summary>
    public event EventHandler? RerunClick;

    /// <summary>The tests by file. Give a new list when results come in.</summary>
    public IReadOnlyList<LiteTestSuite> Suites { get => (IReadOnlyList<LiteTestSuite>)GetValue(SuitesProperty); set => SetValue(SuitesProperty, value); }

    /// <summary>Shows the button after a failed run.</summary>
    public bool CanRerun { get => (bool)GetValue(CanRerunProperty); set => SetValue(CanRerunProperty, value); }

    /// <summary>The run in one sentence.</summary>
    public string Summary => Kit.Words.TestSummary(Count(LiteTestStatus.Failed), Count(LiteTestStatus.Running), Tests.Count());

    private IEnumerable<LiteTestCase> Tests => Suites.SelectMany(suite => suite.Tests);

    private int Count(LiteTestStatus status) => Tests.Count(test => test.Status == status);

    private static (LiteWorkStatus Mark, string Color, string Word) Look(LiteTestStatus status) => status switch
    {
        LiteTestStatus.Passed => (LiteWorkStatus.Done, "LiteSuccess", Kit.Words.Passed),
        LiteTestStatus.Failed => (LiteWorkStatus.Error, "LiteDanger", Kit.Words.Failed),
        LiteTestStatus.Skipped => (LiteWorkStatus.Skipped, "LiteFgSubtle", Kit.Words.Skipped),
        _ => (LiteWorkStatus.Running, "LiteLineStrong", Kit.Words.Running),
    };

    private void OnSuitesChanged()
    {
        // A filter without tests, after a new run, falls back to all.
        if (_filter is { } filter && Count(filter) == 0) _filter = null;
        _kit.Changed();
        if (Summary != _summary) this.Announce(Summary);
        _summary = Summary;
    }

    private void Update()
    {
        int failed = Count(LiteTestStatus.Failed), running = Count(LiteTestStatus.Running);
        var kinds = Enum.GetValues<LiteTestStatus>().Where(status => Count(status) > 0).ToList();
        double time = Tests.Sum(test => test.Seconds ?? 0);
        var title = Kit.Columns("Auto,*,Auto", 12,
            _kit.Mark(running > 0 ? LiteWorkStatus.Running : failed > 0 ? LiteWorkStatus.Error : LiteWorkStatus.Done, 24),
            _kit.Heading(Summary), time > 0 ? _kit.Text(CodeText.Duration(time), "ChatCaption") : null);
        var bar = Kit.Shares(2, [.. kinds.Select(kind => ((double)Count(kind), (UIElement?)new Border { Background = _kit.Brush(Look(kind).Color) }))]);
        bar.Height = 6;
        bar.CornerRadius = new CornerRadius(3);
        var filters = kinds.Count < 2 ? null : Kit.Wrap(
            [Filter(null, $"{Kit.Words.All} {Tests.Count()}"), .. kinds.Select(kind => Filter(kind, $"{Look(kind).Word} {Count(kind)}"))]);
        var rerun = CanRerun && failed > 0 && running == 0 ? _kit.Button(Kit.Words.RunFailedAgain, () => RerunClick?.Invoke(this, EventArgs.Empty)) : null;
        var top = Kit.Column(12, title, bar, filters, rerun);
        top.Padding = new Thickness(12);

        var body = Kit.Column(0, top);
        string? first = Tests.FirstOrDefault(test => test.Status == LiteTestStatus.Failed)?.Id;
        foreach (var suite in Suites)
        {
            var shown = suite.Tests.Where(test => _filter is null || test.Status == _filter).ToList();
            if (shown.Count == 0) continue;
            body.Children.Add(_kit.Line());
            var name = _kit.Heading(suite.Name, "ChatCaption");
            name.Margin = new Thickness(12, 12, 12, 4);
            body.Children.Add(name);
            var rows = new StackPanel { Padding = new Thickness(4, 0, 4, 4) };
            // The first failed test starts open, all others closed.
            foreach (var test in shown) rows.Children.Add(Row(test, (test.Id == first) != _toggled.Contains(test.Id)));
            body.Children.Add(rows);
        }
        Content = _kit.Card(body, 0);
    }

    private ToggleButton Filter(LiteTestStatus? status, string text)
    {
        var chip = _kit.Keep(new ToggleButton { Content = text, IsChecked = _filter == status, CornerRadius = new CornerRadius(16) });
        chip.Click += (_, _) => Show(status);
        return chip;
    }

    /// <summary>Shows the tests with this result, or all with null.</summary>
    internal void Show(LiteTestStatus? status)
    {
        _filter = status;
        _kit.Update();
    }

    private StackPanel Row(LiteTestCase test, bool isOpen)
    {
        var look = Look(test.Status);
        var name = _kit.Text(test.Name);
        string? time = test.Seconds is { } seconds ? CodeText.Duration(seconds) : null;
        var line = Kit.Columns("Auto,*,Auto,Auto", 12, _kit.Mark(look.Mark), name, _kit.Text(time, "ChatCaption"), test.Error is null ? null : _kit.Chevron(isOpen));
        string spoken = Kit.Join(test.Name, look.Word, time);
        if (test.Error is null) return Kit.Column(0, Kit.Say(new Border { Padding = new Thickness(8, 6, 8, 6), Child = line }, spoken));
        var button = _kit.Disclosure(line, spoken, isOpen, () =>
        {
            if (!_toggled.Remove(test.Id)) _toggled.Add(test.Id);
            _kit.Update();
        });
        return Kit.Column(0, button, isOpen ? new Border
        {
            Margin = new Thickness(38, 2, 8, 8),
            Padding = new Thickness(12, 8, 12, 8),
            CornerRadius = new CornerRadius(4),
            Background = _kit.Brush("LiteDangerSubtle"),
            Child = _kit.Code(test.Error),
        } : null);
    }
}
