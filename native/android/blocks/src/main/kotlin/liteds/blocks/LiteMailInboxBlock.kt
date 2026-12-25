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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.layout.AnimatedPane
import androidx.compose.material3.adaptive.layout.ListDetailPaneScaffoldRole
import androidx.compose.material3.adaptive.layout.PaneAdaptedValue
import androidx.compose.material3.adaptive.navigation.NavigableListDetailPaneScaffold
import androidx.compose.material3.adaptive.navigation.rememberListDetailPaneScaffoldNavigator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import liteds.components.LiteAction
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteDataTone
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteIconToggleButton
import liteds.components.LiteSnackbarHost
import liteds.components.LiteSwipeRow
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.components.LiteVerticalDivider
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Where a [LiteMail] is. */
public enum class LiteMailFolder { Inbox, Archive, Trash }

/** A mail in [LiteMailInboxBlock]. [text] has one entry for each paragraph. */
public data class LiteMail(
    val id: String,
    val from: String,
    val subject: String,
    val time: String,
    val text: List<String>,
    val isUnread: Boolean = false,
    val isStarred: Boolean = false,
    val folder: LiteMailFolder = LiteMailFolder.Inbox,
)

/** The words of [LiteMailInboxBlock]. The defaults are an example: replace them with your own. */
public data class LiteMailInboxContent(
    val title: String = "Mail",
    val search: String = "Search mail",
    val clear: String = "Clear search",
    val back: String = "Back to the list",
    val archive: String = "Archive",
    val remove: String = "Delete",
    val star: String = "Star",
    val reply: String = "Reply",
    val forward: String = "Forward",
    val unread: String = "Unread",
    val to: String = "To you",
    val archived: String = "Mail archived",
    val removed: String = "Mail deleted",
    val undo: String = "Undo",
    val nothing: String = "No mail here.",
    val nothingOpen: String = "Choose a mail to read it here.",
    val mails: List<LiteMail> = listOf(
        LiteMail(
            "press",
            "Dina Kusuma",
            "Print proofs for Friday",
            "9:41",
            listOf(
                "The proofs are in. The blue on page four looks darker than on screen, the rest is fine.",
                "Can you say yes or no before Friday noon? The printer keeps our slot until then.",
            ),
            isUnread = true,
        ),
        LiteMail(
            "venue",
            "Harbor Hall",
            "Your room on 16 January",
            "8:15",
            listOf(
                "We keep the large room for you from 9:00 to 17:00, with 60 chairs and a screen.",
                "Tell us by 10 January if you also need lunch.",
            ),
            isUnread = true,
            isStarred = true,
        ),
        LiteMail(
            "numbers",
            "Bima Surya",
            "Numbers for the report",
            "Yesterday",
            listOf("All numbers are in the sheet. The totals are on the second page.", "I left a note next to the two that look odd."),
        ),
        LiteMail(
            "thanks",
            "Nadia Lestari",
            "Thank you!",
            "Monday",
            listOf("The workshop was great, everybody talks about it.", "Shall we do another one in spring?"),
        ),
    ),
)

/**
 * A mailbox: search, read and answer. Swipe a mail to archive or delete it, and bring it back when it was a slip. The list and
 * the open mail are side by side on a tablet.
 *
 * @param mails start with the ones of [LiteMailInboxContent].
 * @param onMailsChange gets the mails when one is read, starred or moved to another folder.
 * @param initialId the mail that is open first.
 */
@OptIn(ExperimentalMaterial3AdaptiveApi::class, ExperimentalMaterial3Api::class)
@Composable
public fun LiteMailInboxBlock(
    mails: List<LiteMail>,
    onMailsChange: (List<LiteMail>) -> Unit,
    onReply: (id: String) -> Unit,
    onForward: (id: String) -> Unit,
    modifier: Modifier = Modifier,
    initialId: String? = null,
    content: LiteMailInboxContent = LiteMailInboxContent(),
) {
    val navigator = rememberListDetailPaneScaffoldNavigator<String>()
    val scope = rememberCoroutineScope()
    val snackbar = remember { SnackbarHostState() }
    val latest by rememberUpdatedState(mails)
    val change by rememberUpdatedState(onMailsChange)
    LaunchedEffect(initialId) {
        if (initialId != null) navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, initialId)
    }
    val openId = navigator.currentDestination?.contentKey
    val sideBySide = navigator.scaffoldValue[ListDetailPaneScaffoldRole.List] == PaneAdaptedValue.Expanded &&
        navigator.scaffoldValue[ListDetailPaneScaffoldRole.Detail] == PaneAdaptedValue.Expanded
    val edit = { id: String, next: (LiteMail) -> LiteMail -> change(latest.map { if (it.id == id) next(it) else it }) }
    val move = { id: String, folder: LiteMailFolder ->
        edit(id) { it.copy(folder = folder) }
        scope.launch { if (openId == id && navigator.canNavigateBack()) navigator.navigateBack() }
        scope.launch {
            snackbar.currentSnackbarData?.dismiss()
            val told = if (folder == LiteMailFolder.Archive) content.archived else content.removed
            val answer = snackbar.showSnackbar(told, content.undo, duration = SnackbarDuration.Long)
            if (answer == SnackbarResult.ActionPerformed) edit(id) { it.copy(folder = LiteMailFolder.Inbox) }
        }
        Unit
    }

    NavigableListDetailPaneScaffold(
        navigator,
        modifier = modifier.background(LiteTheme.colors.bg),
        listPane = {
            AnimatedPane {
                Row {
                    MailList(
                        mails.filter { it.folder == LiteMailFolder.Inbox },
                        if (sideBySide) openId else null,
                        content,
                        snackbar,
                        { id ->
                            edit(id) { it.copy(isUnread = false) }
                            scope.launch { navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, id) }
                        },
                        move,
                        Modifier.weight(1f),
                    )
                    if (sideBySide) LiteVerticalDivider()
                }
            }
        },
        detailPane = {
            AnimatedPane {
                val mail = mails.find { it.id == openId && it.folder == LiteMailFolder.Inbox }
                if (mail == null) {
                    Box(Modifier.fillMaxSize(), Alignment.Center) { Text(content.nothingOpen, color = LiteTheme.colors.fgMuted) }
                } else {
                    OpenMail(
                        mail,
                        content,
                        { edit(mail.id) { it.copy(isStarred = !it.isStarred) } },
                        { move(mail.id, it) },
                        { onReply(mail.id) },
                        { onForward(mail.id) },
                        if (sideBySide) null else ({ scope.launch { navigator.navigateBack() } }),
                    )
                }
            }
        },
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun MailList(
    mails: List<LiteMail>,
    openId: String?,
    content: LiteMailInboxContent,
    snackbar: SnackbarHostState,
    onOpen: (String) -> Unit,
    onMove: (String, LiteMailFolder) -> Unit,
    modifier: Modifier,
) {
    var query by rememberSaveable { mutableStateOf("") }
    val found = mails.filter { "${it.from} ${it.subject}".contains(query.trim(), ignoreCase = true) }
    Scaffold(modifier, topBar = { LiteTopAppBar({ Text(content.title) }) }, snackbarHost = { LiteSnackbarHost(snackbar) }) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            LiteTextField(
                query,
                { query = it },
                Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S4).padding(bottom = LiteSpace.S3),
                placeholder = { Text(content.search) },
                leadingIcon = { Icon(LiteBlockIcons.Search, contentDescription = null) },
                trailingIcon = if (query.isEmpty()) null else ({ LiteIconButton({ query = "" }) { Icon(LiteBlockIcons.Close, content.clear) } }),
                singleLine = true,
            )
            LiteHorizontalDivider()
            if (found.isEmpty()) {
                Text(
                    content.nothing,
                    Modifier.fillMaxWidth().padding(LiteSpace.S10),
                    color = LiteTheme.colors.fgMuted,
                    textAlign = TextAlign.Center,
                )
            }
            LazyColumn {
                items(found, key = { it.id }) { mail ->
                    LiteSwipeRow(
                        Modifier.animateItem(),
                        listOf(LiteAction(content.archive, LiteBlockIcons.Archive, LiteDataTone.Green) { onMove(mail.id, LiteMailFolder.Archive) }),
                        listOf(LiteAction(content.remove, LiteBlockIcons.Trash, LiteDataTone.Red) { onMove(mail.id, LiteMailFolder.Trash) }),
                    ) { MailRow(mail, mail.id == openId, content.unread) { onOpen(mail.id) } }
                    LiteHorizontalDivider()
                }
            }
        }
    }
}

@Composable
private fun MailRow(mail: LiteMail, isOpen: Boolean, unread: String, onOpen: () -> Unit) {
    val colors = LiteTheme.colors
    val weight = if (mail.isUnread) FontWeight.SemiBold else null
    Column(
        Modifier
            .fillMaxWidth()
            .background(if (isOpen) colors.muted else colors.bg)
            .selectable(isOpen, role = Role.Button, onClick = onOpen)
            .semantics { if (mail.isUnread) stateDescription = unread }
            .padding(LiteSpace.S4),
        Arrangement.spacedBy(2.dp),
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
            if (mail.isUnread) Box(Modifier.size(LiteSpace.S2).background(colors.primary, CircleShape))
            Text(mail.from, Modifier.weight(1f), fontWeight = weight, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(mail.time, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
        }
        Text(mail.subject, fontWeight = weight, maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.bodyMedium)
        Text(
            mail.text.firstOrNull().orEmpty(),
            color = colors.fgMuted,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            style = MaterialTheme.typography.bodyMedium,
        )
    }
}

/** @param onBack null where the list stays next to the mail. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun OpenMail(
    mail: LiteMail,
    content: LiteMailInboxContent,
    onStar: () -> Unit,
    onMove: (LiteMailFolder) -> Unit,
    onReply: () -> Unit,
    onForward: () -> Unit,
    onBack: (() -> Unit)?,
) {
    Scaffold(
        topBar = {
            LiteTopAppBar(
                {},
                navigationIcon = { if (onBack != null) LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
                actions = {
                    LiteIconToggleButton(mail.isStarred, { onStar() }) {
                        Icon(if (mail.isStarred) LiteBlockIcons.StarFilled else LiteBlockIcons.Star, content.star)
                    }
                    LiteIconButton({ onMove(LiteMailFolder.Archive) }) { Icon(LiteBlockIcons.Archive, content.archive) }
                    LiteIconButton({ onMove(LiteMailFolder.Trash) }) { Icon(LiteBlockIcons.Trash, content.remove) }
                },
            )
        },
        bottomBar = {
            Row(Modifier.navigationBarsPadding().padding(LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S2)) {
                LiteButton(onReply, variant = LiteButtonVariant.Tonal) {
                    ButtonIcon(LiteBlockIcons.Reply)
                    Text(content.reply)
                }
                LiteButton(onForward, variant = LiteButtonVariant.Outlined) {
                    ButtonIcon(LiteBlockIcons.Forward)
                    Text(content.forward)
                }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(mail.subject, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                Initials(mail.from)
                Column {
                    Text(mail.from, style = MaterialTheme.typography.titleSmall)
                    Text("${content.to} · ${mail.time}", color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                }
            }
            mail.text.forEach { Text(it) }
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

/** An icon in front of the text of a button. */
@Composable
private fun ButtonIcon(icon: ImageVector) {
    Icon(icon, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(18.dp))
}
