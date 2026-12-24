using System;

namespace LiteDS.Components;

/// <summary>
/// The words the AI chat controls say by themselves. For another language or tone, give your own once, before the first
/// window: <c>LiteChatLabels.Current = new() { Send = "Kirim" };</c>
/// </summary>
public sealed class LiteChatLabels
{
    /// <summary>The words in use, in English unless you set your own.</summary>
    public static LiteChatLabels Current { get; set; } = new();

    /// <summary>"You".</summary>
    public string You { get; init; } = "You";

    /// <summary>"Assistant".</summary>
    public string Assistant { get; init; } = "Assistant";

    /// <summary>"Writing".</summary>
    public string Writing { get; init; } = "Writing";

    /// <summary>"Assistant is typing".</summary>
    public string Typing { get; init; } = "Assistant is typing";

    /// <summary>"Try again".</summary>
    public string Retry { get; init; } = "Try again";

    /// <summary>"Copy".</summary>
    public string Copy { get; init; } = "Copy";

    /// <summary>"Copied".</summary>
    public string Copied { get; init; } = "Copied";

    /// <summary>"Good reply".</summary>
    public string GoodReply { get; init; } = "Good reply";

    /// <summary>"Bad reply".</summary>
    public string BadReply { get; init; } = "Bad reply";

    /// <summary>"Previous version".</summary>
    public string PreviousVersion { get; init; } = "Previous version";

    /// <summary>"Next version".</summary>
    public string NextVersion { get; init; } = "Next version";

    /// <summary>For example "2 of 3".</summary>
    public Func<int, int, string> Version { get; init; } = (number, count) => $"{number} of {count}";

    /// <summary>"Conversation".</summary>
    public string Conversation { get; init; } = "Conversation";

    /// <summary>"Jump to latest".</summary>
    public string JumpToLatest { get; init; } = "Jump to latest";

    /// <summary>"New chat".</summary>
    public string NewChat { get; init; } = "New chat";

    /// <summary>"No conversations yet".</summary>
    public string NoConversations { get; init; } = "No conversations yet";

    /// <summary>"Your chats show up here.".</summary>
    public string NoConversationsHint { get; init; } = "Your chats show up here.";

    /// <summary>"Today".</summary>
    public string Today { get; init; } = "Today";

    /// <summary>"Yesterday".</summary>
    public string Yesterday { get; init; } = "Yesterday";

    /// <summary>"Last 7 days".</summary>
    public string LastWeek { get; init; } = "Last 7 days";

    /// <summary>For example "Options for Dinner ideas".</summary>
    public Func<string, string> Options { get; init; } = title => $"Options for {title}";

    /// <summary>"Message".</summary>
    public string Message { get; init; } = "Message";

    /// <summary>"Ask anything".</summary>
    public string Placeholder { get; init; } = "Ask anything";

    /// <summary>"Add files".</summary>
    public string AddFiles { get; init; } = "Add files";

    /// <summary>"Send".</summary>
    public string Send { get; init; } = "Send";

    /// <summary>"Stop".</summary>
    public string Stop { get; init; } = "Stop";

    /// <summary>"Uploading".</summary>
    public string Uploading { get; init; } = "Uploading";

    /// <summary>"Upload failed".</summary>
    public string UploadFailed { get; init; } = "Upload failed";

    /// <summary>For example "Remove brief.pdf".</summary>
    public Func<string, string> Remove { get; init; } = name => $"Remove {name}";

    /// <summary>"Thinking".</summary>
    public string Thinking { get; init; } = "Thinking";

    /// <summary>"Thought".</summary>
    public string Thought { get; init; } = "Thought";

    /// <summary>For example "Thought for 8 seconds".</summary>
    public Func<int, string> ThoughtFor { get; init; } = seconds => seconds == 1 ? "Thought for 1 second" : $"Thought for {seconds} seconds";

    /// <summary>"Input".</summary>
    public string Input { get; init; } = "Input";

    /// <summary>"Output".</summary>
    public string Output { get; init; } = "Output";

    /// <summary>"Allow once".</summary>
    public string AllowOnce { get; init; } = "Allow once";

    /// <summary>"Always allow".</summary>
    public string AlwaysAllow { get; init; } = "Always allow";

    /// <summary>"Do not allow".</summary>
    public string DoNotAllow { get; init; } = "Do not allow";

    /// <summary>"Allowed".</summary>
    public string Allowed { get; init; } = "Allowed";

    /// <summary>"Not allowed".</summary>
    public string NotAllowed { get; init; } = "Not allowed";

    /// <summary>"Skip".</summary>
    public string Skip { get; init; } = "Skip";

    /// <summary>"Skipped".</summary>
    public string Skipped { get; init; } = "Skipped";

    /// <summary>For example "3 sources".</summary>
    public Func<int, string> Sources { get; init; } = count => count == 1 ? "1 source" : $"{count} sources";

    /// <summary>For example "Source 1, Travel guide".</summary>
    public Func<int, string, string> Source { get; init; } = (number, title) => $"Source {number}, {title}";

    /// <summary>"Model".</summary>
    public string Model { get; init; } = "Model";

    /// <summary>"Context".</summary>
    public string Context { get; init; } = "Context";

    /// <summary>For example "64K of 200K".</summary>
    public Func<string, string, string> ContextAmount { get; init; } = (used, total) => $"{used} of {total}";

    /// <summary>"The context is almost full".</summary>
    public string ContextHigh { get; init; } = "The context is almost full";

    /// <summary>"The context is full".</summary>
    public string ContextFull { get; init; } = "The context is full";

    /// <summary>"Details".</summary>
    public string Details { get; init; } = "Details";
}
