using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Something to move between the lists of <see cref="LiteTransferList"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Label">What people read.</param>
/// <param name="Details">A few words at the end of the row.</param>
/// <param name="IsEnabled">False keeps it where it is.</param>
public sealed record LiteTransferItem(string Id, string Label, string? Details = null, bool IsEnabled = true);

/// <summary>
/// Two lists: what there is and what was chosen. They stand side by side, and above each other when there is no room. Check
/// items and move them with the buttons between the lists.
/// </summary>
public sealed partial class LiteTransferList : UserControl
{
    /// <summary>Identifies <see cref="Items"/>.</summary>
    public static readonly DependencyProperty ItemsProperty = Property<LiteTransferList, IReadOnlyList<LiteTransferItem>>(nameof(Items), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="ChosenIds"/>.</summary>
    public static readonly DependencyProperty ChosenIdsProperty = Property<LiteTransferList, IReadOnlyList<string>>(nameof(ChosenIds), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="AvailableTitle"/>.</summary>
    public static readonly DependencyProperty AvailableTitleProperty = Property<LiteTransferList, string>(nameof(AvailableTitle), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="ChosenTitle"/>.</summary>
    public static readonly DependencyProperty ChosenTitleProperty = Property<LiteTransferList, string>(nameof(ChosenTitle), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsSearchable"/>.</summary>
    public static readonly DependencyProperty IsSearchableProperty = Property<LiteTransferList, bool>(nameof(IsSearchable), true, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly HashSet<string> _picked = [];
    private readonly Pane _from;
    private readonly Pane _to;
    private readonly StackPanel _buttons = new() { Spacing = 8, HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center };
    private readonly Grid _grid = new() { ColumnSpacing = 12, RowSpacing = 12 };
    private bool _isWide = true;

    /// <summary>Creates two empty lists.</summary>
    public LiteTransferList()
    {
        _kit = new Kit(this, Update);
        _from = new Pane(this);
        _to = new Pane(this);
        _grid.Children.Add(_from.Card);
        _grid.Children.Add(_buttons);
        _grid.Children.Add(_to.Card);
        Content = _grid;
        SizeChanged += (_, e) =>
        {
            if (e.NewSize.Width >= 480 == _isWide) return;
            _isWide = !_isWide;
            _kit.Update();
        };
        _kit.Update();
    }

    /// <summary>The person moved items. <see cref="ChosenIds"/> has the new list.</summary>
    public event EventHandler? ChosenIdsChanged;

    /// <summary>Everything in both lists.</summary>
    public IReadOnlyList<LiteTransferItem> Items { get => (IReadOnlyList<LiteTransferItem>)GetValue(ItemsProperty); set => SetValue(ItemsProperty, value); }

    /// <summary>The ids in the second list, in their order.</summary>
    public IReadOnlyList<string> ChosenIds { get => (IReadOnlyList<string>)GetValue(ChosenIdsProperty); set => SetValue(ChosenIdsProperty, value); }

    /// <summary>The title of the first list.</summary>
    public string AvailableTitle { get => (string)GetValue(AvailableTitleProperty); set => SetValue(AvailableTitleProperty, value); }

    /// <summary>The title of the second list.</summary>
    public string ChosenTitle { get => (string)GetValue(ChosenTitleProperty); set => SetValue(ChosenTitleProperty, value); }

    /// <summary>Shows a search above each list.</summary>
    public bool IsSearchable { get => (bool)GetValue(IsSearchableProperty); set => SetValue(IsSearchableProperty, value); }

    private void Move(IReadOnlyList<string> ids, bool isChosen)
    {
        _picked.ExceptWith(ids);
        ChosenIds = isChosen ? [.. ChosenIds, .. ids] : [.. ChosenIds.Where(id => !ids.Contains(id))];
        ChosenIdsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Update()
    {
        var words = LiteInputLabels.Current;
        string from = AvailableTitle.Length > 0 ? AvailableTitle : words.Available, to = ChosenTitle.Length > 0 ? ChosenTitle : words.Chosen;
        _from.Show(from, [.. Items.Where(item => !ChosenIds.Contains(item.Id))]);
        _to.Show(to, [.. ChosenIds.Select(id => Items.FirstOrDefault(item => item.Id == id)).OfType<LiteTransferItem>()]);

        _grid.ColumnDefinitions.Clear();
        _grid.RowDefinitions.Clear();
        for (int i = 0; i < 3; i++)
        {
            if (_isWide) _grid.ColumnDefinitions.Add(new ColumnDefinition { Width = i == 1 ? GridLength.Auto : new GridLength(1, GridUnitType.Star) });
            else _grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            Grid.SetColumn((FrameworkElement)_grid.Children[i], _isWide ? i : 0);
            Grid.SetRow((FrameworkElement)_grid.Children[i], _isWide ? 0 : i);
        }
        _buttons.Orientation = _isWide ? Orientation.Vertical : Orientation.Horizontal;
        ShowButtons(words, from, to);
    }

    private void ShowButtons(LiteInputLabels words, string from, string to)
    {
        var left = _from.Free;
        var right = _to.Free;
        _buttons.Children.Clear();
        _buttons.Children.Add(Button("\uE76C", words.MoveSelected(to), [.. left.Where(_picked.Contains)], true));
        _buttons.Children.Add(Button("\uE893", words.MoveAll(to), left, true));
        _buttons.Children.Add(Button("\uE76B", words.MoveSelected(from), [.. right.Where(_picked.Contains)], false));
        _buttons.Children.Add(Button("\uE892", words.MoveAll(from), right, false));
    }

    private Button Button(string glyph, string name, IReadOnlyList<string> ids, bool isChosen)
    {
        var button = _kit.IconButton(glyph, name, () => Move(ids, isChosen), ids.Count > 0);
        // The arrows point down and up when the lists are above each other.
        if (!_isWide) ((FontIcon)button.Content).RenderTransform = new Microsoft.UI.Xaml.Media.RotateTransform { Angle = 90, CenterX = 7, CenterY = 7 };
        return button;
    }

    /// <summary>One list with its title, its count and its search.</summary>
    private sealed class Pane
    {
        private readonly LiteTransferList _owner;
        private readonly TextBlock _title;
        private readonly TextBlock _count;
        private readonly TextBlock _none;
        private readonly TextBox _search = new();
        private readonly ListView _list = new() { SelectionMode = ListViewSelectionMode.Multiple, Height = 200 };
        private IReadOnlyList<LiteTransferItem> _items = [];
        private bool _isFilling;

        public Pane(LiteTransferList owner)
        {
            _owner = owner;
            var kit = owner._kit;
            _title = kit.Heading("", oneLine: true);
            _count = kit.Text("", "ChatCaption");
            _none = kit.Text("", "ChatMuted");
            _none.HorizontalAlignment = HorizontalAlignment.Center;
            _search.TextChanged += (_, _) => Fill();
            _list.SelectionChanged += (_, e) =>
            {
                if (_isFilling) return;
                foreach (ListViewItem row in e.AddedItems.Cast<ListViewItem>()) owner._picked.Add((string)row.Tag);
                foreach (ListViewItem row in e.RemovedItems.Cast<ListViewItem>()) owner._picked.Remove((string)row.Tag);
                owner._kit.Update();
            };
            Card = kit.Card(Kit.Column(8, Kit.Columns("*,Auto", 8, _title, _count), _search, new Grid { Children = { _list, _none } }));
        }

        public Border Card { get; }

        /// <summary>The ids that can move.</summary>
        public IReadOnlyList<string> Free => [.. _items.Where(item => item.IsEnabled).Select(item => item.Id)];

        public void Show(string title, IReadOnlyList<LiteTransferItem> items)
        {
            var words = LiteInputLabels.Current;
            _title.Text = title;
            _count.Text = words.SelectedOf(items.Count(item => _owner._picked.Contains(item.Id)), items.Count);
            _search.Visibility = Shown(_owner.IsSearchable);
            _search.PlaceholderText = words.SearchIn(title);
            AutomationProperties.SetName(_search, _search.PlaceholderText);
            AutomationProperties.SetName(_list, title);
            if (_items.SequenceEqual(items)) return;
            _items = items;
            Fill();
        }

        private void Fill()
        {
            string words = InputRules.ForSearch(_search.Text);
            var rows = _items.Where(item => InputRules.ForSearch($"{item.Label} {item.Details}").Contains(words, StringComparison.Ordinal)).ToList();
            _isFilling = true;
            _list.Items.Clear();
            foreach (var item in rows)
            {
                var row = new ListViewItem
                {
                    Tag = item.Id,
                    IsEnabled = item.IsEnabled,
                    HorizontalContentAlignment = HorizontalAlignment.Stretch,
                    Content = Kit.Columns("*,Auto", 8, _owner._kit.Text(item.Label, oneLine: true), string.IsNullOrEmpty(item.Details) ? null : _owner._kit.Text(item.Details, "ChatCaption")),
                };
                AutomationProperties.SetName(row, Kit.Join(item.Label, item.Details));
                _list.Items.Add(row);
                if (_owner._picked.Contains(item.Id)) _list.SelectedItems.Add(row);
            }
            _isFilling = false;
            _none.Text = rows.Count > 0 ? "" : _items.Count > 0 ? LiteInputLabels.Current.NothingFound : LiteInputLabels.Current.NothingHere;
        }
    }
}
