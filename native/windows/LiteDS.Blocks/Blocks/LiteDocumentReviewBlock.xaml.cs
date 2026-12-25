using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;

namespace LiteDS.Blocks;

/// <summary>One part of the text in <see cref="LiteDocumentReviewBlock"/>.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Text">What it says.</param>
/// <param name="Quote">The words of the text that people talk about.</param>
public sealed record LiteReviewPart(string Id, string Text, string? Quote = null)
{
    public IReadOnlyList<LiteComment> Comments { get; init; } = [];
    public bool IsResolved { get; init; }
}

/// <summary>The words of <see cref="LiteDocumentReviewBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteDocumentReviewWords
{
    private static readonly LitePerson Dina = new("dina", "Dina Kusuma"), Bima = new("bima", "Bima Surya"), Nadia = new("nadia", "Nadia Lestari");

    public string Heading { get; set; } = "Terms for partners";
    public string Waiting { get; set; } = "Waits for your OK";
    public string Approved { get; set; } = "Approved by you";
    public string Approve { get; set; } = "Approve";
    public string Undo { get; set; } = "Take it back";
    public string Side { get; set; } = "Review";
    public string Comments { get; set; } = "Comments";
    public string Versions { get; set; } = "Versions";
    public string Now { get; set; } = "Now";

    /// <summary>{0} is how many talks are open.</summary>
    public string Open { get; set; } = "{0} open";
    public IReadOnlyList<LitePresence> People { get; set; } = [new(Dina), new(Nadia)];
    public IReadOnlyList<LiteVersion> History { get; set; } =
    [
        new("v4", "9:20", [Bima], "Today", Summary: "Shorter part about stopping"),
        new("v3", "15:10", [Nadia, Dina], "Yesterday", "Sent to partners", "New part about the logo"),
        new("v2", "11:42", [Nadia], "Yesterday", Summary: "20% instead of 15%"),
        new("v1", "10:00", [Dina], "Monday", "First draft"),
    ];
}

/// <summary>A text to agree on: marked passages, the talk about each one beside it, older versions, and one clear yes.</summary>
public sealed partial class LiteDocumentReviewBlock : UserControl
{
    private const double Narrow = 640;
    private bool _isApproved;
    private IReadOnlyList<LiteReviewPart> _parts =
    [
        new("intro", "This page says how we work with partners. It is short on purpose."),
        new("pay", "We pay partners 20% of the first year. The money arrives within 30 days after the customer has paid.", "within 30 days")
        {
            Comments =
            [
                new("1", new("nadia", "Nadia Lestari"), "Two partners asked for 14 days. Can we do that?", "Yesterday"),
                new("2", new("bima", "Bima Surya"), "Yes, the new bank runs payments every week.", "9:20"),
            ],
        },
        new("name", "Partners may use our name and logo on their site, as long as the logo stays as it is.", "name and logo")
        {
            Comments = [new("3", new("dina", "Dina Kusuma"), "Let us link to the logo files here.", "10:05")],
        },
        new("end", "Both sides can stop at any time. What has been earned until then is still paid."),
    ];

    public LiteDocumentReviewBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Update();
    }

    /// <summary>The person says yes, or takes it back: <see cref="IsApproved"/> has the new value.</summary>
    public event EventHandler? ApprovedChanged;

    /// <summary>The person writes, deletes or settles something: <see cref="Texts"/> has the new talks.</summary>
    public event EventHandler? TextsChanged;

    /// <summary>The person goes back to the version with this id.</summary>
    public event EventHandler<string>? RestoreClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteDocumentReviewWords Words { get; set; } = new();

    /// <summary>The person who looks. Set it before the block is shown.</summary>
    public LitePerson Me { get; set; } = new("ana", "Ana Putri");

    public bool IsApproved
    {
        get => _isApproved;
        set
        {
            _isApproved = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The text, part by part.</summary>
    public IReadOnlyList<LiteReviewPart> Texts
    {
        get => _parts;
        set
        {
            _parts = value;
            if (IsLoaded) Update();
        }
    }

    private void Update()
    {
        WaitingPill.Visibility = IsApproved ? Visibility.Collapsed : Visibility.Visible;
        ApprovedPill.Visibility = IsApproved ? Visibility.Visible : Visibility.Collapsed;
        ApproveButton.Content = IsApproved ? Words.Undo : Words.Approve;
        ApproveButton.Style = (Style)Application.Current.Resources[IsApproved ? "DefaultButtonStyle" : "AccentButtonStyle"];
        Count.Text = string.Format(Words.Open, Texts.Count(part => part.Quote is not null && !part.IsResolved));
        Passages.Children.Clear();
        foreach (var part in Texts) Passages.Children.Add(Passage(part));
        var talks = Texts.Where(part => part.Quote is not null).ToList();
        if (!Threads.Children.Select(thread => (string)((FrameworkElement)thread).Tag).SequenceEqual(talks.Select(part => part.Id)))
        {
            Threads.Children.Clear();
            foreach (var part in talks) Threads.Children.Add(Talk(part.Id));
        }
        for (int i = 0; i < talks.Count; i++)
        {
            var thread = (LiteCommentThread)((Border)Threads.Children[i]).Child;
            thread.Quote = talks[i].Quote;
            thread.IsResolved = talks[i].IsResolved;
            thread.Comments = talks[i].Comments;
        }
    }

    /// <summary>The text with its passage as a link to the talk about it.</summary>
    private TextBlock Passage(LiteReviewPart part)
    {
        var text = new TextBlock { TextWrapping = TextWrapping.Wrap, LineHeight = 24 };
        int at = part.Quote is null || part.IsResolved ? -1 : part.Text.IndexOf(part.Quote, StringComparison.Ordinal);
        if (at < 0)
        {
            text.Text = part.Text;
            return text;
        }
        var link = new Hyperlink();
        link.Inlines.Add(new Run { Text = part.Quote });
        link.Click += (_, _) =>
        {
            Tabs.SelectedItem = CommentsTab;
            Threads.Children.OfType<FrameworkElement>().First(thread => (string)thread.Tag == part.Id).StartBringIntoView();
        };
        text.Inlines.Add(new Run { Text = part.Text[..at] });
        text.Inlines.Add(link);
        text.Inlines.Add(new Run { Text = part.Text[(at + part.Quote!.Length)..] });
        return text;
    }

    private Border Talk(string id)
    {
        var thread = new LiteCommentThread { Me = Me, CanReply = true, CanDelete = true, CanResolve = true };
        thread.ReplySent += (_, text) => Change(id, part => part with
        {
            Comments = [.. part.Comments, new LiteComment(Guid.NewGuid().ToString(), Me, text, Words.Now, IsMine: true)],
        });
        thread.DeleteRequested += (_, comment) => Change(id, part => part with
        {
            Comments = [.. part.Comments.Where(one => one.Id != comment.Id)],
        });
        thread.IsResolvedChanged += (_, _) => Change(id, part => part with { IsResolved = thread.IsResolved });
        return new Border { Tag = id, Child = thread };
    }

    private void Change(string id, Func<LiteReviewPart, LiteReviewPart> change)
    {
        Texts = [.. Texts.Select(part => part.Id == id ? change(part) : part)];
        TextsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnApprove(object sender, RoutedEventArgs e)
    {
        IsApproved = !IsApproved;
        ApprovedChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnTab(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        bool isComments = sender.SelectedItem == CommentsTab;
        Talks.Visibility = isComments ? Visibility.Visible : Visibility.Collapsed;
        History.Visibility = isComments ? Visibility.Collapsed : Visibility.Visible;
    }

    private void OnRestore(object? sender, LiteVersion e) => RestoreClick?.Invoke(this, e.Id);

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Second.Width = new GridLength(isNarrow ? 0 : 320);
        Below.Height = isNarrow ? new GridLength(1, GridUnitType.Star) : new GridLength(0);
        Side.BorderThickness = isNarrow ? new Thickness(0, 1, 0, 0) : new Thickness(1, 0, 0, 0);
        Grid.SetColumn(Side, isNarrow ? 0 : 1);
        Grid.SetRow(Side, isNarrow ? 1 : 0);
    }
}
