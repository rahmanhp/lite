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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteUpdateRequiredBlock]. The defaults are an example: replace them with your own. */
public data class LiteUpdateRequiredContent(
    val heading: String = "Update to keep going",
    val text: String = "This version no longer works with our servers. Your work is saved and will be here after the update.",
    val news: String = "What is new",
    val versions: String = "Version 4.2 to 5.0",
    val changes: List<String> = listOf("Projects open twice as fast", "Comments on any file", "Fixes for lost connections"),
    val update: String = "Update now",
    val size: String = "38 MB, takes about a minute",
    val help: String = "Get help with the update",
)

/** When an old version has to stop: why, that work is safe, what is new, and one action. */
@Composable
public fun LiteUpdateRequiredBlock(
    onUpdate: () -> Unit,
    onHelp: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteUpdateRequiredContent = LiteUpdateRequiredContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(
        modifier = modifier,
        bottomBar = {
            Column(
                Modifier.navigationBarsPadding().padding(LiteSpace.S4),
                verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(content.size, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                LiteButton(onUpdate, Modifier.fillMaxWidth()) { Text(content.update) }
                LiteButton(onHelp, Modifier.fillMaxWidth(), LiteButtonVariant.Text) { Text(content.help) }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S6),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3, Alignment.CenterVertically),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            BigIcon(LiteBlockIcons.Update, colors.link, colors.primarySubtle)
            CenteredHeading(content.heading)
            Text(content.text, color = colors.fgMuted, textAlign = TextAlign.Center)
            LiteCard(Modifier.fillMaxWidth().padding(top = LiteSpace.S3)) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                        Text(content.news, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleSmall)
                        Text(content.versions, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                    }
                    content.changes.forEach { change ->
                        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                            Icon(LiteBlockIcons.Check, contentDescription = null, Modifier.size(LitePlatform.IconControl), colors.success)
                            Text(change, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CenteredHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
}

@Composable
private fun BigIcon(icon: ImageVector, color: Color, container: Color) {
    Box(Modifier.size(72.dp).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
}
