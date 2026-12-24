package liteds.components

import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.staticCompositionLocalOf

/**
 * The words the AI chat components say by themselves. Give your own once, around the chat, for another language or tone:
 * `CompositionLocalProvider(LocalLiteChatLabels provides LiteChatLabels(send = "Kirim")) { … }`.
 */
@Immutable
public class LiteChatLabels(
    public val you: String = "You",
    public val assistant: String = "Assistant",
    public val writing: String = "Writing",
    public val typing: String = "Assistant is typing",
    public val retry: String = "Try again",
    public val copy: String = "Copy",
    public val copied: String = "Copied",
    public val goodReply: String = "Good reply",
    public val badReply: String = "Bad reply",
    public val previousVersion: String = "Previous version",
    public val nextVersion: String = "Next version",
    public val version: (number: Int, count: Int) -> String = { number, count -> "$number of $count" },
    public val conversation: String = "Conversation",
    public val jumpToLatest: String = "Jump to latest",
    public val newChat: String = "New chat",
    public val noConversations: String = "No conversations yet",
    public val noConversationsHint: String = "Your chats show up here.",
    public val today: String = "Today",
    public val yesterday: String = "Yesterday",
    public val lastWeek: String = "Last 7 days",
    public val options: (title: String) -> String = { "Options for $it" },
    public val message: String = "Message",
    public val placeholder: String = "Ask anything",
    public val addFiles: String = "Add files",
    public val send: String = "Send",
    public val stop: String = "Stop",
    public val uploading: String = "Uploading",
    public val uploadFailed: String = "Upload failed",
    public val remove: (name: String) -> String = { "Remove $it" },
    public val thinking: String = "Thinking",
    public val thought: String = "Thought",
    public val thoughtFor: (seconds: Int) -> String = { if (it == 1) "Thought for 1 second" else "Thought for $it seconds" },
    public val expand: String = "Show details",
    public val collapse: String = "Hide details",
    public val input: String = "Input",
    public val output: String = "Output",
    public val allowOnce: String = "Allow once",
    public val alwaysAllow: String = "Always allow",
    public val doNotAllow: String = "Do not allow",
    public val allowed: String = "Allowed",
    public val notAllowed: String = "Not allowed",
    public val skip: String = "Skip",
    public val skipped: String = "Skipped",
    public val sources: (count: Int) -> String = { if (it == 1) "1 source" else "$it sources" },
    public val source: (number: Int, title: String) -> String = { number, title -> "Source $number, $title" },
    public val model: String = "Model",
    public val context: String = "Context",
    public val contextAmount: (used: String, total: String) -> String = { used, total -> "$used of $total" },
    public val contextHigh: String = "The context is almost full",
    public val contextFull: String = "The context is full",
)

/** The [LiteChatLabels] in use, in English unless you provide your own. */
public val LocalLiteChatLabels: ProvidableCompositionLocal<LiteChatLabels> = staticCompositionLocalOf { LiteChatLabels() }
