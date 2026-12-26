using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>A note in <see cref="LiteNoteEditorBlock"/>.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Folder">The id of its folder.</param>
/// <param name="Title">May be empty.</param>
/// <param name="Html">The text, as <see cref="LiteRichTextEditor"/> writes it.</param>
public sealed record LiteNote(string Id, string Folder, string Title, string Html = "");

/// <summary>A folder of <see cref="LiteNoteEditorBlock"/>.</summary>
/// <param name="Id">What you use in code.</param>
/// <param name="Name">What people read.</param>
public sealed record LiteNoteFolder(string Id, string Name);

/// <summary>The words of <see cref="LiteNoteEditorBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteNoteEditorWords
{
    public string Heading { get; set; } = "Notes";
    public string New { get; set; } = "New note";
    public string Untitled { get; set; } = "Untitled";
    public string Name { get; set; } = "Title";
    public string Text { get; set; } = "Text of the note";
    public string Placeholder { get; set; } = "Write something";
    public string Saving { get; set; } = "Saving";
    public string Saved { get; set; } = "Saved";
    public string NothingOpen { get; set; } = "Choose a note to read it here.";
    public IReadOnlyList<LiteNoteFolder> Folders { get; set; } = [new("team", "Team"), new("own", "Only you")];
}

/// <summary>Notes in folders beside the open note. The title is edited in place, and saving happens by itself.</summary>
public sealed partial class LiteNoteEditorBlock : UserControl
{
    private readonly Dictionary<string, NavigationViewItem> _rows = [];
    private IReadOnlyList<LiteNote> _notes =
    [
        new(
            "kickoff", "team", "Kickoff, spring campaign",
            "<p>Goal: <strong>500 new sign-ups</strong> before the end of March.</p><ul><li>Dina writes the page</li>"
                + "<li>Bima plans the letters</li><li>Nadia sets up the numbers</li></ul><p>We meet again on Thursday.</p>"),
        new("retro", "team", "What went well", "<p>The checklist saved us a day.</p>"),
        new("ideas", "own", "Ideas for later", "<p>A page that shows every change of the year.</p>"),
    ];
    private string? _openId;
    private bool _isSaving;

    public LiteNoteEditorBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>People wrote or added a note. <see cref="Notes"/> has it: save it a moment after they stop typing.</summary>
    public event EventHandler? NotesChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteNoteEditorWords Words { get; set; } = new();

    /// <summary>The defaults are an example.</summary>
    public IReadOnlyList<LiteNote> Notes
    {
        get => _notes;
        set
        {
            _notes = value;
            if (IsLoaded) Fill();
        }
    }

    /// <summary>The note that is open, or null when none is.</summary>
    public string? OpenId
    {
        get => _openId;
        set
        {
            _openId = value;
            if (IsLoaded) Open();
        }
    }

    /// <summary>True while the last change is on its way.</summary>
    public bool IsSaving
    {
        get => _isSaving;
        set
        {
            _isSaving = value;
            if (IsLoaded) ShowStatus();
        }
    }

    private void Fill()
    {
        _rows.Clear();
        Folders.MenuItems.Clear();
        foreach (var folder in Words.Folders)
        {
            Folders.MenuItems.Add(new NavigationViewItemHeader { Content = folder.Name });
            foreach (var note in Notes.Where(note => note.Folder == folder.Id))
            {
                var row = new NavigationViewItem { Content = NameOf(note), Tag = note.Id, Icon = new FontIcon { Glyph = "\uE8A5" } };
                _rows[note.Id] = row;
                Folders.MenuItems.Add(row);
            }
        }
        AutomationProperties.SetName(NoteText, Words.Text);
        ShowStatus();
        Open();
    }

    private string NameOf(LiteNote note) => note.Title.Length > 0 ? note.Title : Words.Untitled;

    private void Open()
    {
        var note = Notes.FirstOrDefault(item => item.Id == OpenId);
        Folders.SelectedItem = note is null ? null : _rows.GetValueOrDefault(note.Id);
        Page.Visibility = note is null ? Visibility.Collapsed : Visibility.Visible;
        Nothing.Visibility = note is null ? Visibility.Visible : Visibility.Collapsed;
        if (note is null) return;
        TitleHost.Child = TitleOf(note);
        NoteText.Html = note.Html;
    }

    /// <summary>Every note has a title field of its own, so text that was not saved never ends up in another note.</summary>
    private LiteInlineEdit TitleOf(LiteNote note)
    {
        var title = new LiteInlineEdit
        {
            FontSize = 20,
            FontWeight = FontWeights.SemiBold,
            Label = Words.Name,
            PlaceholderText = Words.Untitled,
            Text = note.Title,
        };
        title.TextChanged += (_, _) =>
        {
            Edit(note.Id, item => item with { Title = title.Text });
            _rows[note.Id].Content = title.Text.Length > 0 ? title.Text : Words.Untitled;
        };
        return title;
    }

    private void ShowStatus()
    {
        Status.Text = IsSaving ? Words.Saving : Words.Saved;
        Status.Tone = IsSaving ? LiteDataTone.Blue : LiteDataTone.Green;
        Status.Pulses = IsSaving;
    }

    private void Edit(string? id, Func<LiteNote, LiteNote> change)
    {
        _notes = Notes.Select(note => note.Id == id ? change(note) : note).ToList();
        NotesChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnSelect(NavigationView sender, NavigationViewSelectionChangedEventArgs args)
    {
        if (args.SelectedItem is NavigationViewItem { Tag: string id } && id != OpenId) OpenId = id;
    }

    /// <summary>Leaves room for the menu button when the list folds.</summary>
    private void OnDisplayMode(NavigationView sender, NavigationViewDisplayModeChangedEventArgs args) =>
        Page.Margin = new Thickness(0, args.DisplayMode == NavigationViewDisplayMode.Minimal ? 32 : 0, 0, 0);

    /// <summary>A new note goes in the last folder.</summary>
    private void OnNew(object sender, RoutedEventArgs e)
    {
        var note = new LiteNote(Guid.NewGuid().ToString(), Words.Folders[^1].Id, "");
        _openId = note.Id;
        Notes = [.. Notes, note];
        NotesChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnText(object? sender, EventArgs e) => Edit(OpenId, note => note with { Html = NoteText.Html });
}
