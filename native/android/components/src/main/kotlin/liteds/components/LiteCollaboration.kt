package liteds.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredHeight
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt
import kotlinx.coroutines.flow.filter
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** An emoji and how many people chose it. */
@Immutable
public data class LiteReaction(
    public val emoji: String,
    public val count: Int,
    /** The person who looks is one of them. */
    public val mine: Boolean = false,
)

/** The six reactions people use most. */
public val LiteQuickReactions: List<String> = listOf("👍", "❤️", "😂", "🎉", "😮", "👀")

/**
 * What people think of a message, a comment or a page, in one tap.
 *
 * @param onReactionsChange gets the reactions after a tap. Without it people can only read them.
 * @param choices what the button with the smiley offers.
 */
@Composable
public fun LiteReactionBar(
    reactions: List<LiteReaction>,
    onReactionsChange: ((List<LiteReaction>) -> Unit)?,
    modifier: Modifier = Modifier,
    choices: List<String> = LiteQuickReactions,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    var open by remember { mutableStateOf(false) }
    val toggle = { emoji: String ->
        val one = reactions.find { it.emoji == emoji }
        val next = when {
            one == null -> reactions + LiteReaction(emoji, 1, true)
            one.mine && one.count <= 1 -> reactions - one
            else -> reactions.map { if (it === one) it.copy(count = it.count + if (it.mine) -1 else 1, mine = !it.mine) else it }
        }
        onReactionsChange?.invoke(next)
    }
    FlowRow(modifier, Arrangement.spacedBy(LiteSpace.S2), Arrangement.spacedBy(LiteSpace.S1), itemVerticalAlignment = Alignment.CenterVertically) {
        for (reaction in reactions) {
            key(reaction.emoji) {
                val tap = if (onReactionsChange == null) Modifier else Modifier.toggleable(reaction.mine, role = Role.Checkbox) { toggle(reaction.emoji) }
                Row(
                    Modifier
                        .minimumInteractiveComponentSize()
                        .height(LiteSpace.S8)
                        .clip(CircleShape)
                        .background(if (reaction.mine) colors.primarySubtle else colors.surface)
                        .border(LiteBorder.Default, if (reaction.mine) colors.link else colors.line, CircleShape)
                        .then(tap)
                        .semantics(mergeDescendants = true) { contentDescription = labels.reactions(reaction.emoji, reaction.count) }
                        .padding(horizontal = 10.dp),
                    Arrangement.spacedBy(6.dp), Alignment.CenterVertically,
                ) {
                    Body(reaction.emoji, Modifier.hidden())
                    LiteRollingNumber("${reaction.count}", Modifier.hidden(), MaterialTheme.typography.labelMedium, if (reaction.mine) colors.link else colors.fgMuted)
                }
            }
        }
        if (onReactionsChange != null) {
            Box {
                IconAction(DataIcons.Smiley, labels.addReaction) { open = true }
                LiteDropdownMenu(open, { open = false }) {
                    Row(Modifier.padding(horizontal = LiteSpace.S2)) {
                        for (emoji in choices) {
                            Box(
                                Modifier.size(LitePlatform.SizeTarget).clip(CircleShape).clickable(role = Role.Button) { open = false; toggle(emoji) },
                                Alignment.Center,
                            ) { Text(emoji, style = MaterialTheme.typography.titleLarge) }
                        }
                    }
                }
            }
        }
    }
}

/** Somebody who has the same page open. [isAway] people are dimmed. */
@Immutable
public class LitePresence(public val person: LitePerson, public val isAway: Boolean = false)

/**
 * Who is here now, each with a ring in their own color. A tap shows the names, and lets people follow somebody.
 *
 * @param followed the id of the person who is followed.
 * @param onFollow gets the id of the chosen person, or null to stop. Without it, the list only shows who is here.
 */
@Composable
public fun LitePresenceBar(
    people: List<LitePresence>,
    modifier: Modifier = Modifier,
    max: Int = 4,
    followed: String? = null,
    onFollow: ((String?) -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    var open by remember { mutableStateOf(false) }
    val shown = if (people.size > max) people.take(maxOf(1, max - 1)) else people
    Box(modifier) {
        Row(
            Modifier
                .minimumInteractiveComponentSize()
                .clip(CircleShape)
                .clickable(role = Role.Button) { open = true }
                .clearAndSetSemantics {
                    contentDescription = labels.here(people.size)
                    role = Role.Button
                    onClick { open = true; true }
                },
            Arrangement.spacedBy((-6).dp),
        ) {
            shown.forEachIndexed { i, one ->
                PersonMark(
                    one.person, 36.dp,
                    Modifier.background(colors.bg, CircleShape).alpha(if (one.isAway) 0.55f else 1f),
                    ring = if (one.isAway) colors.lineStrong else PersonColors[i % PersonColors.size],
                )
            }
            if (shown.size < people.size) {
                Box(Modifier.size(36.dp).background(colors.bg, CircleShape).padding(2.dp).background(colors.muted, CircleShape), Alignment.Center) {
                    Small("+${people.size - shown.size}", weight = FontWeight.Medium)
                }
            }
        }
        LiteDropdownMenu(open, { open = false }) {
            for (one in people) {
                val follows = one.person.id == followed
                LiteDropdownMenuItem(
                    text = {
                        Column {
                            Body(one.person.name)
                            val state = if (one.isAway) labels.away else one.person.details ?: labels.active
                            Small(if (follows) labels.following else state, color = if (follows) colors.link else colors.fgMuted)
                        }
                    },
                    onClick = {
                        open = false
                        onFollow?.invoke(if (follows) null else one.person.id)
                    },
                    modifier = if (onFollow == null) Modifier else Modifier.semantics { onClick(labels.follow, null) },
                    leadingIcon = { PersonMark(one.person, 28.dp) },
                    trailingIcon = { if (follows) Icon(CheckIcon, null, Modifier.size(LitePlatform.IconControl), colors.link) },
                )
            }
        }
    }
}

/** Where somebody points. [x] and [y] go from 0 to 1 over the area. */
@Immutable
public data class LiteLiveCursor(
    public val id: String,
    public val name: String,
    public val x: Float,
    public val y: Float,
    /** Something they say next to the cursor. */
    public val message: String? = null,
)

/**
 * The cursors of other people over the [content], each in its own color. Send new places a few times per second: the cursors
 * glide between them. TalkBack skips them.
 */
@Composable
public fun LiteLiveCursors(cursors: List<LiteLiveCursor>, modifier: Modifier = Modifier, content: @Composable BoxScope.() -> Unit) {
    Box(modifier.clipToBounds()) {
        content()
        Layout(
            modifier = Modifier.matchParentSize().hidden(),
            content = { cursors.forEachIndexed { i, cursor -> key(cursor.id) { CursorMark(cursor, PersonColors[i % PersonColors.size]) } } },
        ) { marks, space ->
            val placed = marks.map { it.measure(space) }
            layout(space.maxWidth, space.maxHeight) {
                for (mark in placed) mark.place(0, 0)
            }
        }
    }
}

@Composable
private fun CursorMark(cursor: LiteLiveCursor, color: Color) {
    val glide = tween<Float>(LitePlatform.MotionSlow, easing = LinearEasing)
    val x by animateFloatAsState(cursor.x.coerceIn(0f, 1f), glide, label = "x")
    val y by animateFloatAsState(cursor.y.coerceIn(0f, 1f), glide, label = "y")
    Layout({
        Column(horizontalAlignment = Alignment.Start) {
            Canvas(Modifier.size(LiteSpace.S5)) {
                val unit = size.width / 20
                val arrow = Path().apply {
                    moveTo(2 * unit, 1.5f * unit)
                    lineTo(17 * unit, 8 * unit)
                    lineTo(10.5f * unit, 10.5f * unit)
                    lineTo(8 * unit, 17 * unit)
                    close()
                }
                drawPath(arrow, color)
                drawPath(arrow, LitePrimitives.White, style = Stroke(1.5f * unit, join = StrokeJoin.Round))
            }
            Column(
                Modifier.padding(start = LiteSpace.S3).widthIn(max = 180.dp)
                    .background(color, RoundedCornerShape(LiteRadius.Md)).padding(horizontal = LiteSpace.S2, vertical = LiteSpace.S1),
            ) {
                Text(cursor.name, color = LitePrimitives.White, maxLines = 1, style = MaterialTheme.typography.labelMedium)
                if (cursor.message != null) Text(cursor.message, color = LitePrimitives.White, style = MaterialTheme.typography.bodySmall)
            }
        }
    }, Modifier.fillMaxSize()) { marks, space ->
        val mark = marks.first().measure(Constraints())
        layout(space.maxWidth, space.maxHeight) { mark.place((space.maxWidth * x).roundToInt(), (space.maxHeight * y).roundToInt()) }
    }
}

/** One comment, or a reply to it. */
@Immutable
public class LiteComment(
    public val id: String,
    public val author: LitePerson,
    public val text: String,
    /** As people read it: "2 hours ago". */
    public val time: String,
    public val isEdited: Boolean = false,
    /** Written by the person who looks: it can be edited and deleted. */
    public val isMine: Boolean = false,
    public val reactions: List<LiteReaction> = emptyList(),
)

/** What people can do in a [LiteCommentThread]. Leave out what they can't. */
@Immutable
public class LiteCommentActions(
    public val onReply: ((text: String) -> Unit)? = null,
    public val onEdit: ((id: String, text: String) -> Unit)? = null,
    public val onDelete: ((id: String) -> Unit)? = null,
    public val onReact: ((id: String, reactions: List<LiteReaction>) -> Unit)? = null,
    public val onResolvedChange: ((resolved: Boolean) -> Unit)? = null,
)

/**
 * A talk about one thing on the page: the first comment, the replies, and a way to close it when it is settled.
 *
 * @param comments the first comment and its replies, oldest first.
 * @param quote the part of the page the comment is about.
 * @param maxReplies replies in the middle fold away when there are more than this.
 */
@Composable
public fun LiteCommentThread(
    comments: List<LiteComment>,
    actions: LiteCommentActions,
    modifier: Modifier = Modifier,
    me: LitePerson? = null,
    quote: String? = null,
    resolved: Boolean = false,
    maxReplies: Int = 4,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val chat = LocalLiteChatLabels.current
    var all by rememberSaveable { mutableStateOf(false) }
    var draft by rememberSaveable { mutableStateOf("") }
    val names = remember(comments) { comments.map { it.author.name }.distinct() }
    val replies = comments.drop(1)
    // The newest replies stay: the middle folds away.
    val folded = if (all || replies.size <= maxReplies) 0 else replies.size - maxOf(1, maxReplies - 1)
    ChatCard(modifier) {
        Column(Modifier.padding(LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S4)) {
            if (quote != null) {
                Body(
                    quote,
                    Modifier.drawBehind { drawLine(colors.warning, Offset(1.dp.toPx(), 0f), Offset(1.dp.toPx(), size.height), 2.dp.toPx()) }
                        .padding(start = LiteSpace.S3, top = LiteSpace.S1, bottom = LiteSpace.S1),
                    colors.fgMuted,
                )
            }
            if (resolved || actions.onResolvedChange != null) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Row(Modifier.weight(1f), Arrangement.spacedBy(6.dp), Alignment.CenterVertically) {
                        if (resolved) {
                            Icon(DataIcons.CheckCircle, null, Modifier.size(LitePlatform.IconInline), colors.success)
                            Body(labels.resolved, color = colors.success, weight = FontWeight.Medium)
                        }
                    }
                    if (actions.onResolvedChange != null) {
                        LiteButton({ actions.onResolvedChange.invoke(!resolved) }, variant = LiteButtonVariant.Text) {
                            ButtonIcon(if (resolved) AgentIcons.Undo else DataIcons.CheckCircle)
                            Text(if (resolved) labels.openAgain else labels.resolve)
                        }
                    }
                }
            }
            comments.firstOrNull()?.let { CommentRow(it, names, actions) }
            if (folded > 0) {
                LiteButton({ all = true }, Modifier.padding(start = LiteSpace.S8), LiteButtonVariant.Text) { Text(labels.moreReplies(folded)) }
            }
            for (reply in replies.drop(folded)) key(reply.id) { CommentRow(reply, names, actions) }
            if (actions.onReply != null && !resolved) {
                Line()
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                    if (me != null) PersonMark(me, LiteSpace.S8)
                    LiteTextField(
                        draft, { draft = it }, Modifier.weight(1f).semantics { contentDescription = labels.reply },
                        placeholder = { Text(labels.writeReply) },
                        trailingIcon = {
                            if (draft.isNotBlank()) {
                                IconAction(ChatIcons.ArrowUp, chat.send, tint = colors.link) {
                                    actions.onReply.invoke(draft.trim())
                                    draft = ""
                                }
                            }
                        },
                        maxLines = 5,
                    )
                }
            }
        }
    }
}

@Composable
private fun CommentRow(comment: LiteComment, names: List<String>, actions: LiteCommentActions) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val chat = LocalLiteChatLabels.current
    var editing by rememberSaveable { mutableStateOf<String?>(null) }
    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
        PersonMark(comment.author, LiteSpace.S8)
        Column(Modifier.weight(1f)) {
            Row(Modifier.heightIn(min = LiteSpace.S8), verticalAlignment = Alignment.CenterVertically) {
                FlowRow(Modifier.weight(1f).semantics(mergeDescendants = true) {}, Arrangement.spacedBy(LiteSpace.S2), itemVerticalAlignment = Alignment.CenterVertically) {
                    Body(comment.author.name, weight = FontWeight.SemiBold)
                    Small(listOfNotNull(comment.time, labels.edited.takeIf { comment.isEdited }).joinToString(" · "))
                }
                if (comment.isMine && editing == null && (actions.onEdit != null || actions.onDelete != null)) {
                    MoreMenu(chat.options(comment.author.name), Modifier.requiredHeight(LiteSpace.S8)) { close ->
                        if (actions.onEdit != null) LiteDropdownMenuItem({ Text(labels.edit) }, { close(); editing = comment.text })
                        if (actions.onDelete != null) LiteDropdownMenuItem({ Text(labels.delete) }, { close(); actions.onDelete.invoke(comment.id) }, destructive = true)
                    }
                }
            }
            val text = editing
            if (text == null) {
                Text(withMentions(comment.text, names, colors.link), color = colors.fg, style = MaterialTheme.typography.bodyMedium)
            } else {
                LiteTextField(text, { editing = it }, Modifier.fillMaxWidth().semantics { contentDescription = labels.edit })
                Row(Modifier.fillMaxWidth(), Arrangement.End) {
                    LiteButton({ editing = null }, variant = LiteButtonVariant.Text) { Text(labels.cancel) }
                    LiteButton({ editing = null; actions.onEdit?.invoke(comment.id, text.trim()) }, variant = LiteButtonVariant.Text, enabled = text.isNotBlank()) { Text(labels.save) }
                }
            }
            if (comment.reactions.isNotEmpty() || actions.onReact != null) {
                // Without reactions, the smiley lines up with the text.
                val start = if (comment.reactions.isEmpty()) Modifier.offset(x = -LiteSpace.S3) else Modifier
                LiteReactionBar(comment.reactions, actions.onReact?.let { react -> { react(comment.id, it) } }, start)
            }
        }
    }
}

/** The names after an @ stand out. */
private fun withMentions(text: String, names: List<String>, color: Color): AnnotatedString = buildAnnotatedString {
    append(text)
    for (name in names) {
        Regex("@" + Regex.escape(name)).findAll(text).forEach { addStyle(SpanStyle(color, fontWeight = FontWeight.Medium), it.range.first, it.range.last + 1) }
    }
}

/** One thing that happened: [person] did [action] to [subject]. */
@Immutable
public class LiteActivity(
    public val id: String,
    public val person: LitePerson,
    /** What they did, in lower case: "moved". */
    public val action: String,
    /** What they did it to, such as "Send the offer". */
    public val subject: String? = null,
    /** As people read it: "5 min". */
    public val time: String,
    /** Activities with the same day sit under one heading. */
    public val day: String? = null,
    /** What they wrote, in a box under the sentence. */
    public val note: String? = null,
    public val icon: ImageVector? = null,
    public val tone: LiteDataTone = LiteDataTone.Neutral,
    public val isNew: Boolean = false,
)

/**
 * What people did, newest first: in a project, a file or a shop.
 *
 * @param onOpen makes the subject of an activity open when people tap the row.
 */
@Composable
public fun LiteActivityFeed(activities: List<LiteActivity>, modifier: Modifier = Modifier, onOpen: ((LiteActivity) -> Unit)? = null) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    Column(modifier) {
        activities.forEachIndexed { i, one ->
            if (one.day != null && one.day != activities.getOrNull(i - 1)?.day) {
                Small(one.day, Modifier.padding(horizontal = LiteSpace.S2).padding(top = if (i == 0) 0.dp else LiteSpace.S3, bottom = LiteSpace.S1).semantics { heading() }, weight = FontWeight.Medium)
            }
            key(one.id) {
                val open = if (onOpen == null) Modifier else Modifier.clickable { onOpen(one) }
                Row(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(LiteRadius.Md)).then(open)
                        .semantics(mergeDescendants = true) { if (one.isNew) stateDescription = labels.new }
                        .padding(LiteSpace.S2),
                    Arrangement.spacedBy(LiteSpace.S3),
                ) {
                    Box {
                        PersonMark(one.person, 36.dp)
                        if (one.icon != null) {
                            Box(
                                Modifier.align(Alignment.BottomEnd).offset(6.dp, 6.dp).size(LiteSpace.S5).background(colors.bg, CircleShape)
                                    .padding(LiteBorder.Strong).background(one.tone.soft(), CircleShape),
                                Alignment.Center,
                            ) { Icon(one.icon, null, Modifier.size(LiteSpace.S3), one.tone.solid()) }
                        }
                    }
                    Column(Modifier.weight(1f), Arrangement.spacedBy(LiteSpace.S1)) {
                        Text(
                            buildAnnotatedString {
                                withStyle(SpanStyle(colors.fg, fontWeight = FontWeight.SemiBold)) { append(one.person.name) }
                                append(" ${one.action}")
                                if (one.subject != null) withStyle(SpanStyle(if (onOpen == null) colors.fg else colors.link, fontWeight = FontWeight.Medium)) { append(" ${one.subject}") }
                            },
                            color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium,
                        )
                        if (one.note != null) Body(one.note, Modifier.background(colors.surface, RoundedCornerShape(LiteRadius.Md)).padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S2))
                        Small(one.time)
                    }
                    if (one.isNew) Dot(colors.link, Modifier.padding(top = 6.dp))
                }
            }
        }
    }
}

/** An earlier version of a document. */
@Immutable
public class LiteVersion(
    public val id: String,
    /** As people read it: "9:41 AM". */
    public val time: String,
    public val authors: List<LitePerson>,
    /** Versions with the same day sit under one heading. */
    public val day: String? = null,
    /** A name someone gave it, such as "Sent to the client". */
    public val name: String? = null,
    /** What changed, in a few words. */
    public val summary: String? = null,
)

/**
 * Earlier versions of a document: who changed it and when. People choose one to look at it, then bring it back.
 *
 * @param versions newest first. The first one is the current version.
 * @param selected the id of the version in view.
 * @param onRestore adds a button to the chosen version, unless it is the current one.
 */
@Composable
public fun LiteVersionHistory(
    versions: List<LiteVersion>,
    selected: String?,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
    onRestore: ((LiteVersion) -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    var named by rememberSaveable { mutableStateOf(false) }
    val shown = versions.filter { !named || it.name != null }
    ChatCard(modifier) {
        Column(Modifier.padding(start = LiteSpace.S4, end = LiteSpace.S4, top = LiteSpace.S3)) {
            Title(labels.versions)
            LiteSwitch(named, { named = it }, labels.onlyNamed)
        }
        Line()
        Column(Modifier.padding(LiteSpace.S2)) {
            if (shown.isEmpty()) Body(labels.noNamedVersions, Modifier.fillMaxWidth().padding(LiteSpace.S6), colors.fgMuted)
            shown.forEachIndexed { i, version ->
                if (version.day != null && version.day != shown.getOrNull(i - 1)?.day) {
                    Small(version.day, Modifier.padding(start = LiteSpace.S2, top = LiteSpace.S2, bottom = LiteSpace.S1).semantics { heading() }, weight = FontWeight.Medium)
                }
                key(version.id) {
                    val chosen = version.id == selected
                    val first = version.id == versions.first().id
                    Column(
                        Modifier.fillMaxWidth().clip(RoundedCornerShape(LiteRadius.Md)).background(if (chosen) colors.primarySubtle else Color.Transparent)
                            .selectable(chosen, role = Role.RadioButton) { onSelect(version.id) }.padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S2),
                        Arrangement.spacedBy(2.dp),
                    ) {
                        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                            Body(version.name ?: version.time, Modifier.weight(1f, fill = false), weight = FontWeight.Medium)
                            if (first) Pill(labels.currentVersion, container = colors.successSubtle, color = colors.success)
                        }
                        val details = listOfNotNull(version.time.takeIf { version.name != null }, version.summary)
                        if (details.isNotEmpty()) Small(details.joinToString(" · "))
                        for (author in version.authors) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                PersonMark(author, LiteSpace.S5)
                                Small(author.name)
                            }
                        }
                        if (chosen && !first && onRestore != null) {
                            LiteButton({ onRestore(version) }, Modifier.padding(top = LiteSpace.S1), LiteButtonVariant.Outlined) {
                                ButtonIcon(AgentIcons.Undo)
                                Text(labels.restoreVersion)
                            }
                        }
                    }
                }
            }
        }
    }
}
