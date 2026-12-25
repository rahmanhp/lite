package liteds.components

import android.icu.number.Notation
import android.icu.number.NumberFormatter
import android.icu.util.Currency
import android.os.Build
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.PointerEventType
import androidx.compose.ui.input.pointer.PointerType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import java.text.NumberFormat
import java.util.Locale
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.log10
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One place on the axis of a chart, with a value for every series in the order of the series. */
@Immutable
public class LiteChartValues(public val label: String, public val values: List<Double>) {
    public constructor(label: String, vararg values: Number) : this(label, values.map { it.toDouble() })
}

/** A name with one number: a part, a step, a tile. */
@Immutable
public class LiteChartItem(public val label: String, public val value: Double)

/** What a color says about a value. Use [Success], [Warning] and [Danger] only when the value itself is good or bad. */
public enum class LiteChartTone { Primary, Muted, Success, Warning, Danger }

/**
 * How a chart writes its numbers. [short] is for the numbers beside an axis; without it they are written like the others.
 */
@Immutable
public class LiteChartFormat(
    internal val short: ((value: Double, locale: Locale) -> String)? = null,
    internal val write: (value: Double, locale: Locale) -> String,
) {
    public companion object {
        /** "8,300", and "20K" beside an axis. */
        public val Number: LiteChartFormat = LiteChartFormat({ value, locale -> compact(value, locale, null) }) { value, locale ->
            NumberFormat.getNumberInstance(locale).format(value)
        }

        /** "62%" for 0.62. */
        public val Percent: LiteChartFormat = percent(0)

        /** "62.5%" for 0.625, with at most [fractionDigits] digits. */
        public fun percent(fractionDigits: Int): LiteChartFormat = LiteChartFormat { value, locale ->
            NumberFormat.getPercentInstance(locale).apply { maximumFractionDigits = fractionDigits }.format(value)
        }

        /** "$24,000", and "$24K" beside an axis. [code] is the currency, such as "USD". */
        public fun currency(code: String, fractionDigits: Int? = null): LiteChartFormat =
            LiteChartFormat({ value, locale -> compact(value, locale, code) }) { value, locale ->
                NumberFormat.getCurrencyInstance(locale).apply {
                    currency = java.util.Currency.getInstance(code)
                    val digits = fractionDigits ?: currency!!.defaultFractionDigits
                    minimumFractionDigits = digits
                    maximumFractionDigits = digits
                }.format(value)
            }

        private fun compact(value: Double, locale: Locale, currency: String?): String {
            if (Build.VERSION.SDK_INT < 30) {
                return if (currency == null) Number.write(value, locale) else currency(currency, 0).write(value, locale)
            }
            val format = NumberFormatter.withLocale(locale).notation(Notation.compactShort())
            return (if (currency == null) format else format.unit(Currency.getInstance(currency))).format(value).toString()
        }
    }
}

/**
 * The words the charts say by themselves. Give your own once, around them, for another language:
 * `CompositionLocalProvider(LocalLiteChartLabels provides LiteChartLabels(total = "Jumlah")) { … }`.
 */
@Immutable
public class LiteChartLabels(
    public val name: String = "Name",
    public val value: String = "Value",
    public val total: String = "Total",
    public val less: String = "Less",
    public val more: String = "More",
    public val ofAll: String = "of all",
    public val ofPrevious: String = "of the step before",
    public val increase: String = "Increase",
    public val decrease: String = "Decrease",
    public val balance: String = "Balance",
    public val open: String = "Open",
    public val high: String = "High",
    public val low: String = "Low",
    public val close: String = "Close",
    public val up: String = "Up",
    public val down: String = "Down",
    public val target: String = "Target",
    public val lowest: String = "Lowest",
    public val lowerQuarter: String = "Lower quarter",
    public val median: String = "Median",
    public val upperQuarter: String = "Upper quarter",
    public val highest: String = "Highest",
    public val outliers: String = "Outliers",
)

/** The [LiteChartLabels] in use, in English unless you provide your own. */
public val LocalLiteChartLabels: ProvidableCompositionLocal<LiteChartLabels> = staticCompositionLocalOf { LiteChartLabels() }

// MARK: Numbers and places. All places are parts of the plot, from 0 to 1.

/** Round, evenly spaced numbers that cover [low] to [high]: 0, 20, 40, 60. */
internal fun niceTicks(low: Double, high: Double, count: Int = 4): List<Double> {
    if (!low.isFinite() || !high.isFinite()) return listOf(0.0, 1.0)
    if (low == high) return if (low == 0.0) listOf(0.0, 1.0) else niceTicks(min(0.0, low), max(0.0, high), count)
    val rough = (high - low) / count
    val power = 10.0.pow(floor(log10(rough)))
    val step = (listOf(1.0, 2.0, 2.5, 5.0).firstOrNull { it * power >= rough * 0.999 } ?: 10.0) * power
    val first = floor(low / step + 1e-9).toLong()
    val last = ceil(high / step - 1e-9).toLong()
    // Through a power of ten, so 3 × 0.1 is 0.3.
    val digits = 10.0.pow(max(0.0, 2 - floor(log10(step))))
    return (first..last).map { Math.round(it * step * digits) / digits }
}

/** Ticks that cover [values] and, unless [fromZero] is off, zero. */
internal fun ticksFor(values: List<Double>, fromZero: Boolean = true): List<Double> {
    if (values.isEmpty()) return listOf(0.0, 1.0)
    return if (fromZero) niceTicks(min(0.0, values.min()), max(0.0, values.max())) else niceTicks(values.min(), values.max())
}

/** Where a value sits between two ends: 0 at [low], 1 at [high]. */
internal fun part(value: Double, low: Double, high: Double): Float = if (high == low) 0f else ((value - low) / (high - low)).toFloat()

/** A point on a circle; 0 is the top and a full turn is 1. */
internal fun polar(center: Offset, radius: Float, turn: Float): Offset {
    val angle = turn * 2 * PI
    return Offset(center.x + radius * sin(angle).toFloat(), center.y - radius * cos(angle).toFloat())
}

// MARK: Pieces the charts share.

/** The series colors in their fixed order. The sixth is for everything after the fifth series: combine it into "Other". */
@Composable
internal fun chartColors(): List<Color> {
    val dark = LiteTheme.colors.bg.luminance() < 0.5f
    val first = if (dark) LitePrimitives.Blue500 else LiteTheme.colors.primary
    return remember(first) { with(LitePrimitives) { listOf(first, Amber400, Cyan600, Green400, Red600, Neutral400) } }
}

internal fun List<Color>.of(series: Int): Color = this[min(series, lastIndex)]

@Composable
internal fun LiteChartTone.color(): Color = when (this) {
    LiteChartTone.Primary -> chartColors().first()
    LiteChartTone.Muted -> LiteTheme.colors.fgSubtle
    LiteChartTone.Success -> LiteTheme.colors.success
    LiteChartTone.Warning -> LiteTheme.colors.warning
    LiteChartTone.Danger -> LiteTheme.colors.danger
}

/** Writes numbers in the language of the device. */
@Composable
internal fun LiteChartFormat.writer(): (Double) -> String {
    val locale = locale()
    return remember(this, locale) { { value: Double -> write(value, locale) } }
}

/** The numbers beside an axis: shorter from 10,000 up, so they stay narrow. */
@Composable
internal fun LiteChartFormat.axisWriter(ticks: List<Double>): (Double) -> String {
    val locale = locale()
    val short = short?.takeIf { ticks.maxOf(::abs) >= 10_000 } ?: write
    return { short(it, locale) }
}

internal class ChartTable(val columns: List<String>, val rows: List<Pair<String, List<String>>>)

/** The card: title, plot, legend and, when asked for, a table with every number. */
@Composable
internal fun ChartCard(title: String, description: String?, table: ChartTable?, modifier: Modifier, content: @Composable ColumnScope.() -> Unit) {
    ChatCard(modifier) {
        Column(Modifier.padding(LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S4)) {
            Column {
                Text(title, Modifier.semantics { heading() }, LiteTheme.colors.fg, style = MaterialTheme.typography.titleSmall)
                if (description != null) Small(description)
            }
            content()
            if (table != null) ChartNumbers(table)
        }
    }
}

@Composable
private fun ChartNumbers(table: ChartTable) {
    val line = LiteTheme.colors.line
    val count = table.columns.size
    val cell = Modifier.drawBehind { drawLine(line, Offset(0f, size.height), Offset(size.width, size.height), LiteBorder.Default.toPx()) }
        .padding(vertical = LiteSpace.S2)
    Layout(
        {
            table.columns.forEachIndexed { c, name -> ChartCell(name, c, cell, LiteTheme.colors.fgMuted, FontWeight.Medium) }
            for ((name, cells) in table.rows) {
                ChartCell(name, 0, cell, LiteTheme.colors.fg)
                cells.forEachIndexed { c, text -> ChartCell(text, c + 1, cell, LiteTheme.colors.fgMuted) }
            }
        },
        Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
    ) { cells, constraints ->
        val widths = IntArray(count) { c -> (c until cells.size step count).maxOf { cells[it].maxIntrinsicWidth(Constraints.Infinity) } }
        widths[0] += max(0, constraints.minWidth - widths.sum())
        val placed = cells.mapIndexed { i, it -> it.measure(Constraints.fixedWidth(widths[i % count])) }
        val rows = placed.chunked(count).map { row -> row.maxOf { it.height } }
        layout(widths.sum(), rows.sum()) {
            var y = 0
            placed.chunked(count).forEachIndexed { r, row ->
                var x = 0
                row.forEachIndexed { c, it ->
                    it.placeRelative(x, y)
                    x += widths[c]
                }
                y += rows[r]
            }
        }
    }
}

@Composable
private fun ChartCell(text: String, column: Int, modifier: Modifier, color: Color, weight: FontWeight? = null) {
    Box(modifier.padding(start = if (column == 0) 0.dp else LiteSpace.S3), if (column == 0) Alignment.CenterStart else Alignment.CenterEnd) {
        Text(text, color = color, fontWeight = weight, maxLines = 1, style = MaterialTheme.typography.bodySmall.numbers())
    }
}

/** Digits that are all as wide. */
internal fun TextStyle.numbers(): TextStyle = copy(fontFeatureSettings = "tnum")

internal class LegendItem(val label: String, val color: Color, val value: String? = null, val hollow: Boolean = false)

/** The names of the series. The marks in the plot say them too, so TalkBack skips these. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun ChartLegend(items: List<LegendItem>, modifier: Modifier = Modifier, center: Boolean = false) {
    FlowRow(
        modifier.fillMaxWidth().hidden(),
        Arrangement.spacedBy(LiteSpace.S4, if (center) Alignment.CenterHorizontally else Alignment.Start),
        Arrangement.spacedBy(LiteSpace.S1),
    ) {
        for (item in items) LegendEntry(item)
    }
}

/** The names under each other with their values at the end. */
@Composable
internal fun ChartLegendList(items: List<LegendItem>, modifier: Modifier = Modifier) {
    Column(modifier.hidden(), Arrangement.spacedBy(LiteSpace.S2)) {
        for (item in items) LegendEntry(item, Modifier.weight(1f))
    }
}

@Composable
private fun LegendEntry(item: LegendItem, name: Modifier = Modifier) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        val shape = RoundedCornerShape(2.dp)
        Box(Modifier.size(LiteSpace.S2).then(if (item.hollow) Modifier.border(LiteBorder.Default, item.color, shape) else Modifier.background(item.color, shape)))
        Small(item.label, name)
        if (item.value != null) Small(item.value, color = LiteTheme.colors.fg, weight = FontWeight.Medium)
    }
}

/** A round chart with its legend: beside each other, or under each other where that does not fit. */
@Composable
internal fun ChartWithLegend(legend: List<LegendItem>, plot: @Composable () -> Unit) {
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        if (maxWidth < 296.dp) {
            Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                plot()
                ChartLegendList(legend, Modifier.fillMaxWidth())
            }
        } else {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LiteSpace.S6)) {
                plot()
                ChartLegendList(legend, Modifier.weight(1f))
            }
        }
    }
}

internal class ChartRow(val value: String, val label: String? = null, val color: Color? = null)

/** A mark or a place on the axis that can be read: where its values show, and what they say. */
internal class ChartPoint(val x: Float, val y: Float, val label: String, val rows: List<ChartRow>) {
    val text: String get() = "$label: " + rows.joinToString(", ") { listOfNotNull(it.label, it.value).joinToString(" ") }
}

/** What a finger picks: the nearest place across or down, a dot close to it, or the mark that is there. */
internal sealed interface ChartPick {
    data object Across : ChartPick
    data object Down : ChartPick
    data object Near : ChartPick
    class Mark(val at: (Offset, Size) -> Int?) : ChartPick
}

/**
 * The plot. A tap or a mouse shows the values of a mark, and where [pick] goes across a finger can slide along them; the arrow
 * keys do the same. TalkBack finds every point as its own item. [step] is how many points the up and down keys move, for a grid.
 */
@Composable
internal fun ChartPlot(
    title: String,
    points: List<ChartPoint>,
    pick: ChartPick,
    modifier: Modifier = Modifier,
    step: Int = 1,
    content: @Composable BoxScope.(active: Int?) -> Unit = {},
    draw: DrawScope.(active: Int?) -> Unit = {},
) {
    var chosen by remember { mutableStateOf<Int?>(null) }
    val active = chosen?.takeIf { it < points.size }
    val at by rememberUpdatedState { place: Offset, size: Size -> pick.find(points, place, size) }

    Box(
        modifier
            .zIndex(1f)
            .pointerInput(Unit) {
                detectTapGestures { place -> at(place, Size(size.width.toFloat(), size.height.toFloat())).let { chosen = if (it == chosen) null else it } }
            }
            .then(
                if (pick !is ChartPick.Across) Modifier else Modifier.pointerInput(Unit) {
                    detectHorizontalDragGestures(onDragEnd = { chosen = null }, onDragCancel = { chosen = null }) { change, _ ->
                        chosen = at(change.position, Size(size.width.toFloat(), size.height.toFloat()))
                        change.consume()
                    }
                },
            )
            .pointerInput(Unit) {
                awaitPointerEventScope {
                    while (true) {
                        val event = awaitPointerEvent()
                        val change = event.changes.first()
                        if (change.type != PointerType.Mouse) continue
                        when (event.type) {
                            PointerEventType.Move, PointerEventType.Enter ->
                                if (!change.pressed) chosen = at(change.position, Size(size.width.toFloat(), size.height.toFloat()))
                            PointerEventType.Exit -> chosen = null
                        }
                    }
                }
            }
            .onKeyEvent { event ->
                val move = when (event.key) {
                    Key.DirectionRight -> 1
                    Key.DirectionLeft -> -1
                    Key.DirectionDown -> step
                    Key.DirectionUp -> -step
                    else -> null
                }
                val next = if (active == null) 0 else active + (move ?: 0)
                when {
                    event.key == Key.Escape && active != null -> chosen = null
                    // At the ends the key goes on to the next thing on the screen.
                    move == null || next !in points.indices -> return@onKeyEvent false
                    event.type == KeyEventType.KeyDown -> chosen = next
                }
                true
            }
            .focusable()
            .semantics {
                isTraversalGroup = true
                contentDescription = title
                active?.let { stateDescription = points[it].text }
            }
            .drawBehind { draw(active) },
    ) {
        ChartReader(points, pick, Modifier.matchParentSize())
        content(active)
        active?.let { ChartTooltip(points[it], Modifier.matchParentSize()) }
    }
}

private fun ChartPick.find(points: List<ChartPoint>, place: Offset, size: Size): Int? {
    fun distance(point: ChartPoint): Float {
        val away = Offset(point.x * size.width, point.y * size.height) - place
        return when (this) {
            ChartPick.Across -> abs(away.x)
            ChartPick.Down -> abs(away.y)
            else -> away.getDistance()
        }
    }
    return when (this) {
        is ChartPick.Mark -> at(place, size)
        ChartPick.Near -> points.indices.minByOrNull { distance(points[it]) }?.takeIf { distance(points[it]) <= size.maxDimension / 8 }
        else -> points.indices.minByOrNull { distance(points[it]) }
    }
}

/** One item per point for TalkBack, where the point is. */
@Composable
private fun ChartReader(points: List<ChartPoint>, pick: ChartPick, modifier: Modifier) {
    Layout({ for (point in points) Box(Modifier.semantics { contentDescription = point.text }) }, modifier) { items, constraints ->
        val (width, height) = constraints.maxWidth to constraints.maxHeight
        val share = max(1, points.size)
        val across = if (pick is ChartPick.Across) width / share else min(width, LiteSpace.S8.roundToPx())
        val down = when (pick) {
            ChartPick.Across -> height
            ChartPick.Down -> height / share
            else -> LiteSpace.S8.roundToPx()
        }
        val placed = items.map { it.measure(Constraints.fixed(if (pick is ChartPick.Down) width else across, down)) }
        layout(width, height) {
            placed.forEachIndexed { i, it ->
                val x = (points[i].x * width - it.width / 2f).roundToInt().coerceIn(0, max(0, width - it.width))
                val y = (points[i].y * height - it.height / 2f).roundToInt().coerceIn(0, max(0, height - it.height))
                it.place(x, y)
            }
        }
    }
}

@Composable
private fun ChartTooltip(point: ChartPoint, modifier: Modifier) {
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LiteRadius.Md)
    Layout(
        {
            Column(
                Modifier.shadow(LiteSpace.S1, shape).background(colors.bg, shape).border(LiteBorder.Default, colors.line, shape)
                    .padding(horizontal = 10.dp, vertical = LiteSpace.S2),
            ) {
                Small(point.label)
                for (row in point.rows) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                        if (row.color != null) Box(Modifier.size(10.dp, 2.dp).background(row.color, CircleShape))
                        Text(row.value, color = colors.fg, fontWeight = FontWeight.SemiBold, style = MaterialTheme.typography.bodySmall.numbers())
                        if (row.label != null) Small(row.label)
                    }
                }
            }
        },
        modifier.hidden(),
    ) { items, constraints ->
        val box = items[0].measure(Constraints(maxWidth = 220.dp.roundToPx()))
        val gap = LiteSpace.S3.roundToPx()
        layout(constraints.maxWidth, constraints.maxHeight) {
            val x = point.x * constraints.maxWidth - box.width * (if (point.x < 0.3f) 0f else if (point.x > 0.7f) 1f else 0.5f)
            val y = point.y * constraints.maxHeight
            box.place(x.roundToInt(), (if (point.y < 0.12f) y + gap else y - gap - box.height).roundToInt())
        }
    }
}

internal class AxisLabel(val at: Float, val text: String)

/**
 * A plot with numbers on the left and labels under it. [thin] leaves out labels that do not fit, for points in time; names get cut
 * short instead. Time and numbers run from left to right in every language.
 */
@Composable
internal fun ChartAxes(
    title: String,
    ticks: List<Double>,
    tickText: (Double) -> String,
    across: List<AxisLabel>,
    points: List<ChartPoint>,
    height: Dp,
    pick: ChartPick = ChartPick.Across,
    thin: Boolean = false,
    draw: DrawScope.(active: Int?) -> Unit,
) {
    val colors = LiteTheme.colors
    val measurer = rememberTextMeasurer()
    val style = MaterialTheme.typography.bodySmall.numbers().copy(color = colors.fgMuted)
    val numbers = ticks.map { measurer.measure(tickText(it), style, maxLines = 1) }
    val density = LocalDensity.current
    val gutter = with(density) { numbers.maxOf { it.size.width }.toDp() }
    val line = with(density) { numbers.maxOf { it.size.height }.toDp() }

    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
        Row(Modifier.fillMaxWidth().padding(top = 6.dp), Arrangement.spacedBy(LiteSpace.S3)) {
            Box(
                Modifier.size(gutter, height).drawBehind {
                    numbers.forEachIndexed { i, text ->
                        val y = size.height * (1 - i / max(1, ticks.lastIndex).toFloat())
                        drawText(text, topLeft = Offset(size.width - text.size.width, y - text.size.height / 2f))
                    }
                },
            )
            Column(Modifier.weight(1f), Arrangement.spacedBy(LiteSpace.S2)) {
                ChartPlot(title, points, pick, Modifier.fillMaxWidth().height(height)) { active ->
                    ticks.forEach { tick ->
                        val y = size.height * (1 - part(tick, ticks.first(), ticks.last()))
                        drawLine(if (tick == 0.0) colors.lineStrong else colors.line, Offset(0f, y), Offset(size.width, y), LiteBorder.Default.toPx())
                    }
                    draw(active)
                }
                Box(Modifier.fillMaxWidth().height(line).drawBehind { drawAxisLabels(across, measurer, style, thin) })
            }
        }
    }
}

private fun DrawScope.drawAxisLabels(across: List<AxisLabel>, measurer: TextMeasurer, style: TextStyle, thin: Boolean) {
    if (across.isEmpty()) return
    var every = ceil(across.size / 7.0).toInt()
    val widest = across.maxOf { measurer.measure(it.text, style).size.width } + LiteSpace.S2.toPx()
    val one = size.width / across.size
    while (thin && every < across.size && one * every < widest) every++
    val room = (one * every).toInt().coerceAtLeast(1)
    for (i in across.indices step every) {
        val label = across[i]
        val text = measurer.measure(label.text, style, TextOverflow.Ellipsis, maxLines = 1, constraints = Constraints(maxWidth = room))
        val x = label.at * size.width - text.size.width / 2f
        drawText(text, topLeft = Offset(x.coerceIn(0f, max(0f, size.width - text.size.width)), 0f))
    }
}

/** The column behind the active place. */
internal fun DrawScope.drawBand(active: Int?, count: Int, color: Color) {
    if (active == null) return
    drawRoundRect(color, Offset(size.width * active / count, 0f), Size(size.width / count, size.height), CornerRadius(LiteRadius.Sm.toPx()))
}

/** A bar from the values at [from] to [to], both parts of the height counted from the bottom. Only the end at [to] is round. */
internal fun DrawScope.drawBar(center: Float, width: Float, from: Float, to: Float, color: Color, round: Boolean = true) {
    val (start, end) = size.height * (1 - from) to size.height * (1 - to)
    if (start == end) return
    val radius = if (round) CornerRadius(min(LiteRadius.Sm.toPx(), min(width / 2, abs(end - start)))) else CornerRadius.Zero
    val up = end < start
    val rect = Rect(center - width / 2, min(start, end), center + width / 2, max(start, end))
    val none = CornerRadius.Zero
    val shape = RoundRect(rect, if (up) radius else none, if (up) radius else none, if (up) none else radius, if (up) none else radius)
    drawPath(Path().apply { addRoundRect(shape) }, color)
}

internal fun path(points: List<Offset>, close: Boolean = false): Path = Path().apply {
    points.forEachIndexed { i, it -> if (i == 0) moveTo(it.x, it.y) else lineTo(it.x, it.y) }
    if (close) close()
}

internal fun DrawScope.drawTrend(points: List<Offset>, color: Color, width: Dp = 2.dp, close: Boolean = false) {
    drawPath(path(points, close), color, style = Stroke(width.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
}

/** A dot with a ring in the color of the card, so it stands out on lines. */
internal fun DrawScope.drawDot(center: Offset, color: Color, ring: Color, size: Dp = LiteSpace.S2) {
    drawCircle(ring, size.toPx() / 2 + LiteBorder.Strong.toPx(), center)
    drawCircle(color, size.toPx() / 2, center)
}

/** How much a mark shows while another one is active. */
internal fun dim(active: Int?, index: Int): Float = if (active != null && active != index) 0.4f else 1f
