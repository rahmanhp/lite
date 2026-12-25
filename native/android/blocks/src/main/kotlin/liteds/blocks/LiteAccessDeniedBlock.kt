package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteIconButton
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteAccessDeniedBlock]. The defaults are an example: replace them with your own. */
public data class LiteAccessDeniedContent(
    val back: String = "Back",
    val heading: String = "You need access",
    val text: String = "“Brand refresh” is only open to the people on the project.",
    val owner: String = "Rahman Haryanto",
    val ownerDetails: String = "Owner, can give you access",
    val note: String = "Note (optional)",
    val notePlaceholder: String = "Say why you need it",
    val request: String = "Request access",
    val sent: String = "Request sent",
    val sentDetails: String = "Rahman gets an email now. We will tell you when there is an answer.",
    val account: String = "Signed in as ana@example.com.",
    val change: String = "Use another account",
)

/**
 * A page people cannot open yet: why, who can change it, and a request with a note.
 *
 * @param isSent the request is on its way.
 */
@Composable
public fun LiteAccessDeniedBlock(
    onRequest: (note: String) -> Unit,
    onChangeAccount: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    isSent: Boolean = false,
    content: LiteAccessDeniedContent = LiteAccessDeniedContent(),
) {
    val colors = LiteTheme.colors
    var note by rememberSaveable { mutableStateOf("") }

    Scaffold(modifier = modifier, topBar = { BackBar("", content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            BigIcon(LiteBlockIcons.Lock, colors.fgMuted, colors.muted)
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                Text(content.heading, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineSmall)
                Text(content.text, color = colors.fgMuted)
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(LiteSpace.S10).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
                        Text(content.owner.take(1), color = colors.link, style = MaterialTheme.typography.titleMedium)
                    }
                    Column {
                        Text(content.owner)
                        Text(content.ownerDetails, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
            if (isSent) {
                Row(
                    Modifier
                        .fillMaxWidth()
                        .background(colors.successSubtle, RoundedCornerShape(LitePlatform.RadiusCard))
                        .padding(LiteSpace.S4)
                        .semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
                    horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                ) {
                    Icon(LiteBlockIcons.CheckCircle, contentDescription = null, tint = colors.success)
                    Column {
                        Text(content.sent, style = MaterialTheme.typography.titleSmall)
                        Text(content.sentDetails, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            } else {
                LiteTextField(
                    note,
                    { note = it },
                    Modifier.fillMaxWidth(),
                    label = { Text(content.note) },
                    placeholder = { Text(content.notePlaceholder) },
                    minLines = 3,
                )
                LiteButton({ onRequest(note.trim()) }, Modifier.fillMaxWidth()) { Text(content.request) }
            }
            Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                Text(content.account, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                LiteButton(onChangeAccount, variant = LiteButtonVariant.Text) { Text(content.change) }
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
private fun BigIcon(icon: ImageVector, color: Color, container: Color) {
    Box(Modifier.size(72.dp).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
}
