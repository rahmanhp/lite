package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfo
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteIconButton
import liteds.components.LiteIconButtonVariant
import liteds.components.LiteSlider
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteTabletopBlock]. The defaults are an example: replace them with your own. */
public data class LiteTabletopContent(
    val title: String = "Walkthrough",
    val back: String = "Back",
    val name: String = "Website redesign walkthrough",
    val video: String = "Video",
    val position: String = "Position in the video",
    val earlier: String = "Back 10 seconds",
    val play: String = "Play",
    val pause: String = "Pause",
    val later: String = "Forward 10 seconds",
    val share: String = "Share",
)

/**
 * A player for a foldable that stands half open on a table: the video in the top half, the controls in the bottom half. On a
 * flat screen they follow each other.
 *
 * @param position how far the video is, from 0 to 1.
 * @param onSkip called with −10 or 10 seconds.
 * @param isTabletop whether the device is half open on a table; Android knows, so leave it out.
 * @param video the player, such as a `PlayerSurface` of Media3.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteTabletopBlock(
    position: Float,
    onSeek: (Float) -> Unit,
    playing: Boolean,
    onPlayingChange: (Boolean) -> Unit,
    onSkip: (seconds: Int) -> Unit,
    onShare: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    isTabletop: Boolean = currentWindowAdaptiveInfo().windowPosture.isTabletop,
    content: LiteTabletopContent = LiteTabletopContent(),
    video: @Composable () -> Unit = { Text(content.video, color = LiteTheme.colors.fgMuted) },
) {
    val colors = LiteTheme.colors
    Surface(modifier.fillMaxSize(), color = colors.bg, contentColor = colors.fg) {
        Column {
            // The fold is in the middle of the screen, so both halves get the same height.
            Column(if (isTabletop) Modifier.weight(1f) else Modifier) {
                LiteTopAppBar(
                    { Text(content.title) },
                    navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
                )
                Box(
                    Modifier
                        .fillMaxWidth()
                        .then(if (isTabletop) Modifier.weight(1f) else Modifier.aspectRatio(16f / 9f))
                        .padding(LiteSpace.S4)
                        .clip(RoundedCornerShape(LitePlatform.RadiusCard))
                        .background(colors.muted),
                    Alignment.Center,
                ) { video() }
            }
            Column(
                Modifier
                    .fillMaxWidth()
                    .then(if (isTabletop) Modifier.weight(1f).background(colors.surface) else Modifier)
                    .navigationBarsPadding()
                    .padding(LiteSpace.S4),
                verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
            ) {
                Text(content.name, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
                LiteSlider(position, onSeek, Modifier.semantics { contentDescription = content.position })
                Row(verticalAlignment = Alignment.CenterVertically) {
                    LiteIconButton({ onSkip(-10) }) { Icon(LiteBlockIcons.SkipBack, content.earlier) }
                    LiteIconButton({ onPlayingChange(!playing) }, variant = LiteIconButtonVariant.Tonal) {
                        if (playing) Icon(LiteBlockIcons.Pause, content.pause) else Icon(LiteBlockIcons.Play, content.play)
                    }
                    LiteIconButton({ onSkip(10) }) { Icon(LiteBlockIcons.SkipForward, content.later) }
                    Spacer(Modifier.weight(1f))
                    LiteButton(onShare) { Text(content.share) }
                }
            }
        }
    }
}
