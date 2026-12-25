using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One comment, or a reply to it.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Author">Who wrote it.</param>
/// <param name="Text">What they wrote. The names of people in the thread stand out after an @.</param>
/// <param name="Time">As people read it: "2 hours ago".</param>
/// <param name="IsEdited">Shows "Edited".</param>
/// <param name="IsMine">Written by the person who looks: it can be edited and deleted.</param>
/// <param name="Reactions">What others think of it.</param>
public sealed record LiteComment(
    string Id, LitePerson Author, string Text, string Time, bool IsEdited = false, bool IsMine = false, IReadOnlyList<LiteReaction>? Reactions = null);

/// <summary>A talk about one thing on the page: the first comment, the replies, and a way to close it when it is settled.</summary>
public sealed partial class LiteCommentThread : UserControl
{
    /// <summary>Identifies <see cref="Comments"/>.</summary>
    public static readonly DependencyProperty CommentsProperty = Property<LiteCommentThread, IReadOnlyList<LiteComment>>(nameof(Comments), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Me"/>.</summary>
    public static readonly DependencyProperty MeProperty = Property<LiteCommentThread, LitePerson?>(nameof(Me), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Quote"/>.</summary>
    public static readonly DependencyProperty QuoteProperty = Property<LiteCommentThread, string>(nameof(Quote), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsResolved"/>.</summary>
    public static readonly DependencyProperty IsResolvedProperty = Property<LiteCommentThread, bool>(nameof(IsResolved), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="MaxReplies"/>.</summary>
    public static readonly DependencyProperty MaxRepliesProperty = Property<LiteCommentThread, int>(nameof(MaxReplies), 4, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanReply"/>.</summary>
    public static readonly DependencyProperty CanReplyProperty = Property<LiteCommentThread, bool>(nameof(CanReply), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanEdit"/>.</summary>
    public static readonly DependencyProperty CanEditProperty = Property<LiteCommentThread, bool>(nameof(CanEdit), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanDelete"/>.</summary>
    public static readonly DependencyProperty CanDeleteProperty = Property<LiteCommentThread, bool>(nameof(CanDelete), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanReact"/>.</summary>
    public static readonly DependencyProperty CanReactProperty = Property<LiteCommentThread, bool>(nameof(CanReact), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanResolve"/>.</summary>
    public static readonly DependencyProperty CanResolveProperty = Property<LiteCommentThread, bool>(nameof(CanResolve), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly TextBox _reply = new() { AcceptsReturn = true, TextWrapping = TextWrapping.Wrap, MaxHeight = 120 };
    private readonly TextBox _edit = new() { AcceptsReturn = true, TextWrapping = TextWrapping.Wrap };
    private Button? _send;
    private string? _editing;
    private bool _showsAll;

    /// <summary>Creates an empty thread.</summary>
    public LiteCommentThread()
    {
        _reply.TextChanged += (_, _) => ShowSend();
        _reply.PreviewKeyDown += (_, e) =>
        {
            bool isControl = Microsoft.UI.Input.InputKeyboardSource.GetKeyStateForCurrentThread(VirtualKey.Control).HasFlag(Windows.UI.Core.CoreVirtualKeyStates.Down);
            if (e.Key != VirtualKey.Enter || !isControl) return;
            e.Handled = true;
            Send();
        };
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person sent a reply. Add it to <see cref="Comments"/>.</summary>
    public event EventHandler<string>? ReplySent;

    /// <summary>The person changed the text or the reactions of a comment. The value is the new comment.</summary>
    public event EventHandler<LiteComment>? CommentChanged;

    /// <summary>The person wants to delete a comment.</summary>
    public event EventHandler<LiteComment>? DeleteRequested;

    /// <summary>The person closed or opened the thread. <see cref="IsResolved"/> has the new value.</summary>
    public event EventHandler? IsResolvedChanged;

    /// <summary>The first comment and its replies, oldest first.</summary>
    public IReadOnlyList<LiteComment> Comments { get => (IReadOnlyList<LiteComment>)GetValue(CommentsProperty); set => SetValue(CommentsProperty, value); }

    /// <summary>The person who writes, next to the reply field.</summary>
    public LitePerson? Me { get => (LitePerson?)GetValue(MeProperty); set => SetValue(MeProperty, value); }

    /// <summary>The part of the page the comment is about.</summary>
    public string? Quote { get => (string?)GetValue(QuoteProperty); set => SetValue(QuoteProperty, value); }

    /// <summary>It is settled: the reply field is gone.</summary>
    public bool IsResolved { get => (bool)GetValue(IsResolvedProperty); set => SetValue(IsResolvedProperty, value); }

    /// <summary>Replies in the middle fold away when there are more than this.</summary>
    public int MaxReplies { get => (int)GetValue(MaxRepliesProperty); set => SetValue(MaxRepliesProperty, value); }

    /// <summary>Shows the reply field.</summary>
    public bool CanReply { get => (bool)GetValue(CanReplyProperty); set => SetValue(CanReplyProperty, value); }

    /// <summary>People can change their own comments.</summary>
    public bool CanEdit { get => (bool)GetValue(CanEditProperty); set => SetValue(CanEditProperty, value); }

    /// <summary>People can delete their own comments.</summary>
    public bool CanDelete { get => (bool)GetValue(CanDeleteProperty); set => SetValue(CanDeleteProperty, value); }

    /// <summary>People can add reactions.</summary>
    public bool CanReact { get => (bool)GetValue(CanReactProperty); set => SetValue(CanReactProperty, value); }

    /// <summary>Shows Resolve.</summary>
    public bool CanResolve { get => (bool)GetValue(CanResolveProperty); set => SetValue(CanResolveProperty, value); }

    private void Update()
    {
        var all = new StackPanel { Spacing = 16 };
        if (!string.IsNullOrEmpty(Quote))
        {
            all.Children.Add(new Border { BorderBrush = _kit.Brush("LiteWarning"), BorderThickness = new Thickness(2, 0, 0, 0), Padding = new Thickness(12, 2, 0, 2), Child = _kit.Text(Quote, "ChatMuted") });
        }
        if (IsResolved || CanResolve)
        {
            var state = IsResolved ? Kit.Row(8, _kit.Icon("\uE930", "LiteSuccess"), _kit.Text(DataKit.Words.Resolved, "ChatStrong", "LiteSuccess")) : null;
            var button = CanResolve ? _kit.Button(IsResolved ? DataKit.Words.OpenAgain : DataKit.Words.Resolve, () =>
            {
                IsResolved = !IsResolved;
                IsResolvedChanged?.Invoke(this, EventArgs.Empty);
            }) : null;
            all.Children.Add(Kit.Columns("*,Auto", 12, state, button));
        }
        var replies = Comments.Skip(1).ToList();
        // The newest replies stay: the middle folds away.
        int folded = _showsAll || replies.Count <= MaxReplies ? 0 : replies.Count - Math.Max(1, MaxReplies - 1);
        if (Comments.Count > 0) all.Children.Add(Comment(Comments[0]));
        if (folded > 0)
        {
            var more = _kit.Button(DataKit.Words.MoreReplies(folded), () =>
            {
                _showsAll = true;
                _kit.Update();
            });
            more.Margin = new Thickness(44, 0, 0, 0);
            all.Children.Add(more);
        }
        foreach (var reply in replies.Skip(folded)) all.Children.Add(Comment(reply));
        if (CanReply && !IsResolved)
        {
            _reply.PlaceholderText = DataKit.Words.WriteReply;
            AutomationProperties.SetName(_reply, DataKit.Words.Reply);
            _send = _kit.IconButton("\uE724", LiteChatLabels.Current.Send, Send);
            all.Children.Add(_kit.Line());
            all.Children.Add(Kit.Columns("Auto,*,Auto", 12, Me is null ? null : _kit.Person(Me, 32), _kit.Host(_reply), _send));
            ShowSend();
        }
        Content = _kit.Card(all, 16);
    }

    private void ShowSend()
    {
        if (_send is not null) _send.IsEnabled = _reply.Text.Trim().Length > 0;
    }

    private void Send()
    {
        string text = _reply.Text.Trim();
        if (text.Length == 0) return;
        _reply.Text = "";
        ReplySent?.Invoke(this, text);
    }

    private Grid Comment(LiteComment comment)
    {
        bool isEditing = _editing == comment.Id;
        var menu = !comment.IsMine || isEditing || !CanEdit && !CanDelete ? null : _kit.Menu(comment.Author.Name,
            CanEdit ? DataKit.Entry(DataKit.Words.Edit, "\uE70F", () => Edit(comment)) : null,
            CanDelete ? DataKit.Entry(DataKit.Words.Delete, "\uE74D", () => DeleteRequested?.Invoke(this, comment)) : null);
        var head = Kit.Columns("Auto,*,Auto", 8, _kit.Text(comment.Author.Name, "ChatStrong", oneLine: true),
            _kit.Text(comment.IsEdited ? $"{comment.Time} · {DataKit.Words.Edited}" : comment.Time, "ChatCaption", oneLine: true), menu);
        head.MinHeight = 32;
        var body = Kit.Column(4, head);
        if (isEditing)
        {
            AutomationProperties.SetName(_edit, DataKit.Words.Edit);
            var buttons = Kit.Row(8, _kit.Button(DataKit.Words.Cancel, () => Edit(null)), _kit.Button(DataKit.Words.Save, () => Save(comment), "AccentButtonStyle"));
            buttons.HorizontalAlignment = HorizontalAlignment.Right;
            body.Children.Add(_kit.Host(_edit));
            body.Children.Add(buttons);
        }
        else
        {
            body.Children.Add(Marked(comment.Text));
        }
        if (comment.Reactions is { Count: > 0 } || CanReact)
        {
            var bar = new LiteReactionBar { Reactions = comment.Reactions ?? [], IsReadOnly = !CanReact };
            bar.ReactionsChanged += (_, _) => CommentChanged?.Invoke(this, comment with { Reactions = bar.Reactions });
            body.Children.Add(bar);
        }
        var face = _kit.Person(comment.Author, 32);
        face.VerticalAlignment = VerticalAlignment.Top;
        return Kit.Columns("Auto,*", 12, face, body);
    }

    /// <summary>The names after an @ stand out.</summary>
    private TextBlock Marked(string text)
    {
        var block = _kit.Text("");
        block.IsTextSelectionEnabled = true;
        var names = Comments.Select(comment => "@" + comment.Author.Name).Distinct().ToList();
        while (text.Length > 0)
        {
            var next = names.Select(name => (Name: name, At: text.IndexOf(name, StringComparison.CurrentCulture))).Where(found => found.At >= 0).OrderBy(found => found.At).FirstOrDefault();
            if (next.Name is null) break;
            if (next.At > 0) block.Inlines.Add(_kit.Run(text[..next.At]));
            block.Inlines.Add(_kit.Run(next.Name, "LiteLink", true));
            text = text[(next.At + next.Name.Length)..];
        }
        if (text.Length > 0) block.Inlines.Add(_kit.Run(text));
        return block;
    }

    private void Edit(LiteComment? comment)
    {
        _editing = comment?.Id;
        _edit.Text = comment?.Text ?? "";
        _kit.Update();
        if (comment is not null) DispatcherQueue.TryEnqueue(() => _edit.Focus(FocusState.Programmatic));
    }

    private void Save(LiteComment comment)
    {
        string text = _edit.Text.Trim();
        Edit(null);
        if (text.Length > 0 && text != comment.Text) CommentChanged?.Invoke(this, comment with { Text = text, IsEdited = true });
    }
}
