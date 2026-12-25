package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteArtifactPanel
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteMessage
import liteds.components.LiteMessageFrom
import liteds.components.LitePlan
import liteds.components.LitePlanStep
import liteds.components.LiteSource
import liteds.components.LiteSourceMark
import liteds.components.LiteSources
import liteds.components.LiteTask
import liteds.components.LiteTaskList
import liteds.components.LiteWorkStatus
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The three moments of [LiteResearchReportBlock]. */
public enum class LiteResearchStage {
    /** A plan to agree on. */
    Plan,

    /** The work while it runs. */
    Work,

    /** What came out. */
    Report,
}

/** One finding of a report, and the index of the source it comes from. */
public data class LiteFinding(val title: String, val text: String, val source: Int)

/** The words of [LiteResearchReportBlock]. The defaults are an example: replace them with your own. */
public data class LiteResearchReportContent(
    val question: String = "Should our shop offer same-day delivery in Jakarta?",
    val title: String = "Same-day delivery in Jakarta",
    val summary: String = "I will look at what people expect, what it costs and what similar shops learned.",
    val note: String = "About 5 minutes",
    val steps: List<LitePlanStep> = listOf(
        LitePlanStep("demand", "Find out how many people want it", "Surveys from 2025 and 2026"),
        LitePlanStep("cost", "Compare the cost of three couriers", "Price lists, up to 5 kg"),
        LitePlanStep("shops", "Read how four similar shops did it"),
        LitePlanStep("write", "Write a report with advice"),
    ),
    val stop: String = "Stop",
    val again: String = "Ask again",
    val type: String = "Report, 3 sources",
    val advice: String = "Start small: offer it for orders before noon, inside the city, for a fee.",
    val findings: List<LiteFinding> = listOf(
        LiteFinding(
            "People want it, but not for everything",
            "Four in ten buyers used same-day delivery last year, mostly for gifts and things they ran out of.",
            0,
        ),
        LiteFinding(
            "The cost is the same up to 10 km",
            "All three couriers charge one price inside the city. Farther out it doubles.",
            1,
        ),
        LiteFinding(
            "A clear last hour prevents complaints",
            "Shops that showed “order before 12:00” next to the button had half as many late orders.",
            2,
        ),
    ),
    val sources: List<LiteSource> = listOf(
        LiteSource("Online shopping survey 2026", address = "survey.example.com"),
        LiteSource("Courier price lists", address = "couriers.example.com"),
        LiteSource("What four shops learned", address = "shops.example.com"),
    ),
)

/**
 * Research in three moments: a plan to agree on, the work while it runs, and a report with a source for every claim.
 *
 * @param step the index of the step that runs now, while [stage] is [LiteResearchStage.Work].
 * @param onReset the person stopped the work, or asks again.
 */
@Composable
public fun LiteResearchReportBlock(
    stage: LiteResearchStage,
    step: Int,
    onStart: () -> Unit,
    onReset: () -> Unit,
    onOpenSource: (LiteSource) -> Unit,
    onDownload: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteResearchReportContent = LiteResearchReportContent(),
) {
    Scaffold(modifier) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S5),
        ) {
            LiteMessage(content.question, from = LiteMessageFrom.User)
            when (stage) {
                LiteResearchStage.Plan ->
                    LitePlan(content.title, content.steps, summary = content.summary, note = content.note, onStart = onStart)
                LiteResearchStage.Work -> {
                    LiteTaskList(content.steps.mapIndexed { i, task -> task.at(i, step) }, title = content.title)
                    LiteButton(onReset, variant = LiteButtonVariant.Tonal) { Text(content.stop) }
                }
                LiteResearchStage.Report -> {
                    LiteArtifactPanel(
                        content.title,
                        Modifier.height(520.dp),
                        details = content.type,
                        icon = LiteBlockIcons.File,
                        onDownload = onDownload,
                    ) { Report(content, onOpenSource) }
                    LiteSources(content.sources, onOpen = onOpenSource)
                    LiteButton(onReset, variant = LiteButtonVariant.Text) { Text(content.again) }
                }
            }
        }
    }
}

/** This step as a task, while the step at [now] runs. */
private fun LitePlanStep.at(index: Int, now: Int) = LiteTask(
    id,
    title,
    if (index < now) LiteWorkStatus.Done else if (index == now) LiteWorkStatus.Running else LiteWorkStatus.Pending,
    details.takeIf { index == now },
)

@Composable
private fun Report(content: LiteResearchReportContent, onOpenSource: (LiteSource) -> Unit) {
    val colors = LiteTheme.colors
    Column(Modifier.padding(LiteSpace.S5), verticalArrangement = Arrangement.spacedBy(LiteSpace.S5)) {
        Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
        Text(
            content.advice,
            Modifier.fillMaxWidth().background(colors.primarySubtle, RoundedCornerShape(LitePlatform.RadiusCard)).padding(LiteSpace.S4),
            style = MaterialTheme.typography.titleSmall,
        )
        content.findings.forEach { finding ->
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                Text(finding.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleSmall)
                TextWithMark(finding.text) {
                    content.sources.getOrNull(finding.source)?.let { LiteSourceMark(it, finding.source + 1, onOpen = onOpenSource) }
                }
            }
        }
    }
}

/** The words with the number of the source right after the last one, as if it was part of the text. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun TextWithMark(text: String, mark: @Composable () -> Unit) {
    FlowRow(itemVerticalAlignment = Alignment.CenterVertically) {
        // TalkBack reads the sentence once, not word by word.
        text.split(' ').forEachIndexed { i, word ->
            Text(
                "$word ",
                Modifier.clearAndSetSemantics { if (i == 0) contentDescription = text },
                color = LiteTheme.colors.fgMuted,
                style = MaterialTheme.typography.bodyMedium,
            )
        }
        mark()
    }
}
