using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Windows.System;
using System.Threading.Tasks;
using System.Globalization;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>A message in <see cref="LiteNotificationList"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Title">What happened.</param>
/// <param name="Time">When, as people say it, such as "5 min ago".</param>
/// <param name="Description">Up to two lines about it.</param>
/// <param name="IsUnread">A dot marks it as new.</param>
/// <param name="Person">Who it is about. Without a person it shows a bell.</param>
public sealed record LiteNotification(string Id, string Title, string Time, string? Description = null, bool IsUnread = false, LitePerson? Person = null)
{
    /// <summary>Up to two answers, such as Accept and Decline.</summary>
    public IReadOnlyList<(string Name, Action Invoke)> Actions { get; init; } = [];
}

/// <summary>What happened while people were away, with All and Unread. Mark a message as read in <see cref="Selected"/>.</summary>
public sealed partial class LiteNotificationList : UserControl
{
    /// <summary>Identifies <see cref="Items"/>.</summary>
    public static readonly DependencyProperty ItemsProperty = Property<LiteNotificationList, IReadOnlyList<LiteNotification>>(nameof(Items), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Footer"/>.</summary>
    public static readonly DependencyProperty FooterProperty = Property<LiteNotificationList, FrameworkElement?>(nameof(Footer), null, c => c._kit.Changed());

    private readonly Kit _kit;
    private bool _onlyUnread;

    /// <summary>Creates it empty.</summary>
    public LiteNotificationList()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People opened a message.</summary>
    public event EventHandler<LiteNotification>? Selected;

    /// <summary>People want all messages marked as read.</summary>
    public event EventHandler? AllRead;

    /// <summary>The messages, the newest first.</summary>
    public IReadOnlyList<LiteNotification> Items { get => (IReadOnlyList<LiteNotification>)GetValue(ItemsProperty); set => SetValue(ItemsProperty, value); }

    /// <summary>Something under the list, such as a See all button.</summary>
    public FrameworkElement? Footer { get => (FrameworkElement?)GetValue(FooterProperty); set => SetValue(FooterProperty, value); }

    private void Update()
    {
        var words = NavigationKit.Words;
        var shown = Items.Where(item => item.IsUnread || !_onlyUnread).ToList();
        var read = _kit.Button(words.MarkAllRead, () => AllRead?.Invoke(this, EventArgs.Empty), "SubtleButtonStyle");
        read.IsEnabled = Items.Any(item => item.IsUnread);
        var head = Kit.Columns("*,Auto", 8, _kit.Heading(words.Notifications), read);
        head.Margin = new Thickness(16, 8, 8, 0);
        var filter = _kit.Choices(words.Notifications, _onlyUnread ? 1 : 0, i =>
        {
            _onlyUnread = i == 1;
            _kit.Update();
        }, words.All, words.Unread);
        filter.Margin = new Thickness(4, 0, 4, 0);

        UIElement body;
        if (shown.Count == 0)
        {
            var tile = _kit.Tile("\uEA8F");
            tile.HorizontalAlignment = HorizontalAlignment.Center;
            var empty = Kit.Column(4, tile, _kit.Text(_onlyUnread ? words.CaughtUp : words.NoNotifications, "ChatStrong"), _kit.Text(_onlyUnread ? words.CaughtUpText : words.NoNotificationsText, "ChatCaption"));
            foreach (var text in empty.Children.Cast<FrameworkElement>()) text.HorizontalAlignment = HorizontalAlignment.Center;
            empty.Margin = new Thickness(40);
            body = empty;
        }
        else
        {
            var rows = Kit.Column(0);
            foreach (var item in shown)
            {
                rows.Children.Add(Row(item));
                rows.Children.Add(_kit.Line());
            }
            body = new ScrollViewer { Content = rows };
        }
        var foot = Footer is null ? null : _kit.Host(Footer);
        if (foot is not null) (foot.HorizontalAlignment, foot.Margin) = (HorizontalAlignment.Center, new Thickness(8));
        Content = Kit.Rows("Auto,Auto,Auto,*,Auto", head, filter, _kit.Line(), body, foot);
    }

    private StackPanel Row(LiteNotification item)
    {
        var words = NavigationKit.Words;
        var title = _kit.Text(item.Title, item.IsUnread ? "ChatStrong" : "ChatText");
        var details = _kit.Text(item.Description, "ChatMuted");
        details.MaxLines = 2;
        details.TextTrimming = TextTrimming.CharacterEllipsis;
        var text = Kit.Column(2, title, item.Description is null ? null : details, _kit.Text(item.Time, "ChatCaption"));
        FrameworkElement mark = item.Person is { } person ? _kit.Person(person, 32) : _kit.Tile("\uEA8F");
        mark.VerticalAlignment = VerticalAlignment.Top;
        var dot = _kit.Dot("LiteLink");
        (dot.VerticalAlignment, dot.Margin, dot.Opacity) = (VerticalAlignment.Top, new Thickness(0, 6, 0, 0), item.IsUnread ? 1 : 0);
        var button = _kit.RowButton(Kit.Columns("Auto,*,Auto", 12, mark, text, dot), Kit.Join(item.IsUnread ? words.Unread : null, item.Title, item.Description, item.Time), () => Selected?.Invoke(this, item), 12);
        button.Padding = new Thickness(12, 10, 12, 10);
        button.CornerRadius = default;
        var row = Kit.Column(0, button);
        if (item.Actions.Count > 0)
        {
            var actions = Kit.Row(8, [.. item.Actions.Take(2).Select((action, i) => _kit.Button(action.Name, action.Invoke, i == 0 ? "AccentButtonStyle" : null))]);
            actions.Margin = new Thickness(56, 0, 12, 12);
            row.Children.Add(actions);
        }
        return row;
    }
}

/// <summary>A bell for the title bar with the number of unread messages. It opens <see cref="LiteNotificationList"/> in a flyout.</summary>
public sealed partial class LiteNotificationCenter : UserControl
{
    /// <summary>Identifies <see cref="Items"/>.</summary>
    public static readonly DependencyProperty ItemsProperty = Property<LiteNotificationCenter, IReadOnlyList<LiteNotification>>(nameof(Items), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="Footer"/>.</summary>
    public static readonly DependencyProperty FooterProperty = Property<LiteNotificationCenter, FrameworkElement?>(nameof(Footer), null, c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly LiteNotificationList _list = new() { Width = 380, MaxHeight = 480 };
    private readonly Flyout _flyout;

    /// <summary>Creates it without messages.</summary>
    public LiteNotificationCenter()
    {
        var look = new Style(typeof(FlyoutPresenter));
        look.Setters.Add(new Setter(Control.PaddingProperty, new Thickness(0)));
        look.Setters.Add(new Setter(MaxWidthProperty, 400d));
        _flyout = new Flyout { Content = _list, FlyoutPresenterStyle = look, Placement = FlyoutPlacementMode.BottomEdgeAlignedRight };
        _list.Selected += (_, item) =>
        {
            _flyout.Hide();
            Selected?.Invoke(this, item);
        };
        _list.AllRead += (_, _) => AllRead?.Invoke(this, EventArgs.Empty);
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>People opened a message.</summary>
    public event EventHandler<LiteNotification>? Selected;

    /// <summary>People want all messages marked as read.</summary>
    public event EventHandler? AllRead;

    /// <summary>The messages, the newest first.</summary>
    public IReadOnlyList<LiteNotification> Items { get => (IReadOnlyList<LiteNotification>)GetValue(ItemsProperty); set => SetValue(ItemsProperty, value); }

    /// <summary>Something under the list, such as a See all button.</summary>
    public FrameworkElement? Footer { get => (FrameworkElement?)GetValue(FooterProperty); set => SetValue(FooterProperty, value); }

    private void Update()
    {
        int unread = Items.Count(item => item.IsUnread);
        string count = unread > 99 ? "99+" : $"{unread}";
        _list.RequestedTheme = ActualTheme;
        _list.Items = Items;
        _list.Footer = Footer;
        var bell = _kit.IconButton("\uEA8F", unread > 0 ? NavigationKit.Words.NotificationsUnread(count) : NavigationKit.Words.Notifications, Open);
        (bell.Width, bell.Height) = (40, 40);
        var all = new Grid { Children = { bell } };
        if (unread > 0)
        {
            var number = _kit.Text(count, "ChatCaption", "LitePrimaryFg", oneLine: true);
            (number.FontSize, number.LineHeight, number.HorizontalAlignment) = (11, 16, HorizontalAlignment.Center);
            AutomationProperties.SetAccessibilityView(number, AccessibilityView.Raw);
            all.Children.Add(new Border
            {
                MinWidth = 16,
                Height = 16,
                Padding = new Thickness(4, 0, 4, 0),
                CornerRadius = new CornerRadius(8),
                Background = _kit.Brush("LiteDangerSolid"),
                HorizontalAlignment = HorizontalAlignment.Left,
                VerticalAlignment = VerticalAlignment.Top,
                Margin = new Thickness(20, 2, 0, 0),
                IsHitTestVisible = false,
                Child = number,
            });
        }
        Content = all;
    }

    private void Open()
    {
        if (Content is FrameworkElement bell) _flyout.ShowAt(bell);
    }
}
