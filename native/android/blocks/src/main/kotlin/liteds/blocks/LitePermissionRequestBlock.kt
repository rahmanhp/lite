package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteListItem
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Something the app may ask for, in [LitePermissionRequestBlock]. */
public data class LitePermission(val id: String, val name: String, val details: String, val icon: ImageVector)

/** The words of [LitePermissionRequestBlock]. The defaults are an example: replace them with your own. */
public data class LitePermissionRequestContent(
    val heading: String = "Before you start",
    val lead: String = "Allow only what you need. You can change this later in Settings.",
    val permissions: List<LitePermission> = listOf(
        LitePermission("notifications", "Notifications", "Hear about replies and due dates. No marketing.", LiteBlockIcons.Bell),
        LitePermission("camera", "Camera", "Scan a document straight into a project.", LiteBlockIcons.Camera),
        LitePermission("location", "Location", "Find meeting rooms near you, only while the app is open.", LiteBlockIcons.Location),
    ),
    val allow: String = "Allow",
    val allowThis: (name: String) -> String = { "Allow ${it.lowercase()}" },
    val allowed: String = "Allowed",
    val later: String = "Not now",
    val next: String = "Continue",
)

/**
 * Why each permission helps, before the system asks. Every one is optional, and people can go on without them.
 *
 * @param allowed the ids of the permissions the system has given.
 * @param onAllow ask the system for this permission here.
 */
@Composable
public fun LitePermissionRequestBlock(
    allowed: Set<String>,
    onAllow: (id: String) -> Unit,
    onContinue: () -> Unit,
    modifier: Modifier = Modifier,
    content: LitePermissionRequestContent = LitePermissionRequestContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(
        modifier = modifier,
        bottomBar = {
            LiteButton(
                onContinue,
                Modifier.navigationBarsPadding().padding(LiteSpace.S4).fillMaxWidth(),
                if (allowed.isEmpty()) LiteButtonVariant.Text else LiteButtonVariant.Filled,
            ) { Text(if (allowed.isEmpty()) content.later else content.next) }
        },
    ) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            Column(Modifier.padding(LiteSpace.S4, LiteSpace.S8), Arrangement.spacedBy(LiteSpace.S2)) {
                Text(content.heading, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineMedium)
                Text(content.lead, color = colors.fgMuted)
            }
            content.permissions.forEach { permission ->
                LiteListItem(
                    { Text(permission.name) },
                    supporting = { Text(permission.details) },
                    leading = { IconTile(permission.icon, colors.link, colors.primarySubtle) },
                    trailing = {
                        if (permission.id in allowed) {
                            Row(
                                Modifier.semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
                                Arrangement.spacedBy(LiteSpace.S1),
                                Alignment.CenterVertically,
                            ) {
                                Icon(LiteBlockIcons.CheckCircle, contentDescription = null, Modifier.size(LitePlatform.IconControl), colors.success)
                                Text(content.allowed, color = colors.success, style = MaterialTheme.typography.labelLarge)
                            }
                        } else {
                            val label = content.allowThis(permission.name)
                            LiteButton(
                                { onAllow(permission.id) },
                                Modifier.semantics { contentDescription = label },
                                LiteButtonVariant.Tonal,
                            ) { Text(content.allow) }
                        }
                    },
                )
            }
        }
    }
}

@Composable
private fun IconTile(icon: ImageVector, color: Color = LiteTheme.colors.fgMuted, container: Color = LiteTheme.colors.muted) {
    Box(Modifier.size(LiteSpace.S10).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
}
