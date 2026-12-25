package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteAgentCard
import liteds.components.LiteAgentFact
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteExtendedFab
import liteds.components.LiteFilterChip
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.components.LiteWorkStatus
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One agent of [LiteAgentOverviewBlock]: what it is for and what it does now. */
public data class LiteAgentState(
    val id: String,
    val name: String,
    val role: String,
    val status: LiteWorkStatus,
    val activity: String,
    val runs: Int,
    val time: String,
    val icon: ImageVector? = null,
)

/** The words of [LiteAgentOverviewBlock]. The defaults are an example: replace them with your own. */
public data class LiteAgentOverviewContent(
    val title: String = "Agents",
    val add: String = "New agent",
    val all: String = "All",
    val filters: Map<LiteWorkStatus, String> =
        mapOf(LiteWorkStatus.Running to "Working", LiteWorkStatus.Waiting to "Needs you", LiteWorkStatus.Pending to "Idle"),
    val none: String = "No agent is in this state.",
    val runs: String = "Runs today",
    val time: String = "Usual time",
    val start: String = "Start",
    val stop: String = "Stop",
    val answer: String = "Answer",
    val agents: List<LiteAgentState> = listOf(
        LiteAgentState(
            "inbox",
            "Inbox helper",
            "Sorts new mail and drafts answers",
            LiteWorkStatus.Running,
            "Reading 6 new messages",
            14,
            "40s",
            LiteBlockIcons.Envelope,
        ),
        LiteAgentState(
            "research",
            "Researcher",
            "Finds facts and names the source",
            LiteWorkStatus.Waiting,
            "Which market first: Jakarta or Surabaya?",
            3,
            "5m",
            LiteBlockIcons.Search,
        ),
        LiteAgentState(
            "notes",
            "Note taker",
            "Writes a summary after each meeting",
            LiteWorkStatus.Pending,
            "Next: Weekly review, 14:00",
            2,
            "1m",
            LiteBlockIcons.File,
        ),
        LiteAgentState(
            "crm",
            "Customer list",
            "Keeps names and companies up to date",
            LiteWorkStatus.Error,
            "Could not sign in to the customer list",
            1,
            "2m",
            LiteBlockIcons.Users,
        ),
    ),
)

/**
 * Every agent on one screen: what it is for, what it does now, and the one action it needs. Filter by state.
 *
 * @param agents the agents now; start with the ones of [LiteAgentOverviewContent].
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteAgentOverviewBlock(
    agents: List<LiteAgentState>,
    onStart: (id: String) -> Unit,
    onStop: (id: String) -> Unit,
    onAnswer: (id: String) -> Unit,
    onAdd: () -> Unit,
    modifier: Modifier = Modifier,
    bottomBar: @Composable () -> Unit = {},
    content: LiteAgentOverviewContent = LiteAgentOverviewContent(),
) {
    var filter by rememberSaveable { mutableStateOf<LiteWorkStatus?>(null) }
    val shown = agents.filter { filter == null || it.status == filter }

    Scaffold(
        modifier = modifier,
        topBar = { TitleBar(content.title) },
        bottomBar = bottomBar,
        floatingActionButton = { LiteExtendedFab({ Text(content.add) }, { Icon(LiteBlockIcons.Add, content.add) }, onAdd) },
    ) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            // The last card can scroll above the button.
            contentPadding = PaddingValues(LiteSpace.S4, 0.dp, LiteSpace.S4, 96.dp),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        ) {
            item {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteFilterChip(filter == null, { filter = null }, { Text(content.all) })
                    content.filters.forEach { (status, name) -> LiteFilterChip(filter == status, { filter = status }, { Text(name) }) }
                }
            }
            items(shown, key = { it.id }) { agent ->
                LiteAgentCard(
                    agent.name,
                    role = agent.role,
                    status = agent.status,
                    activity = agent.activity,
                    facts = listOf(LiteAgentFact(content.runs, agent.runs.toString()), LiteAgentFact(content.time, agent.time)),
                    icon = agent.icon?.let { { Icon(it, contentDescription = null) } },
                    actions = {
                        when (agent.status) {
                            LiteWorkStatus.Running -> Action(content.stop, agent.name, LiteButtonVariant.Tonal) { onStop(agent.id) }
                            LiteWorkStatus.Waiting -> Action(content.answer, agent.name) { onAnswer(agent.id) }
                            else -> Action(content.start, agent.name, LiteButtonVariant.Tonal) { onStart(agent.id) }
                        }
                    },
                )
            }
            if (shown.isEmpty()) {
                item {
                    Text(
                        content.none,
                        Modifier.fillMaxWidth().padding(LiteSpace.S8),
                        color = LiteTheme.colors.fgMuted,
                        textAlign = TextAlign.Center,
                    )
                }
            }
        }
    }
}

/** A button that names its agent for TalkBack. */
@Composable
private fun Action(text: String, agent: String, variant: LiteButtonVariant = LiteButtonVariant.Filled, onClick: () -> Unit) {
    LiteButton(onClick, Modifier.semantics { contentDescription = "$text, $agent" }, variant) { Text(text) }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TitleBar(title: String) {
    LiteTopAppBar({ Text(title) }, variant = LiteTopAppBarVariant.Large)
}
