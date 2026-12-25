package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteDropdownMenu
import liteds.components.LiteDropdownMenuItem
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Someone who asks to open something, in [LiteAccessRequestsBlock]. [role] is the access they asked for. */
public data class LiteAccessRequest(
    val id: String,
    val name: String,
    val project: String,
    val time: String,
    val role: String,
    val note: String = "",
)

/** The words of [LiteAccessRequestsBlock]. The defaults are an example: replace them with your own. */
public data class LiteAccessRequestsContent(
    val title: String = "Access requests",
    val back: String = "Back",
    val waiting: (count: Int) -> String = { if (it > 0) "$it waiting for you" else "Nothing is waiting for you." },
    val roles: List<String> = listOf("Can view", "Can edit"),
    val roleFor: (name: String) -> String = { "Access for $it" },
    val approve: String = "Approve",
    val decline: String = "Decline",
    val approved: String = "Approved",
    val declined: String = "Declined",
    val undo: String = "Undo",
    val label: (action: String, name: String) -> String = { action, name -> "$action, $name" },
    val requests: List<LiteAccessRequest> = listOf(
        LiteAccessRequest(
            "dina",
            "Dina Kusuma",
            "Brand refresh",
            "10 minutes ago",
            "Can view",
            "I am writing the launch page and need the final logo.",
        ),
        LiteAccessRequest("bima", "Bima Surya", "Mobile app", "Yesterday", "Can edit", "Joining the team on Monday."),
        LiteAccessRequest("nadia", "Nadia Lestari", "Q3 report", "2 days ago", "Can view"),
    ),
)

/** Requests to join a project, each with its reason: pick the access, approve or decline, and undo a slip. */
@Composable
public fun LiteAccessRequestsBlock(
    onApprove: (id: String, role: String) -> Unit,
    onDecline: (id: String) -> Unit,
    onUndo: (id: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteAccessRequestsContent = LiteAccessRequestsContent(),
) {
    var approved by rememberSaveable { mutableStateOf(emptyList<String>()) }
    var declined by rememberSaveable { mutableStateOf(emptyList<String>()) }
    val waiting = content.requests.count { it.id !in approved && it.id !in declined }

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item {
                Text(
                    content.waiting(waiting),
                    Modifier.padding(LiteSpace.S4, LiteSpace.S2).semantics { liveRegion = LiveRegionMode.Polite },
                    color = LiteTheme.colors.fgMuted,
                )
            }
            items(content.requests, key = { it.id }) { request ->
                Column {
                    Request(
                        request,
                        content,
                        answer = if (request.id in approved) true else if (request.id in declined) false else null,
                        onApprove = {
                            approved = approved + request.id
                            onApprove(request.id, it)
                        },
                        onDecline = {
                            declined = declined + request.id
                            onDecline(request.id)
                        },
                        onUndo = {
                            approved = approved - request.id
                            declined = declined - request.id
                            onUndo(request.id)
                        },
                    )
                    LiteHorizontalDivider()
                }
            }
        }
    }
}

/** @param answer true once approved, false once declined, null while it waits. */
@Composable
private fun Request(
    request: LiteAccessRequest,
    content: LiteAccessRequestsContent,
    answer: Boolean?,
    onApprove: (role: String) -> Unit,
    onDecline: () -> Unit,
    onUndo: () -> Unit,
) {
    val colors = LiteTheme.colors
    var role by rememberSaveable { mutableStateOf(request.role) }
    fun Modifier.named(action: String) = semantics { contentDescription = content.label(action, request.name) }

    Row(Modifier.padding(LiteSpace.S4), horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
        Initials(request.name)
        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
            Text(request.name, style = MaterialTheme.typography.titleMedium)
            Text("${request.project} · ${request.time}", color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            if (request.note.isNotEmpty()) Text(request.note, style = MaterialTheme.typography.bodyMedium)
            if (answer == null) {
                RolePicker(role, content.roles, content.roleFor(request.name)) { role = it }
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteButton(onDecline, Modifier.weight(1f).named(content.decline), LiteButtonVariant.Outlined) { Text(content.decline) }
                    LiteButton({ onApprove(role) }, Modifier.weight(1f).named(content.approve)) { Text(content.approve) }
                }
            } else {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                    if (answer) {
                        Pill(content.approved, colors.success, colors.successSubtle)
                    } else {
                        Pill(content.declined, colors.fg, colors.muted)
                    }
                    LiteButton(onUndo, Modifier.named(content.undo), LiteButtonVariant.Text) { Text(content.undo) }
                }
            }
        }
    }
}

@Composable
private fun RolePicker(role: String, roles: List<String>, label: String, onPick: (String) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        LiteButton({ open = true }, Modifier.semantics { contentDescription = "$label: $role" }, LiteButtonVariant.Tonal) {
            Text(role)
            Icon(LiteBlockIcons.ChevronDown, contentDescription = null, Modifier.padding(start = LiteSpace.S1).size(LitePlatform.IconInline))
        }
        LiteDropdownMenu(open, { open = false }) {
            roles.forEach { name ->
                LiteDropdownMenuItem(
                    { Text(name) },
                    {
                        open = false
                        onPick(name)
                    },
                    trailingIcon = if (name == role) ({ Icon(LiteBlockIcons.Check, contentDescription = null) }) else null,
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

/** The initials in a circle. They only repeat the name, so TalkBack skips them. */
@Composable
private fun Initials(name: String, size: Dp = LiteSpace.S10) {
    val colors = LiteTheme.colors
    val initials = name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.take(1) }
    Box(Modifier.size(size).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(
            initials,
            color = colors.link,
            style = if (size > LiteSpace.S12) MaterialTheme.typography.titleLarge else MaterialTheme.typography.titleSmall,
        )
    }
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
