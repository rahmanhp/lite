package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteApproval
import liteds.components.LiteApprovalScope
import liteds.components.LiteApprovalStatus
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The answer to a [LiteApprovalRequest]. */
public enum class LiteApprovalAnswer { Once, Always, Denied }

/** Something an agent asks before it acts, in [LiteApprovalsInboxBlock]. [preview] is the exact content it wants to use. */
public data class LiteApprovalRequest(
    val id: String,
    val agent: String,
    val time: String,
    val title: String,
    val details: String,
    val preview: String,
    val canAllowAlways: Boolean = true,
)

/** The words of [LiteApprovalsInboxBlock]. The defaults are an example: replace them with your own. */
public data class LiteApprovalsInboxContent(
    val title: String = "Waiting for your yes",
    val lead: String = "Agents stop here before they do something that others will see or that costs money.",
    val waiting: (count: Int) -> String = { "Waiting ($it)" },
    val answered: (count: Int) -> String = { "Answered ($it)" },
    val empty: String = "Nothing waits for you",
    val emptyText: String = "Agents go on with their work and ask here when they need you.",
    val none: String = "Your answers will be listed here.",
    val results: Map<LiteApprovalAnswer, String> = mapOf(
        LiteApprovalAnswer.Once to "Allowed once, just now",
        LiteApprovalAnswer.Always to "Allowed from now on",
        LiteApprovalAnswer.Denied to "Not allowed. The agent was told.",
    ),
    val requests: List<LiteApprovalRequest> = listOf(
        LiteApprovalRequest(
            "email",
            "Inbox helper",
            "2 minutes ago",
            "Send this email to Bima Surya?",
            "It cannot be taken back after sending.",
            "Hi Bima, the final price list is attached. Could you check it before 15:00? Thank you, Ana",
        ),
        LiteApprovalRequest(
            "pay",
            "Bookkeeper",
            "20 minutes ago",
            "Pay invoice 1042?",
            "Rp4.200.000 to Studio Biru, from the main account.",
            "Matches order 318 from 2 December. Due tomorrow.",
            canAllowAlways = false,
        ),
        LiteApprovalRequest(
            "delete",
            "Customer list",
            "Yesterday",
            "Merge 12 double contacts?",
            "You can undo it for 30 days.",
            "Same email address, different spelling of the name. The newest entry stays.",
        ),
    ),
)

/**
 * Everything agents ask before they act, in one place: who asks, what happens, and the exact content they want to send.
 *
 * @param answers the answers so far, by the id of the request.
 */
@Composable
public fun LiteApprovalsInboxBlock(
    answers: Map<String, LiteApprovalAnswer>,
    onAnswer: (id: String, answer: LiteApprovalAnswer) -> Unit,
    modifier: Modifier = Modifier,
    bottomBar: @Composable () -> Unit = {},
    content: LiteApprovalsInboxContent = LiteApprovalsInboxContent(),
) {
    var view by rememberSaveable { mutableIntStateOf(0) }
    val (answered, waiting) = content.requests.partition { it.id in answers }
    val shown = if (view == 0) waiting else answered

    Scaffold(modifier = modifier, topBar = { TitleBar(content.title) }, bottomBar = bottomBar) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S6),
        ) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                    Text(content.lead, color = LiteTheme.colors.fgMuted)
                    LiteSegmentedButtons(
                        listOf(content.waiting(waiting.size), content.answered(answered.size)),
                        view,
                        { view = it },
                        Modifier.fillMaxWidth(),
                    )
                }
            }
            items(shown, key = { it.id }) { request ->
                Request(request, answers[request.id], content) { onAnswer(request.id, it) }
            }
            if (shown.isEmpty()) item { if (view == 0) AllDone(content) else Text(content.none, color = LiteTheme.colors.fgMuted) }
        }
    }
}

@Composable
private fun Request(
    request: LiteApprovalRequest,
    answer: LiteApprovalAnswer?,
    content: LiteApprovalsInboxContent,
    onAnswer: (LiteApprovalAnswer) -> Unit,
) {
    val colors = LiteTheme.colors
    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(request.agent, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall)
            Text(request.time, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
        }
        Text(
            request.preview,
            Modifier.fillMaxWidth().background(colors.muted, RoundedCornerShape(LitePlatform.RadiusCard)).padding(LiteSpace.S4),
            style = MaterialTheme.typography.bodyMedium,
        )
        LiteApproval(
            request.title,
            { onAnswer(if (it == LiteApprovalScope.Always) LiteApprovalAnswer.Always else LiteApprovalAnswer.Once) },
            { onAnswer(LiteApprovalAnswer.Denied) },
            details = request.details,
            status = when (answer) {
                null -> LiteApprovalStatus.Waiting
                LiteApprovalAnswer.Denied -> LiteApprovalStatus.Denied
                else -> LiteApprovalStatus.Approved
            },
            result = answer?.let { content.results[it] },
            allowAlways = request.canAllowAlways,
        )
    }
}

@Composable
private fun AllDone(content: LiteApprovalsInboxContent) {
    val colors = LiteTheme.colors
    Column(
        Modifier.fillMaxWidth().padding(vertical = LiteSpace.S10).semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
        verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        BigIcon(LiteBlockIcons.CheckCircle, colors.success, colors.successSubtle)
        Text(content.empty, style = MaterialTheme.typography.titleMedium)
        Text(content.emptyText, color = colors.fgMuted, textAlign = TextAlign.Center)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TitleBar(title: String) {
    LiteTopAppBar({ Text(title) }, variant = LiteTopAppBarVariant.Large)
}

@Composable
private fun BigIcon(icon: ImageVector, color: Color, container: Color) {
    Box(Modifier.size(72.dp).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
}
