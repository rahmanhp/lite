using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using LiteDS.Components.Primitives;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One call of a <see cref="LiteStackTrace"/>.</summary>
/// <param name="Name">The method. Null for a function without a name.</param>
/// <param name="File">The file, or the class when the trace has no files.</param>
/// <param name="Line">The line in the file.</param>
/// <param name="Column">The place in the line.</param>
public sealed partial record LiteStackFrame(string? Name, string File, int? Line = null, int? Column = null)
{
    /// <summary>The file with the line, such as "Cart.cs:12".</summary>
    public string Place => string.Join(':', new[] { File, Line?.ToString(), Column?.ToString() }.Where(part => part is not null));

    /// <summary>True for .NET, Windows and packages from npm.</summary>
    public bool IsFromLibrary => Library().IsMatch(File) || (Line is null && Name is not null && Library().IsMatch(Name));

    [GeneratedRegex(@"^(System|Microsoft|Windows|WinRT|Newtonsoft|MS\.)\b|^/_/|node_modules|^node:|^internal/|/deps/|<anonymous>|^webpack|\[native code\]")]
    private static partial Regex Library();
}

/// <summary>The code around the place that failed, for a <see cref="LiteStackTrace"/>.</summary>
/// <param name="Code">Some lines of the file.</param>
/// <param name="Start">The number of the first line.</param>
/// <param name="Line">The line that failed.</param>
public sealed record LiteStackExcerpt(string Code, int Start, int Line);

/// <summary>
/// An error people can act on: its name and message, the code that failed, then the calls that led to it. Calls inside
/// libraries are folded, so your own files stand out.
/// </summary>
public sealed partial class LiteStackTrace : UserControl
{
    /// <summary>Identifies <see cref="Stack"/>.</summary>
    public static readonly DependencyProperty StackProperty = Property<LiteStackTrace, string>(nameof(Stack), "", c => c.Read());

    /// <summary>Identifies <see cref="Excerpt"/>.</summary>
    public static readonly DependencyProperty ExcerptProperty = Property<LiteStackTrace, LiteStackExcerpt>(nameof(Excerpt), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanOpen"/>.</summary>
    public static readonly DependencyProperty CanOpenProperty = Property<LiteStackTrace, bool>(nameof(CanOpen), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsLibrary"/>.</summary>
    public static readonly DependencyProperty IsLibraryProperty = Property<LiteStackTrace, Func<LiteStackFrame, bool>>(nameof(IsLibrary), null, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly HashSet<int> _open = [];
    private StackError _error = CodeText.Stack("");

    /// <summary>Creates a trace without an error.</summary>
    public LiteStackTrace()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person clicked a call in your own code, to open it in an editor.</summary>
    public event EventHandler<LiteStackFrame>? OpenClick;

    /// <summary>The text of <c>Exception.ToString()</c>, or the <c>stack</c> of a JavaScript error.</summary>
    public string Stack { get => (string)GetValue(StackProperty); set => SetValue(StackProperty, value); }

    /// <summary>The code around the place that failed.</summary>
    public LiteStackExcerpt? Excerpt { get => (LiteStackExcerpt?)GetValue(ExcerptProperty); set => SetValue(ExcerptProperty, value); }

    /// <summary>Makes the calls in your own code buttons.</summary>
    public bool CanOpen { get => (bool)GetValue(CanOpenProperty); set => SetValue(CanOpenProperty, value); }

    /// <summary>Which calls are folded. .NET, Windows and packages from npm when it is null.</summary>
    public Func<LiteStackFrame, bool>? IsLibrary { get => (Func<LiteStackFrame, bool>?)GetValue(IsLibraryProperty); set => SetValue(IsLibraryProperty, value); }

    /// <summary>The calls in the trace, the newest one first.</summary>
    public IReadOnlyList<LiteStackFrame> Frames => _error.Frames;

    private void Read()
    {
        _error = CodeText.Stack(Stack);
        _open.Clear();
        _kit.Changed();
    }

    private void Update()
    {
        var name = _kit.Text(_error.Name, "ChatCaptionDanger");
        name.FontWeight = FontWeights.SemiBold;
        var message = _error.Message.Length == 0 ? null : _kit.Heading(_error.Message);
        if (message is not null) message.IsTextSelectionEnabled = true;
        var header = Kit.Columns("Auto,*,Auto", 12, _kit.Tile(Kit.Warning, "LiteDangerSubtle", "LiteDanger"), Kit.Column(2, name, message), _kit.Copy(() => Stack));
        header.Padding = new Thickness(12, 12, 4, 12);
        var body = Kit.Column(0, header);
        if (Excerpt is { } excerpt)
        {
            body.Children.Add(_kit.Line());
            body.Children.Add(Code(excerpt));
        }
        if (_error.Frames.Count > 0)
        {
            body.Children.Add(_kit.Line());
            body.Children.Add(Calls());
        }
        Content = _kit.Card(body, 0);
    }

    private ScrollViewer Code(LiteStackExcerpt excerpt)
    {
        var lines = new StackPanel { Padding = new Thickness(0, 8, 0, 8) };
        int number = excerpt.Start;
        foreach (string text in excerpt.Code.Split('\n'))
        {
            bool hasFailed = number == excerpt.Line;
            var code = _kit.Code(text.TrimEnd('\r'));
            code.TextWrapping = TextWrapping.NoWrap;
            var row = Kit.Columns("40,*", 8, _kit.LineNumber(number, hasFailed ? "LiteDanger" : "LiteFgMuted"), code);
            row.Padding = new Thickness(0, 1, 12, 1);
            row.Background = hasFailed ? _kit.Brush("LiteDangerSubtle") : null;
            lines.Children.Add(row);
            number++;
        }
        return new ScrollViewer
        {
            HorizontalScrollMode = ScrollMode.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
            VerticalScrollMode = ScrollMode.Disabled,
            VerticalScrollBarVisibility = ScrollBarVisibility.Disabled,
            Background = _kit.Brush("LiteSurface"),
            Content = lines,
        };
    }

    private StackPanel Calls()
    {
        var isLibrary = IsLibrary ?? (frame => frame.IsFromLibrary);
        var calls = Kit.Say(new StackPanel { Padding = new Thickness(4) }, Kit.Words.Calls);
        for (int from = 0, to; from < _error.Frames.Count; from = to)
        {
            // Calls that follow each other and are all from libraries, or all from the app.
            bool library = isLibrary(_error.Frames[from]);
            to = from;
            while (to < _error.Frames.Count && isLibrary(_error.Frames[to]) == library) to++;
            bool isOpen = !library || _open.Contains(from);
            if (library) calls.Children.Add(Folded(from, to - from, isOpen));
            if (!isOpen) continue;
            for (int i = from; i < to; i++) calls.Children.Add(Row(_error.Frames[i], library));
        }
        return calls;
    }

    private LiteDisclosureButton Folded(int from, int count, bool isOpen)
    {
        string text = Kit.Words.LibraryCalls(count);
        return _kit.Disclosure(Kit.Row(6, _kit.Text(text, "ChatCaption"), _kit.Chevron(isOpen)), text, isOpen, () =>
        {
            if (!_open.Remove(from)) _open.Add(from);
            _kit.Update();
        });
    }

    private FrameworkElement Row(LiteStackFrame frame, bool isLibrary)
    {
        bool isLink = CanOpen && !isLibrary;
        var name = _kit.Code(frame.Name ?? Kit.Words.Anonymous, isLibrary ? "LiteFgMuted" : "LiteFg");
        if (!isLibrary) name.FontWeight = FontWeights.SemiBold;
        var place = _kit.Code(frame.Place, isLink ? "LiteLink" : "LiteFgMuted", 12);
        name.IsTextSelectionEnabled = place.IsTextSelectionEnabled = !isLink;
        var text = Kit.Column(2, name, place);
        string spoken = Kit.Join(name.Text, frame.Place);
        return isLink
            ? _kit.RowButton(text, spoken, () => OpenClick?.Invoke(this, frame))
            : Kit.Say(new Border { Padding = new Thickness(8, 4, 8, 4), Child = text }, spoken);
    }
}
