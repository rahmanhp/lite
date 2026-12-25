using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Windows.System;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// Several short values in one field. Enter or a comma adds what was typed, a pasted list becomes many tags, and Backspace in
/// the empty field removes the last one.
/// </summary>
public sealed partial class LiteTagInput : LiteInputField
{
    /// <summary>Identifies <see cref="Tags"/>.</summary>
    public static readonly DependencyProperty TagsProperty = Property<LiteTagInput, IReadOnlyList<string>>(nameof(Tags), [], c => c.OnTagsChanged());

    /// <summary>Identifies <see cref="MaxCount"/>.</summary>
    public static readonly DependencyProperty MaxCountProperty = Property<LiteTagInput, int>(nameof(MaxCount), int.MaxValue, c => c.Parts.Changed());

    private readonly ChipBox _field;

    /// <summary>Creates a field without tags.</summary>
    public LiteTagInput()
    {
        _field = new ChipBox(this, Parts, () => Tags = [.. Tags.SkipLast(1)]);
        _field.Box.TextChanged += (_, _) =>
        {
            if (InputRules.HasSeparator(_field.Box.Text)) Add();
            else if (Note is not null && _field.Box.Text.Length > 0) Say(null);
        };
        _field.Box.AcceptsReturn = true; // Keeps the lines of a pasted list.
        _field.Box.LostFocus += (_, _) => Add();
        _field.Box.PreviewKeyDown += (_, e) =>
        {
            if (e.Key != VirtualKey.Enter) return;
            Add();
            e.Handled = true;
        };
        Start(_field.Root);
    }

    /// <summary>The person added or removed a tag. <see cref="Tags"/> has the new list.</summary>
    public event EventHandler? TagsChanged;

    /// <summary>The values in their order.</summary>
    public IReadOnlyList<string> Tags { get => (IReadOnlyList<string>)GetValue(TagsProperty); set => SetValue(TagsProperty, value); }

    /// <summary>The most tags the field takes.</summary>
    public int MaxCount { get => (int)GetValue(MaxCountProperty); set => SetValue(MaxCountProperty, value); }

    /// <summary>Tags for which this is false are shown as errors.</summary>
    public Func<string, bool> IsValid { get; set; } = _ => true;

    private void OnTagsChanged()
    {
        Parts.Changed();
        TagsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Say(string? note)
    {
        Note = note;
        Parts.Update();
        if (note is not null) this.Announce(note);
    }

    private void Add()
    {
        string typed = _field.Box.Text;
        if (typed.Length == 0) return;
        _field.Box.Text = "";
        var (tags, twice) = InputRules.Adding(typed, Tags, MaxCount);
        if (tags.Count > Tags.Count) Tags = tags;
        Say(twice is null ? null : Words.AlreadyThere(twice));
    }

    private protected override void Refresh()
    {
        Mark(_field.Box);
        _field.Box.PlaceholderText = Tags.Count == 0 ? PlaceholderText : "";
        _field.Show(Tags.Select(tag => _field.Chip(tag, () => Tags = [.. Tags.Where(other => other != tag)], isInvalid: !IsValid(tag))));
    }
}
