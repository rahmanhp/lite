using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>Somebody who has the same page open.</summary>
/// <param name="Person">Who it is.</param>
/// <param name="IsAway">Does nothing at the moment: the picture is dimmed.</param>
public sealed record LitePresence(LitePerson Person, bool IsAway = false);

/// <summary>Who is here now, each with a ring in their own color. A press shows the names, and lets people follow somebody.</summary>
public sealed partial class LitePresenceBar : UserControl
{
    /// <summary>Identifies <see cref="People"/>.</summary>
    public static readonly DependencyProperty PeopleProperty = Property<LitePresenceBar, IReadOnlyList<LitePresence>>(nameof(People), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Max"/>.</summary>
    public static readonly DependencyProperty MaxProperty = Property<LitePresenceBar, int>(nameof(Max), 4, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanFollow"/>.</summary>
    public static readonly DependencyProperty CanFollowProperty = Property<LitePresenceBar, bool>(nameof(CanFollow), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="FollowedId"/>.</summary>
    public static readonly DependencyProperty FollowedIdProperty = Property<LitePresenceBar, string>(nameof(FollowedId), null, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates an empty bar.</summary>
    public LitePresenceBar()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person follows somebody else, or nobody. <see cref="FollowedId"/> has the new value.</summary>
    public event EventHandler? FollowedIdChanged;

    /// <summary>The people, in an order that stays the same: the colors follow it.</summary>
    public IReadOnlyList<LitePresence> People { get => (IReadOnlyList<LitePresence>)GetValue(PeopleProperty); set => SetValue(PeopleProperty, value); }

    /// <summary>More people than this become a number.</summary>
    public int Max { get => (int)GetValue(MaxProperty); set => SetValue(MaxProperty, value); }

    /// <summary>People can follow somebody in the list.</summary>
    public bool CanFollow { get => (bool)GetValue(CanFollowProperty); set => SetValue(CanFollowProperty, value); }

    /// <summary>The id of the person who is followed, or null.</summary>
    public string? FollowedId { get => (string?)GetValue(FollowedIdProperty); set => SetValue(FollowedIdProperty, value); }

    private void Update()
    {
        int shown = People.Count > Max ? Math.Max(1, Max - 1) : People.Count;
        var faces = new StackPanel { Orientation = Orientation.Horizontal, Spacing = -6 };
        for (int i = 0; i < shown; i++)
        {
            var face = _kit.Person(People[i].Person, 36, People[i].IsAway ? _kit.Brush("LiteLineStrong") : _kit.PersonBrush(i));
            if (People[i].IsAway) ((Border)face.Child).Opacity = 0.55;
            faces.Children.Add(face);
        }
        if (shown < People.Count)
        {
            var more = _kit.Text($"+{People.Count - shown}", "ChatCaption");
            more.HorizontalAlignment = HorizontalAlignment.Center;
            faces.Children.Add(new Border { Width = 36, Height = 36, CornerRadius = new CornerRadius(18), Background = _kit.Brush("LiteMuted"), BorderBrush = _kit.Brush("LiteBg"), BorderThickness = new Thickness(2), Child = more });
        }
        var list = new StackPanel { MinWidth = 220 };
        var flyout = new Flyout { Content = list, Placement = FlyoutPlacementMode.Bottom };
        foreach (var one in People)
        {
            bool isFollowed = one.Person.Id == FollowedId;
            string state = isFollowed ? DataKit.Words.Following : one.IsAway ? DataKit.Words.Away : one.Person.Details ?? DataKit.Words.Active;
            var content = Kit.Columns("Auto,*,Auto", 12, _kit.Person(one.Person, 32), _kit.Lines(one.Person.Name, state, "ChatText"), isFollowed ? _kit.Icon(Kit.Check, "LiteLink") : null);
            string name = Kit.Join(one.Person.Name, state, CanFollow && !isFollowed ? DataKit.Words.Follow : null);
            if (!CanFollow)
            {
                list.Children.Add(Kit.Say(new Border { Padding = new Thickness(8, 6, 8, 6), Child = content }, name));
                continue;
            }
            var row = new Button { Content = content, Style = this.Find("ChatRowButton") };
            AutomationProperties.SetName(row, name);
            row.Click += (_, _) =>
            {
                flyout.Hide();
                FollowedId = isFollowed ? null : one.Person.Id;
                FollowedIdChanged?.Invoke(this, EventArgs.Empty);
            };
            list.Children.Add(row);
        }
        var button = _kit.RowButton(faces, DataKit.Words.Here(People.Count), () => { }, 4);
        button.HorizontalAlignment = HorizontalAlignment.Left;
        button.CornerRadius = new CornerRadius(22);
        button.Flyout = flyout;
        Content = button;
    }
}
