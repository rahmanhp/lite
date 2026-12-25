package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** An app that can be linked, in [LiteConnectedAppsBlock]. Use the logos of Lite Logos for real apps. */
public data class LiteConnectedApp(
    val id: String,
    val name: String,
    val details: String,
    val icon: ImageVector,
    val isConnected: Boolean = false,
)

/** The words of [LiteConnectedAppsBlock]. The defaults are an example: replace them with your own. */
public data class LiteConnectedAppsContent(
    val title: String = "Connected apps",
    val back: String = "Back",
    val lead: String = "Bring your other tools in. You can disconnect them at any time.",
    val connect: String = "Connect",
    val disconnect: String = "Disconnect",
    val label: (action: String, app: String) -> String = { action, app -> "$action $app" },
    val apps: List<LiteConnectedApp> = listOf(
        LiteConnectedApp("calendar", "Calendar", "Shows due dates next to your events.", LiteBlockIcons.Calendar, isConnected = true),
        LiteConnectedApp("chat", "Team chat", "Posts updates to a channel you choose.", LiteBlockIcons.Chat, isConnected = true),
        LiteConnectedApp("storage", "Cloud storage", "Attaches files without uploading them again.", LiteBlockIcons.Cloud),
        LiteConnectedApp("code", "Code host", "Links branches and changes to tasks.", LiteBlockIcons.Branch),
    ),
)

/**
 * The apps people can link, what each one does, and whether it is on.
 *
 * @param apps the apps as they are now, to start with the ones in [content].
 */
@Composable
public fun LiteConnectedAppsBlock(
    apps: List<LiteConnectedApp>,
    onConnect: (id: String) -> Unit,
    onDisconnect: (id: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteConnectedAppsContent = LiteConnectedAppsContent(),
) {
    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item {
                Text(
                    content.lead,
                    Modifier.padding(LiteSpace.S4, LiteSpace.S2),
                    color = LiteTheme.colors.fgMuted,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            items(apps, key = { it.id }) { app ->
                val action = if (app.isConnected) content.disconnect else content.connect
                val label = content.label(action, app.name)
                LiteListItem(
                    { Text(app.name) },
                    supporting = { Text(app.details) },
                    leading = { IconTile(app.icon) },
                    trailing = {
                        LiteButton(
                            { if (app.isConnected) onDisconnect(app.id) else onConnect(app.id) },
                            Modifier.semantics { contentDescription = label },
                            if (app.isConnected) LiteButtonVariant.Text else LiteButtonVariant.Tonal,
                        ) { Text(action) }
                    },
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
