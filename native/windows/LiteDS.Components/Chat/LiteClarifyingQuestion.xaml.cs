using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A question from the assistant with ready answers. After the answer only the question and what was chosen stay.</summary>
public sealed partial class LiteClarifyingQuestion : UserControl
{
    /// <summary>Identifies <see cref="Question"/>.</summary>
    public static readonly DependencyProperty QuestionProperty = Property<LiteClarifyingQuestion, string>(nameof(Question), "", c => c.Update());

    /// <summary>Identifies <see cref="AllowsMultiple"/>.</summary>
    public static readonly DependencyProperty AllowsMultipleProperty =
        Property<LiteClarifyingQuestion, bool>(nameof(AllowsMultiple), false, c => c.Update());

    /// <summary>Identifies <see cref="CanSkip"/>.</summary>
    public static readonly DependencyProperty CanSkipProperty = Property<LiteClarifyingQuestion, bool>(nameof(CanSkip), false, c => c.Update());

    private IReadOnlyList<string> _answers = [];
    private IReadOnlyList<string>? _answered;

    /// <summary>A question without answers yet: set <see cref="Answers"/>.</summary>
    public LiteClarifyingQuestion()
    {
        InitializeComponent();
        Update();
    }

    /// <summary>The person sent the chosen answers, in the order of <see cref="Answers"/>.</summary>
    public event EventHandler<IReadOnlyList<string>>? Answered;

    /// <summary>The person lets the assistant choose.</summary>
    public event EventHandler? Skipped;

    /// <summary>The question, short.</summary>
    public string Question { get => (string)GetValue(QuestionProperty); set => SetValue(QuestionProperty, value); }

    /// <summary>Two to four answers, with the one you recommend first.</summary>
    public IReadOnlyList<string> Answers
    {
        get => _answers;
        set
        {
            _answers = value;
            OneChoice.ItemsSource = value;
            Choices.ItemsSource = value;
        }
    }

    /// <summary>More than one answer can be on.</summary>
    public bool AllowsMultiple { get => (bool)GetValue(AllowsMultipleProperty); set => SetValue(AllowsMultipleProperty, value); }

    /// <summary>Shows Skip.</summary>
    public bool CanSkip { get => (bool)GetValue(CanSkipProperty); set => SetValue(CanSkipProperty, value); }

    /// <summary>What was chosen: set it for a question that was answered before. Empty when it was skipped, null without an answer.</summary>
    public IReadOnlyList<string>? ChosenAnswers
    {
        get => _answered;
        set
        {
            _answered = value;
            Update();
        }
    }

    private void Update()
    {
        bool open = _answered is null;
        Words.Text = Question;
        AutomationProperties.SetName(Choices, Question);
        AutomationProperties.SetName(OneChoice, Question);
        OneChoice.Visibility = Shown(open && !AllowsMultiple);
        Choices.Visibility = Shown(open && AllowsMultiple);
        Buttons.Visibility = Shown(open);
        Result.Visibility = Shown(!open);
        Check.Visibility = Shown(_answered is { Count: > 0 });
        ResultText.Text = _answered is { Count: > 0 } answers ? string.Join(", ", answers) : Labels.Skipped;
        Skip.Content = Labels.Skip;
        Skip.Visibility = Shown(CanSkip);
        Send.Content = Labels.Send;
    }

    private List<string> Chosen() => AllowsMultiple
        ? _answers.Where(answer => Choices.SelectedItems.Contains(answer)).ToList()
        : _answers.Where((_, index) => index == OneChoice.SelectedIndex).ToList();

    private void OnSelection(object sender, SelectionChangedEventArgs e) => Send.IsEnabled = Chosen().Count > 0;

    private void OnSend(object sender, RoutedEventArgs e)
    {
        var chosen = Chosen();
        ChosenAnswers = chosen;
        this.Announce(ResultText.Text);
        Answered?.Invoke(this, chosen);
    }

    private void OnSkip(object sender, RoutedEventArgs e)
    {
        ChosenAnswers = [];
        this.Announce(ResultText.Text);
        Skipped?.Invoke(this, EventArgs.Empty);
    }
}
