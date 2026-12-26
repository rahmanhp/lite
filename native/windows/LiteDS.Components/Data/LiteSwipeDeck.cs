using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Animation;
using Windows.Foundation;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>The choice people made for a card of a <see cref="LiteSwipeDeck"/>.</summary>
/// <param name="Index">The card, from 0.</param>
/// <param name="IsRight">It went to the right.</param>
public sealed record LiteSwipeChoice(int Index, bool IsRight);

/// <summary>Cards on a pile. People drag the top one to the right or to the left, or use the buttons. Give it a height.</summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Cards))]
public sealed partial class LiteSwipeDeck : UserControl
{
    /// <summary>Identifies <see cref="LeftText"/>.</summary>
    public static readonly DependencyProperty LeftTextProperty = Property<LiteSwipeDeck, string>(nameof(LeftText), "Skip", c => c._kit.Changed());

    /// <summary>Identifies <see cref="RightText"/>.</summary>
    public static readonly DependencyProperty RightTextProperty = Property<LiteSwipeDeck, string>(nameof(RightText), "Save", c => c._kit.Changed());

    /// <summary>Identifies <see cref="CardHeight"/>.</summary>
    public static readonly DependencyProperty CardHeightProperty = Property<LiteSwipeDeck, double>(nameof(CardHeight), 280d, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanUndo"/>.</summary>
    public static readonly DependencyProperty CanUndoProperty = Property<LiteSwipeDeck, bool>(nameof(CanUndo), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly ObservableCollection<object> _cards = [];
    private readonly Grid _pile = new();
    private readonly List<bool> _gone = [];
    private Border? _holder, _next;
    private bool _isBusy;

    /// <summary>Creates an empty pile.</summary>
    public LiteSwipeDeck()
    {
        _cards.CollectionChanged += (_, _) => _kit?.Changed();
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person chose a side for a card.</summary>
    public event EventHandler<LiteSwipeChoice>? Chosen;

    /// <summary>A card came back. The value is its place, from 0.</summary>
    public event EventHandler<int>? Undone;

    /// <summary>What the left side means, on the button and on the card.</summary>
    public string LeftText { get => (string)GetValue(LeftTextProperty); set => SetValue(LeftTextProperty, value); }

    /// <summary>What the right side means.</summary>
    public string RightText { get => (string)GetValue(RightTextProperty); set => SetValue(RightTextProperty, value); }

    /// <summary>The height of the cards.</summary>
    public double CardHeight { get => (double)GetValue(CardHeightProperty); set => SetValue(CardHeightProperty, value); }

    /// <summary>Shows a button that brings the last card back.</summary>
    public bool CanUndo { get => (bool)GetValue(CanUndoProperty); set => SetValue(CanUndoProperty, value); }

    /// <summary>The cards, the first one on top.</summary>
    public IList<object> Cards => _cards;

    /// <summary>The place of the card on top, from 0. The same as the number of cards when all are gone.</summary>
    public int Index => _gone.Count;

    private void Update()
    {
        // A card can only be in one place, so it leaves the old pile first.
        if (_holder is not null) _holder.Child = null;
        Cover();
        _holder = null;
        _pile.Children.Clear();
        _pile.Height = CardHeight + 24;
        bool isEmpty = Index >= _cards.Count;
        if (isEmpty)
        {
            var text = _kit.Text(DataKit.Words.DeckEmpty, "ChatMuted");
            text.HorizontalAlignment = HorizontalAlignment.Center;
            _pile.Children.Add(new Border { Height = CardHeight, VerticalAlignment = VerticalAlignment.Top, CornerRadius = new CornerRadius(12), BorderBrush = _kit.Brush("LiteLineStrong"), BorderThickness = new Thickness(1), Child = text });
        }
        for (int depth = Math.Min(2, _cards.Count - Index - 1); depth >= 0; depth--) _pile.Children.Add(Card(Index + depth, depth));

        var left = _kit.Button(LeftText, () => Choose(false));
        var right = _kit.Button(RightText, () => Choose(true), "AccentButtonStyle");
        left.IsEnabled = right.IsEnabled = !isEmpty;
        var undo = CanUndo ? _kit.IconButton("\uE7A7", DataKit.Words.Undo, Undo, Index > 0) : null;
        var buttons = Kit.Row(12, left, undo, right);
        buttons.HorizontalAlignment = HorizontalAlignment.Center;
        var count = _kit.Text(DataKit.Words.CardsLeft(Math.Max(0, _cards.Count - Index)), "ChatCaption");
        count.HorizontalAlignment = HorizontalAlignment.Center;
        Content = Kit.Column(12, _kit.Host(_pile), buttons, count);
    }

    private Border Card(int index, int depth)
    {
        var place = new CompositeTransform { ScaleX = 1 - depth * 0.05, ScaleY = 1 - depth * 0.05, TranslateY = depth * 18 };
        var card = new Border
        {
            Height = CardHeight,
            VerticalAlignment = VerticalAlignment.Top,
            CornerRadius = new CornerRadius(12),
            Background = _kit.Brush("LiteBg"),
            BorderBrush = _kit.Brush("LiteLine"),
            BorderThickness = new Thickness(1),
            RenderTransform = place,
            RenderTransformOrigin = new Point(0.5, 0.5),
        };
        if (depth > 0)
        {
            // Shows what is on it once the card above moves (Uncover).
            AutomationProperties.SetAccessibilityView(card, AccessibilityView.Raw);
            return card;
        }
        Border Stamp(string text, string color, HorizontalAlignment side) => new()
        {
            BorderBrush = _kit.Brush(color),
            BorderThickness = new Thickness(2),
            CornerRadius = new CornerRadius(16),
            Background = _kit.Brush("LiteBg"),
            Padding = new Thickness(12, 4, 12, 4),
            Margin = new Thickness(16),
            HorizontalAlignment = side,
            VerticalAlignment = VerticalAlignment.Top,
            Opacity = 0,
            Child = _kit.Text(text, "ChatStrong", color),
        };
        Border yes = Stamp(RightText, "LiteSuccess", HorizontalAlignment.Left), no = Stamp(LeftText, "LiteDanger", HorizontalAlignment.Right);
        _holder = new Border { Child = (UIElement)_cards[index] };
        card.Child = new Grid { Children = { _holder, yes, no } };
        void Draw()
        {
            double share = card.ActualWidth > 0 ? place.TranslateX / card.ActualWidth : 0;
            place.Rotation = share * 12;
            yes.Opacity = Math.Clamp(share * 4, 0, 1);
            no.Opacity = Math.Clamp(-share * 4, 0, 1);
        }
        // Up and down still scroll the page.
        card.ManipulationMode = ManipulationModes.TranslateX | ManipulationModes.System;
        card.ManipulationDelta += (_, e) =>
        {
            if (_isBusy) return;
            Uncover();
            place.TranslateX += e.Delta.Translation.X;
            Draw();
        };
        card.ManipulationCompleted += (_, e) =>
        {
            if (_isBusy) return;
            // A quick throw counts as much as a long way.
            double reach = place.TranslateX + e.Velocities.Linear.X * 150;
            if (Math.Abs(reach) > card.ActualWidth * 0.4)
            {
                Choose(reach > 0);
                return;
            }
            yes.Opacity = no.Opacity = 0;
            Settle(place, 250);
        };
        return card;
    }

    /// <summary>Puts the second card's content on it, for as long as people can see it.</summary>
    private void Uncover()
    {
        if (_next is not null || Index + 1 >= _cards.Count) return;
        _next = new Border { Child = (UIElement)_cards[Index + 1] };
        ((Border)_pile.Children[^2]).Child = _next;
    }

    private void Cover()
    {
        if (_next is null) return;
        _next.Child = null;
        _next = null;
    }

    /// <summary>Brings the top card back to its place. An animation that ended still holds its value, so it is taken off for the next drag.</summary>
    private void Settle(CompositeTransform place, double milliseconds)
    {
        _isBusy = true;
        var turn = DataKit.Glide(place, "Rotation", 0, milliseconds);
        Storyboard? move = null;
        move = DataKit.Glide(place, "TranslateX", 0, milliseconds, () =>
        {
            (place.TranslateX, place.Rotation) = (0, 0);
            move?.Stop();
            turn.Stop();
            Cover();
            _isBusy = false;
        });
    }

    /// <summary>Sends the top card to a side.</summary>
    internal void Choose(bool isRight)
    {
        if (_isBusy || Index >= _cards.Count) return;
        int index = Index;
        void Done()
        {
            _isBusy = false;
            _gone.Add(isRight);
            _kit.Update();
            Chosen?.Invoke(this, new LiteSwipeChoice(index, isRight));
        }
        if (!Kit.Moves || _pile.ActualWidth == 0)
        {
            Done();
            return;
        }
        _isBusy = true;
        var place = ((Border)_pile.Children[^1]).RenderTransform;
        Uncover();
        // The cards behind it come one place forward.
        for (int depth = 1; depth < _pile.Children.Count; depth++)
        {
            var behind = ((Border)_pile.Children[^(depth + 1)]).RenderTransform;
            DataKit.Glide(behind, "ScaleX", 1 - (depth - 1) * 0.05, 350);
            DataKit.Glide(behind, "ScaleY", 1 - (depth - 1) * 0.05, 350);
            DataKit.Glide(behind, "TranslateY", (depth - 1) * 18, 350);
        }
        DataKit.Glide(place, "Rotation", isRight ? 18 : -18, 350);
        DataKit.Glide(place, "TranslateX", _pile.ActualWidth * (isRight ? 1.5 : -1.5), 350, Done);
    }

    private void Undo()
    {
        if (_isBusy || _gone.Count == 0) return;
        bool wasRight = _gone[^1];
        // Asked first: the pile has no width right after it is built again.
        double width = _pile.ActualWidth;
        _gone.RemoveAt(_gone.Count - 1);
        _kit.Update();
        if (Kit.Moves && width > 0 && ((Border)_pile.Children[^1]).RenderTransform is CompositeTransform place)
        {
            place.TranslateX = width * (wasRight ? 1.5 : -1.5);
            Uncover();
            _isBusy = true;
            // The card is new: an animation that starts before it is on the screen would jump to its end.
            ((Border)_pile.Children[^1]).Loaded += (_, _) => Settle(place, 350);
        }
        Undone?.Invoke(this, Index);
    }
}
