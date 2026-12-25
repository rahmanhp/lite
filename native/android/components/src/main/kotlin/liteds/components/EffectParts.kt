package liteds.components

import android.provider.Settings
import androidx.compose.animation.core.withInfiniteAnimationFrameNanos
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.FloatState
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathMeasure
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.takeOrElse
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextStyle
import kotlin.math.sqrt

/**
 * The words the effects say by themselves. Give your own once, around them, for another language or tone:
 * `CompositionLocalProvider(LocalLiteEffectLabels provides LiteEffectLabels(pauseRow = "Jeda")) { … }`.
 */
@Immutable
public class LiteEffectLabels(
    public val pauseRow: String = "Pause the moving row",
    public val playRow: String = "Play the moving row",
)

/** The [LiteEffectLabels] in use, in English unless you provide your own. */
public val LocalLiteEffectLabels: ProvidableCompositionLocal<LiteEffectLabels> = staticCompositionLocalOf { LiteEffectLabels() }

/** Where a background fades out: all around, or towards one side. */
public enum class LiteFade { None, Edges, Top, Bottom, Left, Right }

// MARK: Pieces the effects share.

/** Whether people turned animations off on this device. */
@Composable
internal fun isCalm(): Boolean {
    val resolver = LocalContext.current.contentResolver
    return remember(resolver) { Settings.Global.getFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f }
}

/**
 * Seconds that go by while [running]. It waits when it is off and goes on from there, and stands still when people turned
 * animations off. Read it while drawing or placing, so that nothing is composed again for a frame.
 */
@Composable
internal fun effectClock(running: Boolean = true): FloatState {
    val seconds = remember { mutableFloatStateOf(0f) }
    if (running && !isCalm()) {
        LaunchedEffect(Unit) {
            var last = 0L
            while (true) {
                withInfiniteAnimationFrameNanos { now ->
                    if (last != 0L) seconds.floatValue += (now - last) / 1e9f
                    last = now
                }
            }
        }
    }
    return seconds
}

/** Slow at both ends, for a share from 0 to 1. */
internal fun easeInOut(t: Float): Float = t * t * (3 - 2 * t)

/** Calls [onChange] when the element comes on the screen and when it leaves it. */
internal fun Modifier.onSeen(onChange: (Boolean) -> Unit): Modifier = onGloballyPositioned { onChange(!it.boundsInWindow().isEmpty) }

/** Lets what is drawn fade out. */
internal fun Modifier.fadesOut(fade: LiteFade): Modifier = if (fade == LiteFade.None) this else {
    graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }.drawWithContent {
        drawContent()
        val (width, height) = size
        if (width <= 0 || height <= 0) return@drawWithContent
        val line = arrayOf(0.1f to Color.Black, 0.9f to Color.Transparent)
        when (fade) {
            LiteFade.Edges -> scale(1f, height / width) {
                val oval = Brush.radialGradient(0.2f to Color.Black, 0.72f to Color.Transparent, center = center, radius = width / sqrt(2f))
                drawRect(oval, Offset(0f, center.y - width / 2), Size(width, width), blendMode = BlendMode.DstIn)
            }
            LiteFade.Top -> drawRect(Brush.verticalGradient(*line, startY = height, endY = 0f), blendMode = BlendMode.DstIn)
            LiteFade.Bottom -> drawRect(Brush.verticalGradient(*line), blendMode = BlendMode.DstIn)
            LiteFade.Left -> drawRect(Brush.horizontalGradient(*line, startX = width, endX = 0f), blendMode = BlendMode.DstIn)
            else -> drawRect(Brush.horizontalGradient(*line), blendMode = BlendMode.DstIn)
        }
    }
}

/**
 * A normal text for TalkBack and for the layout, whose letters [draw] puts on the screen in its own way. It gets the layout
 * and the color of the text.
 */
@Composable
internal fun DrawnText(
    text: String,
    modifier: Modifier,
    style: TextStyle,
    color: Color,
    draw: DrawScope.(layout: TextLayoutResult, color: Color) -> Unit,
) {
    var layout by remember { mutableStateOf<TextLayoutResult?>(null) }
    val tint = color.takeOrElse { style.color.takeOrElse { LocalContentColor.current } }
    Text(text, modifier.drawWithContent { layout?.let { draw(it, tint) } }, tint, style = style, onTextLayout = { layout = it })
}

private const val LightParts = 16

/** Light on a [line]: bright at [head] and softer towards its tail. [head] and [length] are shares of the line. */
internal fun DrawScope.drawLight(line: PathMeasure, head: Float, length: Float, color: Color, width: Float, reverse: Boolean = false, closed: Boolean = false) {
    val all = line.length
    val part = Path()
    fun draw(start: Float, stop: Float, share: Float, cap: StrokeCap) {
        if (stop <= start) return
        part.rewind()
        if (reverse) line.getSegment(all * (1 - stop), all * (1 - start), part, true) else line.getSegment(all * start, all * stop, part, true)
        drawPath(part, color, share * share, Stroke(width, cap = cap))
    }
    for (i in 0 until LightParts) {
        val from = head - length + length * i / LightParts
        val to = from + length / LightParts
        val share = (i + 1f) / LightParts
        val cap = if (i == LightParts - 1) StrokeCap.Round else StrokeCap.Butt
        draw(maxOf(from, 0f), minOf(to, 1f), share, cap)
        // On a closed line the tail is still at the end of the last round.
        if (closed && from < 0) draw(from + 1, minOf(to + 1, 1f), share, cap)
    }
}
