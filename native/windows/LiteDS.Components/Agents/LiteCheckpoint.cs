using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// A saved point in a conversation: a line across the page with a name, a time and Restore. Restore asks once in the same
/// place, because it takes later work away.
/// </summary>
public sealed partial class LiteCheckpoint : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteCheckpoint, string>(nameof(Title), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Details"/>.</summary>
    public static readonly DependencyProperty DetailsProperty = Property<LiteCheckpoint, string>(nameof(Details), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Warning"/>.</summary>
    public static readonly DependencyProperty WarningProperty = Property<LiteCheckpoint, string>(nameof(Warning), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanRestore"/>.</summary>
    public static readonly DependencyProperty CanRestoreProperty = Property<LiteCheckpoint, bool>(nameof(CanRestore), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsRestored"/>.</summary>
    public static readonly DependencyProperty IsRestoredProperty = Property<LiteCheckpoint, bool>(nameof(IsRestored), false, c => c.OnRestoredChanged());

    private readonly Kit _kit;
    private bool _isAsking;

    /// <summary>Creates a checkpoint without a name.</summary>
    public LiteCheckpoint()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person wants to go back to this point, and said yes to the question.</summary>
    public event EventHandler? RestoreClick;

    /// <summary>The name of this point.</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>When it was saved, such as "9:41".</summary>
    public string? Details { get => (string?)GetValue(DetailsProperty); set => SetValue(DetailsProperty, value); }

    /// <summary>What goes away, such as "The 3 messages after this are deleted."</summary>
    public string? Warning { get => (string?)GetValue(WarningProperty); set => SetValue(WarningProperty, value); }

    /// <summary>Shows Restore.</summary>
    public bool CanRestore { get => (bool)GetValue(CanRestoreProperty); set => SetValue(CanRestoreProperty, value); }

    /// <summary>This is where the conversation is now, after going back to it.</summary>
    public bool IsRestored { get => (bool)GetValue(IsRestoredProperty); set => SetValue(IsRestoredProperty, value); }

    private void OnRestoredChanged()
    {
        _kit.Changed();
        if (IsRestored) this.Announce(Kit.Words.Restored);
    }

    private void Update()
    {
        bool isAsking = _isAsking && CanRestore && !IsRestored;
        UIElement? action = null;
        if (IsRestored)
        {
            var word = _kit.Text(Kit.Words.Restored, "ChatCaption", "LiteLink");
            word.FontWeight = Microsoft.UI.Text.FontWeights.SemiBold;
            action = _kit.Pill(word, "LitePrimarySubtle");
        }
        else if (CanRestore && !isAsking)
        {
            action = _kit.Button(Kit.Words.Restore, () => Ask(true), "SubtleButtonStyle");
        }
        var name = _kit.Text(Title, "ChatCaption", "LiteFg", oneLine: true);
        name.FontWeight = Microsoft.UI.Text.FontWeights.SemiBold;
        var middle = Kit.Row(8, _kit.Icon("\uE8A4", IsRestored ? "LiteLink" : "LiteFgMuted", 14), name, _kit.Text(Details, "ChatCaption"), action);
        var line = Kit.Columns("*,Auto,*", 12, Side(), middle, Side());
        line.MinHeight = 32;
        Content = Kit.Column(8, line, isAsking ? Question() : null);
    }

    private Border Side()
    {
        var side = _kit.Line();
        side.MinWidth = 16;
        side.VerticalAlignment = VerticalAlignment.Center;
        return side;
    }

    private Border Question()
    {
        var buttons = Kit.Row(8,
            _kit.Button(Kit.Words.Cancel, () => Ask(false)),
            _kit.Button(Kit.Words.GoBack, () =>
            {
                Ask(false);
                RestoreClick?.Invoke(this, EventArgs.Empty);
            }, "AccentButtonStyle"));
        buttons.HorizontalAlignment = HorizontalAlignment.Right;
        return _kit.Card(Kit.Column(12,
            Kit.Column(0, _kit.Heading(Kit.Words.RestoreQuestion), string.IsNullOrEmpty(Warning) ? null : _kit.Text(Warning, "ChatCaption")),
            buttons));
    }

    private void Ask(bool isAsking)
    {
        _isAsking = isAsking;
        _kit.Update();
        if (isAsking) this.Announce($"{Kit.Words.RestoreQuestion} {Warning}");
    }
}
