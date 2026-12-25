package liteds.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.PageSize
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.collapse
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.expand
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import java.text.NumberFormat
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Where a [LiteTimelineItem] is in the course of things. */
public enum class LiteTimelineState { Done, Current, Upcoming }

/**
 * One event of a [LiteTimeline].
 *
 * @param icon shown in a circle in the color of [tone], instead of the dot.
 */
@Immutable
public class LiteTimelineItem(
    public val title: String,
    public val time: String? = null,
    public val details: String? = null,
    public val state: LiteTimelineState = LiteTimelineState.Done,
    public val icon: ImageVector? = null,
    public val tone: LiteDataTone = LiteDataTone.Blue,
)

/** Events in order on one line: an order on its way, or the history of a company. The line is dashed for what is still to come. */
@Composable
public fun LiteTimeline(items: List<LiteTimelineItem>, modifier: Modifier = Modifier) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val icons = items.any { it.icon != null }
    Column(modifier) {
        items.forEachIndexed { i, item ->
            val last = i == items.lastIndex
            val state = when (item.state) {
                LiteTimelineState.Done -> labels.done
                LiteTimelineState.Current -> labels.now
                LiteTimelineState.Upcoming -> labels.later
            }
            Row(
                Modifier.fillMaxWidth().height(IntrinsicSize.Min).semantics(mergeDescendants = true) { stateDescription = state },
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
            ) {
                Column(Modifier.width(if (icons) LiteSpace.S8 else LiteSpace.S4).fillMaxHeight(), horizontalAlignment = Alignment.CenterHorizontally) {
                    if (item.icon != null) {
                        Box(Modifier.size(LiteSpace.S8).background(item.tone.soft(), CircleShape), Alignment.Center) {
                            Icon(item.icon, null, Modifier.size(LitePlatform.IconInline), item.tone.solid())
                        }
                    } else {
                        val dot = Modifier.padding(top = if (icons) 8.dp else 2.dp).size(LiteSpace.S4).padding(3.dp)
                        when (item.state) {
                            LiteTimelineState.Done -> Box(dot.background(colors.fgMuted, CircleShape))
                            LiteTimelineState.Current -> Box(Modifier.padding(top = if (icons) 8.dp else 2.dp).size(LiteSpace.S4).border(3.dp, colors.primarySubtle, CircleShape).padding(3.dp).background(colors.link, CircleShape))
                            LiteTimelineState.Upcoming -> Box(dot.border(LiteBorder.Strong, colors.lineStrong, CircleShape))
                        }
                    }
                    if (!last) {
                        val dashed = items[i + 1].state == LiteTimelineState.Upcoming
                        Canvas(Modifier.padding(vertical = LiteBorder.Strong).width(LiteBorder.Strong).weight(1f)) {
                            val dash = if (dashed) PathEffect.dashPathEffect(floatArrayOf(3.dp.toPx(), 4.dp.toPx())) else null
                            drawLine(colors.lineStrong, Offset(center.x, 0f), Offset(center.x, size.height), LiteBorder.Strong.toPx(), StrokeCap.Round, dash)
                        }
                    }
                }
                Column(Modifier.weight(1f).padding(top = if (icons) 6.dp else 0.dp, bottom = if (last) 0.dp else LiteSpace.S5)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                        val quiet = item.state == LiteTimelineState.Upcoming
                        Body(item.title, Modifier.weight(1f), if (quiet) colors.fgMuted else colors.fg, FontWeight.Medium)
                        if (item.time != null) Small(item.time, Modifier.padding(top = 2.dp))
                    }
                    if (item.details != null) Body(item.details, color = colors.fgMuted)
                }
            }
        }
    }
}

/**
 * Slides next to each other that people swipe through, with dots and arrows under them. The next slide shows a little, so
 * people see that there is more.
 *
 * @param label what the slides are, for TalkBack, such as "Places to stay".
 * @param slideWidth the width of a slide. Without it, a slide is as wide as the carousel.
 */
@Composable
public fun LiteCarousel(count: Int, label: String, modifier: Modifier = Modifier, slideWidth: Dp? = null, slide: @Composable (index: Int) -> Unit) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val scope = rememberCoroutineScope()
    val pages = rememberPagerState { count }
    // At the end of the row the last slides show together, so the last dot can never be reached by its page alone.
    val atEnd by remember(count) { derivedStateOf { !pages.canScrollForward } }
    val at = if (atEnd && count > 0) count - 1 else pages.currentPage
    Column(modifier.group(label), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        HorizontalPager(
            pages,
            pageSize = if (slideWidth == null) PageSize.Fill else PageSize.Fixed(slideWidth),
            pageSpacing = LiteSpace.S4,
        ) { i -> Box(Modifier.semantics { stateDescription = labels.slide(i + 1, count) }) { slide(i) } }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Row(Modifier.weight(1f).hidden(), Arrangement.spacedBy(6.dp)) {
                repeat(count) { i ->
                    val width by animateDpAsState(if (i == at) LiteSpace.S5 else LiteSpace.S2, tween(LitePlatform.MotionNormal), label = "dot")
                    Box(Modifier.size(width, LiteSpace.S2).background(if (i == at) colors.primary else colors.lineStrong, CircleShape))
                }
            }
            IconAction(ChatIcons.ChevronLeft, labels.previousSlide, enabled = pages.currentPage > 0) {
                scope.launch { pages.animateScrollToPage(pages.currentPage - 1) }
            }
            IconAction(ChatIcons.ChevronRight, labels.nextSlide, enabled = !atEnd) {
                scope.launch { pages.animateScrollToPage(pages.currentPage + 1) }
            }
        }
    }
}

/** One row of a [LiteSortableList]. A [fixed] row keeps its place. */
@Immutable
public data class LiteSortableItem(
    public val id: String,
    public val title: String,
    public val details: String? = null,
    public val fixed: Boolean = false,
)

/**
 * A list people put in their own order by dragging the handle. TalkBack has the actions Move up and Move down.
 *
 * @param onItemsChange gets the new order while people drag. Keep it, or the row goes back.
 */
@Composable
public fun LiteSortableList(items: List<LiteSortableItem>, onItemsChange: (List<LiteSortableItem>) -> Unit, modifier: Modifier = Modifier) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val current by rememberUpdatedState(items)
    val change by rememberUpdatedState(onItemsChange)
    val heights = remember { mutableStateMapOf<String, Int>() }
    var held by remember { mutableStateOf<String?>(null) }
    var offset by remember { mutableFloatStateOf(0f) }
    var news by remember { mutableStateOf<String?>(null) }
    val gap = LiteSpace.S2
    val gapPx = with(LocalDensity.current) { gap.toPx() }
    val move = { id: String, by: Int ->
        val from = current.indexOfFirst { it.id == id }
        val next = current.getOrNull(from + by)
        if (from < 0 || next == null || next.fixed) {
            false
        } else {
            news = labels.moved(current[from].title, from + by + 1, current.size)
            change(current.moving(from, from + by))
            true
        }
    }
    Column(modifier, Arrangement.spacedBy(gap)) {
        for (item in items) {
            key(item.id) {
                val isHeld = held == item.id
                val lift by animateFloatAsState(if (isHeld) 1f else 0f, label = "lift")
                val shape = RoundedCornerShape(LitePlatform.RadiusCard)
                Row(
                    Modifier
                        .fillMaxWidth()
                        .onSizeChanged { heights[item.id] = it.height }
                        .zIndex(if (isHeld) 1f else 0f)
                        .graphicsLayer { translationY = if (isHeld) offset else 0f }
                        .shadow(LiteSpace.S2 * lift, shape)
                        .background(if (item.fixed) colors.surface else colors.bg, shape)
                        .border(LiteBorder.Default, colors.line, shape)
                        .semantics(mergeDescendants = true) {
                            if (!item.fixed) {
                                customActions = listOf(
                                    CustomAccessibilityAction(labels.moveUp) { move(item.id, -1) },
                                    CustomAccessibilityAction(labels.moveDown) { move(item.id, 1) },
                                )
                            }
                        }
                        .padding(end = LiteSpace.S4),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    val grip = if (item.fixed) Modifier else Modifier.pointerInput(item.id) {
                        detectVerticalDragGestures(
                            onDragStart = { held = item.id; offset = 0f },
                            onDragEnd = { held = null },
                            onDragCancel = { held = null },
                        ) { pointer, by ->
                            pointer.consume()
                            offset += by
                            val at = current.indexOfFirst { it.id == item.id }
                            val next = current.getOrNull(if (offset > 0) at + 1 else at - 1)
                            val height = (heights[next?.id] ?: return@detectVerticalDragGestures) + gapPx
                            // Past the middle of the neighbor, they change places.
                            if (offset > height / 2 && move(item.id, 1)) offset -= height
                            else if (offset < -height / 2 && move(item.id, -1)) offset += height
                        }
                    }
                    Box(Modifier.size(LitePlatform.SizeTarget).then(grip), Alignment.Center) {
                        Grip(if (item.fixed) colors.lineStrong else colors.fgMuted)
                    }
                    Column(Modifier.weight(1f).padding(vertical = LiteSpace.S3)) {
                        Body(item.title, weight = FontWeight.Medium)
                        if (item.details != null) Small(item.details)
                    }
                }
            }
        }
        Announcement(news)
    }
}

/** Six dots: something to drag. */
@Composable
private fun Grip(color: Color) {
    Canvas(Modifier.size(9.dp, 15.dp)) {
        for (x in 0..1) for (y in 0..2) drawCircle(color, 1.5.dp.toPx(), Offset((1.5f + 6 * x).dp.toPx(), (1.5f + 6 * y).dp.toPx()))
    }
}

/**
 * A number whose digits roll when it changes: visitors, sales, a score. Give it the [text] as people should read it, with its
 * signs and separators, such as "$1,284".
 */
@Composable
public fun LiteRollingNumber(
    text: String,
    modifier: Modifier = Modifier,
    style: TextStyle = MaterialTheme.typography.headlineLarge,
    color: Color = LiteTheme.colors.fg,
) {
    val figures = style.copy(fontFeatureSettings = "tnum")
    Row(modifier.clearAndSetSemantics { contentDescription = text }) {
        // Counted from the end, so the ones stay the ones when the number gets longer.
        text.forEachIndexed { i, sign ->
            key(text.length - i) {
                AnimatedContent(
                    sign,
                    transitionSpec = {
                        val time = tween<IntOffset>(LitePlatform.MotionSlowest)
                        val up = if (targetState > initialState) 1 else -1
                        (slideInVertically(time) { it * up } + fadeIn()) togetherWith (slideOutVertically(time) { -it * up } + fadeOut())
                    },
                    label = "digit",
                ) { Text(it.toString(), color = color, style = figures) }
            }
        }
    }
}

/**
 * Two versions of one picture on top of each other, with a line people drag to see more of one or the other. Give both the same
 * size, for example with `Modifier.fillMaxSize()` in a carousel of a fixed height.
 *
 * @param start where the line starts, from 0 to 1.
 * @param tags shows Before and After in the corners.
 */
@Composable
public fun LiteImageCompare(
    before: @Composable BoxScope.() -> Unit,
    after: @Composable BoxScope.() -> Unit,
    modifier: Modifier = Modifier,
    start: Float = 0.5f,
    tags: Boolean = true,
) {
    val labels = LocalLiteDataLabels.current
    var at by rememberSaveable { mutableFloatStateOf(start.coerceIn(0f, 1f)) }
    var width by remember { mutableIntStateOf(1) }
    Box(
        modifier
            .clip(RoundedCornerShape(LitePlatform.RadiusCard))
            .background(LiteTheme.colors.muted)
            .onSizeChanged { width = maxOf(1, it.width) }
            .pointerInput(Unit) { detectTapGestures { at = (it.x / width).coerceIn(0f, 1f) } }
            .pointerInput(Unit) {
                detectHorizontalDragGestures { pointer, by ->
                    pointer.consume()
                    at = (at + by / width).coerceIn(0f, 1f)
                }
            }
            .semantics {
                contentDescription = labels.compare
                stateDescription = "${(at * 100).roundToInt()}% ${labels.before}"
                progressBarRangeInfo = ProgressBarRangeInfo(at, 0f..1f, 20)
                setProgress { at = it.coerceIn(0f, 1f); true }
            },
    ) {
        Box(Modifier.matchParentSize(), content = after)
        Box(Modifier.drawWithContent { clipRect(right = size.width * at) { this@drawWithContent.drawContent() } }, content = before)
        if (tags) {
            Tag(labels.before, Modifier.align(Alignment.TopStart).alpha(if (at < 0.2f) 0f else 1f))
            Tag(labels.after, Modifier.align(Alignment.TopEnd).alpha(if (at > 0.8f) 0f else 1f))
        }
        Box(Modifier.matchParentSize()) {
            Box(Modifier.fillMaxHeight().offset { IntOffset((width * at).roundToInt() - LiteSpace.S5.roundToPx(), 0) }.width(LiteSpace.S10), Alignment.Center) {
                Box(Modifier.width(LiteBorder.Strong).fillMaxHeight().background(LitePrimitives.White))
                Box(Modifier.size(36.dp).shadow(LiteSpace.S1, CircleShape).background(LitePrimitives.White, CircleShape), Alignment.Center) {
                    Icon(DataIcons.CompareArrows, null, Modifier.size(LitePlatform.IconInline), LitePrimitives.Neutral900)
                }
            }
        }
    }
}

@Composable
private fun Tag(text: String, modifier: Modifier) {
    Text(
        text,
        modifier.padding(LiteSpace.S3).background(LiteTheme.colors.materialScrim, RoundedCornerShape(LiteRadius.Sm)).padding(horizontal = LiteSpace.S2, vertical = LiteSpace.S1).hidden(),
        LitePrimitives.White,
        style = MaterialTheme.typography.labelMedium,
    )
}

/**
 * One fact of a [LiteKeyValueList]. Without a [value] the list says that it is not set.
 *
 * @param copy shows a copy button for this text.
 */
@Immutable
public data class LiteKeyValue(public val label: String, public val value: String? = null, public val copy: String? = null)

public enum class LiteKeyValueLayout {
    /** The value on the other side of the row, with lines between the rows. */
    Rows,

    /** The value under its label. */
    Stacked,

    /** As [Stacked], in as many columns as fit. */
    Grid,
}

/** Facts about one thing, each with its label: an order, a server, a person. */
@Composable
public fun LiteKeyValueList(items: List<LiteKeyValue>, modifier: Modifier = Modifier, layout: LiteKeyValueLayout = LiteKeyValueLayout.Rows) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val fact = @Composable { item: LiteKeyValue, end: Boolean ->
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                item.value ?: labels.notSet,
                Modifier.weight(1f, fill = false),
                if (item.value == null) colors.fgMuted else colors.fg,
                fontWeight = if (item.value == null) null else FontWeight.Medium,
                textAlign = if (end) TextAlign.End else TextAlign.Start,
                style = MaterialTheme.typography.bodyMedium,
            )
            if (item.copy != null) CopyButton(item.copy, Modifier.semantics { contentDescription = labels.copyItem(item.label) })
        }
    }
    if (layout == LiteKeyValueLayout.Rows) {
        Column(modifier.fillMaxWidth()) {
            items.forEachIndexed { i, item ->
                if (i > 0) Line()
                Row(
                    Modifier.fillMaxWidth().heightIn(min = LitePlatform.SizeTarget).semantics(mergeDescendants = item.copy == null) {},
                    Arrangement.spacedBy(LiteSpace.S4), Alignment.CenterVertically,
                ) {
                    Body(item.label, color = colors.fgMuted)
                    Box(Modifier.weight(1f), Alignment.CenterEnd) { fact(item, true) }
                }
            }
        }
    } else {
        BoxWithConstraints(modifier.fillMaxWidth()) {
            val columns = if (layout == LiteKeyValueLayout.Stacked) 1 else (maxWidth / 150.dp).toInt().coerceIn(1, 4)
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                for (row in items.chunked(columns)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                        for (item in row) {
                            Column(Modifier.weight(1f).semantics(mergeDescendants = item.copy == null) {}) {
                                Small(item.label)
                                fact(item, false)
                            }
                        }
                        repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
                    }
                }
            }
        }
    }
}

/** A plan or product in a [LiteComparisonTable]. The [featured] one has a colored column and a [badge]. */
@Immutable
public data class LiteComparisonColumn(
    public val name: String,
    public val details: String? = null,
    public val featured: Boolean = false,
    public val badge: String? = null,
)

/**
 * What one row says about every column, in their order.
 *
 * @param values "yes" and "no" become a check and a dash, anything else is shown as it is.
 */
@Immutable
public data class LiteComparisonRow(public val label: String, public val values: List<String>, public val details: String? = null) {
    public companion object {
        public const val Yes: String = "yes"
        public const val No: String = "no"
    }
}

/** Rows under one [title]. */
@Immutable
public data class LiteComparisonGroup(public val rows: List<LiteComparisonRow>, public val title: String? = null)

/** What each plan or product has, next to each other. The names of the rows stay in view while the columns scroll sideways. */
@Composable
public fun LiteComparisonTable(columns: List<LiteComparisonColumn>, groups: List<LiteComparisonGroup>, label: String, modifier: Modifier = Modifier) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val scroll = rememberScrollState()
    BoxWithConstraints(modifier.fillMaxWidth().group(label)) {
        val first = minOf(maxWidth * 0.38f, 200.dp)
        val width = maxOf(112.dp, (maxWidth - first) / maxOf(1, columns.size))
        val shape = RoundedCornerShape(LitePlatform.RadiusCard)
        val line = @Composable { name: @Composable () -> Unit, cell: @Composable (Int) -> Unit ->
            Row(Modifier.height(IntrinsicSize.Min)) {
                Box(Modifier.width(first).fillMaxHeight().padding(LiteSpace.S3), Alignment.CenterStart) { name() }
                Row(Modifier.horizontalScroll(scroll).fillMaxHeight()) {
                    columns.forEachIndexed { i, column ->
                        Box(
                            Modifier.width(width).fillMaxHeight().background(if (column.featured) colors.surface else Color.Transparent).padding(LiteSpace.S2),
                            Alignment.Center,
                        ) { cell(i) }
                    }
                }
            }
        }
        Column(Modifier.clip(shape).background(colors.bg).border(LiteBorder.Default, colors.line, shape)) {
            line({}) { i ->
                val column = columns[i]
                Column(Modifier.padding(vertical = LiteSpace.S2).semantics(mergeDescendants = true) { heading() }, horizontalAlignment = Alignment.CenterHorizontally) {
                    if (column.badge != null) Pill(column.badge, Modifier.padding(bottom = LiteSpace.S1), colors.primary, colors.primaryFg)
                    Text(column.name, color = colors.fg, textAlign = TextAlign.Center, style = MaterialTheme.typography.titleMedium)
                    if (column.details != null) Text(column.details, color = colors.fgMuted, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodySmall)
                }
            }
            for (group in groups) {
                Line()
                if (group.title != null) {
                    Small(group.title, Modifier.fillMaxWidth().background(colors.surface).padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S2).semantics { heading() }, weight = FontWeight.SemiBold)
                    Line()
                }
                group.rows.forEachIndexed { r, row ->
                    if (r > 0) Line()
                    line({
                        Column {
                            Body(row.label)
                            if (row.details != null) Small(row.details)
                        }
                    }) { i ->
                        val said = columns[i].name
                        when (val value = row.values.getOrNull(i) ?: LiteComparisonRow.No) {
                            LiteComparisonRow.Yes -> Icon(CheckIcon, "$said, ${labels.included}", Modifier.size(LitePlatform.IconControl), colors.link)
                            LiteComparisonRow.No -> Icon(AgentIcons.Minus, "$said, ${labels.notIncluded}", Modifier.size(LitePlatform.IconInline), colors.fgMuted)
                            else -> Text(value, Modifier.semantics { contentDescription = "$said, $value" }, colors.fg, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
        }
    }
}

/** One person, team or shop of a [LiteLeaderboard]. */
@Immutable
public class LiteLeaderboardEntry(
    public val person: LitePerson,
    public val score: Double,
    /** How many places it went up, or down when it is less than 0. Null hides it. */
    public val change: Int? = null,
    /** The person who looks at the list: the row stands out. */
    public val isYou: Boolean = false,
)

/**
 * Who has the most points. It sorts by score, the same score gets the same place, and rows move when the order changes.
 *
 * @param unit after the score, such as "pts".
 * @param bars shows the score as a bar too.
 */
@Composable
public fun LiteLeaderboard(entries: List<LiteLeaderboardEntry>, modifier: Modifier = Modifier, unit: String? = null, bars: Boolean = false) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val numbers = NumberFormat.getNumberInstance(locale())
    val sorted = entries.sortedByDescending { it.score }
    val most = maxOf(sorted.firstOrNull()?.score ?: 0.0, 1e-9)
    Column(modifier) {
        for (entry in sorted) {
            key(entry.person.id) {
                val place = 1 + sorted.count { it.score > entry.score }
                val change = entry.change
                val said = when {
                    change == null -> null
                    change > 0 -> labels.up(change)
                    change < 0 -> labels.down(-change)
                    else -> labels.samePlace
                }
                Row(
                    Modifier
                        .glides()
                        .fillMaxWidth()
                        .background(if (entry.isYou) colors.primarySubtle else Color.Transparent, RoundedCornerShape(LiteRadius.Md))
                        .heightIn(min = 56.dp)
                        .padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S2)
                        .semantics(mergeDescendants = true) { stateDescription = listOfNotNull(labels.rank(place), said).joinToString(", ") },
                    Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically,
                ) {
                    val medal = with(LitePrimitives) { listOf(Amber400 to Neutral950, Neutral300 to Neutral950, Amber800 to White).getOrNull(place - 1) }
                    Box(Modifier.size(LiteSpace.S6).background(medal?.first ?: Color.Transparent, CircleShape).hidden(), Alignment.Center) {
                        Text("$place", color = medal?.second ?: colors.fgMuted, style = MaterialTheme.typography.labelMedium)
                    }
                    PersonMark(entry.person, LiteSpace.S8)
                    Column(Modifier.weight(1f)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Body(entry.person.name, Modifier.weight(1f, fill = false), weight = FontWeight.Medium, lines = 1)
                            if (entry.isYou) Small(labels.you, color = colors.link, weight = FontWeight.Medium)
                        }
                        if (bars) {
                            val part by animateFloatAsState((entry.score / most).toFloat().coerceIn(0f, 1f), tween(LitePlatform.MotionSlowest), label = "bar")
                            Box(Modifier.padding(top = LiteSpace.S1).fillMaxWidth().height(6.dp).background(colors.muted, CircleShape)) {
                                Box(Modifier.fillMaxWidth(part).fillMaxHeight().background(colors.primary, CircleShape))
                            }
                        } else if (entry.person.details != null) {
                            Small(entry.person.details, lines = 1)
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(LiteBorder.Strong), verticalAlignment = Alignment.Bottom) {
                        LiteRollingNumber(numbers.format(entry.score), style = MaterialTheme.typography.titleSmall)
                        if (unit != null) Small(unit)
                    }
                    if (change != null) {
                        val tint = if (change > 0) colors.success else if (change < 0) colors.danger else colors.fgMuted
                        Row(Modifier.width(30.dp).hidden(), Arrangement.End, Alignment.CenterVertically) {
                            val icon = if (change > 0) ChatIcons.ChevronUp else if (change < 0) ChatIcons.ChevronDown else AgentIcons.Minus
                            Icon(icon, null, Modifier.size(14.dp), tint)
                            if (change != 0) Small("${abs(change)}", color = tint, weight = FontWeight.Medium)
                        }
                    }
                }
            }
        }
    }
}

/** Somebody in a [LiteOrgChart], with the people who report to them. */
@Immutable
public class LiteOrgPerson(public val person: LitePerson, public val reports: List<LiteOrgPerson> = emptyList()) {
    internal val everyone: Int get() = reports.sumOf { 1 + it.everyone }
}

/**
 * Who works with whom, from the top down. People open and close a team with the round button.
 *
 * @param openLevels how many levels are open at the start.
 * @param onSelect makes the cards buttons, for example to open a profile.
 */
@Composable
public fun LiteOrgChart(root: LiteOrgPerson, modifier: Modifier = Modifier, openLevels: Int = 2, onSelect: ((LitePerson) -> Unit)? = null) {
    Column(modifier) { OrgBranch(root, 1, openLevels, onSelect) }
}

@Composable
private fun OrgBranch(node: LiteOrgPerson, level: Int, openLevels: Int, onSelect: ((LitePerson) -> Unit)?) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    var open by rememberSaveable(node.person.id) { mutableStateOf(level < openLevels) }
    val shape = RoundedCornerShape(LitePlatform.RadiusCard)
    Row(Modifier.padding(vertical = LiteSpace.S1), verticalAlignment = Alignment.CenterVertically) {
        val click = if (onSelect == null) Modifier else Modifier.clickable(role = Role.Button) { onSelect(node.person) }
        Row(
            Modifier.weight(1f).clip(shape).background(colors.bg).border(LiteBorder.Default, colors.line, shape).then(click)
                .semantics(mergeDescendants = true) {}.padding(LiteSpace.S3),
            Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically,
        ) {
            PersonMark(node.person, LiteSpace.S8)
            Column {
                Body(node.person.name, weight = FontWeight.Medium, lines = 1)
                if (node.person.details != null) Small(node.person.details, lines = 1)
            }
        }
        if (node.reports.isNotEmpty()) {
            IconAction(
                if (open) AgentIcons.Minus else ChatIcons.Plus,
                if (open) labels.hidePeople(node.everyone, node.person.name) else labels.showPeople(node.everyone, node.person.name),
            ) { open = !open }
        }
    }
    Details(open && node.reports.isNotEmpty()) {
        node.reports.forEachIndexed { i, report ->
            val last = i == node.reports.lastIndex
            Box(
                Modifier.drawBehind {
                    // A line down from the person above, and one to the middle of this card.
                    val x = LiteSpace.S5.toPx()
                    val y = 32.dp.toPx()
                    val width = LiteBorder.Default.toPx()
                    drawLine(colors.lineStrong, Offset(x, 0f), Offset(x, if (last) y else size.height), width)
                    drawLine(colors.lineStrong, Offset(x, y), Offset(LiteSpace.S8.toPx(), y), width)
                }.padding(start = LiteSpace.S8),
            ) { Column { OrgBranch(report, level + 1, openLevels, onSelect) } }
        }
    }
}

// MARK: JSON

/** A value read from JSON. Numbers keep the way they were written. */
internal sealed interface JsonPart {
    data class Quoted(val value: String) : JsonPart
    data class Word(val value: String) : JsonPart
    data class Items(val values: List<JsonPart>) : JsonPart
    data class Keys(val values: List<Pair<String, JsonPart>>) : JsonPart
}

/** Reads JSON, or gives null when the [text] is not JSON. */
internal fun readJson(text: String): JsonPart? = try {
    JsonReader(text).whole()
} catch (_: IllegalArgumentException) {
    null
}

private class JsonReader(private val text: String) {
    private var at = 0

    fun whole(): JsonPart = value(0).also { space(); require(at == text.length) }

    private fun space() {
        while (at < text.length && text[at] in " \n\r\t") at++
    }

    private fun next(): Char {
        space()
        require(at < text.length)
        return text[at]
    }

    private fun take(sign: Char) {
        require(next() == sign)
        at++
    }

    private fun value(depth: Int): JsonPart {
        require(depth < 200)
        return when (next()) {
            '{' -> JsonPart.Keys(list('}') { string().also { take(':') } to value(depth + 1) })
            '[' -> JsonPart.Items(list(']') { value(depth + 1) })
            '"' -> JsonPart.Quoted(string())
            else -> {
                val start = at
                while (at < text.length && text[at] !in ",]} \n\r\t") at++
                val word = text.substring(start, at)
                require(word in Words || word.matches(Number))
                JsonPart.Word(word)
            }
        }
    }

    private fun <T> list(end: Char, item: () -> T): List<T> {
        at++
        val items = mutableListOf<T>()
        if (next() == end) return items.also { at++ }
        while (true) {
            items += item()
            if (next() == end) return items.also { at++ }
            take(',')
        }
    }

    private fun string(): String {
        take('"')
        val made = StringBuilder()
        while (true) {
            require(at < text.length)
            when (val sign = text[at++]) {
                '"' -> return made.toString()
                '\\' -> {
                    require(at < text.length)
                    when (val escaped = text[at++]) {
                        'n' -> made.append('\n')
                        't' -> made.append('\t')
                        'r' -> made.append('\r')
                        'b' -> made.append('\b')
                        'f' -> made.append('\u000C')
                        'u' -> {
                            require(at + 4 <= text.length)
                            made.append((text.substring(at, at + 4).toIntOrNull(16) ?: throw IllegalArgumentException()).toChar())
                            at += 4
                        }
                        else -> made.append(escaped)
                    }
                }
                else -> made.append(sign)
            }
        }
    }

    private companion object {
        val Words = setOf("true", "false", "null")
        val Number = Regex("-?\\d+(\\.\\d+)?([eE][+-]?\\d+)?")
    }
}

/** One line of the viewer: a value, or the start or end of a branch. */
private class JsonRow(val path: String, val depth: Int, val key: String?, val value: JsonPart, val end: Boolean = false, val more: Int = 0)

private fun jsonRows(value: JsonPart, open: Map<String, Boolean>, openLevels: Int, shown: Map<String, Int>, page: Int): List<JsonRow> {
    val rows = mutableListOf<JsonRow>()
    fun add(key: String?, part: JsonPart, path: String, depth: Int) {
        rows += JsonRow(path, depth, key, part)
        val children = when (part) {
            is JsonPart.Keys -> part.values
            is JsonPart.Items -> part.values.mapIndexed { i, item -> "$i" to item }
            else -> return
        }
        if (children.isEmpty() || !(open[path] ?: (depth < openLevels))) return
        val count = shown[path] ?: page
        children.take(count).forEach { (name, item) -> add(name, item, "$path/$name", depth + 1) }
        if (children.size > count) rows += JsonRow(path, depth + 1, null, part, more = children.size - count)
        rows += JsonRow(path, depth, null, part, end = true)
    }
    add(null, value, "", 0)
    return rows
}

private fun allBranches(value: JsonPart, path: String = ""): List<String> = when (value) {
    is JsonPart.Keys -> listOf(path) + value.values.flatMap { (name, item) -> allBranches(item, "$path/$name") }
    is JsonPart.Items -> listOf(path) + value.values.flatMapIndexed { i, item -> allBranches(item, "$path/$i") }
    else -> emptyList()
}

/**
 * JSON as a tree people open and close: the answer of a server, a log, a setting. A text that is not JSON is shown as it is.
 *
 * @param json the JSON as text.
 * @param title such as the name of the file.
 * @param openLevels how many levels are open at the start.
 * @param pageSize long lists show this many rows, then "Show more".
 */
@Composable
public fun LiteJsonViewer(json: String, modifier: Modifier = Modifier, title: String? = null, openLevels: Int = 2, pageSize: Int = 50) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val chat = LocalLiteChatLabels.current
    val value = remember(json) { readJson(json) }
    var open by remember(json) { mutableStateOf(emptyMap<String, Boolean>()) }
    var shown by remember(json) { mutableStateOf(emptyMap<String, Int>()) }
    val mono = MaterialTheme.typography.bodySmall.copy(fontFamily = FontFamily.Monospace)
    val branches = remember(value) { value?.let { allBranches(it) }.orEmpty() }
    ChatCard(modifier.group(title ?: labels.json)) {
        Row(Modifier.background(colors.surface).padding(start = LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
            Text(title ?: labels.json, Modifier.weight(1f), colors.fgMuted, maxLines = 1, overflow = TextOverflow.Ellipsis, style = mono)
            if (branches.size > 1) {
                val closed = open.values.none { it } || open.isEmpty()
                LiteButton({ open = branches.associateWith { closed || it.isEmpty() } }, variant = LiteButtonVariant.Text) { Text(if (closed) labels.openAll else labels.closeAll) }
            }
            CopyButton(json)
        }
        Line()
        Column(Modifier.horizontalScroll(rememberScrollState()).padding(vertical = LiteSpace.S2, horizontal = LiteSpace.S3)) {
            if (value == null) Text(json, color = colors.fg, style = mono)
            for (row in value?.let { jsonRows(it, open, openLevels, shown, pageSize) }.orEmpty()) {
                val indent = Modifier.padding(start = LiteSpace.S4 * row.depth)
                if (row.more > 0) {
                    LiteButton({ shown = shown + (row.path to (shown[row.path] ?: pageSize) + pageSize) }, indent, LiteButtonVariant.Text) { Text(labels.showMore(row.more)) }
                    continue
                }
                val (start, end, count) = when (val part = row.value) {
                    is JsonPart.Keys -> Triple("{", "}", part.values.size)
                    is JsonPart.Items -> Triple("[", "]", part.values.size)
                    else -> Triple("", "", 0)
                }
                if (row.end) {
                    Text(end, indent.padding(start = 20.dp).hidden(), colors.fgMuted, style = mono)
                    continue
                }
                val isOpen = open[row.path] ?: (row.depth < openLevels)
                val words = if (row.value is JsonPart.Items) labels.items(count) else labels.keys(count)
                val click = if (count == 0) {
                    Modifier.semantics(mergeDescendants = true) {}
                } else {
                    Modifier.clickable(onClickLabel = if (isOpen) chat.collapse else chat.expand) { open = open + (row.path to !isOpen) }
                }
                Row(indent.then(click).heightIn(min = if (count == 0) 24.dp else 32.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.width(20.dp)) {
                        if (count > 0) Icon(if (isOpen) ChatIcons.ChevronDown else ChatIcons.ChevronRight, null, Modifier.size(14.dp), colors.fgMuted)
                    }
                    Text(
                        buildAnnotatedString {
                            if (row.key != null) {
                                withStyle(SpanStyle(colors.fg, fontWeight = FontWeight.Medium)) { append(row.key) }
                                withStyle(SpanStyle(colors.fgMuted)) { append(": ") }
                            }
                            when (val part = row.value) {
                                is JsonPart.Quoted -> withStyle(SpanStyle(colors.success)) { append("\"${part.value.replace("\n", "\\n")}\"") }
                                is JsonPart.Word -> {
                                    val tint = if (part.value == "null") colors.fgMuted else if (part.value.first().isLetter()) colors.warning else colors.link
                                    withStyle(SpanStyle(tint)) { append(part.value) }
                                }
                                else -> withStyle(SpanStyle(colors.fgMuted)) {
                                    append(if (count == 0) start + end else if (isOpen) start else "$start…$end")
                                    if (count > 0) append("  $words")
                                }
                            }
                        },
                        softWrap = false,
                        style = mono,
                    )
                }
            }
        }
    }
}
