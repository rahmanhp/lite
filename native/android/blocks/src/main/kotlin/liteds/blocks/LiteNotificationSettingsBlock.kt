package liteds.blocks

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import liteds.components.LiteCheckbox
import liteds.components.LiteExposedDropdownMenu
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteSwitch
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Something that can notify people, in [LiteNotificationSettingsBlock], and the channels it uses now. */
public data class LiteNotificationEvent(
    val id: String,
    val name: String,
    val details: String,
    val email: Boolean,
    val push: Boolean,
)

/** When push notifications wait, such as from "22:00" to "07:00". */
public data class LiteQuietHours(val isOn: Boolean, val from: String, val to: String)

/** The words of [LiteNotificationSettingsBlock]. The defaults are an example: replace them with your own. */
public data class LiteNotificationSettingsContent(
    val title: String = "Notifications",
    val back: String = "Back",
    val lead: String = "Choose what reaches you, and where.",
    val email: String = "Email",
    val push: String = "Push",
    val choice: (event: String, channel: String) -> String = { event, channel -> "$event by ${channel.lowercase()}" },
    val events: List<LiteNotificationEvent> = listOf(
        LiteNotificationEvent("mentions", "Mentions", "When someone writes your name.", email = true, push = true),
        LiteNotificationEvent("tasks", "Assigned tasks", "When a task becomes yours.", email = true, push = true),
        LiteNotificationEvent("comments", "Comments", "On projects you follow.", email = false, push = true),
        LiteNotificationEvent("summary", "Weekly summary", "Every Monday morning.", email = true, push = false),
    ),
    val quiet: String = "Quiet hours",
    val quietDetails: String = "Hold push notifications while you rest.",
    val from: String = "From",
    val to: String = "To",
    val hours: List<String> = listOf("06:00", "07:00", "08:00", "20:00", "21:00", "22:00"),
)

/**
 * Events in rows and channels in columns, with quiet hours for push. A change works at once.
 *
 * @param events the events with their channels, to start with the ones in [content].
 */
@Composable
public fun LiteNotificationSettingsBlock(
    events: List<LiteNotificationEvent>,
    onEventChange: (LiteNotificationEvent) -> Unit,
    quietHours: LiteQuietHours,
    onQuietHoursChange: (LiteQuietHours) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteNotificationSettingsContent = LiteNotificationSettingsContent(),
) {
    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            Row(Modifier.padding(start = LiteSpace.S4, end = LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                Text(content.lead, Modifier.weight(1f), color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                // The checkboxes say their channel themselves.
                listOf(content.email, content.push).forEach {
                    Text(
                        it,
                        Modifier.width(LiteSpace.S12).clearAndSetSemantics {},
                        color = LiteTheme.colors.fgMuted,
                        textAlign = TextAlign.Center,
                        style = MaterialTheme.typography.labelMedium,
                    )
                }
            }
            events.forEach { event ->
                Row(Modifier.padding(start = LiteSpace.S4, top = LiteSpace.S2, end = LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(event.name)
                        Text(event.details, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                    Choice(event.email, content.choice(event.name, content.email)) { onEventChange(event.copy(email = it)) }
                    Choice(event.push, content.choice(event.name, content.push)) { onEventChange(event.copy(push = it)) }
                }
            }
            LiteHorizontalDivider(Modifier.padding(top = LiteSpace.S4, bottom = LiteSpace.S2))
            SwitchRow(content.quiet, quietHours.isOn, { onQuietHoursChange(quietHours.copy(isOn = it)) }, content.quietDetails)
            AnimatedVisibility(quietHours.isOn) {
                Row(Modifier.padding(horizontal = LiteSpace.S4), horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    Hour(content.from, quietHours.from, content.hours, Modifier.weight(1f)) { onQuietHoursChange(quietHours.copy(from = it)) }
                    Hour(content.to, quietHours.to, content.hours, Modifier.weight(1f)) { onQuietHoursChange(quietHours.copy(to = it)) }
                }
            }
        }
    }
}

@Composable
private fun Choice(checked: Boolean, label: String, onCheckedChange: (Boolean) -> Unit) {
    Box(Modifier.width(LiteSpace.S12), Alignment.Center) {
        LiteCheckbox(checked, onCheckedChange, Modifier.semantics { contentDescription = label })
    }
}

@Composable
private fun Hour(label: String, value: String, hours: List<String>, modifier: Modifier, onChange: (String) -> Unit) {
    LiteExposedDropdownMenu(hours, hours.indexOf(value).takeIf { it >= 0 }, { onChange(hours[it]) }, label, modifier)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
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
