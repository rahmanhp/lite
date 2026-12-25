using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What a <see cref="LiteFile"/> is, for its symbol and color.</summary>
public enum LiteFileKind
{
    /// <summary>Holds other files.</summary>
    Folder,

    /// <summary>Text.</summary>
    Document,

    /// <summary>A PDF.</summary>
    Pdf,

    /// <summary>A picture.</summary>
    Image,

    /// <summary>A video.</summary>
    Video,

    /// <summary>A sound.</summary>
    Audio,

    /// <summary>Many files in one, such as a ZIP.</summary>
    Archive,

    /// <summary>Code.</summary>
    Code,
}

/// <summary>A file or a folder.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Name">The name people read.</param>
/// <param name="Kind">What it is.</param>
/// <param name="Parent">The id of the folder it is in, or null for the first level.</param>
/// <param name="Size">In bytes.</param>
/// <param name="Changed">As people read it: "Yesterday".</param>
/// <param name="Picture">A small picture for the grid.</param>
public sealed record LiteFile(string Id, string Name, LiteFileKind Kind, string? Parent = null, long? Size = null, string? Changed = null, ImageSource? Picture = null);

/// <summary>What people asked a <see cref="LiteFileManager"/> to do.</summary>
/// <param name="File">The file, or null for a new folder.</param>
/// <param name="Name">The new name.</param>
/// <param name="Parent">The folder it goes in, or null for the first level.</param>
public sealed record LiteFileChange(LiteFile? File, string? Name = null, string? Parent = null);

/// <summary>
/// Folders and files: people look through them, search, and change them. It keeps no files itself: change yours in the events,
/// then set <see cref="Files"/>.
/// </summary>
public sealed partial class LiteFileManager : UserControl
{
    /// <summary>Identifies <see cref="Files"/>.</summary>
    public static readonly DependencyProperty FilesProperty = Property<LiteFileManager, IReadOnlyList<LiteFile>>(nameof(Files), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteFileManager, string>(nameof(Title), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsGrid"/>.</summary>
    public static readonly DependencyProperty IsGridProperty = Property<LiteFileManager, bool>(nameof(IsGrid), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="FolderId"/>.</summary>
    public static readonly DependencyProperty FolderIdProperty = Property<LiteFileManager, string>(nameof(FolderId), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanRename"/>.</summary>
    public static readonly DependencyProperty CanRenameProperty = Property<LiteFileManager, bool>(nameof(CanRename), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanMove"/>.</summary>
    public static readonly DependencyProperty CanMoveProperty = Property<LiteFileManager, bool>(nameof(CanMove), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanDelete"/>.</summary>
    public static readonly DependencyProperty CanDeleteProperty = Property<LiteFileManager, bool>(nameof(CanDelete), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanAddFolders"/>.</summary>
    public static readonly DependencyProperty CanAddFoldersProperty = Property<LiteFileManager, bool>(nameof(CanAddFolders), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly TextBox _search = new();
    private readonly Border _files = new();

    /// <summary>Creates it without files.</summary>
    public LiteFileManager()
    {
        _search.TextChanged += (_, _) => ShowFiles();
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person opened a file.</summary>
    public event EventHandler<LiteFile>? FileClick;

    /// <summary>The person gave a file another name.</summary>
    public event EventHandler<LiteFileChange>? RenameRequested;

    /// <summary>The person moved a file.</summary>
    public event EventHandler<LiteFileChange>? MoveRequested;

    /// <summary>The person wants to delete a file. Ask first when it can't come back.</summary>
    public event EventHandler<LiteFile>? DeleteRequested;

    /// <summary>The person wants a new folder.</summary>
    public event EventHandler<LiteFileChange>? NewFolderRequested;

    /// <summary>All files and folders, in any order.</summary>
    public IReadOnlyList<LiteFile> Files { get => (IReadOnlyList<LiteFile>)GetValue(FilesProperty); set => SetValue(FilesProperty, value); }

    /// <summary>The name of the first level. "All files" when it is empty.</summary>
    public string? Title { get => (string?)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>Shows large pictures instead of a list. People switch it too.</summary>
    public bool IsGrid { get => (bool)GetValue(IsGridProperty); set => SetValue(IsGridProperty, value); }

    /// <summary>The folder people look in, or null for the first level.</summary>
    public string? FolderId { get => (string?)GetValue(FolderIdProperty); set => SetValue(FolderIdProperty, value); }

    /// <summary>Shows Rename.</summary>
    public bool CanRename { get => (bool)GetValue(CanRenameProperty); set => SetValue(CanRenameProperty, value); }

    /// <summary>Shows Move to.</summary>
    public bool CanMove { get => (bool)GetValue(CanMoveProperty); set => SetValue(CanMoveProperty, value); }

    /// <summary>Shows Delete.</summary>
    public bool CanDelete { get => (bool)GetValue(CanDeleteProperty); set => SetValue(CanDeleteProperty, value); }

    /// <summary>Shows New folder.</summary>
    public bool CanAddFolders { get => (bool)GetValue(CanAddFoldersProperty); set => SetValue(CanAddFoldersProperty, value); }

    /// <summary>The folders above, from the first level down. A folder that is gone gives none.</summary>
    internal static IReadOnlyList<LiteFile> PathTo(IReadOnlyList<LiteFile> files, string? id)
    {
        var path = new List<LiteFile>();
        while (id is not null && path.Count < files.Count && files.FirstOrDefault(file => file.Id == id) is { } next)
        {
            path.Insert(0, next);
            id = next.Parent;
        }
        return path;
    }

    private string FirstLevel => string.IsNullOrEmpty(Title) ? DataKit.Words.AllFiles : Title;

    private void Update()
    {
        var path = PathTo(Files, FolderId);
        var crumbs = _kit.Keep(new BreadcrumbBar { ItemsSource = path.Select(file => file.Name).Prepend(FirstLevel).ToList(), VerticalAlignment = VerticalAlignment.Center });
        crumbs.ItemClicked += (_, e) => Open(e.Index == 0 ? null : path[e.Index - 1].Id);
        var add = CanAddFolders ? _kit.IconButton("\uE8F4", DataKit.Words.NewFolder, () => Ask(DataKit.Words.NewFolder, "", name => NewFolderRequested?.Invoke(this, new LiteFileChange(null, name, path.LastOrDefault()?.Id)))) : null;
        var view = _kit.IconButton(IsGrid ? "\uE8FD" : "\uF0E2", IsGrid ? DataKit.Words.ShowAsList : DataKit.Words.ShowAsGrid, () => IsGrid = !IsGrid);
        var head = Kit.Columns("*,Auto,Auto", 4, crumbs, add, view);
        head.Padding = new Thickness(16, 6, 8, 6);
        _search.PlaceholderText = DataKit.Words.SearchFolder;
        AutomationProperties.SetName(_search, DataKit.Words.SearchFolder);
        var search = _kit.Host(_search);
        search.Margin = new Thickness(16, 0, 16, 12);
        ShowFiles();
        Content = _kit.Card(Kit.Column(0, head, search, _kit.Line(), _kit.Host(_files)), 0);
    }

    private void Open(string? folder)
    {
        _search.Text = "";
        if (FolderId == folder) return;
        FolderId = folder;
    }

    private void ShowFiles()
    {
        string? at = PathTo(Files, FolderId).LastOrDefault()?.Id;
        string query = _search.Text.Trim();
        var shown = Files.Where(file => file.Parent == at && file.Name.Contains(query, StringComparison.CurrentCultureIgnoreCase))
            .OrderBy(file => file.Kind == LiteFileKind.Folder ? 0 : 1).ThenBy(file => file.Name, StringComparer.CurrentCultureIgnoreCase).ToList();
        if (shown.Count == 0)
        {
            var text = _kit.Text(query.Length == 0 ? DataKit.Words.EmptyFolder : DataKit.Words.NothingFound, "ChatMuted");
            text.HorizontalAlignment = HorizontalAlignment.Center;
            text.Margin = new Thickness(32);
            _files.Child = text;
            return;
        }
        if (IsGrid)
        {
            var grid = Kit.Wrap(shown.Select(Tile));
            grid.Margin = new Thickness(12);
            _files.Child = grid;
            return;
        }
        var list = new StackPanel { Padding = new Thickness(8, 4, 4, 4) };
        foreach (var file in shown)
        {
            var row = _kit.Row(Kit.Columns("Auto,*", 12, Symbol(file.Kind, 20), _kit.Lines(file.Name, Facts(file), "ChatText")), Kit.Join(file.Name, Facts(file)), () => Click(file));
            list.Children.Add(Kit.Columns("*,Auto", 0, row, Menu(file)));
        }
        _files.Child = list;
    }

    private Border Tile(LiteFile file)
    {
        FrameworkElement picture = file.Picture is null ? Symbol(file.Kind, 32) : new Image { Source = file.Picture, Stretch = Stretch.UniformToFill };
        var open = _kit.RowButton(new Border { Height = 88, Background = _kit.Brush("LiteSurface"), Child = picture }, Kit.Join(file.Name, Facts(file)), () => Click(file), 0);
        open.Padding = new Thickness(0);
        open.CornerRadius = new CornerRadius(8, 8, 0, 0);
        var name = _kit.Text(file.Name, "ChatCaption", "LiteFg", true);
        AutomationProperties.SetAccessibilityView(name, AccessibilityView.Raw);
        var foot = Kit.Columns("*,Auto", 0, name, Menu(file));
        foot.Padding = new Thickness(12, 0, 4, 0);
        foot.Height = 40;
        var tile = _kit.Card(Kit.Column(0, open, foot), 0);
        tile.Width = 156;
        return tile;
    }

    private void Click(LiteFile file)
    {
        if (file.Kind == LiteFileKind.Folder) Open(file.Id);
        else FileClick?.Invoke(this, file);
    }

    private string Facts(LiteFile file)
    {
        string? size = file.Kind == LiteFileKind.Folder ? DataKit.Words.Items(Files.Count(other => other.Parent == file.Id)) : file.Size is { } bytes ? FileSize(bytes) : null;
        return string.Join(" · ", new[] { size, file.Changed }.Where(part => !string.IsNullOrEmpty(part)));
    }

    private FontIcon Symbol(LiteFileKind kind, double size) => kind switch
    {
        LiteFileKind.Folder => _kit.Icon("\uE8B7", "LiteLink", size),
        LiteFileKind.Pdf => _kit.Icon("\uEA90", "LiteDanger", size),
        LiteFileKind.Image => _kit.Icon("\uEB9F", "LiteSuccess", size),
        LiteFileKind.Video => _kit.Icon("\uE714", "LiteWarning", size),
        LiteFileKind.Audio => _kit.Icon("\uE8D6", "LiteInfo", size),
        LiteFileKind.Archive => _kit.Icon("\uF012", "LiteFgMuted", size),
        LiteFileKind.Code => _kit.Icon("\uE943", "LiteFgMuted", size),
        _ => _kit.Icon("\uE8A5", "LiteFgMuted", size),
    };

    private Button? Menu(LiteFile file)
    {
        if (!CanRename && !CanMove && !CanDelete) return null;
        // A folder can't go into itself or a folder inside it.
        var places = Files.Where(to => to.Kind == LiteFileKind.Folder && to.Id != file.Parent && PathTo(Files, to.Id).All(step => step.Id != file.Id))
            .Select(to => DataKit.Entry(to.Name, null, () => MoveRequested?.Invoke(this, new LiteFileChange(file, null, to.Id)))).ToList();
        if (file.Parent is not null) places.Insert(0, DataKit.Entry(FirstLevel, null, () => MoveRequested?.Invoke(this, new LiteFileChange(file))));
        return _kit.Menu(file.Name,
            CanRename ? DataKit.Entry(DataKit.Words.Rename, "\uE8AC", () => Ask(DataKit.Words.Rename, file.Name, name => RenameRequested?.Invoke(this, new LiteFileChange(file, name, file.Parent)))) : null,
            CanMove && places.Count > 0 ? DataKit.Submenu(DataKit.Words.MoveTo, "\uE8DE", places) : null,
            CanDelete ? DataKit.Entry(DataKit.Words.Delete, "\uE74D", () => DeleteRequested?.Invoke(this, file)) : null);
    }

    /// <summary>Asks for a name.</summary>
    private async void Ask(string title, string old, Action<string> done)
    {
        var box = new TextBox { Text = old, Header = DataKit.Words.Name };
        box.SelectAll();
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = title,
            Content = box,
            PrimaryButtonText = DataKit.Words.Save,
            CloseButtonText = DataKit.Words.Cancel,
            DefaultButton = ContentDialogButton.Primary,
            IsPrimaryButtonEnabled = old.Length > 0,
        };
        box.TextChanged += (_, _) => dialog.IsPrimaryButtonEnabled = box.Text.Trim().Length > 0;
        if (await dialog.ShowAsync() == ContentDialogResult.Primary && box.Text.Trim() != old) done(box.Text.Trim());
    }
}
