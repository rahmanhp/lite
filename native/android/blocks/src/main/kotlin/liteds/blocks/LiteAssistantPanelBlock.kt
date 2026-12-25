package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.input.clearText
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteConversation
import liteds.components.LiteExtendedFab
import liteds.components.LiteFullScreenDialog
import liteds.components.LiteIconButton
import liteds.components.LiteMessage
import liteds.components.LiteMessageFrom
import liteds.components.LiteMessageStatus
import liteds.components.LitePromptInput
import liteds.components.LiteSuggestions
import liteds.components.LiteTopAppBar
import liteds.components.LiteTypingIndicator
import liteds.components.LiteVerticalDivider
import liteds.tokens.LiteSpace

/** The words of [LiteAssistantPanelBlock]. The defaults are an example: replace them with your own. */
public data class LiteAssistantPanelContent(
    val title: String = "Assistant",
    val close: String = "Close assistant",
    val open: String = "Ask about this page",
    val welcome: String = "Ask about this page",
    val suggestions: List<String> = listOf("Summarize it", "What needs attention?"),
    val thinking: String = "Reading the page",
)

/**
 * An assistant beside the page it talks about. It opens on demand: next to the page on a wide screen, over it on a phone.
 *
 * @param messages the turns so far. Add the reply once it starts and let its text grow.
 * @param isWriting the assistant is reading or writing: Send becomes Stop.
 * @param page the page itself.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteAssistantPanelBlock(
    isOpen: Boolean,
    onOpenChange: (Boolean) -> Unit,
    messages: List<LiteChatTurn>,
    onSend: (text: String) -> Unit,
    onStop: () -> Unit,
    modifier: Modifier = Modifier,
    isWriting: Boolean = false,
    content: LiteAssistantPanelContent = LiteAssistantPanelContent(),
    page: @Composable () -> Unit,
) {
    BoxWithConstraints(modifier.fillMaxSize()) {
        if (isOpen && maxWidth >= 600.dp) {
            Row {
                Box(Modifier.weight(1f)) { page() }
                LiteVerticalDivider()
                Scaffold(
                    modifier = Modifier.width(320.dp),
                    topBar = {
                        LiteTopAppBar(
                            { Text(content.title) },
                            actions = { LiteIconButton({ onOpenChange(false) }) { Icon(LiteBlockIcons.Close, content.close) } },
                        )
                    },
                ) { padding -> Chat(messages, isWriting, onSend, onStop, content, Modifier.padding(padding).imePadding()) }
            }
        } else {
            page()
            LiteExtendedFab(
                { Text(content.open) },
                { Icon(LiteBlockIcons.Sparkle, contentDescription = null) },
                { onOpenChange(true) },
                Modifier.align(Alignment.BottomEnd).navigationBarsPadding().padding(LiteSpace.S4),
            )
            if (isOpen) {
                LiteFullScreenDialog(
                    { onOpenChange(false) },
                    { Text(content.title) },
                    { LiteIconButton({ onOpenChange(false) }) { Icon(LiteBlockIcons.Close, content.close) } },
                ) { Chat(messages, isWriting, onSend, onStop, content, Modifier.imePadding()) }
            }
        }
    }
}

@Composable
private fun Chat(
    messages: List<LiteChatTurn>,
    isWriting: Boolean,
    onSend: (text: String) -> Unit,
    onStop: () -> Unit,
    content: LiteAssistantPanelContent,
    modifier: Modifier,
) {
    val draft = rememberTextFieldState()
    // Before the first words of a reply there is a turn without text.
    val turns = if (isWriting && messages.lastOrNull()?.isFromUser == true) messages + LiteChatTurn("waiting", "") else messages

    Column(modifier.fillMaxSize()) {
        LiteConversation(
            turns,
            { it.id },
            { it.isFromUser },
            Modifier.weight(1f),
            empty = {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(content.welcome, textAlign = TextAlign.Center, style = MaterialTheme.typography.titleMedium)
                    LiteSuggestions(content.suggestions, onSend)
                }
            },
        ) { turn ->
            if (turn.isFromUser) {
                LiteMessage(turn.text, from = LiteMessageFrom.User)
            } else if (turn.text.isEmpty()) {
                LiteMessage { LiteTypingIndicator(label = content.thinking) }
            } else {
                val isLast = turn.id == turns.last().id
                LiteMessage(turn.text, status = if (isWriting && isLast) LiteMessageStatus.Writing else LiteMessageStatus.Done)
            }
        }
        LitePromptInput(
            draft,
            {
                onSend(draft.text.toString().trim())
                draft.clearText()
            },
            Modifier.padding(LiteSpace.S4, LiteSpace.S2),
            writing = isWriting,
            onStop = onStop,
        )
    }
}
