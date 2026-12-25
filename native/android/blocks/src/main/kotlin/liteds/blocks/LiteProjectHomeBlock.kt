package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteActivityFeed
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteDataTone
import liteds.components.LiteFeedItem
import liteds.components.LiteIconButton
import liteds.components.LiteLinearProgressIndicator
import liteds.components.LiteListItem
import liteds.components.LitePerson
import liteds.components.LitePresence
import liteds.components.LitePresenceBar
import liteds.components.LiteTimeline
import liteds.components.LiteTimelineItem
import liteds.components.LiteTimelineState
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words and the example project of [LiteProjectHomeBlock]. Replace them with your own. */
public data class LiteProjectHomeContent(
    val title: String = "Website refresh",
    val about: String = "A faster site with one clear path to a sign-up. Live on 16 January.",
    val state: String = "On track",
    val back: String = "Back",
    val add: String = "New task",
    val progress: String = "12 of 18 tasks done",
    val done: Float = 0.67f,
    val steps: String = "Milestones",
    val milestones: List<LiteTimelineItem> = listOf(
        LiteTimelineItem("Design agreed", "4 Dec"),
        LiteTimelineItem("First version to click", "18 Dec"),
        LiteTimelineItem("Tests with customers", "8 Jan", "Five people, 30 minutes each.", LiteTimelineState.Current),
        LiteTimelineItem("Go live", "16 Jan", state = LiteTimelineState.Upcoming),
    ),
    val news: String = "What is new",
    val activity: List<LiteFeedItem> = listOf(
        LiteFeedItem(
            "1", LitePerson("bima", "Bima Surya"), "finished", "Menu for small phones", "20 min ago",
            icon = LiteBlockIcons.CheckCircle, tone = LiteDataTone.Green, isNew = true,
        ),
        LiteFeedItem(
            "2", LitePerson("nadia", "Nadia Lestari"), "added", "Test plan.pdf", "2 hours ago",
            icon = LiteBlockIcons.Paperclip, tone = LiteDataTone.Blue,
        ),
        LiteFeedItem("3", LitePerson("dina", "Dina Kusuma"), "moved the launch to", "16 January", "Yesterday"),
    ),
    val files: String = "Files",
    val allFiles: String = "All files",
    val list: List<LiteProjectFile> = listOf(
        LiteProjectFile("design", "Design", "14 files", isFolder = true),
        LiteProjectFile("texts", "Texts, final.txt", "18 KB"),
        LiteProjectFile("plan", "Test plan.pdf", "240 KB"),
    ),
    val people: List<LitePresence> = listOf(
        LitePresence(LitePerson("dina", "Dina Kusuma")),
        LitePresence(LitePerson("bima", "Bima Surya")),
        LitePresence(LitePerson("nadia", "Nadia Lestari"), isAway = true),
    ),
)

/** One file or folder on [LiteProjectHomeBlock]. */
public data class LiteProjectFile(val id: String, val name: String, val details: String, val isFolder: Boolean = false)

/** The first page of a project: how far it is, what comes next, what changed, and the files people ask for. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteProjectHomeBlock(
    onAdd: () -> Unit,
    onOpenActivity: (id: String) -> Unit,
    onOpenFile: (id: String) -> Unit,
    onAllFiles: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteProjectHomeContent = LiteProjectHomeContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
                actions = { LiteIconButton(onAdd) { Icon(LiteBlockIcons.Add, content.add) } },
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.about, color = colors.fgMuted)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Pill(content.state, colors.success, colors.successSubtle)
                Spacer(Modifier.weight(1f))
                LitePresenceBar(content.people)
            }
            Column(Modifier.semantics(mergeDescendants = true) {}, verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                Text(content.progress, style = MaterialTheme.typography.titleSmall)
                LiteLinearProgressIndicator({ content.done }, Modifier.fillMaxWidth())
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Heading(content.steps)
                LiteTimeline(content.milestones, Modifier.padding(top = LiteSpace.S3))
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Heading(content.news)
                LiteActivityFeed(content.activity, Modifier.padding(top = LiteSpace.S3)) { onOpenActivity(it.id) }
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined, contentPadding = PaddingValues(0.dp)) {
                Row(Modifier.padding(start = LiteSpace.S4, end = LiteSpace.S1), verticalAlignment = Alignment.CenterVertically) {
                    Heading(content.files, Modifier.weight(1f))
                    LiteButton(onAllFiles, variant = LiteButtonVariant.Text) { Text(content.allFiles) }
                }
                content.list.forEach { file ->
                    LiteListItem(
                        { Text(file.name) },
                        supporting = { Text(file.details) },
                        leading = { Icon(if (file.isFolder) LiteBlockIcons.Folder else LiteBlockIcons.File, contentDescription = null) },
                        onClick = { onOpenFile(file.id) },
                    )
                }
            }
        }
    }
}

@Composable
private fun Heading(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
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
