package liteds.blocks

import android.content.ClipData
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.ClipEntry
import androidx.compose.ui.platform.LocalClipboard
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteLoadErrorBlock]. The defaults are an example: replace them with your own. */
public data class LiteLoadErrorContent(
    val title: String = "Projects",
    val heading: String = "We could not load your projects",
    val text: String = "The server took too long to answer. Your work is safe.",
    val retry: String = "Try again",
    val retrying: String = "Trying again…",
    val failed: String = "Still no answer. Wait a minute, then try again.",
    val details: String = "Details for support",
    val code: String = "Request 8f2a-41c7, timed out after 30s, 25 Dec 2026 09:41",
    val copy: String = "Copy details",
    val copied: String = "Copied",
)

/**
 * When a screen fails to load: what happened in plain words, a retry that shows it is working, and details to share.
 *
 * @param isRetrying a new try is running.
 * @param hasFailedAgain the last retry failed too.
 * @param bottomBar the navigation bar of the app, as in [LiteAppShellBlock].
 */
@Composable
public fun LiteLoadErrorBlock(
    onRetry: () -> Unit,
    modifier: Modifier = Modifier,
    isRetrying: Boolean = false,
    hasFailedAgain: Boolean = false,
    showsDetails: Boolean = false,
    bottomBar: @Composable () -> Unit = {},
    content: LiteLoadErrorContent = LiteLoadErrorContent(),
) {
    val colors = LiteTheme.colors
    val clipboard = LocalClipboard.current
    val scope = rememberCoroutineScope()
    var isOpen by rememberSaveable { mutableStateOf(showsDetails) }
    var copied by remember { mutableStateOf(false) }

    Scaffold(modifier = modifier, topBar = { TitleBar(content.title) }, bottomBar = bottomBar) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S6),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3, Alignment.CenterVertically),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            BigIcon(LiteBlockIcons.CloudWarning, colors.danger, colors.dangerSubtle)
            CenteredHeading(content.heading)
            Text(content.text, color = colors.fgMuted, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium)
            LiteButton({ if (!isRetrying) onRetry() }, Modifier.padding(top = LiteSpace.S1)) {
                if (isRetrying) {
                    CircularProgressIndicator(
                        Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline),
                        color = colors.primaryFg,
                        strokeWidth = LiteBorder.Strong,
                    )
                }
                Text(if (isRetrying) content.retrying else content.retry)
            }
            if (hasFailedAgain && !isRetrying) {
                Text(
                    content.failed,
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    color = colors.fgMuted,
                    textAlign = TextAlign.Center,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            LiteButton({ isOpen = !isOpen }, variant = LiteButtonVariant.Text) { Text(content.details) }
            AnimatedVisibility(isOpen) {
                LiteCard(Modifier.fillMaxWidth()) {
                    Text(content.code, color = colors.fgMuted, fontFamily = FontFamily.Monospace, style = MaterialTheme.typography.bodySmall)
                    LiteButton(
                        {
                            scope.launch {
                                clipboard.setClipEntry(ClipEntry(ClipData.newPlainText(content.details, content.code)))
                                copied = true
                            }
                        },
                        Modifier.align(Alignment.End),
                        LiteButtonVariant.Text,
                    ) { Text(if (copied) content.copied else content.copy) }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TitleBar(title: String) {
    LiteTopAppBar({ Text(title) }, variant = LiteTopAppBarVariant.Large)
}

@Composable
private fun CenteredHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
}

@Composable
private fun BigIcon(icon: ImageVector, color: Color, container: Color) {
    Box(Modifier.size(72.dp).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
}
