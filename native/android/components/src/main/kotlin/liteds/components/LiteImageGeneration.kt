package liteds.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.sin
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

public enum class LiteImageStatus { Waiting, Creating, Done, Error }

/**
 * One image of a [LiteImageGeneration].
 *
 * @param description what is on it, in words.
 * @param image the image. While it is made, a rough version shows up blurred and gets sharper with [progress].
 * @param progress 0 to 1 while it is made. Null when you don't know.
 */
@Immutable
public class LiteGeneratedImage(
    public val id: String,
    public val description: String,
    public val image: Painter? = null,
    public val status: LiteImageStatus = LiteImageStatus.Done,
    public val progress: Float? = null,
)

/**
 * Images while they are made and after. The room for each one is there from the start, so nothing jumps; a field of dots
 * moves while it waits, then the picture comes up from a blur. One image, or two to four to choose from.
 *
 * @param prompt what people asked for, shown under the images.
 * @param ratio width divided by height.
 * @param selectedId the chosen image.
 * @param onSelect makes the finished images buttons, to choose one to go on with.
 * @param onDownload shows Download on every finished image.
 * @param onRetry shows Try again on an image that failed.
 */
@Composable
public fun LiteImageGeneration(
    images: List<LiteGeneratedImage>,
    modifier: Modifier = Modifier,
    prompt: String? = null,
    ratio: Float = 1f,
    selectedId: String? = null,
    onSelect: ((String) -> Unit)? = null,
    onDownload: ((LiteGeneratedImage) -> Unit)? = null,
    onRetry: ((LiteGeneratedImage) -> Unit)? = null,
) {
    val labels = LocalLiteAgentLabels.current
    val done = images.count { it.status == LiteImageStatus.Done }
    val busy = images.any { it.status == LiteImageStatus.Waiting || it.status == LiteImageStatus.Creating }
    Column(modifier.fillMaxWidth().semantics { isTraversalGroup = true }, Arrangement.spacedBy(LiteSpace.S3)) {
        for (pair in images.chunked(if (images.size > 1) 2 else 1)) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                for (image in pair) {
                    key(image.id) { Tile(image, Modifier.weight(1f).aspectRatio(ratio), image.id == selectedId, onSelect, onDownload, onRetry) }
                }
                if (pair.size == 1 && images.size > 1) Box(Modifier.weight(1f))
            }
        }
        Row {
            if (prompt != null) Text(prompt, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            Announcement(if (busy) labels.creating(null) else if (done > 0) labels.imagesReady(done) else null)
        }
    }
}

@Composable
private fun Tile(
    image: LiteGeneratedImage,
    modifier: Modifier,
    chosen: Boolean,
    onSelect: ((String) -> Unit)?,
    onDownload: ((LiteGeneratedImage) -> Unit)?,
    onRetry: ((LiteGeneratedImage) -> Unit)?,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val shape = RoundedCornerShape(LiteRadius.Lg)
    val waiting = image.status == LiteImageStatus.Waiting || image.status == LiteImageStatus.Creating
    val done = image.status == LiteImageStatus.Done
    val select = if (!done || onSelect == null) Modifier else Modifier
        .clickable(role = Role.Button) { onSelect(image.id) }
        .semantics { contentDescription = labels.chooseImage(image.description); selected = chosen }
    Box(modifier.then(if (chosen) Modifier.border(LiteBorder.Strong, colors.ring, shape).padding(LiteSpace.S1) else Modifier).clip(shape).background(colors.muted).then(select)) {
        if (waiting) Dots()
        if (image.image != null && image.status != LiteImageStatus.Error) {
            val left by animateFloatAsState(if (waiting) 1 - (image.progress ?: 0f) else 0f, tween(LitePlatform.MotionSlowest), label = "left")
            // Blur needs Android 12; before that the rough version fades in.
            val fade by animateFloatAsState(if (waiting) 0.4f + 0.6f * (image.progress ?: 0f) else 1f, tween(LitePlatform.MotionSlowest), label = "fade")
            Image(
                image.image,
                if (waiting || onSelect != null) null else image.description,
                Modifier.fillMaxSize().graphicsLayer { scaleX = 1 + left * 0.15f; scaleY = scaleX; alpha = fade }.blur(24.dp * left),
                contentScale = ContentScale.Crop,
            )
        }
        if (waiting) {
            Text(
                if (image.status == LiteImageStatus.Waiting) labels.inQueue else labels.creating(image.progress?.let { (it * 100).toInt() }),
                Modifier.align(Alignment.BottomStart).padding(LiteSpace.S2).background(colors.bg, CircleShape).padding(horizontal = LiteSpace.S2, vertical = LiteBorder.Strong),
                colors.fg,
                style = MaterialTheme.typography.labelMedium,
            )
        }
        if (image.status == LiteImageStatus.Error) {
            Column(Modifier.align(Alignment.Center).padding(LiteSpace.S3), Arrangement.spacedBy(6.dp), Alignment.CenterHorizontally) {
                Icon(ChatIcons.WarningCircle, null, Modifier.size(LitePlatform.IconControl), colors.danger)
                Text(labels.imageFailed, color = colors.danger, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodySmall)
                if (onRetry != null) {
                    LiteButton({ onRetry(image) }, variant = LiteButtonVariant.Text) { Text(LocalLiteChatLabels.current.retry) }
                }
            }
        }
        if (chosen) {
            Box(Modifier.padding(LiteSpace.S2).size(LiteSpace.S6).background(colors.primary, CircleShape), Alignment.Center) {
                Icon(CheckIcon, null, Modifier.size(LitePlatform.IconInline), colors.primaryFg)
            }
        }
        if (done && onDownload != null) {
            LiteIconButton({ onDownload(image) }, Modifier.align(Alignment.TopEnd)) {
                Box(Modifier.size(LiteSpace.S8).background(colors.bg, CircleShape), Alignment.Center) {
                    Icon(AgentIcons.Download, labels.downloadImage(image.description), Modifier.size(LitePlatform.IconInline), colors.fg)
                }
            }
        }
    }
}

/** A field of dots with a wave that moves over it. */
@Composable
private fun Dots() {
    val color = LiteTheme.colors.fgSubtle
    val wave = turning(LitePlatform.MotionLoop * 2) / 180f * PI.toFloat()
    Canvas(Modifier.fillMaxSize()) {
        val step = 16.dp.toPx()
        var x = step / 2
        while (x < size.width) {
            var y = step / 2
            while (y < size.height) {
                val height = (sin((x + y) / step * 0.45f - wave) + 1) / 2
                drawCircle(color.copy(alpha = 0.15f + 0.5f * height), (0.8f + height).dp.toPx(), Offset(x, y))
                y += step
            }
            x += step
        }
    }
}
