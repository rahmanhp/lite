package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.input.clearText
import androidx.compose.foundation.text.input.rememberTextFieldState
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
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteApproval
import liteds.components.LiteApprovalStatus
import liteds.components.LiteArtifactPanel
import liteds.components.LiteConversation
import liteds.components.LiteMessage
import liteds.components.LiteMessageFrom
import liteds.components.LitePromptInput
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTask
import liteds.components.LiteTaskList
import liteds.components.LiteVerticalDivider
import liteds.components.LiteWorkStatus
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A version of the page in [LiteAgentWorkspaceBlock]. Replace it with what your agent makes. */
public data class LitePageDraft(val title: String, val date: String, val text: String)

/** The words of [LiteAgentWorkspaceBlock]. The defaults are an example: replace them with your own. */
public data class LiteAgentWorkspaceContent(
    val work: String = "Work",
    val result: String = "Result",
    val turns: List<LiteChatTurn> = listOf(
        LiteChatTurn("ask", "Make a page for our open day on 16 January.", isFromUser = true),
        LiteChatTurn("answer", "The page is ready to look at."),
    ),
    val tasks: List<LiteTask> = listOf(
        LiteTask("read", "Read the notes", LiteWorkStatus.Done),
        LiteTask("write", "Write the page", LiteWorkStatus.Done),
        LiteTask("check", "Check it on a phone", LiteWorkStatus.Done),
        LiteTask("publish", "Put it online", LiteWorkStatus.Waiting),
    ),
    val publish: String = "Put this page online?",
    val publishDetails: String = "Anyone with the link can see it.",
    val online: String = "The page is online",
    val private: String = "The page stays private",
    val change: String = "Ask for a change",
    val pageTitle: String = "Open day page",
    val pageType: String = "Web page",
    val versions: List<LitePageDraft> = listOf(
        LitePageDraft("Come and see the studio", "16 January, 10:00 to 16:00", "Meet the team, try the tools and take a print home."),
        LitePageDraft(
            "An open day for everyone",
            "16 January, 10:00 to 16:00",
            "Meet the team, try the tools and take a print home. Children are welcome.",
        ),
    ),
)

/**
 * An agent at work: the conversation with its tasks, and what it makes. A phone switches between the two, a wide screen
 * shows both.
 *
 * @param turns the conversation. The tasks follow the first turn, the question to publish follows the second.
 * @param publish whether the page may go online. [onPublish] gets the answer.
 * @param versions how many versions there are so far.
 * @param isWriting the agent works on the page: Send becomes Stop.
 */
@Composable
public fun LiteAgentWorkspaceBlock(
    turns: List<LiteChatTurn>,
    tasks: List<LiteTask>,
    onSend: (text: String) -> Unit,
    onStop: () -> Unit,
    publish: LiteApprovalStatus,
    onPublish: (Boolean) -> Unit,
    version: Int,
    versions: Int,
    onVersionChange: (Int) -> Unit,
    modifier: Modifier = Modifier,
    isWriting: Boolean = false,
    initiallyShowsResult: Boolean = false,
    content: LiteAgentWorkspaceContent = LiteAgentWorkspaceContent(),
) {
    var view by rememberSaveable { mutableIntStateOf(if (initiallyShowsResult) 1 else 0) }
    val draft = rememberTextFieldState()
    val work: @Composable (Modifier) -> Unit = { space ->
        Column(space) {
            LiteConversation(turns, { it.id }, { it.isFromUser }, Modifier.weight(1f)) { turn ->
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                    LiteMessage(turn.text, from = if (turn.isFromUser) LiteMessageFrom.User else LiteMessageFrom.Assistant)
                    if (turn.id == turns[0].id) LiteTaskList(tasks)
                    if (turn.id == turns.getOrNull(1)?.id) {
                        LiteApproval(
                            content.publish,
                            { onPublish(true) },
                            { onPublish(false) },
                            details = content.publishDetails,
                            status = publish,
                            result = when (publish) {
                                LiteApprovalStatus.Waiting -> null
                                LiteApprovalStatus.Approved -> content.online
                                LiteApprovalStatus.Denied -> content.private
                            },
                            allowAlways = false,
                        )
                    }
                }
            }
            LitePromptInput(
                draft,
                {
                    onSend(draft.text.toString().trim())
                    draft.clearText()
                },
                Modifier.padding(LiteSpace.S4, LiteSpace.S2),
                writing = isWriting,
                onStop = onStop,
                placeholder = content.change,
            )
        }
    }
    val result: @Composable (Modifier) -> Unit = { space ->
        val page = content.versions[version]
        LiteArtifactPanel(
            content.pageTitle,
            space.padding(LiteSpace.S4),
            details = content.pageType,
            icon = LiteBlockIcons.Globe,
            code = "<main>\n  <p>${page.date}</p>\n  <h1>${page.title}</h1>\n  <p>${page.text}</p>\n</main>",
            writing = isWriting,
            version = version,
            versions = versions,
            onVersionChange = onVersionChange,
        ) { Page(page) }
    }

    Scaffold(modifier) { padding ->
        BoxWithConstraints(Modifier.fillMaxSize().padding(padding).imePadding()) {
            if (maxWidth >= 840.dp) {
                Row {
                    work(Modifier.width(360.dp))
                    LiteVerticalDivider()
                    result(Modifier.weight(1f).fillMaxHeight())
                }
            } else {
                Column {
                    LiteSegmentedButtons(
                        listOf(content.work, content.result),
                        view,
                        { view = it },
                        Modifier.fillMaxWidth().padding(LiteSpace.S4, LiteSpace.S2),
                    )
                    if (view == 0) work(Modifier.weight(1f)) else result(Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable
private fun Page(page: LitePageDraft) {
    val colors = LiteTheme.colors
    Column(
        Modifier.fillMaxWidth().padding(LiteSpace.S6, LiteSpace.S12),
        verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Pill(page.date, colors.link, colors.primarySubtle)
        CenteredHeading(page.title)
        Text(page.text, color = colors.fgMuted, textAlign = TextAlign.Center)
    }
}

@Composable
private fun CenteredHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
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
