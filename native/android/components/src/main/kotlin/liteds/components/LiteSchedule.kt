package liteds.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGesturesAfterLongPress
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import java.util.Locale
import kotlin.math.roundToInt
import kotlinx.coroutines.flow.filter
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * Something planned.
 *
 * @param lastDay for events of more than one day.
 * @param start minutes after midnight, such as `9 * 60 + 30`. Without it, the event takes the whole day.
 */
@Immutable
public data class LiteCalendarEvent(
    public val id: String,
    public val title: String,
    public val day: LiteDay,
    public val start: Int? = null,
    public val end: Int? = null,
    public val lastDay: LiteDay = day,
    public val tone: LiteDataTone = LiteDataTone.Blue,
    public val place: String? = null,
) {
    internal fun isOn(date: LiteDay) = date >= day && date <= lastDay
    internal val until: Int get() = end ?: ((start ?: 0) + 60)
}

public enum class LiteCalendarView { Month, Week, List }

/**
 * Meetings and plans in a month, a week or a list. People tap a day to see what is on it.
 *
 * @param initialDay the day in view at the start.
 * @param firstWeekday the first column, from 0 for Monday to 6 for Sunday.
 * @param onOpen gets the event people tap.
 */
@Composable
public fun LiteEventCalendar(
    events: List<LiteCalendarEvent>,
    modifier: Modifier = Modifier,
    initialView: LiteCalendarView = LiteCalendarView.Month,
    initialDay: LiteDay = LiteDay.today(),
    today: LiteDay = LiteDay.today(),
    firstWeekday: Int = 0,
    onOpen: ((LiteCalendarEvent) -> Unit)? = null,
) {
    val labels = LocalLiteDataLabels.current
    val locale = locale()
    var view by rememberSaveable { mutableStateOf(initialView) }
    var number by rememberSaveable { mutableIntStateOf(initialDay.number) }
    val day = LiteDay.of(number)
    val sorted = remember(events) { events.sortedWith(compareBy({ it.day }, { it.start ?: -1 })) }
    val weekStart = day + -Math.floorMod(day.weekday - firstWeekday, 7)
    val step = { by: Int ->
        number = if (view == LiteCalendarView.Week) {
            number + by * 7
        } else {
            val month = day.month(by)
            minOf(month.number + day.day - 1, month.month(1).number - 1)
        }
    }
    ChatCard(modifier) {
        Row(Modifier.padding(start = LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
            Title(day.text("MMMMyyyy", locale), Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite }, 1)
            LiteButton({ number = today.number }, variant = LiteButtonVariant.Text) { Text(labels.today) }
            IconAction(ChatIcons.ChevronLeft, labels.previous) { step(-1) }
            IconAction(ChatIcons.ChevronRight, labels.next) { step(1) }
        }
        LiteSegmentedButtons(
            listOf(labels.month, labels.week, labels.list), view.ordinal, { view = LiteCalendarView.entries[it] },
            Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S4).padding(bottom = LiteSpace.S3),
        )
        when (view) {
            LiteCalendarView.Month -> {
                Month(sorted, day, today, firstWeekday, locale) { number = it.number }
                Line()
                DayEvents(sorted.filter { it.isOn(day) }, day, locale, onOpen)
            }
            LiteCalendarView.Week -> Week(sorted, List(7) { weekStart + it }, day, today, locale, { number = it.number }, onOpen)
            LiteCalendarView.List -> {
                val first = day.firstOfMonth
                val days = List(first.month(1) - first) { first + it }.filter { date -> sorted.any { it.isOn(date) } }
                if (days.isEmpty()) Body(labels.nothingPlanned, Modifier.fillMaxWidth().padding(LiteSpace.S8), LiteTheme.colors.fgMuted)
                for (date in days) {
                    Line()
                    DayEvents(sorted.filter { it.isOn(date) }, date, locale, onOpen)
                }
            }
        }
    }
}

@Composable
private fun DayNumber(day: LiteDay, chosen: Boolean, isToday: Boolean, quiet: Boolean) {
    val colors = LiteTheme.colors
    val ring = if (isToday && !chosen) Modifier.border(LiteBorder.Default, colors.link, CircleShape) else Modifier
    Box(Modifier.size(LiteSpace.S8).background(if (chosen) colors.primary else Color.Transparent, CircleShape).then(ring), Alignment.Center) {
        val color = if (chosen) colors.primaryFg else if (isToday) colors.link else if (quiet) colors.fgSubtle else colors.fg
        Text("${day.day}", color = color, fontWeight = if (isToday || chosen) FontWeight.SemiBold else null, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun Month(events: List<LiteCalendarEvent>, day: LiteDay, today: LiteDay, firstWeekday: Int, locale: Locale, choose: (LiteDay) -> Unit) {
    val labels = LocalLiteDataLabels.current
    val first = day.firstOfMonth.let { it + -Math.floorMod(it.weekday - firstWeekday, 7) }
    val weeks = (day.month(1) - first + 6) / 7
    BoxWithConstraints(Modifier.padding(horizontal = LiteSpace.S2).padding(bottom = LiteSpace.S2)) {
        // A wide calendar has room for the names of the events, a phone shows a dot for each.
        val wide = maxWidth >= 560.dp
        Column {
            Row(Modifier.hidden()) {
                repeat(7) { Small((first + it).text("EEE", locale), Modifier.weight(1f).wrapContentWidth(), lines = 1) }
            }
            for (week in 0 until weeks) {
                Row {
                    for (column in 0..6) {
                        val date = first + (week * 7 + column)
                        val here = events.filter { it.isOn(date) }
                        Column(
                            Modifier.weight(1f).height(if (wide) 96.dp else 52.dp).clip(RoundedCornerShape(LiteRadius.Md))
                                .selectable(date == day, role = Role.Button) { choose(date) }
                                .clearAndSetSemantics {
                                    contentDescription = listOfNotNull(date.text("EEEEMMMMd", locale), labels.today.takeIf { date == today }, labels.events(here.size).takeIf { here.isNotEmpty() }).joinToString(", ")
                                    selected = date == day
                                    onClick { choose(date); true }
                                }
                                .padding(LiteBorder.Strong),
                            Arrangement.spacedBy(LiteBorder.Strong), Alignment.CenterHorizontally,
                        ) {
                            DayNumber(date, date == day, date == today, date.month != day.month)
                            if (wide) {
                                for (event in here.take(2)) {
                                    Text(
                                        event.title, Modifier.fillMaxWidth().background(event.tone.soft(), RoundedCornerShape(LiteRadius.Sm)).padding(horizontal = LiteSpace.S1),
                                        event.tone.solid(), maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.labelSmall,
                                    )
                                }
                                if (here.size > 2) Text("+${here.size - 2}", color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.labelSmall)
                            } else {
                                Row(horizontalArrangement = Arrangement.spacedBy(3.dp)) { for (event in here.take(3)) Dot(event.tone.solid(), size = 6.dp) }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun DayEvents(events: List<LiteCalendarEvent>, day: LiteDay, locale: Locale, onOpen: ((LiteCalendarEvent) -> Unit)?) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    Column(Modifier.padding(LiteSpace.S2)) {
        Small(day.text("EEEEMMMMd", locale), Modifier.padding(horizontal = LiteSpace.S2, vertical = LiteSpace.S1).semantics { heading() }, weight = FontWeight.Medium)
        if (events.isEmpty()) Body(labels.nothingPlanned, Modifier.padding(LiteSpace.S2), colors.fgMuted)
        for (event in events) {
            val open = if (onOpen == null) Modifier else Modifier.clickable { onOpen(event) }
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(LiteRadius.Md)).then(open).heightIn(min = LitePlatform.SizeTarget)
                    .height(IntrinsicSize.Min).semantics(mergeDescendants = true) {}.padding(LiteSpace.S2),
                Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically,
            ) {
                Box(Modifier.width(LiteSpace.S1).fillMaxHeight().background(event.tone.solid(), CircleShape))
                Column(Modifier.weight(1f)) {
                    Body(event.title, weight = FontWeight.Medium)
                    val time = event.start?.let { "${timeText(it, locale)} – ${timeText(event.until, locale)}" } ?: labels.allDay
                    Small(listOfNotNull(time, event.place).joinToString(" · "))
                }
            }
        }
    }
}

private val HourHeight = 48.dp

@Composable
private fun Week(
    events: List<LiteCalendarEvent>, days: List<LiteDay>, day: LiteDay, today: LiteDay, locale: Locale,
    choose: (LiteDay) -> Unit, onOpen: ((LiteCalendarEvent) -> Unit)?,
) {
    val colors = LiteTheme.colors
    val gutter = 52.dp
    val scroll = rememberScrollState()
    val density = LocalDensity.current
    val timed = events.filter { it.start != null && it.day == it.lastDay && it.day in days }
    // Starts just before the first event, not at midnight.
    LaunchedEffect(days.first()) {
        val hour = ((timed.minOfOrNull { it.start ?: 0 } ?: 540) / 60 - 1).coerceIn(0, 18)
        scroll.scrollTo(with(density) { (HourHeight * hour).roundToPx() })
    }
    Row(Modifier.padding(start = gutter)) {
        for (date in days) {
            Column(
                Modifier.weight(1f).clip(RoundedCornerShape(LiteRadius.Md)).selectable(date == day, role = Role.Button) { choose(date) }
                    .clearAndSetSemantics {
                        contentDescription = date.text("EEEEMMMMd", locale)
                        selected = date == day
                        onClick { choose(date); true }
                    }.padding(vertical = LiteSpace.S1),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Small(date.text("EEE", locale), lines = 1)
                DayNumber(date, date == day, date == today, false)
            }
        }
    }
    val whole = events.filter { event -> event !in timed && days.any(event::isOn) }
    Column(Modifier.padding(start = gutter), Arrangement.spacedBy(LiteBorder.Strong)) {
        for (event in whole) {
            Row {
                val from = days.indexOfFirst(event::isOn)
                val to = days.indexOfLast(event::isOn)
                if (from > 0) Spacer(Modifier.weight(from.toFloat()))
                EventBox(event, locale, Modifier.weight(to - from + 1f), onOpen)
                if (to < 6) Spacer(Modifier.weight(6f - to))
            }
        }
    }
    Line(Modifier.padding(top = LiteSpace.S1))
    Row(Modifier.height(320.dp).verticalScroll(scroll)) {
        Column(Modifier.width(gutter).hidden()) {
            for (hour in 0..23) {
                Box(Modifier.height(HourHeight).fillMaxWidth(), Alignment.TopEnd) {
                    if (hour > 0) {
                        Text(written(hour * 3_600_000L, "j", locale), Modifier.offset(y = (-8).dp).padding(end = 6.dp), colors.fgMuted, maxLines = 1, style = MaterialTheme.typography.labelSmall)
                    }
                }
            }
        }
        BoxWithConstraints(
            Modifier.weight(1f).height(HourHeight * 24).drawBehind {
                for (hour in 1..23) drawLine(colors.line, Offset(0f, hour * HourHeight.toPx()), Offset(size.width, hour * HourHeight.toPx()), LiteBorder.Default.toPx())
                for (column in 0..6) drawLine(colors.line, Offset(size.width / 7 * column, 0f), Offset(size.width / 7 * column, size.height), LiteBorder.Default.toPx())
            },
        ) {
            val width = maxWidth / 7
            days.forEachIndexed { column, date ->
                for ((event, lane, lanes) in lanes(timed.filter { it.day == date })) {
                    val start = event.start ?: 0
                    EventBox(
                        event, locale,
                        Modifier.offset(width * column + width / lanes * lane, HourHeight * (start / 60f))
                            .size(width / lanes, HourHeight * (maxOf(30, event.until - start) / 60f)).padding(1.dp),
                        onOpen,
                    )
                }
            }
        }
    }
}

/** Puts events at the same time next to each other: each with its lane and how many lanes there are. */
internal fun lanes(events: List<LiteCalendarEvent>): List<Triple<LiteCalendarEvent, Int, Int>> {
    val placed = mutableListOf<Triple<LiteCalendarEvent, Int, Int>>()
    var group = mutableListOf<Pair<LiteCalendarEvent, Int>>()
    val ends = mutableListOf<Int>()
    val close = {
        placed += group.map { Triple(it.first, it.second, ends.size) }
        group = mutableListOf()
        ends.clear()
    }
    for (event in events.sortedBy { it.start }) {
        val start = event.start ?: 0
        if (ends.isNotEmpty() && ends.all { it <= start }) close()
        val free = ends.indexOfFirst { it <= start }
        val lane = if (free >= 0) free else ends.size.also { ends += 0 }
        ends[lane] = event.until
        group += event to lane
    }
    close()
    return placed
}

@Composable
private fun EventBox(event: LiteCalendarEvent, locale: Locale, modifier: Modifier, onOpen: ((LiteCalendarEvent) -> Unit)?) {
    val open = if (onOpen == null) Modifier else Modifier.clickable { onOpen(event) }
    Box(
        modifier.clip(RoundedCornerShape(LiteRadius.Sm)).background(event.tone.soft()).then(open).semantics(mergeDescendants = true) {
            contentDescription = listOfNotNull(event.title, event.day.text("EEEEMMMMd", locale), event.start?.let { timeText(it, locale) }).joinToString(", ")
        }.padding(horizontal = 3.dp, vertical = LiteBorder.Strong),
    ) {
        Text(event.title, Modifier.hidden(), event.tone.solid(), fontWeight = FontWeight.Medium, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.labelSmall)
    }
}

/**
 * One line of a [LiteGantt].
 *
 * @param end the last day, included. The same day as [start] with [isMilestone] is a moment, such as a launch.
 * @param progress how much is done, from 0 to 1.
 * @param after ids of the tasks that have to be done first.
 */
@Immutable
public data class LiteGanttTask(
    public val id: String,
    public val name: String,
    public val start: LiteDay,
    public val end: LiteDay,
    public val progress: Float = 0f,
    public val after: List<String> = emptyList(),
    public val tone: LiteDataTone = LiteDataTone.Blue,
    public val isMilestone: Boolean = false,
)

/** How much time fits on the screen of a [LiteGantt]. */
public enum class LiteGanttZoom { Days, Weeks, Months }

/**
 * A plan with its tasks over time, and what has to be done before what.
 *
 * @param onTaskChange gets a task with its new days: people hold a bar and drag it, or use the actions in TalkBack. Without
 * it, the plan can only be read.
 */
@Composable
public fun LiteGantt(
    tasks: List<LiteGanttTask>,
    modifier: Modifier = Modifier,
    initialZoom: LiteGanttZoom = LiteGanttZoom.Weeks,
    today: LiteDay = LiteDay.today(),
    onTaskChange: ((LiteGanttTask) -> Unit)? = null,
) {
    if (tasks.isEmpty()) return
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val locale = locale()
    val density = LocalDensity.current
    var zoom by rememberSaveable { mutableStateOf(initialZoom) }
    val dayWidth = when (zoom) {
        LiteGanttZoom.Days -> 44.dp
        LiteGanttZoom.Weeks -> 18.dp
        LiteGanttZoom.Months -> 6.dp
    }
    // Whole weeks around the plan, and they stay when a bar moves inside them.
    val first = tasks.minOf { it.start }.let { it + -(it.weekday + 7) }
    val count = (tasks.maxOf { it.end } - first) / 7 * 7 + 21
    val scroll = rememberScrollState()
    val rowHeight = LitePlatform.SizeTarget
    val head = LiteSpace.S12
    LaunchedEffect(zoom) { scroll.scrollTo(with(density) { (dayWidth * (tasks.minOf { it.start } - first) - LiteSpace.S4).roundToPx() }) }
    ChatCard(modifier) {
        LiteSegmentedButtons(
            listOf(labels.days, labels.weeks, labels.months), zoom.ordinal, { zoom = LiteGanttZoom.entries[it] },
            Modifier.fillMaxWidth().padding(LiteSpace.S3),
        )
        Line()
        Row(Modifier.group(labels.schedule)) {
            Column(Modifier.width(120.dp).hidden()) {
                Spacer(Modifier.height(head))
                for (task in tasks) {
                    Box(Modifier.height(rowHeight).padding(start = LiteSpace.S3, end = LiteSpace.S2), Alignment.CenterStart) { Small(task.name, color = colors.fg, lines = 2) }
                }
            }
            VerticalDivider(Modifier.height(head + rowHeight * tasks.size), color = colors.line)
            Box(Modifier.horizontalScroll(scroll).width(dayWidth * count).height(head + rowHeight * tasks.size)) {
                Canvas(Modifier.matchParentSize()) {
                    val step = dayWidth.toPx()
                    val top = head.toPx()
                    val row = rowHeight.toPx()
                    val hair = LiteBorder.Default.toPx()
                    for (i in 0 until count) {
                        val date = first + i
                        if (zoom != LiteGanttZoom.Months && date.weekday > 4) drawRect(colors.surface, Offset(i * step, top), Size(step, size.height - top))
                        val line = when (zoom) {
                            LiteGanttZoom.Days -> true
                            LiteGanttZoom.Weeks -> date.weekday == 0
                            LiteGanttZoom.Months -> date.day == 1
                        }
                        if (line) drawLine(colors.line, Offset(i * step, top), Offset(i * step, size.height), hair)
                    }
                    for (i in 0..tasks.size) drawLine(colors.line, Offset(0f, top + i * row), Offset(size.width, top + i * row), hair)
                    // From the end of a task to the start of the one that waits for it.
                    tasks.forEachIndexed { to, task ->
                        for (id in task.after) {
                            val from = tasks.indexOfFirst { it.id == id }
                            if (from < 0) continue
                            val x1 = (tasks[from].end - first + 1) * step
                            val x2 = (task.start - first) * step
                            val y1 = top + from * row + row / 2
                            val y2 = top + to * row + row / 2
                            val turn = 6.dp.toPx()
                            val path = Path().apply {
                                moveTo(x1, y1)
                                if (x2 - x1 >= turn) {
                                    lineTo(x1 + turn / 2, y1)
                                    lineTo(x1 + turn / 2, y2)
                                } else {
                                    lineTo(x1 + turn, y1)
                                    lineTo(x1 + turn, y2 - row / 2)
                                    lineTo(x2 - turn, y2 - row / 2)
                                    lineTo(x2 - turn, y2)
                                }
                                lineTo(x2, y2)
                            }
                            drawPath(path, colors.lineStrong, style = Stroke(1.5f.dp.toPx(), join = StrokeJoin.Round))
                        }
                    }
                }
                for (i in 0 until count) {
                    val date = first + i
                    val next = minOf(count, date.month(1) - first)
                    val room = if (zoom == LiteGanttZoom.Months) 32.dp else 112.dp
                    // The first month may have only a few days in the plan: no name is better than half a name.
                    if (date.day == 1 || i == 0 && dayWidth * next >= room) {
                        Text(
                            date.text(if (zoom == LiteGanttZoom.Months) "MMM" else "MMMMyyyy", locale),
                            // The name stays in view until its month is over.
                            Modifier.offset { IntOffset(minOf(scroll.value, (dayWidth * next - room).roundToPx()).coerceAtLeast((dayWidth * i).roundToPx()), 0) }
                                .width(minOf(room, dayWidth * (next - i))).padding(start = 6.dp, top = LiteSpace.S1).hidden(),
                            colors.fg, softWrap = false, style = MaterialTheme.typography.labelMedium,
                        )
                    }
                    if (zoom == LiteGanttZoom.Days || date.weekday == 0 && zoom == LiteGanttZoom.Weeks) {
                        Text("${date.day}", Modifier.offset(dayWidth * i, LiteSpace.S6).wrapContentWidth(Alignment.Start, true).padding(start = 6.dp).hidden(), if (date == today) colors.link else colors.fgMuted, softWrap = false, style = MaterialTheme.typography.labelSmall)
                    }
                }
                tasks.forEachIndexed { i, task ->
                    key(task.id) {
                        GanttBar(task, tasks, Modifier.offset(y = head + rowHeight * i).height(rowHeight), first, dayWidth, locale, onTaskChange)
                    }
                }
                if (today >= first && today < first + count) {
                    Box(Modifier.offset(dayWidth * (today - first) + dayWidth / 2, head).width(LiteBorder.Strong).height(rowHeight * tasks.size).background(colors.danger))
                }
            }
        }
    }
}

@Composable
private fun GanttBar(
    task: LiteGanttTask, tasks: List<LiteGanttTask>, modifier: Modifier, first: LiteDay, dayWidth: Dp, locale: Locale,
    onTaskChange: ((LiteGanttTask) -> Unit)?,
) {
    val labels = LocalLiteDataLabels.current
    val step = with(LocalDensity.current) { dayWidth.toPx() }
    val current by rememberUpdatedState(task)
    val change by rememberUpdatedState(onTaskChange)
    var offset by remember { mutableFloatStateOf(0f) }
    var held by remember { mutableStateOf(false) }
    val move = { by: Int -> change?.invoke(current.copy(start = current.start + by, end = current.end + by)); true }
    val finish = {
        val by = (offset / step).roundToInt()
        held = false
        offset = 0f
        if (by != 0) move(by)
    }
    val drag = if (onTaskChange == null) Modifier else Modifier.pointerInput(task.id, step) {
        detectDragGesturesAfterLongPress(onDragStart = { held = true }, onDragEnd = { finish() }, onDragCancel = { held = false; offset = 0f }) { pointer, by ->
            pointer.consume()
            offset += by.x
        }
    }
    val days = task.end - task.start + 1
    val said = listOfNotNull(
        task.name,
        listOf(task.start, task.end).distinct().joinToString(" – ") { it.text("MMMMd", locale) },
        labels.percentDone((task.progress * 100).roundToInt()).takeIf { !task.isMilestone },
        labels.afterTasks(tasks.filter { it.id in task.after }.map { it.name }).takeIf { task.after.isNotEmpty() },
    ).joinToString(", ")
    val x = dayWidth * (task.start - first)
    Box(
        modifier
            .offset { IntOffset((x.toPx() + (offset / step).roundToInt() * step).roundToInt(), 0) }
            .width(if (task.isMilestone) LiteSpace.S5 else dayWidth * days)
            .then(drag)
            .semantics {
                contentDescription = said
                if (onTaskChange != null) {
                    customActions = listOfNotNull(
                        CustomAccessibilityAction(labels.dayEarlier) { move(-1) },
                        CustomAccessibilityAction(labels.dayLater) { move(1) },
                        CustomAccessibilityAction(labels.endLater) { change?.invoke(current.copy(end = current.end + 1)); true }.takeIf { !task.isMilestone },
                        CustomAccessibilityAction(labels.endEarlier) { change?.invoke(current.copy(end = current.end + -1)); true }.takeIf { days > 1 },
                    )
                }
            },
        Alignment.CenterStart,
    ) {
        val color = task.tone.solid()
        if (task.isMilestone) {
            Box(Modifier.size(14.dp).rotate(45f).background(color, RoundedCornerShape(LiteBorder.Strong)))
        } else {
            val shape = RoundedCornerShape(LiteRadius.Sm)
            Box(Modifier.fillMaxWidth().height(LiteSpace.S6).shadow(if (held) LiteSpace.S1 else 0.dp, shape).clip(shape).background(LiteTheme.colors.bg).background(color.copy(alpha = 0.3f))) {
                Box(Modifier.fillMaxWidth(task.progress.coerceIn(0f, 1f)).fillMaxHeight().background(color))
            }
        }
    }
}
