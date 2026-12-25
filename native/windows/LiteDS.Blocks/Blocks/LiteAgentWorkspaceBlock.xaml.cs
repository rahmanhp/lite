using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A version of the page in <see cref="LiteAgentWorkspaceBlock"/>. Replace it with what your agent makes.</summary>
/// <param name="title">The title on the page.</param>
/// <param name="date">The line above it.</param>
/// <param name="text">The text under it.</param>
public sealed class LitePageDraft(string title, string date, string text)
{
    public string Title { get; } = title;
    public string Date { get; } = date;
    public string Text { get; } = text;
}

/// <summary>The words of <see cref="LiteAgentWorkspaceBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAgentWorkspaceWords
{
    public string View { get; set; } = "View";
    public string Work { get; set; } = "Work";
    public string Result { get; set; } = "Result";
    public string Publish { get; set; } = "Put this page online?";
    public string PublishDetails { get; set; } = "Anyone with the link can see it.";
    public string Online { get; set; } = "The page is online";
    public string Kept { get; set; } = "The page stays private";
    public string Change { get; set; } = "Ask for a change";
    public string PageTitle { get; set; } = "Open day page";
    public string PageType { get; set; } = "Web page";
    public IReadOnlyList<LitePageDraft> Versions { get; set; } =
    [
        new("Come and see the studio", "16 January, 10:00 to 16:00", "Meet the team, try the tools and take a print home."),
        new(
            "An open day for everyone",
            "16 January, 10:00 to 16:00",
            "Meet the team, try the tools and take a print home. Children are welcome."),
    ];
}

/// <summary>
/// An agent at work: the conversation with its tasks, and what it makes. A narrow window switches between the two, a wide one
/// shows both.
/// </summary>
public sealed partial class LiteAgentWorkspaceBlock : UserControl
{
    private const double Narrow = 640;
    private readonly LiteTaskList _tasks = new()
    {
        Tasks =
        [
            new("Read the notes", LiteWorkStatus.Done),
            new("Write the page", LiteWorkStatus.Done),
            new("Check it on a phone", LiteWorkStatus.Done),
            new("Put it online", LiteWorkStatus.Waiting),
        ],
    };
    private readonly LiteApproval _question = new() { AllowsAlways = false };
    private IReadOnlyList<LiteChatTurn> _messages =
    [
        new("Make a page for our open day on 16 January.", isFromUser: true),
        new("The page is ready to look at."),
    ];
    private bool _isNarrow;

    public LiteAgentWorkspaceBlock()
    {
        InitializeComponent();
        _question.Allowed += (_, _) => PublishClick?.Invoke(this, true);
        _question.Denied += (_, _) => PublishClick?.Invoke(this, false);
        Artifact.Versions = 2;
        Artifact.Version = 1;
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person says if the page may go online: set <see cref="Publish"/>.</summary>
    public event EventHandler<bool>? PublishClick;

    /// <summary>The person asks for a change.</summary>
    public event EventHandler<string>? SendClick;
    public event EventHandler? StopClick;

    /// <summary>The person opened another version: <see cref="Version"/> has the new value.</summary>
    public event EventHandler? VersionChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAgentWorkspaceWords Words { get; set; } = new();

    /// <summary>
    /// The conversation. The tasks follow the first turn, the question to publish follows the second. In an ObservableCollection new
    /// turns show up by themselves.
    /// </summary>
    public IReadOnlyList<LiteChatTurn> Messages
    {
        get => _messages;
        set
        {
            _messages = value;
            if (IsLoaded) Chat.ItemsSource = value;
        }
    }

    /// <summary>The defaults are an example. Give a new list when something changes.</summary>
    public IReadOnlyList<LiteTask> Tasks { get => _tasks.Tasks; set => _tasks.Tasks = value; }

    /// <summary>Whether the page may go online.</summary>
    public LiteApprovalStatus Publish
    {
        get => _question.Status;
        set
        {
            _question.Status = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>The version on screen, from 0.</summary>
    public int Version
    {
        get => Artifact.Version;
        set
        {
            Artifact.Version = value;
            if (IsLoaded) Update();
        }
    }

    /// <summary>How many versions there are so far.</summary>
    public int VersionCount { get => Artifact.Versions; set => Artifact.Versions = value; }

    /// <summary>The agent works on the page: Send turns into Stop.</summary>
    public bool IsWriting { get => Prompt.IsWriting; set => Prompt.IsWriting = Artifact.IsWriting = value; }

    private void Fill()
    {
        Artifact.Title = Words.PageTitle;
        Artifact.Details = Words.PageType;
        Prompt.PlaceholderText = Words.Change;
        _question.Title = Words.Publish;
        _question.Details = Words.PublishDetails;
        if (Views.Items.Count == 0)
        {
            Views.Items.Add(new SelectorBarItem { Text = Words.Work });
            Views.Items.Add(new SelectorBarItem { Text = Words.Result });
            Views.SelectedItem = Views.Items[0];
        }
        Chat.ItemsSource = Messages;
        Update();
    }

    private void Update()
    {
        var page = Words.Versions[Version];
        PageTitle.Text = page.Title;
        PageDate.Text = page.Date;
        PageText.Text = page.Text;
        Artifact.Code = $"<main>\n  <p>{page.Date}</p>\n  <h1>{page.Title}</h1>\n  <p>{page.Text}</p>\n</main>";
        _question.Result = Publish switch
        {
            LiteApprovalStatus.Approved => Words.Online,
            LiteApprovalStatus.Denied => Words.Kept,
            _ => "",
        };
    }

    /// <summary>Shows one side in a narrow window and both in a wide one.</summary>
    private void Fit()
    {
        bool showsResult = Views.Items.Count > 1 && Views.SelectedItem == Views.Items[1];
        Views.Visibility = _isNarrow ? Visibility.Visible : Visibility.Collapsed;
        First.Width = _isNarrow ? new GridLength(1, GridUnitType.Star) : new GridLength(320);
        Second.Width = _isNarrow ? new GridLength(0) : new GridLength(1, GridUnitType.Star);
        Grid.SetColumn(Result, _isNarrow ? 0 : 1);
        Result.BorderThickness = new Thickness(_isNarrow ? 0 : 1, 0, 0, 0);
        Result.Visibility = !_isNarrow || showsResult ? Visibility.Visible : Visibility.Collapsed;
        Work.Visibility = !_isNarrow || !showsResult ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnTurnLoaded(object sender, RoutedEventArgs e)
    {
        var row = (StackPanel)sender;
        Place(row);
        // The conversation uses a row again for another turn.
        row.RegisterPropertyChangedCallback(TagProperty, (_, _) => Place(row));
    }

    /// <summary>Puts the tasks and the question under their turns.</summary>
    private void Place(StackPanel row)
    {
        while (row.Children.Count > 2) row.Children.RemoveAt(2);
        if (row.Tag is not LiteChatTurn turn) return;
        FrameworkElement? extra = turn == Messages.ElementAtOrDefault(0) ? _tasks
            : turn == Messages.ElementAtOrDefault(1) ? _question
            : null;
        if (extra is null) return;
        (extra.Parent as Panel)?.Children.Remove(extra);
        row.Children.Add(extra);
    }

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        _isNarrow = e.NewSize.Width < Narrow;
        Fit();
    }

    private void OnView(SelectorBar sender, SelectorBarSelectionChangedEventArgs args) => Fit();

    private void OnVersion(object? sender, EventArgs e)
    {
        Update();
        VersionChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnSend(object? sender, EventArgs e)
    {
        string text = Prompt.Text.Trim();
        Prompt.Text = "";
        SendClick?.Invoke(this, text);
        Chat.ScrollToLatest();
    }

    private void OnStop(object? sender, EventArgs e) => StopClick?.Invoke(this, EventArgs.Empty);
}
