package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteExtendedFab
import liteds.components.LiteIconButton
import liteds.components.LiteLinearProgressIndicator
import liteds.components.LiteListItem
import liteds.components.LiteSwitch
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** How a source is doing, in [LiteKnowledgeSourcesBlock]. */
public enum class LiteSourceStatus { Ready, Syncing, Error }

/** A place the assistant reads from, in [LiteKnowledgeSourcesBlock]. */
public data class LiteKnowledgeSource(
    val id: String,
    val name: String,
    /** How fresh it is, or what is wrong with it. */
    val details: String,
    val icon: ImageVector,
    val status: LiteSourceStatus = LiteSourceStatus.Ready,
    val isOn: Boolean = true,
    /** How much of it is read while it syncs, from 0 to 1. */
    val progress: Float = 0f,
)

/** The words of [LiteKnowledgeSourcesBlock]. The defaults are an example: replace them with your own. */
public data class LiteKnowledgeSourcesContent(
    val title: String = "Knowledge",
    val back: String = "Back",
    val lead: String = "What the assistant can read when it answers.",
    val add: String = "Add source",
    val sources: List<LiteKnowledgeSource> = listOf(
        LiteKnowledgeSource("handbook", "Company handbook", "42 pages, read today at 8:00", LiteBlockIcons.Book),
        LiteKnowledgeSource(
            "files",
            "Project files",
            "Reading 318 files",
            LiteBlockIcons.Folder,
            LiteSourceStatus.Syncing,
            progress = 0.6f,
        ),
        LiteKnowledgeSource(
            "help",
            "Help center",
            "The sign-in has expired, so answers may be out of date.",
            LiteBlockIcons.Globe,
            LiteSourceStatus.Error,
        ),
    ),
    val retry: String = "Sign in again",
)

/**
 * The places the assistant reads from, how fresh each one is, what is wrong with it, and a switch to leave it out.
 *
 * @param sources the sources as they are now, to start with the ones in [content].
 */
@Composable
public fun LiteKnowledgeSourcesBlock(
    sources: List<LiteKnowledgeSource>,
    onUseChange: (id: String, isOn: Boolean) -> Unit,
    onRetry: (id: String) -> Unit,
    onAdd: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteKnowledgeSourcesContent = LiteKnowledgeSourcesContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(
        modifier = modifier,
        topBar = { BackBar(content.title, content.back, onBack) },
        floatingActionButton = {
            LiteExtendedFab({ Text(content.add) }, { Icon(LiteBlockIcons.Add, contentDescription = null) }, onAdd)
        },
    ) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item {
                Text(
                    content.lead,
                    Modifier.padding(LiteSpace.S4, LiteSpace.S2),
                    color = colors.fgMuted,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            items(sources, key = { it.id }) { source ->
                val change = { isOn: Boolean -> onUseChange(source.id, isOn) }
                LiteListItem(
                    { Text(source.name) },
                    Modifier.toggleable(source.isOn, role = Role.Switch, onValueChange = change),
                    supporting = {
                        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                            Text(source.details, color = if (source.status == LiteSourceStatus.Error) colors.warning else colors.fgMuted)
                            if (source.status == LiteSourceStatus.Syncing) {
                                LiteLinearProgressIndicator({ source.progress }, Modifier.fillMaxWidth())
                            }
                            if (source.status == LiteSourceStatus.Error) {
                                LiteButton({ onRetry(source.id) }, variant = LiteButtonVariant.Outlined) { Text(content.retry) }
                            }
                        }
                    },
                    leading = { IconTile(source.icon) },
                    trailing = { LiteSwitch(source.isOn, onCheckedChange = null, showCheck = true) },
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

@Composable
private fun IconTile(icon: ImageVector, color: Color = LiteTheme.colors.fgMuted, container: Color = LiteTheme.colors.muted) {
    Box(Modifier.size(LiteSpace.S10).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
}
