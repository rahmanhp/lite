using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// The place for work that is too big for a message: a page, a document, a drawing. A bar with the title, the version and what
/// you can do with it, then the work itself, as a preview or as code. Give it a height.
/// </summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Preview))]
public sealed partial class LiteArtifactPanel : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteArtifactPanel, string>(nameof(Title), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Details"/>.</summary>
    public static readonly DependencyProperty DetailsProperty = Property<LiteArtifactPanel, string>(nameof(Details), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Glyph"/>.</summary>
    public static readonly DependencyProperty GlyphProperty = Property<LiteArtifactPanel, string>(nameof(Glyph), "\uE8A5", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Preview"/>.</summary>
    public static readonly DependencyProperty PreviewProperty = Property<LiteArtifactPanel, FrameworkElement>(nameof(Preview), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Code"/>.</summary>
    public static readonly DependencyProperty CodeProperty = Property<LiteArtifactPanel, string>(nameof(Code), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="ShowsCode"/>.</summary>
    public static readonly DependencyProperty ShowsCodeProperty = Property<LiteArtifactPanel, bool>(nameof(ShowsCode), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsWriting"/>.</summary>
    public static readonly DependencyProperty IsWritingProperty = Property<LiteArtifactPanel, bool>(nameof(IsWriting), false, c => c.OnWritingChanged());

    /// <summary>Identifies <see cref="Version"/>.</summary>
    public static readonly DependencyProperty VersionProperty = Property<LiteArtifactPanel, int>(nameof(Version), 0, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Versions"/>.</summary>
    public static readonly DependencyProperty VersionsProperty = Property<LiteArtifactPanel, int>(nameof(Versions), 1, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanFullScreen"/>.</summary>
    public static readonly DependencyProperty CanFullScreenProperty = Property<LiteArtifactPanel, bool>(nameof(CanFullScreen), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsFullScreen"/>.</summary>
    public static readonly DependencyProperty IsFullScreenProperty = Property<LiteArtifactPanel, bool>(nameof(IsFullScreen), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanDownload"/>.</summary>
    public static readonly DependencyProperty CanDownloadProperty = Property<LiteArtifactPanel, bool>(nameof(CanDownload), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanClose"/>.</summary>
    public static readonly DependencyProperty CanCloseProperty = Property<LiteArtifactPanel, bool>(nameof(CanClose), false, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty panel.</summary>
    public LiteArtifactPanel()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person picked another version. <see cref="Version"/> has the new value.</summary>
    public event EventHandler? VersionChanged;

    /// <summary>The person pressed Full screen. <see cref="IsFullScreen"/> has the new value; your app makes the room.</summary>
    public event EventHandler? IsFullScreenChanged;

    /// <summary>The person pressed Download.</summary>
    public event EventHandler? DownloadClick;

    /// <summary>The person pressed Close.</summary>
    public event EventHandler? CloseClick;

    /// <summary>The name of the work.</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>The kind of work, such as "Document" or "Web page".</summary>
    public string? Details { get => (string?)GetValue(DetailsProperty); set => SetValue(DetailsProperty, value); }

    /// <summary>An icon from Segoe Fluent Icons.</summary>
    public string Glyph { get => (string)GetValue(GlyphProperty); set => SetValue(GlyphProperty, value); }

    /// <summary>The finished work, as people will see it.</summary>
    public FrameworkElement? Preview { get => (FrameworkElement?)GetValue(PreviewProperty); set => SetValue(PreviewProperty, value); }

    /// <summary>Its source, for Copy. With both a preview and code, there is a switch between them.</summary>
    public string? Code { get => (string?)GetValue(CodeProperty); set => SetValue(CodeProperty, value); }

    /// <summary>Shows the code and not the preview.</summary>
    public bool ShowsCode { get => (bool)GetValue(ShowsCodeProperty); set => SetValue(ShowsCodeProperty, value); }

    /// <summary>Shows that the work is still coming in.</summary>
    public bool IsWriting { get => (bool)GetValue(IsWritingProperty); set => SetValue(IsWritingProperty, value); }

    /// <summary>The version on screen, from 0.</summary>
    public int Version { get => (int)GetValue(VersionProperty); set => SetValue(VersionProperty, value); }

    /// <summary>How many versions there are.</summary>
    public int Versions { get => (int)GetValue(VersionsProperty); set => SetValue(VersionsProperty, value); }

    /// <summary>Shows Full screen.</summary>
    public bool CanFullScreen { get => (bool)GetValue(CanFullScreenProperty); set => SetValue(CanFullScreenProperty, value); }

    /// <summary>The panel fills the window.</summary>
    public bool IsFullScreen { get => (bool)GetValue(IsFullScreenProperty); set => SetValue(IsFullScreenProperty, value); }

    /// <summary>Shows Download.</summary>
    public bool CanDownload { get => (bool)GetValue(CanDownloadProperty); set => SetValue(CanDownloadProperty, value); }

    /// <summary>Shows Close.</summary>
    public bool CanClose { get => (bool)GetValue(CanCloseProperty); set => SetValue(CanCloseProperty, value); }

    private void OnWritingChanged()
    {
        _kit.Changed();
        if (IsWriting) this.Announce(Kit.Words.Writing);
    }

    private void Update()
    {
        bool hasCode = !string.IsNullOrEmpty(Code), hasTools = hasCode || Versions > 1 || CanDownload;
        Content = _kit.Card(Kit.Rows("Auto,Auto,Auto,*", Header(), hasTools ? Tools(hasCode) : null, _kit.Line(), Body(hasCode)), 0);
    }

    private Grid Header()
    {
        string? details = IsWriting ? Kit.Words.Writing : Details;
        var title = Kit.Column(0, _kit.Heading(Title, oneLine: true), string.IsNullOrEmpty(details) ? null : _kit.Text(details, "ChatCaption", oneLine: true));
        title.VerticalAlignment = VerticalAlignment.Center;
        var buttons = Kit.Row(0,
            CanFullScreen ? _kit.IconButton(IsFullScreen ? "\uE73F" : "\uE740", IsFullScreen ? Kit.Words.ExitFullScreen : Kit.Words.FullScreen, ToggleFullScreen) : null,
            CanClose ? _kit.IconButton(Kit.Close, Kit.Words.Close, () => CloseClick?.Invoke(this, EventArgs.Empty)) : null);
        var header = Kit.Columns("Auto,*,Auto", 12, _kit.Tile(IsWriting ? null : Glyph, "LitePrimarySubtle", "LiteLink"), title, buttons);
        header.Padding = new Thickness(12, 8, 4, 8);
        return header;
    }

    private Grid Tools(bool hasCode)
    {
        SelectorBar? views = null;
        if (hasCode && Preview is not null)
        {
            views = _kit.Choices();
            views.VerticalAlignment = VerticalAlignment.Center;
            views.Items.Add(new SelectorBarItem { Text = Kit.Words.Preview, IsSelected = !ShowsCode });
            views.Items.Add(new SelectorBarItem { Text = Kit.Words.Code, IsSelected = ShowsCode });
            // Later, because the bar is built again and can't go away in the middle of its own event.
            views.SelectionChanged += (sender, _) =>
            {
                bool showsCode = sender.Items.IndexOf(sender.SelectedItem) == 1;
                DispatcherQueue.TryEnqueue(() => ShowsCode = showsCode);
            };
        }
        var versions = new LiteBranchSwitcher { Index = Version, Count = Versions, VerticalAlignment = VerticalAlignment.Center };
        versions.IndexChanged += (_, _) =>
        {
            Version = versions.Index;
            VersionChanged?.Invoke(this, EventArgs.Empty);
        };
        var tools = Kit.Columns("*,Auto", 8, views, Kit.Row(0, versions,
            hasCode ? _kit.Copy(() => Code ?? "") : null,
            CanDownload ? _kit.IconButton("\uE896", Kit.Words.Download, () => DownloadClick?.Invoke(this, EventArgs.Empty)) : null));
        tools.Padding = new Thickness(4, 0, 4, 4);
        return tools;
    }

    private FrameworkElement? Body(bool hasCode)
    {
        if (!hasCode || (Preview is not null && !ShowsCode)) return Preview is null ? null : _kit.Host(Preview);
        var code = _kit.Code(Code!);
        code.TextWrapping = TextWrapping.NoWrap;
        code.VerticalAlignment = VerticalAlignment.Top;
        code.Margin = new Thickness(16);
        return new ScrollViewer
        {
            HorizontalScrollMode = ScrollMode.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
            Background = _kit.Brush("LiteSurface"),
            CornerRadius = new CornerRadius(0, 0, 7, 7),
            Content = code,
        };
    }

    private void ToggleFullScreen()
    {
        IsFullScreen = !IsFullScreen;
        IsFullScreenChanged?.Invoke(this, EventArgs.Empty);
    }
}
