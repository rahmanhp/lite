package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCopyField
import liteds.components.LiteDropdownMenu
import liteds.components.LiteDropdownMenuItem
import liteds.components.LiteExposedDropdownMenu
import liteds.components.LitePeoplePicker
import liteds.components.LitePerson
import liteds.components.LiteRadioGroup
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Somebody who can open the file in [LiteShareDialogBlock]. [role] is a place in the list of roles; null is the owner. */
public data class LiteShareMember(val person: LitePerson, val role: Int?)

/** The words of [LiteShareDialogBlock]. The defaults are an example: replace them with your own. */
public data class LiteShareDialogContent(
    val title: String = "Share “Launch plan”",
    val text: String = "People you add get an email with the link.",
    val add: String = "Add people",
    val role: String = "They can",
    val roles: List<String> = listOf("Can view", "Can comment", "Can edit"),
    val invite: String = "Invite",
    val who: String = "People with access",
    val owner: String = "Owner",
    val roleOf: (name: String) -> String = { "Access of $it" },
    val remove: String = "Remove",
    val general: String = "Anyone else",
    val onlyPeople: String = "Only people above",
    val onlyPeopleText: String = "The link opens only for people on the list.",
    val anyone: String = "Anyone with the link",
    val anyoneText: String = "No sign-in needed. They can view.",
    val link: String = "Link",
    val address: String = "https://example.com/files/launch-plan",
    val people: List<LitePerson> = listOf(
        LitePerson("ana", "Ana Putri", "ana@example.com"),
        LitePerson("bima", "Bima Surya", "bima@example.com"),
        LitePerson("citra", "Citra Lestari", "citra@example.com"),
        LitePerson("dina", "Dina Kusuma", "dina@example.com"),
        LitePerson("eko", "Eko Wijaya", "eko@example.com"),
    ),
)

/**
 * Who can open a file: invite people with a role, change or remove access, and decide what the link does. Show it in a
 * `LiteModalBottomSheet`.
 *
 * @param members who has access now, with the owner first.
 */
@Composable
public fun LiteShareDialogBlock(
    members: List<LiteShareMember>,
    onInvite: (people: List<LitePerson>, role: Int) -> Unit,
    onRoleChange: (personId: String, role: Int) -> Unit,
    onRemove: (personId: String) -> Unit,
    isPublic: Boolean,
    onPublicChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    content: LiteShareDialogContent = LiteShareDialogContent(),
) {
    var chosen by remember { mutableStateOf(emptyList<LitePerson>()) }
    var role by rememberSaveable { mutableIntStateOf(0) }
    val free = content.people.filter { person -> members.none { it.person.id == person.id } }

    Column(
        modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = LiteSpace.S4).padding(bottom = LiteSpace.S6),
        verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
    ) {
        Column {
            Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
            Text(content.text, color = LiteTheme.colors.fgMuted)
        }
        LitePeoplePicker(free, chosen, { chosen = it }, content.add, Modifier.fillMaxWidth())
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
            LiteExposedDropdownMenu(content.roles, role, { role = it }, content.role, Modifier.weight(1f))
            LiteButton(
                {
                    onInvite(chosen, role)
                    chosen = emptyList()
                },
                enabled = chosen.isNotEmpty(),
            ) { Text(content.invite) }
        }
        Column {
            Title(content.who)
            members.forEach { member ->
                Row(
                    Modifier.fillMaxWidth().padding(vertical = LiteSpace.S2),
                    Arrangement.spacedBy(LiteSpace.S3),
                    Alignment.CenterVertically,
                ) {
                    Initials(member.person.name)
                    Column(Modifier.weight(1f)) {
                        Text(member.person.name)
                        member.person.details?.let {
                            Text(it, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                    if (member.role == null) {
                        Text(content.owner, color = LiteTheme.colors.fgMuted)
                    } else {
                        RoleMenu(member.role, content, member.person.name, { onRoleChange(member.person.id, it) }) { onRemove(member.person.id) }
                    }
                }
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
            Title(content.general)
            LiteRadioGroup(listOf(content.onlyPeople, content.anyone), if (isPublic) 1 else 0, { onPublicChange(it == 1) })
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                val icon = if (isPublic) LiteBlockIcons.Globe else LiteBlockIcons.Lock
                Icon(icon, contentDescription = null, Modifier.size(20.dp), LiteTheme.colors.fgMuted)
                Text(
                    if (isPublic) content.anyoneText else content.onlyPeopleText,
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    color = LiteTheme.colors.fgMuted,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            LiteCopyField(content.address, content.link, Modifier.fillMaxWidth())
        }
    }
}

@Composable
private fun Title(text: String) {
    Text(text, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleSmall)
}

@Composable
private fun RoleMenu(role: Int, content: LiteShareDialogContent, name: String, onRole: (Int) -> Unit, onRemove: () -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        LiteButton({ open = true }, Modifier.semantics { contentDescription = content.roleOf(name) }, LiteButtonVariant.Text) {
            Text(content.roles[role])
            Icon(LiteBlockIcons.ChevronDown, contentDescription = null, Modifier.padding(start = LiteSpace.S1).size(18.dp))
        }
        LiteDropdownMenu(open, { open = false }) {
            content.roles.forEachIndexed { index, label ->
                LiteDropdownMenuItem(
                    { Text(label) },
                    {
                        open = false
                        onRole(index)
                    },
                )
            }
            LiteDropdownMenuItem(
                { Text(content.remove) },
                {
                    open = false
                    onRemove()
                },
                destructive = true,
            )
        }
    }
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
