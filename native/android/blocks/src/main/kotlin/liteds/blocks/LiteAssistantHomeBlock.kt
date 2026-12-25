package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.input.clearText
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.foundation.text.input.setTextAndPlaceCursorAtEnd
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteListItem
import liteds.components.LitePromptInput
import liteds.components.LiteSuggestions
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A quick action in [LiteAssistantHomeBlock]: [prompt] fills the field, so people can finish it. */
public data class LiteQuickPrompt(val label: String, val prompt: String)

/** An earlier chat in [LiteAssistantHomeBlock]. */
public data class LiteRecentChat(val id: String, val title: String, val details: String, val time: String)

/** The words of [LiteAssistantHomeBlock]. The defaults are an example: replace them with your own. */
public data class LiteAssistantHomeContent(
    val heading: String = "Good morning, Ana",
    val lead: String = "Ask a question, or pick up where you left off.",
    val prompts: List<LiteQuickPrompt> = listOf(
        LiteQuickPrompt("Summarize a file", "Summarize this file in five points: "),
        LiteQuickPrompt("Draft an email", "Draft a short email to "),
        LiteQuickPrompt("Plan my week", "Plan my week around these goals: "),
        LiteQuickPrompt("Explain a number", "Explain why this number changed: "),
    ),
    val recent: String = "Recent",
    val all: String = "See all",
    val chats: List<LiteRecentChat> = listOf(
        LiteRecentChat("launch", "Launch week plan", "Post one picture and one line on Monday.", "9:12"),
        LiteRecentChat("names", "Names for the new plan", "Team is the clearest of the three.", "Yesterday"),
        LiteRecentChat("survey", "Survey questions", "Ask one thing: what made you decide today?", "Sunday"),
    ),
)

/**
 * Where a chat starts: the field, quick actions that fill it, and the last conversations.
 *
 * @param onAdd opens the file picker; leave it out when the assistant can't read files.
 */
@Composable
public fun LiteAssistantHomeBlock(
    onSend: (text: String) -> Unit,
    onOpenChat: (id: String) -> Unit,
    onSeeAll: () -> Unit,
    modifier: Modifier = Modifier,
    onAdd: (() -> Unit)? = null,
    bottomBar: @Composable () -> Unit = {},
    content: LiteAssistantHomeContent = LiteAssistantHomeContent(),
) {
    val draft = rememberTextFieldState()
    val focus = remember { FocusRequester() }
    Scaffold(modifier = modifier, bottomBar = bottomBar) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(vertical = LiteSpace.S10)) {
            Column(Modifier.padding(horizontal = LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S3)) {
                Column(Modifier.fillMaxWidth().padding(bottom = LiteSpace.S3), horizontalAlignment = Alignment.CenterHorizontally) {
                    CenteredHeading(content.heading)
                    Text(content.lead, color = LiteTheme.colors.fgMuted, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium)
                }
                LitePromptInput(
                    draft,
                    {
                        onSend(draft.text.toString().trim())
                        draft.clearText()
                    },
                    Modifier.focusRequester(focus),
                    onAdd = onAdd,
                )
                LiteSuggestions(
                    content.prompts.map { it.label },
                    { label ->
                        draft.setTextAndPlaceCursorAtEnd(content.prompts.first { it.label == label }.prompt)
                        focus.requestFocus()
                    },
                )
            }
            Row(
                Modifier.fillMaxWidth().padding(start = LiteSpace.S4, top = LiteSpace.S6, end = LiteSpace.S1),
                Arrangement.SpaceBetween,
                Alignment.CenterVertically,
            ) {
                Text(content.recent, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                LiteButton(onSeeAll, variant = LiteButtonVariant.Text) { Text(content.all) }
            }
            content.chats.forEach { chat ->
                LiteListItem(
                    { Text(chat.title) },
                    supporting = { Text(chat.details, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                    trailing = { Text(chat.time) },
                    onClick = { onOpenChat(chat.id) },
                )
            }
        }
    }
}

@Composable
private fun CenteredHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
}
