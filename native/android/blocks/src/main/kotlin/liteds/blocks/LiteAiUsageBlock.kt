package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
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
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import java.text.NumberFormat
import java.util.Locale
import liteds.components.LiteBarChart
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteChartFormat
import liteds.components.LiteChartValues
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteSwitch
import liteds.components.LiteTopAppBar
import liteds.components.LiteUsageMeter
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** What one agent or person used, in [LiteAiUsageBlock]. */
public data class LiteAiUsageRow(val name: String, val used: String, val cost: String)

/** The words and numbers of [LiteAiUsageBlock]. The defaults are an example: replace them with your own. */
public data class LiteAiUsageContent(
    val title: String = "AI usage and spend",
    val back: String = "Back",
    val lead: String = "December, until today",
    val budget: String = "Budget for this month",
    val note: String = "Starts again on 1 January",
    val change: String = "Change budget",
    val stop: String = "Stop agents at the budget",
    val stopText: String = "People can still use the chat.",
    val limit: Double = 200.0,
    val money: (Double) -> String = { NumberFormat.getCurrencyInstance(Locale.US).format(it) },
    val format: LiteChartFormat = LiteChartFormat.currency("USD"),
    val chart: String = "Spend per week",
    val chartNote: String = "By the first day of the week",
    val models: List<String> = listOf("Large", "Fast", "Pictures"),
    /** What every model cost in every week. Together they are what is used of the budget. */
    val weeks: List<LiteChartValues> = listOf(
        LiteChartValues("1 Dec", 24.1, 6.4, 3.2), LiteChartValues("8 Dec", 31.6, 7.9, 2.4), LiteChartValues("15 Dec", 38.2, 9.1, 6.8),
        LiteChartValues("22 Dec", 21.5, 5.2, 3.6),
    ),
    /** The ways to group the costs, each with its rows, the most expensive first. */
    val groups: List<Pair<String, List<LiteAiUsageRow>>> = listOf(
        "By agent" to listOf(
            LiteAiUsageRow("Support replies", "1,840 runs · 9.2M tokens", "$78.40"),
            LiteAiUsageRow("Weekly research", "62 runs · 4.1M tokens", "$49.30"),
            LiteAiUsageRow("Code review", "214 runs · 2.6M tokens", "$21.10"),
            LiteAiUsageRow("Picture studio", "97 runs · 310K tokens", "$11.20"),
        ),
        "By person" to listOf(
            LiteAiUsageRow("Dina Kusuma", "1,210 runs · 7.4M tokens", "$71.60"),
            LiteAiUsageRow("Bima Surya", "698 runs · 5.9M tokens", "$58.70"),
            LiteAiUsageRow("Nadia Lestari", "305 runs · 2.9M tokens", "$29.70"),
        ),
    ),
)

/** What the AI costs this month: the budget, the weeks by model, and who or what uses the most. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteAiUsageBlock(
    stopsAtBudget: Boolean,
    onStopsAtBudgetChange: (Boolean) -> Unit,
    onChangeBudget: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteAiUsageContent = LiteAiUsageContent(),
) {
    val colors = LiteTheme.colors
    var group by rememberSaveable { mutableIntStateOf(0) }

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.lead, color = colors.fgMuted)
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined, contentPadding = PaddingValues(0.dp)) {
                LiteUsageMeter(
                    content.budget,
                    content.weeks.sumOf { it.values.sum() },
                    content.limit,
                    Modifier.padding(LiteSpace.S4),
                    format = content.money,
                    note = content.note,
                    action = { LiteButton(onChangeBudget, variant = LiteButtonVariant.Tonal) { Text(content.change) } },
                )
                LiteHorizontalDivider()
                SwitchRow(content.stop, stopsAtBudget, onStopsAtBudgetChange, content.stopText)
            }
            LiteBarChart(
                content.chart, content.models, content.weeks, description = content.chartNote, stacked = true, format = content.format,
            )
            LiteSegmentedButtons(content.groups.map { it.first }, group, { group = it }, Modifier.fillMaxWidth())
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined, contentPadding = PaddingValues(0.dp)) {
                content.groups[group].second.forEachIndexed { i, row ->
                    if (i > 0) LiteHorizontalDivider()
                    LiteListItem(
                        { Text(row.name) },
                        Modifier.semantics(mergeDescendants = true) {},
                        supporting = { Text(row.used) },
                        trailing = { Text(row.cost, color = colors.fg, style = MaterialTheme.typography.titleSmall) },
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

/** The whole row is the switch, so it is easy to hit and TalkBack reads it once. */
@Composable
private fun SwitchRow(title: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit, details: String) {
    LiteListItem(
        { Text(title) },
        Modifier.toggleable(checked, role = Role.Switch, onValueChange = onCheckedChange),
        supporting = { Text(details) },
        trailing = { LiteSwitch(checked, onCheckedChange = null, showCheck = true) },
    )
}
