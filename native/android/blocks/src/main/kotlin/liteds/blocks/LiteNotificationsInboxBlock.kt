package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.layout.AnimatedPane
import androidx.compose.material3.adaptive.layout.ListDetailPaneScaffoldRole
import androidx.compose.material3.adaptive.layout.PaneAdaptedValue
import androidx.compose.material3.adaptive.navigation.NavigableListDetailPaneScaffold
import androidx.compose.material3.adaptive.navigation.rememberListDetailPaneScaffoldNavigator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import kotlinx.coroutines.launch
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteIconButton
import liteds.components.LiteNotification
import liteds.components.LiteNotificationList
import liteds.components.LitePerson
import liteds.components.LiteTopAppBar
import liteds.components.LiteVerticalDivider
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * Something that asks for attention, in [LiteNotificationsInboxBlock].
 *
 * @param action the button under the message. An invite has Accept and Decline instead.
 * @param isAccepted the answer to an invite, and null while there is none.
 */
public data class LiteInboxItem(
    val id: String,
    val person: String,
    val title: String,
    val time: String,
    val text: String,
    val action: String? = null,
    val isInvite: Boolean = false,
    val isAccepted: Boolean? = null,
    val isUnread: Boolean = false,
)

/** The words of [LiteNotificationsInboxBlock]. The defaults are an example: replace them with your own. */
public data class LiteNotificationsInboxContent(
    val back: String = "Back to the inbox",
    val accept: String = "Accept",
    val decline: String = "Decline",
    val accepted: String = "You joined the project.",
    val declined: String = "You said no. They get a short message.",
    val nothingOpen: String = "Choose a message to read it here.",
    val items: List<LiteInboxItem> = listOf(
        LiteInboxItem(
            "mention",
            "Dina Kusuma",
            "Dina mentioned you in Website refresh",
            "5 min ago",
            "Could you check the new menu on a small phone? The last item may be cut off.",
            "Open comment",
            isUnread = true,
        ),
        LiteInboxItem(
            "invite",
            "Bima Surya",
            "Bima invited you to Spring campaign",
            "1 hour ago",
            "You would be able to edit tasks and files in this project.",
            isInvite = true,
            isUnread = true,
        ),
        LiteInboxItem(
            "due",
            "Nadia Lestari",
            "Nadia finished Test the backup",
            "Yesterday",
            "The backup came back in four minutes. Nothing was missing.",
            "Open task",
        ),
        LiteInboxItem(
            "report",
            "Weekly Report",
            "Your weekly report is ready",
            "Monday",
            "18 tasks done, 4 new ones, and one that is late.",
            "Read report",
        ),
    ),
)

/**
 * Everything that asks for attention, with the open message beside it on a tablet. Reading one marks it as read.
 *
 * @param items start with the ones of [LiteNotificationsInboxContent].
 * @param onItemsChange gets the items when one is read or an invite is answered.
 * @param onAction the button of a message was pressed.
 * @param initialId the message that is open first.
 */
@OptIn(ExperimentalMaterial3AdaptiveApi::class)
@Composable
public fun LiteNotificationsInboxBlock(
    items: List<LiteInboxItem>,
    onItemsChange: (List<LiteInboxItem>) -> Unit,
    onAction: (id: String) -> Unit,
    modifier: Modifier = Modifier,
    initialId: String? = null,
    content: LiteNotificationsInboxContent = LiteNotificationsInboxContent(),
) {
    val navigator = rememberListDetailPaneScaffoldNavigator<String>()
    val scope = rememberCoroutineScope()
    LaunchedEffect(initialId) {
        if (initialId != null) navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, initialId)
    }
    val openId = navigator.currentDestination?.contentKey
    val sideBySide = navigator.scaffoldValue[ListDetailPaneScaffoldRole.List] == PaneAdaptedValue.Expanded &&
        navigator.scaffoldValue[ListDetailPaneScaffoldRole.Detail] == PaneAdaptedValue.Expanded
    val change = { id: String, edit: (LiteInboxItem) -> LiteInboxItem -> onItemsChange(items.map { if (it.id == id) edit(it) else it }) }

    NavigableListDetailPaneScaffold(
        navigator,
        modifier = modifier.background(LiteTheme.colors.bg),
        listPane = {
            AnimatedPane {
                Row {
                    LiteNotificationList(
                        items.map { LiteNotification(it.id, it.title, it.time, unread = it.isUnread, person = LitePerson(it.id, it.person)) },
                        { item ->
                            change(item.id) { it.copy(isUnread = false) }
                            scope.launch { navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, item.id) }
                        },
                        { onItemsChange(items.map { it.copy(isUnread = false) }) },
                        Modifier.weight(1f).statusBarsPadding().padding(top = LiteSpace.S2),
                    )
                    if (sideBySide) LiteVerticalDivider()
                }
            }
        },
        detailPane = {
            AnimatedPane {
                val item = items.find { it.id == openId }
                if (item == null) {
                    Box(Modifier.fillMaxSize(), Alignment.Center) { Text(content.nothingOpen, color = LiteTheme.colors.fgMuted) }
                } else {
                    OpenItem(
                        item,
                        content,
                        { isAccepted -> change(item.id) { it.copy(isAccepted = isAccepted) } },
                        { onAction(item.id) },
                        if (sideBySide) null else ({ scope.launch { navigator.navigateBack() } }),
                    )
                }
            }
        },
    )
}

/** @param onBack null where the list stays next to the message. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun OpenItem(
    item: LiteInboxItem,
    content: LiteNotificationsInboxContent,
    onAnswer: (Boolean) -> Unit,
    onAction: () -> Unit,
    onBack: (() -> Unit)?,
) {
    Scaffold(
        topBar = {
            LiteTopAppBar({}, navigationIcon = { if (onBack != null) LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } })
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                Initials(item.person)
                Column {
                    Text(item.person, style = MaterialTheme.typography.titleSmall)
                    Text(item.time, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                }
            }
            Text(item.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
            Text(item.text, color = LiteTheme.colors.fgMuted)
            if (item.isInvite && item.isAccepted == null) {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteButton({ onAnswer(true) }) { Text(content.accept) }
                    LiteButton({ onAnswer(false) }, variant = LiteButtonVariant.Outlined) { Text(content.decline) }
                }
            } else if (item.isInvite) {
                Text(
                    if (item.isAccepted == true) content.accepted else content.declined,
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    style = MaterialTheme.typography.titleSmall,
                )
            } else if (item.action != null) {
                LiteButton(onAction, variant = LiteButtonVariant.Tonal) { Text(item.action) }
            }
        }
    }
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
