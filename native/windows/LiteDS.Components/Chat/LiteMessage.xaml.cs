using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Markup;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Who wrote a message.</summary>
public enum LiteMessageSender
{
    /// <summary>The assistant: plain text next to its mark.</summary>
    Assistant,

    /// <summary>The person: a bubble on the other side.</summary>
    User,
}

/// <summary>How far a message is.</summary>
public enum LiteMessageStatus
{
    /// <summary>Complete.</summary>
    Done,

    /// <summary>The reply is still growing.</summary>
    Writing,

    /// <summary>The reply stopped, or the message was not sent. What is there stays.</summary>
    Error,
}

/// <summary>One turn in a conversation. Use <see cref="Text"/>, or put any content inside it.</summary>
[ContentProperty(Name = nameof(Body))]
public sealed partial class LiteMessage : UserControl
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteMessage, string>(nameof(Text), "", c => c.Update());

    /// <summary>Identifies <see cref="Body"/>.</summary>
    public static readonly DependencyProperty BodyProperty = Property<LiteMessage, object>(nameof(Body), null, c => c.Update());

    /// <summary>Identifies <see cref="Sender"/>.</summary>
    public static readonly DependencyProperty SenderProperty =
        Property<LiteMessage, LiteMessageSender>(nameof(Sender), LiteMessageSender.Assistant, c => c.Update());

    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty =
        Property<LiteMessage, LiteMessageStatus>(nameof(Status), LiteMessageStatus.Done, c => c.OnStatus());

    /// <summary>Identifies <see cref="Error"/>.</summary>
    public static readonly DependencyProperty ErrorProperty = Property<LiteMessage, string>(nameof(Error), "", c => c.Update());

    /// <summary>Identifies <see cref="CanRetry"/>.</summary>
    public static readonly DependencyProperty CanRetryProperty = Property<LiteMessage, bool>(nameof(CanRetry), false, c => c.Update());

    /// <summary>Identifies <see cref="Actions"/>.</summary>
    public static readonly DependencyProperty ActionsProperty = Property<LiteMessage, object>(nameof(Actions), null, c => c.Update());

    /// <summary>An empty message from the assistant.</summary>
    public LiteMessage()
    {
        InitializeComponent();
        Update();
    }

    /// <summary>The person asked for another try after an error.</summary>
    public event EventHandler? RetryClick;

    /// <summary>Plain text.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>Any content in place of <see cref="Text"/>: rich text, code, images, a <see cref="LiteToolCall"/>.</summary>
    public object? Body { get => GetValue(BodyProperty); set => SetValue(BodyProperty, value); }

    /// <summary>Who wrote it.</summary>
    public LiteMessageSender Sender { get => (LiteMessageSender)GetValue(SenderProperty); set => SetValue(SenderProperty, value); }

    /// <summary>How far it is.</summary>
    public LiteMessageStatus Status { get => (LiteMessageStatus)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>What went wrong, in one sentence.</summary>
    public string Error { get => (string)GetValue(ErrorProperty); set => SetValue(ErrorProperty, value); }

    /// <summary>Shows Try again after an error.</summary>
    public bool CanRetry { get => (bool)GetValue(CanRetryProperty); set => SetValue(CanRetryProperty, value); }

    /// <summary>Under a finished message, such as <see cref="LiteMessageActions"/> and <see cref="LiteBranchSwitcher"/>.</summary>
    public object? Actions { get => GetValue(ActionsProperty); set => SetValue(ActionsProperty, value); }

    private void OnStatus()
    {
        Update();
        if (Status == LiteMessageStatus.Error) this.Announce(Error);
    }

    private void Update()
    {
        bool isUser = Sender == LiteMessageSender.User, failed = Status == LiteMessageStatus.Error;
        Mark.Visibility = Shown(!isUser);
        Side.HorizontalAlignment = isUser ? HorizontalAlignment.Right : HorizontalAlignment.Stretch;
        Side.Margin = new Thickness(isUser ? 48 : 0, 0, 0, 0);
        Bubble.Style = this.Find(isUser ? "ChatBubble" : "ChatPlain");
        Bubble.HorizontalAlignment = Retry.HorizontalAlignment = ActionsSlot.HorizontalAlignment =
            Problem.HorizontalAlignment = isUser ? HorizontalAlignment.Right : HorizontalAlignment.Left;
        AutomationProperties.SetName(Mark, Labels.Assistant);
        AutomationProperties.SetName(this, isUser ? Labels.You : Labels.Assistant);

        Words.Visibility = Shown(Body is null);
        Words.Inlines.Clear();
        Words.Inlines.Add(new Run { Text = Text });
        // The dot at the end of a growing reply.
        if (Status == LiteMessageStatus.Writing) Words.Inlines.Add(new Run { Text = " \u25CF", FontSize = 10 });
        Slot.Content = Body;
        Problem.Show(failed ? Error : null);
        Retry.Content = Labels.Retry;
        Retry.Visibility = Shown(failed && CanRetry);
        ActionsSlot.Content = Actions;
        ActionsSlot.Visibility = Shown(Status == LiteMessageStatus.Done && Actions is not null);
        // The first icon, not its button, lines up with the text.
        ActionsSlot.Margin = new Thickness(isUser ? 0 : -8, 0, isUser ? -8 : 0, 0);
    }

    private void OnRetry(object sender, RoutedEventArgs e) => RetryClick?.Invoke(this, EventArgs.Empty);
}
