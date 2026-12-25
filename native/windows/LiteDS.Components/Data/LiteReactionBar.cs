using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>An emoji and how many people chose it.</summary>
/// <param name="Emoji">The emoji.</param>
/// <param name="Count">How many people.</param>
/// <param name="IsMine">The person who looks is one of them.</param>
public sealed record LiteReaction(string Emoji, int Count, bool IsMine = false);

/// <summary>What people think of a message, a comment or a page, in one tap.</summary>
public sealed partial class LiteReactionBar : UserControl
{
    /// <summary>Identifies <see cref="Reactions"/>.</summary>
    public static readonly DependencyProperty ReactionsProperty = Property<LiteReactionBar, IReadOnlyList<LiteReaction>>(nameof(Reactions), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Choices"/>.</summary>
    public static readonly DependencyProperty ChoicesProperty = Property<LiteReactionBar, IReadOnlyList<string>>(nameof(Choices), ["👍", "❤️", "😂", "🎉", "😮", "👀"], c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsReadOnly"/>.</summary>
    public static readonly DependencyProperty IsReadOnlyProperty = Property<LiteReactionBar, bool>(nameof(IsReadOnly), false, c => c._kit.Changed());

    private readonly Kit _kit;

    /// <summary>Creates it without reactions.</summary>
    public LiteReactionBar()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person chose or took back a reaction. <see cref="Reactions"/> has the new list.</summary>
    public event EventHandler? ReactionsChanged;

    /// <summary>The reactions in their order.</summary>
    public IReadOnlyList<LiteReaction> Reactions { get => (IReadOnlyList<LiteReaction>)GetValue(ReactionsProperty); set => SetValue(ReactionsProperty, value); }

    /// <summary>What the button with the smiley offers.</summary>
    public IReadOnlyList<string> Choices { get => (IReadOnlyList<string>)GetValue(ChoicesProperty); set => SetValue(ChoicesProperty, value); }

    /// <summary>People can only read the reactions.</summary>
    public bool IsReadOnly { get => (bool)GetValue(IsReadOnlyProperty); set => SetValue(IsReadOnlyProperty, value); }

    /// <summary>The reactions after a tap on an emoji.</summary>
    internal static IReadOnlyList<LiteReaction> Toggled(IReadOnlyList<LiteReaction> reactions, string emoji)
    {
        if (reactions.All(reaction => reaction.Emoji != emoji)) return [.. reactions, new LiteReaction(emoji, 1, true)];
        return [.. reactions.Select(reaction => reaction.Emoji != emoji ? reaction : new LiteReaction(emoji, reaction.Count + (reaction.IsMine ? -1 : 1), !reaction.IsMine)).Where(reaction => reaction.Count > 0)];
    }

    private void Toggle(string emoji)
    {
        Reactions = Toggled(Reactions, emoji);
        ReactionsChanged?.Invoke(this, EventArgs.Empty);
    }

    private void Update()
    {
        var parts = new List<UIElement>();
        foreach (var reaction in Reactions)
        {
            var button = _kit.RowButton(Kit.Row(6, _kit.Text(reaction.Emoji), _kit.Text(reaction.Count.ToString(CultureInfo.CurrentCulture), "ChatCaption", reaction.IsMine ? "LiteLink" : null)),
                DataKit.Words.Reactions(reaction.Emoji, reaction.Count), () => Toggle(reaction.Emoji), 10);
            button.Padding = new Thickness(10, 3, 10, 3);
            button.HorizontalAlignment = HorizontalAlignment.Left;
            button.CornerRadius = new CornerRadius(16);
            button.Background = _kit.Brush(reaction.IsMine ? "LitePrimarySubtle" : "LiteSurface");
            button.BorderBrush = _kit.Brush(reaction.IsMine ? "LiteLink" : "LiteLine");
            button.BorderThickness = new Thickness(1);
            button.IsHitTestVisible = !IsReadOnly;
            button.IsTabStop = !IsReadOnly;
            if (reaction.IsMine) AutomationProperties.SetItemStatus(button, DataKit.Words.You);
            parts.Add(button);
        }
        if (!IsReadOnly)
        {
            var row = new StackPanel { Orientation = Orientation.Horizontal };
            var flyout = new Flyout { Content = row, Placement = FlyoutPlacementMode.Top };
            foreach (string emoji in Choices)
            {
                var choice = new Button { Content = new TextBlock { Text = emoji, FontSize = 20 }, Style = this.Find("ChatIconButton"), Width = 40, Height = 40 };
                AutomationProperties.SetName(choice, emoji);
                choice.Click += (_, _) =>
                {
                    flyout.Hide();
                    Toggle(emoji);
                };
                row.Children.Add(choice);
            }
            var add = _kit.IconButton("\uE76E", DataKit.Words.AddReaction, () => { });
            add.Flyout = flyout;
            parts.Add(add);
        }
        Content = Kit.Wrap(parts);
    }
}
