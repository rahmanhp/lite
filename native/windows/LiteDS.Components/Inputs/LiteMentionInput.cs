using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Text in which people can name others. An @ opens a list of people that gets shorter while they type.</summary>
public sealed partial class LiteMentionInput : LiteInputField
{
    /// <summary>Identifies <see cref="Text"/>.</summary>
    public static readonly DependencyProperty TextProperty = Property<LiteMentionInput, string>(nameof(Text), "", c => c.OnTextChanged());

    /// <summary>Identifies <see cref="People"/>.</summary>
    public static readonly DependencyProperty PeopleProperty = Property<LiteMentionInput, IReadOnlyList<LitePerson>>(nameof(People), [], c => c.OnPeopleChanged());

    private readonly TextBox _box = new() { AcceptsReturn = true, TextWrapping = TextWrapping.Wrap, MinHeight = 80, MaxHeight = 240 };
    private readonly Suggestions _list;
    private string? _query;

    /// <summary>Creates an empty field.</summary>
    public LiteMentionInput()
    {
        _list = new Suggestions(this, Parts, _box);
        _box.TextChanged += (_, _) =>
        {
            Text = _box.Text.Replace('\r', '\n');
            if (_box.FocusState != FocusState.Unfocused) Suggest();
        };
        _box.SelectionChanged += (_, _) =>
        {
            // Moving the caret closes the list, but only typing opens it.
            if (_list.IsOpen && InputRules.MentionBefore(_box.Text, _box.SelectionStart) is null) _list.Close();
        };
        _box.LostFocus += (_, _) => _list.Close();
        _box.PreviewKeyDown += (_, e) => e.Handled = _list.Use(e.Key);
        Start(_box);
    }

    /// <summary>The person typed. <see cref="Text"/> has the new text.</summary>
    public event EventHandler? TextChanged;

    /// <summary>What people type after the @, to load others from a server. Set the result as <see cref="People"/>.</summary>
    public event EventHandler<string>? Search;

    /// <summary>The text, with each name after its @.</summary>
    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }

    /// <summary>Everybody people can name.</summary>
    public IReadOnlyList<LitePerson> People { get => (IReadOnlyList<LitePerson>)GetValue(PeopleProperty); set => SetValue(PeopleProperty, value); }

    /// <summary>The ids of the people whose names are in the text.</summary>
    public IReadOnlyList<string> Mentions => InputRules.Mentions(Text, People);

    private void OnTextChanged()
    {
        if (_box.Text.Replace('\r', '\n') != Text) _box.Text = Text;
        TextChanged?.Invoke(this, EventArgs.Empty);
    }

    private void OnPeopleChanged()
    {
        if (_query is not null) Suggest();
    }

    private void Suggest()
    {
        string? word = _box.SelectionLength == 0 ? InputRules.MentionBefore(_box.Text, _box.SelectionStart) : null;
        bool isNew = word != _query;
        _query = word;
        if (word is null)
        {
            _list.Close();
            return;
        }
        if (isNew) Search?.Invoke(this, word);
        _list.Show(InputRules.Found(word, People).Select(person =>
            ((UIElement)LitePeoplePicker.PersonRow(Parts, person), Kit.Join(person.Name, person.Details), (Action)(() => Insert(person, word)))));
    }

    private void Insert(LitePerson person, string word)
    {
        int start = Math.Max(0, _box.SelectionStart - word.Length - 1);
        _box.Select(start, word.Length + 1);
        _box.SelectedText = $"@{person.Name} ";
        _box.Select(start + person.Name.Length + 2, 0);
        _query = null;
        _list.Close();
    }

    private protected override void Refresh()
    {
        Mark(_box);
        _box.PlaceholderText = PlaceholderText;
    }
}
