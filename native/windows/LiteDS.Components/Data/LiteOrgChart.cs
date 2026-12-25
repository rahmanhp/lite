using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One person of a <see cref="LiteOrgChart"/> and the people under them.</summary>
/// <param name="Person">Who it is.</param>
/// <param name="Reports">Who works for them.</param>
public sealed record LiteOrgPerson(LitePerson Person, IReadOnlyList<LiteOrgPerson>? Reports = null)
{
    internal int Everyone => Reports?.Sum(report => 1 + report.Everyone) ?? 0;
}

/// <summary>Who works with whom, from the top down. People open and close the teams.</summary>
public sealed partial class LiteOrgChart : UserControl
{
    /// <summary>Identifies <see cref="Root"/>.</summary>
    public static readonly DependencyProperty RootProperty = Property<LiteOrgChart, LiteOrgPerson?>(nameof(Root), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="OpenLevels"/>.</summary>
    public static readonly DependencyProperty OpenLevelsProperty = Property<LiteOrgChart, int>(nameof(OpenLevels), 2, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanSelect"/>.</summary>
    public static readonly DependencyProperty CanSelectProperty = Property<LiteOrgChart, bool>(nameof(CanSelect), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly Dictionary<string, bool> _open = [];

    /// <summary>Creates an empty chart.</summary>
    public LiteOrgChart()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person chose somebody.</summary>
    public event EventHandler<LitePerson>? PersonClick;

    /// <summary>The person at the top.</summary>
    public LiteOrgPerson? Root { get => (LiteOrgPerson?)GetValue(RootProperty); set => SetValue(RootProperty, value); }

    /// <summary>How many levels show their people at the start.</summary>
    public int OpenLevels { get => (int)GetValue(OpenLevelsProperty); set => SetValue(OpenLevelsProperty, value); }

    /// <summary>Makes the people buttons.</summary>
    public bool CanSelect { get => (bool)GetValue(CanSelectProperty); set => SetValue(CanSelectProperty, value); }

    private void Update()
    {
        var rows = new StackPanel { Spacing = 8 };
        if (Root is not null) Add(rows, Root, [], 1);
        Content = rows;
    }

    private void Add(StackPanel rows, LiteOrgPerson node, bool[] lines, int level)
    {
        var person = node.Person;
        var reports = node.Reports ?? [];
        bool isOpen = _open.GetValueOrDefault(person.Id, level < OpenLevels);
        Button? toggle = null;
        if (reports.Count > 0)
        {
            toggle = _kit.Disclosure(_kit.Icon(isOpen ? "\uE738" : "\uE710", size: 12),
                isOpen ? DataKit.Words.HidePeople(node.Everyone, person.Name) : DataKit.Words.ShowPeople(node.Everyone, person.Name), isOpen, () =>
                {
                    _open[person.Id] = !isOpen;
                    _kit.Update();
                });
            toggle.Width = 32;
            toggle.VerticalAlignment = VerticalAlignment.Center;
        }
        var card = _kit.Card(_kit.Row(Kit.Columns("Auto,*", 12, _kit.Person(person, 32), _kit.Lines(person.Name, person.Details)),
            Kit.Join(person.Name, person.Details), CanSelect ? () => PersonClick?.Invoke(this, person) : null), 2);
        var row = Kit.Columns(string.Concat(Enumerable.Repeat("28,", lines.Length)) + "*,Auto", 0,
            [.. lines.Select((goesOn, i) => Lines(goesOn, i == lines.Length - 1)), card, toggle]);
        rows.Children.Add(row);
        if (!isOpen) return;
        for (int i = 0; i < reports.Count; i++) Add(rows, reports[i], [.. lines, i < reports.Count - 1], level + 1);
    }

    /// <summary>The line of one level: down to this row and to the right, or past it. It also fills the room between the rows.</summary>
    private Grid Lines(bool goesOn, bool isOwn)
    {
        Border Line(double top) => new() { Width = 1, Background = _kit.Brush("LiteLineStrong"), Margin = new Thickness(0, top, 0, 0) };
        var grid = Kit.Rows("*,*", goesOn || isOwn ? Line(-8) : null, goesOn ? Line(0) : null);
        if (isOwn) grid.Children.Add(new Border { Height = 1, Width = 14, Background = _kit.Brush("LiteLineStrong"), HorizontalAlignment = HorizontalAlignment.Right, VerticalAlignment = VerticalAlignment.Bottom });
        return grid;
    }
}
