package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCurrencyInput
import liteds.components.LiteExposedDropdownMenu
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteNumberInput
import liteds.components.LitePeoplePicker
import liteds.components.LitePerson
import liteds.components.LiteSwitch
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Something the agent of [LiteAgentSetupBlock] may use. */
public data class LiteAgentTool(val id: String, val name: String, val details: String, val isOn: Boolean = false)

/** What people filled in on [LiteAgentSetupBlock]. [model] is a place in the list of models. */
public data class LiteAgentDraft(
    val name: String,
    val task: String,
    val model: Int,
    val toolIds: Set<String>,
    val steps: Int,
    val budget: Double,
    val approverIds: List<String>,
)

/** The words of [LiteAgentSetupBlock]. The defaults are an example: replace them with your own. */
public data class LiteAgentSetupContent(
    val title: String = "New agent",
    val lead: String = "Say what it is for, what it may do and when it has to ask.",
    val back: String = "Back",
    val job: String = "Job",
    val name: String = "Name",
    val nameValue: String = "Inbox helper",
    val task: String = "What should it do?",
    val taskValue: String = "Read new mail every morning. Sort it by customer, and draft an answer to simple questions.",
    val model: String = "Model",
    val models: List<String> = listOf("Fast, for simple work", "Deep, thinks longer"),
    val tools: String = "Tools",
    val toolsLead: String = "It can only use what you turn on.",
    val toolList: List<LiteAgentTool> = listOf(
        LiteAgentTool("mail", "Mail", "Read messages and write drafts", isOn = true),
        LiteAgentTool("calendar", "Calendar", "See when you are free", isOn = true),
        LiteAgentTool("send", "Send mail", "Answer without asking you"),
    ),
    val limits: String = "Limits",
    val limitsLead: String = "It stops and asks when it reaches one.",
    val steps: String = "Steps in one run",
    val budget: String = "Budget for a month",
    val currency: String = "USD",
    val approvers: String = "Who can say yes",
    val approversHint: String = "They get a message when the agent needs an answer.",
    val people: List<LitePerson> = listOf(
        LitePerson("ana", "Ana Putri", "Design"),
        LitePerson("bima", "Bima Surya", "Finance"),
        LitePerson("dina", "Dina Kusuma", "Support"),
    ),
    val test: String = "Try it first",
    val create: String = "Create agent",
)

/** A new agent in three parts: its job, the tools it may use, and the limits where it stops and asks a person. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteAgentSetupBlock(
    onCreate: (LiteAgentDraft) -> Unit,
    onTest: (LiteAgentDraft) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteAgentSetupContent = LiteAgentSetupContent(),
) {
    var name by rememberSaveable { mutableStateOf(content.nameValue) }
    var task by rememberSaveable { mutableStateOf(content.taskValue) }
    var model by rememberSaveable { mutableIntStateOf(0) }
    var tools by remember { mutableStateOf(content.toolList.filter { it.isOn }.map { it.id }.toSet()) }
    var steps by rememberSaveable { mutableStateOf<Double?>(20.0) }
    var budget by rememberSaveable { mutableStateOf<Double?>(25.0) }
    var approvers by remember { mutableStateOf(content.people.take(1)) }
    val complete = name.isNotBlank() && task.isNotBlank() && steps != null && budget != null
    fun draft() = LiteAgentDraft(name.trim(), task.trim(), model, tools, steps?.toInt() ?: 0, budget ?: 0.0, approvers.map { it.id })

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
        bottomBar = {
            Row(Modifier.navigationBarsPadding().padding(LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S2)) {
                LiteButton({ onTest(draft()) }, Modifier.weight(1f), LiteButtonVariant.Outlined, enabled = complete) { Text(content.test) }
                LiteButton({ onCreate(draft()) }, Modifier.weight(1f), enabled = complete) { Text(content.create) }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.lead, color = LiteTheme.colors.fgMuted)
            Heading(content.job)
            LiteTextField(name, { name = it }, Modifier.fillMaxWidth(), label = { Text(content.name) }, singleLine = true)
            LiteTextField(task, { task = it }, Modifier.fillMaxWidth(), label = { Text(content.task) }, minLines = 4)
            LiteExposedDropdownMenu(content.models, model, { model = it }, content.model, Modifier.fillMaxWidth())
            LiteHorizontalDivider()
            Heading(content.tools, content.toolsLead)
            content.toolList.forEach { tool ->
                val isOn = tool.id in tools
                Row(
                    Modifier.fillMaxWidth().toggleable(isOn, role = Role.Switch) { tools = if (it) tools + tool.id else tools - tool.id },
                    Arrangement.spacedBy(LiteSpace.S4),
                    Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(tool.name)
                        Text(tool.details, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                    LiteSwitch(isOn, null)
                }
            }
            LiteHorizontalDivider()
            Heading(content.limits, content.limitsLead)
            LiteNumberInput(steps, { steps = it }, content.steps, Modifier.fillMaxWidth(), min = 1.0, max = 100.0, step = 5.0)
            LiteCurrencyInput(budget, { budget = it }, content.budget, content.currency, Modifier.fillMaxWidth(), decimals = 0)
            LitePeoplePicker(
                content.people, approvers, { approvers = it }, content.approvers, Modifier.fillMaxWidth(), supportingText = content.approversHint,
            )
        }
    }
}

@Composable
private fun Heading(title: String, lead: String? = null) {
    Column {
        Text(title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
        if (lead != null) Text(lead, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
    }
}
