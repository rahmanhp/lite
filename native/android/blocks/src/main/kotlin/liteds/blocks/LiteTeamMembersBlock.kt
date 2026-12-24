package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.input.ImeAction
import liteds.components.LiteButton
import liteds.components.LiteDropdownMenu
import liteds.components.LiteDropdownMenuItem
import liteds.components.LiteFilterChip
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTextField
import liteds.components.LiteTextFieldVariant
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One person in [LiteTeamMembersBlock]. [role] is one of the roles in [LiteTeamMembersContent]. */
public data class LiteMember(val id: String, val name: String, val role: String, val isInvited: Boolean = false)

/** The words of [LiteTeamMembersBlock]. The defaults are an example: replace them with your own. */
public data class LiteTeamMembersContent(
    val title: String = "Team members",
    val back: String = "Back",
    val search: String = "Search members",
    val clear: String = "Clear search",
    val allRoles: String = "All roles",
    val roles: List<String> = listOf("Owner", "Designer", "Developer"),
    val active: String = "Active",
    val invited: String = "Invited",
    val more: (name: String) -> String = { "More actions for $it" },
    val changeRole: String = "Change role",
    val remove: String = "Remove from team",
    val invite: String = "Invite member",
    val noResults: String = "No one matches. Try another name or role.",
    val members: List<LiteMember> = listOf(
        LiteMember("1", "Ana Putri", "Owner"),
        LiteMember("2", "Budi Santoso", "Designer"),
        LiteMember("3", "Dina Kusuma", "Developer", isInvited = true),
    ),
)

/** People with their role and status, a search, a filter by role, and what can be done with each of them. */
@OptIn(ExperimentalLayoutApi::class, ExperimentalMaterial3Api::class)
@Composable
public fun LiteTeamMembersBlock(
    onInvite: () -> Unit,
    onChangeRole: (memberId: String) -> Unit,
    onRemove: (memberId: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteTeamMembersContent = LiteTeamMembersContent(),
) {
    var query by rememberSaveable { mutableStateOf("") }
    var role by rememberSaveable { mutableStateOf<String?>(null) }
    val found = content.members.filter { (role == null || it.role == role) && it.name.contains(query.trim(), ignoreCase = true) }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
        bottomBar = {
            LiteButton(onInvite, Modifier.navigationBarsPadding().padding(LiteSpace.S4).fillMaxWidth()) { Text(content.invite) }
        },
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            Column(Modifier.padding(horizontal = LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                LiteTextField(
                    query,
                    { query = it },
                    Modifier.fillMaxWidth(),
                    LiteTextFieldVariant.Filled,
                    label = { Text(content.search) },
                    leadingIcon = { Icon(LiteBlockIcons.Search, contentDescription = null) },
                    trailingIcon = if (query.isEmpty()) null else ({ LiteIconButton({ query = "" }) { Icon(LiteBlockIcons.Close, content.clear) } }),
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                )
                FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteFilterChip(role == null, { role = null }, { Text(content.allRoles) })
                    content.roles.forEach { name -> LiteFilterChip(role == name, { role = name }, { Text(name) }) }
                }
            }
            LazyColumn(Modifier.weight(1f)) {
                items(found, key = { it.id }) { member ->
                    LiteListItem(
                        { Text(member.name) },
                        supporting = { Text(member.role) },
                        leading = { Initials(member.name) },
                        trailing = {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Status(if (member.isInvited) content.invited else content.active, member.isInvited)
                                Actions(member, content, onChangeRole, onRemove)
                            }
                        },
                    )
                }
                if (found.isEmpty()) {
                    item { Text(content.noResults, Modifier.padding(LiteSpace.S4), color = LiteTheme.colors.fgMuted) }
                }
            }
        }
    }
}

@Composable
private fun Actions(member: LiteMember, content: LiteTeamMembersContent, onChangeRole: (String) -> Unit, onRemove: (String) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        LiteIconButton({ open = true }) { Icon(LiteBlockIcons.More, content.more(member.name)) }
        LiteDropdownMenu(open, { open = false }) {
            LiteDropdownMenuItem(
                { Text(content.changeRole) },
                {
                    open = false
                    onChangeRole(member.id)
                },
            )
            LiteDropdownMenuItem(
                { Text(content.remove) },
                {
                    open = false
                    onRemove(member.id)
                },
                destructive = true,
            )
        }
    }
}

@Composable
private fun Status(text: String, isInvited: Boolean) {
    val colors = LiteTheme.colors
    Text(
        text,
        Modifier
            .background(if (isInvited) colors.warningSubtle else colors.successSubtle, CircleShape)
            .padding(horizontal = LiteSpace.S2, vertical = LiteSpace.S1),
        color = if (isInvited) colors.warning else colors.success,
        style = MaterialTheme.typography.labelMedium,
    )
}

/** The initials in a circle. They only repeat the name, so TalkBack skips them. */
@Composable
private fun Initials(name: String) {
    val colors = LiteTheme.colors
    val initials = name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.take(1) }
    Box(Modifier.size(LiteSpace.S10).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(initials, color = colors.link, style = MaterialTheme.typography.titleSmall)
    }
}
