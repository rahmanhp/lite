package liteds.components

import android.content.ClipData
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.ClipEntry
import androidx.compose.ui.platform.LocalClipboard
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import java.util.Locale
import kotlin.math.floor
import kotlin.math.roundToInt
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpring
import liteds.tokens.LiteTheme

/** The state of one piece of work an agent does. */
public enum class LiteWorkStatus {
    /** Has not started. */
    Pending,
    Running,

    /** Stopped until people answer. */
    Waiting,
    Done,
    Error,
    Skipped,
}

/**
 * The words the components for AI agents and media say by themselves. Give your own once, around them, for another language
 * or tone. Words they share with the chat, such as Copy and Try again, come from [LiteChatLabels].
 */
@Immutable
public class LiteAgentLabels(
    public val pending: String = "Not started",
    public val running: String = "Working",
    public val waiting: String = "Needs you",
    public val done: String = "Done",
    public val failed: String = "Failed",
    public val skipped: String = "Skipped",
    public val idle: String = "Idle",
    public val stopped: String = "Stopped",
    public val start: String = "Start",
    public val editPlan: String = "Edit plan",
    public val writingPlan: String = "Writing the plan",
    public val planReady: String = "The plan is ready",
    public val planApproved: String = "Plan approved",
    public val tasks: String = "Tasks",
    public val tasksDone: (done: Int, total: Int) -> String = { done, total -> "$done of $total tasks done" },
    public val restore: String = "Restore",
    public val restoreQuestion: String = "Go back to this point?",
    public val goBack: String = "Go back",
    public val cancel: String = "Cancel",
    public val restored: String = "Restored",
    public val queue: String = "Up next",
    public val queued: (count: Int) -> String = { if (it == 1) "1 message waiting" else "$it messages waiting" },
    public val moveUp: String = "Move up",
    public val moveDown: String = "Move down",
    public val moved: (place: Int, count: Int) -> String = { place, count -> "Moved to $place of $count" },
    public val sendNow: String = "Send now",
    public val edit: String = "Edit",
    public val remove: String = "Remove",
    public val tools: String = "Tools",
    public val agents: String = "Agents",
    public val run: String = "Run timeline",
    public val model: String = "Model",
    public val tool: String = "Tool",
    public val agent: String = "Agent",
    public val wait: String = "Waiting for you",
    public val total: String = "Total",
    public val preview: String = "Preview",
    public val code: String = "Code",
    public val writing: String = "Writing",
    public val download: String = "Download",
    public val fullScreen: String = "Full screen",
    public val exitFullScreen: String = "Exit full screen",
    public val close: String = "Close",
    public val linesAdded: (count: Int) -> String = { if (it == 1) "1 line added" else "$it lines added" },
    public val linesRemoved: (count: Int) -> String = { if (it == 1) "1 line removed" else "$it lines removed" },
    public val added: String = "Added",
    public val removed: String = "Removed",
    public val hiddenLines: (count: Int) -> String = {
        if (it == 1) "Show 1 line without changes" else "Show $it lines without changes"
    },
    public val oneColumn: String = "Show in one column",
    public val sideBySide: String = "Show side by side",
    public val accept: String = "Accept",
    public val reject: String = "Reject",
    public val accepted: String = "Accepted",
    public val rejected: String = "Rejected",
    public val noChanges: String = "No changes",
    public val terminal: String = "Terminal",
    public val finished: (exitCode: Int) -> String = { if (it == 0) "Finished" else "Stopped with exit code $it" },
    public val calls: String = "Where it happened",
    public val libraryCalls: (count: Int) -> String = { if (it == 1) "1 library call" else "$it library calls" },
    public val anonymous: String = "anonymous",
    public val all: String = "All",
    public val passed: String = "Passed",
    public val runFailedAgain: String = "Run failed tests again",
    public val testSummary: (failed: Int, running: Int, total: Int) -> String = { failed, running, total ->
        when {
            running > 0 -> "Running, ${total - running} of $total done"
            failed > 0 -> "$failed of $total tests failed"
            total == 1 -> "1 test passed"
            else -> "All $total tests passed"
        }
    },
    public val back: String = "Back",
    public val forward: String = "Forward",
    public val reload: String = "Reload",
    public val address: String = "Address",
    public val openInBrowser: String = "Open in the browser",
    public val desktop: String = "Desktop",
    public val tablet: String = "Tablet",
    public val phone: String = "Phone",
    public val loading: String = "Loading the page",
    public val pageFailed: String = "The page did not load",
    public val pageFailedHint: String = "Check that it is running, then reload.",
    public val startTalking: String = "Start talking",
    public val cancelRecording: String = "Cancel recording",
    public val finishRecording: String = "Finish recording",
    public val listening: String = "Listening",
    public val writingDown: String = "Writing down what you said",
    public val microphoneOff: String = "The microphone is off. Allow it in Settings.",
    public val ready: String = "Ready",
    public val thinking: String = "Thinking",
    public val speaking: String = "Speaking",
    public val transcript: String = "Transcript",
    public val backToNow: String = "Back to now",
    public val playFrom: (time: String) -> String = { "Play from $it" },
    public val inQueue: String = "Waiting",
    public val creating: (percent: Int?) -> String = { if (it == null) "Creating" else "Creating $it%" },
    public val imagesReady: (count: Int) -> String = { if (it == 1) "The image is ready" else "$it images are ready" },
    public val imageFailed: String = "This image could not be made",
    public val chooseImage: (name: String) -> String = { "Choose $it" },
    public val downloadImage: (name: String) -> String = { "Download $it" },
    public val workflow: String = "Workflow",
    public val leadsTo: (names: List<String>) -> String = { "leads to ${it.joinToString(" and ")}" },
    public val zoomIn: String = "Zoom in",
    public val zoomOut: String = "Zoom out",
    public val showEverything: String = "Show everything",
)

/** The [LiteAgentLabels] in use, in English unless you provide your own. */
public val LocalLiteAgentLabels: ProvidableCompositionLocal<LiteAgentLabels> = staticCompositionLocalOf { LiteAgentLabels() }

internal fun LiteAgentLabels.of(status: LiteWorkStatus): String = when (status) {
    LiteWorkStatus.Pending -> pending
    LiteWorkStatus.Running -> running
    LiteWorkStatus.Waiting -> waiting
    LiteWorkStatus.Done -> done
    LiteWorkStatus.Error -> failed
    LiteWorkStatus.Skipped -> skipped
}

/**
 * The round mark of a task, a step or an agent: a dashed ring that has not started, an arc that turns while it runs, then a
 * check, a cross, a dash or a hand. A new state springs in.
 */
@Composable
internal fun StatusMark(status: LiteWorkStatus, modifier: Modifier = Modifier, label: String? = null, size: Dp = 20.dp) {
    val colors = LiteTheme.colors
    val (container, tint, icon) = when (status) {
        LiteWorkStatus.Pending -> Triple(null, colors.fgMuted, null)
        LiteWorkStatus.Running -> Triple(null, colors.link, null)
        LiteWorkStatus.Waiting -> Triple(colors.warningSubtle, colors.warning, AgentIcons.Hand)
        LiteWorkStatus.Done -> Triple(colors.successSubtle, colors.success, CheckIcon)
        LiteWorkStatus.Error -> Triple(colors.dangerSubtle, colors.danger, ChatIcons.Cancel)
        LiteWorkStatus.Skipped -> Triple(colors.muted, colors.fgMuted, AgentIcons.Minus)
    }
    val before = remember { arrayOf(status) }
    val scale = remember(status) { Animatable(if (before[0] == status) 1f else 0.4f) }
    LaunchedEffect(status) {
        before[0] = status
        scale.animateTo(1f, spring(LiteSpring.GentleDampingRatio, LiteSpring.SnappyStiffness))
    }
    val semantics = if (label == null) Modifier else Modifier.semantics { contentDescription = label }
    Box(
        modifier
            .size(size)
            .then(semantics)
            .graphicsLayer { scaleX = scale.value; scaleY = scale.value }
            .clip(CircleShape)
            .then(if (container == null) Modifier else Modifier.background(container)),
        Alignment.Center,
    ) {
        if (icon != null) {
            Icon(icon, contentDescription = null, Modifier.size(size * 0.7f), tint)
        } else {
            val turn = if (status == LiteWorkStatus.Running) turning(LitePlatform.MotionLoop * 2 / 3) else 0f
            val track = colors.line
            Canvas(Modifier.fillMaxSize().graphicsLayer { rotationZ = turn }) {
                val width = (if (status == LiteWorkStatus.Pending) 1.5.dp else 2.dp).toPx()
                val radius = (this.size.minDimension - 4.dp.toPx()) / 2
                if (status == LiteWorkStatus.Pending) {
                    // Eight dashes, each a little shorter than the space after it.
                    val part = 2 * Math.PI.toFloat() * radius / 8
                    drawCircle(
                        tint,
                        radius,
                        style = Stroke(width, cap = StrokeCap.Round, pathEffect = PathEffect.dashPathEffect(floatArrayOf(part * 0.35f, part * 0.65f))),
                    )
                } else {
                    drawCircle(track, radius, style = Stroke(width))
                    drawArc(
                        tint, -90f, 90f, useCenter = false,
                        topLeft = Offset(center.x - radius, center.y - radius),
                        size = Size(radius * 2, radius * 2),
                        style = Stroke(width, cap = StrokeCap.Round),
                    )
                }
            }
        }
    }
}

/** From 0 to 360 over and over. Stands still when people turned animations off. */
@Composable
internal fun turning(milliseconds: Int): Float {
    val angle by rememberInfiniteTransition(label = "turning").animateFloat(
        0f, 360f, infiniteRepeatable(tween(milliseconds, easing = LinearEasing)), label = "turning",
    )
    return angle
}

/** From 0 to 1 and back, over and over, for things that wait. */
@Composable
internal fun pulsing(milliseconds: Int = LitePlatform.MotionLoop / 2): Float {
    val value by rememberInfiniteTransition(label = "pulsing").animateFloat(
        0f, 1f, infiniteRepeatable(tween(milliseconds), RepeatMode.Reverse), label = "pulsing",
    )
    return value
}

/** A band of light that moves over muted text while the work goes on. */
@Composable
internal fun shimmer(): Brush {
    val at by rememberInfiniteTransition(label = "shimmer").animateFloat(
        -200f, 800f, infiniteRepeatable(tween(LitePlatform.MotionLoop, easing = LinearEasing)), label = "shimmer",
    )
    val colors = LiteTheme.colors
    return Brush.linearGradient(listOf(colors.fgMuted, colors.fg, colors.fgMuted), Offset(at, 0f), Offset(at + 200f, 0f))
}

/** Copies [text] and shows a check for two seconds. */
@Composable
internal fun CopyButton(text: String, modifier: Modifier = Modifier) {
    val labels = LocalLiteChatLabels.current
    val clipboard = LocalClipboard.current
    val scope = rememberCoroutineScope()
    var copies by remember { mutableIntStateOf(0) }
    LaunchedEffect(copies) {
        if (copies > 0) {
            delay(2000)
            copies = 0
        }
    }
    LiteIconButton({
        scope.launch {
            clipboard.setClipEntry(ClipEntry(ClipData.newPlainText(labels.copy, text)))
            copies++
        }
    }, modifier) {
        val copied = copies > 0
        Icon(
            if (copied) CheckIcon else ChatIcons.Copy,
            if (copied) labels.copied else labels.copy,
            Modifier.size(LitePlatform.IconControl),
            if (copied) LiteTheme.colors.success else LiteTheme.colors.fgMuted,
        )
    }
}

/** 850 as "850ms", 4200 as "4.2s", 72000 as "1m 12s". */
internal fun formatDuration(milliseconds: Long): String {
    if (milliseconds < 1000) return "${milliseconds}ms"
    val seconds = milliseconds / 1000.0
    if (seconds < 59.95) return "${String.format(Locale.ROOT, "%.1f", seconds).removeSuffix(".0")}s"
    val whole = seconds.roundToInt()
    return "${whole / 60}m" + if (whole % 60 == 0) "" else " ${whole % 60}s"
}

/** 75 as "1:15", 3675 as "1:01:15". */
internal fun formatClock(seconds: Float): String {
    val s = floor(seconds).toInt()
    val rest = String.format(Locale.ROOT, "%02d", s % 60)
    return if (s < 3600) "${s / 60}:$rest" else "${s / 3600}:${String.format(Locale.ROOT, "%02d", s / 60 % 60)}:$rest"
}
