using System;
using System.Collections.Generic;
using System.Linq;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>One calendar people switch on and off in <see cref="LiteTeamCalendarBlock"/>. The events take its color.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">What people read.</param>
/// <param name="tone">Its color.</param>
/// <param name="events">What is in it.</param>
public sealed class LiteTeamCalendar(string id, string name, LiteDataTone tone, IReadOnlyList<LiteCalendarEvent> events)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public LiteDataTone Tone { get; } = tone;
    public IReadOnlyList<LiteCalendarEvent> Events { get; } = events;

    /// <summary>Events of it can be joined or moved.</summary>
    public bool CanAnswer { get; init; } = true;
}

/// <summary>What someone says to an event.</summary>
/// <param name="eventId">The event.</param>
/// <param name="wantsOtherTime">They ask for another time instead of joining.</param>
public sealed class LiteEventAnswerEventArgs(string eventId, bool wantsOtherTime) : EventArgs
{
    public string EventId { get; } = eventId;
    public bool WantsOtherTime { get; } = wantsOtherTime;
}

/// <summary>The words of <see cref="LiteTeamCalendarBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteTeamCalendarWords
{
    public string Heading { get; set; } = "Team calendar";
    public string Add { get; set; } = "New event";
    public string Join { get; set; } = "Join";
    public string Move { get; set; } = "Suggest another time";
    public string AllDay { get; set; } = "All day";
    public string Close { get; set; } = "Close";
}

/// <summary>When a team meets and who is away. Calendars go on and off, and an event opens in a dialog.</summary>
public sealed partial class LiteTeamCalendarBlock : UserControl
{
    private readonly HashSet<string> _hidden = [];
    private IReadOnlyList<LiteTeamCalendar> _calendars =
    [
        new("team", "Team", LiteDataTone.Blue,
        [
            new("standup", "Standup", On(14, 9), On(14, 9, 15), Place: "Everyone, online"),
            new("review", "Design review", On(16, 10), On(16, 11), Place: "Dina, Bima and Nadia, room 2"),
            new("retro", "Look back", On(18, 15), On(18, 16), Place: "Everyone, room 1"),
        ]),
        new("clients", "Clients", LiteDataTone.Amber,
        [
            new("call", "Call with Harbor Labs", On(16, 13), On(16, 13, 45), Place: "Dina, online"),
            new("visit", "Visit to Northwind", On(22, 9, 30), On(22, 12), Place: "Bima, at their office"),
        ]),
        new("away", "Away", LiteDataTone.Green,
        [
            new("nadia", "Nadia is away", On(7), On(9), true, Place: "Back on Thursday"),
            new("holiday", "Office closed", On(24), On(27), true, Place: "Everyone"),
        ]) { CanAnswer = false },
    ];

    public LiteTeamCalendarBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            Schedule.Today = Today;
            Schedule.Day = Today;
            Show();
        };
    }

    public event EventHandler? AddClick;
    public event EventHandler<LiteEventAnswerEventArgs>? AnswerClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteTeamCalendarWords Words { get; set; } = new();

    /// <summary>The day in view at the start. The example is in December 2026.</summary>
    public DateTime Today { get; set; } = DateTime.Today;

    public IReadOnlyList<LiteTeamCalendar> Calendars
    {
        get => _calendars;
        set
        {
            _calendars = value;
            if (IsLoaded) Show();
        }
    }

    private static DateTime On(int day, int hour = 0, int minute = 0) => new(2026, 12, day, hour, minute, 0);

    private void Show()
    {
        Chips.Filters = [.. Calendars.Select(one => new LiteFilter(one.Id, one.Name) { IsOn = !_hidden.Contains(one.Id) })];
        Update();
    }

    private void Update() => Schedule.Events =
    [
        .. Calendars.Where(one => !_hidden.Contains(one.Id)).SelectMany(one => one.Events.Select(item => item with { Tone = one.Tone })),
    ];

    private void OnFilters(object? sender, EventArgs e)
    {
        _hidden.Clear();
        foreach (var filter in Chips.Filters.Where(filter => !filter.IsOn)) _hidden.Add(filter.Id);
        Update();
    }

    private async void OnEvent(object? sender, LiteCalendarEvent e)
    {
        var calendar = Calendars.First(one => one.Events.Any(item => item.Id == e.Id));
        var facts = new StackPanel { Spacing = 4 };
        string time = e.IsAllDay ? Words.AllDay : e.End is { } end ? $"{e.Start:t} – {end:t}" : $"{e.Start:t}";
        foreach (string? line in new[] { calendar.Name, $"{e.Start:D}", time, e.Place })
        {
            if (line is not null) facts.Children.Add(new TextBlock { Text = line, TextWrapping = TextWrapping.Wrap });
        }
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = e.Title,
            Content = facts,
            PrimaryButtonText = calendar.CanAnswer ? Words.Join : "",
            SecondaryButtonText = calendar.CanAnswer ? Words.Move : "",
            CloseButtonText = Words.Close,
            DefaultButton = calendar.CanAnswer ? ContentDialogButton.Primary : ContentDialogButton.Close,
        };
        var result = await dialog.ShowAsync();
        if (result != ContentDialogResult.None) AnswerClick?.Invoke(this, new(e.Id, result == ContentDialogResult.Secondary));
    }

    private void OnAdd(object sender, RoutedEventArgs e) => AddClick?.Invoke(this, EventArgs.Empty);
}
