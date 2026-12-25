using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using System.Threading.Tasks;
using System.Globalization;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>
/// Comes up from the bottom when people pick things in a list: how many, what to do with them, and a way to clear the choice.
/// Put it over the bottom of the list. Actions that don't fit go into a menu.
/// </summary>
public sealed partial class LiteActionBar : UserControl
{
    /// <summary>Identifies <see cref="Count"/>.</summary>
    public static readonly DependencyProperty CountProperty = Property<LiteActionBar, int>(nameof(Count), 0, c => c.Changed());

    /// <summary>Identifies <see cref="Actions"/>.</summary>
    public static readonly DependencyProperty ActionsProperty = Property<LiteActionBar, IReadOnlyList<LiteAction>>(nameof(Actions), [], c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly TranslateTransform _slide = new();
    private int _last;
    private bool _isNarrow, _isUp;

    /// <summary>Creates it hidden.</summary>
    public LiteActionBar()
    {
        MaxWidth = 560;
        VerticalAlignment = VerticalAlignment.Bottom;
        RenderTransform = _slide;
        Visibility = Visibility.Collapsed;
        SizeChanged += (_, e) =>
        {
            if (e.NewSize.Width < 480 == _isNarrow) return;
            _isNarrow = !_isNarrow;
            _kit?.Changed();
        };
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People want nothing picked anymore.</summary>
    public event EventHandler? Cleared;

    /// <summary>How many things are picked. At 0 the bar goes away.</summary>
    public int Count { get => (int)GetValue(CountProperty); set => SetValue(CountProperty, value); }

    /// <summary>What to do with them.</summary>
    public IReadOnlyList<LiteAction> Actions { get => (IReadOnlyList<LiteAction>)GetValue(ActionsProperty); set => SetValue(ActionsProperty, value); }

    /// <summary>How many actions stand in the bar: all of them, or one less than the room to leave a place for the menu.</summary>
    internal static int Fitting(int count, int room) => count <= room ? count : room - 1;

    private void Changed()
    {
        // Keeps the last number while the bar goes away.
        if (Count > 0) _last = Count;
        _kit.Changed();
        if (Count > 0) this.Announce(NavigationKit.Words.Selected(Count));
        if (Count > 0 == _isUp) return;
        _isUp = Count > 0;
        if (_isUp)
        {
            Visibility = Visibility.Visible;
            (_slide.Y, Opacity) = (Kit.Moves ? 48 : 0, Kit.Moves ? 0 : 1);
        }
        DataKit.Glide(_slide, "Y", _isUp ? 0 : 48);
        DataKit.Glide(this, "Opacity", _isUp ? 1 : 0, done: () => Visibility = Shown(_isUp));
    }

    private void Update()
    {
        var words = NavigationKit.Words;
        int shown = Fitting(Actions.Count, _isNarrow ? 4 : 3);
        var actions = Kit.Row(_isNarrow ? 0 : 4);
        foreach (var action in Actions.Take(shown)) actions.Children.Add(_kit.ActionButton(action, !_isNarrow));
        if (shown < Actions.Count)
        {
            var menu = new MenuFlyout();
            foreach (var action in Actions.Skip(shown)) menu.Items.Add(DataKit.Entry(action.Name, action.Glyph, action.Invoke, action.IsEnabled));
            var more = _kit.IconButton(Kit.More, words.MoreActions, () => { });
            more.Flyout = menu;
            actions.Children.Add(more);
        }
        Content = _kit.Floating(Kit.Columns("Auto,*,Auto", 8, _kit.IconButton(Kit.Close, words.Clear, () => Cleared?.Invoke(this, EventArgs.Empty)),
            _kit.Text(words.Selected(_last), "ChatStrong", oneLine: true), actions), 12);
    }
}
