package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt
import liteds.components.LiteBulletChart
import liteds.components.LiteBulletItem
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteChartFormat
import liteds.components.LiteChartTone
import liteds.components.LiteGaugeChart
import liteds.components.LiteGaugeZone
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One goal in [LiteGoalsProgressBlock]. */
public data class LiteGoal(val name: String, val owner: String, val value: Double, val target: Double, val next: String)

/** The words and goals of [LiteGoalsProgressBlock]. The defaults are an example: replace them with your own. */
public data class LiteGoalsProgressContent(
    val title: String = "Goals for this quarter",
    val time: String = "9 of 13 weeks are over",
    /** How much of the time is over, from 0 to 1. A goal is on track when it is at least as far. */
    val elapsed: Double = 9.0 / 13,
    val all: String = "All",
    val attention: String = "Needs attention",
    val overall: String = "Overall",
    val overallNote: String = "Average of all goals",
    val numbers: String = "Now and target",
    val owners: String = "Status by owner",
    val onTrack: String = "On track",
    val atRisk: String = "At risk",
    val behind: String = "Behind",
    val next: (String) -> String = { "Next: $it" },
    val nothing: String = "Every goal is on track.",
    val goals: List<LiteGoal> = listOf(
        LiteGoal("New customers", "Dina Kusuma", 214.0, 250.0, "Launch the student plan"),
        LiteGoal("Demos booked", "Bima Surya", 64.0, 120.0, "Add booking to the pricing page"),
        LiteGoal("Reviews", "Nadia Lestari", 32.0, 50.0, "Ask 30 days after sign-up"),
        LiteGoal("Help articles", "Raka Putra", 23.0, 30.0, "Write the three billing articles"),
    ),
)

/** How far a goal may be behind the time and still be only at risk. */
private const val Slack = 0.85

/** Goals with their number, target, owner and next step. The state comes from the pace, so nobody has to guess it. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteGoalsProgressBlock(
    modifier: Modifier = Modifier,
    content: LiteGoalsProgressContent = LiteGoalsProgressContent(),
    bottomBar: @Composable () -> Unit = {},
) {
    val colors = LiteTheme.colors
    var filter by rememberSaveable { mutableIntStateOf(0) }
    val expected = content.elapsed
    val goals = content.goals.filter { filter == 0 || it.value / it.target < expected }

    Scaffold(modifier = modifier, topBar = { LiteTopAppBar({ Text(content.title) }) }, bottomBar = bottomBar) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.time, color = colors.fgMuted)
            LiteSegmentedButtons(listOf(content.all, content.attention), filter, { filter = it }, Modifier.fillMaxWidth())
            LiteGaugeChart(
                content.overall,
                content.goals.map { minOf(1.0, it.value / it.target) }.average(),
                description = content.overallNote,
                max = 1.0,
                zones = listOf(
                    LiteGaugeZone(expected * Slack, LiteChartTone.Danger, content.behind),
                    LiteGaugeZone(expected, LiteChartTone.Warning, content.atRisk),
                    LiteGaugeZone(1.0, LiteChartTone.Success, content.onTrack),
                ),
                format = LiteChartFormat.Percent,
            )
            if (goals.isEmpty()) {
                Text(content.nothing, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, color = colors.fgMuted)
                return@Column
            }
            LiteBulletChart(
                content.numbers,
                goals.map {
                    LiteBulletItem(
                        it.name, it.value, it.target, (it.target * 1.15).roundToInt().toDouble(),
                        listOf(it.target * expected * Slack, it.target * expected),
                    )
                },
            )
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    Text(content.owners, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                    goals.forEachIndexed { i, goal ->
                        if (i > 0) LiteHorizontalDivider()
                        GoalRow(goal, content)
                    }
                }
            }
        }
    }
}

@Composable
private fun GoalRow(goal: LiteGoal, content: LiteGoalsProgressContent) {
    val colors = LiteTheme.colors
    val pace = goal.value / goal.target / content.elapsed
    Row(Modifier.semantics(mergeDescendants = true) {}, Arrangement.spacedBy(LiteSpace.S3)) {
        Initials(goal.owner)
        Column(Modifier.weight(1f)) {
            Text(goal.name, style = MaterialTheme.typography.titleSmall)
            Text(goal.owner, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            Text(content.next(goal.next), Modifier.padding(top = LiteSpace.S1), color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
        }
        when {
            pace >= 1 -> Pill(content.onTrack, colors.success, colors.successSubtle)
            pace >= Slack -> Pill(content.atRisk, colors.warning, colors.warningSubtle)
            else -> Pill(content.behind, colors.danger, colors.dangerSubtle)
        }
    }
}

/** The initials in a circle. They only repeat the name, so TalkBack skips them. */
@Composable
private fun Initials(name: String, size: Dp = LiteSpace.S10) {
    val colors = LiteTheme.colors
    val initials = name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.take(1) }
    Box(Modifier.size(size).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(
            initials,
            color = colors.link,
            style = if (size > LiteSpace.S12) MaterialTheme.typography.titleLarge else MaterialTheme.typography.titleSmall,
        )
    }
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
