using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>People to assign, invite or share with. Type a name and choose from the list; everybody chosen becomes a chip.</summary>
public sealed partial class LitePeoplePicker : LiteInputField
{
    /// <summary>Identifies <see cref="People"/>.</summary>
    public static readonly DependencyProperty PeopleProperty = Property<LitePeoplePicker, IReadOnlyList<LitePerson>>(nameof(People), [], c => c.OnPeopleChanged());

    /// <summary>Identifies <see cref="Selection"/>.</summary>
    public static readonly DependencyProperty SelectionProperty = Property<LitePeoplePicker, IReadOnlyList<LitePerson>>(nameof(Selection), [], c => c.OnSelectionChanged());

    /// <summary>Identifies <see cref="MaxCount"/>.</summary>
    public static readonly DependencyProperty MaxCountProperty = Property<LitePeoplePicker, int>(nameof(MaxCount), int.MaxValue, c => c.Parts.Changed());

    private readonly ChipBox _field;
    private readonly Suggestions _list;

    /// <summary>Creates a field without people.</summary>
    public LitePeoplePicker()
    {
        _field = new ChipBox(this, Parts, () => Selection = [.. Selection.SkipLast(1)]);
        _list = new Suggestions(this, Parts, _field.Root);
        _field.Box.TextChanged += (_, _) =>
        {
            if (_field.Box.FocusState == FocusState.Unfocused) return;
            Search?.Invoke(this, _field.Box.Text);
            Suggest();
        };
        _field.Box.GotFocus += (_, _) => Suggest();
        _field.Box.LostFocus += (_, _) => _list.Close();
        _field.Box.PreviewKeyDown += (_, e) =>
        {
            // Tab goes on to the next field, as in every form.
            if (e.Key != Windows.System.VirtualKey.Tab && _list.Use(e.Key)) e.Handled = true;
        };
        Start(_field.Root);
    }

    /// <summary>The person added or removed somebody. <see cref="Selection"/> has the new list.</summary>
    public event EventHandler? SelectionChanged;

    /// <summary>What people type, to load others from a server. Set the result as <see cref="People"/>.</summary>
    public event EventHandler<string>? Search;

    /// <summary>Everybody to choose from.</summary>
    public IReadOnlyList<LitePerson> People { get => (IReadOnlyList<LitePerson>)GetValue(PeopleProperty); set => SetValue(PeopleProperty, value); }

    /// <summary>Everybody chosen, in their order.</summary>
    public IReadOnlyList<LitePerson> Selection { get => (IReadOnlyList<LitePerson>)GetValue(SelectionProperty); set => SetValue(SelectionProperty, value); }

    /// <summary>The most people to choose. With 1, a new choice replaces the old one.</summary>
    public int MaxCount { get => (int)GetValue(MaxCountProperty); set => SetValue(MaxCountProperty, value); }

    private void OnPeopleChanged()
    {
        if (_list.IsOpen) Suggest();
    }

    private void OnSelectionChanged()
    {
        Parts.Changed();
        SelectionChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Suggest() => _list.Show(InputRules.Found(_field.Box.Text, People)
        .Where(person => Selection.All(other => other.Id != person.Id))
        .Select(person => ((UIElement)PersonRow(Parts, person), Kit.Join(person.Name, person.Details), (Action)(() => Pick(person)))));

    internal static Grid PersonRow(Kit kit, LitePerson person) => Kit.Columns("Auto,*", 8, kit.Person(person, 28), kit.Lines(person.Name, person.Details, "ChatText"));

    private void Pick(LitePerson person)
    {
        _field.Box.Text = "";
        if (MaxCount == 1) Selection = [person];
        else if (Selection.Count < MaxCount) Selection = [.. Selection, person];
        if (Selection.Count >= MaxCount) _list.Close();
        else Suggest();
    }

    private protected override void Refresh()
    {
        Mark(_field.Box);
        _field.Box.PlaceholderText = Selection.Count == 0 ? PlaceholderText : "";
        _field.Show(Selection.Select(person => _field.Chip(person.Name, () => Selection = [.. Selection.Where(other => other.Id != person.Id)], Parts.Person(person, 20))));
    }
}
