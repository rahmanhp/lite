using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One command of a <see cref="LiteTerminal"/>.</summary>
/// <param name="Command">What was typed.</param>
/// <param name="Output">What the command printed. Colors written as ANSI codes are shown with Lite colors.</param>
/// <param name="ExitCode">0 when it worked. Null while the command runs.</param>
public sealed record LiteTerminalEntry(string Command, string Output = "", int? ExitCode = null);

/// <summary>
/// The commands an agent runs and what they print. It follows new lines while the end is in view, and stays where the reader is
/// after scrolling up. A cursor blinks while the last command runs.
/// </summary>
public sealed partial class LiteTerminal : UserControl
{
    /// <summary>Identifies <see cref="Entries"/>.</summary>
    public static readonly DependencyProperty EntriesProperty = Property<LiteTerminal, IReadOnlyList<LiteTerminalEntry>>(nameof(Entries), [], c => c.OnEntriesChanged());

    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteTerminal, string>(nameof(Title), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Prompt"/>.</summary>
    public static readonly DependencyProperty PromptProperty = Property<LiteTerminal, string>(nameof(Prompt), ">", c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly ScrollViewer _scroll = new() { MaxHeight = 320, IsTabStop = true };
    private int? _exitCode;
    private bool _isFollowing = true;

    /// <summary>Creates an empty terminal.</summary>
    public LiteTerminal()
    {
        _scroll.ViewChanged += (_, _) => _isFollowing = _scroll.VerticalOffset >= _scroll.ScrollableHeight - 24;
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The commands, the newest one last. Give a new list when more is printed.</summary>
    public IReadOnlyList<LiteTerminalEntry> Entries { get => (IReadOnlyList<LiteTerminalEntry>)GetValue(EntriesProperty); set => SetValue(EntriesProperty, value); }

    /// <summary>The text of the header, such as the folder. "Terminal" when it is empty.</summary>
    public string? Title { get => (string?)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>What stands in front of a command.</summary>
    public string Prompt { get => (string)GetValue(PromptProperty); set => SetValue(PromptProperty, value); }

    /// <summary>Everything in the terminal without colors, as Copy takes it.</summary>
    public string PlainText => string.Join('\n', Entries.Select(entry =>
    {
        string output = CodeText.Plain(entry.Output).Trim('\r', '\n');
        return $"{Prompt} {entry.Command}" + (output.Length == 0 ? "" : $"\n{output}");
    }));

    private static string State(LiteTerminalEntry entry) => entry.ExitCode is { } code ? Kit.Words.Finished(code) : Kit.Words.Running;

    private void OnEntriesChanged()
    {
        _kit.Changed();
        var last = Entries.LastOrDefault();
        if (last is not null && last.ExitCode != _exitCode) this.Announce(State(last));
        _exitCode = last?.ExitCode;
    }

    private void Update()
    {
        string title = string.IsNullOrEmpty(Title) ? Kit.Words.Terminal : Title;
        var last = Entries.LastOrDefault();
        var state = last is null ? null : Kit.Row(6,
            _kit.Mark(last.ExitCode switch { null => LiteWorkStatus.Running, 0 => LiteWorkStatus.Done, _ => LiteWorkStatus.Error }, 16),
            _kit.Text(State(last), "ChatCaption"));
        var header = Kit.Columns("Auto,*,Auto,Auto", 8, _kit.Icon("\uE756"), _kit.Heading(title, "ChatCaption", oneLine: true), state, _kit.Copy(() => PlainText));
        header.Padding = new Thickness(12, 4, 4, 4);

        var output = new StackPanel { Padding = new Thickness(16), Spacing = 12 };
        foreach (var entry in Entries) output.Children.Add(Entry(entry));
        if (last is { ExitCode: null }) output.Children.Add(Cursor());
        AutomationProperties.SetName(_scroll, title);
        bool isFollowing = _isFollowing;
        _scroll.Content = output;
        var card = _kit.Card(Kit.Column(0, header, _kit.Line(), _kit.Host(_scroll)), 0);
        card.Background = _kit.Brush("LiteSurface");
        Content = card;
        if (!isFollowing) return;
        _scroll.UpdateLayout();
        _scroll.ChangeView(null, _scroll.ScrollableHeight, null, true);
    }

    private StackPanel Entry(LiteTerminalEntry entry)
    {
        var command = _kit.Code("");
        command.Inlines.Add(_kit.Run($"{Prompt} ", "LiteLink"));
        command.Inlines.Add(_kit.Run(entry.Command, isStrong: true));
        string printed = entry.Output.Trim('\r', '\n');
        if (printed.Length == 0) return Kit.Column(2, command);
        var output = _kit.Code("");
        foreach (var part in CodeText.Ansi(printed))
        {
            output.Inlines.Add(_kit.Run(part.Text, part.IsDim ? "LiteFgMuted" : Color(part.Color), part.IsBold));
        }
        return Kit.Column(2, command, output);
    }

    private static string? Color(int code) => code switch
    {
        31 => "LiteDanger",
        32 => "LiteSuccess",
        33 => "LiteWarning",
        34 or 35 => "LiteLink",
        36 => "LiteInfo",
        90 => "LiteFgMuted",
        _ => null,
    };

    private Border Cursor() => Kit.Pulse(new Border { Width = 8, Height = 16, Background = _kit.Brush("LiteFg"), HorizontalAlignment = HorizontalAlignment.Left });
}
