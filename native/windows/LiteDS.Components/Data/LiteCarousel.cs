using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// Slides next to each other. People swipe, scroll sideways, or use the arrows and dots under it. The next slide shows a
/// little, so people see that there is more.
/// </summary>
[Microsoft.UI.Xaml.Markup.ContentProperty(Name = nameof(Slides))]
public sealed partial class LiteCarousel : UserControl
{
    /// <summary>Identifies <see cref="Label"/>.</summary>
    public static readonly DependencyProperty LabelProperty = Property<LiteCarousel, string>(nameof(Label), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="SlideWidth"/>.</summary>
    public static readonly DependencyProperty SlideWidthProperty = Property<LiteCarousel, double>(nameof(SlideWidth), 260d, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly StackPanel _row = new() { Orientation = Orientation.Horizontal, Spacing = Gap };
    private readonly ScrollViewer _scroll;
    private PipsPager? _pips;
    private readonly ObservableCollection<object> _slides = [];
    private Button? _previous, _next;
    private const double Gap = 12;

    /// <summary>Creates a carousel without slides.</summary>
    public LiteCarousel()
    {
        _scroll = new ScrollViewer
        {
            Content = _row,
            HorizontalScrollMode = ScrollMode.Enabled,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Hidden,
            VerticalScrollMode = ScrollMode.Disabled,
            VerticalScrollBarVisibility = ScrollBarVisibility.Disabled,
            HorizontalSnapPointsType = SnapPointsType.MandatorySingle,
            HorizontalSnapPointsAlignment = SnapPointsAlignment.Near,
        };
        _scroll.ViewChanged += (_, _) => OnScrolled();
        _slides.CollectionChanged += (_, _) => _kit?.Changed();
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>Another slide is in front. <see cref="Index"/> has the new value.</summary>
    public event EventHandler? IndexChanged;

    /// <summary>What the slides show, for Narrator: "Places to stay".</summary>
    public string Label { get => (string)GetValue(LabelProperty); set => SetValue(LabelProperty, value); }

    /// <summary>The width of every slide.</summary>
    public double SlideWidth { get => (double)GetValue(SlideWidthProperty); set => SetValue(SlideWidthProperty, value); }

    /// <summary>The slides, from left to right.</summary>
    public IList<object> Slides => _slides;

    /// <summary>The slide in front, from 0.</summary>
    public int Index { get; private set; }

    /// <summary>Scrolls to a slide.</summary>
    public void GoTo(int index)
    {
        index = Math.Clamp(index, 0, Math.Max(0, _slides.Count - 1));
        if (index != Index) _scroll.ChangeView(index * (SlideWidth + Gap), null, null, !Kit.Moves);
    }

    private void Update()
    {
        while (_row.Children.Count > 0)
        {
            ((Border)_row.Children[0]).Child = null;
            _row.Children.RemoveAt(0);
        }
        for (int i = 0; i < _slides.Count; i++)
        {
            _row.Children.Add(Kit.Say(new Border { Width = SlideWidth, Child = (UIElement)_slides[i] }, DataKit.Words.Slide(i + 1, _slides.Count)));
        }
        // A new one each time: the system control loses its dots when it moves to another place.
        var pips = new PipsPager { HorizontalAlignment = HorizontalAlignment.Center, MaxVisiblePips = 7, NumberOfPages = _slides.Count, SelectedPageIndex = Math.Max(0, Math.Min(Index, _slides.Count - 1)) };
        pips.SelectedIndexChanged += (_, _) => GoTo(pips.SelectedPageIndex);
        _pips = pips;
        _previous = _kit.IconButton("\uE76B", DataKit.Words.PreviousSlide, () => GoTo(Index - 1));
        _next = _kit.IconButton("\uE76C", DataKit.Words.NextSlide, () => GoTo(Index + 1));
        Content = Kit.Say(Kit.Column(8, _kit.Host(_scroll), Kit.Columns("Auto,*,Auto", 8, _previous, pips, _next)), Label);
        ShowPlace();
    }

    private void OnScrolled()
    {
        bool isAtEnd = _scroll.ScrollableWidth > 0 && _scroll.HorizontalOffset >= _scroll.ScrollableWidth - 1;
        int index = isAtEnd ? _slides.Count - 1 : (int)Math.Round(_scroll.HorizontalOffset / (SlideWidth + Gap));
        if (index == Index || index < 0 || index >= _slides.Count) return;
        Index = index;
        ShowPlace();
        IndexChanged?.Invoke(this, EventArgs.Empty);
    }

    private void ShowPlace()
    {
        if (_previous is null || _next is null || _pips is null) return;
        _previous.IsEnabled = Index > 0;
        _next.IsEnabled = Index < _slides.Count - 1;
        if (Index < _pips.NumberOfPages) _pips.SelectedPageIndex = Index;
    }
}
