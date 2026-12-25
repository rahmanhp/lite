using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The answers of <see cref="LiteFeedbackSurveyBlock"/>.</summary>
public sealed class LiteSurveyEventArgs(int score, IReadOnlyList<string> reasons, string text) : EventArgs
{
    /// <summary>From 1 to 5.</summary>
    public int Score { get; } = score;
    public IReadOnlyList<string> Reasons { get; } = reasons;
    public string Text { get; } = text;
}

/// <summary>The words of <see cref="LiteFeedbackSurveyBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteFeedbackSurveyWords
{
    /// <summary>{0} is the question, {1} is how many there are.</summary>
    public string Progress { get; set; } = "Question {0} of {1}";
    public string Score { get; set; } = "How was your first month with us?";
    public string ScoreHint { get; set; } = "1 is bad, 5 is great.";
    public string Low { get; set; } = "What went wrong?";
    public string High { get; set; } = "What did you like most?";
    public string ReasonsHint { get; set; } = "Choose as many as you want.";
    public IReadOnlyList<string> LowReasons { get; set; } =
        ["Too slow", "Hard to find things", "Something was missing", "The price", "Something else"];
    public IReadOnlyList<string> HighReasons { get; set; } =
        ["Easy to start", "Fast", "Looks good", "Helpful people", "Something else"];
    public string Text { get; set; } = "Is there anything we should know?";
    public string TextHint { get; set; } = "You can leave this empty.";
    public string Answer { get; set; } = "Your answer";
    public string Back { get; set; } = "Back";
    public string Next { get; set; } = "Next";
    public string Send { get; set; } = "Send";
    public string Thanks { get; set; } = "Thank you";
    public string ThanksText { get; set; } = "We read every answer. Yours helps us decide what to make next.";
    public string Again { get; set; } = "Change my answers";
}

/// <summary>Three short questions, one at a time. The second one depends on the score, and the last one is free to skip.</summary>
public sealed partial class LiteFeedbackSurveyBlock : UserControl
{
    private const int Last = 3;
    private int _step = 1;

    public LiteFeedbackSurveyBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Update();
    }

    /// <summary>The person sends the answers.</summary>
    public event EventHandler<LiteSurveyEventArgs>? SendClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteFeedbackSurveyWords Words { get; set; } = new();

    /// <summary>The question that is open, from 1. After the last one people read a thank you.</summary>
    public int Step
    {
        get => _step;
        set
        {
            _step = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>From 1 to 5, or 0 without a score.</summary>
    public int Score
    {
        get => (int)Math.Max(0, Stars.Value);
        set
        {
            Stars.Value = value > 0 ? value : -1;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        bool isDone = Step > Last;
        bool isHappy = Score >= 4;
        Questions.Visibility = Buttons.Visibility = isDone ? Visibility.Collapsed : Visibility.Visible;
        Thanks.Visibility = isDone ? Visibility.Visible : Visibility.Collapsed;
        if (isDone) return;
        ProgressText.Text = string.Format(Words.Progress, Step, Last);
        Progress.Value = Step - 1;
        (Question.Text, Hint.Text) = Step switch
        {
            1 => (Words.Score, Words.ScoreHint),
            2 => (isHappy ? Words.High : Words.Low, Words.ReasonsHint),
            _ => (Words.Text, Words.TextHint),
        };
        Stars.Visibility = Step == 1 ? Visibility.Visible : Visibility.Collapsed;
        Reasons.Visibility = Step == 2 ? Visibility.Visible : Visibility.Collapsed;
        Answer.Visibility = Step == Last ? Visibility.Visible : Visibility.Collapsed;
        BackButton.Visibility = Step > 1 ? Visibility.Visible : Visibility.Collapsed;
        NextButton.Content = Step == Last ? Words.Send : Words.Next;
        NextButton.IsEnabled = Score > 0;
        // Another score can bring other reasons.
        var reasons = isHappy ? Words.HighReasons : Words.LowReasons;
        if (!Reasons.Filters.Select(filter => filter.Id).SequenceEqual(reasons))
        {
            Reasons.Filters = [.. reasons.Select(reason => new LiteFilter(reason, reason))];
        }
    }

    private void OnStars(RatingControl sender, object args)
    {
        if (IsLoaded) Update();
    }

    private void OnBack(object sender, RoutedEventArgs e) => Step--;

    private void OnNext(object sender, RoutedEventArgs e)
    {
        if (Step == Last)
        {
            string[] reasons = [.. Reasons.Filters.Where(filter => filter.IsOn).Select(filter => filter.Label)];
            SendClick?.Invoke(this, new(Score, reasons, Answer.Text.Trim()));
        }
        Step++;
    }

    private void OnAgain(object sender, RoutedEventArgs e) => Step = 1;
}
