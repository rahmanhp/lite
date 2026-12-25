using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text.Json;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Shapes;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// JSON that people can read: colors, branches that open and close, and a button that copies it. Long branches show their
/// first items, and more on request.
/// </summary>
public sealed partial class LiteJsonViewer : UserControl
{
    /// <summary>Identifies <see cref="Json"/>.</summary>
    public static readonly DependencyProperty JsonProperty = Property<LiteJsonViewer, string>(nameof(Json), "", c => c.Read());

    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LiteJsonViewer, string>(nameof(Title), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="OpenLevels"/>.</summary>
    public static readonly DependencyProperty OpenLevelsProperty = Property<LiteJsonViewer, int>(nameof(OpenLevels), 2, c => c._kit.Changed());

    /// <summary>Identifies <see cref="PageSize"/>.</summary>
    public static readonly DependencyProperty PageSizeProperty = Property<LiteJsonViewer, int>(nameof(PageSize), 50, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly Dictionary<string, bool> _open = [];
    private readonly Dictionary<string, int> _shown = [];
    private JsonElement? _value;

    /// <summary>Creates an empty viewer.</summary>
    public LiteJsonViewer()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The JSON as text. Text that is not JSON is shown as it is.</summary>
    public string Json { get => (string)GetValue(JsonProperty); set => SetValue(JsonProperty, value); }

    /// <summary>The name of the file or answer. "JSON" when it is empty.</summary>
    public string? Title { get => (string?)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>How many levels are open at the start.</summary>
    public int OpenLevels { get => (int)GetValue(OpenLevelsProperty); set => SetValue(OpenLevelsProperty, value); }

    /// <summary>How many items of a branch show at once.</summary>
    public int PageSize { get => (int)GetValue(PageSizeProperty); set => SetValue(PageSizeProperty, value); }

    private void Read()
    {
        _open.Clear();
        _shown.Clear();
        try
        {
            using var document = JsonDocument.Parse(Json);
            _value = document.RootElement.Clone();
        }
        catch (JsonException)
        {
            _value = null;
        }
        _kit.Changed();
    }

    /// <summary>The branches, each with its path.</summary>
    internal static IEnumerable<(string Path, int Level)> Branches(JsonElement value, string path = "", int level = 0)
    {
        if (value.ValueKind is not (JsonValueKind.Object or JsonValueKind.Array)) yield break;
        yield return (path, level);
        foreach (var (key, child) in Children(value))
        {
            foreach (var branch in Branches(child, $"{path}/{key}", level + 1)) yield return branch;
        }
    }

    private static IEnumerable<(string Key, JsonElement Value)> Children(JsonElement value) => value.ValueKind switch
    {
        JsonValueKind.Object => value.EnumerateObject().Select(pair => (pair.Name, pair.Value)),
        JsonValueKind.Array => value.EnumerateArray().Select((item, i) => (i.ToString(CultureInfo.InvariantCulture), item)),
        _ => [],
    };

    private bool IsOpen(string path, int level) => _open.GetValueOrDefault(path, level < OpenLevels);

    private void Update()
    {
        var branches = _value is { } root ? Branches(root).ToList() : [];
        bool isAllOpen = branches.All(branch => IsOpen(branch.Path, branch.Level));
        var all = branches.Count < 2 ? null : _kit.IconButton(isAllOpen ? "\uE73F" : "\uE740", isAllOpen ? DataKit.Words.CloseAll : DataKit.Words.OpenAll, () =>
        {
            foreach (var (path, _) in branches) _open[path] = !isAllOpen;
            _kit.Update();
        });
        var header = Kit.Columns("*,Auto,Auto", 4, _kit.Heading(string.IsNullOrEmpty(Title) ? DataKit.Words.Json : Title), all, _kit.Copy(() => Json));
        header.Padding = new Thickness(12, 6, 6, 6);
        var rows = new StackPanel { Padding = new Thickness(12, 8, 12, 8) };
        if (_value is { } value) Add(rows, null, value, "", 0, true);
        else rows.Children.Add(_kit.Code(Json));
        var scroll = new ScrollViewer
        {
            Content = rows,
            HorizontalScrollMode = ScrollMode.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
            VerticalScrollMode = ScrollMode.Auto,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
        };
        Content = _kit.Card(Kit.Rows("Auto,Auto,*", header, _kit.Line(), scroll), 0);
    }

    private void Add(StackPanel rows, string? key, JsonElement value, string path, int depth, bool isLast)
    {
        string comma = isLast ? "" : ",";
        bool isObject = value.ValueKind == JsonValueKind.Object, isBranch = isObject || value.ValueKind == JsonValueKind.Array;
        var line = _kit.Code("");
        line.TextWrapping = TextWrapping.NoWrap;
        void Say(string text, string? color = null) => line.Inlines.Add(_kit.Run(text, color));
        if (key is not null)
        {
            Say(JsonSerializer.Serialize(key, Plain), "LiteLink");
            Say(": ");
        }
        if (!isBranch)
        {
            Say(value.GetRawText(), value.ValueKind switch { JsonValueKind.String => "LiteSuccess", JsonValueKind.Number => "LiteWarning", _ => "LiteInfo" });
            Say(comma);
            line.Margin = new Thickness(depth * 16 + 20, 2, 0, 2);
            rows.Children.Add(line);
            return;
        }
        var children = Children(value).ToList();
        string start = isObject ? "{" : "[", end = isObject ? "}" : "]", count = isObject ? DataKit.Words.Keys(children.Count) : DataKit.Words.Items(children.Count);
        if (children.Count == 0)
        {
            Say(start + end + comma);
            line.Margin = new Thickness(depth * 16 + 20, 2, 0, 2);
            rows.Children.Add(line);
            return;
        }
        bool isOpen = IsOpen(path, depth);
        Say(isOpen ? start : start + "…" + end + comma);
        if (!isOpen) Say("  " + count, "LiteFgMuted");
        line.IsTextSelectionEnabled = false;
        var button = _kit.Disclosure(Kit.Row(4, _kit.Icon(isOpen ? "\uE70D" : "\uE76C", size: 10), line), Kit.Join(key ?? Title ?? DataKit.Words.Json, count), isOpen, () =>
        {
            _open[path] = !isOpen;
            _kit.Update();
        }, 0);
        button.Padding = new Thickness(3, 2, 8, 2);
        button.HorizontalAlignment = HorizontalAlignment.Left;
        button.Margin = new Thickness(depth * 16, 0, 0, 0);
        rows.Children.Add(button);
        if (!isOpen) return;
        int shown = Math.Min(children.Count, _shown.GetValueOrDefault(path, PageSize));
        for (int i = 0; i < shown; i++)
        {
            var (name, child) = children[i];
            Add(rows, isObject ? name : null, child, $"{path}/{name}", depth + 1, i == children.Count - 1);
        }
        if (shown < children.Count)
        {
            var more = _kit.Button(DataKit.Words.ShowMore(Math.Min(PageSize, children.Count - shown)), () =>
            {
                _shown[path] = shown + PageSize;
                _kit.Update();
            });
            more.Margin = new Thickness(depth * 16 + 36, 4, 0, 4);
            rows.Children.Add(more);
        }
        var last = _kit.Code(end + comma);
        last.Margin = new Thickness(depth * 16 + 20, 2, 0, 2);
        rows.Children.Add(last);
    }

    /// <summary>Letters stay letters, also outside English.</summary>
    private static readonly JsonSerializerOptions Plain = new() { Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping };
}
