using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One event of a <see cref="LiteEventCalendar"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Title">What it is.</param>
/// <param name="Start">When it starts.</param>
/// <param name="End">When it ends. For an event of whole days this is the last day, included. Without it: an hour, or one day.</param>
/// <param name="IsAllDay">Takes whole days: the times do not count.</param>
/// <param name="Tone">The color.</param>
/// <param name="Place">Where it is.</param>
public sealed record LiteCalendarEvent(
    string Id, string Title, DateTime Start, DateTime? End = null, bool IsAllDay = false, LiteDataTone Tone = LiteDataTone.Blue, string? Place = null)
{
    internal DateTime Until => End ?? (IsAllDay ? Start : Start.AddHours(1));

    internal bool IsOn(DateTime day) => Start < day.AddDays(1) && (Until > day || Start >= day || IsAllDay && Until.Date == day);

    /// <summary>Has a place in the hours of one day.</summary>
    internal bool IsTimed => !IsAllDay && Start.Date == Until.Date;
}

/// <summary>What a <see cref="LiteEventCalendar"/> shows.</summary>
public enum LiteCalendarView
{
    /// <summary>A month, and the events of the chosen day under it.</summary>
    Month,

    /// <summary>The hours of a week.</summary>
    Week,

    /// <summary>The events of a month, day by day.</summary>
    List,
}

/// <summary>
/// Events in a month, a week or a list. The names of the days, the first day of the week and the hours follow the language
/// and region of the app.
/// </summary>
public sealed partial class LiteEventCalendar : UserControl
{
    /// <summary>Identifies <see cref="Events"/>.</summary>
    public static readonly DependencyProperty EventsProperty = Property<LiteEventCalendar, IReadOnlyList<LiteCalendarEvent>>(nameof(Events), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="View"/>.</summary>
    public static readonly DependencyProperty ViewProperty = Property<LiteEventCalendar, LiteCalendarView>(nameof(View), LiteCalendarView.Month, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Day"/>.</summary>
    public static readonly DependencyProperty DayProperty = Property<LiteEventCalendar, DateTime>(nameof(Day), DateTime.Today, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Today"/>.</summary>
    public static readonly DependencyProperty TodayProperty = Property<LiteEventCalendar, DateTime>(nameof(Today), DateTime.Today, c => c._kit.Changed());

    /// <summary>Identifies <see cref="CanOpen"/>.</summary>
    public static readonly DependencyProperty CanOpenProperty = Property<LiteEventCalendar, bool>(nameof(CanOpen), false, c => c._kit.Changed());

    private readonly Kit _kit;
    private const double Gutter = 56, Hour = 48;

    /// <summary>Creates a calendar of this month without events.</summary>
    public LiteEventCalendar()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person chose an event.</summary>
    public event EventHandler<LiteCalendarEvent>? EventClick;

    /// <summary>The events, in any order.</summary>
    public IReadOnlyList<LiteCalendarEvent> Events { get => (IReadOnlyList<LiteCalendarEvent>)GetValue(EventsProperty); set => SetValue(EventsProperty, value); }

    /// <summary>Month, week or list. People switch it too.</summary>
    public LiteCalendarView View { get => (LiteCalendarView)GetValue(ViewProperty); set => SetValue(ViewProperty, value); }

    /// <summary>The chosen day, which also says what month or week shows.</summary>
    public DateTime Day { get => (DateTime)GetValue(DayProperty); set => SetValue(DayProperty, value); }

    /// <summary>The day that is marked as today.</summary>
    public DateTime Today { get => (DateTime)GetValue(TodayProperty); set => SetValue(TodayProperty, value); }

    /// <summary>Makes the events buttons.</summary>
    public bool CanOpen { get => (bool)GetValue(CanOpenProperty); set => SetValue(CanOpenProperty, value); }

    private static DateTimeFormatInfo Format => CultureInfo.CurrentCulture.DateTimeFormat;

    private static DateTime WeekOf(DateTime day) => day.Date.AddDays(-(((int)day.DayOfWeek - (int)Format.FirstDayOfWeek + 7) % 7));

    private static string DayName(DateTime day) => $"{day.ToString("dddd", CultureInfo.CurrentCulture)}, {day.ToString("M", CultureInfo.CurrentCulture)}";

    private static string Time(LiteCalendarEvent item) =>
        item.IsAllDay ? DataKit.Words.AllDay : $"{item.Start.ToString("t", CultureInfo.CurrentCulture)} – {item.Until.ToString("t", CultureInfo.CurrentCulture)}";

    private List<LiteCalendarEvent> On(DateTime day) => [.. Events.Where(item => item.IsOn(day)).OrderBy(item => item.IsAllDay ? 0 : 1).ThenBy(item => item.Start)];

    private void Update()
    {
        var views = _kit.Keep(new SelectorBar { HorizontalAlignment = HorizontalAlignment.Left });
        AutomationProperties.SetName(views, DataKit.Words.View);
        string[] names = [DataKit.Words.Month, DataKit.Words.Week, DataKit.Words.List];
        for (int i = 0; i < names.Length; i++) views.Items.Add(new SelectorBarItem { Text = names[i], IsSelected = i == (int)View });
        views.SelectionChanged += (_, _) =>
        {
            int chosen = views.Items.IndexOf(views.SelectedItem);
            if (chosen >= 0 && chosen != (int)View) DispatcherQueue.TryEnqueue(() => View = (LiteCalendarView)chosen);
        };
        var head = Kit.Columns("*,Auto,Auto,Auto", 4, _kit.Heading(Day.ToString("Y", CultureInfo.CurrentCulture)),
            _kit.Button(DataKit.Words.Today, () => Day = Today), _kit.IconButton("\uE76B", DataKit.Words.Previous, () => Move(-1)),
            _kit.IconButton("\uE76C", DataKit.Words.Next, () => Move(1)));
        head.Padding = new Thickness(16, 8, 8, 0);
        views.Margin = new Thickness(4, 0, 0, 4);
        Content = _kit.Card(Kit.Column(0, head, views, View switch
        {
            LiteCalendarView.Week => Week(),
            LiteCalendarView.List => List(),
            _ => Kit.Column(0, Month(), _kit.Line(), DayEvents(Day.Date)),
        }), 0);
    }

    private void Move(int by) => Day = View == LiteCalendarView.Week ? Day.AddDays(by * 7) : Day.AddMonths(by);

    private Grid Month()
    {
        var month = new DateTime(Day.Year, Day.Month, 1);
        var first = WeekOf(month);
        int weeks = (int)Math.Ceiling(((month - first).Days + DateTime.DaysInMonth(Day.Year, Day.Month)) / 7d);
        var grid = Kit.Columns("*,*,*,*,*,*,*", 0);
        grid.Padding = new Thickness(8, 0, 8, 8);
        for (int i = 0; i <= weeks; i++) grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        for (int i = 0; i < 7; i++)
        {
            var name = WeekDay(first.AddDays(i));
            name.Margin = new Thickness(0, 0, 0, 4);
            Grid.SetColumn(name, i);
            grid.Children.Add(name);
        }
        for (int i = 0; i < weeks * 7; i++)
        {
            var day = MonthDay(first.AddDays(i));
            Grid.SetColumn(day, i % 7);
            Grid.SetRow(day, i / 7 + 1);
            grid.Children.Add(day);
        }
        return grid;
    }

    private TextBlock WeekDay(DateTime day)
    {
        var name = _kit.Text(Format.GetAbbreviatedDayName(day.DayOfWeek), "ChatCaption", oneLine: true);
        name.HorizontalAlignment = HorizontalAlignment.Center;
        AutomationProperties.SetAccessibilityView(name, AccessibilityView.Raw);
        return name;
    }

    private Button MonthDay(DateTime date)
    {
        var here = On(date);
        var cell = new StackPanel { Spacing = 2, Height = 80 };
        cell.Children.Add(Number(date, date.Month != Day.Month));
        foreach (var item in here.Take(2)) cell.Children.Add(Box(item, false));
        if (here.Count > 2)
        {
            var more = _kit.Text($"+{here.Count - 2}", "ChatCaption", oneLine: true);
            more.HorizontalAlignment = HorizontalAlignment.Center;
            more.FontSize = 11;
            more.LineHeight = 12;
            cell.Children.Add(more);
        }
        var button = _kit.RowButton(cell, Kit.Join(DayName(date), date == Today.Date ? DataKit.Words.Today : null, here.Count == 0 ? null : DataKit.Words.Events(here.Count)), () => Day = date, 1);
        button.Padding = new Thickness(1);
        button.VerticalContentAlignment = VerticalAlignment.Top;
        if (date == Day.Date) AutomationProperties.SetItemStatus(button, DataKit.Words.View);
        return button;
    }

    private Border Number(DateTime date, bool isQuiet = false)
    {
        bool isChosen = date == Day.Date, isToday = date == Today.Date;
        var text = _kit.Text(date.Day.ToString(CultureInfo.CurrentCulture), isChosen || isToday ? "ChatStrong" : "ChatText",
            isChosen ? "LitePrimaryFg" : isToday ? "LiteLink" : isQuiet ? "LiteFgSubtle" : null, true);
        text.HorizontalAlignment = HorizontalAlignment.Center;
        return new Border
        {
            Width = 28,
            Height = 28,
            CornerRadius = new CornerRadius(14),
            HorizontalAlignment = HorizontalAlignment.Center,
            Background = isChosen ? _kit.Brush("LitePrimary") : null,
            BorderBrush = _kit.Brush("LiteLink"),
            BorderThickness = new Thickness(isToday && !isChosen ? 1 : 0),
            Child = text,
        };
    }

    /// <summary>An event as a small box with its name.</summary>
    private FrameworkElement Box(LiteCalendarEvent item, bool isButton)
    {
        var text = _kit.Text(item.Title, "ChatCaption", item.Tone.Solid(), true);
        text.FontSize = 11;
        text.LineHeight = 14;
        text.VerticalAlignment = VerticalAlignment.Top;
        if (!isButton || !CanOpen)
        {
            return Kit.Say(new Border { Background = _kit.Brush(item.Tone.Soft()), CornerRadius = new CornerRadius(4), Padding = new Thickness(4, 1, 4, 1), Child = text }, Said(item));
        }
        var button = _kit.RowButton(text, Said(item), () => EventClick?.Invoke(this, item), 4);
        button.Padding = new Thickness(4, 1, 4, 1);
        button.Background = _kit.Brush(item.Tone.Soft());
        button.VerticalAlignment = VerticalAlignment.Stretch;
        button.VerticalContentAlignment = VerticalAlignment.Top;
        button.MinHeight = 0;
        ToolTipService.SetToolTip(button, $"{item.Title}\n{Time(item)}");
        return button;
    }

    private static string Said(LiteCalendarEvent item) => Kit.Join(item.Title, DayName(item.Start), Time(item), item.Place);

    private StackPanel List()
    {
        var list = new StackPanel();
        for (int i = 1; i <= DateTime.DaysInMonth(Day.Year, Day.Month); i++)
        {
            var date = new DateTime(Day.Year, Day.Month, i);
            if (!Events.Any(item => item.IsOn(date))) continue;
            list.Children.Add(_kit.Line());
            list.Children.Add(DayEvents(date));
        }
        if (list.Children.Count == 0) list.Children.Add(new Border { Padding = new Thickness(16), Child = _kit.Text(DataKit.Words.NothingPlanned, "ChatMuted") });
        return list;
    }

    private StackPanel DayEvents(DateTime date)
    {
        var here = On(date);
        var list = new StackPanel { Padding = new Thickness(16, 12, 16, 12), Spacing = 4 };
        list.Children.Add(_kit.Heading(DayName(date), "ChatCaption"));
        if (here.Count == 0) list.Children.Add(_kit.Text(DataKit.Words.NothingPlanned, "ChatMuted"));
        foreach (var item in here)
        {
            var edge = new Border { Width = 4, CornerRadius = new CornerRadius(2), Background = _kit.Brush(item.Tone.Solid()) };
            var details = string.Join(" · ", new[] { Time(item), item.Place }.Where(part => !string.IsNullOrEmpty(part)));
            list.Children.Add(_kit.Row(Kit.Columns("Auto,*", 12, edge, _kit.Lines(item.Title, details)), Kit.Join(item.Title, Time(item), item.Place),
                CanOpen ? () => EventClick?.Invoke(this, item) : null, 0));
        }
        return list;
    }

    private Grid Week()
    {
        var first = WeekOf(Day);
        var days = Enumerable.Range(0, 7).Select(i => first.AddDays(i)).ToList();
        var here = Events.Where(item => days.Any(item.IsOn)).OrderBy(item => item.Start).ToList();
        var timed = here.Where(item => item.IsTimed).ToList();
        string widths = Gutter.ToString(CultureInfo.InvariantCulture) + ",*,*,*,*,*,*,*";

        var head = Kit.Columns(widths, 0);
        for (int i = 0; i < 7; i++)
        {
            var date = days[i];
            var button = _kit.RowButton(Kit.Column(2, WeekDay(date), Number(date)), DayName(date), () => Day = date, 0);
            Grid.SetColumn(button, i + 1);
            head.Children.Add(button);
        }
        foreach (var item in here.Where(item => !item.IsTimed))
        {
            int from = days.FindIndex(item.IsOn), to = days.FindLastIndex(item.IsOn);
            var box = Box(item, true);
            box.Margin = new Thickness(1);
            Grid.SetRow(box, head.RowDefinitions.Count + 1);
            if (head.RowDefinitions.Count == 0) head.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            head.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            Grid.SetRow(box, head.RowDefinitions.Count - 1);
            Grid.SetColumn(box, from + 1);
            Grid.SetColumnSpan(box, to - from + 1);
            head.Children.Add(box);
        }

        var hours = Kit.Columns(widths, 0);
        for (int hour = 0; hour < 24; hour++)
        {
            hours.RowDefinitions.Add(new RowDefinition { Height = new GridLength(Hour) });
            var line = new Border { BorderBrush = _kit.Brush("LiteLine"), BorderThickness = new Thickness(0, hour == 0 ? 0 : 1, 0, 0) };
            Grid.SetRow(line, hour);
            Grid.SetColumnSpan(line, 8);
            hours.Children.Add(line);
            if (hour == 0) continue;
            var name = _kit.Text(DateTime.Today.AddHours(hour).ToString("t", CultureInfo.CurrentCulture), "ChatCaption", oneLine: true);
            name.FontSize = 11;
            name.VerticalAlignment = VerticalAlignment.Top;
            name.HorizontalAlignment = HorizontalAlignment.Right;
            name.Margin = new Thickness(0, 2, 6, 0);
            AutomationProperties.SetAccessibilityView(name, AccessibilityView.Raw);
            Grid.SetRow(name, hour);
            hours.Children.Add(name);
        }
        for (int i = 0; i < 7; i++)
        {
            var day = new Grid { BorderBrush = _kit.Brush("LiteLine"), BorderThickness = new Thickness(1, 0, 0, 0) };
            Grid.SetColumn(day, i + 1);
            Grid.SetRowSpan(day, 24);
            foreach (var (item, lane, count) in Lanes(timed.Where(item => item.Start.Date == days[i])))
            {
                var box = Box(item, true);
                box.Margin = new Thickness(1, Hour * item.Start.TimeOfDay.TotalHours + 1, 1, 0);
                box.Height = Math.Max(20, Hour * (item.Until - item.Start).TotalHours - 2);
                box.VerticalAlignment = VerticalAlignment.Top;
                var share = new Grid();
                for (int c = 0; c < count; c++) share.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                Grid.SetColumn(box, lane);
                share.Children.Add(box);
                day.Children.Add(share);
            }
            hours.Children.Add(day);
        }
        var scroll = new ScrollViewer { Content = hours, Height = 360 };
        // Starts just before the first event, not at midnight.
        int start = timed.Count == 0 ? 8 : Math.Max(0, timed.Min(item => item.Start.Hour) - 1);
        scroll.Loaded += (_, _) => scroll.ChangeView(null, start * Hour, null, true);
        var line2 = _kit.Line();
        line2.Margin = new Thickness(0, 4, 0, 0);
        return Kit.Rows("Auto,Auto,Auto", head, line2, scroll);
    }

    /// <summary>Puts events at the same time next to each other: each with its lane and how many lanes there are.</summary>
    internal static List<(LiteCalendarEvent Event, int Lane, int Count)> Lanes(IEnumerable<LiteCalendarEvent> events)
    {
        var placed = new List<(LiteCalendarEvent, int, int)>();
        var group = new List<(LiteCalendarEvent Event, int Lane)>();
        var ends = new List<DateTime>();
        void Close()
        {
            placed.AddRange(group.Select(item => (item.Event, item.Lane, ends.Count)));
            group.Clear();
            ends.Clear();
        }
        foreach (var item in events.OrderBy(item => item.Start))
        {
            if (ends.Count > 0 && ends.All(end => end <= item.Start)) Close();
            int free = ends.FindIndex(end => end <= item.Start);
            if (free < 0)
            {
                free = ends.Count;
                ends.Add(item.Until);
            }
            else
            {
                ends[free] = item.Until;
            }
            group.Add((item, free));
        }
        Close();
        return placed;
    }
}
