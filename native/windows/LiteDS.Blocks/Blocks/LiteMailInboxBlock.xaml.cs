using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using Microsoft.UI;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.UI.Text;

namespace LiteDS.Blocks;

/// <summary>Where a <see cref="LiteMail"/> is.</summary>
public enum LiteMailFolder
{
    Inbox,
    Archive,
    Trash,
}

/// <summary>A mail in <see cref="LiteMailInboxBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="from">Who sent it.</param>
/// <param name="subject">One line.</param>
/// <param name="time">When it came.</param>
/// <param name="text">One for each paragraph.</param>
public sealed class LiteMail(string id, string from, string subject, string time, IReadOnlyList<string> text) : INotifyPropertyChanged
{
    private bool _isUnread;

    public event PropertyChangedEventHandler? PropertyChanged;

    public string Id { get; } = id;
    public string From { get; } = from;
    public string Subject { get; } = subject;
    public string Time { get; } = time;
    public IReadOnlyList<string> Text { get; } = text;
    public string Start => Text.Count > 0 ? Text[0] : "";
    public bool IsStarred { get; set; }
    public LiteMailFolder Folder { get; set; }

    /// <summary>The block turns it off when the person opens the mail.</summary>
    public bool IsUnread
    {
        get => _isUnread;
        set
        {
            _isUnread = value;
            PropertyChanged?.Invoke(this, new(nameof(IsUnread)));
            PropertyChanged?.Invoke(this, new(nameof(Weight)));
        }
    }

    /// <summary>Unread mails stand out in the list.</summary>
    public FontWeight Weight => IsUnread ? FontWeights.SemiBold : FontWeights.Normal;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => $"{From}, {Subject}, {Time}";
}

/// <summary>The words of <see cref="LiteMailInboxBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteMailInboxWords
{
    public string Heading { get; set; } = "Mail";
    public string Search { get; set; } = "Search mail";
    public string Back { get; set; } = "Back to all mail";
    public string Archive { get; set; } = "Archive";
    public string Delete { get; set; } = "Delete";
    public string Star { get; set; } = "Star";
    public string Reply { get; set; } = "Reply";
    public string Forward { get; set; } = "Forward";
    public string Unread { get; set; } = "Unread";
    public string To { get; set; } = "To you";
    public string Archived { get; set; } = "Mail archived";
    public string Deleted { get; set; } = "Mail deleted";
    public string Undo { get; set; } = "Undo";
    public string Nothing { get; set; } = "No mail here.";
    public string NothingOpen { get; set; } = "Choose a mail to read it here.";
}

/// <summary>A mailbox: search, read and answer, with the list beside the open mail. Archive or delete one from its toolbar or with a
/// swipe, and bring it back when it was a slip. A narrow window shows the list or the mail.</summary>
public sealed partial class LiteMailInboxBlock : UserControl
{
    private const double Narrow = 640;
    private IReadOnlyList<LiteMail> _mails =
    [
        new(
            "press", "Dina Kusuma", "Print proofs for Friday", "9:41",
            [
                "The proofs are in. The blue on page four looks darker than on screen, the rest is fine.",
                "Can you say yes or no before Friday noon? The printer keeps our slot until then.",
            ]) { IsUnread = true },
        new(
            "venue", "Harbor Hall", "Your room on 16 January", "8:15",
            [
                "We keep the large room for you from 9:00 to 17:00, with 60 chairs and a screen.",
                "Tell us by 10 January if you also need lunch.",
            ]) { IsUnread = true, IsStarred = true },
        new(
            "numbers", "Bima Surya", "Numbers for the report", "Yesterday",
            ["All numbers are in the sheet. The totals are on the second page.", "I left a note next to the two that look odd."]),
        new(
            "thanks", "Nadia Lestari", "Thank you!", "Monday",
            ["The workshop was great, everybody talks about it.", "Shall we do another one in spring?"]),
    ];
    private string? _openId;
    private string? _movedId;
    private bool _isNarrow;
    private bool _isFilling;

    public LiteMailInboxBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Open(_openId);
    }

    /// <summary>The person answers the mail with this id.</summary>
    public event EventHandler<string>? ReplyClick;

    /// <summary>The person sends the mail with this id to somebody else.</summary>
    public event EventHandler<string>? ForwardClick;

    /// <summary>People read, starred, archived or deleted a mail, or brought it back. <see cref="Mails"/> has the new state.</summary>
    public event EventHandler? MailsChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteMailInboxWords Words { get; set; } = new();

    /// <summary>The defaults are an example. Archiving and deleting change the folder of a mail.</summary>
    public IReadOnlyList<LiteMail> Mails
    {
        get => _mails;
        set
        {
            _mails = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>The mail that is open, or null when none is.</summary>
    public string? OpenId
    {
        get => _openId;
        set
        {
            _openId = value;
            if (IsLoaded) Open(value);
        }
    }

    /// <summary>The mails in the inbox whose sender or subject has the words people look for.</summary>
    internal static List<LiteMail> Found(IReadOnlyList<LiteMail> mails, string query) =>
        mails.Where(mail => mail.Folder == LiteMailFolder.Inbox
            && $"{mail.From} {mail.Subject}".Contains(query.Trim(), StringComparison.CurrentCultureIgnoreCase)).ToList();

    private static Visibility Shown(bool isShown) => isShown ? Visibility.Visible : Visibility.Collapsed;

    private void Fill()
    {
        var found = Found(Mails, Search.Text);
        _isFilling = true;
        // The same rows stay, so the list keeps the focus.
        if (List.ItemsSource is not List<LiteMail> shown || !shown.SequenceEqual(found)) List.ItemsSource = found;
        List.SelectedItem = found.FirstOrDefault(mail => mail.Id == OpenId);
        _isFilling = false;
        NoMail.Visibility = Shown(found.Count == 0);

        var mail = Mails.FirstOrDefault(mail => mail.Id == OpenId && mail.Folder == LiteMailFolder.Inbox);
        Page.Visibility = Shown(mail is not null);
        NothingOpen.Visibility = Shown(mail is null);
        Arrange();
        if (mail is null) return;
        MailSubject.Text = mail.Subject;
        Face.DisplayName = Sender.Text = mail.From;
        Sent.Text = $"{Words.To} · {mail.Time}";
        Body.Text = string.Join("\n\n", mail.Text);
        Star.IsChecked = mail.IsStarred;
        ((FontIcon)Star.Content).Glyph = mail.IsStarred ? "\uE735" : "\uE734";
    }

    /// <summary>Opening a mail marks it as read.</summary>
    private void Open(string? id)
    {
        _openId = id;
        if (Mails.Any(mail => mail.Id == id && mail.IsUnread)) Edit(id, mail => mail.IsUnread = false);
        else Fill();
        Scroll.ChangeView(null, 0, null, disableAnimation: true);
    }

    private void Edit(string? id, Action<LiteMail> change)
    {
        if (Mails.FirstOrDefault(mail => mail.Id == id) is not { } mail) return;
        change(mail);
        Fill();
        MailsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Move(string? id, LiteMailFolder folder)
    {
        _movedId = id;
        if (OpenId == id) _openId = null;
        Edit(id, mail => mail.Folder = folder);
        Moved.Title = folder == LiteMailFolder.Archive ? Words.Archived : Words.Deleted;
        Moved.IsOpen = true;
    }

    /// <summary>Side by side, or only one of the two in a narrow window.</summary>
    private void Arrange()
    {
        bool isOpen = OpenId is not null;
        Left.Width = _isNarrow ? new GridLength(isOpen ? 0 : 1, isOpen ? GridUnitType.Pixel : GridUnitType.Star) : new GridLength(320);
        Right.Width = new GridLength(_isNarrow && !isOpen ? 0 : 1, _isNarrow && !isOpen ? GridUnitType.Pixel : GridUnitType.Star);
        ListBox.Visibility = Shown(!_isNarrow || !isOpen);
        Detail.Visibility = Shown(!_isNarrow || isOpen);
        BackButton.Visibility = Shown(_isNarrow);
    }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        _isNarrow = e.NewSize.Width < Narrow;
        Arrange();
    }

    /// <summary>A swipe to the right archives a mail, one to the left deletes it.</summary>
    private void OnRowLoaded(object sender, RoutedEventArgs e)
    {
        var row = (SwipeControl)sender;
        if (row.LeftItems is { Count: > 0 }) return;
        row.LeftItems = Swipe(Words.Archive, "\uE7B8", "LiteSuccessBrush", LiteMailFolder.Archive);
        row.RightItems = Swipe(Words.Delete, "\uE74D", "LiteDangerSolidBrush", LiteMailFolder.Trash);
    }

    /// <summary>One thing to do, which happens as soon as the swipe is far enough.</summary>
    private SwipeItems Swipe(string name, string glyph, string brush, LiteMailFolder folder)
    {
        var item = new SwipeItem
        {
            Text = name,
            IconSource = new FontIconSource { Glyph = glyph },
            Background = (Brush)Application.Current.Resources[brush],
            Foreground = new SolidColorBrush(Colors.White),
            BehaviorOnInvoked = SwipeBehaviorOnInvoked.Close,
        };
        item.Invoked += (_, args) => Move((string)args.SwipeControl.Tag, folder);
        var items = new SwipeItems { Mode = SwipeMode.Execute };
        items.Add(item);
        return items;
    }

    private void OnUnreadLoaded(object sender, RoutedEventArgs e) => AutomationProperties.SetName((InfoBadge)sender, Words.Unread);

    private void OnSearch(AutoSuggestBox sender, AutoSuggestBoxTextChangedEventArgs args) => Fill();

    private void OnSelect(object sender, SelectionChangedEventArgs e)
    {
        if (!_isFilling && List.SelectedItem is LiteMail mail && mail.Id != OpenId) Open(mail.Id);
    }

    private void OnBack(object sender, RoutedEventArgs e) => OpenId = null;

    private void OnStar(object sender, RoutedEventArgs e) => Edit(OpenId, mail => mail.IsStarred = !mail.IsStarred);

    private void OnArchive(object sender, RoutedEventArgs e) => Move(OpenId, LiteMailFolder.Archive);

    private void OnDelete(object sender, RoutedEventArgs e) => Move(OpenId, LiteMailFolder.Trash);

    private void OnUndo(object sender, RoutedEventArgs e)
    {
        Moved.IsOpen = false;
        Edit(_movedId, mail => mail.Folder = LiteMailFolder.Inbox);
    }

    private void OnReply(object sender, RoutedEventArgs e)
    {
        if (OpenId is not null) ReplyClick?.Invoke(this, OpenId);
    }

    private void OnForward(object sender, RoutedEventArgs e)
    {
        if (OpenId is not null) ForwardClick?.Invoke(this, OpenId);
    }
}
