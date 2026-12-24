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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One change in [LiteWhatsNewBlock]. */
public data class LiteChange(val icon: ImageVector, val title: String, val text: String)

/** The words of [LiteWhatsNewBlock]. The defaults are an example: replace them with your own. */
public data class LiteWhatsNewContent(
    val title: String = "What’s new in Lite",
    val changes: List<LiteChange> = listOf(
        LiteChange(LiteBlockIcons.Moon, "Dark theme", "Follows your system setting, day and night."),
        LiteChange(LiteBlockIcons.Search, "Faster search", "Results appear while you type."),
        LiteChange(LiteBlockIcons.Users, "Shared projects", "Invite your team and work together."),
    ),
    val action: String = "Continue",
)

/**
 * The main changes after an update: three at most, each with one short line. Show it once per version, as a screen or inside
 * `LiteModalBottomSheet`.
 */
@Composable
public fun LiteWhatsNewBlock(onContinue: () -> Unit, modifier: Modifier = Modifier, content: LiteWhatsNewContent = LiteWhatsNewContent()) {
    Scaffold(
        modifier = modifier,
        bottomBar = {
            LiteButton(onContinue, Modifier.navigationBarsPadding().padding(LiteSpace.S6).fillMaxWidth()) { Text(content.action) }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S6),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S6),
        ) {
            Text(
                content.title,
                Modifier.padding(top = LiteSpace.S6).semantics { heading() },
                style = MaterialTheme.typography.headlineMedium,
            )
            content.changes.forEach { change ->
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                    Box(Modifier.size(LiteSpace.S10).background(LiteTheme.colors.primarySubtle, CircleShape), Alignment.Center) {
                        Icon(change.icon, contentDescription = null, Modifier.size(LitePlatform.IconControl), LiteTheme.colors.link)
                    }
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                        Text(change.title, style = MaterialTheme.typography.titleMedium)
                        Text(change.text, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
        }
    }
}
