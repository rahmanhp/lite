using System;
using System.Diagnostics;
using Microsoft.UI.Dispatching;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Shapes;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What a <see cref="LiteVoiceInput"/> does.</summary>
public enum LiteVoiceInputStatus
{
    /// <summary>Waits for a click.</summary>
    Idle,

    /// <summary>Records.</summary>
    Listening,

    /// <summary>The words are being written down.</summary>
    Processing,

    /// <summary>It could not record.</summary>
    Error,
}

/// <summary>
/// Talk instead of type. One round button; while it listens it grows into a bar with the voice, the time, Cancel and Finish,
/// then a spinner while the words are written down. Your app records and asks for the microphone, this shows the state.
/// </summary>
public sealed partial class LiteVoiceInput : UserControl
{
    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty = Property<LiteVoiceInput, LiteVoiceInputStatus>(nameof(Status), LiteVoiceInputStatus.Idle, c => c.OnStatusChanged());

    /// <summary>Identifies <see cref="Level"/>.</summary>
    public static readonly DependencyProperty LevelProperty = Property<LiteVoiceInput, double>(nameof(Level), 0, c => c.Beat());

    /// <summary>Identifies <see cref="Error"/>.</summary>
    public static readonly DependencyProperty ErrorProperty = Property<LiteVoiceInput, string>(nameof(Error), null, c => c._kit.Changed());

    private const int Bars = 48;

    private readonly Kit _kit;
    private readonly double[] _levels = new double[Bars];
    private readonly Rectangle[] _bars = new Rectangle[Bars];
    private readonly Stopwatch _watch = new();
    private readonly DispatcherQueueTimer _timer;
    private TextBlock? _time;

    /// <summary>Creates a button that waits.</summary>
    public LiteVoiceInput()
    {
        _kit = new Kit(this, Update);
        _timer = DispatcherQueue.CreateTimer();
        _timer.Interval = TimeSpan.FromMilliseconds(80);
        _timer.Tick += (_, _) => Beat(isNew: true);
        Loaded += (_, _) => Run();
        Unloaded += (_, _) => _timer.Stop();
        _kit.Update();
    }

    /// <summary>The person wants to talk.</summary>
    public event EventHandler? StartClick;

    /// <summary>The person wants to stop and throw the recording away.</summary>
    public event EventHandler? CancelClick;

    /// <summary>The person wants to stop and keep the recording.</summary>
    public event EventHandler? FinishClick;

    /// <summary>What it does now.</summary>
    public LiteVoiceInputStatus Status { get => (LiteVoiceInputStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>The loudness from 0 to 1. The bars follow it.</summary>
    public double Level { get => (double)GetValue(LevelProperty); set => SetValue(LevelProperty, value); }

    /// <summary>The line for an error. Says that the microphone is off when it is empty.</summary>
    public string? Error { get => (string?)GetValue(ErrorProperty); set => SetValue(ErrorProperty, value); }

    private string Problem => string.IsNullOrEmpty(Error) ? Kit.Words.MicrophoneOff : Error;

    private void OnStatusChanged()
    {
        if (Status == LiteVoiceInputStatus.Listening)
        {
            Array.Clear(_levels);
            _watch.Restart();
        }
        _kit.Changed();
        Run();
        if (Status == LiteVoiceInputStatus.Listening) this.Announce(Kit.Words.Listening);
        if (Status == LiteVoiceInputStatus.Processing) this.Announce(Kit.Words.WritingDown);
        if (Status == LiteVoiceInputStatus.Error) this.Announce(Problem);
    }

    private void Run()
    {
        if (Status == LiteVoiceInputStatus.Listening && IsLoaded) _timer.Start();
        else _timer.Stop();
    }

    /// <summary>The last four seconds of the voice, newest on the right.</summary>
    private void Beat(bool isNew = false)
    {
        if (Status != LiteVoiceInputStatus.Listening || _time is null) return;
        if (isNew) Array.Copy(_levels, 1, _levels, 0, Bars - 1);
        _levels[^1] = Math.Clamp(Level, 0, 1);
        for (int i = 0; i < Bars; i++) _bars[i].Height = Math.Max(0.1, _levels[i]) * 24;
        _time.Text = CodeText.Clock(_watch.Elapsed.TotalSeconds);
    }

    private void Update()
    {
        _time = null;
        Content = Status switch
        {
            LiteVoiceInputStatus.Listening => Listening(),
            LiteVoiceInputStatus.Processing => Bar(Kit.Row(12, _kit.Spinner(), _kit.Text(Kit.Words.WritingDown, "ChatMuted")), 16),
            LiteVoiceInputStatus.Error => Kit.Columns("Auto,*", 12, Start(),
                Kit.Columns("Auto,*", 6, _kit.Icon(Kit.Warning, "LiteDanger"), _kit.Text(Problem, "ChatText", "LiteDanger"))),
            _ => Start(),
        };
        Beat();
    }

    private Button Start()
    {
        var button = Round("\uE720", Kit.Words.StartTalking, 40, () => StartClick?.Invoke(this, EventArgs.Empty));
        if (Status == LiteVoiceInputStatus.Error) button.Describe(LiteChatLabels.Current.Retry);
        return button;
    }

    private Button Round(string glyph, string name, double size, Action click)
    {
        var button = _kit.Button("", click, "AccentButtonStyle");
        button.Content = new FontIcon { Glyph = glyph, FontSize = 16 };
        button.Width = button.Height = size;
        button.Padding = new Thickness(0);
        button.CornerRadius = new CornerRadius(size / 2);
        button.Describe(name);
        return button;
    }

    private Border Bar(FrameworkElement content, double padding) => new()
    {
        Height = 40,
        MaxWidth = 400,
        HorizontalAlignment = HorizontalAlignment.Stretch,
        CornerRadius = new CornerRadius(20),
        Background = _kit.Brush("LiteMuted"),
        Padding = new Thickness(padding, 0, padding, 0),
        Child = content,
    };

    private Border Listening()
    {
        var wave = new Grid { ColumnSpacing = 2, Height = 24 };
        for (int i = 0; i < Bars; i++)
        {
            wave.ColumnDefinitions.Add(new ColumnDefinition());
            _bars[i] = new Rectangle
            {
                MaxWidth = 3,
                RadiusX = 1,
                RadiusY = 1,
                Fill = _kit.Brush("LiteLink"),
                Opacity = 0.3 + 0.7 * i / Bars,
                VerticalAlignment = VerticalAlignment.Center,
            };
            Grid.SetColumn(_bars[i], i);
            wave.Children.Add(_bars[i]);
        }
        _time = _kit.Text("0:00", "ChatCaption");
        return Bar(Kit.Columns("Auto,*,Auto,Auto", 8,
            _kit.IconButton(Kit.Close, Kit.Words.CancelRecording, () => CancelClick?.Invoke(this, EventArgs.Empty)),
            wave,
            _time,
            Round(Kit.Check, Kit.Words.FinishRecording, 32, () => FinishClick?.Invoke(this, EventArgs.Empty))), 4);
    }
}
