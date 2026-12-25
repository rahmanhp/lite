package liteds.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.max
import kotlin.math.min
import liteds.tokens.LiteBorder
import liteds.tokens.LiteRadius
import liteds.tokens.LiteTheme

// MARK: Area and bars

/** Where every value starts and ends: from zero, or on top of the values before it. Values below zero stack down. */
internal fun spans(values: List<Double>, stacked: Boolean): List<Pair<Double, Double>> {
    var (up, down) = 0.0 to 0.0
    return values.map { value ->
        if (!stacked) return@map 0.0 to value
        val from = if (value < 0) down else up
        if (value < 0) down += value else up += value
        from to from + value
    }
}

private fun seriesTable(series: List<String>, data: List<LiteChartValues>, total: Boolean, words: LiteChartLabels, write: (Double) -> String) = ChartTable(
    listOf(words.name) + series + listOfNotNull(words.total.takeIf { total }),
    data.map { row -> row.label to series.indices.map { write(row.values.getOrElse(it) { 0.0 }) } + listOfNotNull(write(row.values.sum()).takeIf { total }) },
)

@Composable
private fun seriesRows(series: List<String>, row: LiteChartValues, total: Boolean, write: (Double) -> String): List<ChartRow> {
    val colors = chartColors()
    return series.mapIndexed { s, name -> ChartRow(write(row.values.getOrElse(s) { 0.0 }), name.takeIf { series.size > 1 }, colors.of(s)) } +
        listOfNotNull(ChartRow(write(row.values.sum()), LocalLiteChartLabels.current.total).takeIf { total })
}

@Composable
private fun SeriesLegend(series: List<String>) {
    val colors = chartColors()
    if (series.size > 1) ChartLegend(series.mapIndexed { s, name -> LegendItem(name, colors.of(s)) })
}

/**
 * Lines over a light fill for a trend over time.
 *
 * @param title says what the chart measures, such as "Visitors".
 * @param series the names of the series, in the order of the values.
 * @param data one place on the axis after the other.
 * @param stacked adds the series up, so the top line is the total.
 * @param showTable shows a table with the numbers under the chart.
 */
@Composable
public fun LiteAreaChart(
    title: String,
    series: List<String>,
    data: List<LiteChartValues>,
    modifier: Modifier = Modifier,
    description: String? = null,
    stacked: Boolean = false,
    height: Dp = 180.dp,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val colors = chartColors()
    val theme = LiteTheme.colors
    val total = stacked && series.size > 1
    val spans = data.map { row -> spans(series.indices.map { row.values.getOrElse(it) { 0.0 } }, stacked) }
    val ticks = ticksFor(spans.flatten().flatMap { listOf(it.first, it.second) })
    fun x(i: Int) = if (data.size > 1) i / (data.size - 1f) else 0.5f
    fun y(value: Double) = 1 - part(value, ticks.first(), ticks.last())
    val points = data.mapIndexed { i, row -> ChartPoint(x(i), y(spans[i].maxOfOrNull { it.second } ?: 0.0), row.label, seriesRows(series, row, total, write)) }

    ChartCard(title, description, seriesTable(series, data, total, words, write).takeIf { showTable }, modifier) {
        ChartAxes(title, ticks, format.axisWriter(ticks), data.mapIndexed { i, row -> AxisLabel(x(i), row.label) }, points, height, thin = true) { active ->
            fun place(i: Int, value: Double) = Offset(x(i) * size.width, y(value) * size.height)
            for (s in series.indices) {
                val top = data.indices.map { place(it, spans[it][s].second) }
                // Fills on top of each other turn muddy, so only the first series has one when they are not stacked.
                if (stacked || s == 0) {
                    val bottom = data.indices.reversed().map { place(it, spans[it][s].first) }
                    drawPath(path(top + bottom, close = true), colors.of(s), alpha = if (stacked) 0.25f else 0.1f)
                }
                drawTrend(top, colors.of(s))
            }
            if (active != null) {
                val x = x(active) * size.width
                drawLine(theme.lineStrong, Offset(x, 0f), Offset(x, size.height), LiteBorder.Default.toPx())
                for (s in series.indices) drawDot(place(active, spans[active][s].second), colors.of(s), theme.bg)
            }
        }
        SeriesLegend(series)
    }
}

/**
 * Bars to compare the values of a few places: side by side, or [stacked] to compare totals and their parts.
 *
 * @param series the names of the series, in the order of the values.
 * @param showTable shows a table with the numbers under the chart.
 */
@Composable
public fun LiteBarChart(
    title: String,
    series: List<String>,
    data: List<LiteChartValues>,
    modifier: Modifier = Modifier,
    description: String? = null,
    stacked: Boolean = false,
    height: Dp = 180.dp,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val colors = chartColors()
    val muted = LiteTheme.colors.muted
    val total = stacked && series.size > 1
    val spans = data.map { row -> spans(series.indices.map { row.values.getOrElse(it) { 0.0 } }, stacked) }
    val ticks = ticksFor(spans.flatten().flatMap { listOf(it.first, it.second) })
    fun at(value: Double) = part(value, ticks.first(), ticks.last())
    val points = data.mapIndexed { i, row ->
        ChartPoint((i + 0.5f) / data.size, 1 - at(max(0.0, spans[i].maxOfOrNull { it.second } ?: 0.0)), row.label, seriesRows(series, row, total, write))
    }

    ChartCard(title, description, seriesTable(series, data, total, words, write).takeIf { showTable }, modifier) {
        ChartAxes(title, ticks, format.axisWriter(ticks), points.map { AxisLabel(it.x, it.label) }, points, height) { active ->
            drawBand(active, data.size, muted)
            val gap = 2.dp.toPx()
            val slots = if (stacked) 1 else max(1, series.size)
            val width = min(24.dp.toPx(), (size.width / data.size * 0.75f - gap * (slots - 1)) / slots)
            spans.forEachIndexed { i, bars ->
                val start = points[i].x * size.width - (width * slots + gap * (slots - 1)) / 2 + width / 2
                val (top, bottom) = (bars.maxOfOrNull { it.second } ?: 0.0) to (bars.minOfOrNull { it.second } ?: 0.0)
                bars.forEachIndexed { s, (from, to) ->
                    // Parts of a stack keep a small gap, and only the end of the stack is round.
                    val lift = if (stacked && from != 0.0) gap / size.height * (if (to > from) 1 else -1) else 0f
                    val end = !stacked || (to > 0 && to == top) || (to < 0 && to == bottom)
                    if (from != to) drawBar(start + (if (stacked) 0f else s * (width + gap)), width, at(from) + lift, at(to), colors.of(s), end)
                }
            }
        }
        SeriesLegend(series)
    }
}

// MARK: Waterfall

/**
 * One step of a [LiteWaterfallChart]. [value] is a change, up or down. For a [total] it is left out, or it sets the balance, such as
 * the opening one.
 */
@Immutable
public class LiteWaterfallStep(public val label: String, public val value: Double? = null, public val total: Boolean = false)

/** From where to where each step goes. */
internal fun waterfall(steps: List<LiteWaterfallStep>): List<Pair<Double, Double>> {
    var balance = 0.0
    return steps.map { step ->
        val from = if (step.total) 0.0 else balance
        balance = if (step.total) step.value ?: balance else balance + (step.value ?: 0.0)
        from to balance
    }
}

/** How a number got from its start to its end, one gain or loss at a time. */
@Composable
public fun LiteWaterfallChart(
    title: String,
    data: List<LiteWaterfallStep>,
    modifier: Modifier = Modifier,
    description: String? = null,
    height: Dp = 200.dp,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val theme = LiteTheme.colors
    val first = chartColors().first()
    val steps = waterfall(data)
    val ticks = ticksFor(steps.flatMap { listOf(it.first, it.second) })
    fun at(value: Double) = part(value, ticks.first(), ticks.last())
    fun color(i: Int) = if (data[i].total) first else if (steps[i].second >= steps[i].first) theme.success else theme.danger
    fun text(i: Int): String {
        val change = steps[i].second - steps[i].first
        return if (!data[i].total && change > 0) "+" + write(change) else write(change)
    }
    val points = data.mapIndexed { i, step ->
        val (from, to) = steps[i]
        ChartPoint(
            (i + 0.5f) / data.size, 1 - at(max(from, to)), step.label,
            listOfNotNull(ChartRow(text(i), color = color(i)), ChartRow(write(to), words.balance).takeIf { !step.total }),
        )
    }
    val table = ChartTable(listOf(words.name, words.value, words.balance), data.mapIndexed { i, step -> step.label to listOf(text(i), write(steps[i].second)) })

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        ChartAxes(title, ticks, format.axisWriter(ticks), points.map { AxisLabel(it.x, it.label) }, points, height) { active ->
            drawBand(active, data.size, theme.muted)
            val width = min(24.dp.toPx(), size.width / data.size * 0.6f)
            steps.forEachIndexed { i, (from, to) ->
                val x = points[i].x * size.width
                if (i < steps.lastIndex) {
                    val y = size.height * (1 - at(to))
                    drawLine(theme.fgSubtle, Offset(x, y), Offset(points[i + 1].x * size.width, y), LiteBorder.Default.toPx())
                }
                drawBar(x, width, at(from), at(to), color(i))
            }
        }
        ChartLegend(listOf(LegendItem(words.total, first), LegendItem(words.increase, theme.success), LegendItem(words.decrease, theme.danger)))
    }
}

// MARK: Candlestick

/** The prices of one day, or of another stretch of time. */
@Immutable
public class LiteCandle(public val label: String, public val open: Double, public val high: Double, public val low: Double, public val close: Double)

/** The open, high, low and close of a price per day. Days up are hollow, days down are filled. */
@Composable
public fun LiteCandlestickChart(
    title: String,
    data: List<LiteCandle>,
    modifier: Modifier = Modifier,
    description: String? = null,
    height: Dp = 220.dp,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val theme = LiteTheme.colors
    val ticks = ticksFor(data.flatMap { listOf(it.low, it.high) }, fromZero = false)
    fun at(value: Double) = part(value, ticks.first(), ticks.last())
    val points = data.mapIndexed { i, day ->
        ChartPoint(
            (i + 0.5f) / data.size, 1 - at(day.high), day.label,
            listOf(ChartRow(write(day.open), words.open), ChartRow(write(day.high), words.high), ChartRow(write(day.low), words.low), ChartRow(write(day.close), words.close)),
        )
    }
    val table = ChartTable(
        listOf(words.name, words.open, words.high, words.low, words.close),
        data.map { it.label to listOf(it.open, it.high, it.low, it.close).map(write) },
    )

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        ChartAxes(title, ticks, format.axisWriter(ticks), points.map { AxisLabel(it.x, it.label) }, points, height, thin = true) { active ->
            drawBand(active, data.size, theme.muted)
            val line = LiteBorder.Default.toPx()
            val width = min(12.dp.toPx(), size.width / data.size * 0.6f)
            data.forEachIndexed { i, day ->
                val up = day.close >= day.open
                val color = if (up) theme.success else theme.danger
                val x = points[i].x * size.width
                fun y(value: Double) = size.height * (1 - at(value))
                drawLine(color, Offset(x, y(day.high)), Offset(x, y(day.low)), line)
                val top = Offset(x - width / 2, y(max(day.open, day.close)))
                val body = Size(width, max(2.dp.toPx(), y(min(day.open, day.close)) - top.y))
                drawRect(if (up) theme.bg else color, top, body)
                drawRect(color, top + Offset(line / 2, line / 2), Size(body.width - line, body.height - line), style = Stroke(line))
            }
        }
        ChartLegend(listOf(LegendItem(words.up, theme.success, hollow = true), LegendItem(words.down, theme.danger)))
    }
}

// MARK: Box plot

/** How the values of one group are spread. [outliers] are single values far from the rest. */
@Immutable
public class LiteBoxItem(
    public val label: String,
    public val lowest: Double,
    public val lowerQuarter: Double,
    public val median: Double,
    public val upperQuarter: Double,
    public val highest: Double,
    public val outliers: List<Double> = emptyList(),
)

/** How values are spread in each group. The box holds the middle half, the line in it is the median. */
@Composable
public fun LiteBoxPlot(
    title: String,
    data: List<LiteBoxItem>,
    modifier: Modifier = Modifier,
    description: String? = null,
    height: Dp = 220.dp,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val words = LocalLiteChartLabels.current
    val write = format.writer()
    val theme = LiteTheme.colors
    val color = chartColors().first()
    val ticks = ticksFor(data.flatMap { it.outliers + it.lowest + it.highest }, fromZero = false)
    fun at(value: Double) = part(value, ticks.first(), ticks.last())
    val points = data.mapIndexed { i, box ->
        ChartPoint(
            (i + 0.5f) / data.size, 1 - at(box.highest), box.label,
            listOfNotNull(
                ChartRow(write(box.highest), words.highest), ChartRow(write(box.upperQuarter), words.upperQuarter), ChartRow(write(box.median), words.median),
                ChartRow(write(box.lowerQuarter), words.lowerQuarter), ChartRow(write(box.lowest), words.lowest),
                ChartRow(box.outliers.joinToString(transform = write), words.outliers).takeIf { box.outliers.isNotEmpty() },
            ),
        )
    }
    val table = ChartTable(
        listOf(words.name, words.lowest, words.lowerQuarter, words.median, words.upperQuarter, words.highest, words.outliers),
        data.map { box ->
            box.label to listOf(box.lowest, box.lowerQuarter, box.median, box.upperQuarter, box.highest).map(write) + box.outliers.joinToString(transform = write).ifEmpty { "–" }
        },
    )

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        ChartAxes(title, ticks, format.axisWriter(ticks), points.map { AxisLabel(it.x, it.label) }, points, height) { active ->
            drawBand(active, data.size, theme.muted)
            val line = LiteBorder.Default.toPx()
            val half = min(32.dp.toPx(), size.width / data.size * 0.6f) / 2
            data.forEachIndexed { i, box ->
                val x = points[i].x * size.width
                fun y(value: Double) = size.height * (1 - at(value))
                fun across(value: Double, reach: Float, width: Float) = drawLine(color, Offset(x - reach, y(value)), Offset(x + reach, y(value)), width)
                drawLine(color, Offset(x, y(box.highest)), Offset(x, y(box.lowest)), line)
                across(box.highest, 6.dp.toPx(), line)
                across(box.lowest, 6.dp.toPx(), line)
                val top = Offset(x - half, y(box.upperQuarter))
                val body = Size(half * 2, y(box.lowerQuarter) - top.y)
                val radius = CornerRadius(LiteRadius.Sm.toPx())
                drawRoundRect(theme.bg, top, body, radius)
                drawRoundRect(color, top, body, radius, alpha = 0.2f)
                drawRoundRect(color, top, body, radius, Stroke(line))
                across(box.median, half, LiteBorder.Strong.toPx())
                for (value in box.outliers) {
                    drawCircle(theme.bg, 3.dp.toPx(), Offset(x, y(value)))
                    drawCircle(color, 3.dp.toPx(), Offset(x, y(value)), style = Stroke(line))
                }
            }
        }
    }
}

// MARK: Scatter

/** One dot of a [LiteScatterChart]. Without a [label] it is called by the name of its series. */
@Immutable
public class LiteScatterPoint(public val x: Double, public val y: Double, public val label: String? = null)

/** A group of dots in one color. */
@Immutable
public class LiteScatterSeries(public val name: String, public val points: List<LiteScatterPoint>)

/**
 * One dot per item on two measures, to see if they move together and which items stand out. Keep it to three series.
 *
 * @param xLabel what the horizontal axis measures.
 * @param yLabel what the vertical axis measures.
 * @param xFormat how numbers on the horizontal axis are written. [format] is for the vertical one.
 */
@Composable
public fun LiteScatterChart(
    title: String,
    series: List<LiteScatterSeries>,
    xLabel: String,
    yLabel: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    height: Dp = 220.dp,
    xFormat: LiteChartFormat = LiteChartFormat.Number,
    format: LiteChartFormat = LiteChartFormat.Number,
    showTable: Boolean = false,
) {
    val (writeX, writeY) = xFormat.writer() to format.writer()
    val colors = chartColors()
    val bg = LiteTheme.colors.bg
    val dots = series.flatMapIndexed { s, group -> group.points.map { s to it } }
    val across = ticksFor(dots.map { it.second.x }, fromZero = false)
    val ticks = ticksFor(dots.map { it.second.y }, fromZero = false)
    val tickX = xFormat.axisWriter(across)
    fun name(dot: Pair<Int, LiteScatterPoint>) = dot.second.label ?: series[dot.first].name
    val points = dots.map { dot ->
        ChartPoint(
            part(dot.second.x, across.first(), across.last()), 1 - part(dot.second.y, ticks.first(), ticks.last()), name(dot),
            listOf(ChartRow(writeX(dot.second.x), xLabel), ChartRow(writeY(dot.second.y), yLabel)),
        )
    }
    val table = ChartTable(listOf(LocalLiteChartLabels.current.name, xLabel, yLabel), dots.map { name(it) to listOf(writeX(it.second.x), writeY(it.second.y)) })

    ChartCard(title, description, table.takeIf { showTable }, modifier) {
        Column {
            Small(yLabel, Modifier.hidden())
            ChartAxes(
                title, ticks, format.axisWriter(ticks), across.map { AxisLabel(part(it, across.first(), across.last()), tickX(it)) }, points, height, ChartPick.Near,
            ) { active ->
                dots.forEachIndexed { i, dot ->
                    if (i != active) drawDot(Offset(points[i].x * size.width, points[i].y * size.height), colors.of(dot.first), bg, 10.dp)
                }
                if (active != null) drawDot(Offset(points[active].x * size.width, points[active].y * size.height), colors.of(dots[active].first), bg, 15.dp)
            }
            Small(xLabel, Modifier.align(Alignment.End).hidden())
        }
        SeriesLegend(series.map { it.name })
    }
}

// MARK: Sparkline

/** How a [LiteSparkline] draws its values. */
public enum class LiteSparklineType { Line, Area, Bar }

/**
 * A word-sized trend without axes, for a row, a card with a number or a sentence. Give it another size with [modifier].
 *
 * @param contentDescription says the trend in words, such as "Visitors, up 12% in 7 days". Null when the text beside it says so.
 */
@Composable
public fun LiteSparkline(
    data: List<Double>,
    contentDescription: String?,
    modifier: Modifier = Modifier,
    type: LiteSparklineType = LiteSparklineType.Line,
    tone: LiteChartTone = LiteChartTone.Primary,
) {
    val color = tone.color()
    val said = if (contentDescription == null) Modifier.hidden() else Modifier.semantics { this.contentDescription = contentDescription }
    Box(
        modifier.then(said).size(80.dp, 24.dp).drawBehind {
            if (data.isNotEmpty()) if (type == LiteSparklineType.Bar) drawSparkBars(data, color) else drawSparkline(data, color, type == LiteSparklineType.Area)
        },
    )
}

private fun DrawScope.drawSparkBars(data: List<Double>, color: Color) {
    val gap = 2.dp.toPx()
    val width = (size.width - gap * (data.size - 1)) / data.size
    data.forEachIndexed { i, value ->
        val height = max(0.04f, part(value, min(0.0, data.min()), data.max()))
        drawBar(i * (width + gap) + width / 2, width, 0f, height, color.copy(alpha = if (i == data.lastIndex) 1f else 0.4f))
    }
}

private fun DrawScope.drawSparkline(data: List<Double>, color: Color, filled: Boolean) {
    val low = if (filled) min(0.0, data.min()) else data.min()
    val inset = 4.dp.toPx()
    val box = Size(size.width - inset * 2, size.height - inset * 2)
    val points = data.mapIndexed { i, value ->
        val y = if (low == data.max()) 0.5f else 1 - part(value, low, data.max())
        Offset(inset + box.width * (if (data.size > 1) i / (data.size - 1f) else 0.5f), inset + box.height * y)
    }
    val floor = inset + box.height
    if (filled) drawPath(path(points + Offset(points.last().x, floor) + Offset(points.first().x, floor), close = true), color, alpha = 0.1f)
    drawTrend(points, color, 1.5.dp)
    drawCircle(color, 3.dp.toPx(), points.last())
}
