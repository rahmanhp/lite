using System;
using System.Collections.Generic;

namespace LiteDS.Components;

/// <summary>
/// The words the inputs say by themselves. For another language or tone, give your own once, before the first window:
/// <c>LiteInputLabels.Current = new() { Save = "Simpan" };</c>
/// </summary>
public sealed class LiteInputLabels
{
    /// <summary>The words in use, in English unless you set your own.</summary>
    public static LiteInputLabels Current { get; set; } = new();

    /// <summary>"Password strength".</summary>
    public string Strength { get; init; } = "Password strength";

    /// <summary>One word for each of the four bars.</summary>
    public IReadOnlyList<string> StrengthLevels { get; init; } = ["Too weak", "Weak", "Good", "Strong"];

    /// <summary>"Met".</summary>
    public string Met { get; init; } = "Met";

    /// <summary>"Not met".</summary>
    public string NotMet { get; init; } = "Not met";

    /// <summary>For example "design is already there".</summary>
    public Func<string, string> AlreadyThere { get; init; } = tag => $"{tag} is already there";

    /// <summary>For example "Remove design".</summary>
    public Func<string, string> Remove { get; init; } = name => $"Remove {name}";

    /// <summary>"Country".</summary>
    public string Country { get; init; } = "Country";

    /// <summary>"Choose a country".</summary>
    public string ChooseCountry { get; init; } = "Choose a country";

    /// <summary>"Search countries".</summary>
    public string SearchCountries { get; init; } = "Search countries";

    /// <summary>"No country found".</summary>
    public string NoCountry { get; init; } = "No country found";

    /// <summary>"No one found".</summary>
    public string NoPeople { get; init; } = "No one found";

    /// <summary>"Search emoji".</summary>
    public string SearchEmoji { get; init; } = "Search emoji";

    /// <summary>"No emoji found".</summary>
    public string NoEmoji { get; init; } = "No emoji found";

    /// <summary>For example "Edit Project name".</summary>
    public Func<string, string> Edit { get; init; } = name => $"Edit {name}";

    /// <summary>"Save".</summary>
    public string Save { get; init; } = "Save";

    /// <summary>"Saving".</summary>
    public string Saving { get; init; } = "Saving";

    /// <summary>"Cancel".</summary>
    public string Cancel { get; init; } = "Cancel";

    /// <summary>"Your change was not saved. Try again.".</summary>
    public string NotSaved { get; init; } = "Your change was not saved. Try again.";

    /// <summary>"Show".</summary>
    public string Show { get; init; } = "Show";

    /// <summary>"Hide".</summary>
    public string Hide { get; init; } = "Hide";

    /// <summary>"Draw".</summary>
    public string Draw { get; init; } = "Draw";

    /// <summary>"Type".</summary>
    public string Type { get; init; } = "Type";

    /// <summary>"Sign here".</summary>
    public string SignHere { get; init; } = "Sign here";

    /// <summary>"Your full name".</summary>
    public string FullName { get; init; } = "Your full name";

    /// <summary>"Signature".</summary>
    public string Signature { get; init; } = "Signature";

    /// <summary>"Signature, signed".</summary>
    public string Signed { get; init; } = "Signature, signed";

    /// <summary>"Undo".</summary>
    public string Undo { get; init; } = "Undo";

    /// <summary>"Redo".</summary>
    public string Redo { get; init; } = "Redo";

    /// <summary>"Clear".</summary>
    public string Clear { get; init; } = "Clear";

    /// <summary>"Delete".</summary>
    public string Delete { get; init; } = "Delete";

    /// <summary>"Decimal point".</summary>
    public string DecimalPoint { get; init; } = "Decimal point";

    /// <summary>For example "2 of 6 digits entered".</summary>
    public Func<int, int, string> DigitsEntered { get; init; } = (count, length) => $"{count} of {length} digits entered";

    /// <summary>"Available".</summary>
    public string Available { get; init; } = "Available";

    /// <summary>"Chosen".</summary>
    public string Chosen { get; init; } = "Chosen";

    /// <summary>For example "Search Available".</summary>
    public Func<string, string> SearchIn { get; init; } = list => $"Search {list}";

    /// <summary>"Nothing here".</summary>
    public string NothingHere { get; init; } = "Nothing here";

    /// <summary>"Nothing found".</summary>
    public string NothingFound { get; init; } = "Nothing found";

    /// <summary>For example "2 of 8".</summary>
    public Func<int, int, string> SelectedOf { get; init; } = (selected, total) => $"{selected} of {total}";

    /// <summary>For example "Move selected to Chosen".</summary>
    public Func<string, string> MoveSelected { get; init; } = list => $"Move selected to {list}";

    /// <summary>For example "Move all to Chosen".</summary>
    public Func<string, string> MoveAll { get; init; } = list => $"Move all to {list}";

    /// <summary>"Clear all".</summary>
    public string ClearAll { get; init; } = "Clear all";

    /// <summary>"Vote".</summary>
    public string Vote { get; init; } = "Vote";

    /// <summary>"Change vote".</summary>
    public string ChangeVote { get; init; } = "Change vote";

    /// <summary>For example "3 votes".</summary>
    public Func<int, string> Votes { get; init; } = count => count == 1 ? "1 vote" : $"{count} votes";

    /// <summary>"Your vote".</summary>
    public string YourVote { get; init; } = "Your vote";

    /// <summary>"Final results".</summary>
    public string FinalResults { get; init; } = "Final results";

    /// <summary>"Paragraph".</summary>
    public string Paragraph { get; init; } = "Paragraph";

    /// <summary>"Heading".</summary>
    public string Heading { get; init; } = "Heading";

    /// <summary>"Subheading".</summary>
    public string Subheading { get; init; } = "Subheading";

    /// <summary>"Bold".</summary>
    public string Bold { get; init; } = "Bold";

    /// <summary>"Italic".</summary>
    public string Italic { get; init; } = "Italic";

    /// <summary>"Underline".</summary>
    public string Underline { get; init; } = "Underline";

    /// <summary>"Strikethrough".</summary>
    public string Strikethrough { get; init; } = "Strikethrough";

    /// <summary>"Bulleted list".</summary>
    public string BulletedList { get; init; } = "Bulleted list";

    /// <summary>"Numbered list".</summary>
    public string NumberedList { get; init; } = "Numbered list";

    /// <summary>"Quote".</summary>
    public string Quote { get; init; } = "Quote";

    /// <summary>"Code".</summary>
    public string Code { get; init; } = "Code";

    /// <summary>"Link".</summary>
    public string Link { get; init; } = "Link";

    /// <summary>"Web address".</summary>
    public string WebAddress { get; init; } = "Web address";

    /// <summary>"Apply".</summary>
    public string Apply { get; init; } = "Apply";

    /// <summary>"Remove link".</summary>
    public string RemoveLink { get; init; } = "Remove link";
}
