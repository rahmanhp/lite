package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.layout.AnimatedPane
import androidx.compose.material3.adaptive.layout.ListDetailPaneScaffoldRole
import androidx.compose.material3.adaptive.layout.PaneAdaptedValue
import androidx.compose.material3.adaptive.navigation.NavigableListDetailPaneScaffold
import androidx.compose.material3.adaptive.navigation.rememberListDetailPaneScaffoldNavigator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import liteds.components.LiteIconButton
import liteds.components.LiteIconButtonVariant
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.components.LiteVerticalDivider
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One message of a [LiteDirectChat]. */
public data class LiteDirectMessage(val id: String, val text: String, val time: String, val isMine: Boolean = false)

/** A conversation with one person, in [LiteDirectMessagesBlock]. */
public data class LiteDirectChat(
    val id: String,
    val name: String,
    val time: String,
    val messages: List<LiteDirectMessage>,
    val isUnread: Boolean = false,
)

/** The words of [LiteDirectMessagesBlock]. The defaults are an example: replace them with your own. */
public data class LiteDirectMessagesContent(
    val title: String = "Messages",
    val unread: String = "Unread",
    val back: String = "Back to messages",
    val nothingOpen: String = "Choose a conversation to read it here.",
    val placeholder: String = "Write a message",
    val send: String = "Send",
    val chats: List<LiteDirectChat> = listOf(
        LiteDirectChat(
            "dina",
            "Dina Kusuma",
            "9:12",
            listOf(
                LiteDirectMessage("1", "The new header is live on the test site.", "9:10"),
                LiteDirectMessage("2", "Can you check it on your phone?", "9:12"),
            ),
            isUnread = true,
        ),
        LiteDirectChat(
            "bima",
            "Bima Surya",
            "Yesterday",
            listOf(
                LiteDirectMessage("1", "Could you send me the numbers for the report?", "16:40", isMine = true),
                LiteDirectMessage("2", "Sent. The totals are on the second page.", "16:52"),
            ),
        ),
        LiteDirectChat(
            "nadia",
            "Nadia Lestari",
            "Monday",
            listOf(
                LiteDirectMessage("1", "Lunch on Thursday?", "11:03"),
                LiteDirectMessage("2", "Yes, see you at 12.", "11:20", isMine = true),
            ),
        ),
    ),
)

/**
 * Conversations between people: one at a time on a phone, the list and the open chat side by side on a tablet or an open
 * foldable.
 *
 * @param chats the conversations; start with the ones of [LiteDirectMessagesContent]. Add what [onSend] sends to its messages.
 * @param onOpen a conversation was opened: mark it as read.
 * @param initialId the conversation that is open first.
 */
@OptIn(ExperimentalMaterial3AdaptiveApi::class)
@Composable
public fun LiteDirectMessagesBlock(
    chats: List<LiteDirectChat>,
    onOpen: (chatId: String) -> Unit,
    onSend: (chatId: String, text: String) -> Unit,
    modifier: Modifier = Modifier,
    initialId: String? = null,
    content: LiteDirectMessagesContent = LiteDirectMessagesContent(),
) {
    val navigator = rememberListDetailPaneScaffoldNavigator<String>()
    val scope = rememberCoroutineScope()
    LaunchedEffect(initialId) {
        if (initialId != null) navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, initialId)
    }
    val openId = navigator.currentDestination?.contentKey
    val sideBySide = navigator.scaffoldValue[ListDetailPaneScaffoldRole.List] == PaneAdaptedValue.Expanded &&
        navigator.scaffoldValue[ListDetailPaneScaffoldRole.Detail] == PaneAdaptedValue.Expanded

    NavigableListDetailPaneScaffold(
        navigator,
        modifier = modifier.background(LiteTheme.colors.bg),
        listPane = {
            AnimatedPane {
                Row {
                    Scaffold(Modifier.weight(1f), topBar = { TitleBar(content.title) }) { padding ->
                        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
                            items(chats, key = { it.id }) { chat ->
                                ChatRow(chat, sideBySide && chat.id == openId, content.unread) {
                                    onOpen(chat.id)
                                    scope.launch { navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, chat.id) }
                                }
                            }
                        }
                    }
                    if (sideBySide) LiteVerticalDivider()
                }
            }
        },
        detailPane = {
            AnimatedPane {
                val chat = chats.find { it.id == openId }
                if (chat == null) {
                    Box(Modifier.fillMaxSize(), Alignment.Center) { Text(content.nothingOpen, color = LiteTheme.colors.fgMuted) }
                } else {
                    key(chat.id) {
                        OpenChat(chat, content, { onSend(chat.id, it) }, if (sideBySide) null else ({ scope.launch { navigator.navigateBack() } }))
                    }
                }
            }
        },
    )
}

@Composable
private fun ChatRow(chat: LiteDirectChat, selected: Boolean, unread: String, onOpen: () -> Unit) {
    val colors = LiteTheme.colors
    val weight = if (chat.isUnread) FontWeight.SemiBold else null
    Row(
        Modifier
            .padding(horizontal = LiteSpace.S2)
            .clip(RoundedCornerShape(LitePlatform.RadiusCard))
            .background(if (selected) colors.muted else colors.bg)
            .selectable(selected, role = Role.Button, onClick = onOpen)
            .semantics { if (chat.isUnread) stateDescription = unread }
            .fillMaxWidth()
            .padding(LiteSpace.S3),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Initials(chat.name)
        Column(Modifier.weight(1f)) {
            Text(chat.name, fontWeight = weight)
            Text(
                chat.messages.lastOrNull()?.text.orEmpty(),
                color = if (chat.isUnread) colors.fg else colors.fgMuted,
                fontWeight = weight,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                style = MaterialTheme.typography.bodyMedium,
            )
        }
        Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            Text(chat.time, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            if (chat.isUnread) Box(Modifier.size(LiteSpace.S2).background(colors.primary, CircleShape))
        }
    }
}

/** @param onBack null where the list stays next to the chat. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun OpenChat(chat: LiteDirectChat, content: LiteDirectMessagesContent, onSend: (String) -> Unit, onBack: (() -> Unit)?) {
    var draft by rememberSaveable { mutableStateOf("") }
    val list = rememberLazyListState()
    LaunchedEffect(chat.messages.size) {
        if (chat.messages.isNotEmpty()) list.scrollToItem(chat.messages.lastIndex)
    }
    val send = {
        if (draft.isNotBlank()) {
            onSend(draft.trim())
            draft = ""
        }
    }

    Scaffold(
        topBar = {
            LiteTopAppBar(
                { Text(chat.name) },
                navigationIcon = { if (onBack != null) LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
        bottomBar = {
            Row(
                Modifier.navigationBarsPadding().imePadding().padding(LiteSpace.S3),
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                LiteTextField(
                    draft,
                    { draft = it },
                    Modifier.weight(1f),
                    placeholder = { Text(content.placeholder) },
                    maxLines = 4,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                    keyboardActions = KeyboardActions(onSend = { send() }),
                )
                LiteIconButton(send, enabled = draft.isNotBlank(), variant = LiteIconButtonVariant.Filled) {
                    Icon(LiteBlockIcons.Send, content.send)
                }
            }
        },
    ) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            list,
            contentPadding = PaddingValues(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        ) {
            items(chat.messages, key = { it.id }) { Bubble(it) }
        }
    }
}

@Composable
private fun Bubble(message: LiteDirectMessage) {
    val colors = LiteTheme.colors
    Column(
        Modifier.fillMaxWidth().semantics(mergeDescendants = true) {},
        verticalArrangement = Arrangement.spacedBy(LiteSpace.S1),
        horizontalAlignment = if (message.isMine) Alignment.End else Alignment.Start,
    ) {
        Text(
            message.text,
            Modifier
                .widthIn(max = 300.dp)
                .background(if (message.isMine) colors.primary else colors.muted, RoundedCornerShape(LitePlatform.RadiusCard))
                .padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S2),
            color = if (message.isMine) colors.primaryFg else colors.fg,
        )
        Text(message.time, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TitleBar(title: String) {
    LiteTopAppBar({ Text(title) }, variant = LiteTopAppBarVariant.Large)
}

/** The initials in a circle. They only repeat the name, so TalkBack skips them. */
@Composable
private fun Initials(name: String, size: Dp = LiteSpace.S10) {
    val colors = LiteTheme.colors
    val initials = name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.take(1) }
    Box(Modifier.size(size).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(
            initials,
            color = colors.link,
            style = if (size > LiteSpace.S12) MaterialTheme.typography.titleLarge else MaterialTheme.typography.titleSmall,
        )
    }
}
