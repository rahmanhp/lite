package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteCoachmark
import liteds.components.LiteCoachmarkState
import liteds.components.LiteCoachmarkStep
import liteds.components.LiteExtendedFab
import liteds.components.LiteIconButton
import liteds.components.LiteTopAppBar
import liteds.components.liteCoachmarkTarget
import liteds.components.rememberLiteCoachmarkState
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteProductTourBlock]. The defaults are an example: replace them with your own. */
public data class LiteProductTourContent(
    val title: String = "Projects",
    val invite: String = "Invite",
    val create: String = "New project",
    val report: String = "Weekly report",
    val reportText: String = "Sent every Monday at 9:00",
    val open: String = "Open",
    /** A name with what is done. */
    val projects: List<Pair<String, String>> = listOf(
        "Website refresh" to "12 of 18 tasks done",
        "Spring campaign" to "3 of 9 tasks done",
    ),
    val help: String = "New here? Three stops, less than a minute.",
    val start: String = "Take the tour",
    val again: String = "Take it again",
    val done: String = "That is all. Start with a project of your own.",
    /** The targets are "create", "invite" and "report". */
    val steps: List<LiteCoachmarkStep> = listOf(
        LiteCoachmarkStep("create", "Start here", "A project holds the tasks, files and people of one goal."),
        LiteCoachmarkStep("invite", "Bring your team", "People you invite see only the projects you share."),
        LiteCoachmarkStep("report", "Read it on Monday", "The report sums up the week, so you can skip the status meeting."),
    ),
)

/** A short tour on top of the real screen. It starts when people ask for it, and they can leave at any stop. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteProductTourBlock(
    onCreate: () -> Unit,
    onInvite: () -> Unit,
    onOpenReport: () -> Unit,
    modifier: Modifier = Modifier,
    tour: LiteCoachmarkState = rememberLiteCoachmarkState(),
    content: LiteProductTourContent = LiteProductTourContent(),
) {
    var isDone by rememberSaveable { mutableStateOf(false) }
    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                actions = {
                    LiteIconButton(onInvite, Modifier.liteCoachmarkTarget(tour, "invite")) { Icon(LiteBlockIcons.Users, content.invite) }
                },
            )
        },
        floatingActionButton = {
            LiteExtendedFab(
                { Text(content.create) },
                { Icon(LiteBlockIcons.Add, content.create) },
                onCreate,
                Modifier.liteCoachmarkTarget(tour, "create"),
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            Arrangement.spacedBy(LiteSpace.S4),
        ) {
            content.projects.forEach { (name, text) ->
                LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                    Text(name, style = MaterialTheme.typography.titleMedium)
                    Text(text, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                }
            }
            LiteCard(Modifier.fillMaxWidth().liteCoachmarkTarget(tour, "report"), LiteCardVariant.Outlined) {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(content.report, style = MaterialTheme.typography.titleMedium)
                        Text(content.reportText, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                    LiteButton(onOpenReport, variant = LiteButtonVariant.Text) { Text(content.open) }
                }
            }
            Column(
                Modifier
                    .fillMaxWidth()
                    .background(LiteTheme.colors.muted, RoundedCornerShape(LitePlatform.RadiusCard))
                    .padding(LiteSpace.S4),
                Arrangement.spacedBy(LiteSpace.S3),
            ) {
                Text(if (isDone) content.done else content.help, Modifier.semantics { liveRegion = LiveRegionMode.Polite })
                LiteButton(tour::start, variant = LiteButtonVariant.Tonal) { Text(if (isDone) content.again else content.start) }
            }
        }
    }
    LiteCoachmark(tour, content.steps) { isDone = true }
}
