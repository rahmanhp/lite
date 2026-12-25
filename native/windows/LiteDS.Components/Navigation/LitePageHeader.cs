using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;
using Windows.System;
using System.Threading.Tasks;
using System.Globalization;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A short fact in <see cref="LitePageHeader"/>, such as a date.</summary>
/// <param name="Glyph">A character of Segoe Fluent Icons.</param>
/// <param name="Text">What people read.</param>
public sealed record LitePageFact(string Glyph, string Text);

/// <summary>
/// The top of a page: its title, a line about it, its state and its actions. The actions stand next to the title, and under it
/// when the window is narrow.
/// </summary>
public sealed partial class LitePageHeader : UserControl
{
    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Property<LitePageHeader, string>(nameof(Title), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Description"/>.</summary>
    public static readonly DependencyProperty DescriptionProperty = Property<LitePageHeader, string>(nameof(Description), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Facts"/>.</summary>
    public static readonly DependencyProperty FactsProperty = Property<LitePageHeader, IReadOnlyList<LitePageFact>>(nameof(Facts), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="ShowsBack"/>.</summary>
    public static readonly DependencyProperty ShowsBackProperty = Property<LitePageHeader, bool>(nameof(ShowsBack), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Media"/>.</summary>
    public static readonly DependencyProperty MediaProperty = Property<LitePageHeader, FrameworkElement?>(nameof(Media), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Status"/>.</summary>
    public static readonly DependencyProperty StatusProperty = Property<LitePageHeader, FrameworkElement?>(nameof(Status), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Actions"/>.</summary>
    public static readonly DependencyProperty ActionsProperty = Property<LitePageHeader, FrameworkElement?>(nameof(Actions), null, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Tabs"/>.</summary>
    public static readonly DependencyProperty TabsProperty = Property<LitePageHeader, FrameworkElement?>(nameof(Tabs), null, c => c._kit.Changed());

    private const double Narrow = 640;
    private readonly Kit _kit;
    private bool _isNarrow;

    /// <summary>Creates it without a title.</summary>
    public LitePageHeader()
    {
        SizeChanged += (_, e) =>
        {
            if (e.NewSize.Width < Narrow == _isNarrow) return;
            _isNarrow = !_isNarrow;
            _kit?.Changed();
        };
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People pressed the back button.</summary>
    public event EventHandler? BackRequested;

    /// <summary>The name of the page.</summary>
    public string Title { get => (string)GetValue(TitleProperty); set => SetValue(TitleProperty, value); }

    /// <summary>One or two lines about it.</summary>
    public string Description { get => (string)GetValue(DescriptionProperty); set => SetValue(DescriptionProperty, value); }

    /// <summary>Short facts under the description, each with an icon.</summary>
    public IReadOnlyList<LitePageFact> Facts { get => (IReadOnlyList<LitePageFact>)GetValue(FactsProperty); set => SetValue(FactsProperty, value); }

    /// <summary>Shows a back button, for windows without their own.</summary>
    public bool ShowsBack { get => (bool)GetValue(ShowsBackProperty); set => SetValue(ShowsBackProperty, value); }

    /// <summary>A picture, an icon or initials before the title.</summary>
    public FrameworkElement? Media { get => (FrameworkElement?)GetValue(MediaProperty); set => SetValue(MediaProperty, value); }

    /// <summary>A <see cref="LiteStatusIndicator"/> after the title.</summary>
    public FrameworkElement? Status { get => (FrameworkElement?)GetValue(StatusProperty); set => SetValue(StatusProperty, value); }

    /// <summary>One to three buttons.</summary>
    public FrameworkElement? Actions { get => (FrameworkElement?)GetValue(ActionsProperty); set => SetValue(ActionsProperty, value); }

    /// <summary>The tabs of the page, at its bottom, such as a <see cref="SelectorBar"/>.</summary>
    public FrameworkElement? Tabs { get => (FrameworkElement?)GetValue(TabsProperty); set => SetValue(TabsProperty, value); }

    private void Update()
    {
        var title = _kit.Text(Title, "ChatStrong");
        (title.FontSize, title.LineHeight) = (24, 32);
        AutomationProperties.SetHeadingLevel(title, AutomationHeadingLevel.Level1);
        var text = Kit.Column(4, Status is null ? title : Kit.Wrap([title, Put(Status, new Thickness(4, 6, 0, 0))]), Description.Length == 0 ? null : _kit.Text(Description, "ChatMuted"));
        if (Facts.Count > 0)
        {
            text.Children.Add(Kit.Wrap(Facts.Select(fact => (UIElement)Kit.Row(6, _kit.Icon(fact.Glyph, size: 14), _kit.Text(fact.Text, "ChatCaption", oneLine: true)))));
        }
        var actions = Actions is null ? null : Put(Actions, new Thickness(0, _isNarrow ? 8 : 0, 0, 0));
        if (_isNarrow && actions is not null) text.Children.Add(actions);
        var back = ShowsBack ? _kit.IconButton("\uE72B", NavigationKit.Words.Back, () => BackRequested?.Invoke(this, EventArgs.Empty)) : null;
        var row = Kit.Columns("Auto,Auto,*,Auto", 0, back, Media is null ? null : Put(Media, default), text, _isNarrow ? null : actions);
        foreach (var child in row.Children.Cast<FrameworkElement>()) child.VerticalAlignment = VerticalAlignment.Top;
        text.Margin = new Thickness(ShowsBack || Media is not null ? 12 : 0, 0, _isNarrow ? 0 : 12, 0);
        Content = Kit.Column(16, row, Kit.Column(0, Tabs is null ? null : _kit.Host(Tabs), _kit.Line()));
    }

    private Border Put(FrameworkElement element, Thickness margin)
    {
        var place = _kit.Host(element);
        place.Margin = margin;
        return place;
    }
}
