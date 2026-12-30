package liteds.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.selection.DisableSelection
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteSpring
import liteds.tokens.LiteTheme

/**
 * One step of a [LitePlan].
 *
 * @param title what happens, as a verb and an object.
 * @param details one line more, such as the files it touches.
 */
@Immutable
public data class LitePlanStep(public val id: String, public val title: String, public val details: String? = null)

public enum class LitePlanStatus {
    /** The steps still come in. */
    Writing,

    /** Waits for an answer. */
    Ready,

    /** Started. The card stays as a record, without the buttons. */
    Approved,
}

/**
 * What the assistant wants to do, before it does it: numbered steps on one line, with Start and Edit plan at the end.
 *
 * @param title the goal in a few words.
 * @param note a line next to the buttons, such as "About 10 minutes".
 * @param onEdit shows Edit plan.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LitePlan(
    title: String,
    steps: List<LitePlanStep>,
    modifier: Modifier = Modifier,
    summary: String? = null,
    status: LitePlanStatus = LitePlanStatus.Ready,
    note: String? = null,
    onStart: (() -> Unit)? = null,
    onEdit: (() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val approved = status == LitePlanStatus.Approved
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Column(CardPadding.animateContentSize(), verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                IconTile(
                    if (approved) CheckIcon else AgentIcons.ListCheck,
                    container = if (approved) colors.successSubtle else colors.primarySubtle,
                    tint = if (approved) colors.success else colors.link,
                )
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                    Box(Modifier.heightIn(min = if (summary == null) TileSize else 0.dp), Alignment.CenterStart) {
                        Text(title, Modifier.semantics { heading() }, colors.fg, style = MaterialTheme.typography.titleMedium)
                    }
                    if (summary != null) Text(summary, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                }
            }
            Column {
                steps.forEachIndexed { i, step ->
                    key(step.id) {
                        Row(
                            Modifier.height(IntrinsicSize.Min).semantics(mergeDescendants = true) {},
                            horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                        ) {
                            Column(Modifier.width(TileSize).fillMaxHeight(), horizontalAlignment = Alignment.CenterHorizontally) {
                                Box(Modifier.size(LiteSpace.S6).border(LiteBorder.Default, colors.line, CircleShape), Alignment.Center) {
                                    Text("${i + 1}", color = colors.fgMuted, style = MaterialTheme.typography.labelMedium)
                                }
                                if (i < steps.lastIndex) {
                                    Box(Modifier.padding(vertical = LiteSpace.S1).width(LiteBorder.Default).weight(1f).background(colors.line))
                                }
                            }
                            Column(Modifier.weight(1f).padding(bottom = if (i < steps.lastIndex) LiteSpace.S4 else 0.dp)) {
                                Text(step.title, color = colors.fg, style = MaterialTheme.typography.bodyLarge)
                                if (step.details != null) {
                                    Text(step.details, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                                }
                            }
                        }
                    }
                }
                if (status == LitePlanStatus.Writing) {
                    val light = pulsing()
                    Row(
                        Modifier.padding(top = if (steps.isEmpty()) 0.dp else LiteSpace.S4).graphicsLayer { alpha = 1f - light / 2 }.hidden(),
                        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(Modifier.width(TileSize), Alignment.Center) { Box(Modifier.size(LiteSpace.S6).background(colors.muted, CircleShape)) }
                        Box(Modifier.fillMaxWidth(0.5f).height(LiteSpace.S3).background(colors.muted, CircleShape))
                    }
                }
            }
            if (status == LitePlanStatus.Ready && (onStart != null || onEdit != null)) {
                FlowRow(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2, Alignment.End),
                    itemVerticalAlignment = Alignment.CenterVertically,
                ) {
                    if (note != null) Text(note, Modifier.weight(1f), colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                    if (onEdit != null) LiteButton(onEdit, variant = LiteButtonVariant.Text) { Text(labels.editPlan) }
                    if (onStart != null) LiteButton(onStart) { Text(labels.start) }
                }
            }
        }
        Announcement(
            when (status) {
                LitePlanStatus.Writing -> labels.writingPlan
                LitePlanStatus.Ready -> labels.planReady
                LitePlanStatus.Approved -> labels.planApproved
            },
        )
    }
}

/**
 * One task of a [LiteTaskList].
 *
 * @param details what it is doing now, or why it stopped.
 */
@Immutable
public data class LiteTask(
    public val id: String,
    public val title: String,
    public val status: LiteWorkStatus = LiteWorkStatus.Pending,
    public val details: String? = null,
)

/**
 * The work of an agent as a checklist that changes while it runs. The header holds the count and a thin bar, and closes the
 * list to one line with the task that runs now.
 */
@Composable
public fun LiteTaskList(tasks: List<LiteTask>, modifier: Modifier = Modifier, title: String? = null, initiallyOpen: Boolean = true) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val count = LocalLiteChatLabels.current.version
    var open by rememberSaveable { mutableStateOf(initiallyOpen) }
    val done = tasks.count { it.status == LiteWorkStatus.Done || it.status == LiteWorkStatus.Skipped }
    val now = tasks.find { it.status == LiteWorkStatus.Running } ?: tasks.find { it.status == LiteWorkStatus.Waiting }
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        DisableSelection {
            Row(
                Modifier.fillMaxWidth().disclosure(open) { open = it }.heightIn(min = LitePlatform.SizeTarget).padding(horizontal = LiteSpace.S4),
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(title ?: labels.tasks, color = colors.fg, style = MaterialTheme.typography.titleMedium)
                Text(
                    if (open) "" else now?.title.orEmpty(),
                    Modifier.weight(1f),
                    colors.fgMuted,
                    overflow = TextOverflow.Ellipsis,
                    maxLines = 1,
                    style = MaterialTheme.typography.bodySmall,
                )
                Text(
                    count(done, tasks.size),
                    Modifier.semantics {
                        contentDescription = labels.tasksDone(done, tasks.size)
                        liveRegion = LiveRegionMode.Polite
                    },
                    colors.fgMuted,
                    style = MaterialTheme.typography.bodySmall,
                )
                Chevron(open)
            }
        }
        val part by animateFloatAsState(if (tasks.isEmpty()) 0f else done.toFloat() / tasks.size, tween(LitePlatform.MotionSlower), label = "done")
        val tone by animateColorAsState(
            when {
                tasks.any { it.status == LiteWorkStatus.Error } -> colors.danger
                done == tasks.size -> colors.success
                else -> colors.primary
            },
            label = "tone",
        )
        Box(Modifier.fillMaxWidth().height(LiteBorder.Strong).background(colors.line)) {
            Box(Modifier.fillMaxWidth(part).fillMaxHeight().background(tone))
        }
        Details(open, Modifier.padding(LiteSpace.S2)) {
            for (task in tasks) key(task.id) { TaskRow(task, labels.of(task.status)) }
        }
    }
}

@Composable
private fun TaskRow(task: LiteTask, state: String) {
    val colors = LiteTheme.colors
    val running = task.status == LiteWorkStatus.Running
    val done = task.status == LiteWorkStatus.Done
    val container by animateColorAsState(if (running) colors.surface else colors.bg, label = "row")
    val line by animateFloatAsState(if (done) 1f else 0f, tween(LitePlatform.MotionSlower), label = "line")
    var layout by remember { mutableStateOf<TextLayoutResult?>(null) }
    Row(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(LiteRadius.Md))
            .background(container)
            .semantics(mergeDescendants = true) { stateDescription = state }
            .padding(LiteSpace.S2),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
    ) {
        StatusMark(task.status, Modifier.padding(top = LiteBorder.Strong))
        Column(Modifier.weight(1f)) {
            Text(
                task.title,
                // The line through a finished task is drawn from the start to the end, also over two lines of text.
                Modifier.drawWithContent {
                    drawContent()
                    val text = layout
                    if (text != null && line > 0f) {
                        val whole = (0 until text.lineCount).sumOf { (text.getLineRight(it) - text.getLineLeft(it)).toDouble() }.toFloat()
                        var left = whole * line
                        for (i in 0 until text.lineCount) {
                            val part = minOf(left, text.getLineRight(i) - text.getLineLeft(i))
                            if (part <= 0f) break
                            val y = (text.getLineTop(i) + text.getLineBottom(i)) / 2
                            val start = text.getLineLeft(i)
                            drawLine(colors.fgMuted, Offset(start, y), Offset(start + part, y), LiteBorder.Default.toPx())
                            left -= part
                        }
                    }
                },
                color = if (done || task.status == LiteWorkStatus.Skipped) colors.fgMuted else colors.fg,
                fontWeight = if (running) FontWeight.Medium else null,
                onTextLayout = { layout = it },
                style = MaterialTheme.typography.bodyLarge,
            )
            if (task.details != null) {
                Text(
                    task.details,
                    color = if (task.status == LiteWorkStatus.Error) colors.danger else colors.fgMuted,
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }
    }
}

/**
 * A saved point in a conversation: a line across the screen with a name, a time and Restore. Restore asks once in the same
 * place, because it takes later work away.
 *
 * @param details when it was saved, such as "9:41".
 * @param onRestore shows Restore. Called after people answered yes.
 * @param restored this is where the conversation is now, after going back to it.
 * @param warning what is lost, asked before going back.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteCheckpoint(
    title: String,
    modifier: Modifier = Modifier,
    details: String? = null,
    onRestore: (() -> Unit)? = null,
    restored: Boolean = false,
    warning: String? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    var asking by rememberSaveable { mutableStateOf(false) }
    Column(modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterHorizontally) {
        BetweenLines {
            Row(
                Modifier.weight(1f, fill = false).semantics(mergeDescendants = true) { if (restored) stateDescription = labels.restored },
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(AgentIcons.Bookmark, null, Modifier.size(LitePlatform.IconInline), if (restored) colors.link else colors.fgMuted)
                Text(
                    title, Modifier.weight(1f, fill = false), colors.fg,
                    overflow = TextOverflow.Ellipsis, maxLines = 1, style = MaterialTheme.typography.labelLarge,
                )
                if (details != null) Text(details, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            }
            if (restored) {
                Text(
                    labels.restored,
                    Modifier
                        .clip(CircleShape)
                        .background(colors.primarySubtle)
                        .padding(horizontal = 10.dp, vertical = LiteSpace.S1)
                        .semantics { liveRegion = LiveRegionMode.Polite },
                    colors.link,
                    style = MaterialTheme.typography.labelMedium,
                )
            } else if (onRestore != null && !asking) {
                LiteButton({ asking = true }, variant = LiteButtonVariant.Text) { Text(labels.restore) }
            }
        }
        AnimatedVisibility(
            asking && !restored,
            enter = fadeIn() + scaleIn(spring(LiteSpring.GentleDampingRatio, LiteSpring.SnappyStiffness), 0.95f),
            exit = fadeOut(tween(LitePlatform.MotionFast)),
        ) {
            ChatCard {
                Column(CardPadding, verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    Box(Modifier.semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite }) {
                        NameAndDetails(labels.restoreQuestion, warning)
                    }
                    FlowRow(Modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S2, Alignment.End)) {
                        LiteButton({ asking = false }, variant = LiteButtonVariant.Text) { Text(labels.cancel) }
                        LiteButton({ asking = false; onRestore?.invoke() }) { Text(labels.goBack) }
                    }
                }
            }
        }
    }
}

/** [content] in the middle, with a line on each side that takes the room that is left. */
@Composable
private fun BetweenLines(content: @Composable RowScope.() -> Unit) {
    val line = @Composable { HorizontalDivider(color = LiteTheme.colors.line) }
    val row = @Composable {
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically, content = content)
    }
    Layout(listOf(line, row, line), Modifier.fillMaxWidth()) { (before, middle, after), constraints ->
        val gap = LiteSpace.S2.roundToPx()
        val shortest = LiteSpace.S4.roundToPx()
        val inner = middle.first().measure(constraints.copy(minWidth = 0, minHeight = 0, maxWidth = maxOf(0, constraints.maxWidth - 2 * (gap + shortest))))
        val left = (constraints.maxWidth - inner.width) / 2 - gap
        val lines = listOf(before, after).map { it.first().measure(Constraints.fixedWidth(maxOf(0, left))) }
        val height = maxOf(inner.height, LitePlatform.SizeTarget.roundToPx())
        layout(constraints.maxWidth, height) {
            lines[0].placeRelative(0, height / 2)
            inner.placeRelative(left + gap, (height - inner.height) / 2)
            lines[1].placeRelative(constraints.maxWidth - left, height / 2)
        }
    }
}

/**
 * One message of a [LiteQueue].
 *
 * @param details one line under the text, such as the files that go with it.
 */
@Immutable
public data class LiteQueueItem(public val id: String, public val text: String, public val details: String? = null)

/**
 * Messages people wrote while the assistant was busy, in the order they will be sent. Drag the handle to change the order;
 * TalkBack has the actions Move up and Move down. Sits above the prompt input and shows nothing when it is empty.
 *
 * @param onItemsChange gets the new order after a move, and the list without the item after Remove.
 * @param onSendNow shows Send now, which stops the reply and sends this one.
 * @param onEdit shows Edit. Put the text back in the prompt input.
 */
@Composable
public fun LiteQueue(
    items: List<LiteQueueItem>,
    onItemsChange: (List<LiteQueueItem>) -> Unit,
    modifier: Modifier = Modifier,
    title: String? = null,
    onSendNow: ((LiteQueueItem) -> Unit)? = null,
    onEdit: ((LiteQueueItem) -> Unit)? = null,
) {
    if (items.isEmpty()) return
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val current by rememberUpdatedState(items)
    val change by rememberUpdatedState(onItemsChange)
    val heights = remember { mutableStateMapOf<String, Int>() }
    var dragged by remember { mutableStateOf<String?>(null) }
    var offset by remember { mutableFloatStateOf(0f) }
    var news by remember { mutableStateOf<String?>(null) }
    val move = { id: String, by: Int ->
        val from = current.indexOfFirst { it.id == id }
        val to = from + by
        if (from < 0 || to !in current.indices) {
            false
        } else {
            news = labels.moved(to + 1, current.size)
            change(current.toMutableList().apply { add(to, removeAt(from)) })
            true
        }
    }
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Row(
            Modifier.fillMaxWidth().padding(start = LiteSpace.S4, end = LiteSpace.S4, top = LiteSpace.S3),
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(title ?: labels.queue, Modifier.semantics { heading() }, colors.fg, style = MaterialTheme.typography.labelLarge)
            Text(
                labels.queued(items.size), Modifier.semantics { liveRegion = LiveRegionMode.Polite }, colors.fgMuted,
                style = MaterialTheme.typography.bodySmall,
            )
        }
        Column(Modifier.padding(LiteSpace.S1)) {
            for (item in items) {
                key(item.id) {
                    val held = dragged == item.id
                    val lift by animateFloatAsState(if (held) 1f else 0f, label = "lift")
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .onSizeChanged { heights[item.id] = it.height }
                            .zIndex(if (held) 1f else 0f)
                            .graphicsLayer { translationY = if (held) offset else 0f }
                            .shadow(LiteSpace.S2 * lift, RoundedCornerShape(LiteRadius.Md))
                            .background(colors.bg, RoundedCornerShape(LiteRadius.Md)),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            Modifier.size(LitePlatform.SizeTarget).hidden().pointerInput(item.id) {
                                detectVerticalDragGestures(
                                    onDragStart = { dragged = item.id; offset = 0f },
                                    onDragEnd = { dragged = null; offset = 0f },
                                    onDragCancel = { dragged = null; offset = 0f },
                                ) { pointer, by ->
                                    pointer.consume()
                                    offset += by
                                    val at = current.indexOfFirst { it.id == item.id }
                                    val next = current.getOrNull(if (offset > 0) at + 1 else at - 1)
                                    val height = next?.let { heights[it.id] } ?: return@detectVerticalDragGestures
                                    // Past the middle of the neighbor, they change places.
                                    if (offset > height / 2 && move(item.id, 1)) offset -= height
                                    else if (offset < -height / 2 && move(item.id, -1)) offset += height
                                }
                            },
                            Alignment.Center,
                        ) { Handle() }
                        Column(Modifier.weight(1f).padding(vertical = LiteSpace.S2).semantics(mergeDescendants = true) {
                            customActions = listOf(
                                CustomAccessibilityAction(labels.moveUp) { move(item.id, -1) },
                                CustomAccessibilityAction(labels.moveDown) { move(item.id, 1) },
                            )
                        }) {
                            Text(item.text, color = colors.fg, overflow = TextOverflow.Ellipsis, maxLines = 2, style = MaterialTheme.typography.bodyLarge)
                            if (item.details != null) {
                                Text(
                                    item.details, color = colors.fgMuted, overflow = TextOverflow.Ellipsis, maxLines = 1,
                                    style = MaterialTheme.typography.bodySmall,
                                )
                            }
                        }
                        QueueActions(item, onSendNow, onEdit) { onItemsChange(items - item) }
                    }
                }
            }
        }
        Announcement(news)
    }
}

/** Six dots: something to drag. */
@Composable
private fun Handle() {
    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
        repeat(3) {
            Row(horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                repeat(2) { Box(Modifier.size(3.dp).background(LiteTheme.colors.fgMuted, CircleShape)) }
            }
        }
    }
}

@Composable
private fun QueueActions(
    item: LiteQueueItem,
    onSendNow: ((LiteQueueItem) -> Unit)?,
    onEdit: ((LiteQueueItem) -> Unit)?,
    onRemove: () -> Unit,
) {
    val labels = LocalLiteAgentLabels.current
    val chat = LocalLiteChatLabels.current
    if (onSendNow == null && onEdit == null) {
        LiteIconButton(onRemove) { Icon(ChatIcons.Cancel, chat.remove(item.text), Modifier.size(LitePlatform.IconControl)) }
        return
    }
    var open by remember { mutableStateOf(false) }
    Box {
        LiteIconButton({ open = true }) { Icon(ChatIcons.Dots, chat.options(item.text), Modifier.size(LitePlatform.IconControl)) }
        LiteDropdownMenu(open, { open = false }) {
            if (onSendNow != null) {
                LiteDropdownMenuItem({ Text(labels.sendNow) }, { open = false; onSendNow(item) }, leadingIcon = { MenuIcon(ChatIcons.ArrowUp) })
            }
            if (onEdit != null) {
                LiteDropdownMenuItem({ Text(labels.edit) }, { open = false; onEdit(item) }, leadingIcon = { MenuIcon(AgentIcons.Pencil) })
            }
            LiteDropdownMenuItem({ Text(labels.remove) }, { open = false; onRemove() }, leadingIcon = { MenuIcon(ChatIcons.Cancel) }, destructive = true)
        }
    }
}

@Composable
private fun MenuIcon(icon: androidx.compose.ui.graphics.vector.ImageVector) = Icon(icon, null, Modifier.size(LitePlatform.IconControl))

/** A small fact under a [LiteAgentCard], such as the model, the time or the cost. */
@Immutable
public data class LiteAgentFact(public val label: String, public val value: String)

/**
 * One agent: who it is, what it is for and what it does now. The state is always written in words.
 *
 * @param role what this agent is for, in one line.
 * @param activity what it does right now, or what came out.
 * @param tools the tools it can use.
 * @param icon a robot when left out.
 * @param actions buttons, such as Open or Stop.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteAgentCard(
    name: String,
    modifier: Modifier = Modifier,
    role: String? = null,
    status: LiteWorkStatus = LiteWorkStatus.Pending,
    activity: String? = null,
    tools: List<String> = emptyList(),
    facts: List<LiteAgentFact> = emptyList(),
    icon: (@Composable () -> Unit)? = null,
    actions: (@Composable RowScope.() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val working = status == LiteWorkStatus.Running
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Column(CardPadding, verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                if (icon == null) {
                    IconTile(AgentIcons.Robot, tint = colors.fg)
                } else {
                    Box(Modifier.size(TileSize).clip(RoundedCornerShape(LiteRadius.Md)).background(colors.muted), Alignment.Center) { icon() }
                }
                NameAndDetails(name, role, Modifier.weight(1f).semantics(mergeDescendants = true) { heading() })
                AgentStatus(status)
            }
            if (activity != null) {
                val style = MaterialTheme.typography.bodyMedium
                if (working) {
                    Text(activity, style = style.copy(brush = shimmer()))
                } else {
                    Text(activity, color = if (status == LiteWorkStatus.Error) colors.danger else colors.fgMuted, style = style)
                }
            }
            if (tools.isNotEmpty()) {
                val label = "${LocalLiteAgentLabels.current.tools}: ${tools.joinToString()}"
                FlowRow(
                    Modifier.semantics(mergeDescendants = true) { contentDescription = label },
                    Arrangement.spacedBy(6.dp),
                    Arrangement.spacedBy(6.dp),
                ) {
                    for (tool in tools) {
                        Text(
                            tool,
                            Modifier.hidden().clip(RoundedCornerShape(LiteRadius.Sm)).background(colors.muted).padding(horizontal = LiteSpace.S2, vertical = LiteBorder.Strong),
                            colors.fgMuted,
                            style = MaterialTheme.typography.bodySmall,
                        )
                    }
                }
            }
            if (facts.isNotEmpty() || actions != null) {
                HorizontalDivider(color = colors.line)
                FlowRow(
                    Modifier.fillMaxWidth(),
                    Arrangement.spacedBy(LiteSpace.S5),
                    Arrangement.spacedBy(LiteSpace.S2),
                    itemVerticalAlignment = Alignment.CenterVertically,
                ) {
                    for (fact in facts) {
                        Column(Modifier.semantics(mergeDescendants = true) {}) {
                            Text(fact.label, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                            Text(fact.value, color = colors.fg, style = MaterialTheme.typography.labelMedium)
                        }
                    }
                    if (actions != null) {
                        Spacer(Modifier.weight(1f))
                        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), content = actions)
                    }
                }
            }
        }
    }
}

@Composable
private fun AgentStatus(status: LiteWorkStatus) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val (container, text) = when (status) {
        LiteWorkStatus.Running -> colors.primarySubtle to colors.link
        LiteWorkStatus.Waiting -> colors.warningSubtle to colors.warning
        LiteWorkStatus.Done -> colors.successSubtle to colors.success
        LiteWorkStatus.Error -> colors.dangerSubtle to colors.danger
        LiteWorkStatus.Pending, LiteWorkStatus.Skipped -> colors.muted to colors.fgMuted
    }
    Row(
        Modifier.clip(CircleShape).background(container).padding(horizontal = 10.dp, vertical = LiteSpace.S1),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(6.dp)) {
            if (status == LiteWorkStatus.Running) {
                val ring = turning(LitePlatform.MotionLoop) / 360
                Box(
                    Modifier.size(6.dp).graphicsLayer { scaleX = 1 + ring; scaleY = 1 + ring; alpha = 1 - ring }.background(text, CircleShape),
                )
            }
            Box(Modifier.size(6.dp).background(text, CircleShape))
        }
        Text(
            when (status) {
                LiteWorkStatus.Pending -> labels.idle
                LiteWorkStatus.Skipped -> labels.stopped
                else -> labels.of(status)
            },
            Modifier.semantics { liveRegion = LiveRegionMode.Polite },
            text,
            style = MaterialTheme.typography.labelMedium,
        )
    }
}
