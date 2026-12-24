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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.layout.AnimatedPane
import androidx.compose.material3.adaptive.layout.ListDetailPaneScaffoldRole
import androidx.compose.material3.adaptive.layout.PaneAdaptedValue
import androidx.compose.material3.adaptive.navigation.NavigableListDetailPaneScaffold
import androidx.compose.material3.adaptive.navigation.rememberListDetailPaneScaffoldNavigator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import kotlinx.coroutines.launch
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.components.LiteVerticalDivider
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One item of [LiteListDetailBlock]; [facts] are the rows of its detail. */
public data class LiteProject(val id: String, val name: String, val summary: String, val facts: List<Pair<String, String>>)

/** The words of [LiteListDetailBlock]. The defaults are an example: replace them with your own. */
public data class LiteListDetailContent(
    val title: String = "Projects",
    val back: String = "Back to projects",
    val nothingOpen: String = "Choose a project to see it here.",
    val projects: List<LiteProject> = listOf(
        LiteProject(
            "website",
            "Website redesign",
            "Due 12 Jan",
            listOf("Owner" to "Ana Putri", "Due" to "12 Jan", "Status" to "In progress", "Tasks" to "8 of 12"),
        ),
        LiteProject(
            "app",
            "Mobile app",
            "Due 3 Feb",
            listOf("Owner" to "Budi Santoso", "Due" to "3 Feb", "Status" to "In progress", "Tasks" to "5 of 20"),
        ),
        LiteProject(
            "brand",
            "Brand refresh",
            "Due 20 Feb",
            listOf("Owner" to "Citra Lestari", "Due" to "20 Feb", "Status" to "Planned", "Tasks" to "0 of 9"),
        ),
        LiteProject("q3", "Q3 report", "Done", listOf("Owner" to "Dewi Anggraini", "Due" to "30 Sep", "Status" to "Done", "Tasks" to "6 of 6")),
    ),
)

/**
 * A list and its detail that follow the space: one after the other on a phone and on the cover screen of a foldable, side by
 * side on a tablet and on the open foldable, where the edge between them sits on the fold. The open item stays open when the
 * device folds, unfolds or turns.
 *
 * @param initialId the item that is open first.
 */
@OptIn(ExperimentalMaterial3AdaptiveApi::class, ExperimentalMaterial3Api::class)
@Composable
public fun LiteListDetailBlock(modifier: Modifier = Modifier, initialId: String? = null, content: LiteListDetailContent = LiteListDetailContent()) {
    val navigator = rememberListDetailPaneScaffoldNavigator<String>()
    val scope = rememberCoroutineScope()
    LaunchedEffect(initialId) {
        if (initialId != null) navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, initialId)
    }
    val openId = navigator.currentDestination?.contentKey
    val sideBySide = navigator.scaffoldValue[ListDetailPaneScaffoldRole.List] == PaneAdaptedValue.Expanded &&
        navigator.scaffoldValue[ListDetailPaneScaffoldRole.Detail] == PaneAdaptedValue.Expanded

    NavigableListDetailPaneScaffold(
        navigator,
        modifier = modifier.background(LiteTheme.colors.bg),
        listPane = {
            AnimatedPane {
                Row {
                    Scaffold(
                        Modifier.weight(1f),
                        topBar = { LiteTopAppBar({ Text(content.title) }, variant = LiteTopAppBarVariant.Large) },
                    ) { padding ->
                        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
                            items(content.projects, key = { it.id }) { project ->
                                ProjectRow(project, sideBySide && project.id == openId) {
                                    scope.launch { navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, project.id) }
                                }
                            }
                        }
                    }
                    if (sideBySide) LiteVerticalDivider()
                }
            }
        },
        detailPane = {
            AnimatedPane {
                val project = content.projects.find { it.id == openId }
                if (project == null) {
                    Box(Modifier.fillMaxSize(), Alignment.Center) { Text(content.nothingOpen, color = LiteTheme.colors.fgMuted) }
                } else {
                    Scaffold(
                        topBar = {
                            LiteTopAppBar(
                                { Text(project.name) },
                                navigationIcon = {
                                    if (!sideBySide) {
                                        LiteIconButton({ scope.launch { navigator.navigateBack() } }) { Icon(LiteBlockIcons.Back, content.back) }
                                    }
                                },
                            )
                        },
                    ) { padding ->
                        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
                            project.facts.forEach { (name, value) -> LiteListItem({ Text(name) }, supporting = { Text(value) }) }
                        }
                    }
                }
            }
        },
    )
}

@Composable
private fun ProjectRow(project: LiteProject, selected: Boolean, onOpen: () -> Unit) {
    val colors = LiteTheme.colors
    Row(
        Modifier
            .padding(horizontal = LiteSpace.S2)
            .clip(RoundedCornerShape(LitePlatform.RadiusCard))
            .background(if (selected) colors.muted else colors.bg)
            .selectable(selected, role = Role.Button, onClick = onOpen)
            .fillMaxWidth()
            .padding(LiteSpace.S3),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        // The letter only repeats the name, so TalkBack skips it.
        Box(Modifier.size(LiteSpace.S10).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
            Text(project.name.take(1), color = colors.link, style = MaterialTheme.typography.titleMedium)
        }
        Column {
            Text(project.name)
            Text(project.summary, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
        }
    }
}
