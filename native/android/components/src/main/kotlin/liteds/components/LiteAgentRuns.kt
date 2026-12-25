package liteds.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.VectorConverter
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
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
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.collapse
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.expand
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlin.math.floor
import kotlin.math.log10
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteSpring
import liteds.tokens.LiteTheme

/**
 * One agent of a [LiteSubagentTree].
 *
 * @param task what it was asked to do, or what it does now.
 * @param time how long it has been running, such as "1m 12s".
 * @param children the agents it started.
 */
@Immutable
public data class LiteAgentNode(
    public val id: String,
    public val name: String,
    public val status: LiteWorkStatus = LiteWorkStatus.Pending,
    public val task: String? = null,
    public val time: String? = null,
    public val children: List<LiteAgentNode> = emptyList(),
)

/** An agent on screen. [lines] says for each level above it if the line of that level goes on below. */
private class AgentRow(val agent: LiteAgentNode, val lines: List<Boolean>)

private fun rows(agents: List<LiteAgentNode>, closed: Set<String>, lines: List<Boolean> = emptyList(), top: Boolean = true): List<AgentRow> =
    agents.flatMapIndexed { i, agent ->
        val own = if (top) lines else lines + (i < agents.lastIndex)
        listOf(AgentRow(agent, own)) + if (agent.id in closed) emptyList() else rows(agent.children, closed, own, false)
    }

/**
 * An agent and the agents it started, as a tree. Lines join each agent to its parent; the state, the task and the time are on
 * one row.
 *
 * @param selectedId the agent that is shown elsewhere on the screen.
 * @param onSelect makes the rows buttons.
 * @param initiallyClosed ids that start closed. All others are open.
 */
@Composable
public fun LiteSubagentTree(
    agents: List<LiteAgentNode>,
    modifier: Modifier = Modifier,
    selectedId: String? = null,
    onSelect: ((String) -> Unit)? = null,
    initiallyClosed: Set<String> = emptySet(),
) {
    val labels = LocalLiteAgentLabels.current
    var closed by rememberSaveable { mutableStateOf(initiallyClosed.toList()) }
    val toggle = { id: String -> closed = if (id in closed) closed - id else closed + id }
    ChatCard(modifier.semantics { isTraversalGroup = true; contentDescription = labels.agents }) {
        Column(Modifier.padding(LiteSpace.S2)) {
            for (row in rows(agents, closed.toSet())) {
                key(row.agent.id) {
                    AgentRowView(row, row.agent.id !in closed, row.agent.id == selectedId, onSelect, toggle)
                }
            }
        }
    }
}

@Composable
private fun AgentRowView(row: AgentRow, open: Boolean, chosen: Boolean, onSelect: ((String) -> Unit)?, toggle: (String) -> Unit) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val agent = row.agent
    val parent = agent.children.isNotEmpty()
    val indent = LiteSpace.S6
    Row(
        Modifier
            .fillMaxWidth()
            .drawBehind {
                // One line per level, and a corner into this row for the last one.
                val step = indent.toPx()
                val width = LiteBorder.Default.toPx()
                row.lines.forEachIndexed { level, on ->
                    val x = step * level + 18.dp.toPx()
                    val own = level == row.lines.lastIndex
                    if (own) {
                        val bend = LiteRadius.Md.toPx()
                        val path = Path().apply {
                            moveTo(x, 0f)
                            lineTo(x, center.y - bend)
                            quadraticTo(x, center.y, x + bend, center.y)
                            lineTo(x + step - LiteSpace.S1.toPx(), center.y)
                        }
                        drawPath(path, colors.lineStrong, style = Stroke(width))
                    }
                    if (on) drawLine(colors.lineStrong, Offset(x, 0f), Offset(x, size.height), width)
                }
            }
            .padding(start = indent * row.lines.size)
            .clip(RoundedCornerShape(LiteRadius.Md))
            .background(if (chosen) colors.muted else Color.Transparent)
            .then(if (onSelect == null) Modifier else Modifier.clickable(role = Role.Button) { onSelect(agent.id) })
            .semantics(mergeDescendants = true) {
                stateDescription = labels.of(agent.status)
                if (onSelect != null) selected = chosen
                if (parent) if (open) collapse { toggle(agent.id); true } else expand { toggle(agent.id); true }
            }
            .heightIn(min = LitePlatform.SizeTarget)
            .padding(start = LiteSpace.S2),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        StatusMark(agent.status)
        Column(Modifier.weight(1f).padding(vertical = LiteSpace.S1)) {
            Text(agent.name, color = colors.fg, overflow = TextOverflow.Ellipsis, maxLines = 1, style = MaterialTheme.typography.labelLarge)
            if (agent.task != null) {
                Text(
                    agent.task,
                    color = if (agent.status == LiteWorkStatus.Error) colors.danger else colors.fgMuted,
                    overflow = TextOverflow.Ellipsis,
                    maxLines = 1,
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }
        if (agent.time != null) {
            Text(
                agent.time, Modifier.padding(end = if (parent) 0.dp else LiteSpace.S3), colors.fgMuted,
                style = MaterialTheme.typography.bodySmall,
            )
        }
        if (parent) {
            val turn by animateFloatAsState(if (open) 0f else -90f, label = "chevron")
            // TalkBack opens and closes the row itself.
            Box(
                Modifier.hidden().size(LiteSpace.S10).clip(CircleShape).clickable { toggle(agent.id) },
                Alignment.Center,
            ) { Icon(ChatIcons.ChevronDown, null, Modifier.size(LitePlatform.IconInline).rotate(turn), colors.fgMuted) }
        }
    }
}

public enum class LiteRunKind {
    /** The model writes or thinks. */
    Model,
    Tool,

    /** Another agent. */
    Agent,

    /** The run waits for people. */
    Wait,
}

/**
 * One step of a [LiteRunTimeline].
 *
 * @param start milliseconds from the start of the run.
 * @param end null while it runs.
 * @param depth 1 for a step inside the step above it, 2 for one inside that.
 * @param details shown under the row when it is open: tokens, input, output.
 */
@Immutable
public data class LiteRunSpan(
    public val id: String,
    public val name: String,
    public val start: Long,
    public val end: Long? = null,
    public val kind: LiteRunKind = LiteRunKind.Tool,
    public val depth: Int = 0,
    public val failed: Boolean = false,
    public val details: String? = null,
)

/** Up to four round steps for the axis: 1, 2 or 5 times a power of ten. */
internal fun ticks(total: Long): List<Long> {
    val raw = maxOf(total / 4.0, 1.0)
    val power = 10.0.pow(floor(log10(raw)))
    val step = listOf(1, 2, 5, 10).map { it * power }.first { it >= raw }.toLong()
    return (0 until total step step).toList()
}

/**
 * Every step of a run on one time axis, so the slow ones stand out. The bar shows when a step ran and for how long; its color
 * and icon say what kind it was.
 *
 * @param now how long the run has taken so far, in milliseconds. Needed while a step has no end.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteRunTimeline(spans: List<LiteRunSpan>, modifier: Modifier = Modifier, now: Long = 0) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    var open by rememberSaveable { mutableStateOf<String?>(null) }
    val total = maxOf(1L, now, spans.maxOfOrNull { it.end ?: it.start } ?: 0)
    ChatCard(modifier.semantics { isTraversalGroup = true; contentDescription = labels.run }) {
        FlowRow(
            Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S3),
            Arrangement.spacedBy(LiteSpace.S4),
            Arrangement.spacedBy(LiteSpace.S1),
            itemVerticalAlignment = Alignment.CenterVertically,
        ) {
            for (kind in LiteRunKind.entries.filter { kind -> spans.any { it.kind == kind } }) {
                Row(Modifier.hidden(), Arrangement.spacedBy(6.dp), Alignment.CenterVertically) {
                    Box(Modifier.size(LiteSpace.S2).background(kind.bar(), CircleShape))
                    Text(labels.of(kind), color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                }
            }
            Text("${labels.total} ${formatDuration(total)}", color = colors.fg, style = MaterialTheme.typography.labelMedium)
        }
        HorizontalDivider(color = colors.line)
        BoxWithConstraints(Modifier.padding(LiteSpace.S2)) {
            // Name, track and time next to each other where there is room.
            val wide = maxWidth >= 520.dp
            Column {
                Row(Modifier.hidden().padding(horizontal = LiteSpace.S2).fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S3)) {
                    if (wide) Box(Modifier.width(NameWidth))
                    Axis(total, Modifier.weight(1f))
                    if (wide) Box(Modifier.width(TimeWidth))
                }
                for (span in spans) key(span.id) { SpanRow(span, total, wide, open == span.id) { open = if (it) span.id else null } }
            }
        }
    }
}

private val NameWidth = 176.dp
private val TimeWidth = 56.dp

@Composable
private fun Axis(total: Long, modifier: Modifier) {
    val measurer = rememberTextMeasurer()
    val style = MaterialTheme.typography.labelSmall.copy(color = LiteTheme.colors.fgMuted)
    Canvas(modifier.height(LiteSpace.S5)) {
        for (at in ticks(total)) {
            val text = measurer.measure(if (at == 0L) "0" else formatDuration(at), style)
            val x = size.width * at / total
            if (x + text.size.width <= size.width) drawText(text, topLeft = Offset(x, 0f))
        }
    }
}

@Composable
private fun SpanRow(span: LiteRunSpan, total: Long, wide: Boolean, open: Boolean, onOpenChange: (Boolean) -> Unit) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val time = formatDuration((span.end ?: total) - span.start)
    val state = listOfNotNull(
        labels.of(span.kind),
        labels.running.takeIf { span.end == null },
        labels.failed.takeIf { span.failed },
    ).joinToString()
    val name = @Composable { modifier: Modifier ->
        Row(modifier.padding(start = 14.dp * span.depth), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
            Icon(span.kind.icon(), null, Modifier.size(LitePlatform.IconInline), if (span.failed) colors.danger else span.kind.tone())
            Text(span.name, color = colors.fg, overflow = TextOverflow.Ellipsis, maxLines = 1, style = MaterialTheme.typography.bodyMedium)
        }
    }
    val duration = @Composable { modifier: Modifier ->
        Text(time, modifier, if (span.failed) colors.danger else colors.fgMuted, maxLines = 1, style = MaterialTheme.typography.bodySmall)
    }
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(LiteRadius.Md))
            .background(if (open) colors.surface else Color.Transparent)
            .then(if (span.details == null) Modifier else Modifier.disclosure(open, onOpenChange))
            .semantics(mergeDescendants = true) { stateDescription = state }
            .heightIn(min = if (span.details == null) 0.dp else LitePlatform.SizeTarget)
            .padding(horizontal = LiteSpace.S2, vertical = 6.dp),
        Arrangement.spacedBy(LiteSpace.S1, Alignment.CenterVertically),
    ) {
        if (wide) {
            Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically) {
                name(Modifier.width(NameWidth))
                Track(span, total, Modifier.weight(1f))
                duration(Modifier.width(TimeWidth))
            }
        } else {
            Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically) {
                name(Modifier.weight(1f))
                duration(Modifier)
            }
            Track(span, total, Modifier.fillMaxWidth())
        }
    }
    if (span.details != null) {
        AnimatedVisibility(open, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
            Text(
                span.details,
                Modifier
                    .fillMaxWidth()
                    .padding(LiteSpace.S2)
                    .background(colors.surface, RoundedCornerShape(LiteRadius.Md))
                    .padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S2),
                colors.fgMuted,
                style = MaterialTheme.typography.bodySmall,
            )
        }
    }
}

@Composable
private fun Track(span: LiteRunSpan, total: Long, modifier: Modifier) {
    val colors = LiteTheme.colors
    val bar = if (span.failed) colors.danger else span.kind.bar()
    val running = span.end == null
    val move = if (running) turning(LitePlatform.MotionLoop) / 360 else 0f
    val from by animateFloatAsState(span.start.toFloat() / total, label = "from")
    val to by animateFloatAsState((span.end ?: total).toFloat() / total, label = "to")
    Canvas(modifier.height(LiteSpace.S5)) {
        for (at in ticks(total)) {
            val x = size.width * at / total
            drawLine(colors.line, Offset(x, 0f), Offset(x, size.height), LiteBorder.Default.toPx())
        }
        val height = LiteSpace.S3.toPx()
        val place = Offset(size.width * from, (size.height - height) / 2)
        val shape = Size(maxOf(size.width * (to - from), LiteSpace.S1.toPx()), height)
        drawRoundRect(bar, place, shape, CornerRadius(LiteRadius.Sm.toPx() / 2))
        if (running) stripes(place, shape, move)
    }
}

/** Light stripes that move over a bar while its step runs. */
private fun DrawScope.stripes(place: Offset, shape: Size, move: Float) {
    val step = 12.dp.toPx()
    clipRect(place.x, place.y, place.x + shape.width, place.y + shape.height) {
        var x = place.x - step * 2 + step * move
        while (x < place.x + shape.width + step) {
            drawLine(Color.White.copy(alpha = 0.3f), Offset(x, place.y + shape.height), Offset(x + shape.height, place.y), step / 3)
            x += step
        }
    }
}

private fun LiteAgentLabels.of(kind: LiteRunKind) = when (kind) {
    LiteRunKind.Model -> model
    LiteRunKind.Tool -> tool
    LiteRunKind.Agent -> agent
    LiteRunKind.Wait -> wait
}

private fun LiteRunKind.icon(): ImageVector = when (this) {
    LiteRunKind.Model -> ChatIcons.Brain
    LiteRunKind.Tool -> ChatIcons.Wrench
    LiteRunKind.Agent -> AgentIcons.Robot
    LiteRunKind.Wait -> AgentIcons.Hand
}

@Composable
private fun LiteRunKind.bar(): Color = if (this == LiteRunKind.Model) LiteTheme.colors.primary else tone()

@Composable
private fun LiteRunKind.tone(): Color = when (this) {
    LiteRunKind.Model -> LiteTheme.colors.link
    LiteRunKind.Tool -> LiteTheme.colors.info
    LiteRunKind.Agent -> LiteTheme.colors.success
    LiteRunKind.Wait -> LiteTheme.colors.warning
}

/**
 * One step of a [LiteWorkflowCanvas].
 *
 * @param details the kind of step, or what it does now.
 * @param position its place on the canvas, in dp. Steps are laid out from the first to the last when it is null.
 */
@Immutable
public data class LiteWorkflowStep(
    public val id: String,
    public val title: String,
    public val details: String? = null,
    public val status: LiteWorkStatus = LiteWorkStatus.Pending,
    public val icon: ImageVector? = null,
    public val position: Offset? = null,
)

/** A line between two steps. [label] is a condition, such as "Approved". */
@Immutable
public data class LiteWorkflowLink(public val from: String, public val to: String, public val label: String? = null)

public enum class LiteWorkflowDirection { Down, Right }

private const val StepWidth = 208f
private const val StepHeight = 64f

/** Columns by the longest way from a first step; inside a column, each step sits near the steps it comes from. */
internal fun workflowLayout(steps: List<LiteWorkflowStep>, links: List<LiteWorkflowLink>, down: Boolean): Map<String, Offset> {
    val rank = steps.associateTo(LinkedHashMap()) { it.id to 0 }
    // At most one round per step, so a loop in the workflow cannot run forever.
    for (round in steps.indices) {
        var changed = false
        for ((from, to) in links) {
            val next = (rank[from] ?: continue) + 1
            if (next < steps.size && next > (rank[to] ?: continue)) {
                rank[to] = next
                changed = true
            }
        }
        if (!changed) break
    }
    val across = (if (down) StepWidth else StepHeight) + 32
    val along = if (down) StepHeight + 56 else StepWidth + 64
    val place = HashMap<String, Float>()
    val spots = HashMap<String, Offset>()
    rank.keys.groupBy { rank.getValue(it) }.toSortedMap().values.forEachIndexed { i, column ->
        val sorted = column.sortedBy { id ->
            links.filter { it.to == id }.mapNotNull { place[it.from] }.ifEmpty { listOf(0f) }.average()
        }
        sorted.forEachIndexed { k, id ->
            val at = (k - (sorted.size - 1) / 2f) * across
            place[id] = at
            spots[id] = if (down) Offset(at, i * along) else Offset(i * along, at)
        }
    }
    return spots
}

/**
 * The steps of an automation and how they connect. The line into a running step moves, and finished lines turn green. Drag to
 * look around, pinch to zoom. Give it a height.
 *
 * @param selectedId the chosen step.
 * @param onSelect makes the steps buttons.
 * @param onStepMove lets people drag the steps. Gets the new place, in dp.
 */
@Composable
public fun LiteWorkflowCanvas(
    steps: List<LiteWorkflowStep>,
    links: List<LiteWorkflowLink>,
    modifier: Modifier = Modifier,
    direction: LiteWorkflowDirection = LiteWorkflowDirection.Down,
    selectedId: String? = null,
    onSelect: ((String) -> Unit)? = null,
    onStepMove: ((id: String, position: Offset) -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val density = LocalDensity.current.density
    val scope = rememberCoroutineScope()
    val down = direction == LiteWorkflowDirection.Down
    val laidOut = remember(steps.map { it.id }, links, down) { workflowLayout(steps, links, down) }
    val moved = remember(down) { mutableStateMapOf<String, Offset>() }
    val spots = steps.associate { it.id to (moved[it.id] ?: it.position ?: laidOut.getValue(it.id)) }
    var room by remember { mutableStateOf(IntSize.Zero) }
    var fitted by remember(down) { mutableStateOf(false) }
    val zoom = remember { Animatable(1f) }
    val pan = remember { Animatable(Offset.Zero, Offset.VectorConverter) }

    // Everything in view, at most at its own size.
    val fit = {
        val left = spots.values.minOfOrNull { it.x } ?: 0f
        val top = spots.values.minOfOrNull { it.y } ?: 0f
        val width = (spots.values.maxOfOrNull { it.x } ?: 0f) + StepWidth - left
        val height = (spots.values.maxOfOrNull { it.y } ?: 0f) + StepHeight - top
        val margin = 32 * density
        val scale = minOf((room.width - margin) / (width * density), (room.height - margin) / (height * density), 1f).coerceIn(MinZoom, MaxZoom)
        scale to Offset(room.width / 2 - (left + width / 2) * density * scale, room.height / 2 - (top + height / 2) * density * scale)
    }
    val go = { (scale, place): Pair<Float, Offset> ->
        val motion = LiteSpring
        scope.launch { zoom.animateTo(scale, spring(motion.SnappyDampingRatio, motion.SnappyStiffness)) }
        scope.launch { pan.animateTo(place, spring(motion.SnappyDampingRatio, motion.SnappyStiffness)) }
        Unit
    }
    val zoomBy = { factor: Float ->
        val scale = (zoom.targetValue * factor).coerceIn(MinZoom, MaxZoom)
        val middle = Offset(room.width / 2f, room.height / 2f)
        go(scale to middle - (middle - pan.targetValue) * (scale / zoom.targetValue))
    }
    LaunchedEffect(room) {
        if (fitted || room.width == 0) return@LaunchedEffect
        fitted = true
        val (scale, place) = fit()
        zoom.snapTo(scale)
        pan.snapTo(place)
    }
    val dots = colors.lineStrong
    Box(
        modifier
            .fillMaxWidth()
            .heightIn(min = 240.dp)
            .clip(RoundedCornerShape(LitePlatform.RadiusCard))
            .background(colors.surface)
            .border(LiteBorder.Default, colors.line, RoundedCornerShape(LitePlatform.RadiusCard))
            .semantics { isTraversalGroup = true; contentDescription = labels.workflow }
            .clipToBounds()
            .onSizeChanged { room = it }
            .pointerInput(Unit) {
                detectTransformGestures { middle, by, factor, _ ->
                    val scale = (zoom.value * factor).coerceIn(MinZoom, MaxZoom)
                    val place = middle - (middle - pan.value) * (scale / zoom.value) + by
                    scope.launch { zoom.snapTo(scale); pan.snapTo(place) }
                }
            }
            .drawBehind {
                val gap = 20.dp.toPx() * zoom.value
                if (gap < 6.dp.toPx()) return@drawBehind
                var x = pan.value.x.mod(gap)
                while (x < size.width) {
                    var y = pan.value.y.mod(gap)
                    while (y < size.height) {
                        drawCircle(dots, 0.75.dp.toPx(), Offset(x, y))
                        y += gap
                    }
                    x += gap
                }
            },
    ) {
        Box(
            Modifier.graphicsLayer {
                transformOrigin = TransformOrigin(0f, 0f)
                scaleX = zoom.value
                scaleY = zoom.value
                translationX = pan.value.x
                translationY = pan.value.y
            },
        ) {
            Links(steps, links, spots, down)
            val titles = steps.associate { it.id to it.title }
            for (step in steps) {
                key(step.id) {
                    val spot = spots.getValue(step.id)
                    val current by rememberUpdatedState(spot)
                    val done by rememberUpdatedState(onStepMove)
                    val next = links.filter { it.from == step.id }.mapNotNull { titles[it.to] }
                    StepCard(
                        step,
                        step.id == selectedId,
                        next,
                        Modifier
                            .offset { IntOffset((spot.x * density).roundToInt(), (spot.y * density).roundToInt()) }
                            .then(if (onStepMove == null) Modifier else Modifier.pointerInput(step.id) {
                                detectDragGestures(onDragEnd = { done?.invoke(step.id, current) }) { pointer, by ->
                                    pointer.consume()
                                    moved[step.id] = current + by / density
                                }
                            }),
                        onSelect,
                    )
                }
            }
        }
        Row(
            Modifier
                .align(Alignment.BottomStart)
                .padding(LiteSpace.S3)
                .shadow(LiteBorder.Strong, RoundedCornerShape(LiteRadius.Md))
                .background(colors.bg, RoundedCornerShape(LiteRadius.Md)),
        ) {
            CanvasButton(AgentIcons.Minus, labels.zoomOut) { zoomBy(1 / 1.25f) }
            CanvasButton(ChatIcons.Plus, labels.zoomIn) { zoomBy(1.25f) }
            CanvasButton(AgentIcons.Fit, labels.showEverything) { go(fit()) }
        }
    }
}

private const val MinZoom = 0.3f
private const val MaxZoom = 1.5f

@Composable
private fun CanvasButton(icon: ImageVector, label: String, onClick: () -> Unit) {
    LiteIconButton(onClick) { Icon(icon, label, Modifier.size(LitePlatform.IconControl)) }
}

@Composable
private fun Links(steps: List<LiteWorkflowStep>, links: List<LiteWorkflowLink>, spots: Map<String, Offset>, down: Boolean) {
    val colors = LiteTheme.colors
    val status = steps.associate { it.id to it.status }
    val measurer = rememberTextMeasurer()
    val style = MaterialTheme.typography.labelMedium.copy(color = colors.fgMuted)
    val running = { link: LiteWorkflowLink ->
        status[link.from] == LiteWorkStatus.Done && status[link.to].let { it == LiteWorkStatus.Running || it == LiteWorkStatus.Waiting }
    }
    val move = if (links.any(running)) turning(LitePlatform.MotionSlowest) / 360 else 0f
    Canvas(Modifier.size(LiteBorder.Default)) {
        val unit = 1.dp.toPx()
        for (link in links) {
            val from = spots[link.from] ?: continue
            val to = spots[link.to] ?: continue
            val a = (if (down) Offset(from.x + StepWidth / 2, from.y + StepHeight) else Offset(from.x + StepWidth, from.y + StepHeight / 2)) * unit
            val b = (if (down) Offset(to.x + StepWidth / 2, to.y) else Offset(to.x, to.y + StepHeight / 2)) * unit
            val live = running(link)
            val done = status[link.from] == LiteWorkStatus.Done && status[link.to] == LiteWorkStatus.Done
            val color = if (live) colors.link else if (done) colors.success else colors.lineStrong
            val effect = if (live) PathEffect.dashPathEffect(floatArrayOf(6 * unit, 5 * unit), 11 * unit * (1 - move)) else null
            drawPath(elbow(a, b, down, LiteRadius.Md.toPx()), color, style = Stroke(1.5f * unit, pathEffect = effect))
            val tip = 4 * unit
            val head = Path().apply {
                if (down) { moveTo(b.x - tip, b.y - tip); lineTo(b.x, b.y); lineTo(b.x + tip, b.y - tip) }
                else { moveTo(b.x - tip, b.y - tip); lineTo(b.x, b.y); lineTo(b.x - tip, b.y + tip) }
            }
            drawPath(head, color, style = Stroke(1.5f * unit, join = StrokeJoin.Round))
            if (link.label != null) {
                val text = measurer.measure(link.label, style)
                // On the last stretch, where lines to different steps are apart.
                val middle = if (down) Offset(b.x, (a.y + b.y) / 2) else Offset((a.x + b.x) / 2, (a.y + b.y) / 2)
                val corner = middle - Offset(text.size.width / 2f, text.size.height / 2f)
                drawRect(colors.surface, corner - Offset(3 * unit, 0f), Size(text.size.width + 6 * unit, text.size.height.toFloat()))
                drawText(text, topLeft = corner)
            }
        }
    }
}

/** From a to b with two round corners halfway. */
private fun elbow(a: Offset, b: Offset, down: Boolean, radius: Float) = Path().apply {
    moveTo(a.x, a.y)
    if (down) {
        val y = (a.y + b.y) / 2
        val r = minOf(radius, kotlin.math.abs(b.x - a.x) / 2, kotlin.math.abs(b.y - a.y) / 2)
        val side = if (b.x > a.x) r else -r
        lineTo(a.x, y - r)
        quadraticTo(a.x, y, a.x + side, y)
        lineTo(b.x - side, y)
        quadraticTo(b.x, y, b.x, y + r)
    } else {
        val x = (a.x + b.x) / 2
        val r = minOf(radius, kotlin.math.abs(b.x - a.x) / 2, kotlin.math.abs(b.y - a.y) / 2)
        val side = if (b.y > a.y) r else -r
        lineTo(x - r, a.y)
        quadraticTo(x, a.y, x, a.y + side)
        lineTo(x, b.y - side)
        quadraticTo(x, b.y, x + r, b.y)
    }
    lineTo(b.x, b.y)
}

@Composable
private fun StepCard(step: LiteWorkflowStep, chosen: Boolean, next: List<String>, modifier: Modifier, onSelect: ((String) -> Unit)?) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val shape = RoundedCornerShape(LiteRadius.Lg)
    val line = when {
        chosen -> colors.ring
        step.status == LiteWorkStatus.Running -> colors.link
        step.status == LiteWorkStatus.Waiting -> colors.warning
        step.status == LiteWorkStatus.Error -> colors.danger
        else -> colors.line
    }
    Row(
        modifier
            .requiredSize(StepWidth.dp, StepHeight.dp)
            .shadow(LiteBorder.Default, shape)
            .background(colors.bg, shape)
            .border(if (chosen) LiteBorder.Strong else LiteBorder.Default, line, shape)
            .then(if (onSelect == null) Modifier else Modifier.clip(shape).clickable(role = Role.Button) { onSelect(step.id) })
            .semantics(mergeDescendants = true) {
                stateDescription = listOfNotNull(labels.of(step.status), next.takeIf { it.isNotEmpty() }?.let(labels.leadsTo)).joinToString()
                if (onSelect != null) selected = chosen
            }
            .padding(horizontal = LiteSpace.S3),
        Arrangement.spacedBy(10.dp),
        Alignment.CenterVertically,
    ) {
        if (step.icon != null) IconTile(step.icon, size = LiteSpace.S8)
        Column(Modifier.weight(1f)) {
            Text(step.title, color = colors.fg, overflow = TextOverflow.Ellipsis, maxLines = 1, style = MaterialTheme.typography.labelLarge)
            if (step.details != null) {
                Text(
                    step.details,
                    color = if (step.status == LiteWorkStatus.Error) colors.danger else colors.fgMuted,
                    overflow = TextOverflow.Ellipsis,
                    maxLines = 1,
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }
        StatusMark(step.status)
    }
}
