package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import java.text.NumberFormat
import java.util.Locale
import kotlin.math.abs
import liteds.components.LiteAreaChart
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteChartFormat
import liteds.components.LiteChartItem
import liteds.components.LiteChartValues
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteLinearProgressIndicator
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words and numbers of [LiteMetricDetailBlock]. The defaults are an example: replace them with your own. */
public data class LiteMetricDetailContent(
    val title: String = "Monthly revenue",
    val back: String = "All numbers",
    val value: String = "$48,200",
    val change: String = "+14% in a month",
    val about: String = "What customers pay each month for their plans, without taxes and one-time payments.",
    val chart: String = "Revenue, last 8 months",
    val series: List<String> = listOf("Revenue", "Target"),
    val trend: List<LiteChartValues> = listOf(
        LiteChartValues("May", 30100, 30000), LiteChartValues("Jun", 32400, 32000), LiteChartValues("Jul", 33900, 34000),
        LiteChartValues("Aug", 35200, 36000), LiteChartValues("Sep", 38800, 38000), LiteChartValues("Oct", 40100, 40000),
        LiteChartValues("Nov", 42300, 43000), LiteChartValues("Dec", 48200, 46000),
    ),
    val format: LiteChartFormat = LiteChartFormat.currency("USD", 0),
    val money: (Double) -> String = { NumberFormat.getCurrencyInstance(Locale.US).apply { maximumFractionDigits = 0 }.format(it) },
    val split: String = "What it is made of",
    /** The ways to split the number, each with its parts. */
    val splits: List<Pair<String, List<LiteChartItem>>> = listOf(
        "By plan" to listOf(LiteChartItem("Team", 24100.0), LiteChartItem("Business", 17600.0), LiteChartItem("Starter", 6500.0)),
        "By country" to listOf(
            LiteChartItem("Indonesia", 19800.0), LiteChartItem("Singapore", 14300.0), LiteChartItem("Malaysia", 8900.0),
            LiteChartItem("Other", 5200.0),
        ),
    ),
    val changes: String = "Why it changed",
    val reasons: List<LiteChartItem> = listOf(
        LiteChartItem("New customers", 5200.0), LiteChartItem("Bigger plans", 2900.0), LiteChartItem("Smaller plans", -700.0),
        LiteChartItem("Customers who left", -1500.0),
    ),
    val sum: String = "Together",
)

/** One number in full: what it means, its trend against the target, its parts, and why it moved. */
@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
public fun LiteMetricDetailBlock(onBack: () -> Unit, modifier: Modifier = Modifier, content: LiteMetricDetailContent = LiteMetricDetailContent()) {
    val colors = LiteTheme.colors
    var split by rememberSaveable { mutableIntStateOf(0) }

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                    itemVerticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(content.value, style = MaterialTheme.typography.displaySmall)
                    Pill(content.change, colors.success, colors.successSubtle)
                }
                Text(content.about, color = colors.fgMuted)
            }
            LiteAreaChart(content.chart, content.series, content.trend, format = content.format)
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                    Text(content.split, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                    LiteSegmentedButtons(content.splits.map { it.first }, split, { split = it }, Modifier.fillMaxWidth())
                    val parts = content.splits[split].second
                    val total = parts.sumOf { it.value }
                    parts.forEach { part ->
                        val share = part.value / total
                        AmountRow(part.label, "${content.money(part.value)} · ${NumberFormat.getPercentInstance().format(share)}", share.toFloat())
                    }
                }
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    Text(content.changes, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                    content.reasons.forEach { reason ->
                        ReasonRow(reason.label, signed(reason.value, content.money))
                        LiteHorizontalDivider()
                    }
                    ReasonRow(content.sum, signed(content.reasons.sumOf { it.value }, content.money), isSum = true)
                }
            }
        }
    }
}

/** An amount with a plus or a minus in front. */
private fun signed(value: Double, money: (Double) -> String): String = (if (value < 0) "−" else "+") + money(abs(value))

@Composable
private fun ReasonRow(name: String, amount: String, isSum: Boolean = false) {
    val weight = if (isSum) FontWeight.SemiBold else null
    Row(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, Arrangement.SpaceBetween) {
        Text(name, color = if (isSum) LiteTheme.colors.fg else LiteTheme.colors.fgMuted, fontWeight = weight)
        Text(amount, fontWeight = weight)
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

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

@Composable
private fun Pill(text: String, color: Color, container: Color) {
    Text(
        text,
        Modifier.background(container, CircleShape).padding(horizontal = LiteSpace.S2, vertical = 2.dp),
        color = color,
        style = MaterialTheme.typography.labelMedium,
    )
}
