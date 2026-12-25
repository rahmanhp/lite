using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>The words of <see cref="LiteFileBrowserBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteFileBrowserWords
{
    public string Heading { get; set; } = "Files";
    public string AllFiles { get; set; } = "All files";
    public string Storage { get; set; } = "Storage";
    public string Used { get; set; } = "6.4 of 15 GB";
    public string More { get; set; } = "Get more";
    public string Undo { get; set; } = "Undo";
    public string One { get; set; } = "1 item deleted";

    /// <summary>{0} is how many files and folders are deleted.</summary>
    public string Many { get; set; } = "{0} items deleted";
    public string Now { get; set; } = "Today";
}

/// <summary>The files of a team: folders, a list or a grid, new names, and a way back after deleting.</summary>
public sealed partial class LiteFileBrowserBlock : UserControl
{
    /// <summary>The files as they were before something was deleted.</summary>
    private IReadOnlyList<LiteFile> _before = [];
    private IReadOnlyList<LiteFile> _files =
    [
        new("design", "Design", LiteFileKind.Folder, Changed: "Today"),
        new("contracts", "Contracts", LiteFileKind.Folder, Changed: "Monday"),
        new("plan", "Plan for spring.txt", LiteFileKind.Document, Size: 18_400, Changed: "Today"),
        new("budget", "Budget 2027.pdf", LiteFileKind.Pdf, Size: 412_000, Changed: "Yesterday"),
        new("film", "Short film.mp4", LiteFileKind.Video, Size: 48_600_000, Changed: "12 Dec"),
        new("old", "Old site.zip", LiteFileKind.Archive, Size: 126_000_000, Changed: "3 Nov"),
        new("cover", "Cover.png", LiteFileKind.Image, "design", 2_300_000, "Yesterday"),
        new("voice", "How we write.txt", LiteFileKind.Document, "design", 9_100, "9 Dec"),
        new("harbor", "Harbor Labs.pdf", LiteFileKind.Pdf, "contracts", 230_000, "Monday"),
    ];

    public LiteFileBrowserBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Manager.Files = Files;
    }

    /// <summary>The person changes something: <see cref="Files"/> has the new list.</summary>
    public event EventHandler? FilesChanged;

    /// <summary>The person opens the file with this id.</summary>
    public event EventHandler<string>? FileClick;
    public event EventHandler? MoreClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteFileBrowserWords Words { get; set; } = new();

    /// <summary>How much of the storage is used, from 0 to 1. Set it before the block is shown.</summary>
    public double Storage { get; set; } = 0.43;

    public IReadOnlyList<LiteFile> Files
    {
        get => _files;
        set
        {
            _files = value;
            if (IsLoaded) Manager.Files = value;
        }
    }

    private void Change(IEnumerable<LiteFile> files)
    {
        Gone.IsOpen = false;
        Files = [.. files];
        FilesChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnDelete(object? sender, LiteFile e)
    {
        // A folder takes what is in it along.
        HashSet<string> gone = [e.Id];
        while (Files.FirstOrDefault(file => file.Parent is { } parent && gone.Contains(parent) && !gone.Contains(file.Id)) is { } next)
        {
            gone.Add(next.Id);
        }
        _before = Files;
        Change(Files.Where(file => !gone.Contains(file.Id)));
        Gone.Title = gone.Count == 1 ? Words.One : string.Format(Words.Many, gone.Count);
        Gone.IsOpen = true;
    }

    private void OnUndo(object sender, RoutedEventArgs e) => Change(_before);

    private void OnRename(object? sender, LiteFileChange e) =>
        Change(Files.Select(file => file.Id == e.File?.Id ? file with { Name = e.Name ?? file.Name, Changed = Words.Now } : file));

    private void OnMove(object? sender, LiteFileChange e) =>
        Change(Files.Select(file => file.Id == e.File?.Id ? file with { Parent = e.Parent } : file));

    private void OnNewFolder(object? sender, LiteFileChange e) =>
        Change([.. Files, new LiteFile(Guid.NewGuid().ToString(), e.Name ?? "", LiteFileKind.Folder, e.Parent, Changed: Words.Now)]);

    private void OnFile(object? sender, LiteFile e) => FileClick?.Invoke(this, e.Id);

    private void OnMore(object sender, RoutedEventArgs e) => MoreClick?.Invoke(this, EventArgs.Empty);
}
