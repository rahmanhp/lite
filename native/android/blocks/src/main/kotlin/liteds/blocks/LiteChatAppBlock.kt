package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.text.input.clearText
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import liteds.components.LiteConversation
import liteds.components.LiteConversationItem
import liteds.components.LiteConversationList
import liteds.components.LiteDropdownMenuItem
import liteds.components.LiteIconButton
import liteds.components.LiteMessage
import liteds.components.LiteMessageActions
import liteds.components.LiteMessageFrom
import liteds.components.LiteMessageStatus
import liteds.components.LiteModalNavigationDrawer
import liteds.components.LiteModel
import liteds.components.LiteModelPicker
import liteds.components.LitePermanentNavigationDrawer
import liteds.components.LitePromptInput
import liteds.components.LiteSuggestions
import liteds.components.LiteTopAppBar
import liteds.components.LiteTypingIndicator
import liteds.tokens.LiteSpace

/** The words of [LiteChatAppBlock]. The defaults are an example: replace them with your own. */
public data class LiteChatAppContent(
    val openChats: String = "Open conversations",
    val untitled: String = "New chat",
    val more: String = "More actions",
    val delete: String = "Delete",
    val welcome: String = "What are we working on?",
    val suggestions: List<String> = listOf("Plan a launch week", "Rewrite a paragraph", "Compare two options"),
    val models: List<LiteModel> = listOf(
        LiteModel("fast", "Fast", "Quick answers for daily work"),
        LiteModel("deep", "Deep", "Takes longer, thinks further"),
    ),
)

/**
 * A whole chat app: earlier conversations in a drawer, the open one, and the field to write in. On a wide screen the
 * conversations stay beside the chat.
 *
 * @param selectedId the open conversation, or null for a new chat.
 * @param messages the turns of the open conversation. Add the reply once it starts and let its text grow.
 * @param isWriting the assistant is writing: before its first words the block shows that it is busy, and Send becomes Stop.
 * @param onSend the person sent this text with the model of this id.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteChatAppBlock(
    conversations: List<LiteConversationItem>,
    selectedId: String?,
    messages: List<LiteChatTurn>,
    onSelect: (id: String) -> Unit,
    onNew: () -> Unit,
    onDelete: (id: String) -> Unit,
    onSend: (text: String, modelId: String) -> Unit,
    onStop: () -> Unit,
    modifier: Modifier = Modifier,
    isWriting: Boolean = false,
    content: LiteChatAppContent = LiteChatAppContent(),
) {
    val drawer = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    val list: @Composable (close: () -> Unit) -> Unit = { close ->
        LiteConversationList(
            conversations,
            {
                onSelect(it)
                close()
            },
            selectedId = selectedId,
            onNew = {
                onNew()
                close()
            },
            menu = { item, closeMenu ->
                LiteDropdownMenuItem(
                    { Text(content.delete) },
                    {
                        closeMenu()
                        onDelete(item.id)
                    },
                    destructive = true,
                )
            },
        )
    }
    BoxWithConstraints(modifier) {
        val isWide = maxWidth >= 840.dp
        val chat: @Composable () -> Unit = {
            Scaffold(
                topBar = {
                    LiteTopAppBar(
                        { Text(conversations.find { it.id == selectedId }?.title ?: content.untitled, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                        navigationIcon = {
                            if (!isWide) {
                                LiteIconButton({ scope.launch { drawer.open() } }) { Icon(LiteBlockIcons.Menu, content.openChats) }
                            }
                        },
                    )
                },
            ) { padding -> Chat(selectedId, messages, isWriting, onSend, onStop, content, Modifier.padding(padding)) }
        }
        if (isWide) {
            LitePermanentNavigationDrawer({ list {} }) { chat() }
        } else {
            LiteModalNavigationDrawer({ list { scope.launch { drawer.close() } } }, drawerState = drawer, content = chat)
        }
    }
}

@Composable
private fun Chat(
    selectedId: String?,
    messages: List<LiteChatTurn>,
    isWriting: Boolean,
    onSend: (text: String, modelId: String) -> Unit,
    onStop: () -> Unit,
    content: LiteChatAppContent,
    modifier: Modifier,
) {
    val draft = rememberTextFieldState()
    var model by rememberSaveable { mutableStateOf(content.models.firstOrNull()?.id.orEmpty()) }
    val waits = isWriting && messages.lastOrNull()?.isFromUser == true
    // Before the first words of a reply there is a turn without text.
    val turns = if (waits) messages + LiteChatTurn("waiting", "") else messages

    Column(modifier.fillMaxSize().imePadding(), horizontalAlignment = Alignment.CenterHorizontally) {
        key(selectedId) {
            LiteConversation(
                turns,
                { it.id },
                { it.isFromUser },
                Modifier.weight(1f).widthIn(max = 720.dp),
                empty = {
                    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S4), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(content.welcome, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
                        LiteSuggestions(content.suggestions, { onSend(it, model) })
                    }
                },
            ) { turn -> Turn(turn, isWriting && turn.id == turns.last().id) }
        }
        LitePromptInput(
            draft,
            {
                onSend(draft.text.toString().trim(), model)
                draft.clearText()
            },
            Modifier.widthIn(max = 720.dp).padding(LiteSpace.S4, LiteSpace.S2),
            writing = isWriting,
            onStop = onStop,
            toolbar = if (content.models.isEmpty()) null else ({ LiteModelPicker(content.models, model, { model = it }) }),
        )
    }
}

@Composable
private fun Turn(turn: LiteChatTurn, isWriting: Boolean) {
    val status = if (isWriting && !turn.isFromUser) LiteMessageStatus.Writing else LiteMessageStatus.Done
    if (turn.isFromUser) {
        LiteMessage(turn.text, from = LiteMessageFrom.User)
    } else if (turn.text.isEmpty()) {
        LiteMessage { LiteTypingIndicator() }
    } else {
        LiteMessage(turn.text, status = status, actions = { LiteMessageActions(turn.text) })
    }
}
