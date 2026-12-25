package liteds.components

import android.content.Context
import android.graphics.SurfaceTexture
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.net.Uri
import android.view.Surface
import android.view.TextureView
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import kotlinx.coroutines.delay
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * What a player plays, and where it is. Make it with [rememberLiteMediaState]. It loads the file on the first [play], so a page
 * full of players costs nothing.
 */
@Stable
public class LiteMediaState internal constructor(private val context: Context, private val source: Uri, duration: Float) {
    /** Seconds from the start. */
    public var position: Float by mutableFloatStateOf(0f)
        private set

    /** Seconds, or 0 until it is known. */
    public var duration: Float by mutableFloatStateOf(duration)
        private set
    public var isPlaying: Boolean by mutableStateOf(false)
        private set
    public var isLoading: Boolean by mutableStateOf(false)
        private set

    /** The file can't be read or played. */
    public var hasFailed: Boolean by mutableStateOf(false)
        private set
    public var isMuted: Boolean by mutableStateOf(false)
        private set
    public var speed: Float by mutableFloatStateOf(1f)
        private set

    /** Width divided by height, once the video is known. */
    internal var shape by mutableFloatStateOf(0f)
    internal var hasStarted by mutableStateOf(false)
    private var player: MediaPlayer? = null
    private var isReady = false
    private var surface: Surface? = null

    public fun play() {
        hasStarted = true
        val current = player
        if (current == null) {
            load()
        } else if (isReady) {
            if (duration > 0 && position >= duration - 0.05f) seekTo(0f)
            current.start()
            // A new speed starts a paused player, so it is set only while it plays.
            current.playbackParams = current.playbackParams.setSpeed(speed)
            isPlaying = true
        }
    }

    public fun pause() {
        if (isPlaying) player?.pause()
        isPlaying = false
    }

    /** Goes to a moment, in seconds from the start. */
    public fun seekTo(seconds: Float) {
        position = seconds.coerceIn(0f, maxOf(duration, 0f))
        if (isReady) player?.seekTo((position * 1000).toInt())
    }

    public fun changeSpeed(to: Float) {
        speed = to
        if (isPlaying) player?.let { it.playbackParams = it.playbackParams.setSpeed(to) }
    }

    public fun mute(muted: Boolean) {
        isMuted = muted
        val volume = if (muted) 0f else 1f
        player?.setVolume(volume, volume)
    }

    private fun load() {
        hasFailed = false
        isLoading = true
        val made = MediaPlayer()
        player = made
        made.setOnPreparedListener {
            isReady = true
            isLoading = false
            duration = it.duration / 1000f
            if (it.videoHeight > 0) shape = it.videoWidth.toFloat() / it.videoHeight
            if (position > 0) it.seekTo((position * 1000).toInt())
            mute(isMuted)
            play()
        }
        made.setOnCompletionListener {
            isPlaying = false
            position = duration
        }
        made.setOnErrorListener { _, _, _ -> fail(); true }
        try {
            made.setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build())
            made.setDataSource(context, source)
            made.setSurface(surface)
            made.prepareAsync()
        } catch (_: Exception) {
            fail()
        }
    }

    private fun fail() {
        release()
        hasFailed = true
    }

    internal fun show(on: Surface?) {
        surface = on
        player?.setSurface(on)
    }

    internal fun readPosition() {
        if (isPlaying) player?.let { position = it.currentPosition / 1000f }
    }

    internal fun release() {
        player?.release()
        player = null
        isReady = false
        isPlaying = false
        isLoading = false
    }
}

/**
 * Remembers what a [LiteAudioPlayer] or [LiteVideoPlayer] plays, and lets go of it when it leaves the screen.
 *
 * @param source a file, a content address or a web address. Web addresses need the internet permission in your app.
 * @param duration in seconds, to show before the file is loaded.
 */
@Composable
public fun rememberLiteMediaState(source: Uri, duration: Float = 0f): LiteMediaState {
    val context = LocalContext.current.applicationContext
    val state = remember(source) { LiteMediaState(context, source, duration) }
    DisposableEffect(state) { onDispose { state.release() } }
    LaunchedEffect(state.isPlaying) {
        while (state.isPlaying) {
            state.readPosition()
            delay(100)
        }
    }
    return state
}

private val Speeds = listOf(1f, 1.25f, 1.5f, 2f, 0.75f)

private fun speedText(speed: Float) = "${if (speed % 1 == 0f) speed.toInt().toString() else speed.toString()}×"

@Composable
private fun PlayButton(state: LiteMediaState, size: Dp, container: Color, tint: Color) {
    val labels = LocalLiteDataLabels.current
    Box(
        Modifier.size(size).clip(CircleShape).background(container)
            .clickable(role = Role.Button) { if (state.isPlaying) state.pause() else state.play() }
            .semantics { contentDescription = if (state.isPlaying) labels.pause else labels.play },
        Alignment.Center,
    ) {
        if (state.isLoading) {
            CircularProgressIndicator(Modifier.size(size * 0.45f), tint, LiteBorder.Strong)
        } else {
            Icon(if (state.isPlaying) DataIcons.Pause else DataIcons.Play, null, Modifier.size(size * 0.45f), tint)
        }
    }
}

/** Makes something people tap or drag along to go to another moment. */
@Composable
private fun Modifier.scrubber(state: LiteMediaState): Modifier {
    val label = LocalLiteDataLabels.current.position
    return pointerInput(state) { detectTapGestures { state.seekTo(it.x / size.width * state.duration) } }
        .pointerInput(state) {
            detectHorizontalDragGestures { pointer, _ ->
                pointer.consume()
                state.seekTo(pointer.position.x / size.width * state.duration)
            }
        }
        .semantics {
            contentDescription = label
            stateDescription = "${formatClock(state.position)} / ${formatClock(state.duration)}"
            progressBarRangeInfo = ProgressBarRangeInfo(state.position, 0f..maxOf(state.duration, 0.1f))
            setProgress { state.seekTo(it); true }
        }
}

/**
 * Plays a voice message, a song or an episode.
 *
 * @param peaks how loud the sound is over time, each from 0 to 1. With them, people see and drag along the wave.
 * @param cover a picture of the album or the show.
 */
@Composable
public fun LiteAudioPlayer(
    state: LiteMediaState,
    title: String,
    modifier: Modifier = Modifier,
    details: String? = null,
    peaks: List<Float> = emptyList(),
    cover: Painter? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    ChatCard(modifier) {
        Column(Modifier.padding(LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S3)) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                if (cover != null) {
                    Image(cover, null, Modifier.size(56.dp).clip(RoundedCornerShape(LiteRadius.Md)), contentScale = ContentScale.Crop)
                } else {
                    IconTile(DataIcons.MusicNote)
                }
                Column(Modifier.weight(1f)) {
                    Body(title, weight = FontWeight.SemiBold, lines = 2)
                    if (details != null) Small(details, lines = 1)
                }
                PlayButton(state, LitePlatform.SizeTarget, colors.primary, colors.primaryFg)
            }
            if (state.hasFailed) Small(labels.mediaFailed, color = colors.danger)
            val part = if (state.duration > 0) state.position / state.duration else 0f
            if (peaks.isEmpty()) {
                Box(Modifier.fillMaxWidth().height(LiteSpace.S6).scrubber(state), Alignment.CenterStart) { Track(part, colors.muted, colors.link) }
            } else {
                Canvas(Modifier.fillMaxWidth().height(LiteSpace.S10).scrubber(state)) {
                    val step = size.width / peaks.size
                    val bar = minOf(step * 0.6f, 4.dp.toPx())
                    peaks.forEachIndexed { i, peak ->
                        val height = maxOf(bar, size.height * peak.coerceIn(0f, 1f))
                        drawRoundRect(
                            if ((i + 0.5f) / peaks.size <= part) colors.link else colors.lineStrong,
                            Offset(i * step + (step - bar) / 2, (size.height - height) / 2), Size(bar, height), CornerRadius(bar / 2),
                        )
                    }
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Small("${formatClock(state.position)} / ${formatClock(state.duration)}", Modifier.weight(1f).hidden())
                IconAction(DataIcons.SkipBack, labels.back10) { state.seekTo(state.position - 10) }
                IconAction(DataIcons.SkipForward, labels.forward10) { state.seekTo(state.position + 10) }
                LiteButton(
                    { state.changeSpeed(Speeds[(Speeds.indexOf(state.speed) + 1) % Speeds.size]) },
                    Modifier.semantics { contentDescription = "${labels.speed}, ${speedText(state.speed)}" },
                    LiteButtonVariant.Text,
                ) { Text(speedText(state.speed), Modifier.hidden()) }
            }
        }
    }
}

@Composable
private fun Track(part: Float, back: Color, front: Color) {
    Canvas(Modifier.fillMaxWidth().height(LiteSpace.S3)) {
        val y = size.height / 2
        val round = 2.dp.toPx()
        drawLine(back, Offset(round, y), Offset(size.width - round, y), round * 2, StrokeCap.Round)
        val x = (size.width * part).coerceIn(size.height / 2, size.width - size.height / 2)
        if (part > 0) drawLine(front, Offset(round, y), Offset(x, y), round * 2, StrokeCap.Round)
        drawCircle(front, size.height / 2, Offset(x, y))
    }
}

/**
 * A video with its own quiet controls. They hide while it plays, and a tap brings them back.
 *
 * @param poster what people see before the video starts.
 * @param aspectRatio width divided by height, until the video is loaded.
 */
@Composable
public fun LiteVideoPlayer(
    state: LiteMediaState,
    title: String,
    modifier: Modifier = Modifier,
    poster: Painter? = null,
    aspectRatio: Float = 16f / 9f,
) {
    val labels = LocalLiteDataLabels.current
    var touched by remember { mutableIntStateOf(0) }
    var controls by remember { mutableStateOf(true) }
    LaunchedEffect(state.isPlaying, touched) {
        controls = true
        if (state.isPlaying) {
            delay(3000)
            controls = false
        }
    }
    val white = LitePrimitives.White
    Box(
        modifier.fillMaxWidth().aspectRatio(aspectRatio).clip(RoundedCornerShape(LitePlatform.RadiusCard)).background(LitePrimitives.Neutral950).group(title)
            .clickable(remember { MutableInteractionSource() }, null, onClickLabel = labels.pause.takeIf { state.isPlaying }) { touched++ },
        Alignment.Center,
    ) {
        AndroidView(
            factory = { context ->
                TextureView(context).apply {
                    surfaceTextureListener = object : TextureView.SurfaceTextureListener {
                        override fun onSurfaceTextureAvailable(texture: SurfaceTexture, width: Int, height: Int) = state.show(Surface(texture))
                        override fun onSurfaceTextureSizeChanged(texture: SurfaceTexture, width: Int, height: Int) = Unit
                        override fun onSurfaceTextureUpdated(texture: SurfaceTexture) = Unit
                        override fun onSurfaceTextureDestroyed(texture: SurfaceTexture): Boolean {
                            state.show(null)
                            return true
                        }
                    }
                }
            },
            modifier = if (state.shape > 0) Modifier.aspectRatio(state.shape, matchHeightConstraintsFirst = state.shape < aspectRatio) else Modifier.fillMaxSize(),
        )
        if (!state.hasStarted && poster != null) Image(poster, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        if (state.hasFailed) {
            Text(labels.mediaFailed, Modifier.background(LiteTheme.colors.materialScrim).padding(LiteSpace.S3), white, style = MaterialTheme.typography.bodyMedium)
        }
        val visible by animateFloatAsState(if (controls || !state.isPlaying) 1f else 0f, tween(LitePlatform.MotionNormal), label = "controls")
        if (visible > 0f) {
            Box(Modifier.fillMaxSize().alpha(visible)) {
                val shade = Brush.verticalGradient(0.5f to Color.Transparent, 1f to LitePrimitives.Neutral950.copy(alpha = 0.8f))
                Box(Modifier.fillMaxSize().background(shade))
                Box(Modifier.align(Alignment.Center)) { PlayButton(state, 64.dp, LitePrimitives.Neutral950.copy(alpha = 0.6f), white) }
                Row(
                    Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = LiteSpace.S4),
                    Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically,
                ) {
                    Small(formatClock(state.position), Modifier.hidden(), white)
                    Box(Modifier.weight(1f).height(LiteSpace.S6).scrubber(state), Alignment.CenterStart) {
                        Track(if (state.duration > 0) state.position / state.duration else 0f, white.copy(alpha = 0.4f), white)
                    }
                    Small(formatClock(state.duration), Modifier.hidden(), white)
                    IconAction(if (state.isMuted) DataIcons.SoundOff else DataIcons.Sound, if (state.isMuted) labels.unmute else labels.mute, tint = white) { state.mute(!state.isMuted) }
                }
            }
        }
    }
}
