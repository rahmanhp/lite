using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>How a <see cref="LiteDiffViewer"/> puts the lines.</summary>
public enum LiteDiffView
{
    /// <summary>Removed and added lines under each other.</summary>
    OneColumn,

    /// <summary>Before on the left and after on the right, where there is room.</summary>
    SideBySide,
}

/// <summary>What people said to a change.</summary>
public enum LiteDiffStatus
{
    /// <summary>There is nothing to answer.</summary>
    None,

    /// <summary>Accept and Reject show.</summary>
    Waiting,

    /// <summary>The change stays.</summary>
    Accepted,

    /// <summary>The change is taken back.</summary>
    Rejected,
}

/// <summary>
/// What changed in a file. It compares two texts line by line and marks the changed part of a line; long stretches without
/// changes are folded.
/// </summary>
public sealed partial class LiteDiffViewer : UserControl
{
    /// <summary>Identifies <see cref="FileName"/>.</summary>
    public static readonly DependencyProperty FileNameProperty = Property<LiteDiffViewer, string>(nameof(FileName), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Before"/>.</summary>
    public static readonly DependencyProperty BeforeProperty = Property<LiteDiffViewer, string>(nameof(Before), "", c => c.Compare());

    /// <summary>Identifies <see cref="After"/>.</summary>
    public static readonly DependencyProperty AfterProperty = Property<LiteDiffViewer, string>(nameof(After), "", c => c.Compare());

    /// <summary>Identifies <see cref="View"/>.</summary>
    public static readonly DependencyProperty ViewProperty = Property<LiteDiffViewer, LiteDiffView>(nameof(View), LiteDiffView.OneColumn, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanSwitchView"/>.</summary>
    public static readonly DependencyProperty CanSwitchViewProperty = Property<LiteDiffViewer, bool>(nameof(CanSwitchView), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="ContextLines"/>.</summary>
    public static readonly DependencyProperty ContextLinesProperty = Property<LiteDiffViewer, int>(nameof(ContextLines), 3, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty = Property<LiteDiffViewer, LiteDiffStatus>(nameof(Status), LiteDiffStatus.None, c => c.OnStatusChanged());

    private readonly Kit _kit;
    private readonly HashSet<int> _open = [];
    private List<DiffLine> _lines = [];

    /// <summary>Creates a viewer without a file.</summary>
    public LiteDiffViewer()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person pressed Accept.</summary>
    public event EventHandler? AcceptClick;

    /// <summary>The person pressed Reject.</summary>
    public event EventHandler? RejectClick;

    /// <summary>The path of the file.</summary>
    public string FileName { get => (string)GetValue(FileNameProperty); set => SetValue(FileNameProperty, value); }

    /// <summary>The whole text before the change.</summary>
    public string Before { get => (string)GetValue(BeforeProperty); set => SetValue(BeforeProperty, value); }

    /// <summary>The whole text after the change.</summary>
    public string After { get => (string)GetValue(AfterProperty); set => SetValue(AfterProperty, value); }

    /// <summary>One column, or side by side.</summary>
    public LiteDiffView View { get => (LiteDiffView)GetValue(ViewProperty); set => SetValue(ViewProperty, value); }

    /// <summary>Shows the switch between the two views.</summary>
    public bool CanSwitchView { get => (bool)GetValue(CanSwitchViewProperty); set => SetValue(CanSwitchViewProperty, value); }

    /// <summary>How many lines without changes stay visible around a change.</summary>
    public int ContextLines { get => (int)GetValue(ContextLinesProperty); set => SetValue(ContextLinesProperty, value); }

    /// <summary>Shows Accept and Reject while it waits. After an answer, the last line says which one.</summary>
    public LiteDiffStatus Status { get => (LiteDiffStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>How many lines are new.</summary>
    public int AddedCount => _lines.Count(line => line.Kind == DiffKind.Add);

    /// <summary>How many lines are gone.</summary>
    public int RemovedCount => _lines.Count(line => line.Kind == DiffKind.Remove);

    private void Compare()
    {
        _lines = CodeText.Diff(Before, After);
        _open.Clear();
        _kit.Changed();
    }

    private void OnStatusChanged()
    {
        _kit.Changed();
        if (Status == LiteDiffStatus.Accepted) this.Announce(Kit.Words.Accepted);
        if (Status == LiteDiffStatus.Rejected) this.Announce(Kit.Words.Rejected);
    }

    private void Update()
    {
        var body = Kit.Column(0, Header(), _kit.Line());
        if (_lines.All(line => line.Kind == DiffKind.Same))
        {
            var nothing = _kit.Text(Kit.Words.NoChanges, "ChatMuted");
            nothing.HorizontalAlignment = HorizontalAlignment.Center;
            nothing.Margin = new Thickness(24);
            body.Children.Add(nothing);
        }
        else
        {
            foreach (var part in CodeText.Fold(_lines, ContextLines)) Add(body, part);
        }
        if (Status != LiteDiffStatus.None)
        {
            body.Children.Add(_kit.Line());
            body.Children.Add(Answer());
        }
        Content = _kit.Card(body, 0);
    }

    private Grid Header()
    {
        int added = AddedCount, removed = RemovedCount;
        var count = Kit.Say(Kit.Row(6, _kit.Code($"+{added}", "LiteSuccess"), _kit.Code($"−{removed}", "LiteDanger")),
            Kit.Join(Kit.Words.LinesAdded(added), Kit.Words.LinesRemoved(removed)));
        var name = _kit.Code(FileName);
        name.TextWrapping = TextWrapping.NoWrap;
        name.TextTrimming = TextTrimming.CharacterEllipsis;
        AutomationProperties.SetHeadingLevel(name, AutomationHeadingLevel.Level3);
        bool isSplit = View == LiteDiffView.SideBySide;
        var header = Kit.Columns("Auto,*,Auto,Auto", 8, _kit.Icon("\uE8A5"), name, count, CanSwitchView
            ? _kit.IconButton(isSplit ? "\uE8FD" : "\uE89F", isSplit ? Kit.Words.OneColumn : Kit.Words.SideBySide, () => View = isSplit ? LiteDiffView.OneColumn : LiteDiffView.SideBySide)
            : null);
        header.MinHeight = 40;
        header.Padding = new Thickness(12, 0, CanSwitchView ? 4 : 12, 0);
        header.Background = _kit.Brush("LiteSurface");
        header.CornerRadius = new CornerRadius(7, 7, 0, 0);
        return header;
    }

    private void Add(StackPanel body, DiffPart part)
    {
        if (part.IsHidden && !_open.Contains(part.From))
        {
            var text = _kit.Text(Kit.Words.HiddenLines(part.Lines.Count), "ChatCaption");
            text.HorizontalAlignment = HorizontalAlignment.Center;
            var button = _kit.RowButton(text, text.Text, () =>
            {
                _open.Add(part.From);
                _kit.Update();
            });
            button.CornerRadius = new CornerRadius(0);
            button.Background = _kit.Brush("LiteSurface");
            body.Children.Add(button);
        }
        else if (View == LiteDiffView.SideBySide)
        {
            foreach (var (left, right) in CodeText.Pair(part.Lines))
            {
                var middle = new Border { Background = _kit.Brush("LiteLine") };
                body.Children.Add(Kit.Columns("*,1,*", 0, Half(left, left?.Old), middle, Half(right, right?.New)));
            }
        }
        else
        {
            foreach (var line in part.Lines) body.Children.Add(Row(line));
        }
    }

    private Brush? Ground(DiffLine line) => line.Kind switch
    {
        DiffKind.Add => _kit.Brush("LiteSuccessSubtle"),
        DiffKind.Remove => _kit.Brush("LiteDangerSubtle"),
        _ => null,
    };

    private static string Spoken(DiffLine line) => line.Kind switch
    {
        DiffKind.Add => $"{Kit.Words.Added}: {line.Text}",
        DiffKind.Remove => $"{Kit.Words.Removed}: {line.Text}",
        _ => line.Text,
    };

    private Grid Row(DiffLine line)
    {
        var sign = _kit.Code(line.Kind == DiffKind.Add ? "+" : line.Kind == DiffKind.Remove ? "−" : "", line.Kind == DiffKind.Add ? "LiteSuccess" : "LiteDanger");
        sign.HorizontalAlignment = HorizontalAlignment.Center;
        var row = Kit.Columns("40,20,*", 0, _kit.LineNumber(line.New ?? line.Old), sign, Code(line));
        row.Padding = new Thickness(0, 1, 12, 1);
        row.Background = Ground(line);
        return row;
    }

    private Grid Half(DiffLine? line, int? number)
    {
        var half = Kit.Columns("40,*", 8, _kit.LineNumber(number), line is null ? null : Code(line));
        half.Padding = new Thickness(0, 1, 8, 1);
        half.Background = line is null ? _kit.Brush("LiteSurface") : Ground(line);
        return half;
    }

    private TextBlock Code(DiffLine line)
    {
        var text = Kit.Say(_kit.Code(line.Text), Spoken(line));
        text.VerticalAlignment = VerticalAlignment.Top;
        if (line.Mark is not { } mark) return text;
        var (start, length) = mark.GetOffsetAndLength(line.Text.Length);
        if (length == 0) return text;
        var color = _kit.Color(line.Kind == DiffKind.Add ? "LiteSuccessColor" : "LiteDangerColor");
        color.A = 51;
        var highlighter = new TextHighlighter { Background = new SolidColorBrush(color), Foreground = _kit.Brush("LiteFg") };
        highlighter.Ranges.Add(new TextRange { StartIndex = start, Length = length });
        text.TextHighlighters.Add(highlighter);
        return text;
    }

    private StackPanel Answer()
    {
        var row = Status switch
        {
            LiteDiffStatus.Waiting => Kit.Row(8,
                _kit.Button(Kit.Words.Reject, () => RejectClick?.Invoke(this, EventArgs.Empty)),
                _kit.Button(Kit.Words.Accept, () => AcceptClick?.Invoke(this, EventArgs.Empty), "AccentButtonStyle")),
            LiteDiffStatus.Accepted => Kit.Row(6, _kit.Icon(Kit.Check, "LiteSuccess", 14), _kit.Text(Kit.Words.Accepted, "ChatText", "LiteSuccess")),
            _ => Kit.Row(6, _kit.Text(Kit.Words.Rejected, "ChatMuted")),
        };
        row.HorizontalAlignment = HorizontalAlignment.Right;
        row.MinHeight = 32;
        row.Margin = new Thickness(12, 8, 12, 8);
        return row;
    }
}
