using System;
using System.Collections.Generic;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;

namespace LiteDS.Blocks;

/// <summary>Something that can notify people, in <see cref="LiteNotificationSettingsBlock"/>, and the channels it uses.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">A short name.</param>
/// <param name="details">When it happens.</param>
public sealed class LiteNotificationEvent(string id, string name, string details)
{
    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Details { get; } = details;
    public bool Email { get; set; }
    public bool Push { get; set; }
}

/// <summary>When push notifications wait, in <see cref="LiteNotificationSettingsBlock"/>.</summary>
public sealed class LiteQuietHours
{
    public bool IsOn { get; set; }
    public TimeSpan From { get; set; } = new(22, 0, 0);
    public TimeSpan To { get; set; } = new(7, 0, 0);
}

/// <summary>The words of <see cref="LiteNotificationSettingsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteNotificationSettingsWords
{
    public string Heading { get; set; } = "Notifications";
    public string Text { get; set; } = "Choose what reaches you, and where.";
    public string Email { get; set; } = "Email";
    public string Push { get; set; } = "Push";

    /// <summary>{0} is the event and {1} the channel. Narrator reads it for each button.</summary>
    public string Choice { get; set; } = "{0} by {1}";
    public string Quiet { get; set; } = "Quiet hours";
    public string QuietDetails { get; set; } = "Hold push notifications while you rest.";
    public string From { get; set; } = "From";
    public string To { get; set; } = "To";
}

/// <summary>Events with a button for each channel, and quiet hours for push. A change works at once.</summary>
public sealed partial class LiteNotificationSettingsBlock : UserControl
{
    private bool _isReady;

    public LiteNotificationSettingsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            _isReady = false;
            List.ItemsSource = Events;
            FromPicker.SelectedTime = QuietHours.From;
            ToPicker.SelectedTime = QuietHours.To;
            QuietSwitch.IsOn = QuietHours.IsOn;
            _isReady = true;
        };
    }

    /// <summary>The person changed something: <see cref="Events"/> and <see cref="QuietHours"/> have the new values.</summary>
    public event EventHandler? SettingsChanged;

    /// <summary>Set it before the block is shown.</summary>
    public LiteNotificationSettingsWords Words { get; set; } = new();

    /// <summary>What can notify people. The defaults are an example. Set it before the block is shown.</summary>
    public IReadOnlyList<LiteNotificationEvent> Events { get; set; } =
    [
        new("mentions", "Mentions", "When someone writes your name.") { Email = true, Push = true },
        new("tasks", "Assigned tasks", "When a task becomes yours.") { Email = true, Push = true },
        new("comments", "Comments", "On projects you follow.") { Push = true },
        new("summary", "Weekly summary", "Every Monday morning.") { Email = true },
    ];

    /// <summary>Set it before the block is shown.</summary>
    public LiteQuietHours QuietHours { get; set; } = new();

    private void Change() => SettingsChanged?.Invoke(this, EventArgs.Empty);

    private void Describe(FrameworkElement button, object? row, string channel)
    {
        if (row is not LiteNotificationEvent item) return;
        string name = string.Format(Words.Choice, item.Name, channel.ToLowerInvariant());
        AutomationProperties.SetName(button, name);
        ToolTipService.SetToolTip(button, name);
    }

    private void OnEmailRow(FrameworkElement sender, DataContextChangedEventArgs args) => Describe(sender, args.NewValue, Words.Email);

    private void OnPushRow(FrameworkElement sender, DataContextChangedEventArgs args) => Describe(sender, args.NewValue, Words.Push);

    private void OnEmail(object sender, RoutedEventArgs e)
    {
        var button = (ToggleButton)sender;
        if (button.DataContext is not LiteNotificationEvent item) return;
        item.Email = button.IsChecked == true;
        Change();
    }

    private void OnPush(object sender, RoutedEventArgs e)
    {
        var button = (ToggleButton)sender;
        if (button.DataContext is not LiteNotificationEvent item) return;
        item.Push = button.IsChecked == true;
        Change();
    }

    private void OnQuiet(object sender, RoutedEventArgs e)
    {
        Times.Visibility = QuietSwitch.IsOn ? Visibility.Visible : Visibility.Collapsed;
        if (!_isReady) return;
        QuietHours.IsOn = QuietSwitch.IsOn;
        Change();
    }

    private void OnTime(TimePicker sender, TimePickerSelectedValueChangedEventArgs args)
    {
        if (!_isReady) return;
        QuietHours.From = FromPicker.SelectedTime ?? QuietHours.From;
        QuietHours.To = ToPicker.SelectedTime ?? QuietHours.To;
        Change();
    }
}
