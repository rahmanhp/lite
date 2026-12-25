using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;

namespace LiteDS.Components;

/// <summary>
/// Emoji in groups, with a search by name. Put it in a Flyout. In a text field, people can also press the Windows key and the
/// period for the emoji of Windows itself.
/// </summary>
public sealed partial class LiteEmojiPicker : UserControl
{
    private static readonly Dictionary<string, string> Names = InputData.Emoji.SelectMany(group => Parts(group.Lines)).GroupBy(emoji => emoji.Emoji).ToDictionary(same => same.Key, same => same.First().Names);

    private readonly Kit _kit;
    private readonly TextBox _search = new();
    private readonly GridView _grid = new() { SelectionMode = ListViewSelectionMode.None, IsItemClickEnabled = true, Height = 240 };
    private readonly StackPanel _groups = new() { Orientation = Orientation.Horizontal, Spacing = 2 };
    private readonly TextBlock _title;
    private int _group;

    /// <summary>Creates it with the first group.</summary>
    public LiteEmojiPicker()
    {
        Width = 328;
        _kit = new Kit(this, Update);
        _title = _kit.Heading("", "ChatCaption");
        var item = new Style(typeof(GridViewItem));
        foreach (var (property, value) in new (DependencyProperty, object)[]
        {
            (WidthProperty, 36d), (HeightProperty, 36d), (MinWidthProperty, 0d), (MinHeightProperty, 0d), (FontSizeProperty, 20d),
            (MarginProperty, new Thickness(0, 0, 2, 2)), (PaddingProperty, new Thickness(0)), (HorizontalContentAlignmentProperty, HorizontalAlignment.Center),
        }) item.Setters.Add(new Setter(property, value));
        _grid.ItemContainerStyle = item;
        _grid.ContainerContentChanging += (_, e) =>
        {
            string name = NameOf((string)e.Item);
            AutomationProperties.SetName(e.ItemContainer, name);
            ToolTipService.SetToolTip(e.ItemContainer, name);
        };
        _grid.ItemClick += (_, e) => EmojiClick?.Invoke(this, (string)e.ClickedItem);
        _search.TextChanged += (_, _) => _kit.Update();
        Content = Kit.Column(8, _search, _groups, _title, _grid);
        _kit.Update();
    }

    /// <summary>The person chose an emoji.</summary>
    public event EventHandler<string>? EmojiClick;

    private static IEnumerable<(string Emoji, string Names)> Parts(string lines) =>
        lines.Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).Select(line => line.Split(' ', 2)).Select(parts => (parts[0], parts[1]));

    /// <summary>The emoji whose names have all the words, the best names first.</summary>
    internal static IReadOnlyList<string> Found(string query)
    {
        var words = InputRules.ForSearch(query).Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return [.. Names.Where(emoji => words.All(word => emoji.Value.Contains(word, StringComparison.Ordinal))).OrderBy(emoji => emoji.Value.StartsWith(words[0], StringComparison.Ordinal) ? 0 : 1).Select(emoji => emoji.Key)];
    }

    internal static string NameOf(string emoji) => Names.GetValueOrDefault(emoji, emoji).Split('|')[0];

    private void Update()
    {
        var words = LiteInputLabels.Current;
        _search.PlaceholderText = words.SearchEmoji;
        AutomationProperties.SetName(_search, words.SearchEmoji);
        bool isSearching = _search.Text.Trim().Length > 0;
        _groups.Children.Clear();
        for (int i = 0; i < InputData.Emoji.Length; i++)
        {
            int index = i;
            var (_, label, lines) = InputData.Emoji[i];
            var button = _kit.Button("", () =>
            {
                _group = index;
                _search.Text = "";
                _kit.Update();
            });
            button.Style = this.Find("ChatIconButton");
            button.Content = new TextBlock { Text = Parts(lines).First().Emoji, FontSize = 16 };
            button.Describe(label);
            if (!isSearching && i == _group)
            {
                button.Background = _kit.Brush("LitePrimarySubtle");
                AutomationProperties.SetItemStatus(button, "✓");
            }
            _groups.Children.Add(button);
        }
        var found = isSearching ? Found(_search.Text) : [.. Parts(InputData.Emoji[_group].Lines).Select(emoji => emoji.Emoji)];
        _title.Text = !isSearching ? InputData.Emoji[_group].Label : found.Count > 0 ? "" : words.NoEmoji;
        _title.Visibility = _title.Text.Length > 0 ? Visibility.Visible : Visibility.Collapsed;
        if (_grid.ItemsSource is not IReadOnlyList<string> shown || !shown.SequenceEqual(found)) _grid.ItemsSource = found;
    }
}
