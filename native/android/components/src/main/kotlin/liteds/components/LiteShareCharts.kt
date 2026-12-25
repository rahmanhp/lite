package liteds.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min
import liteds.tokens.LiteBorder
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

// MARK: Donut and rings

/** The part of a full turn, from the top, at which [place] lies. */
private fun turn(place: Offset, center: Offset): Float {
    val turn = atan2(place.x - center.x, center.y - place.y) / (2 * PI).toFloat()
    return if (turn < 0) turn + 1 else turn
}

/** An arc from [start] for [share] of a full turn. */
private fun DrawScope.drawRing(color: Color, radius: Float, start: Float, share: Float, width: Float, cap: StrokeCap = StrokeCap.Butt, alpha: Float = 1f) {
    drawArc(
        color, start * 360 - 90, share * 360, useCenter = false, topLeft = center - Offset(radius, radius), size = Size(radius * 2, radius * 2),
        alpha = alpha, style = Stroke(width, cap = cap),
    )
}

/**
 * The parts of one whole, with the total in the middle and every part named beside it. Keep it to five parts and combine the rest
 * into "Other".
 *
 * @param centerLabel the words under the total in the middle. Null says "Total".
 */
@Composable
public fun LiteDonutChart(
    title: String,
    data: List<LiteChartItem>,
    modifier: Modifier = Modifier,
    description: String? = null,
    centerLabel: String? = null,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val (write, percent) = format.writer() to LiteChartFormat.Percent.writer()
    val colors = chartColors()
    val total = data.sumOf { it.value }
    fun share(value: Double) = if (total == 0.0) 0.0 else value / total
    val starts = data.runningFold(0.0) { sum, part -> sum + share(part.value) }.map { it.toFloat() }
    val points = data.mapIndexed { i, part ->
        val place = polar(Offset(0.5f, 0.5f), 0.42f, (starts[i] + starts[i + 1]) / 2)
        ChartPoint(place.x, place.y, part.label, listOf(ChartRow(write(part.value), percent(share(part.value)))))
    }
    val table = ChartTable(listOf(words.name, words.value, "%"), data.map { it.label to listOf(write(it.value), percent(share(it.value))) })
    val pick = ChartPick.Mark { place, size ->
        val away = (place - Offset(size.width / 2, size.height / 2)).getDistance() / size.width
        val at = turn(place, Offset(size.width / 2, size.height / 2))
        if (away in 0.28f..0.54f) data.indices.firstOrNull { at >= starts[it] && at < starts[it + 1] } else null
    }

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        ChartWithLegend(data.mapIndexed { i, part -> LegendItem(part.label, colors.of(i), percent(share(part.value))) }) {
            ChartPlot(
                title, points, pick, Modifier.size(160.dp),
                content = {
                    Column(Modifier.align(Alignment.Center), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(write(total), color = LiteTheme.colors.fg, style = MaterialTheme.typography.titleLarge.numbers())
                        Small(centerLabel ?: words.total)
                    }
                },
            ) { active ->
                data.indices.forEach { i ->
                    val gap = if (starts[i + 1] - starts[i] < 1) 0.0057f else 0f
                    drawRing(colors.of(i), size.width * 0.42f, starts[i], max(0f, starts[i + 1] - starts[i] - gap), size.width * 0.12f, alpha = dim(active, i))
                }
            }
        }
    }
}

/**
 * A few values against the same whole, each as its own ring. Keep it to four, the first one is outside.
 *
 * @param max the value of a full ring.
 */
@Composable
public fun LiteRadialChart(
    title: String,
    data: List<LiteChartItem>,
    modifier: Modifier = Modifier,
    description: String? = null,
    max: Double = 100.0,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val colors = chartColors()
    fun radius(i: Int) = 0.45f - i * 0.11f
    fun share(i: Int) = part(data[i].value, 0.0, max).coerceIn(0f, 1f)
    val points = data.mapIndexed { i, ring ->
        val place = polar(Offset(0.5f, 0.5f), radius(i), share(i))
        ChartPoint(place.x, place.y, ring.label, listOf(ChartRow(write(ring.value))))
    }
    val pick = ChartPick.Mark { place, size ->
        val away = (place - Offset(size.width / 2, size.height / 2)).getDistance() / size.width
        data.indices.firstOrNull { abs(radius(it) - away) <= 0.055f }
    }
    val table = ChartTable(listOf(words.name, words.value), data.map { it.label to listOf(write(it.value)) })

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        ChartWithLegend(data.mapIndexed { i, ring -> LegendItem(ring.label, colors.of(i), write(ring.value)) }) {
            ChartPlot(title, points, pick, Modifier.size(160.dp)) { active ->
                data.indices.forEach { i ->
                    val (radius, width) = size.width * radius(i) to size.width * 0.07f
                    drawRing(colors.of(i), radius, 0f, 1f, width, alpha = 0.15f * dim(active, i))
                    if (share(i) > 0) drawRing(colors.of(i), radius, 0f, share(i), width, StrokeCap.Round, dim(active, i))
                }
            }
        }
    }
}

// MARK: Radar

/**
 * A few things scored on the same measures, to compare the shape of each. Keep it to three series and at least three measures.
 *
 * @param max the value at the edge. Null takes a round number above the highest value.
 */
@Composable
public fun LiteRadarChart(
    title: String,
    series: List<String>,
    data: List<LiteChartValues>,
    modifier: Modifier = Modifier,
    description: String? = null,
    max: Double? = null,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val colors = chartColors()
    val theme = LiteTheme.colors
    val measurer = rememberTextMeasurer()
    val style = MaterialTheme.typography.bodySmall
    val top = max ?: ticksFor(data.flatMap { it.values }).last()
    fun value(i: Int, s: Int) = data[i].values.getOrElse(s) { 0.0 }
    fun at(i: Int, value: Double) = polar(Offset(0.5f, 0.5f), 0.4f * part(value, 0.0, top).coerceIn(0f, 1f), i / data.size.toFloat())
    val points = data.mapIndexed { i, row ->
        val place = at(i, row.values.maxOrNull() ?: 0.0)
        ChartPoint(place.x, place.y, row.label, series.mapIndexed { s, name -> ChartRow(write(value(i, s)), name.takeIf { series.size > 1 }, colors.of(s)) })
    }
    val pick = ChartPick.Mark { place, size ->
        // The measure whose direction is the nearest.
        val at = turn(place, Offset(size.width / 2, size.height / 2)) * data.size
        if (data.isEmpty()) null else (at + 0.5f).toInt() % data.size
    }
    val table = ChartTable(listOf(words.name) + series, data.mapIndexed { i, row -> row.label to series.indices.map { write(value(i, it)) } })

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        ChartPlot(title, points, pick, Modifier.align(Alignment.CenterHorizontally).widthIn(max = 260.dp).fillMaxWidth().aspectRatio(1f)) { active ->
            val line = LiteBorder.Default.toPx()
            fun place(i: Int, value: Double) = at(i, value).let { Offset(it.x * size.width, it.y * size.height) }
            for (ring in 1..4) drawPath(path(data.indices.map { place(it, top * ring / 4) }, close = true), theme.line, style = Stroke(line))
            for (i in data.indices) drawLine(if (active == i) theme.fgMuted else theme.line, center, place(i, top), line)
            for (s in series.indices) {
                val shape = data.indices.map { place(it, value(it, s)) }
                drawPath(path(shape, close = true), colors.of(s), alpha = 0.1f)
                drawTrend(shape, colors.of(s), close = true)
            }
            data.forEachIndexed { i, row ->
                val text = measurer.measure(row.label, style.copy(color = if (active == i) theme.fg else theme.fgMuted), maxLines = 1)
                val corner = polar(center, size.width * 0.44f, i / data.size.toFloat())
                val side = (corner.x - center.x) / size.width
                val left = corner.x - text.size.width * (if (side > 0.05f) 0f else if (side < -0.05f) 1f else 0.5f)
                val up = if (corner.y < size.height * 0.3f) 0.8f else if (corner.y > size.height * 0.7f) 0.1f else 0.5f
                drawText(text, topLeft = Offset(left, corner.y - text.size.height * up))
            }
            if (active != null) for (s in series.indices) drawDot(place(active, value(active, s)), colors.of(s), theme.bg)
        }
        if (series.size > 1) ChartLegend(series.mapIndexed { s, name -> LegendItem(name, colors.of(s)) }, center = true)
    }
}

// MARK: Gauge

/** A stretch of a [LiteGaugeChart]. It ends at [to] and starts where the one before it ends. [label] says what it means, such as "Good". */
@Immutable
public class LiteGaugeZone(public val to: Double, public val tone: LiteChartTone, public val label: String)

/** The zone that [value] is in. */
internal fun zone(value: Double, zones: List<LiteGaugeZone>): LiteGaugeZone? = zones.firstOrNull { value <= it.to } ?: zones.lastOrNull()

/**
 * One value between its lowest and highest, with zones that say if it is good.
 *
 * @param zones from low to high. The arc takes the color of the zone the value is in, and its label is written below.
 */
@Composable
public fun LiteGaugeChart(
    title: String,
    value: Double,
    modifier: Modifier = Modifier,
    description: String? = null,
    min: Double = 0.0,
    max: Double = 100.0,
    zones: List<LiteGaugeZone> = emptyList(),
    format: LiteChartFormat = LiteChartFormat.Number,
) {
    val write = format.writer()
    val zone = zone(value, zones)
    val color = (zone?.tone ?: LiteChartTone.Primary).color()
    val (bg, muted) = LiteTheme.colors.bg to LiteTheme.colors.muted
    fun place(value: Double) = part(value, min, max).coerceIn(0f, 1f)

    ChartCard(title, description, null, modifier) {
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
            Column(
                Modifier.align(Alignment.CenterHorizontally).widthIn(max = 220.dp).fillMaxWidth().clearAndSetSemantics {
                    contentDescription = title
                    stateDescription = listOfNotNull(write(value), zone?.label).joinToString(", ")
                    if (max > min) progressBarRangeInfo = ProgressBarRangeInfo(value.coerceIn(min, max).toFloat(), min.toFloat()..max.toFloat())
                },
                Arrangement.spacedBy(LiteSpace.S1),
            ) {
                Box(
                    Modifier.fillMaxWidth().aspectRatio(100 / 54f).drawBehind {
                        val center = Offset(size.width / 2, size.width / 2)
                        val radius = size.width * 0.44f
                        val stroke = Stroke(size.width * 0.08f, cap = StrokeCap.Round)
                        val (corner, box) = center - Offset(radius, radius) to Size(radius * 2, radius * 2)
                        drawArc(muted, 180f, 180f, false, corner, box, style = stroke)
                        if (place(value) > 0) drawArc(color, 180f, 180f * place(value), false, corner, box, style = stroke)
                        for (end in zones.dropLast(1)) {
                            val turn = place(end.to) / 2 - 0.25f
                            drawLine(bg, polar(center, size.width * 0.4f, turn), polar(center, size.width * 0.48f, turn), size.width * 0.0125f)
                        }
                    },
                    Alignment.BottomCenter,
                ) {
                    Text(write(value), color = LiteTheme.colors.fg, style = MaterialTheme.typography.headlineMedium.numbers())
                }
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Small(write(min))
                    if (zone != null) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Dot(color)
                            Small(zone.label, color = LiteTheme.colors.fg, weight = FontWeight.Medium)
                        }
                    }
                    Small(write(max))
                }
            }
        }
    }
}

// MARK: Funnel

/** How many people are left at every step, and where most of them stop. The largest step comes first. */
@Composable
public fun LiteFunnelChart(
    title: String,
    data: List<LiteChartItem>,
    modifier: Modifier = Modifier,
    description: String? = null,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val (write, percent) = format.writer() to LiteChartFormat.Percent.writer()
    val color = chartColors().first()
    val first = data.firstOrNull()?.value?.takeIf { it > 0 } ?: 1.0
    fun ofPrevious(i: Int) = if (i > 0 && data[i - 1].value > 0) percent(data[i].value / data[i - 1].value) else "–"
    val points = data.mapIndexed { i, step ->
        ChartPoint(
            0.5f, (i + 0.5f) / data.size, step.label,
            listOfNotNull(ChartRow(write(step.value)), ChartRow(percent(step.value / first), words.ofAll), ChartRow(ofPrevious(i), words.ofPrevious).takeIf { i > 0 }),
        )
    }
    val table = ChartTable(
        listOf(words.name, words.value, "% ${words.ofAll}", "% ${words.ofPrevious}"),
        data.mapIndexed { i, step -> step.label to listOf(write(step.value), percent(step.value / first), ofPrevious(i)) },
    )

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        ChartPlot(
            title, points, ChartPick.Down, Modifier.fillMaxWidth(),
            content = { active ->
                Column(Modifier.hidden(), Arrangement.spacedBy(2.dp)) {
                    data.forEachIndexed { i, step ->
                        val next = data.getOrElse(i + 1) { step }.value
                        Row(Modifier.fillMaxWidth().height(44.dp).alpha(dim(active, i)), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
                            Small(step.label, Modifier.weight(1f), lines = 2)
                            Spacer(
                                Modifier.weight(2f).fillMaxHeight().drawBehind {
                                    val (top, bottom) = (size.width * step.value / first / 2).toFloat() to (size.width * next / first / 2).toFloat()
                                    val shape = listOf(Offset(-top, 0f), Offset(top, 0f), Offset(bottom, size.height), Offset(-bottom, size.height))
                                    drawPath(path(shape.map { it + Offset(size.width / 2, 0f) }, close = true), color)
                                },
                            )
                            Column(Modifier.weight(1f), horizontalAlignment = Alignment.End) {
                                Small(write(step.value), color = LiteTheme.colors.fg, weight = FontWeight.SemiBold, lines = 1)
                                Small(percent(step.value / first), lines = 1)
                            }
                        }
                    }
                }
            },
        )
    }
}

// MARK: Bullet

/**
 * One row of a [LiteBulletChart].
 *
 * @param max the end of the row. Null takes the highest of the value, the target and the ranges.
 * @param ranges the ends of the shaded ranges behind the bar, from low to high, such as poor and fair.
 */
@Immutable
public class LiteBulletItem(
    public val label: String,
    public val value: Double,
    public val target: Double? = null,
    public val max: Double? = null,
    public val ranges: List<Double> = emptyList(),
) {
    internal val end: Double get() = max ?: (ranges + listOfNotNull(value, target)).max()

    /** The shaded ranges with the rest of the row as the last one. */
    internal val ends: List<Double> get() = ranges.filter { it < end } + end
}

/** A value against its target in one thin row, with ranges behind it, for a list of goals. */
@Composable
public fun LiteBulletChart(
    title: String,
    data: List<LiteBulletItem>,
    modifier: Modifier = Modifier,
    description: String? = null,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val color = chartColors().first()
    val theme = LiteTheme.colors
    // The darkest shade is for the lowest range.
    val shades = listOf(theme.lineStrong, theme.line, theme.muted)
    fun at(row: LiteBulletItem, value: Double) = part(value, 0.0, row.end).coerceIn(0f, 1f)
    val points = data.mapIndexed { i, row ->
        ChartPoint(
            at(row, row.value), (i + 0.5f) / data.size, row.label,
            listOfNotNull(ChartRow(write(row.value), color = color), row.target?.let { ChartRow(write(it), words.target) }),
        )
    }
    val table = ChartTable(listOf(words.name, words.value, words.target), data.map { it.label to listOf(write(it.value), it.target?.let(write) ?: "–") })

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
            ChartPlot(
                title, points, ChartPick.Down, Modifier.fillMaxWidth(),
                content = {
                    Column(Modifier.hidden(), Arrangement.spacedBy(LiteSpace.S4)) {
                        for (row in data) BulletRow(row, write(row.value), shades, color) { at(row, it) }
                    }
                },
            )
        }
        Row(Modifier.hidden(), Arrangement.spacedBy(6.dp), Alignment.CenterVertically) {
            Box(Modifier.size(LiteBorder.Strong, LiteSpace.S3).drawBehind { drawRect(theme.fg) })
            Small(words.target)
        }
    }
}

@Composable
private fun BulletRow(row: LiteBulletItem, value: String, shades: List<Color>, color: Color, at: (Double) -> Float) {
    val fg = LiteTheme.colors.fg
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S3)) {
            Small(row.label, Modifier.weight(1f))
            Small(value, color = fg, weight = FontWeight.SemiBold)
        }
        Spacer(
            Modifier.fillMaxWidth().height(LiteSpace.S5).drawBehind {
                val radius = CornerRadius(LiteRadius.Sm.toPx())
                // The widest range first, so the shorter ones lie on top of it.
                row.ends.withIndex().reversed().forEach { (i, end) ->
                    drawRoundRect(shades[max(0, shades.size - row.ends.size + i)], size = Size(size.width * at(end), size.height), cornerRadius = radius)
                }
                val height = LiteSpace.S2.toPx()
                val bar = Rect(Offset(0f, (size.height - height) / 2), Size(size.width * at(row.value), height))
                drawPath(
                    Path().apply { addRoundRect(RoundRect(bar, topRight = radius, bottomRight = radius)) }, color,
                )
                if (row.target != null) {
                    val width = LiteBorder.Strong.toPx()
                    val x = (size.width * at(row.target)).coerceIn(width / 2, size.width - width / 2)
                    drawLine(fg, Offset(x, 2.dp.toPx()), Offset(x, size.height - 2.dp.toPx()), width, StrokeCap.Round)
                }
            },
        )
    }
}

// MARK: Heatmap

/** One row of a [LiteHeatmap]: a value for every column. Null leaves the cell empty. */
@Immutable
public class LiteHeatmapRow(public val label: String, public val values: List<Double?>) {
    public constructor(label: String, vararg values: Number?) : this(label, values.map { it?.toDouble() })
}

private val HeatSteps = listOf(0.1f, 0.25f, 0.45f, 0.6f, 1f)

/** Which of the five steps of color [value] gets. */
internal fun heatStep(value: Double, low: Double, high: Double): Int = min(HeatSteps.lastIndex, (part(value, low, high) * HeatSteps.size).toInt())

/**
 * A grid where a darker cell is a higher number, to find busy hours or how groups come back over time.
 *
 * @param columns the names across the top, such as hours.
 * @param showValues writes the number in every cell. Use it with a few columns only.
 */
@Composable
public fun LiteHeatmap(
    title: String,
    columns: List<String>,
    rows: List<LiteHeatmapRow>,
    modifier: Modifier = Modifier,
    description: String? = null,
    showValues: Boolean = false,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val theme = LiteTheme.colors
    val measurer = rememberTextMeasurer()
    val style = MaterialTheme.typography.bodySmall.numbers()
    val values = rows.flatMap { it.values.filterNotNull() }
    val (low, high) = (values.minOrNull() ?: 0.0) to (values.maxOrNull() ?: 0.0)
    val cells = rows.flatMapIndexed { r, row -> columns.indices.mapNotNull { c -> row.values.getOrNull(c)?.let { Triple(r, c, it) } } }
    val points = cells.map { (r, c, value) ->
        ChartPoint((c + 0.5f) / columns.size, (r + 0.5f) / rows.size, "${rows[r].label}, ${columns[c]}", listOf(ChartRow(write(value))))
    }
    val pick = ChartPick.Mark { place, size ->
        val (r, c) = (place.y / size.height * rows.size).toInt() to (place.x / size.width * columns.size).toInt()
        cells.indexOfFirst { it.first == r && it.second == c }.takeIf { it >= 0 }
    }
    val table = ChartTable(listOf(words.name) + columns, rows.map { row -> row.label to columns.indices.map { c -> row.values.getOrNull(c)?.let(write) ?: "–" } })
    val height = if (showValues) LiteSpace.S8 else LiteSpace.S6

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                Column(Modifier.hidden()) {
                    Small(" ", Modifier.padding(bottom = 6.dp))
                    for (row in rows) Box(Modifier.height(height), Alignment.CenterStart) { Small(row.label, Modifier.widthIn(max = LiteSpace.S24), lines = 1) }
                }
                Column(Modifier.weight(1f)) {
                    Box(Modifier.fillMaxWidth().padding(bottom = 6.dp)) {
                        Small(" ", Modifier.hidden())
                        Spacer(Modifier.matchParentSize().drawBehind { drawColumnNames(columns) { text, room -> measurer.measure(text, style.copy(color = theme.fgMuted), TextOverflow.Ellipsis, maxLines = 1, constraints = Constraints(maxWidth = room)) } })
                    }
                    ChartPlot(title, points, pick, Modifier.fillMaxWidth().height(height * rows.size), columns.size) { active ->
                        val gap = 1.dp.toPx()
                        val cell = Size(size.width / columns.size, size.height / max(1, rows.size))
                        val radius = CornerRadius(LiteRadius.Sm.toPx())
                        cells.forEachIndexed { i, (r, c, value) ->
                            val corner = Offset(c * cell.width + gap, r * cell.height + gap)
                            val inner = Size(cell.width - gap * 2, cell.height - gap * 2)
                            val step = heatStep(value, low, high)
                            drawRoundRect(theme.primary, corner, inner, radius, alpha = HeatSteps[step])
                            if (i == active) drawRoundRect(theme.fg, corner, inner, radius, Stroke(LiteBorder.Strong.toPx()))
                            if (showValues) {
                                val text = measurer.measure(write(value), style.copy(color = if (step == HeatSteps.lastIndex) theme.primaryFg else theme.fg), maxLines = 1)
                                drawText(text, topLeft = corner + Offset((inner.width - text.size.width) / 2, (inner.height - text.size.height) / 2))
                            }
                        }
                    }
                }
            }
        }
        Row(Modifier.align(Alignment.End).hidden(), Arrangement.spacedBy(LiteSpace.S1), Alignment.CenterVertically) {
            Small(words.less)
            for (step in HeatSteps) Spacer(Modifier.size(LiteSpace.S3).drawBehind { drawRoundRect(theme.primary, alpha = step, cornerRadius = CornerRadius(2.dp.toPx())) })
            Small(words.more)
        }
    }
}

/** The names over their columns. Only every second or third one when they do not all fit. */
private fun DrawScope.drawColumnNames(columns: List<String>, measure: (String, Int) -> TextLayoutResult) {
    if (columns.isEmpty()) return
    val one = size.width / columns.size
    val widest = columns.maxOf { measure(it, size.width.toInt()).size.width } + LiteSpace.S1.toPx()
    val every = min(columns.size, max(1, ceil(widest / one).toInt()))
    for (c in columns.indices step every) {
        val text = measure(columns[c], (one * every).toInt())
        drawText(text, topLeft = Offset(max(0f, (c + 0.5f) * one - text.size.width / 2f), 0f))
    }
}

// MARK: Treemap

/** Lays [values], the largest first, out in rows that keep each tile close to a square, in a box of [width] by [height]. */
internal fun treemap(values: List<Double>, width: Float, height: Float): List<Rect> {
    val total = values.sum()
    if (total <= 0 || width <= 0 || height <= 0) return emptyList()
    val sizes = values.map { (it / total * width * height).toFloat() }
    val tiles = mutableListOf<Rect>()
    var box = Rect(0f, 0f, width, height)
    while (tiles.size < sizes.size) {
        val rest = sizes.drop(tiles.size)
        val side = max(min(box.width, box.height), 1e-3f)
        // The least square tile when the first items share the short side.
        fun worst(count: Int): Float {
            val row = rest.take(count)
            val depth = row.sum() / side
            return row.maxOf { max(depth * depth / it, it / (depth * depth)) }
        }
        var count = 1
        while (count < rest.size && worst(count + 1) <= worst(count)) count++
        val depth = rest.take(count).sum() / side
        var along = 0f
        val wide = box.width >= box.height
        for (size in rest.take(count)) {
            val length = size / depth
            tiles += Rect(if (wide) box.topLeft + Offset(0f, along) else box.topLeft + Offset(along, 0f), if (wide) Size(depth, length) else Size(length, depth))
            along += length
        }
        box = if (wide) box.copy(left = box.left + depth) else box.copy(top = box.top + depth)
    }
    return tiles
}

/** Many parts of one whole as tiles, the largest first, when a donut would have too many. */
@Composable
public fun LiteTreemap(
    title: String,
    data: List<LiteChartItem>,
    modifier: Modifier = Modifier,
    description: String? = null,
    height: Dp = 220.dp,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val (write, percent) = format.writer() to LiteChartFormat.percent(1).writer()
    val theme = LiteTheme.colors
    val measurer = rememberTextMeasurer()
    val style = MaterialTheme.typography.bodySmall.copy(color = theme.primaryFg)
    val items = data.filter { it.value > 0 }.sortedByDescending { it.value }
    val total = items.sumOf { it.value }
    val table = ChartTable(listOf(words.name, words.value, "%"), items.map { it.label to listOf(write(it.value), percent(it.value / total)) })

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        BoxWithConstraints(Modifier.fillMaxWidth().height(height)) {
            // The tiles are laid out for the real size, so they stay close to squares on every screen.
            val (width, tall) = constraints.maxWidth.toFloat() to constraints.maxHeight.toFloat()
            val tiles = treemap(items.map { it.value }, width, tall)
            val points = tiles.mapIndexed { i, tile ->
                ChartPoint(tile.center.x / width, tile.center.y / tall, items[i].label, listOf(ChartRow(write(items[i].value), percent(items[i].value / total))))
            }
            ChartPlot(title, points, ChartPick.Mark { place, _ -> tiles.indexOfFirst { it.contains(place) }.takeIf { it >= 0 } }, Modifier.matchParentSize()) { active ->
                val gap = 1.dp.toPx()
                tiles.forEachIndexed { i, tile ->
                    val inner = tile.deflate(gap)
                    if (inner.width <= 0 || inner.height <= 0) return@forEachIndexed
                    drawRoundRect(theme.primary, inner.topLeft, inner.size, CornerRadius(LiteRadius.Sm.toPx()), alpha = dim(active, i))
                    // A tile too small for its words stays empty: a tap and the table say what it is.
                    val pad = LiteSpace.S2.toPx()
                    val name = measurer.measure(items[i].label, style.copy(fontWeight = FontWeight.Medium), maxLines = 1)
                    val share = measurer.measure(percent(items[i].value / total), style.numbers(), maxLines = 1)
                    val fits = name.size.width + pad * 2 <= inner.width && name.size.height + pad <= inner.height
                    if (fits) drawText(name, topLeft = inner.topLeft + Offset(pad, pad * 0.75f), alpha = dim(active, i))
                    if (fits && share.size.width + pad * 2 <= inner.width && name.size.height + share.size.height + pad <= inner.height) {
                        drawText(share, topLeft = inner.topLeft + Offset(pad, pad * 0.75f + name.size.height), alpha = dim(active, i))
                    }
                }
            }
        }
    }
}

// MARK: Sankey

/** An amount that goes [from] one block [to] another. */
@Immutable
public class LiteChartFlow(public val from: String, public val to: String, public val value: Double)

internal class SankeyNode(val name: String, val value: Double, val x: Float, val y: Float, val height: Float, val last: Boolean)

internal class SankeyFlow(val flow: LiteChartFlow, val x1: Float, val y1: Float, val x2: Float, val y2: Float, val height: Float)

/** The width of a block and the space between two, as parts of the plot. */
private const val NodeWidth = 0.025f
private const val NodeGap = 0.07f

internal fun sankey(flows: List<LiteChartFlow>): Pair<List<SankeyNode>, List<SankeyFlow>> {
    if (flows.isEmpty()) return emptyList<SankeyNode>() to emptyList()
    val names = flows.flatMap { listOf(it.from, it.to) }.distinct()
    val depth = names.associateWithTo(mutableMapOf()) { 0 }
    // Each pass moves targets one column past their sources; a loop in the data can't go on for ever.
    repeat(names.size) {
        for (flow in flows) if (flow.from != flow.to) depth[flow.to] = min(names.size - 1, max(depth.getValue(flow.to), depth.getValue(flow.from) + 1))
    }
    val columns = depth.values.distinct().sorted().map { column -> names.filter { depth[it] == column } }
    fun size(name: String) = max(flows.filter { it.from == name }.sumOf { it.value }, flows.filter { it.to == name }.sumOf { it.value })
    val scale = columns.minOf { column -> (1 - NodeGap * (column.size - 1)) / (column.sumOf(::size).takeIf { it > 0 } ?: 1.0) }.toFloat()

    val nodes = columns.flatMapIndexed { c, column ->
        var y = (1 - (column.sumOf(::size) * scale).toFloat() - NodeGap * (column.size - 1)) / 2
        column.map { name ->
            val height = (size(name) * scale).toFloat()
            val x = if (columns.size > 1) c / (columns.size - 1f) * (1 - NodeWidth) else 0f
            SankeyNode(name, size(name), x, y, height, c > 0 && c == columns.lastIndex).also { y += height + NodeGap }
        }
    }
    val place = nodes.withIndex().associate { it.value.name to it.index }
    // Flows leave and arrive in the order of the blocks at their other end, so they cross as little as possible.
    fun offset(flow: LiteChartFlow, own: (LiteChartFlow) -> String, other: (LiteChartFlow) -> String): Float {
        val before = flows.filter { own(it) == own(flow) }.sortedBy { place.getValue(other(it)) }.takeWhile { it !== flow }
        return nodes[place.getValue(own(flow))].y + (before.sumOf { it.value } * scale).toFloat()
    }
    return nodes to flows.map { flow ->
        SankeyFlow(
            flow, nodes[place.getValue(flow.from)].x + NodeWidth, offset(flow, { it.from }, { it.to }),
            nodes[place.getValue(flow.to)].x, offset(flow, { it.to }, { it.from }), (flow.value * scale).toFloat(),
        )
    }
}

/**
 * How an amount splits and joins on its way, such as from traffic source to page to result.
 *
 * @param flows every name used in them becomes a block.
 */
@Composable
public fun LiteSankeyChart(
    title: String,
    flows: List<LiteChartFlow>,
    modifier: Modifier = Modifier,
    description: String? = null,
    height: Dp = 240.dp,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val color = chartColors().first()
    val measurer = rememberTextMeasurer()
    val style = MaterialTheme.typography.bodySmall.copy(color = LiteTheme.colors.fg, fontWeight = FontWeight.Medium)
    val (nodes, links) = sankey(flows)
    fun name(flow: LiteChartFlow) = "${flow.from} → ${flow.to}"
    val points = nodes.map { ChartPoint(it.x + NodeWidth / 2, it.y + it.height / 2, it.name, listOf(ChartRow(write(it.value)))) } +
        links.map { ChartPoint((it.x1 + it.x2) / 2, (it.y1 + it.y2 + it.height) / 2, name(it.flow), listOf(ChartRow(write(it.flow.value)))) }
    val pick = ChartPick.Mark { place, size ->
        val (x, y) = place.x / size.width to place.y / size.height
        // Blocks are thin, so they are easier to hit than they look.
        val node = nodes.indexOfFirst { x in it.x - 0.02f..it.x + NodeWidth + 0.02f && y in it.y..it.y + it.height }
        val flow = links.indexOfLast { link ->
            val way = (x - link.x1) / (link.x2 - link.x1)
            way in 0f..1f && y - (link.y1 + (link.y2 - link.y1) * bend(way)) in 0f..link.height
        }
        if (node >= 0) node else if (flow >= 0) nodes.size + flow else null
    }
    val table = ChartTable(listOf(words.name, words.value), flows.map { name(it) to listOf(write(it.value)) })

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
            ChartPlot(title, points, pick, Modifier.fillMaxWidth().height(height)) { active ->
                links.forEachIndexed { i, link ->
                    // A block lights up its flows, a flow lights up only itself.
                    val lit = active != null && (active - nodes.size == i || nodes.getOrNull(active)?.name.let { it == link.flow.from || it == link.flow.to })
                    drawPath(ribbon(link, size), color, alpha = if (lit) 0.45f else 0.2f)
                }
                for (node in nodes) {
                    drawRoundRect(color, Offset(node.x * size.width, node.y * size.height), Size(NodeWidth * size.width, node.height * size.height), CornerRadius(2.dp.toPx()))
                    val text = measurer.measure(node.name, style, maxLines = 1)
                    val gap = 6.dp.toPx()
                    val x = if (node.last) node.x * size.width - gap - text.size.width else (node.x + NodeWidth) * size.width + gap
                    drawText(text, topLeft = Offset(x, (node.y + node.height / 2) * size.height - text.size.height / 2f))
                }
            }
        }
    }
}

/** How far down a flow is, for how far across it is: the curve of [ribbon]. */
private fun bend(way: Float): Float {
    // x(t) = 1.5t − 1.5t² + t³ and y(t) = 3t² − 2t³. A few halvings find t.
    var (low, high) = 0f to 1f
    repeat(12) {
        val t = (low + high) / 2
        if (1.5f * t - 1.5f * t * t + t * t * t < way) low = t else high = t
    }
    return 3 * low * low - 2 * low * low * low
}

private fun ribbon(link: SankeyFlow, size: Size): Path = Path().apply {
    val (x1, x2) = link.x1 * size.width to link.x2 * size.width
    val (y1, y2, height) = Triple(link.y1 * size.height, link.y2 * size.height, link.height * size.height)
    val middle = (x1 + x2) / 2
    moveTo(x1, y1)
    cubicTo(middle, y1, middle, y2, x2, y2)
    lineTo(x2, y2 + height)
    cubicTo(middle, y2 + height, middle, y1 + height, x1, y1 + height)
    close()
}
