package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteAgentFact
import liteds.components.LiteAgentNode
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteRunKind
import liteds.components.LiteRunSpan
import liteds.components.LiteRunTimeline
import liteds.components.LiteSubagentTree
import liteds.components.LiteTopAppBar
import liteds.components.LiteWorkStatus
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One step of the run in [LiteRunTraceBlock], and the id of the agent that did it. */
public data class LiteTraceStep(val agent: String, val span: LiteRunSpan)

/** The words of [LiteRunTraceBlock]. The defaults are an example: replace them with your own. */
public data class LiteRunTraceContent(
    val title: String = "Weekly sales report",
    val back: String = "Back",
    val time: String = "Today, 9:00",
    val status: String = "Done, 1 step failed",
    val again: String = "Run again",
    val facts: List<LiteAgentFact> = listOf(
        LiteAgentFact("Time", "24s"),
        LiteAgentFact("Steps", "7"),
        LiteAgentFact("Tokens", "18,240"),
        LiteAgentFact("Cost", "$0.06"),
    ),
    val agentsTitle: String = "Agents",
    val stepsTitle: String = "Steps",
    val agents: List<LiteAgentNode> = listOf(
        LiteAgentNode(
            "lead",
            "Report writer",
            LiteWorkStatus.Done,
            time = "24s",
            children = listOf(
                LiteAgentNode("data", "Data reader", LiteWorkStatus.Done, time = "9s"),
                LiteAgentNode("chart", "Chart maker", LiteWorkStatus.Error, time = "5s"),
            ),
        ),
    ),
    val steps: List<LiteTraceStep> = listOf(
        LiteTraceStep("lead", LiteRunSpan("plan", "Plan the report", 0, 2600, LiteRunKind.Model, details = "1,120 tokens in, 340 out")),
        LiteTraceStep("data", LiteRunSpan("data", "Data reader", 2600, 11800, LiteRunKind.Agent, details = "Started by Report writer")),
        LiteTraceStep(
            "data",
            LiteRunSpan("query", "Read the sales table", 3100, 9400, depth = 1, details = "4,812 rows from 14 to 20 December"),
        ),
        LiteTraceStep(
            "data",
            LiteRunSpan("sum", "Add up by city", 9400, 11800, LiteRunKind.Model, depth = 1, details = "6,300 tokens in, 210 out"),
        ),
        LiteTraceStep("chart", LiteRunSpan("chart", "Chart maker", 11800, 16500, LiteRunKind.Agent, details = "Started by Report writer")),
        LiteTraceStep(
            "chart",
            LiteRunSpan(
                "draw",
                "Draw the chart",
                12300,
                16500,
                depth = 1,
                failed = true,
                details = "The image service did not answer within 4 seconds",
            ),
        ),
        LiteTraceStep(
            "lead",
            LiteRunSpan(
                "write",
                "Write the report",
                16500,
                24000,
                LiteRunKind.Model,
                details = "8,900 tokens in, 1,370 out. A table took the place of the chart.",
            ),
        ),
    ),
)

/**
 * One finished run, step by step: which agent did what, how long it took and what failed. Choose an agent to see only its
 * steps and those of the agents it started.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteRunTraceBlock(
    onRunAgain: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteRunTraceContent = LiteRunTraceContent(),
) {
    val colors = LiteTheme.colors
    var agent by rememberSaveable { mutableStateOf(content.agents.firstOrNull()?.id) }
    val shown = content.agents.firstNotNullOfOrNull { it.find(agent) }?.ids().orEmpty()

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4, LiteSpace.S2),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                Pill(content.status, colors.warning, colors.warningSubtle)
                Text(content.time, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            }
            FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S6), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                content.facts.forEach { fact ->
                    Column(Modifier.semantics(mergeDescendants = true) {}) {
                        Text(fact.label, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                        Text(fact.value, style = MaterialTheme.typography.titleMedium)
                    }
                }
            }
            LiteButton(onRunAgain, variant = LiteButtonVariant.Tonal) {
                ButtonIcon(LiteBlockIcons.Refresh)
                Text(content.again)
            }
            LiteHorizontalDivider()
            SectionTitle(content.agentsTitle)
            LiteSubagentTree(content.agents, selectedId = agent, onSelect = { agent = it })
            LiteHorizontalDivider()
            SectionTitle(content.stepsTitle)
            LiteRunTimeline(content.steps.filter { it.agent in shown }.map { it.span })
        }
    }
}

/** The agent with this id: this one, or one it started. */
private fun LiteAgentNode.find(id: String?): LiteAgentNode? =
    if (this.id == id) this else children.firstNotNullOfOrNull { it.find(id) }

private fun LiteAgentNode.ids(): Set<String> = children.flatMap { it.ids() }.toSet() + id

@Composable
private fun SectionTitle(text: String) {
    Text(text, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleSmall)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

/** An icon in front of the text of a button. */
@Composable
private fun ButtonIcon(icon: ImageVector) {
    Icon(icon, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(18.dp))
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
