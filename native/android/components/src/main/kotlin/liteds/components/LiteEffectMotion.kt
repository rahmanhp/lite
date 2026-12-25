package liteds.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.MutableTransitionState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.scaleIn
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathMeasure
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.takeOrElse
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.constrainWidth
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlinx.coroutines.delay
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * A row that runs past without an end, such as logos or quotes. People can stop it with its pause button. When they turned
 * animations off, it stands still and scrolls by hand.
 *
 * @param durationMillis for one round.
 * @param reverse runs to the right.
 * @param fades fades the two ends out.
 */
@Composable
public fun LiteMarquee(
    modifier: Modifier = Modifier,
    durationMillis: Int = 40_000,
    spacing: Dp = LiteSpace.S4,
    reverse: Boolean = false,
    fades: Boolean = true,
    content: @Composable () -> Unit,
) {
    val labels = LocalLiteEffectLabels.current
    val colors = LiteTheme.colors
    val ends = if (!fades) Modifier else {
        Modifier.graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }.drawWithContent {
            drawContent()
            drawRect(Brush.horizontalGradient(0f to Color.Transparent, 0.12f to Color.Black, 0.88f to Color.Black, 1f to Color.Transparent), blendMode = BlendMode.DstIn)
        }
    }
    if (isCalm()) {
        Row(modifier.then(ends).horizontalScroll(rememberScrollState()), Arrangement.spacedBy(spacing), Alignment.CenterVertically) { content() }
        return
    }
    var paused by rememberSaveable { mutableStateOf(false) }
    val clock = effectClock(!paused)
    val row = @Composable { copy: Modifier -> Row(copy, Arrangement.spacedBy(spacing), Alignment.CenterVertically) { content() } }
    Box(modifier) {
        Layout(
            {
                row(Modifier)
                // The same items again, so the row never shows its end.
                row(Modifier.hidden())
                row(Modifier.hidden())
            },
            ends.clipToBounds(),
        ) { measurables, constraints ->
            val gap = spacing.roundToPx()
            val rows = measurables.map { it.measure(Constraints(maxHeight = constraints.maxHeight)) }
            val round = rows[0].width + gap
            val width = if (constraints.hasBoundedWidth) constraints.maxWidth else constraints.constrainWidth(rows[0].width)
            val height = maxOf(rows[0].height, constraints.minHeight)
            // A short row stands further apart, so that two copies always fill the width.
            val step = maxOf(round, width / 2 + 1)
            layout(width, height) {
                rows.forEachIndexed { i, placeable ->
                    placeable.placeWithLayer(0, (height - placeable.height) / 2) {
                        val at = clock.floatValue * 1000 / durationMillis % 1f
                        translationX = step * (i - if (reverse) 1 - at else at)
                    }
                }
            }
        }
        Box(
            Modifier.align(Alignment.BottomEnd).size(LitePlatform.SizeTarget).clip(CircleShape)
                .clickable(onClickLabel = null) { paused = !paused },
            Alignment.Center,
        ) {
            Surface(shape = CircleShape, color = colors.bg, contentColor = colors.fg, border = BorderStroke(LiteBorder.Default, colors.line)) {
                Icon(if (paused) DataIcons.Play else DataIcons.Pause, if (paused) labels.playRow else labels.pauseRow, Modifier.padding(6.dp).size(16.dp))
            }
        }
    }
}

/** The way something moves while it comes in. */
public enum class LiteFadeDirection { Up, Down, Left, Right, None }

/**
 * Brings its content in once it is on the screen: from soft and see-through to sharp. The softness needs Android 12; before
 * that it only fades.
 *
 * @param delayMillis to wait. Count up in a group: 0, 80, 160…
 * @param repeat comes in again every time it gets on the screen.
 */
@Composable
public fun LiteBlurFade(
    modifier: Modifier = Modifier,
    delayMillis: Int = 0,
    direction: LiteFadeDirection = LiteFadeDirection.Up,
    repeat: Boolean = false,
    content: @Composable () -> Unit,
) {
    val calm = isCalm()
    var seen by remember { mutableStateOf(false) }
    val share = remember { Animatable(0f) }
    LaunchedEffect(seen) {
        if (seen) share.animateTo(1f, tween(LitePlatform.MotionSlowest, delayMillis, FastOutSlowInEasing)) else share.snapTo(0f)
    }
    Box(
        modifier.onSeen { if (it || repeat) seen = it }.graphicsLayer {
            val left = if (calm) 0f else 1 - share.value
            val way = 12.dp.toPx() * left
            alpha = 1 - left
            translationX = if (direction == LiteFadeDirection.Left) way else if (direction == LiteFadeDirection.Right) -way else 0f
            translationY = if (direction == LiteFadeDirection.Up) way else if (direction == LiteFadeDirection.Down) -way else 0f
            val blur = 6.dp.toPx() * left
            renderEffect = if (blur > 0.5f) BlurEffect(blur, blur, TileMode.Decal) else null
        },
    ) { content() }
}

/** The end of a [LiteAnimatedList] where new items come in. */
public enum class LiteListEnd { Top, Bottom }

/**
 * A short list whose items come in one after the other and push the rest away, such as notes or orders. An item you add later
 * moves in the same way.
 *
 * @param key tells the items apart, and stays the same for an item.
 * @param intervalMillis between two items at the start. Leave it out to show what is there, and only move in new ones.
 */
@Composable
public fun <T> LiteAnimatedList(
    items: List<T>,
    key: (T) -> Any,
    modifier: Modifier = Modifier,
    intervalMillis: Int? = null,
    from: LiteListEnd = LiteListEnd.Top,
    spacing: Dp = LiteSpace.S2,
    itemContent: @Composable (T) -> Unit,
) {
    val calm = isCalm()
    var seen by remember { mutableStateOf(false) }
    var count by remember { mutableIntStateOf(if (intervalMillis == null || calm) items.size else 1) }
    val waits = intervalMillis != null && !calm
    LaunchedEffect(seen, waits, items.size) {
        while (waits && seen && count < items.size) {
            delay(intervalMillis!!.toLong())
            count++
        }
    }
    val shown = if (waits) items.take(count) else items
    // What is there at the start stands still.
    val first = remember { shown.map(key).toSet() }
    Column(modifier.onSeen { if (it) seen = true }) {
        for (item in if (from == LiteListEnd.Top) shown.asReversed() else shown) {
            val id = key(item)
            key(id) {
                val state = remember { MutableTransitionState(calm || id in first).apply { targetState = true } }
                AnimatedVisibility(
                    state,
                    enter = expandVertically(tween(LitePlatform.MotionSlower), if (from == LiteListEnd.Top) Alignment.Top else Alignment.Bottom) +
                        fadeIn(tween(LitePlatform.MotionSlower)) + scaleIn(tween(LitePlatform.MotionSlower), 0.9f, TransformOrigin(0.5f, 0f)),
                ) {
                    // The space between items is in here, so it opens together with the item.
                    Box(Modifier.padding(vertical = spacing / 2)) { itemContent(item) }
                }
            }
        }
    }
}

/**
 * A line with light between two things in a [LiteAnimatedBeam], named with `Modifier.beamEnd("name")`.
 *
 * @param curve how far the line bends up. Less than 0 bends it down.
 * @param durationMillis for one trip of the light.
 * @param delayMillis before the first trip.
 * @param reverse the light goes from [to] back to [from].
 */
@Immutable
public class LiteBeam(
    public val from: String,
    public val to: String,
    public val curve: Dp = 0.dp,
    public val durationMillis: Int = 3000,
    public val delayMillis: Int = 0,
    public val reverse: Boolean = false,
)

/** Where the content of a [LiteAnimatedBeam] says which of its parts the lines go to. */
@Stable
public class LiteBeamScope internal constructor() {
    internal val ends = mutableStateMapOf<String, Offset>()
    internal var box: LayoutCoordinates? = null

    /** Lines start and end at the middle of this element. */
    public fun Modifier.beamEnd(name: String): Modifier = onGloballyPositioned { end ->
        box?.takeIf { it.isAttached }?.let { ends[name] = it.localPositionOf(end, Offset(end.size.width / 2f, end.size.height / 2f)) }
    }
}

/**
 * Lines between things, with light that runs along them. Give the things a name with `Modifier.beamEnd("files")` and the lines
 * go there, also after they moved. Say in words what the picture shows; TalkBack doesn't read the lines.
 */
@Composable
public fun LiteAnimatedBeam(beams: List<LiteBeam>, modifier: Modifier = Modifier, content: @Composable LiteBeamScope.() -> Unit) {
    val scope = remember { LiteBeamScope() }
    val clock = effectClock()
    val calm = isCalm()
    val colors = LiteTheme.colors
    Box(
        modifier.onGloballyPositioned { scope.box = it }.drawWithCache {
            val lines = beams.mapNotNull { beam ->
                val (a, b) = (scope.ends[beam.from] ?: return@mapNotNull null) to (scope.ends[beam.to] ?: return@mapNotNull null)
                val path = Path().apply {
                    moveTo(a.x, a.y)
                    quadraticTo((a.x + b.x) / 2, (a.y + b.y) / 2 - beam.curve.toPx() , b.x, b.y)
                }
                Triple(beam, path, PathMeasure().apply { setPath(path, false) })
            }
            onDrawBehind {
                for ((beam, path, measure) in lines) {
                    drawPath(path, colors.line, style = Stroke(1.5.dp.toPx()))
                    val time = clock.floatValue * 1000 - beam.delayMillis
                    if (calm || time < 0) continue
                    val head = easeInOut(time / beam.durationMillis % 1f) * 1.3f
                    drawLight(measure, head, 0.3f, colors.link, 2.dp.toPx(), beam.reverse)
                }
            }
        },
    ) { scope.content() }
}

/**
 * Light that runs around the border of a box, once every [durationMillis]. When people turned animations off, it stands still.
 *
 * @param cornerRadius the same as the corners of the box.
 * @param length how much of the border it covers, from 0 to 1.
 * @param offset how far it is ahead, from 0 to 1, for a second beam on the same box.
 * @param color the link color when left out.
 */
public fun Modifier.liteBorderBeam(
    cornerRadius: Dp = LiteRadius.Lg,
    durationMillis: Int = 6000,
    width: Dp = 1.5.dp,
    length: Float = 0.25f,
    offset: Float = 0f,
    reverse: Boolean = false,
    color: Color = Color.Unspecified,
): Modifier = composed {
    val clock = effectClock()
    val light = color.takeOrElse { LiteTheme.colors.link }
    drawWithCache {
        val inset = width.toPx() / 2
        val radius = (cornerRadius.toPx() - inset).coerceIn(0f, size.minDimension / 2 - inset)
        val path = Path().apply { addRoundRect(RoundRect(inset, inset, size.width - inset, size.height - inset, CornerRadius(radius))) }
        val measure = PathMeasure().apply { setPath(path, true) }
        onDrawWithContent {
            drawContent()
            drawLight(measure, (clock.floatValue * 1000 / durationMillis + offset) % 1f, length, light, width.toPx(), reverse, closed = true)
        }
    }
}

/** Where the rings of [LiteOrbitingCircles] go. */
@Stable
public class LiteOrbitScope internal constructor()

/**
 * Things that go round something in the middle, such as a logo. Put one or more `Ring` in it.
 *
 * @param center what stands in the middle.
 */
@Composable
public fun LiteOrbitingCircles(modifier: Modifier = Modifier, center: @Composable () -> Unit = {}, rings: @Composable LiteOrbitScope.() -> Unit) {
    Box(modifier.widthIn(max = 384.dp).aspectRatio(1f), Alignment.Center) {
        LiteOrbitScope().rings()
        center()
    }
}

/**
 * One orbit. Its children stand at the same distance from each other, stay upright and go round.
 *
 * @param radius from the middle to the ring, as a share of the width: up to 0.45.
 * @param durationMillis for one round.
 * @param line draws the ring.
 */
@Composable
public fun LiteOrbitScope.Ring(
    modifier: Modifier = Modifier,
    radius: Float = 0.4f,
    durationMillis: Int = 24_000,
    reverse: Boolean = false,
    line: Boolean = true,
    content: @Composable () -> Unit,
) {
    val clock = effectClock()
    val color = LiteTheme.colors.line
    val ring = if (line) Modifier.drawBehind { drawCircle(color, size.width * radius, style = Stroke(LiteBorder.Default.toPx())) } else Modifier
    Layout(content, modifier.then(ring)) { measurables, constraints ->
        val side = minOf(constraints.maxWidth, constraints.maxHeight)
        val items = measurables.map { it.measure(Constraints(maxWidth = side, maxHeight = side)) }
        layout(side, side) {
            items.forEachIndexed { i, item ->
                item.placeWithLayer((side - item.width) / 2, (side - item.height) / 2) {
                    val turn = clock.floatValue * 1000 / durationMillis * (if (reverse) -1 else 1)
                    val angle = (i.toFloat() / items.size + turn) * 2 * PI.toFloat()
                    translationX = cos(angle) * side * radius
                    translationY = sin(angle) * side * radius
                }
            }
        }
    }
}
