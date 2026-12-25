package liteds.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.withInfiniteAnimationFrameMillis
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.DragInteraction
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.center
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import liteds.tokens.LiteBorder
import liteds.tokens.LiteColors
import liteds.tokens.LitePlatform
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteSpring
import liteds.tokens.LiteTheme

public enum class LiteVoiceInputStatus {
    Idle,
    Listening,

    /** The words are being written down. */
    Processing,
    Error,
}

private const val Bars = 48

/** A new bar this often: about four seconds of voice on screen. */
private const val BarTime = 80L

/**
 * Talk instead of type. One round button; while it listens it grows into a bar with the voice, the time, Cancel and Finish,
 * then a ring while the words are written down. Your app records and asks for the microphone, this shows the state.
 *
 * @param level the loudness from 0 to 1. The bars follow it.
 * @param onCancel stops and throws the recording away.
 * @param onFinish stops and keeps the recording.
 * @param error the line for an error. Says that the microphone is off when it is left out.
 */
@Composable
public fun LiteVoiceInput(
    status: LiteVoiceInputStatus,
    onStart: () -> Unit,
    onCancel: () -> Unit,
    onFinish: () -> Unit,
    modifier: Modifier = Modifier,
    level: Float = 0f,
    error: String? = null,
    enabled: Boolean = true,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val again = LocalLiteChatLabels.current.retry
    val bar = status == LiteVoiceInputStatus.Listening || status == LiteVoiceInputStatus.Processing
    val container by animateColorAsState(if (bar) colors.muted else if (enabled) colors.primary else colors.muted, label = "container")
    Row(modifier, Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically) {
        AnimatedContent(
            if (status == LiteVoiceInputStatus.Error) LiteVoiceInputStatus.Idle else status,
            Modifier.widthIn(max = 400.dp).weight(1f, fill = false).clip(CircleShape).background(container),
            transitionSpec = {
                fadeIn() togetherWith fadeOut() using SizeTransform { _, _ -> spring(LiteSpring.SnappyDampingRatio, LiteSpring.SnappyStiffness) }
            },
            label = "status",
        ) { shown ->
            when (shown) {
                LiteVoiceInputStatus.Listening -> Row(Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S1), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
                    LiteIconButton(onCancel) { Icon(ChatIcons.Cancel, labels.cancelRecording, Modifier.size(LitePlatform.IconControl), colors.fgMuted) }
                    Waveform(level, Modifier.weight(1f))
                    Timer()
                    LiteIconButton(onFinish, variant = LiteIconButtonVariant.Filled) { Icon(CheckIcon, labels.finishRecording, Modifier.size(LitePlatform.IconControl)) }
                }
                LiteVoiceInputStatus.Processing -> Row(
                    Modifier.fillMaxWidth().heightIn(min = 48.dp).padding(horizontal = LiteSpace.S4),
                    Arrangement.spacedBy(LiteSpace.S3),
                    Alignment.CenterVertically,
                ) {
                    Working()
                    Text(labels.writingDown, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                }
                else -> Box(Modifier.size(48.dp).clickable(enabled, onClick = onStart), Alignment.Center) {
                    Icon(
                        AgentIcons.Microphone, if (status == LiteVoiceInputStatus.Error) again else labels.startTalking,
                        Modifier.size(LitePlatform.IconControl), if (enabled) colors.primaryFg else colors.fgSubtle,
                    )
                }
            }
        }
        if (status == LiteVoiceInputStatus.Error) {
            Row(Modifier.weight(1f).semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Assertive }, Arrangement.spacedBy(6.dp)) {
                Icon(ChatIcons.WarningCircle, null, Modifier.padding(top = LiteBorder.Strong).size(LitePlatform.IconInline), colors.danger)
                Text(error ?: labels.microphoneOff, color = colors.danger, style = MaterialTheme.typography.bodyMedium)
            }
        }
        if (bar) Announcement(if (status == LiteVoiceInputStatus.Listening) labels.listening else labels.writingDown)
    }
}

/** The last seconds of the voice as bars, newest on the right. */
@Composable
private fun Waveform(level: Float, modifier: Modifier) {
    val now by rememberUpdatedState(level.coerceIn(0f, 1f))
    val levels = remember { mutableStateListOf(level.coerceIn(0f, 1f)) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(BarTime)
            if (levels.size == Bars) levels.removeAt(0)
            levels.add(now)
        }
    }
    val color = LiteTheme.colors.link
    Canvas(modifier.height(28.dp)) {
        val width = 2.dp.toPx()
        val step = width * 2
        for (i in 0 until Bars) {
            val x = size.width - width / 2 - i * step
            if (x < 0) break
            val height = maxOf(0.1f, levels.getOrElse(levels.lastIndex - i) { 0f }) * (size.height - width)
            drawLine(color.copy(alpha = 1f - 0.7f * i / Bars), Offset(x, center.y - height / 2), Offset(x, center.y + height / 2), width, StrokeCap.Round)
        }
    }
}

@Composable
private fun Timer() {
    var seconds by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(1000)
            seconds++
        }
    }
    Text(formatClock(seconds.toFloat()), color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodySmall)
}

public enum class LiteVoiceOrbStatus { Idle, Listening, Thinking, Speaking }

public enum class LiteVoiceOrbSize(internal val size: Dp) { Small(64.dp), Medium(128.dp), Large(192.dp) }

/** The colors inside the orb: place and radius as parts of it, and how much faster or slower than the others they turn. */
private class Cloud(val color: Color, val x: Float, val y: Float, val radius: Float, val speed: Float)

private val Clouds = listOf(
    Cloud(LitePrimitives.Blue600, 0.3f, 0.35f, 0.62f, 1f),
    Cloud(LitePrimitives.Cyan400, 0.72f, 0.7f, 0.55f, -1.4f),
    Cloud(LitePrimitives.Blue300, 0.8f, 0.2f, 0.5f, 0.7f),
    Cloud(LitePrimitives.Cyan200, 0.3f, 0.85f, 0.42f, -0.8f),
)

/** Seconds for one turn of the colors. */
private fun LiteVoiceOrbStatus.turn() = when (this) {
    LiteVoiceOrbStatus.Idle -> 18f
    LiteVoiceOrbStatus.Listening -> 9f
    LiteVoiceOrbStatus.Thinking -> 2.5f
    LiteVoiceOrbStatus.Speaking -> 6f
}

/**
 * The face of a voice conversation: a ball of slowly turning color. It breathes when it is ready, swells with the voice while
 * it listens or speaks, and turns fast while it thinks. It stands still when people turned animations off.
 *
 * @param level the loudness from 0 to 1, of the person or of the assistant.
 * @param showLabel writes the state under the orb. TalkBack always says it.
 */
@Composable
public fun LiteVoiceOrb(
    status: LiteVoiceOrbStatus,
    modifier: Modifier = Modifier,
    level: Float = 0f,
    size: LiteVoiceOrbSize = LiteVoiceOrbSize.Medium,
    showLabel: Boolean = false,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val still = LocalContext.current.let { context -> remember { animationsOff(context) } }
    val active = status == LiteVoiceOrbStatus.Listening || status == LiteVoiceOrbStatus.Speaking
    val loud by animateFloatAsState(if (active && !still) level.coerceIn(0f, 1f) else 0f, spring(0.68f, 260f), label = "loud")
    val rest by animateFloatAsState(if (status == LiteVoiceOrbStatus.Thinking && !still) 0.92f else 1f, spring(0.64f, 200f), label = "rest")
    val breath = if (status == LiteVoiceOrbStatus.Idle && !still) pulsing(2000) * 0.04f else 0f
    // The angle goes on from where it is when the speed changes.
    val speed by animateFloatAsState(360f / status.turn(), label = "speed")
    val now by rememberUpdatedState(speed)
    var angle by remember { mutableFloatStateOf(0f) }
    if (!still) {
        LaunchedEffect(Unit) {
            var last = 0L
            while (true) {
                withInfiniteAnimationFrameMillis { time ->
                    if (last > 0) angle += now * (time - last) / 1000
                    last = time
                }
            }
        }
    }
    val text = when (status) {
        LiteVoiceOrbStatus.Idle -> labels.ready
        LiteVoiceOrbStatus.Listening -> labels.listening
        LiteVoiceOrbStatus.Thinking -> labels.thinking
        LiteVoiceOrbStatus.Speaking -> labels.speaking
    }
    Column(
        modifier.semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite; if (!showLabel) contentDescription = text },
        Arrangement.spacedBy(LiteSpace.S5),
        Alignment.CenterHorizontally,
    ) {
        Box(Modifier.padding(size.size * 0.12f).size(size.size)) {
            Canvas(Modifier.fillMaxSize()) { drawCircle(colors.primary.copy(alpha = 0.12f + loud * 0.2f), this.size.width / 2 * (1 + loud * 0.5f)) }
            Canvas(
                Modifier
                    .fillMaxSize()
                    .graphicsLayer { scaleX = (rest + breath) * (1 + loud * 0.14f); scaleY = scaleX }
                    .shadow(LiteSpace.S2, CircleShape)
                    .background(LitePrimitives.Blue500, CircleShape),
            ) {
                val side = this.size.width
                for (cloud in Clouds) {
                    rotate(angle * cloud.speed) {
                        val middle = Offset(cloud.x * side, cloud.y * side)
                        val radius = cloud.radius * side
                        drawCircle(
                            Brush.radialGradient(0f to cloud.color, 0.45f to cloud.color.copy(alpha = 0.85f), 1f to cloud.color.copy(alpha = 0f), center = middle, radius = radius),
                            radius, middle,
                        )
                    }
                }
                // Light from above, and a soft edge.
                drawCircle(Brush.radialGradient(listOf(Color.White.copy(alpha = 0.55f), Color.Transparent), Offset(side * 0.35f, side * 0.22f), side * 0.42f))
                drawCircle(Brush.radialGradient(0.75f to Color.Transparent, 1f to Color.White.copy(alpha = 0.25f), center = this.size.center, radius = side / 2))
            }
        }
        if (showLabel) Text(text, color = colors.fgMuted, style = MaterialTheme.typography.labelLarge)
    }
}

private fun animationsOff(context: android.content.Context) =
    android.provider.Settings.Global.getFloat(context.contentResolver, android.provider.Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f

/**
 * What one person said, for a [LiteTranscript].
 *
 * @param start seconds from the start of the recording.
 * @param interim still being heard: the words can change.
 */
@Immutable
public data class LiteTranscriptSegment(
    public val id: String,
    public val speaker: String,
    public val start: Float,
    public val end: Float,
    public val text: String,
    public val interim: Boolean = false,
)

/** How many letters of a segment are said at [time]. Each word takes as long as its share of the letters. */
internal fun saidLetters(segment: LiteTranscriptSegment, time: Float): Int {
    val said = (time - segment.start) / maxOf(0.1f, segment.end - segment.start) * segment.text.length
    if (said <= 0) return 0
    var at = 0
    for (word in segment.text.split(Regex("(?<=\\s)"))) {
        if (at >= said) break
        at += word.length
    }
    return at
}

/**
 * What was said, by whom and when. With a recording, it lights up the words as they play, scrolls along, and plays from any
 * line. Live, new lines come in at the end and words that can still change are muted.
 *
 * @param time where the recording is, in seconds. Leave it out for a live transcript.
 * @param onSeek makes every line a button that plays from there.
 */
@Composable
public fun LiteTranscript(
    segments: List<LiteTranscriptSegment>,
    modifier: Modifier = Modifier,
    time: Float? = null,
    onSeek: ((Float) -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val list = rememberLazyListState()
    var following by remember { mutableStateOf(true) }
    val speakers = segments.map { it.speaker }.distinct()
    val now = if (time == null) segments.lastIndex else maxOf(0, segments.indexOfLast { it.start <= time })
    // Only a drag by the reader stops following, not the scroll this component starts.
    LaunchedEffect(list) { list.interactionSource.interactions.collect { if (it is DragInteraction.Start) following = false } }
    LaunchedEffect(now, following, segments.lastOrNull()?.text?.length) {
        if (!following || now < 0) return@LaunchedEffect
        val view = list.layoutInfo
        val row = view.visibleItemsInfo.find { it.index == now }
        // In the middle of the view, or at the end while it is live.
        if (time == null) list.animateScrollToItem(now, 10_000)
        else list.animateScrollToItem(now, -(view.viewportSize.height - (row?.size ?: 0)) / 2)
    }
    Box(modifier) {
        ChatCard(Modifier.semantics { isTraversalGroup = true; contentDescription = labels.transcript }) {
            LazyColumn(Modifier.heightIn(max = 360.dp), list, PaddingValues(LiteSpace.S2)) {
                itemsIndexed(segments, { _, segment -> segment.id }) { i, segment ->
                    val first = segments.getOrNull(i - 1)?.speaker != segment.speaker
                    SegmentRow(segment, first, i > 0, speakers.indexOf(segment.speaker), i == now && time != null, time, onSeek?.let { seek -> { seek(segment.start); following = true } })
                }
            }
        }
        if (!following) {
            LiteButton({ following = true }, Modifier.align(Alignment.BottomCenter).padding(bottom = LiteSpace.S3), LiteButtonVariant.Tonal) {
                Icon(ChatIcons.ArrowDown, null, Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline))
                Text(labels.backToNow)
            }
        }
    }
}

@Composable
private fun SegmentRow(segment: LiteTranscriptSegment, first: Boolean, space: Boolean, speaker: Int, playing: Boolean, time: Float?, onSeek: (() -> Unit)?) {
    val colors = LiteTheme.colors
    val clock = formatClock(segment.start)
    val play = LocalLiteAgentLabels.current.playFrom(clock)
    Row(Modifier.padding(top = if (first && space) LiteSpace.S3 else 0.dp), Arrangement.spacedBy(LiteSpace.S2)) {
        Box(Modifier.padding(top = LiteSpace.S1).width(28.dp)) { if (first) LetterMark(segment.speaker, speaker, 28.dp, Modifier.hidden()) }
        Column(Modifier.weight(1f)) {
            if (first) {
                Text(segment.speaker, Modifier.padding(horizontal = LiteSpace.S2, vertical = LiteSpace.S1), colors.fg, style = MaterialTheme.typography.labelMedium)
            }
            Row(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(LiteRadius.Md))
                    .background(if (playing) colors.surface else Color.Transparent)
                    .then(if (onSeek == null) Modifier else Modifier.clickable(onClickLabel = play, onClick = onSeek).heightIn(min = LitePlatform.SizeTarget))
                    .semantics(mergeDescendants = true) { if (playing) selected = true }
                    .padding(horizontal = LiteSpace.S2, vertical = 6.dp),
                Arrangement.spacedBy(LiteSpace.S3),
                Alignment.CenterVertically,
            ) {
                val said = if (playing && time != null) saidLetters(segment, time) else null
                Text(
                    segment.words(said, colors),
                    Modifier.weight(1f),
                    if (segment.interim || (time != null && segment.start > time)) colors.fgMuted else colors.fg,
                    style = MaterialTheme.typography.bodyMedium,
                )
                Text(clock, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}

private fun LiteTranscriptSegment.words(said: Int?, colors: LiteColors): AnnotatedString = buildAnnotatedString {
    if (said == null) {
        append(text)
        return@buildAnnotatedString
    }
    append(text.substring(0, said))
    withStyle(SpanStyle(color = colors.fgMuted)) { append(text.substring(said)) }
}
