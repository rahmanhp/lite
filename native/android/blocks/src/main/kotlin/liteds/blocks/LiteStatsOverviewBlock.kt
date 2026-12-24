package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteCard
import liteds.components.LiteLinearProgressIndicator
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One number of [LiteStatsOverviewBlock]. The arrow and the sign in [change] say what its color says. */
public data class LiteStat(val name: String, val value: String, val change: String, val isGood: Boolean = true)

/** What [LiteStatsOverviewBlock] shows for one period. [progress] is from 0 to 1. */
public data class LiteStatsPeriod(val name: String, val stats: List<LiteStat>, val goal: String, val progress: Float)

/** The words and numbers of [LiteStatsOverviewBlock]. The defaults are an example: replace them with your own. */
public data class LiteStatsOverviewContent(
    val title: String = "Summary",
    val goalTitle: String = "Monthly goal",
    val periods: List<LiteStatsPeriod> = listOf(
        LiteStatsPeriod(
            "Day",
            listOf(LiteStat("Revenue", "Rp7,1 jt", "↑ +3% vs yesterday"), LiteStat("Orders", "184", "↓ −2% vs yesterday", isGood = false)),
            "Rp48,2 jt of Rp70 jt",
            0.69f,
        ),
        LiteStatsPeriod(
            "Week",
            listOf(LiteStat("Revenue", "Rp48,2 jt", "↑ +12% vs last week"), LiteStat("Orders", "1.284", "↑ +4% vs last week")),
            "Rp48,2 jt of Rp70 jt",
            0.69f,
        ),
        LiteStatsPeriod(
            "Month",
            listOf(LiteStat("Revenue", "Rp192 jt", "↑ +9% vs last month"), LiteStat("Orders", "5.106", "↑ +6% vs last month")),
            "Rp48,2 jt of Rp70 jt",
            0.69f,
        ),
    ),
)

/**
 * Key numbers with their change, and progress toward a goal.
 *
 * @param initialPeriod the period that is open first.
 * @param bottomBar the navigation bar of the app, as in [LiteAppShellBlock].
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteStatsOverviewBlock(
    modifier: Modifier = Modifier,
    initialPeriod: Int = 0,
    bottomBar: @Composable () -> Unit = {},
    content: LiteStatsOverviewContent = LiteStatsOverviewContent(),
) {
    var selected by rememberSaveable { mutableIntStateOf(initialPeriod) }
    val period = content.periods[selected]
    val scroll = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()

    Scaffold(
        modifier = modifier.nestedScroll(scroll.nestedScrollConnection),
        topBar = { LiteTopAppBar({ Text(content.title) }, variant = LiteTopAppBarVariant.Large, scrollBehavior = scroll) },
        bottomBar = bottomBar,
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        ) {
            LiteSegmentedButtons(content.periods.map { it.name }, selected, { selected = it }, Modifier.fillMaxWidth())
            // Two numbers in a row, both as high as the taller one.
            period.stats.chunked(2).forEach { row ->
                Row(Modifier.height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    row.forEach { stat -> StatCard(stat, Modifier.weight(1f).fillMaxHeight()) }
                }
            }
            LiteCard(Modifier.fillMaxWidth()) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    Text(content.goalTitle, style = MaterialTheme.typography.titleMedium)
                    LiteLinearProgressIndicator({ period.progress }, Modifier.fillMaxWidth())
                    Text(period.goal, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
    }
}

@Composable
private fun StatCard(stat: LiteStat, modifier: Modifier) {
    val colors = LiteTheme.colors
    LiteCard(modifier) {
        Column(Modifier.semantics(mergeDescendants = true) {}, verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
            Text(stat.name, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            Text(stat.value, style = MaterialTheme.typography.titleLarge)
            Text(stat.change, color = if (stat.isGood) colors.success else colors.danger, style = MaterialTheme.typography.bodySmall)
        }
    }
}
