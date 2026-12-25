using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One thing that happened: a person did something to a subject.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Person">Who did it.</param>
/// <param name="Action">What they did, in lower case: "moved".</param>
/// <param name="Time">As people read it: "5 min".</param>
/// <param name="Subject">What they did it to, such as "Send the offer".</param>
/// <param name="Day">Items with the same day sit under one heading.</param>
/// <param name="Note">What they wrote, in a box under the sentence.</param>
/// <param name="Glyph">A small symbol on the picture.</param>
/// <param name="Tone">The color of the symbol.</param>
/// <param name="IsNew">Not seen yet: it gets a dot.</param>
public sealed record LiteFeedItem(
    string Id, LitePerson Person, string Action, string Time, string? Subject = null, string? Day = null, string? Note = null, string? Glyph = null,
    LiteDataTone Tone = LiteDataTone.Neutral, bool IsNew = false);

/// <summary>What people did, newest first: in a project, a file or a shop.</summary>
public sealed partial class LiteActivityFeed : UserControl
{
    /// <summary>Identifies <see cref="Items"/>.</summary>
    public static readonly DependencyProperty ItemsProperty = Property<LiteActivityFeed, IReadOnlyList<LiteFeedItem>>(nameof(Items), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanOpen"/>.</summary>
    public static readonly DependencyProperty CanOpenProperty = Property<LiteActivityFeed, bool>(nameof(CanOpen), false, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty feed.</summary>
    public LiteActivityFeed()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person chose a row.</summary>
    public event EventHandler<LiteFeedItem>? ItemClick;

    /// <summary>What happened, newest first.</summary>
    public IReadOnlyList<LiteFeedItem> Items { get => (IReadOnlyList<LiteFeedItem>)GetValue(ItemsProperty); set => SetValue(ItemsProperty, value); }

    /// <summary>Makes the rows buttons.</summary>
    public bool CanOpen { get => (bool)GetValue(CanOpenProperty); set => SetValue(CanOpenProperty, value); }

    private void Update()
    {
        var rows = new StackPanel();
        for (int i = 0; i < Items.Count; i++)
        {
            var item = Items[i];
            if (item.Day is not null && (i == 0 || Items[i - 1].Day != item.Day)) rows.Children.Add(DayHeading(_kit, item.Day, i == 0));
            rows.Children.Add(Row(item));
        }
        Content = rows;
    }

    internal static TextBlock DayHeading(Kit kit, string day, bool isFirst)
    {
        var heading = kit.Heading(day, "ChatCaption");
        heading.FontWeight = FontWeights.SemiBold;
        heading.Margin = new Thickness(8, isFirst ? 4 : 12, 8, 4);
        return heading;
    }

    private FrameworkElement Row(LiteFeedItem item)
    {
        var face = new Grid { Width = 40, Height = 40, VerticalAlignment = VerticalAlignment.Top };
        var person = _kit.Person(item.Person, 36);
        person.HorizontalAlignment = HorizontalAlignment.Left;
        person.VerticalAlignment = VerticalAlignment.Top;
        face.Children.Add(person);
        if (item.Glyph is not null)
        {
            face.Children.Add(new Border
            {
                Width = 20,
                Height = 20,
                CornerRadius = new CornerRadius(10),
                BorderThickness = new Thickness(2),
                BorderBrush = _kit.Brush("LiteBg"),
                Background = _kit.Brush(item.Tone.Soft()),
                HorizontalAlignment = HorizontalAlignment.Right,
                VerticalAlignment = VerticalAlignment.Bottom,
                Child = _kit.Icon(item.Glyph, item.Tone.Solid(), 9),
            });
        }
        var sentence = _kit.Text("");
        sentence.Inlines.Add(_kit.Run(item.Person.Name, isStrong: true));
        sentence.Inlines.Add(_kit.Run(" " + item.Action, "LiteFgMuted"));
        if (item.Subject is not null) sentence.Inlines.Add(_kit.Run(" " + item.Subject, CanOpen ? "LiteLink" : null));
        var note = item.Note is null ? null : new Border { Background = _kit.Brush("LiteSurface"), CornerRadius = new CornerRadius(8), Padding = new Thickness(12, 8, 12, 8), Child = _kit.Text(item.Note) };
        var content = Kit.Columns("Auto,*,Auto", 12, face, Kit.Column(4, sentence, note, _kit.Text(item.Time, "ChatCaption")), item.IsNew ? _kit.Dot("LiteLink") : null);
        string name = Kit.Join(string.Join(" ", new[] { item.Person.Name, item.Action, item.Subject }.Where(part => part is not null)), item.Note, item.Time, item.IsNew ? DataKit.Words.New : null);
        return _kit.Row(content, name, CanOpen ? () => ItemClick?.Invoke(this, item) : null);
    }
}
