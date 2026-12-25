using System;

namespace LiteDS.Components;

/// <summary>
/// The words the navigation, overlay and feedback controls say by themselves. For another language or tone, give your own once,
/// before the first window: <c>LiteNavigationLabels.Current = new() { Done = "Selesai" };</c>
/// </summary>
public sealed class LiteNavigationLabels
{
    /// <summary>The words in use, in English unless you set your own.</summary>
    public static LiteNavigationLabels Current { get; set; } = new();

    /// <summary>"Back".</summary>
    public string Back { get; init; } = "Back";

    /// <summary>"Next".</summary>
    public string Next { get; init; } = "Next";

    /// <summary>"Done".</summary>
    public string Done { get; init; } = "Done";

    /// <summary>"Close".</summary>
    public string CloseOverlay { get; init; } = "Close";

    /// <summary>"Clear selection".</summary>
    public string Clear { get; init; } = "Clear selection";

    /// <summary>"More actions".</summary>
    public string MoreActions { get; init; } = "More actions";

    /// <summary>For example "3 selected".</summary>
    public Func<int, string> Selected { get; init; } = count => $"{count} selected";

    /// <summary>What Narrator says for the chosen one.</summary>
    public string IsSelected { get; init; } = "Selected";

    /// <summary>The name of the choice between the themes.</summary>
    public string Theme { get; init; } = "Theme";

    /// <summary>For example "1 of 4".</summary>
    public Func<int, int, string> Counter { get; init; } = (index, total) => $"{index} of {total}";

    /// <summary>"Previous picture".</summary>
    public string PreviousPicture { get; init; } = "Previous picture";

    /// <summary>"Next picture".</summary>
    public string NextPicture { get; init; } = "Next picture";

    /// <summary>"Zoom in".</summary>
    public string ZoomIn { get; init; } = "Zoom in";

    /// <summary>"Zoom out".</summary>
    public string ZoomOut { get; init; } = "Zoom out";

    /// <summary>For example "Show picture 2: Hills".</summary>
    public Func<int, string, string> ShowPicture { get; init; } = (index, name) => $"Show picture {index}: {name}";

    /// <summary>"Skip the tour".</summary>
    public string SkipTour { get; init; } = "Skip the tour";

    /// <summary>"Notifications".</summary>
    public string Notifications { get; init; } = "Notifications";

    /// <summary>For example "Notifications, 3 unread".</summary>
    public Func<string, string> NotificationsUnread { get; init; } = count => $"Notifications, {count} unread";

    /// <summary>"All".</summary>
    public string All { get; init; } = "All";

    /// <summary>"Unread".</summary>
    public string Unread { get; init; } = "Unread";

    /// <summary>"Mark all as read".</summary>
    public string MarkAllRead { get; init; } = "Mark all as read";

    /// <summary>"No notifications".</summary>
    public string NoNotifications { get; init; } = "No notifications";

    /// <summary>"New ones show up here.".</summary>
    public string NoNotificationsText { get; init; } = "New ones show up here.";

    /// <summary>"You're all caught up".</summary>
    public string CaughtUp { get; init; } = "You're all caught up";

    /// <summary>"There is nothing left to read.".</summary>
    public string CaughtUpText { get; init; } = "There is nothing left to read.";

    /// <summary>"Picture to crop".</summary>
    public string Picture { get; init; } = "Picture to crop";

    /// <summary>"Move left".</summary>
    public string MoveLeft { get; init; } = "Move left";

    /// <summary>"Move right".</summary>
    public string MoveRight { get; init; } = "Move right";

    /// <summary>"Move up".</summary>
    public string MoveUp { get; init; } = "Move up";

    /// <summary>"Move down".</summary>
    public string MoveDown { get; init; } = "Move down";

    /// <summary>"Zoom".</summary>
    public string Zoom { get; init; } = "Zoom";

    /// <summary>"Keep holding".</summary>
    public string KeepHolding { get; init; } = "Keep holding";

    /// <summary>"Press again to confirm".</summary>
    public string PressAgain { get; init; } = "Press again to confirm";

    /// <summary>"Working on it".</summary>
    public string Working { get; init; } = "Working on it";

    /// <summary>For example "48 GB of 100 GB".</summary>
    public Func<string, string, string> UsedOf { get; init; } = (used, limit) => $"{used} of {limit}";

    /// <summary>For example "52 GB left".</summary>
    public Func<string, string> Left { get; init; } = amount => $"{amount} left";

    /// <summary>"Limit reached".</summary>
    public string LimitReached { get; init; } = "Limit reached";

    /// <summary>For example "2 GB over the limit".</summary>
    public Func<string, string> Over { get; init; } = amount => $"{amount} over the limit";

    /// <summary>"day" or "days".</summary>
    public Func<int, string> Days { get; init; } = count => count == 1 ? "day" : "days";

    /// <summary>"hour" or "hours".</summary>
    public Func<int, string> Hours { get; init; } = count => count == 1 ? "hour" : "hours";

    /// <summary>"minute" or "minutes".</summary>
    public Func<int, string> Minutes { get; init; } = count => count == 1 ? "minute" : "minutes";

    /// <summary>"second" or "seconds".</summary>
    public Func<int, string> Seconds { get; init; } = count => count == 1 ? "second" : "seconds";

    /// <summary>"Time is up".</summary>
    public string TimeIsUp { get; init; } = "Time is up";

    /// <summary>"Reading progress".</summary>
    public string ReadingProgress { get; init; } = "Reading progress";

    /// <summary>"Back to top".</summary>
    public string BackToTop { get; init; } = "Back to top";

    /// <summary>"Light".</summary>
    public string Light { get; init; } = "Light";

    /// <summary>"Dark".</summary>
    public string Dark { get; init; } = "Dark";

    /// <summary>"System".</summary>
    public string System { get; init; } = "System";

    /// <summary>"Switch to light".</summary>
    public string ToLight { get; init; } = "Switch to light";

    /// <summary>"Switch to dark".</summary>
    public string ToDark { get; init; } = "Switch to dark";

    /// <summary>"Match".</summary>
    public string Match { get; init; } = "Match";

    /// <summary>"all of these".</summary>
    public string MatchAll { get; init; } = "all of these";

    /// <summary>"any of these".</summary>
    public string MatchAny { get; init; } = "any of these";

    /// <summary>"Field".</summary>
    public string Field { get; init; } = "Field";

    /// <summary>"Rule".</summary>
    public string Rule { get; init; } = "Rule";

    /// <summary>"Value".</summary>
    public string Value { get; init; } = "Value";

    /// <summary>"Choose a date".</summary>
    public string ChooseDate { get; init; } = "Choose a date";

    /// <summary>"Cancel".</summary>
    public string Cancel { get; init; } = "Cancel";

    /// <summary>"Choose".</summary>
    public string Choose { get; init; } = "Choose";

    /// <summary>"Add condition".</summary>
    public string AddCondition { get; init; } = "Add condition";

    /// <summary>"Add group".</summary>
    public string AddGroup { get; init; } = "Add group";

    /// <summary>For example "Remove condition 1".</summary>
    public Func<int, string> RemoveCondition { get; init; } = index => $"Remove condition {index}";

    /// <summary>"Remove group".</summary>
    public string RemoveGroup { get; init; } = "Remove group";

    /// <summary>"No conditions yet, so everything shows.".</summary>
    public string NoConditions { get; init; } = "No conditions yet, so everything shows.";

    /// <summary>How the comparisons of <see cref="LiteFilterBuilder"/> read.</summary>
    public Func<LiteFilterOperator, string> Comparison { get; init; } = comparison => comparison switch
    {
        LiteFilterOperator.Contains => "contains",
        LiteFilterOperator.NotContains => "does not contain",
        LiteFilterOperator.Is => "is",
        LiteFilterOperator.IsNot => "is not",
        LiteFilterOperator.Equals => "=",
        LiteFilterOperator.More => "is more than",
        LiteFilterOperator.Less => "is less than",
        LiteFilterOperator.Before => "is before",
        LiteFilterOperator.After => "is after",
        LiteFilterOperator.Empty => "is empty",
        _ => "is not empty",
    };
}
