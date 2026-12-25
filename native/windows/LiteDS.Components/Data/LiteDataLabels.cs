using System;
using System.Collections.Generic;

namespace LiteDS.Components;

/// <summary>
/// The words the data and collaboration controls say by themselves. For another language or tone, give your own once, before
/// the first window: <c>LiteDataLabels.Current = new() { Today = "Hari ini" };</c> Words they share with the chat, such as
/// Copy and Send, come from <see cref="LiteChatLabels"/>.
/// </summary>
public sealed class LiteDataLabels
{
    /// <summary>The words in use, in English unless you set your own.</summary>
    public static LiteDataLabels Current { get; set; } = new();

    /// <summary>"Done".</summary>
    public string Done { get; init; } = "Done";

    /// <summary>"Now".</summary>
    public string Now { get; init; } = "Now";

    /// <summary>"Later".</summary>
    public string Later { get; init; } = "Later";

    /// <summary>"Previous slide".</summary>
    public string PreviousSlide { get; init; } = "Previous slide";

    /// <summary>"Next slide".</summary>
    public string NextSlide { get; init; } = "Next slide";

    /// <summary>For example "Slide 2 of 5".</summary>
    public Func<int, int, string> Slide { get; init; } = (number, count) => $"Slide {number} of {count}";

    /// <summary>"Move up".</summary>
    public string MoveUp { get; init; } = "Move up";

    /// <summary>"Move down".</summary>
    public string MoveDown { get; init; } = "Move down";

    /// <summary>For example "Phone is at position 2 of 5".</summary>
    public Func<string, int, int, string> Moved { get; init; } = (name, place, count) => $"{name} is at position {place} of {count}";

    /// <summary>"Compare the images".</summary>
    public string Compare { get; init; } = "Compare the images";

    /// <summary>"Before".</summary>
    public string Before { get; init; } = "Before";

    /// <summary>"After".</summary>
    public string After { get; init; } = "After";

    /// <summary>"Not set".</summary>
    public string NotSet { get; init; } = "Not set";

    /// <summary>For example "Copy Order number".</summary>
    public Func<string, string> CopyItem { get; init; } = name => $"Copy {name}";

    /// <summary>"Included".</summary>
    public string Included { get; init; } = "Included";

    /// <summary>"Not included".</summary>
    public string NotIncluded { get; init; } = "Not included";

    /// <summary>"JSON".</summary>
    public string Json { get; init; } = "JSON";

    /// <summary>"Open all".</summary>
    public string OpenAll { get; init; } = "Open all";

    /// <summary>"Close all".</summary>
    public string CloseAll { get; init; } = "Close all";

    /// <summary>For example "3 items".</summary>
    public Func<int, string> Items { get; init; } = count => count == 1 ? "1 item" : $"{count} items";

    /// <summary>For example "3 keys".</summary>
    public Func<int, string> Keys { get; init; } = count => count == 1 ? "1 key" : $"{count} keys";

    /// <summary>For example "Show 50 more".</summary>
    public Func<int, string> ShowMore { get; init; } = count => $"Show {count} more";

    /// <summary>"Play".</summary>
    public string Play { get; init; } = "Play";

    /// <summary>"Pause".</summary>
    public string Pause { get; init; } = "Pause";

    /// <summary>"Back 15 seconds".</summary>
    public string Back15 { get; init; } = "Back 15 seconds";

    /// <summary>"Forward 15 seconds".</summary>
    public string Forward15 { get; init; } = "Forward 15 seconds";

    /// <summary>"Position".</summary>
    public string Position { get; init; } = "Position";

    /// <summary>"Speed".</summary>
    public string Speed { get; init; } = "Speed";

    /// <summary>"This can’t be played".</summary>
    public string MediaFailed { get; init; } = "This can’t be played";

    /// <summary>"View".</summary>
    public string View { get; init; } = "View";

    /// <summary>"Month".</summary>
    public string Month { get; init; } = "Month";

    /// <summary>"Week".</summary>
    public string Week { get; init; } = "Week";

    /// <summary>"List".</summary>
    public string List { get; init; } = "List";

    /// <summary>"Today".</summary>
    public string Today { get; init; } = "Today";

    /// <summary>"Previous".</summary>
    public string Previous { get; init; } = "Previous";

    /// <summary>"Next".</summary>
    public string Next { get; init; } = "Next";

    /// <summary>"All day".</summary>
    public string AllDay { get; init; } = "All day";

    /// <summary>"Nothing planned".</summary>
    public string NothingPlanned { get; init; } = "Nothing planned";

    /// <summary>For example "2 events".</summary>
    public Func<int, string> Events { get; init; } = count => count == 1 ? "1 event" : $"{count} events";

    /// <summary>"Schedule".</summary>
    public string Schedule { get; init; } = "Schedule";

    /// <summary>"Days".</summary>
    public string Days { get; init; } = "Days";

    /// <summary>"Weeks".</summary>
    public string Weeks { get; init; } = "Weeks";

    /// <summary>"Months".</summary>
    public string Months { get; init; } = "Months";

    /// <summary>For example "40% done".</summary>
    public Func<int, string> PercentDone { get; init; } = percent => $"{percent}% done";

    /// <summary>For example "after Design and Test".</summary>
    public Func<IReadOnlyList<string>, string> AfterTasks { get; init; } = names => $"after {string.Join(" and ", names)}";

    /// <summary>"Move one day earlier".</summary>
    public string DayEarlier { get; init; } = "Move one day earlier";

    /// <summary>"Move one day later".</summary>
    public string DayLater { get; init; } = "Move one day later";

    /// <summary>"End one day earlier".</summary>
    public string EndEarlier { get; init; } = "End one day earlier";

    /// <summary>"End one day later".</summary>
    public string EndLater { get; init; } = "End one day later";

    /// <summary>"Move to".</summary>
    public string MoveTo { get; init; } = "Move to";

    /// <summary>"No cards".</summary>
    public string NoCards { get; init; } = "No cards";

    /// <summary>For example "3 cards".</summary>
    public Func<int, string> Cards { get; init; } = count => count == 1 ? "1 card" : $"{count} cards";

    /// <summary>"Over the limit".</summary>
    public string OverLimit { get; init; } = "Over the limit";

    /// <summary>For example "Add a card to Done".</summary>
    public Func<string, string> AddCard { get; init; } = column => $"Add a card to {column}";

    /// <summary>For example "New header is in Done, at position 1 of 3".</summary>
    public Func<string, string, int, int, string> MovedTo { get; init; } = (name, column, place, count) => $"{name} is in {column}, at position {place} of {count}";

    /// <summary>For example "Show the 4 people under Citra Lestari".</summary>
    public Func<int, string, string> ShowPeople { get; init; } = (count, name) => $"Show the {count} people under {name}";

    /// <summary>For example "Hide the 4 people under Citra Lestari".</summary>
    public Func<int, string, string> HidePeople { get; init; } = (count, name) => $"Hide the {count} people under {name}";

    /// <summary>For example "Rank 2".</summary>
    public Func<int, string> Rank { get; init; } = place => $"Rank {place}";

    /// <summary>For example "Up 2".</summary>
    public Func<int, string> Up { get; init; } = places => $"Up {places}";

    /// <summary>For example "Down 1".</summary>
    public Func<int, string> Down { get; init; } = places => $"Down {places}";

    /// <summary>"Same place".</summary>
    public string SamePlace { get; init; } = "Same place";

    /// <summary>"You".</summary>
    public string You { get; init; } = "You";

    /// <summary>"All files".</summary>
    public string AllFiles { get; init; } = "All files";

    /// <summary>"Search this folder".</summary>
    public string SearchFolder { get; init; } = "Search this folder";

    /// <summary>"Show as a grid".</summary>
    public string ShowAsGrid { get; init; } = "Show as a grid";

    /// <summary>"Show as a list".</summary>
    public string ShowAsList { get; init; } = "Show as a list";

    /// <summary>"New folder".</summary>
    public string NewFolder { get; init; } = "New folder";

    /// <summary>"Rename".</summary>
    public string Rename { get; init; } = "Rename";

    /// <summary>"Delete".</summary>
    public string Delete { get; init; } = "Delete";

    /// <summary>"Name".</summary>
    public string Name { get; init; } = "Name";

    /// <summary>"This folder is empty".</summary>
    public string EmptyFolder { get; init; } = "This folder is empty";

    /// <summary>"Nothing found".</summary>
    public string NothingFound { get; init; } = "Nothing found";

    /// <summary>"Add a row".</summary>
    public string AddRow { get; init; } = "Add a row";

    /// <summary>For example "Row 2".</summary>
    public Func<int, string> Row { get; init; } = number => $"Row {number}";

    /// <summary>"Undo".</summary>
    public string Undo { get; init; } = "Undo";

    /// <summary>For example "3 left".</summary>
    public Func<int, string> CardsLeft { get; init; } = count => $"{count} left";

    /// <summary>"That was the last one".</summary>
    public string DeckEmpty { get; init; } = "That was the last one";

    /// <summary>"Reply".</summary>
    public string Reply { get; init; } = "Reply";

    /// <summary>"Write a reply".</summary>
    public string WriteReply { get; init; } = "Write a reply";

    /// <summary>"Save".</summary>
    public string Save { get; init; } = "Save";

    /// <summary>"Cancel".</summary>
    public string Cancel { get; init; } = "Cancel";

    /// <summary>"Edit".</summary>
    public string Edit { get; init; } = "Edit";

    /// <summary>"Edited".</summary>
    public string Edited { get; init; } = "Edited";

    /// <summary>"Resolve".</summary>
    public string Resolve { get; init; } = "Resolve";

    /// <summary>"Open again".</summary>
    public string OpenAgain { get; init; } = "Open again";

    /// <summary>"Resolved".</summary>
    public string Resolved { get; init; } = "Resolved";

    /// <summary>For example "Show 3 more replies".</summary>
    public Func<int, string> MoreReplies { get; init; } = count => count == 1 ? "Show 1 more reply" : $"Show {count} more replies";

    /// <summary>"New".</summary>
    public string New { get; init; } = "New";

    /// <summary>"Add a reaction".</summary>
    public string AddReaction { get; init; } = "Add a reaction";

    /// <summary>For example "👍 4 reactions".</summary>
    public Func<string, int, string> Reactions { get; init; } = (emoji, count) => count == 1 ? $"{emoji} 1 reaction" : $"{emoji} {count} reactions";

    /// <summary>For example "5 people here".</summary>
    public Func<int, string> Here { get; init; } = count => count == 1 ? "1 person here" : $"{count} people here";

    /// <summary>"Active".</summary>
    public string Active { get; init; } = "Active";

    /// <summary>"Away".</summary>
    public string Away { get; init; } = "Away";

    /// <summary>"Follow".</summary>
    public string Follow { get; init; } = "Follow";

    /// <summary>"Following".</summary>
    public string Following { get; init; } = "Following";

    /// <summary>"Version history".</summary>
    public string Versions { get; init; } = "Version history";

    /// <summary>"Only named versions".</summary>
    public string OnlyNamed { get; init; } = "Only named versions";

    /// <summary>"Current".</summary>
    public string CurrentVersion { get; init; } = "Current";

    /// <summary>"Restore this version".</summary>
    public string RestoreVersion { get; init; } = "Restore this version";

    /// <summary>"No named versions yet".</summary>
    public string NoNamedVersions { get; init; } = "No named versions yet";
}
