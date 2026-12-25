package liteds.blocks

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteAlertDialog
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCheckbox
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteSwitch
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LitePrivacyDataBlock]. The defaults are an example: replace them with your own. */
public data class LitePrivacyDataContent(
    val title: String = "Privacy and data",
    val back: String = "Back",
    val statistics: String = "Usage statistics",
    val statisticsDetails: String = "Helps us find what is slow or broken.",
    val tips: String = "Personal tips",
    val tipsDetails: String = "Suggestions based on how you use the app.",
    val download: String = "Download your data",
    val downloadDetails: String = "We email you a link when the file is ready, usually within an hour.",
    val parts: List<String> = listOf("Profile", "Projects", "Comments"),
    val request: String = "Request download",
    val requested: String = "We are preparing your file. The link goes to ana@example.com.",
    val delete: String = "Delete account",
    val deleteDetails: String = "Your account closes now and your data is erased after 30 days.",
    val question: String = "Delete your account?",
    val questionText: String = "You have 30 days to sign in and undo it. After that, your data is gone for good.",
    val cancel: String = "Cancel",
)

/**
 * Switches for optional data, a download of your own data, and closing the account.
 *
 * @param isRequested a download is on its way.
 */
@Composable
public fun LitePrivacyDataBlock(
    statistics: Boolean,
    onStatisticsChange: (Boolean) -> Unit,
    tips: Boolean,
    onTipsChange: (Boolean) -> Unit,
    onRequest: (parts: List<String>) -> Unit,
    onDelete: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    isRequested: Boolean = false,
    content: LitePrivacyDataContent = LitePrivacyDataContent(),
) {
    var left by rememberSaveable { mutableStateOf(emptyList<String>()) }
    var asking by rememberSaveable { mutableStateOf(false) }
    val parts = content.parts - left.toSet()

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            SwitchRow(content.statistics, statistics, onStatisticsChange, content.statisticsDetails)
            SwitchRow(content.tips, tips, onTipsChange, content.tipsDetails)
            LiteHorizontalDivider(Modifier.padding(vertical = LiteSpace.S2))
            GroupTitle(content.download)
            Text(
                content.downloadDetails,
                Modifier.padding(horizontal = LiteSpace.S4),
                color = LiteTheme.colors.fgMuted,
                style = MaterialTheme.typography.bodyMedium,
            )
            Column(Modifier.padding(horizontal = 14.dp)) {
                content.parts.forEach { part ->
                    LiteCheckbox(part in parts, { left = if (it) left - part else left + part }, part, Modifier.fillMaxWidth())
                }
            }
            LiteButton(
                { onRequest(parts) },
                Modifier.padding(LiteSpace.S4, LiteSpace.S2),
                LiteButtonVariant.Tonal,
                enabled = parts.isNotEmpty() && !isRequested,
            ) { Text(content.request) }
            if (isRequested) {
                Text(
                    content.requested,
                    Modifier.padding(horizontal = LiteSpace.S4).semantics { liveRegion = LiveRegionMode.Polite },
                    color = LiteTheme.colors.success,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            LiteHorizontalDivider(Modifier.padding(vertical = LiteSpace.S2))
            LiteListItem(
                { Text(content.delete, color = LiteTheme.colors.danger) },
                supporting = { Text(content.deleteDetails) },
                onClick = { asking = true },
            )
        }
    }
    if (asking) {
        AskDialog(content.question, content.questionText, content.delete, content.cancel, { asking = false }, onDelete)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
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
private fun AskDialog(question: String, text: String, action: String, cancel: String, onClose: () -> Unit, onConfirm: () -> Unit) {
    LiteAlertDialog(
        onDismissRequest = onClose,
        title = { Text(question) },
        text = { Text(text) },
        confirmButton = {
            LiteButton(
                {
                    onClose()
                    onConfirm()
                },
                variant = LiteButtonVariant.Text,
                destructive = true,
            ) { Text(action) }
        },
        dismissButton = { LiteButton(onClose, variant = LiteButtonVariant.Text) { Text(cancel) } },
    )
}
