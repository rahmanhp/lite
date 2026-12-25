using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>How a <see cref="LiteRecord"/> is doing.</summary>
public enum LiteRecordStatus
{
    Active,
    Trial,
    Paused,
}

/// <summary>A name and its value in the panel of <see cref="LiteRecordPanelBlock"/>.</summary>
/// <param name="name">Such as Plan.</param>
/// <param name="value">What it is.</param>
public sealed class LiteRecordFact(string name, string value)
{
    public string Name { get; } = name;
    public string Value { get; } = value;
}

/// <summary>Something that happened, in the panel of <see cref="LiteRecordPanelBlock"/>.</summary>
/// <param name="text">What and when.</param>
public sealed class LiteRecordNote(string text)
{
    public string Text { get; } = text;
}

/// <summary>One record of <see cref="LiteRecordPanelBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">A name people know.</param>
/// <param name="email">Where to reach them.</param>
/// <param name="status">How it is doing.</param>
public sealed class LiteRecord(string id, string name, string email, LiteRecordStatus status)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Email { get; } = email;
    public LiteRecordStatus Status { get; } = status;

    /// <summary>What the panel shows once the record is open.</summary>
    public IReadOnlyList<LiteRecordFact> Facts { get; set; } = [];

    /// <summary>The newest first.</summary>
    public IReadOnlyList<LiteRecordNote> Activity { get; set; } = [];
    public bool IsActive => Status == LiteRecordStatus.Active;
    public bool IsTrial => Status == LiteRecordStatus.Trial;
    public bool IsPaused => Status == LiteRecordStatus.Paused;

    /// <summary>What Narrator reads for the row.</summary>
    public override string ToString() => Name;
}

/// <summary>The words of <see cref="LiteRecordPanelBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteRecordPanelWords
{
    public string Heading { get; set; } = "Customers";
    public string Status { get; set; } = "Status";
    public string Active { get; set; } = "Active";
    public string Trial { get; set; } = "Trial";
    public string Paused { get; set; } = "Paused";

    /// <summary>{0} is the number of the open record and {1} how many there are.</summary>
    public string Position { get; set; } = "{0} of {1}";
    public string Previous { get; set; } = "Previous customer";
    public string Next { get; set; } = "Next customer";
    public string Close { get; set; } = "Close";
    public string Activity { get; set; } = "Latest activity";
    public string Message { get; set; } = "Send message";
    public string Edit { get; set; } = "Edit";
    public IReadOnlyList<LiteRecord> Records { get; set; } =
    [
        new("biru", "Studio Biru", "hello@example.com", LiteRecordStatus.Active)
        {
            Facts = [new("Plan", "Team, 12 seats"), new("Owner", "Ana Putri"), new("Customer since", "March 2025")],
            Activity = [new("Paid the December invoice, yesterday"), new("Added 2 seats, 12 December")],
        },
        new("kopi", "Kopi Nusantara", "team@example.com", LiteRecordStatus.Trial)
        {
            Facts = [new("Plan", "Team, 5 seats"), new("Owner", "Dina Kusuma"), new("Customer since", "December 2026")],
            Activity = [new("Invited 3 people, today"), new("Started a trial, 20 December")],
        },
        new("rute", "Rute Timur", "ops@example.com", LiteRecordStatus.Paused)
        {
            Facts = [new("Plan", "Free"), new("Owner", "Bima Surya"), new("Customer since", "June 2024")],
            Activity = [new("Paused the plan, 1 December"), new("Asked for an invoice, 28 November")],
        },
    ];
}

/// <summary>
/// A list that opens each record in a panel beside it, with buttons to go to the previous and next one without closing it. In a
/// narrow window the panel covers the list.
/// </summary>
public sealed partial class LiteRecordPanelBlock : UserControl
{
    private const double Narrow = 640;
    private string? _selectedId;

    public LiteRecordPanelBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            List.ItemsSource = Words.Records;
            Open();
        };
    }

    /// <summary>The person writes to the record with this id.</summary>
    public event EventHandler<string>? MessageClick;

    /// <summary>The person edits the record with this id.</summary>
    public event EventHandler<string>? EditClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteRecordPanelWords Words { get; set; } = new();

    /// <summary>The open record, or null when the panel is closed.</summary>
    public string? SelectedId
    {
        get => _selectedId;
        set
        {
            _selectedId = value;
            if (IsLoaded) Open();
        }
    }

    private void Open()
    {
        var record = Words.Records.FirstOrDefault(item => item.Id == SelectedId);
        List.SelectedItem = record;
        Panel.Visibility = record is null ? Visibility.Collapsed : Visibility.Visible;
        if (record is null) return;
        int index = List.SelectedIndex;
        Position.Text = string.Format(Words.Position, index + 1, Words.Records.Count);
        PreviousButton.IsEnabled = index > 0;
        NextButton.IsEnabled = index < Words.Records.Count - 1;
        RecordName.Text = record.Name;
        RecordEmail.Text = record.Email;
        Facts.ItemsSource = record.Facts.Prepend(new LiteRecordFact(Words.Status, Word(record.Status))).ToList();
        Activity.ItemsSource = record.Activity;
    }

    private string Word(LiteRecordStatus status) => status switch
    {
        LiteRecordStatus.Active => Words.Active,
        LiteRecordStatus.Trial => Words.Trial,
        _ => Words.Paused,
    };

    private void Fit(double width) => Panel.Width = width < Narrow ? width : 300;

    private void OnSize(object sender, SizeChangedEventArgs e) => Fit(e.NewSize.Width);

    private void OnPill(object sender, RoutedEventArgs e)
    {
        var text = (TextBlock)sender;
        if (text.DataContext is LiteRecord record) text.Text = Word(record.Status);
    }

    private void OnSelect(object sender, SelectionChangedEventArgs e)
    {
        if (List.SelectedItem is LiteRecord record && record.Id != SelectedId) SelectedId = record.Id;
    }

    private void OnPrevious(object sender, RoutedEventArgs e) => SelectedId = Words.Records[List.SelectedIndex - 1].Id;

    private void OnNext(object sender, RoutedEventArgs e) => SelectedId = Words.Records[List.SelectedIndex + 1].Id;

    private void OnClose(object sender, RoutedEventArgs e) => SelectedId = null;

    private void OnMessage(object sender, RoutedEventArgs e) => MessageClick?.Invoke(this, SelectedId ?? "");

    private void OnEdit(object sender, RoutedEventArgs e) => EditClick?.Invoke(this, SelectedId ?? "");
}
