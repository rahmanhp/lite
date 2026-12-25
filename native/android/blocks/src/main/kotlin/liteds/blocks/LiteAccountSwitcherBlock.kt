package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteListItem
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One account in [LiteAccountSwitcherBlock]. */
public data class LiteAccount(val id: String, val name: String, val email: String, val isSignedOut: Boolean = false)

/** The words of [LiteAccountSwitcherBlock]. The defaults are an example: replace them with your own. */
public data class LiteAccountSwitcherContent(
    val title: String = "Accounts",
    val accounts: List<LiteAccount> = listOf(
        LiteAccount("ana", "Ana Putri", "ana@example.com"),
        LiteAccount("lite", "Lite Design", "design@example.com"),
        LiteAccount("biru", "Studio Biru", "hello@example.com", isSignedOut = true),
    ),
    val signedOut: String = "Signed out",
    val add: String = "Add another account",
    val signOut: String = "Sign out of all accounts",
)

/**
 * Every account on this device, the one in use marked, and ways to add one or leave them all. Put it in a
 * `LiteModalBottomSheet` that opens from the account picture.
 */
@Composable
public fun LiteAccountSwitcherBlock(
    selectedId: String?,
    onSelect: (id: String) -> Unit,
    onAdd: () -> Unit,
    onSignOut: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteAccountSwitcherContent = LiteAccountSwitcherContent(),
) {
    val colors = LiteTheme.colors
    Column(modifier.fillMaxWidth()) {
        GroupTitle(content.title)
        Column(Modifier.selectableGroup()) {
            content.accounts.forEach { account ->
                val selected = account.id == selectedId
                LiteListItem(
                    { Text(account.name) },
                    Modifier.selectable(selected, role = Role.RadioButton) { onSelect(account.id) },
                    supporting = { Text(account.email) },
                    leading = {
                        Box(Modifier.size(LiteSpace.S10).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
                            Text(account.name.take(1), color = colors.link, style = MaterialTheme.typography.titleMedium)
                        }
                    },
                    trailing = {
                        if (selected) {
                            Icon(LiteBlockIcons.Check, contentDescription = null, tint = colors.link)
                        } else if (account.isSignedOut) {
                            Text(content.signedOut)
                        }
                    },
                )
            }
        }
        LiteHorizontalDivider(Modifier.padding(vertical = LiteSpace.S2))
        LiteListItem({ Text(content.add) }, leading = { ActionIcon(LiteBlockIcons.Add) }, onClick = onAdd)
        LiteListItem({ Text(content.signOut) }, leading = { ActionIcon(LiteBlockIcons.SignOut) }, onClick = onSignOut)
    }
}

/** As wide as the account pictures, so the texts line up. */
@Composable
private fun ActionIcon(icon: ImageVector) {
    Box(Modifier.size(LiteSpace.S10), Alignment.Center) { Icon(icon, contentDescription = null) }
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
