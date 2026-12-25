using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using System.Threading.Tasks;
using System.Globalization;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>What the values of a <see cref="LiteFilterField"/> are.</summary>
public enum LiteFilterFieldType
{
    /// <summary>Words.</summary>
    Text,

    /// <summary>A number.</summary>
    Number,

    /// <summary>A day.</summary>
    Date,

    /// <summary>One of the options of the field.</summary>
    Select,
}

/// <summary>How a <see cref="LiteFilterRule"/> compares its field with its value.</summary>
public enum LiteFilterOperator
{
    /// <summary>The text has the value in it.</summary>
    Contains,

    /// <summary>The text does not have the value in it.</summary>
    NotContains,

    /// <summary>The same.</summary>
    Is,

    /// <summary>Not the same.</summary>
    IsNot,

    /// <summary>The same number.</summary>
    Equals,

    /// <summary>A larger number.</summary>
    More,

    /// <summary>A smaller number.</summary>
    Less,

    /// <summary>An earlier day.</summary>
    Before,

    /// <summary>A later day.</summary>
    After,

    /// <summary>Has no value.</summary>
    Empty,

    /// <summary>Has a value.</summary>
    NotEmpty,
}

/// <summary>Something people can filter by.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Label">What people read.</param>
/// <param name="Type">What its values are.</param>
public sealed record LiteFilterField(string Id, string Label, LiteFilterFieldType Type = LiteFilterFieldType.Text)
{
    /// <summary>The choices of a Select field.</summary>
    public IReadOnlyList<(string Id, string Label)> Options { get; init; } = [];

    /// <summary>The comparisons that fit this field.</summary>
    public IReadOnlyList<LiteFilterOperator> Operators =>
    [
        .. Type switch
        {
            LiteFilterFieldType.Number => new[] { LiteFilterOperator.Equals, LiteFilterOperator.More, LiteFilterOperator.Less },
            LiteFilterFieldType.Date => [LiteFilterOperator.Is, LiteFilterOperator.Before, LiteFilterOperator.After],
            LiteFilterFieldType.Select => [LiteFilterOperator.Is, LiteFilterOperator.IsNot],
            _ => [LiteFilterOperator.Contains, LiteFilterOperator.NotContains, LiteFilterOperator.Is, LiteFilterOperator.IsNot],
        }, LiteFilterOperator.Empty, LiteFilterOperator.NotEmpty,
    ];
}

/// <summary>A <see cref="LiteFilterRule"/> or a <see cref="LiteFilterGroup"/>.</summary>
/// <param name="Id">Your own name for it.</param>
public abstract record LiteFilterItem(string Id);

/// <summary>One condition.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Field">The id of its <see cref="LiteFilterField"/>.</param>
/// <param name="Comparison">How it compares.</param>
/// <param name="Value">Text for every type: a number as "500", a date as "2027-01-31", a choice as its id.</param>
public sealed record LiteFilterRule(string Id, string Field, LiteFilterOperator Comparison, string Value = "") : LiteFilterItem(Id)
{
    /// <summary>The rule for another field. It keeps its comparison when that one fits, and starts without a value.</summary>
    internal LiteFilterRule Moved(LiteFilterField next) =>
        this with { Field = next.Id, Comparison = next.Operators.Contains(Comparison) ? Comparison : next.Operators[0], Value = "" };
}

/// <summary>Conditions that all have to be true, or at least one of them.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="MatchesAll">True when all conditions have to fit, false when one is enough.</param>
public sealed record LiteFilterGroup(string Id, bool MatchesAll = true) : LiteFilterItem(Id)
{
    /// <summary>The conditions and groups.</summary>
    public IReadOnlyList<LiteFilterItem> Items { get; init; } = [];

    /// <summary>The group with another item in the place of one, or without it.</summary>
    internal LiteFilterGroup With(string id, LiteFilterItem? next) =>
        this with { Items = [.. Items.Where(item => item.Id != id || next is not null).Select(item => item.Id == id ? next! : item)] };
}

/// <summary>
/// People put a filter together: conditions, and groups of them. The value is plain data, so you can save it or send it to a
/// server.
/// </summary>
public sealed partial class LiteFilterBuilder : UserControl
{
    /// <summary>Identifies <see cref="Fields"/>.</summary>
    public static readonly DependencyProperty FieldsProperty = Property<LiteFilterBuilder, IReadOnlyList<LiteFilterField>>(nameof(Fields), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Filter"/>.</summary>
    public static readonly DependencyProperty FilterProperty = Property<LiteFilterBuilder, LiteFilterGroup>(nameof(Filter), new LiteFilterGroup("root"), c => c.Rebuild());

    /// <summary>Identifies <see cref="MaxDepth"/>.</summary>
    public static readonly DependencyProperty MaxDepthProperty = Property<LiteFilterBuilder, int>(nameof(MaxDepth), 2, c => c._kit.Changed());

    private const double Narrow = 600;
    private readonly Kit _kit;
    private bool _isNarrow, _isTyping;

    /// <summary>Creates it without conditions.</summary>
    public LiteFilterBuilder()
    {
        SizeChanged += (_, e) =>
        {
            if (e.NewSize.Width < Narrow == _isNarrow) return;
            _isNarrow = !_isNarrow;
            _kit?.Changed();
        };
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People changed the filter.</summary>
    public event EventHandler? FilterChanged;

    /// <summary>What people can filter by.</summary>
    public IReadOnlyList<LiteFilterField> Fields { get => (IReadOnlyList<LiteFilterField>)GetValue(FieldsProperty); set => SetValue(FieldsProperty, value); }

    /// <summary>The filter.</summary>
    public LiteFilterGroup Filter { get => (LiteFilterGroup)GetValue(FilterProperty); set => SetValue(FilterProperty, value); }

    /// <summary>How many groups fit in each other. 1 allows no groups inside the list.</summary>
    public int MaxDepth { get => (int)GetValue(MaxDepthProperty); set => SetValue(MaxDepthProperty, value); }

    private void Rebuild()
    {
        // While people type, the field they type in has to stay.
        if (!_isTyping) _kit.Changed();
    }

    private void Set(LiteFilterGroup filter, bool isTyping = false)
    {
        _isTyping = isTyping;
        Filter = filter;
        _isTyping = false;
        FilterChanged?.Invoke(this, EventArgs.Empty);
    }

    private LiteFilterRule NewRule() => new(Guid.NewGuid().ToString(), Fields[0].Id, Fields[0].Operators[0]);

    private void Update() => Content = Fields.Count == 0 ? null : Group(() => Filter, (next, typing) => Set(next, typing), 1, null);

    /// <summary>Groups ask for their value again when something changes, because what people typed did not build them again.</summary>
    private Border Group(Func<LiteFilterGroup> now, Action<LiteFilterGroup, bool> set, int depth, Action? remove)
    {
        var words = NavigationKit.Words;
        var group = now();
        var match = _kit.Keep(new ComboBox { ItemsSource = new[] { words.MatchAll, words.MatchAny }, SelectedIndex = group.MatchesAll ? 0 : 1 });
        AutomationProperties.SetName(match, words.Match);
        match.SelectionChanged += (_, _) => set(now() with { MatchesAll = match.SelectedIndex == 0 }, false);
        var all = Kit.Column(12, Kit.Columns("Auto,*,Auto", 8, _kit.Text(words.Match, "ChatMuted"), match, remove is null ? null : _kit.IconButton(Kit.Close, words.RemoveGroup, remove)));
        if (group.Items.Count == 0) all.Children.Add(_kit.Text(words.NoConditions, "ChatMuted"));
        for (int i = 0; i < group.Items.Count; i++)
        {
            string id = group.Items[i].Id;
            all.Children.Add(group.Items[i] is LiteFilterRule
                ? Rule(() => (LiteFilterRule)now().Items.First(item => item.Id == id), (next, typing) => set(now().With(id, next), typing), words.RemoveCondition(i + 1))
                : Group(() => (LiteFilterGroup)now().Items.First(item => item.Id == id), (next, typing) => set(now().With(id, next), typing), depth + 1, () => set(now().With(id, null), false)));
        }
        all.Children.Add(Kit.Row(4, Add(words.AddCondition, NewRule), depth >= MaxDepth ? null : Add(words.AddGroup, () => new LiteFilterGroup(Guid.NewGuid().ToString(), false) { Items = [NewRule()] })));
        var card = _kit.Card(all);
        if (depth % 2 == 0) card.Background = _kit.Brush("LiteSurface");
        return card;

        Button Add(string name, Func<LiteFilterItem> item)
        {
            var button = _kit.Button(name, () => set(now() with { Items = [.. now().Items, item()] }, false), "SubtleButtonStyle");
            button.Content = Kit.Row(8, _kit.Icon("\uE710", "LiteLink", 12), _kit.Text(name, color: "LiteLink", oneLine: true));
            AutomationProperties.SetName(button, name);
            return button;
        }
    }

    private FrameworkElement Rule(Func<LiteFilterRule> now, Action<LiteFilterRule?, bool> set, string removeName)
    {
        var words = NavigationKit.Words;
        var rule = now();
        var field = Fields.FirstOrDefault(item => item.Id == rule.Field) ?? Fields[0];
        var operators = field.Operators;
        var pickField = Pick(words.Field, Fields.Select(item => item.Label), Fields.ToList().IndexOf(field), i => set(now().Moved(Fields[i]), false));
        var pickOperator = Pick(words.Rule, operators.Select(words.Comparison), operators.ToList().IndexOf(rule.Comparison), i => set(now() with { Comparison = operators[i] }, false));
        var value = rule.Comparison is LiteFilterOperator.Empty or LiteFilterOperator.NotEmpty ? null : Value(field, now, (next, typing) => set(next, typing));
        var remove = _kit.IconButton(Kit.Close, removeName, () => set(null, false));
        if (!_isNarrow) return Kit.Columns("*,*,*,Auto", 8, pickField, pickOperator, value, remove);
        remove.VerticalAlignment = VerticalAlignment.Top;
        return Kit.Columns("*,Auto", 8, Kit.Column(8, Kit.Columns("*,*", 8, pickField, pickOperator), value), remove);
    }

    private FrameworkElement Value(LiteFilterField field, Func<LiteFilterRule> now, Action<LiteFilterRule, bool> set)
    {
        var words = NavigationKit.Words;
        string value = now().Value;
        switch (field.Type)
        {
            case LiteFilterFieldType.Select:
                return Pick(words.Value, field.Options.Select(option => option.Label), field.Options.ToList().FindIndex(option => option.Id == value), i => set(now() with { Value = field.Options[i].Id }, true));
            case LiteFilterFieldType.Date:
                var day = _kit.Keep(new CalendarDatePicker { PlaceholderText = words.ChooseDate, HorizontalAlignment = HorizontalAlignment.Stretch });
                if (DateTime.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)) day.Date = new DateTimeOffset(date);
                day.DateChanged += (_, e) => set(now() with { Value = e.NewDate?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) ?? "" }, true);
                return Kit.Say(day, words.Value);
            default:
                var text = _kit.Keep(new TextBox { Text = value });
                if (field.Type == LiteFilterFieldType.Number) text.InputScope = new InputScope { Names = { new InputScopeName(InputScopeNameValue.Number) } };
                text.TextChanged += (_, _) =>
                {
                    if (text.Text != now().Value) set(now() with { Value = text.Text }, true);
                };
                return Kit.Say(text, words.Value);
        }
    }

    private ComboBox Pick(string name, IEnumerable<string> options, int chosen, Action<int> pick)
    {
        var box = _kit.Keep(new ComboBox { ItemsSource = options.ToList(), SelectedIndex = chosen, PlaceholderText = NavigationKit.Words.Choose, HorizontalAlignment = HorizontalAlignment.Stretch });
        box.SelectionChanged += (_, _) =>
        {
            if (box.SelectedIndex >= 0) pick(box.SelectedIndex);
        };
        return Kit.Say(box, name);
    }
}
