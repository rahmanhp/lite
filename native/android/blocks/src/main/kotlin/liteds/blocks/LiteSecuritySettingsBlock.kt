package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteSwitch
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Where someone is signed in, in [LiteSecuritySettingsBlock]. */
public data class LiteSession(
    val id: String,
    val name: String,
    val details: String,
    val isPhone: Boolean = false,
    val isCurrent: Boolean = false,
)

/** A passkey in [LiteSecuritySettingsBlock]. */
public data class LitePasskey(val id: String, val name: String, val details: String)

/** The words of [LiteSecuritySettingsBlock]. The defaults are an example: replace them with your own. */
public data class LiteSecuritySettingsContent(
    val title: String = "Security",
    val back: String = "Back",
    val twoStep: String = "Two-step sign-in",
    val twoStepDetails: String = "Ask for a code from your authenticator app.",
    val passkeys: String = "Passkeys",
    val passkeyList: List<LitePasskey> = listOf(LitePasskey("pixel", "Pixel passkey", "Added 12 November, last used today")),
    val addPasskey: String = "Add passkey",
    val sessions: String = "Active sessions",
    val sessionList: List<LiteSession> = listOf(
        LiteSession("android", "Lite on Android", "Jakarta, now", isPhone = true, isCurrent = true),
        LiteSession("chrome", "Chrome on Windows", "Jakarta, 2 hours ago"),
        LiteSession("tablet", "Lite on a tablet", "Bandung, 3 days ago", isPhone = true),
    ),
    val current: String = "This device",
    val signOut: String = "Sign out",
    val signOutOf: (name: String) -> String = { "Sign out of $it" },
    val signOutAll: String = "Sign out of all other devices",
)

/** Two-step sign-in, passkeys and the devices in use, each with a way to sign it out. */
@Composable
public fun LiteSecuritySettingsBlock(
    twoStep: Boolean,
    onTwoStepChange: (Boolean) -> Unit,
    onOpenPasskey: (id: String) -> Unit,
    onAddPasskey: () -> Unit,
    onSignOut: (sessionId: String) -> Unit,
    onSignOutAll: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteSecuritySettingsContent = LiteSecuritySettingsContent(),
) {
    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            SwitchRow(content.twoStep, twoStep, onTwoStepChange, content.twoStepDetails)
            LiteHorizontalDivider(Modifier.padding(vertical = LiteSpace.S2))
            GroupTitle(content.passkeys)
            content.passkeyList.forEach { passkey ->
                LiteListItem(
                    { Text(passkey.name) },
                    supporting = { Text(passkey.details) },
                    leading = { IconTile(LiteBlockIcons.Fingerprint) },
                    onClick = { onOpenPasskey(passkey.id) },
                )
            }
            LiteListItem({ Text(content.addPasskey) }, leading = { IconTile(LiteBlockIcons.Add) }, onClick = onAddPasskey)
            LiteHorizontalDivider(Modifier.padding(vertical = LiteSpace.S2))
            GroupTitle(content.sessions)
            content.sessionList.forEach { session ->
                LiteListItem(
                    { Text(session.name) },
                    supporting = { Text(session.details) },
                    leading = { IconTile(if (session.isPhone) LiteBlockIcons.Phone else LiteBlockIcons.Laptop) },
                    trailing = {
                        if (session.isCurrent) {
                            Pill(content.current, LiteTheme.colors.success, LiteTheme.colors.successSubtle)
                        } else {
                            val label = content.signOutOf(session.name)
                            LiteButton(
                                { onSignOut(session.id) },
                                Modifier.semantics { contentDescription = label },
                                LiteButtonVariant.Text,
                            ) { Text(content.signOut) }
                        }
                    },
                )
            }
            if (content.sessionList.any { !it.isCurrent }) {
                LiteButton(onSignOutAll, Modifier.padding(LiteSpace.S4), LiteButtonVariant.Outlined) { Text(content.signOutAll) }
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

@Composable
private fun GroupTitle(text: String) {
    Text(
        text,
        Modifier.padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S2).semantics { heading() },
        color = LiteTheme.colors.link,
        style = MaterialTheme.typography.titleSmall,
    )
}

/** The whole row is the switch, so it is easy to hit and TalkBack reads it once. */
@Composable
private fun SwitchRow(title: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit, details: String) {
    LiteListItem(
        { Text(title) },
        Modifier.toggleable(checked, role = Role.Switch, onValueChange = onCheckedChange),
        supporting = { Text(details) },
        trailing = { LiteSwitch(checked, onCheckedChange = null, showCheck = true) },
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
