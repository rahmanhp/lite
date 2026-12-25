package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import java.text.NumberFormat
import liteds.components.LiteAreaChart
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteChartItem
import liteds.components.LiteChartTone
import liteds.components.LiteChartValues
import liteds.components.LiteDonutChart
import liteds.components.LiteLinearProgressIndicator
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteSparkline
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One number on top of [LiteAnalyticsDashboardBlock]. [change] is 0.12 for 12% more, and [isGood] gives it its color. */
public data class LiteAnalyticsStat(
    val name: String,
    val value: String,
    val change: Double,
    val isGood: Boolean,
    val trend: List<Double>,
)

/** Everything [LiteAnalyticsDashboardBlock] shows for one period. [now] and [before] have a value for each of the [labels]. */
public data class LiteAnalyticsPeriod(
    val name: String,
    val stats: List<LiteAnalyticsStat>,
    val labels: List<String>,
    val now: List<Double>,
    val before: List<Double>,
    val sources: List<LiteChartItem>,
    val pages: List<LiteChartItem>,
)

/** The words of [LiteAnalyticsDashboardBlock]. The defaults are an example: replace them with your own. */
public data class LiteAnalyticsDashboardContent(
    val title: String = "Website",
    val compared: (String) -> String = { "$it compared with the period before" },
    val chart: String = "Visitors",
    val series: List<String> = listOf("This period", "Period before"),
    val sources: String = "Where people come from",
    val visits: String = "Visits",
    val pages: String = "Most visited pages",
    val views: (Double) -> String = { "${NumberFormat.getIntegerInstance().format(it)} views" },
)

/** The example periods of [LiteAnalyticsDashboardBlock]. */
public val LiteExamplePeriods: List<LiteAnalyticsPeriod> = listOf(
    LiteAnalyticsPeriod(
        "7 days",
        listOf(
            LiteAnalyticsStat("Visitors", "5,810", 0.1, true, listOf(820.0, 910.0, 880.0, 1040.0, 990.0, 610.0, 560.0)),
            LiteAnalyticsStat("Sign-ups", "142", 0.18, true, listOf(16.0, 19.0, 18.0, 25.0, 28.0, 17.0, 19.0)),
            LiteAnalyticsStat("Time on page", "2 min 10 s", -0.04, false, listOf(140.0, 138.0, 135.0, 131.0, 128.0, 126.0, 127.0)),
            LiteAnalyticsStat("Left at once", "38%", -0.06, true, listOf(42.0, 41.0, 41.0, 39.0, 38.0, 37.0, 37.0)),
        ),
        listOf("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"),
        listOf(820.0, 910.0, 880.0, 1040.0, 990.0, 610.0, 560.0),
        listOf(760.0, 800.0, 840.0, 860.0, 900.0, 580.0, 540.0),
        listOf(
            LiteChartItem("Search", 2760.0), LiteChartItem("Direct", 1580.0), LiteChartItem("Social", 910.0), LiteChartItem("Email", 560.0),
        ),
        listOf(
            LiteChartItem("/", 3120.0), LiteChartItem("/pricing", 1840.0), LiteChartItem("/docs", 1410.0),
            LiteChartItem("/blog/dark-mode", 760.0),
        ),
    ),
    LiteAnalyticsPeriod(
        "30 days",
        listOf(
            LiteAnalyticsStat("Visitors", "24,580", 0.12, true, listOf(39.0, 42.0, 41.0, 47.0, 50.0, 53.0, 56.0)),
            LiteAnalyticsStat("Sign-ups", "604", 0.08, true, listOf(78.0, 80.0, 84.0, 83.0, 89.0, 94.0, 96.0)),
            LiteAnalyticsStat("Time on page", "2 min 24 s", 0.05, true, listOf(132.0, 136.0, 134.0, 140.0, 143.0, 146.0, 150.0)),
            LiteAnalyticsStat("Left at once", "41%", 0.02, false, listOf(38.0, 39.0, 39.0, 40.0, 41.0, 41.0, 42.0)),
        ),
        listOf("26 Nov", "1 Dec", "6 Dec", "11 Dec", "16 Dec", "21 Dec", "25 Dec"),
        listOf(3900.0, 4200.0, 4100.0, 4700.0, 5000.0, 5300.0, 5600.0),
        listOf(3700.0, 3800.0, 4000.0, 3900.0, 4200.0, 4400.0, 4300.0),
        listOf(
            LiteChartItem("Search", 11800.0), LiteChartItem("Direct", 6640.0), LiteChartItem("Social", 3690.0), LiteChartItem("Email", 2450.0),
        ),
        listOf(
            LiteChartItem("/", 12900.0), LiteChartItem("/pricing", 7350.0), LiteChartItem("/docs", 6820.0),
            LiteChartItem("/blog/dark-mode", 3180.0),
        ),
    ),
    LiteAnalyticsPeriod(
        "12 months",
        listOf(
            LiteAnalyticsStat("Visitors", "230,900", 0.53, true, listOf(142.0, 164.0, 160.0, 178.0, 189.0, 196.0, 214.0, 228.0, 259.0)),
            LiteAnalyticsStat("Sign-ups", "6,120", 0.41, true, listOf(360.0, 410.0, 430.0, 470.0, 500.0, 530.0, 570.0, 640.0, 740.0)),
            LiteAnalyticsStat("Time on page", "2 min 18 s", 0.09, true, listOf(118.0, 124.0, 127.0, 130.0, 133.0, 138.0, 141.0, 145.0, 148.0)),
            LiteAnalyticsStat("Left at once", "42%", -0.11, true, listOf(51.0, 49.0, 47.0, 46.0, 44.0, 42.0, 41.0, 39.0, 38.0)),
        ),
        listOf("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"),
        listOf(14200.0, 15100.0, 16400.0, 16000.0, 17800.0, 18900.0, 18200.0, 19600.0, 21400.0, 22800.0, 24600.0, 25900.0),
        listOf(9800.0, 10200.0, 11000.0, 11900.0, 12100.0, 12800.0, 12400.0, 13100.0, 13900.0, 14100.0, 14600.0, 14900.0),
        listOf(
            LiteChartItem("Search", 113000.0), LiteChartItem("Direct", 58400.0), LiteChartItem("Social", 36900.0),
            LiteChartItem("Email", 22600.0),
        ),
        listOf(
            LiteChartItem("/", 121000.0), LiteChartItem("/pricing", 66200.0), LiteChartItem("/docs", 61900.0),
            LiteChartItem("/blog/dark-mode", 24800.0),
        ),
    ),
)

/**
 * The page people open every morning: one period on top changes the numbers, the trend, the sources and the pages. Start with
 * [LiteExamplePeriods]. [initialPeriod] is the place in [periods] to begin with.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteAnalyticsDashboardBlock(
    periods: List<LiteAnalyticsPeriod>,
    modifier: Modifier = Modifier,
    initialPeriod: Int = 0,
    content: LiteAnalyticsDashboardContent = LiteAnalyticsDashboardContent(),
    bottomBar: @Composable () -> Unit = {},
) {
    var chosen by rememberSaveable { mutableIntStateOf(initialPeriod) }
    val period = periods[chosen.coerceIn(periods.indices)]

    Scaffold(modifier = modifier, topBar = { LiteTopAppBar({ Text(content.title) }) }, bottomBar = bottomBar) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            LiteSegmentedButtons(periods.map { it.name }, chosen, { chosen = it }, Modifier.fillMaxWidth())
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                period.stats.chunked(2).forEach { pair ->
                    Row(Modifier.height(IntrinsicSize.Max), Arrangement.spacedBy(LiteSpace.S3)) {
                        pair.forEach { StatCard(it, content, Modifier.weight(1f).fillMaxHeight()) }
                    }
                }
            }
            LiteAreaChart(
                content.chart,
                content.series,
                period.labels.mapIndexed { i, label -> LiteChartValues(label, period.now[i], period.before[i]) },
                description = period.name,
            )
            LiteDonutChart(content.sources, period.sources, centerLabel = content.visits)
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                    Text(content.pages, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                    val most = period.pages.maxOfOrNull { it.value } ?: 1.0
                    period.pages.forEach { page -> AmountRow(page.label, content.views(page.value), (page.value / most).toFloat()) }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun StatCard(stat: LiteAnalyticsStat, content: LiteAnalyticsDashboardContent, modifier: Modifier) {
    val percent = NumberFormat.getPercentInstance().format(stat.change)
    val change = if (stat.change > 0) "+$percent" else percent
    LiteCard(modifier.semantics(mergeDescendants = true) {}, LiteCardVariant.Outlined) {
        Text(stat.name, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
        Text(stat.value, style = MaterialTheme.typography.titleLarge)
        FlowRow(
            Modifier.fillMaxWidth().padding(top = LiteSpace.S2),
            Arrangement.SpaceBetween,
            itemVerticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                change,
                Modifier.semantics { contentDescription = content.compared(change) },
                color = if (stat.isGood) LiteTheme.colors.success else LiteTheme.colors.danger,
                style = MaterialTheme.typography.labelLarge,
            )
            LiteSparkline(stat.trend, null, Modifier.size(56.dp, 24.dp), tone = LiteChartTone.Muted)
        }
    }
}

/** A name with its number, and a bar that repeats it. */
@Composable
private fun AmountRow(name: String, amount: String, share: Float) {
    Column(Modifier.semantics(mergeDescendants = true) {}, Arrangement.spacedBy(LiteSpace.S2)) {
        Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S3)) {
            Text(name, Modifier.weight(1f), maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(amount, color = LiteTheme.colors.fgMuted)
        }
        LiteLinearProgressIndicator({ share }, Modifier.fillMaxWidth().clearAndSetSemantics {})
    }
}
