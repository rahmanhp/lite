package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import java.text.NumberFormat
import liteds.components.LiteBarChart
import liteds.components.LiteChartFormat
import liteds.components.LiteChartItem
import liteds.components.LiteChartValues
import liteds.components.LiteFunnelChart
import liteds.components.LiteIconButton
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** How many people of one group reached every step, in [LiteConversionFunnelBlock]. */
public data class LiteFunnelGroup(val name: String, val counts: List<Int>)

/** The words and numbers of [LiteConversionFunnelBlock]. The defaults are an example: replace them with your own. */
public data class LiteConversionFunnelContent(
    val title: String = "Checkout",
    val back: String = "Back",
    val lead: String = "From cart to paid order, last 30 days",
    val all: String = "All",
    val funnel: String = "People at every step",
    val compare: String = "Finished each step",
    val compareNote: String = "Share of people who went on from the step before",
    val drop: (from: String, to: String) -> String = { from, to -> "Most people leave between $from and $to" },
    val dropText: (count: String, share: String) -> String = { count, share ->
        "$count people stopped here, $share of those who got this far."
    },
    val steps: List<String> = listOf("Cart", "Address", "Delivery", "Payment", "Order"),
    val groups: List<LiteFunnelGroup> = listOf(
        LiteFunnelGroup("Phone", listOf(2900, 2210, 1890, 1460, 930)),
        LiteFunnelGroup("Computer", listOf(1640, 1420, 1310, 1190, 1060)),
    ),
)

/** Where people stop on the way to an order: the steps, the biggest loss in words, and phones next to computers. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteConversionFunnelBlock(
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteConversionFunnelContent = LiteConversionFunnelContent(),
) {
    val colors = LiteTheme.colors
    var chosen by rememberSaveable { mutableIntStateOf(0) }
    val counts = content.groups.getOrNull(chosen - 1)?.counts ?: content.steps.indices.map { i -> content.groups.sumOf { it.counts[i] } }
    val losses = counts.zipWithNext { from, to -> (from - to).toDouble() / from }
    val worst = losses.indices.maxBy { losses[it] }

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.lead, color = colors.fgMuted)
            LiteSegmentedButtons(
                listOf(content.all) + content.groups.map { it.name }, chosen, { chosen = it }, Modifier.fillMaxWidth(),
            )
            Column(
                Modifier
                    .fillMaxWidth()
                    .background(colors.warningSubtle, RoundedCornerShape(LitePlatform.RadiusCard))
                    .padding(LiteSpace.S4)
                    .semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
                Arrangement.spacedBy(LiteSpace.S1),
            ) {
                Text(content.drop(content.steps[worst], content.steps[worst + 1]), color = colors.warning, style = MaterialTheme.typography.titleSmall)
                Text(
                    content.dropText(
                        NumberFormat.getIntegerInstance().format(counts[worst] - counts[worst + 1]),
                        NumberFormat.getPercentInstance().format(losses[worst]),
                    ),
                )
            }
            LiteFunnelChart(content.funnel, content.steps.mapIndexed { i, step -> LiteChartItem(step, counts[i].toDouble()) })
            LiteBarChart(
                content.compare,
                content.groups.map { it.name },
                content.steps.indices.drop(1).map { i ->
                    LiteChartValues(content.steps[i], content.groups.map { it.counts[i].toDouble() / it.counts[i - 1] })
                },
                description = content.compareNote,
                format = LiteChartFormat.Percent,
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}
