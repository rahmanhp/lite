using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>What people booked in <see cref="LiteBookMeetingBlock"/>.</summary>
public sealed class LiteMeetingBookingEventArgs : EventArgs
{
    public DateOnly Day { get; init; }
    public string Time { get; init; } = "";
    public string Name { get; init; } = "";
    public string Email { get; init; } = "";
    public IReadOnlyList<string> Guests { get; init; } = [];
    public string Notes { get; init; } = "";
}

/// <summary>The words of <see cref="LiteBookMeetingBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteBookMeetingWords
{
    public string Host { get; set; } = "Ana Putri";
    public string Heading { get; set; } = "Meet the design team";
    public string Text { get; set; } = "Show us what you are working on, and we help you with the next step.";
    public string Length { get; set; } = "30 minutes";
    public string Place { get; set; } = "Video call";
    public string Zone { get; set; } = "Jakarta time, GMT+7";
    public string Pick { get; set; } = "Pick a time";
    public string NoTimes { get; set; } = "No free time on this day. Try another one.";
    public string Back { get; set; } = "Other time";
    public string Name { get; set; } = "Your name";
    public string Email { get; set; } = "Email";
    public string Guests { get; set; } = "Guests";
    public string GuestsHint { get; set; } = "Email addresses, press Enter after each.";
    public string Notes { get; set; } = "What do you want to talk about?";
    public string Book { get; set; } = "Book this time";
    public string Booked { get; set; } = "It is in the calendar";

    /// <summary>{0} is the email of the person.</summary>
    public string BookedText { get; set; } = "The invitation is on its way to {0}.";
    public string Change { get; set; } = "Change the time";
}

/// <summary>Book a meeting in two steps: a day with its free times, then who comes. Days without free times are off.</summary>
public sealed partial class LiteBookMeetingBlock : UserControl
{
    private const double Narrow = 640;
    private DateOnly? _day;
    private string? _time;
    private bool _isBooked;

    public LiteBookMeetingBlock()
    {
        InitializeComponent();
        Guests.IsValid = IsEmail;
        Loaded += (_, _) => Start();
    }

    /// <summary>The person books the meeting.</summary>
    public event EventHandler<LiteMeetingBookingEventArgs>? BookClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteBookMeetingWords Words { get; set; } = new();

    /// <summary>Earlier days can't be chosen. Set it before the block is shown.</summary>
    public DateOnly Today { get; set; } = DateOnly.FromDateTime(DateTime.Now);

    /// <summary>The free times of a day, such as "9:30". The default is an example: working days have six.</summary>
    public Func<DateOnly, IReadOnlyList<string>> TimesFor { get; set; } = day => day.DayOfWeek switch
    {
        DayOfWeek.Saturday or DayOfWeek.Sunday => [],
        _ => ["9:30", "10:00", "11:30", "13:00", "14:30", "16:00"],
    };

    /// <summary>The day that is open. At first it is the next one with a free time.</summary>
    public DateOnly Day { get => _day ?? Today; set => _day = value; }

    /// <summary>The time that is chosen, or null while people look for one.</summary>
    public string? Time
    {
        get => _time;
        set
        {
            _time = value;
            if (IsLoaded) Update();
        }
    }

    private void Start()
    {
        _day ??= Enumerable.Range(0, 60).Select(Today.AddDays).FirstOrDefault(day => TimesFor(day).Count > 0, Today);
        Calendar.MinDate = At(Today);
        Calendar.MaxDate = At(Today.AddYears(1));
        Calendar.IsTodayHighlighted = Today == DateOnly.FromDateTime(DateTime.Now);
        Calendar.SetDisplayDate(At(Day));
        if (Calendar.SelectedDates.Count == 0 && TimesFor(Day).Count > 0) Calendar.SelectedDates.Add(At(Day));
        Update();
    }

    private void Update()
    {
        var times = TimesFor(Day);
        string moment = $"{Day:D}, {Time}";
        Choose.Visibility = Time is null ? Visibility.Visible : Visibility.Collapsed;
        Guest.Visibility = Time is not null && !_isBooked ? Visibility.Visible : Visibility.Collapsed;
        Done.Visibility = Time is not null && _isBooked ? Visibility.Visible : Visibility.Collapsed;
        DayText.Text = $"{Day:D}";
        TimeList.ItemsSource = times;
        NoTimes.Visibility = times.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        Moment.Text = BookedMoment.Text = moment;
        BookedText.Text = string.Format(Words.BookedText, EmailBox.Text.Trim());
    }

    /// <summary>Noon, so that no time zone moves it to another day.</summary>
    private static DateTimeOffset At(DateOnly day) => new(day.ToDateTime(new TimeOnly(12, 0)));

    private static bool IsEmail(string text) => Regex.IsMatch(text, @"^[^@\s]+@[^@\s]+\.[^@\s]+$");

    private void OnSize(object sender, SizeChangedEventArgs e)
    {
        bool isNarrow = e.NewSize.Width < Narrow;
        Second.Width = isNarrow ? new GridLength(0) : GridLength.Auto;
        Third.Width = new GridLength(isNarrow ? 0 : 160);
        Grid.SetColumn(Calendar, isNarrow ? 0 : 1);
        Grid.SetRow(Calendar, isNarrow ? 1 : 0);
        Grid.SetColumn(Times, isNarrow ? 0 : 2);
        Grid.SetRow(Times, isNarrow ? 2 : 0);
    }

    private void OnDayItem(CalendarView sender, CalendarViewDayItemChangingEventArgs args)
    {
        if (!args.InRecycleQueue) args.Item.IsBlackout = TimesFor(DateOnly.FromDateTime(args.Item.Date.LocalDateTime)).Count == 0;
    }

    private void OnDay(CalendarView sender, CalendarViewSelectedDatesChangedEventArgs args)
    {
        if (args.AddedDates.Count == 0) return;
        _day = DateOnly.FromDateTime(args.AddedDates[0].LocalDateTime);
        Update();
    }

    private void OnTime(object sender, RoutedEventArgs e) => Time = (string)((Button)sender).Content;

    private void OnBack(object sender, RoutedEventArgs e)
    {
        _isBooked = false;
        Time = null;
    }

    private void OnText(object sender, TextChangedEventArgs e) =>
        BookButton.IsEnabled = NameBox.Text.Trim().Length > 0 && IsEmail(EmailBox.Text.Trim());

    private void OnBook(object sender, RoutedEventArgs e)
    {
        _isBooked = true;
        Update();
        BookClick?.Invoke(this, new()
        {
            Day = Day,
            Time = Time ?? "",
            Name = NameBox.Text.Trim(),
            Email = EmailBox.Text.Trim(),
            Guests = Guests.Tags,
            Notes = Notes.Text.Trim(),
        });
    }
}
