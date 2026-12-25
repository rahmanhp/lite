package liteds.blocks

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.unit.Dp
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteLoadingPageBlock]. The defaults are an example: replace them with your own. */
public data class LiteLoadingPageContent(val status: String = "Loading your projects")

/**
 * The shape of the screen while it loads, so nothing jumps when the content arrives. TalkBack hears one line. The shapes stay
 * still when people turn animations off.
 *
 * @param bottomBar the navigation bar of the app, as in [LiteAppShellBlock].
 */
@Composable
public fun LiteLoadingPageBlock(
    modifier: Modifier = Modifier,
    bottomBar: @Composable () -> Unit = {},
    content: LiteLoadingPageContent = LiteLoadingPageContent(),
) {
    val pulse = rememberInfiniteTransition(label = "loading")
    val alpha by pulse.animateFloat(1f, 0.5f, infiniteRepeatable(tween(LitePlatform.MotionLoop / 2), RepeatMode.Reverse), label = "loading")
    Scaffold(modifier = modifier, bottomBar = bottomBar) { padding ->
        Column(
            Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(LiteSpace.S4)
                .graphicsLayer { this.alpha = alpha }
                .clearAndSetSemantics {
                    contentDescription = content.status
                    liveRegion = LiveRegionMode.Polite
                },
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S6),
        ) {
            Column(Modifier.padding(top = LiteSpace.S6), Arrangement.spacedBy(LiteSpace.S3)) {
                Shape(Modifier.fillMaxWidth(0.5f).height(LiteSpace.S8))
                Shape(Modifier.fillMaxWidth(0.75f).height(LiteSpace.S3))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                repeat(2) { Shape(Modifier.weight(1f).height(LiteSpace.S24), LitePlatform.RadiusCard) }
            }
            listOf(0.5f, 0.7f, 0.4f, 0.6f).forEach { width ->
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
                    Shape(Modifier.size(LiteSpace.S10), LiteRadius.Full)
                    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                        Shape(Modifier.fillMaxWidth(width).height(LiteSpace.S3))
                        Shape(Modifier.fillMaxWidth(0.3f).height(LiteSpace.S3))
                    }
                }
            }
        }
    }
}

@Composable
private fun Shape(modifier: Modifier, radius: Dp = LiteRadius.Sm) {
    Box(modifier.background(LiteTheme.colors.muted, RoundedCornerShape(radius)))
}
