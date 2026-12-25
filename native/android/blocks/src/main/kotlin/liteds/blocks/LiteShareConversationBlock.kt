package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteExposedDropdownMenu
import liteds.components.LiteMessage
import liteds.components.LiteMessageFrom
import liteds.components.LiteRadioGroup
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteShareConversationBlock]. The defaults are an example: replace them with your own. */
public data class LiteShareConversationContent(
    val title: String = "Share this chat",
    val lead: String = "People see a copy as it is now. New messages stay private.",
    val part: String = "What to share",
    val whole: String = "The whole chat",
    val last: String = "Only the last answer",
    val access: String = "Who can open it",
    val accesses: List<String> = listOf("People in Lite Design", "Anyone with the link"),
    val preview: String = "Preview",
    val turns: List<LiteChatTurn> = listOf(
        LiteChatTurn("1", "Give me three names for our team plan.", isFromUser = true),
        LiteChatTurn("2", "Team, Studio and Together. Team is the clearest: people know what it is before they read more."),
    ),
    val share: String = "Share link",
)

/**
 * A link to a copy of a chat: how much of it, who can open it, and exactly what they will see. Put it in a
 * `LiteModalBottomSheet`.
 *
 * @param onShare make the link here and open the share sheet of the system, which can copy it too. `access` is the index in
 *   [LiteShareConversationContent.accesses].
 */
@Composable
public fun LiteShareConversationBlock(
    onShare: (onlyLastAnswer: Boolean, access: Int) -> Unit,
    modifier: Modifier = Modifier,
    content: LiteShareConversationContent = LiteShareConversationContent(),
) {
    var onlyLast by rememberSaveable { mutableStateOf(false) }
    var access by rememberSaveable { mutableIntStateOf(0) }
    val turns = if (onlyLast) content.turns.takeLast(1) else content.turns

    Column(
        modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = LiteSpace.S4).padding(bottom = LiteSpace.S4),
        verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
            Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
            Text(content.lead, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
        }
        Column {
            Text(content.part, style = MaterialTheme.typography.titleSmall)
            LiteRadioGroup(listOf(content.whole, content.last), if (onlyLast) 1 else 0, { onlyLast = it == 1 })
        }
        LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                Text(content.preview, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.labelMedium)
                turns.forEach { LiteMessage(it.text, from = if (it.isFromUser) LiteMessageFrom.User else LiteMessageFrom.Assistant) }
            }
        }
        LiteExposedDropdownMenu(content.accesses, access, { access = it }, content.access, Modifier.fillMaxWidth())
        LiteButton({ onShare(onlyLast, access) }, Modifier.fillMaxWidth()) {
            Icon(LiteBlockIcons.Link, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline))
            Text(content.share)
        }
    }
}
