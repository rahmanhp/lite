using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>An earlier version of a document.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Time">As people read it: "9:41 AM".</param>
/// <param name="Authors">Who changed it.</param>
/// <param name="Day">Versions with the same day sit under one heading.</param>
/// <param name="Name">A name someone gave it, such as "Sent to the client".</param>
/// <param name="Summary">What changed, in a few words.</param>
public sealed record LiteVersion(string Id, string Time, IReadOnlyList<LitePerson> Authors, string? Day = null, string? Name = null, string? Summary = null);

/// <summary>Earlier versions of a document: who changed it and when. People choose one to look at it, then bring it back.</summary>
public sealed partial class LiteVersionHistory : UserControl
{
    /// <summary>Identifies <see cref="Versions"/>.</summary>
    public static readonly DependencyProperty VersionsProperty = Property<LiteVersionHistory, IReadOnlyList<LiteVersion>>(nameof(Versions), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="SelectedId"/>.</summary>
    public static readonly DependencyProperty SelectedIdProperty = Property<LiteVersionHistory, string>(nameof(SelectedId), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanRestore"/>.</summary>
    public static readonly DependencyProperty CanRestoreProperty = Property<LiteVersionHistory, bool>(nameof(CanRestore), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private bool _isNamed;

    /// <summary>Creates an empty history.</summary>
    public LiteVersionHistory()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person chose another version. <see cref="SelectedId"/> has the new value.</summary>
    public event EventHandler? SelectedIdChanged;

    /// <summary>The person wants a version back.</summary>
    public event EventHandler<LiteVersion>? RestoreClick;

    /// <summary>The versions, newest first. The first one is the current version.</summary>
    public IReadOnlyList<LiteVersion> Versions { get => (IReadOnlyList<LiteVersion>)GetValue(VersionsProperty); set => SetValue(VersionsProperty, value); }

    /// <summary>The id of the version in view.</summary>
    public string? SelectedId { get => (string?)GetValue(SelectedIdProperty); set => SetValue(SelectedIdProperty, value); }

    /// <summary>Adds a button to the chosen version, unless it is the current one.</summary>
    public bool CanRestore { get => (bool)GetValue(CanRestoreProperty); set => SetValue(CanRestoreProperty, value); }

    private void Update()
    {
        var toggle = _kit.Keep(new ToggleSwitch { Header = DataKit.Words.OnlyNamed, IsOn = _isNamed, OnContent = "", OffContent = "" });
        toggle.Toggled += (_, _) =>
        {
            _isNamed = toggle.IsOn;
            DispatcherQueue.TryEnqueue(_kit.Update);
        };
        var head = Kit.Column(8, _kit.Heading(DataKit.Words.Versions), toggle);
        head.Padding = new Thickness(16, 12, 16, 8);
        var rows = new StackPanel { Padding = new Thickness(8) };
        var shown = Versions.Where(version => !_isNamed || version.Name is not null).ToList();
        if (shown.Count == 0) rows.Children.Add(new Border { Padding = new Thickness(8), Child = _kit.Text(DataKit.Words.NoNamedVersions, "ChatMuted") });
        for (int i = 0; i < shown.Count; i++)
        {
            if (shown[i].Day is { } day && (i == 0 || shown[i - 1].Day != day)) rows.Children.Add(LiteActivityFeed.DayHeading(_kit, day, i == 0));
            rows.Children.Add(Row(shown[i]));
        }
        Content = _kit.Card(Kit.Column(0, head, _kit.Line(), rows), 0);
    }

    private Border Row(LiteVersion version)
    {
        bool isChosen = version.Id == SelectedId, isCurrent = version == Versions[0];
        string details = string.Join(" · ", new[] { version.Name is null ? null : version.Time, version.Summary }.Where(part => !string.IsNullOrEmpty(part)));
        var words = Kit.Column(2, Kit.Row(8, _kit.Text(version.Name ?? version.Time, "ChatStrong", oneLine: true), isCurrent ? _kit.Tag(DataKit.Words.CurrentVersion, "LiteSuccess", "LiteSuccessSubtle") : null),
            details.Length == 0 ? null : _kit.Text(details, "ChatCaption"));
        foreach (var author in version.Authors) words.Children.Add(Kit.Row(6, _kit.Person(author, 20), _kit.Text(author.Name, "ChatCaption", oneLine: true)));
        string name = Kit.Join([version.Name ?? version.Time, isCurrent ? DataKit.Words.CurrentVersion : null, details, .. version.Authors.Select(author => author.Name)]);
        var open = _kit.RowButton(words, name, () =>
        {
            SelectedId = version.Id;
            SelectedIdChanged?.Invoke(this, EventArgs.Empty);
        });
        Button? restore = null;
        if (isChosen && !isCurrent && CanRestore)
        {
            restore = _kit.Button(DataKit.Words.RestoreVersion, () => RestoreClick?.Invoke(this, version));
            restore.Margin = new Thickness(8, 4, 8, 8);
        }
        return new Border { CornerRadius = new CornerRadius(8), Background = isChosen ? _kit.Brush("LitePrimarySubtle") : null, Child = Kit.Column(0, open, restore) };
    }
}
