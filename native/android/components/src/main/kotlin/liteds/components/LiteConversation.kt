package liteds.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.scrollBy
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * The scrolling list of messages. A new question moves to the top, so the reply has room to grow under it. The list follows
 * a growing reply until people scroll up, and then offers a button back to the end.
 *
 * @param messages the oldest first.
 * @param key a stable id of a message.
 * @param isQuestion true for a message from the person.
 * @param empty shown when there are no messages: a short question and [LiteSuggestions].
 * @param onReachStart load older messages. They appear above without a jump.
 * @param message draws one message, usually a [LiteMessage].
 */
@Composable
public fun <T> LiteConversation(
    messages: List<T>,
    key: (T) -> Any,
    isQuestion: (T) -> Boolean,
    modifier: Modifier = Modifier,
    state: LazyListState = rememberLazyListState(),
    contentPadding: PaddingValues = PaddingValues(LiteSpace.S4),
    empty: @Composable () -> Unit = {},
    onReachStart: (() -> Unit)? = null,
    message: @Composable (T) -> Unit,
) {
    val label = LocalLiteChatLabels.current.conversation
    val jump = LocalLiteChatLabels.current.jumpToLatest
    if (messages.isEmpty()) {
        Box(modifier.fillMaxSize().padding(contentPadding), Alignment.Center) { empty() }
        return
    }
    val turns = turns(messages, isQuestion)
    val scope = rememberCoroutineScope()
    var following by remember { mutableStateOf(true) }
    var jumping by remember { mutableStateOf(false) }
    val lastTurn by rememberUpdatedState(turns.lastIndex)
    val reachStart by rememberUpdatedState(onReachStart)

    suspend fun toEnd() {
        following = true
        jumping = true
        try {
            state.animateScrollToItem(lastTurn)
            state.scrollBy(End)
        } finally {
            jumping = false
        }
    }

    // The last turn is at least as high as the list, so the end of the list is also the place where its question is on top.
    val question = turns.last().first().takeIf(isQuestion)?.let(key)
    // Saved, so turning the phone does not look like a new question.
    var known by rememberSaveable { mutableStateOf<Int?>(null) }
    LaunchedEffect(question) {
        val before = known
        known = question?.hashCode()
        if (question != null && before != null && before != known) toEnd()
    }
    LaunchedEffect(state) {
        launch {
            snapshotFlow { state.isScrollInProgress && state.lastScrolledBackward && !jumping }.filter { it }.collect { following = false }
        }
        launch {
            snapshotFlow { state.canScrollForward }.filter { !it }.collect { following = true }
        }
        launch {
            snapshotFlow { following && !jumping && state.canScrollForward && !state.isScrollInProgress }
                .filter { it }
                .collect { state.scrollBy(End) }
        }
        snapshotFlow { !state.canScrollBackward && !following }.filter { it }.collect { reachStart?.invoke() }
    }

    BoxWithConstraints(modifier.fillMaxSize()) {
        val height = maxHeight - contentPadding.calculateTopPadding() - contentPadding.calculateBottomPadding()
        LazyColumn(
            Modifier.fillMaxSize().semantics { contentDescription = label },
            state,
            contentPadding,
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S5),
        ) {
            items(turns, key = { key(it.first()) }) { turn ->
                val last = turn === turns.last() && isQuestion(turn.first())
                Column(
                    Modifier.fillMaxWidth().heightIn(min = if (last) height else 0.dp),
                    verticalArrangement = Arrangement.spacedBy(LiteSpace.S5),
                ) {
                    for (item in turn) key(key(item)) { message(item) }
                }
            }
        }
        AnimatedVisibility(
            !following && state.canScrollForward,
            Modifier.align(Alignment.BottomCenter).padding(bottom = LiteSpace.S3),
            enter = fadeIn(),
            exit = fadeOut(),
        ) {
            Surface(
                { scope.launch { toEnd() } },
                Modifier.size(LiteSpace.S10),
                shape = CircleShape,
                color = LiteTheme.colors.bg,
                contentColor = LiteTheme.colors.fg,
                shadowElevation = LiteSpace.S1,
                border = BorderStroke(LiteBorder.Default, LiteTheme.colors.line),
            ) {
                Box(contentAlignment = Alignment.Center) { Icon(ChatIcons.ArrowDown, jump, Modifier.size(LitePlatform.IconControl)) }
            }
        }
    }
}

/** Further than any list is long: scrolling stops at the end. */
private const val End = 1_000_000f

/** Every question with what follows it. Messages before the first question are a turn of their own. */
internal fun <T> turns(messages: List<T>, isQuestion: (T) -> Boolean): List<List<T>> {
    val turns = mutableListOf<MutableList<T>>()
    for (message in messages) {
        if (turns.isEmpty() || isQuestion(message)) turns += mutableListOf(message) else turns.last() += message
    }
    return turns
}

/** An earlier conversation. [time] is when it was last used, in milliseconds as from `System.currentTimeMillis()`. */
@Immutable
public class LiteConversationItem(public val id: String, public val title: String, public val time: Long)

/**
 * Earlier conversations, grouped by date, newest first. Put it in a [LiteModalNavigationDrawer].
 *
 * @param selectedId the open conversation.
 * @param onNew shows New chat.
 * @param menu [LiteDropdownMenuItem]s for a conversation, such as Rename and Delete. Call `close` after a choice.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
public fun LiteConversationList(
    conversations: List<LiteConversationItem>,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
    selectedId: String? = null,
    onNew: (() -> Unit)? = null,
    menu: (@Composable ColumnScope.(item: LiteConversationItem, close: () -> Unit) -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    val groups = groupByDate(conversations, System.currentTimeMillis(), labels)
    LazyColumn(modifier.fillMaxWidth(), contentPadding = PaddingValues(vertical = LiteSpace.S2)) {
        if (onNew != null) {
            item(key = "new") {
                val shape = RoundedCornerShape(LiteRadius.Lg)
                Row(
                    Modifier
                        .fillMaxWidth()
                        .clip(shape)
                        .border(LiteBorder.Default, colors.line, shape)
                        .clickable(role = Role.Button, onClick = onNew)
                        .heightIn(min = LitePlatform.SizeTarget)
                        .padding(horizontal = 14.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(ChatIcons.Plus, contentDescription = null, modifier = Modifier.size(LitePlatform.IconControl), tint = colors.fg)
                    Text(labels.newChat, color = colors.fg, style = MaterialTheme.typography.bodyLarge)
                }
            }
        }
        if (conversations.isEmpty()) {
            item(key = "empty") {
                Column(
                    Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S10),
                    verticalArrangement = Arrangement.spacedBy(LiteSpace.S1),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(labels.noConversations, color = colors.fg, style = MaterialTheme.typography.titleMedium, textAlign = TextAlign.Center)
                    Text(
                        labels.noConversationsHint,
                        color = colors.fgMuted,
                        style = MaterialTheme.typography.bodySmall,
                        textAlign = TextAlign.Center,
                    )
                }
            }
        }
        for ((title, items) in groups) {
            stickyHeader(key = "date $title") {
                Text(
                    title,
                    Modifier
                        .fillMaxWidth()
                        .background(colors.bg)
                        .padding(start = 14.dp, end = 14.dp, top = LiteSpace.S4, bottom = LiteSpace.S2)
                        .semantics { heading() },
                    color = colors.fgMuted,
                    style = MaterialTheme.typography.labelMedium,
                )
            }
            items(items, key = { it.id }) { item -> ConversationRow(item, item.id == selectedId, { onSelect(item.id) }, menu) }
        }
    }
}

@Composable
private fun androidx.compose.foundation.lazy.LazyItemScope.ConversationRow(
    item: LiteConversationItem,
    open: Boolean,
    onClick: () -> Unit,
    menu: (@Composable ColumnScope.(item: LiteConversationItem, close: () -> Unit) -> Unit)?,
) {
    val colors = LiteTheme.colors
    var expanded by remember { mutableStateOf(false) }
    Row(
        Modifier
            .animateItem()
            .fillMaxWidth()
            .clip(RoundedCornerShape(LiteRadius.Lg))
            .background(if (open) colors.muted else Color.Transparent)
            .clickable(role = Role.Button, onClick = onClick)
            .semantics { selected = open },
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            item.title,
            Modifier.weight(1f).padding(horizontal = 14.dp, vertical = LiteSpace.S3),
            color = colors.fg,
            style = if (open) MaterialTheme.typography.titleMedium else MaterialTheme.typography.bodyLarge,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
        if (menu != null) {
            Box {
                LiteIconButton({ expanded = true }) {
                    Icon(ChatIcons.Dots, LocalLiteChatLabels.current.options(item.title), Modifier.size(LitePlatform.IconControl))
                }
                LiteDropdownMenu(expanded, { expanded = false }) { menu(item) { expanded = false } }
            }
        }
    }
}

/** Today, Yesterday, Last 7 days, then months. */
internal fun groupByDate(
    items: List<LiteConversationItem>,
    now: Long,
    labels: LiteChatLabels,
): List<Pair<String, List<LiteConversationItem>>> {
    fun daysAgo(days: Int) = Calendar.getInstance().apply {
        timeInMillis = now
        set(Calendar.HOUR_OF_DAY, 0)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
        add(Calendar.DAY_OF_YEAR, -days)
    }.timeInMillis
    val today = daysAgo(0)
    val yesterday = daysAgo(1)
    val week = daysAgo(7)
    val month = SimpleDateFormat("LLLL yyyy", Locale.getDefault())
    return items.sortedByDescending { it.time }.groupBy {
        when {
            it.time >= today -> labels.today
            it.time >= yesterday -> labels.yesterday
            it.time >= week -> labels.lastWeek
            else -> month.format(Date(it.time))
        }
    }.toList()
}

/**
 * A page or file a reply is based on.
 *
 * @param url opens in the browser. For a file, leave it out and pass `onOpen` to [LiteSources].
 * @param address where it lives, such as "brief.pdf, page 4"; the site of the [url] when left out.
 */
@Immutable
public class LiteSource(public val title: String, public val url: String? = null, address: String? = null) {
    public val address: String? = address ?: url?.substringAfter("://")?.removePrefix("www.")?.trimEnd('/')
}

/** How many sources a reply has. Opens a sheet with all of them. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteSources(sources: List<LiteSource>, modifier: Modifier = Modifier, onOpen: ((LiteSource) -> Unit)? = null) {
    if (sources.isEmpty()) return
    val colors = LiteTheme.colors
    var open by rememberSaveable { mutableStateOf(false) }
    Surface(
        { open = true },
        modifier,
        shape = CircleShape,
        color = colors.bg,
        contentColor = colors.fg,
        border = BorderStroke(LiteBorder.Default, colors.line),
    ) {
        Row(
            Modifier.heightIn(min = LitePlatform.SizeTarget).padding(horizontal = LiteSpace.S3),
            horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(Modifier.hidden(), horizontalArrangement = Arrangement.spacedBy((-6).dp)) {
                sources.take(3).forEachIndexed { index, source ->
                    LetterMark(source.title, index, LiteSpace.S5, Modifier.border(1.5.dp, colors.bg, CircleShape))
                }
            }
            Text(LocalLiteChatLabels.current.sources(sources.size), style = MaterialTheme.typography.bodySmall)
        }
    }
    if (open) {
        LiteModalBottomSheet({ open = false }) {
            LiteSourceList(sources, Modifier.padding(horizontal = LiteSpace.S2).padding(bottom = LiteSpace.S2), onOpen)
        }
    }
}

/** Every source with its title, address and number. [LiteSources] shows it in a sheet. */
@Composable
public fun LiteSourceList(sources: List<LiteSource>, modifier: Modifier = Modifier, onOpen: ((LiteSource) -> Unit)? = null) {
    val colors = LiteTheme.colors
    val open = sourceOpener(onOpen)
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
        sources.forEachIndexed { index, source ->
            val canOpen = source.url != null || onOpen != null
            Row(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(LiteRadius.Lg))
                    .then(if (canOpen) Modifier.clickable(role = Role.Button) { open(source) } else Modifier)
                    .semantics(mergeDescendants = true) {}
                    .padding(horizontal = LiteSpace.S2, vertical = 10.dp),
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                LetterMark(source.title, index, 28.dp, Modifier.hidden())
                NameAndDetails(source.title, source.address, Modifier.weight(1f))
                Text("${index + 1}", color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}

/**
 * The small number after the sentence a source supports. To put it in the text of a reply, use it in an
 * `InlineTextContent`.
 */
@Composable
public fun LiteSourceMark(source: LiteSource, number: Int, modifier: Modifier = Modifier, onOpen: ((LiteSource) -> Unit)? = null) {
    val label = LocalLiteChatLabels.current.source(number, source.title)
    val open = sourceOpener(onOpen)
    Box(
        modifier
            .size(LiteSpace.S5)
            .clip(RoundedCornerShape(6.dp))
            .background(LiteTheme.colors.muted)
            .clickable(role = Role.Button) { open(source) }
            .semantics { contentDescription = label },
        Alignment.Center,
    ) {
        Text("$number", Modifier.hidden(), color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.labelMedium)
    }
}

@Composable
private fun sourceOpener(onOpen: ((LiteSource) -> Unit)?): (LiteSource) -> Unit {
    val links = LocalUriHandler.current
    return onOpen ?: { source -> source.url?.let(links::openUri) }
}
