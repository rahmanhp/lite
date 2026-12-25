package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteListItem
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The connection as [LiteOfflineBlock] shows it. */
public enum class LiteConnection { Offline, Syncing, Online }

/** A change made on this device, in [LiteOfflineBlock]. */
public data class LitePendingChange(val id: String, val name: String, val details: String)

/** The words of [LiteOfflineBlock]. The defaults are an example: replace them with your own. */
public data class LiteOfflineContent(
    val title: String = "Projects",
    val offline: String = "You are offline",
    val offlineText: String = "Keep working. We save your changes here and send them later.",
    val syncing: String = "Back online",
    val syncingText: String = "Sending your changes…",
    val online: String = "Everything is saved",
    val onlineText: String = "All your changes are up to date.",
    val changes: String = "Changes on this device",
    val changeList: List<LitePendingChange> = listOf(
        LitePendingChange("website", "Website redesign", "Edited 2 minutes ago"),
        LitePendingChange("report", "Q3 report", "Edited 10 minutes ago"),
        LitePendingChange("notes", "Meeting notes", "Created 12 minutes ago"),
    ),
    val waiting: String = "Waiting",
    val saved: String = "Saved",
)

/**
 * Offline without panic: work goes on, the waiting changes are listed, and they are sent when the connection is back.
 *
 * @param connection follow `ConnectivityManager` for it.
 * @param bottomBar the navigation bar of the app, as in [LiteAppShellBlock].
 */
@Composable
public fun LiteOfflineBlock(
    connection: LiteConnection,
    onOpen: (id: String) -> Unit,
    modifier: Modifier = Modifier,
    bottomBar: @Composable () -> Unit = {},
    content: LiteOfflineContent = LiteOfflineContent(),
) {
    val colors = LiteTheme.colors
    val isOnline = connection == LiteConnection.Online
    Scaffold(modifier = modifier, topBar = { TitleBar(content.title) }, bottomBar = bottomBar) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item {
                val (title, text) = when (connection) {
                    LiteConnection.Offline -> content.offline to content.offlineText
                    LiteConnection.Syncing -> content.syncing to content.syncingText
                    LiteConnection.Online -> content.online to content.onlineText
                }
                Row(
                    Modifier
                        .padding(LiteSpace.S4, LiteSpace.S2)
                        .fillMaxWidth()
                        .background(if (isOnline) colors.successSubtle else colors.warningSubtle, RoundedCornerShape(LitePlatform.RadiusCard))
                        .padding(LiteSpace.S4)
                        .semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
                    horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                ) {
                    when (connection) {
                        LiteConnection.Offline -> Icon(LiteBlockIcons.WifiOff, contentDescription = null, tint = colors.warning)
                        LiteConnection.Syncing ->
                            CircularProgressIndicator(Modifier.size(LitePlatform.IconNav), color = colors.warning, strokeWidth = LiteBorder.Strong)
                        LiteConnection.Online -> Icon(LiteBlockIcons.CloudCheck, contentDescription = null, tint = colors.success)
                    }
                    Column {
                        Text(title, style = MaterialTheme.typography.titleMedium)
                        Text(text, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
            item { GroupTitle(content.changes) }
            items(content.changeList, key = { it.id }) { change ->
                LiteListItem(
                    { Text(change.name) },
                    supporting = { Text(change.details) },
                    trailing = {
                        if (isOnline) {
                            Pill(content.saved, colors.success, colors.successSubtle)
                        } else {
                            Pill(content.waiting, colors.fgMuted, colors.muted)
                        }
                    },
                    onClick = { onOpen(change.id) },
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TitleBar(title: String) {
    LiteTopAppBar({ Text(title) }, variant = LiteTopAppBarVariant.Large)
}

@Composable
private fun GroupTitle(text: String) {
    Text(
        text,
        Modifier.padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S2).semantics { heading() },
        color = LiteTheme.colors.link,
        style = MaterialTheme.typography.titleSmall,
    )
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
