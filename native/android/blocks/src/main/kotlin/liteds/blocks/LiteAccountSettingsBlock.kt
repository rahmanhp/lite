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
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteListItem
import liteds.components.LiteSwitch
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteAccountSettingsBlock]. The defaults are an example: replace them with your own. */
public data class LiteAccountSettingsContent(
    val title: String = "Settings",
    val account: String = "Account",
    val name: String = "Ana Putri",
    val email: String = "ana@example.com",
    val password: String = "Password",
    val passwordDetails: String = "Changed 3 months ago",
    val notifications: String = "Notifications",
    val push: String = "Push notifications",
    val pushDetails: String = "New comments and mentions",
    val emailUpdates: String = "Email updates",
    val signOut: String = "Sign out",
)

/** Grouped settings with switches and links to more detail. A switch works at once: there is no Save on a settings screen. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteAccountSettingsBlock(
    push: Boolean,
    onPushChange: (Boolean) -> Unit,
    emailUpdates: Boolean,
    onEmailUpdatesChange: (Boolean) -> Unit,
    onOpenProfile: () -> Unit,
    onOpenPassword: () -> Unit,
    onSignOut: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteAccountSettingsContent = LiteAccountSettingsContent(),
) {
    val scroll = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()

    Scaffold(
        modifier = modifier.nestedScroll(scroll.nestedScrollConnection),
        topBar = { LiteTopAppBar({ Text(content.title) }, variant = LiteTopAppBarVariant.Large, scrollBehavior = scroll) },
    ) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            GroupTitle(content.account)
            LiteListItem(
                { Text(content.name) },
                supporting = { Text(content.email) },
                leading = { Initial(content.name) },
                onClick = onOpenProfile,
            )
            LiteListItem({ Text(content.password) }, supporting = { Text(content.passwordDetails) }, onClick = onOpenPassword)
            LiteHorizontalDivider(Modifier.padding(vertical = LiteSpace.S2))
            GroupTitle(content.notifications)
            SwitchRow(content.push, push, onPushChange, content.pushDetails)
            SwitchRow(content.emailUpdates, emailUpdates, onEmailUpdatesChange)
            LiteHorizontalDivider(Modifier.padding(vertical = LiteSpace.S2))
            LiteButton(onSignOut, Modifier.padding(horizontal = LiteSpace.S1), LiteButtonVariant.Text) { Text(content.signOut) }
        }
    }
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
private fun SwitchRow(title: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit, details: String? = null) {
    LiteListItem(
        { Text(title) },
        Modifier.toggleable(checked, role = Role.Switch, onValueChange = onCheckedChange),
        supporting = if (details == null) null else ({ Text(details) }),
        trailing = { LiteSwitch(checked, onCheckedChange = null, showCheck = true) },
    )
}

/** The first letter in a circle. It only repeats the name, so TalkBack skips it. */
@Composable
private fun Initial(name: String) {
    val colors = LiteTheme.colors
    Box(Modifier.size(LiteSpace.S10).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(name.take(1), color = colors.link, style = MaterialTheme.typography.titleMedium)
    }
}
