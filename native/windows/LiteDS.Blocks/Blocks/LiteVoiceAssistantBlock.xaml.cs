using System;
using System.Collections.Generic;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Where the talk of <see cref="LiteVoiceAssistantBlock"/> is.</summary>
public enum LiteTalkState
{
    /// <summary>Nothing was said yet.</summary>
    Idle,

    /// <summary>The person talks, or may start to.</summary>
    Listening,

    /// <summary>The assistant looks for an answer.</summary>
    Thinking,

    /// <summary>The assistant talks.</summary>
    Speaking,

    /// <summary>The talk is over; the transcript stays.</summary>
    Ended,
}

/// <summary>The words of <see cref="LiteVoiceAssistantBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteVoiceAssistantWords
{
    public string Heading { get; set; } = "Talk it through";
    public string Idle { get; set; } = "Ask out loud. You can stop at any time.";
    public string Start { get; set; } = "Start talking";
    public string Again { get; set; } = "Start again";
    public string Mute { get; set; } = "Mute";
    public string Muted { get; set; } = "You are muted";
    public string End { get; set; } = "End";

    /// <summary>{0} is how long the talk took.</summary>
    public string Ended { get; set; } = "Ended after {0}";
}

/// <summary>A conversation by voice: the orb shows whose turn it is, the words show up under it, and the transcript stays after.</summary>
public sealed partial class LiteVoiceAssistantBlock : UserControl
{
    private LiteTalkState _state;
    private string _time = "0:00";
    private double _level;
    private IReadOnlyList<LiteTranscriptSegment> _said = [];

    public LiteVoiceAssistantBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Update();
    }

    public event EventHandler? StartClick;
    public event EventHandler? EndClick;

    /// <summary>The person turned the microphone off or on: <see cref="IsMuted"/> has the new value.</summary>
    public event EventHandler? IsMutedChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteVoiceAssistantWords Words { get; set; } = new();

    public LiteTalkState State
    {
        get => _state;
        set
        {
            _state = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>What was said so far, the oldest first. Give a new list when something changes.</summary>
    public IReadOnlyList<LiteTranscriptSegment> Said
    {
        get => _said;
        set
        {
            _said = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>How long the talk takes, such as "0:42".</summary>
    public string Time
    {
        get => _time;
        set
        {
            _time = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The loudness from 0 to 1, of the person or of the assistant.</summary>
    public double Level
    {
        get => _level;
        set
        {
            _level = value;
            Listen();
        }
    }

    public bool IsMuted
    {
        get => MuteButton.IsChecked == true;
        set
        {
            MuteButton.IsChecked = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        bool isOver = State == LiteTalkState.Ended, isOn = State != LiteTalkState.Idle && !isOver;
        Line.Text = isOver ? string.Format(Words.Ended, Time) : isOn ? Time : Words.Idle;
        Talk.Visibility = isOver ? Visibility.Collapsed : Visibility.Visible;
        Transcript.Visibility = isOver ? Visibility.Visible : Visibility.Collapsed;
        if (isOver) Transcript.Segments = Said;
        Orb.ShowsLabel = isOn;
        Orb.Status = State switch
        {
            LiteTalkState.Listening => LiteVoiceOrbStatus.Listening,
            LiteTalkState.Thinking => LiteVoiceOrbStatus.Thinking,
            LiteTalkState.Speaking => LiteVoiceOrbStatus.Speaking,
            _ => LiteVoiceOrbStatus.Idle,
        };
        Listen();
        Latest.Text = !isOn ? "" : IsMuted ? Words.Muted : Said.Count > 0 ? Said[Said.Count - 1].Text : "";
        TalkButtons.Visibility = isOn ? Visibility.Visible : Visibility.Collapsed;
        StartButton.Visibility = isOn ? Visibility.Collapsed : Visibility.Visible;
        StartButton.Content = isOver ? Words.Again : Words.Start;
    }

    private void Listen() => Orb.Level = IsMuted ? 0 : Level;

    private void OnMute(object sender, RoutedEventArgs e)
    {
        Update();
        IsMutedChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnStart(object sender, RoutedEventArgs e) => StartClick?.Invoke(this, EventArgs.Empty);

    private void OnEnd(object sender, RoutedEventArgs e) => EndClick?.Invoke(this, EventArgs.Empty);
}
