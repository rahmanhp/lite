package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteEmptyStateBlock]. The defaults are an example: replace them with your own. */
public data class LiteEmptyStateContent(
    val title: String = "Projects",
    val icon: ImageVector = LiteBlockIcons.Add,
    val heading: String = "No projects yet",
    val text: String = "Create a project to keep your files and tasks in one place.",
    val action: String = "Create project",
)

/**
 * What a list shows before it has anything in it, with the first step to take. Offer one clear action, not several.
 *
 * @param bottomBar the navigation bar of the app, as in [LiteAppShellBlock].
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteEmptyStateBlock(
    onAction: () -> Unit,
    modifier: Modifier = Modifier,
    bottomBar: @Composable () -> Unit = {},
    content: LiteEmptyStateContent = LiteEmptyStateContent(),
) {
    Scaffold(
        modifier = modifier,
        topBar = { LiteTopAppBar({ Text(content.title) }, variant = LiteTopAppBarVariant.Large) },
        bottomBar = bottomBar,
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S6),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3, Alignment.CenterVertically),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Box(Modifier.size(72.dp).background(LiteTheme.colors.muted, CircleShape), Alignment.Center) {
                Icon(content.icon, contentDescription = null, tint = LiteTheme.colors.fgMuted)
            }
            Text(
                content.heading,
                Modifier.semantics { heading() },
                textAlign = TextAlign.Center,
                style = MaterialTheme.typography.titleLarge,
            )
            Text(content.text, color = LiteTheme.colors.fgMuted, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium)
            LiteButton(onAction, Modifier.padding(top = LiteSpace.S1)) { Text(content.action) }
        }
    }
}
