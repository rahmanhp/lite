package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.tokens.LiteBorder
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteAcceptInviteBlock]. The defaults are an example: replace them with your own. */
public data class LiteAcceptInviteContent(
    val from: String = "Rahman",
    val heading: String = "Rahman invited you to Lite Design",
    val text: String = "Join as an Editor to work on projects and libraries with the team.",
    val people: List<String> = listOf("Ana Putri", "Dina Kusuma", "Bima Santoso"),
    val more: String = "+9",
    val members: String = "Ana, Dina, Bima and 9 others are here",
    val join: String = "Join workspace",
    val decline: String = "Decline",
    val account: String = "You are signed in as ana@example.com.",
    val change: String = "Use another account",
)

/** Who invited you, to what and as what, who is already there, and one step to join. */
@Composable
public fun LiteAcceptInviteBlock(
    onJoin: () -> Unit,
    onDecline: () -> Unit,
    onChangeAccount: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteAcceptInviteContent = LiteAcceptInviteContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(
        modifier = modifier,
        bottomBar = {
            Column(Modifier.navigationBarsPadding().padding(LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                LiteButton(onJoin, Modifier.fillMaxWidth()) { Text(content.join) }
                LiteButton(onDecline, Modifier.fillMaxWidth(), LiteButtonVariant.Text) { Text(content.decline) }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S6),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3, Alignment.CenterVertically),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Initials(content.from, colors.primarySubtle, colors.link, LiteSpace.S16)
            CenteredHeading(content.heading)
            Text(content.text, color = colors.fgMuted, textAlign = TextAlign.Center)
            Row(Modifier.padding(top = LiteSpace.S3), horizontalArrangement = Arrangement.spacedBy(-LiteSpace.S2)) {
                content.people.forEach { Initials(it, colors.muted, colors.fg, LiteSpace.S10) }
                Initials(content.more, colors.muted, colors.fgMuted, LiteSpace.S10, whole = true)
            }
            Text(content.members, color = colors.fgMuted, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodySmall)
            Column(Modifier.padding(top = LiteSpace.S4), horizontalAlignment = Alignment.CenterHorizontally) {
                Text(content.account, color = colors.fgMuted, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodySmall)
                LiteButton(onChangeAccount, variant = LiteButtonVariant.Text) { Text(content.change) }
            }
        }
    }
}

/** The first letters of a name, in a circle with a line in the color of the screen so that circles can overlap. */
@Composable
private fun Initials(name: String, container: Color, color: Color, size: Dp, whole: Boolean = false) {
    val text = if (whole) name else name.split(' ').mapNotNull { it.firstOrNull() }.take(2).joinToString("")
    Box(
        Modifier.size(size).background(container, CircleShape).border(LiteBorder.Strong, LiteTheme.colors.bg, CircleShape).clearAndSetSemantics {},
        Alignment.Center,
    ) {
        Text(text, color = color, style = if (size > LiteSpace.S12) MaterialTheme.typography.titleLarge else MaterialTheme.typography.labelLarge)
    }
}

@Composable
private fun CenteredHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
}
