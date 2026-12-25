using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The answer to a <see cref="LiteApprovalRequest"/>.</summary>
public enum LiteApprovalAnswer
{
    Once,
    Always,
    Denied,
}

/// <summary>Something an agent asks before it acts, in <see cref="LiteApprovalsInboxBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="agent">Who asks.</param>
/// <param name="time">When it asked.</param>
/// <param name="title">The action as a short question.</param>
/// <param name="details">Who or what it touches, and if it can be undone.</param>
/// <param name="preview">The exact content it wants to use.</param>
/// <param name="allowsAlways">False for actions that need a yes every time, such as a payment.</param>
public sealed class LiteApprovalRequest(
    string id, string agent, string time, string title, string details, string preview, bool allowsAlways = true)
{
    public string Id { get; } = id;
    public string Agent { get; } = agent;
    public string Time { get; } = time;
    public string Title { get; } = title;
    public string Details { get; } = details;
    public string Preview { get; } = preview;
    public bool AllowsAlways { get; } = allowsAlways;

    /// <summary>The answer, or null while the request waits.</summary>
    public LiteApprovalAnswer? Answer { get; set; }
}

/// <summary>The words of <see cref="LiteApprovalsInboxBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteApprovalsInboxWords
{
    public string Heading { get; set; } = "Waiting for your yes";
    public string Text { get; set; } = "Agents stop here before they do something that others will see or that costs money.";
    public string Views { get; set; } = "Requests";

    /// <summary>{0} is how many requests wait.</summary>
    public string Waiting { get; set; } = "Waiting ({0})";

    /// <summary>{0} is how many requests have an answer.</summary>
    public string Answered { get; set; } = "Answered ({0})";
    public string Empty { get; set; } = "Nothing waits for you";
    public string EmptyText { get; set; } = "Agents go on with their work and ask here when they need you.";
    public string None { get; set; } = "Your answers will be listed here.";
    public string Once { get; set; } = "Allowed once, just now";
    public string Always { get; set; } = "Allowed from now on";
    public string Denied { get; set; } = "Not allowed. The agent was told.";
}

/// <summary>Everything agents ask before they act, in one place: who asks, what happens, and the exact content they want to send.</summary>
public sealed partial class LiteApprovalsInboxBlock : UserControl
{
    private IReadOnlyList<LiteApprovalRequest> _requests =
    [
        new(
            "email",
            "Inbox helper",
            "2 minutes ago",
            "Send this email to Bima Surya?",
            "It cannot be taken back after sending.",
            "Hi Bima, the final price list is attached. Could you check it before 15:00? Thank you, Ana"),
        new(
            "pay",
            "Bookkeeper",
            "20 minutes ago",
            "Pay invoice 1042?",
            "Rp4.200.000 to Studio Biru, from the main account.",
            "Matches order 318 from 2 December. Due tomorrow.",
            allowsAlways: false),
        new(
            "delete",
            "Customer list",
            "Yesterday",
            "Merge 12 double contacts?",
            "You can undo it for 30 days.",
            "Same email address, different spelling of the name. The newest entry stays."),
    ];

    public LiteApprovalsInboxBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            if (Views.Items.Count > 0) return;
            Views.Items.Add(new SelectorBarItem());
            Views.Items.Add(new SelectorBarItem());
            Views.SelectedItem = Views.Items[0];
            Update();
        };
    }

    /// <summary>The person answered this request: its Answer has the new value.</summary>
    public event EventHandler<LiteApprovalRequest>? AnswerClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteApprovalsInboxWords Words { get; set; } = new();

    /// <summary>The defaults are an example.</summary>
    public IReadOnlyList<LiteApprovalRequest> Requests
    {
        get => _requests;
        set
        {
            _requests = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        var answered = Requests.Where(request => request.Answer is not null).ToList();
        var waiting = Requests.Where(request => request.Answer is null).ToList();
        Views.Items[0].Text = string.Format(Words.Waiting, waiting.Count);
        Views.Items[1].Text = string.Format(Words.Answered, answered.Count);
        bool showsAnswered = Views.SelectedItem == Views.Items[1];
        List.ItemsSource = showsAnswered ? answered : waiting;
        AllDone.Visibility = !showsAnswered && waiting.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        NoAnswers.Visibility = showsAnswered && answered.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
    }

    private void Answer(object? sender, LiteApprovalAnswer answer)
    {
        if ((sender as FrameworkElement)?.DataContext is not LiteApprovalRequest request) return;
        request.Answer = answer;
        AnswerClick?.Invoke(this, request);
        // Later, because the row goes away and can't do that in the middle of its own event.
        DispatcherQueue.TryEnqueue(Update);
    }

    private void OnApproval(object sender, RoutedEventArgs e)
    {
        var approval = (LiteApproval)sender;
        if (approval.DataContext is not LiteApprovalRequest { Answer: { } answer }) return;
        approval.Status = answer == LiteApprovalAnswer.Denied ? LiteApprovalStatus.Denied : LiteApprovalStatus.Approved;
        approval.Result = answer switch
        {
            LiteApprovalAnswer.Once => Words.Once,
            LiteApprovalAnswer.Always => Words.Always,
            _ => Words.Denied,
        };
    }

    private void OnView(SelectorBar sender, SelectorBarSelectionChangedEventArgs args) => Update();

    private void OnAllowed(object? sender, LiteApprovalScope scope) =>
        Answer(sender, scope == LiteApprovalScope.Always ? LiteApprovalAnswer.Always : LiteApprovalAnswer.Once);

    private void OnDenied(object? sender, EventArgs e) => Answer(sender, LiteApprovalAnswer.Denied);
}
