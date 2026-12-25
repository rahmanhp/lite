package liteds.components

import android.os.Build
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.widthIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.PointMode
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.layer.CompositingStrategy
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.graphics.takeOrElse
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.acos
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.random.Random
import liteds.tokens.LiteBorder
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteTheme

/**
 * A field of dots behind something. Give it `Modifier.matchParentSize()` in the box it belongs to.
 *
 * @param gap from one dot to the next.
 * @param size how wide a dot is.
 * @param shines lets a band of light pass over the dots.
 */
@Composable
public fun LiteDotPattern(
    modifier: Modifier = Modifier,
    gap: Dp = 16.dp,
    size: Dp = 2.dp,
    fade: LiteFade = LiteFade.Edges,
    shines: Boolean = false,
    color: Color = Color.Unspecified,
) {
    val colors = LiteTheme.colors
    val dot = color.takeOrElse { colors.lineStrong }
    val calm = isCalm()
    val clock = effectClock(shines)
    Canvas(
        modifier.fadesOut(fade).drawWithCache {
            val step = gap.toPx()
            val area = this.size
            val points = buildList {
                val (columns, rows) = (area.width / step).toInt() to (area.height / step).toInt()
                val start = Offset((area.width - columns * step) / 2, (area.height - rows * step) / 2)
                for (row in 0..rows) for (column in 0..columns) add(start + Offset(column * step, row * step))
            }
            val width = size.toPx()
            onDrawBehind {
                drawPoints(points, PointMode.Points, dot, width, StrokeCap.Round)
                if (shines && !calm) {
                    val band = area.width * 0.3f
                    val at = clock.floatValue / 5 % 1f * (area.width + band * 4) - band * 2
                    val light = Brush.linearGradient(listOf(colors.link.copy(alpha = 0f), colors.link, colors.link.copy(alpha = 0f)), Offset(at - band, 0f), Offset(at + band, band * 0.35f))
                    drawPoints(points, PointMode.Points, light, width, StrokeCap.Round)
                }
            }
        },
    ) {}
}

/** A filled square of a [LiteGridPattern], counted from 0 at the top left. */
@Immutable
public data class LiteGridSquare(public val column: Int, public val row: Int)

/**
 * A grid of thin lines behind something. Give it `Modifier.matchParentSize()` in the box it belongs to.
 *
 * @param size the side of a square.
 * @param pulses lets the filled squares come and go, one after the other.
 */
@Composable
public fun LiteGridPattern(
    modifier: Modifier = Modifier,
    size: Dp = 40.dp,
    dashed: Boolean = false,
    squares: List<LiteGridSquare> = emptyList(),
    pulses: Boolean = false,
    fade: LiteFade = LiteFade.Edges,
) {
    val colors = LiteTheme.colors
    val clock = effectClock(pulses)
    Canvas(modifier.fadesOut(fade)) {
        val step = size.toPx()
        val width = LiteBorder.Default.toPx()
        val dashes = if (dashed) PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 4.dp.toPx())) else null
        for (i in 0..(this.size.width / step).toInt()) drawLine(colors.line, Offset(i * step, 0f), Offset(i * step, this.size.height), width, pathEffect = dashes)
        for (i in 0..(this.size.height / step).toInt()) drawLine(colors.line, Offset(0f, i * step), Offset(this.size.width, i * step), width, pathEffect = dashes)
        squares.forEachIndexed { i, square ->
            val wave = if (pulses) 0.75f + 0.25f * cos((clock.floatValue + i * 1.3f) / 4 * 2 * PI.toFloat()) else 1f
            drawRect(
                colors.link, Offset(square.column * step + width / 2, square.row * step + width / 2), Size(step - width, step - width),
                alpha = 0.12f * wave,
            )
        }
    }
}

private class Speck(random: Random) {
    val x = random.nextFloat()
    val y = random.nextFloat()
    val size = 0.3f + random.nextFloat() * 0.7f
    val alpha = 0.25f + random.nextFloat() * 0.6f
    val way = random.nextFloat() * 2 * PI.toFloat()
}

private fun wrap(value: Float): Float = value - floor(value)

/**
 * Small dots that drift behind something. When people turned animations off, they stand still. Give it
 * `Modifier.matchParentSize()` in the box it belongs to.
 *
 * @param count how many. Fewer is calmer.
 * @param speed 1 is a slow drift.
 * @param size the biggest one.
 */
@Composable
public fun LiteParticles(modifier: Modifier = Modifier, count: Int = 60, speed: Float = 1f, size: Dp = 3.dp, color: Color = Color.Unspecified) {
    val tint = color.takeOrElse { LiteTheme.colors.link }
    val specks = remember(count) { Random(count).let { random -> List(count) { Speck(random) } } }
    val clock = effectClock()
    Canvas(modifier) {
        val way = 11.dp.toPx() * speed * clock.floatValue
        for (speck in specks) {
            val x = wrap(speck.x + cos(speck.way) * way / this.size.width) * this.size.width
            val y = wrap(speck.y + sin(speck.way) * way / this.size.height) * this.size.height
            drawCircle(tint, speck.size * size.toPx() / 2, Offset(x, y), speck.alpha)
        }
    }
}

internal class Bit(random: Random, spread: Float) {
    private val way = (-90 + (random.nextFloat() - 0.5f) * spread) * (PI.toFloat() / 180)
    private val force = 480 + random.nextFloat() * 620
    val vx = cos(way) * force
    val vy = sin(way) * force
    val turn = random.nextFloat() * 360
    val spin = (random.nextFloat() - 0.5f) * 800
    val flip = random.nextFloat() * 2 * PI.toFloat()
    val width = 6 + random.nextFloat() * 5
    val height = 8 + random.nextFloat() * 6
}

internal class Burst(val x: Float, val y: Float, val bits: List<Bit>) {
    var age by mutableFloatStateOf(0f)
}

private const val ConfettiLife = 2.6f

/** Throws the confetti of a [LiteConfetti]. Make it with [rememberLiteConfettiState]. */
@Stable
public class LiteConfettiState internal constructor() {
    internal val bursts = mutableStateListOf<Burst>()
    internal var calm = false

    /**
     * Throws confetti once. With animations off nothing happens, so always say what went well in words too.
     *
     * @param x and [y] where it starts, as shares of the width and height of the [LiteConfetti].
     * @param spread how wide it opens, in degrees.
     */
    public fun fire(x: Float = 0.5f, y: Float = 0.8f, count: Int = 90, spread: Float = 70f) {
        if (!calm) bursts += Burst(x, y, List(count) { Bit(Random, spread) })
    }
}

@Composable
public fun rememberLiteConfettiState(): LiteConfettiState = remember { LiteConfettiState() }

/**
 * The layer the confetti flies over. Put it last in the box that fills the screen, with `Modifier.matchParentSize()`. Taps go
 * through it, and TalkBack doesn't see it.
 *
 * @param colors five Lite colors when left out.
 */
@Composable
public fun LiteConfetti(
    state: LiteConfettiState,
    modifier: Modifier = Modifier,
    colors: List<Color> = with(LitePrimitives) { listOf(Blue500, Cyan400, Green500, Amber400, Red500) },
) {
    state.calm = isCalm()
    LaunchedEffect(state, state.bursts.isNotEmpty()) {
        var last = 0L
        while (state.bursts.isNotEmpty()) {
            withFrameNanos { now ->
                if (last != 0L) for (burst in state.bursts) burst.age += (now - last) / 1e9f
                last = now
                state.bursts.removeAll { it.age > ConfettiLife }
            }
        }
    }
    Canvas(modifier) {
        for (burst in state.bursts) burst.bits.forEachIndexed { i, bit -> drawBit(burst, bit, colors[i % colors.size], i % 4 == 0) }
    }
}

/** Where a piece is after some time: the air slows it down, and it swings on the way down. */
private fun DrawScope.drawBit(burst: Burst, bit: Bit, color: Color, isRound: Boolean) {
    val t = burst.age
    val slowed = (1 - exp(-2.2f * t)) / 2.2f
    val fall = 900 / 2.2f
    val x = burst.x * size.width + (bit.vx * slowed + 4.8f * (cos(bit.flip) - cos(5 * t + bit.flip))) * density
    val y = burst.y * size.height + (fall * t + (bit.vy - fall) * slowed) * density
    val (width, height) = bit.width * density to bit.height * density
    withTransform({
        translate(x, y)
        rotate(bit.turn + bit.spin * t, Offset.Zero)
        scale(cos(t * 8 + bit.flip), 1f, Offset.Zero)
    }) {
        val alpha = ((ConfettiLife - t) * 2).coerceIn(0f, 1f)
        if (isRound) drawCircle(color, width / 2, Offset.Zero, alpha) else drawRect(color, Offset(-width / 2, -height / 2), Size(width, height), alpha)
    }
}

/** A place on a [LiteGlobe], such as -6.2 and 106.8 for Jakarta. */
@Immutable
public data class LiteGlobePlace(public val latitude: Float, public val longitude: Float)

/** A line between two places on a [LiteGlobe]. */
@Immutable
public data class LiteGlobeArc(public val from: LiteGlobePlace, public val to: LiteGlobePlace)

/** A point of a ball with a radius of 1: x to the right, y up and z towards people. */
private class Spot(val x: Float, val y: Float, val z: Float) {
    constructor(place: LiteGlobePlace) : this(place.latitude * PI.toFloat() / 180, place.longitude * PI.toFloat() / 180)

    private constructor(latitude: Float, longitude: Float) : this(cos(latitude) * sin(longitude), sin(latitude), cos(latitude) * cos(longitude))

    /** After the earth turned by [turn] and leaned towards people by [lean]. */
    fun turned(turn: Float, lean: Float): Spot {
        val (a, b) = x * cos(turn) + z * sin(turn) to z * cos(turn) - x * sin(turn)
        return Spot(a, y * cos(lean) - b * sin(lean), y * sin(lean) + b * cos(lean))
    }
}

/** A dot for every bit of land, at the same distance from each other. */
private val LandSpots: List<Spot> by lazy {
    buildList {
        for (row in 0 until Land.ROWS) {
            val latitude = 90 - (row + 0.5f) * 180 / Land.ROWS
            val count = (Land.COLUMNS * cos(latitude * PI.toFloat() / 180)).roundToInt().coerceAtLeast(1)
            for (i in 0 until count) {
                val share = (i + 0.5f) / count
                if (Land.at(row, (share * Land.COLUMNS).toInt())) add(Spot(LiteGlobePlace(latitude, share * 360 - 180)))
            }
        }
    }
}

/** The points of a line that rises from one place and comes down at the other. */
private fun arc(arc: LiteGlobeArc): List<Spot> {
    val (a, b) = Spot(arc.from) to Spot(arc.to)
    val angle = acos((a.x * b.x + a.y * b.y + a.z * b.z).coerceIn(-1f, 1f))
    if (angle < 0.001f) return emptyList()
    return List(41) { i ->
        val t = i / 40f
        val (p, q) = sin((1 - t) * angle) / sin(angle) to sin(t * angle) / sin(angle)
        val rise = 1 + 0.12f * angle * sin(t * PI.toFloat())
        Spot((a.x * p + b.x * q) * rise, (a.y * p + b.y * q) * rise, (a.z * p + b.z * q) * rise)
    }
}

/**
 * The earth in small dots, with places and lines between them. It turns slowly and people can drag it to the side. When they
 * turned animations off, it only moves when they drag it.
 *
 * @param description what the globe shows, for TalkBack: “Our offices in Jakarta, Berlin and Austin”.
 * @param speed 0 stands still.
 * @param longitude the longitude that faces people at first.
 */
@Composable
public fun LiteGlobe(
    description: String,
    modifier: Modifier = Modifier,
    places: List<LiteGlobePlace> = emptyList(),
    arcs: List<LiteGlobeArc> = emptyList(),
    speed: Float = 1f,
    longitude: Float = 105f,
) {
    val colors = LiteTheme.colors
    var held by remember { mutableStateOf(false) }
    var dragged by remember { mutableFloatStateOf(0f) }
    val clock = effectClock(!held && speed != 0f)
    val marks = remember(places) { places.map(::Spot) }
    val lines = remember(arcs) { arcs.map(::arc) }
    Canvas(
        modifier.widthIn(max = 480.dp).aspectRatio(1f)
            .semantics {
                contentDescription = description
                role = Role.Image
            }
            // Only to the side, so that a page with a globe still scrolls.
            .pointerInput(Unit) {
                detectHorizontalDragGestures({ held = true }, { held = false }, { held = false }) { change, by ->
                    change.consume()
                    dragged += by / size.width * PI.toFloat()
                }
            },
    ) {
        val radius = size.minDimension * 0.42f
        val turn = dragged + clock.floatValue * 0.18f * speed - longitude * PI.toFloat() / 180
        val lean = 0.25f
        fun at(spot: Spot) = Offset(center.x + spot.x * radius, center.y - spot.y * radius)
        drawCircle(colors.surface, radius)
        drawCircle(colors.line, radius, style = Stroke(LiteBorder.Default.toPx()))
        // Dots near the edge are smaller and lighter, which makes it round.
        val near = Array(4) { mutableListOf<Offset>() }
        for (spot in LandSpots) spot.turned(turn, lean).let { if (it.z > 0.04f) near[(it.z * 4).toInt().coerceAtMost(3)].add(at(it)) }
        near.forEachIndexed { i, points ->
            drawPoints(points, PointMode.Points, colors.fgMuted, radius * (0.011f + 0.004f * i), StrokeCap.Round, alpha = 0.3f + 0.2f * i)
        }
        for (line in lines) {
            val points = line.map { it.turned(turn, lean) }
            for ((a, b) in points.zipWithNext()) {
                // Hidden where the earth is in front of it.
                if (minOf(a.z, b.z) < 0 && sqrt(a.x * a.x + a.y * a.y) < 1) continue
                drawLine(colors.link, at(a), at(b), 1.5.dp.toPx(), StrokeCap.Round)
            }
        }
        for (mark in marks) {
            val spot = mark.turned(turn, lean)
            if (spot.z < 0) continue
            drawCircle(colors.link, radius * 0.055f, at(spot), 0.2f)
            drawCircle(colors.link, radius * 0.025f, at(spot))
        }
    }
}

/** The edge where a [liteProgressiveBlur] is strongest. */
public enum class LiteBlurSide { Top, Bottom, Left, Right }

private const val BlurLayers = 4

/**
 * Blurs what it is on more and more towards one edge, such as a list that runs on under a bar. Put it on the box around the
 * list. Before Android 12 the edge fades into the [background] instead.
 *
 * @param size how far it reaches in.
 * @param strength the strongest blur.
 * @param background what the content stands on: the background of the page when left out.
 */
public fun Modifier.liteProgressiveBlur(
    side: LiteBlurSide = LiteBlurSide.Bottom,
    size: Dp = 96.dp,
    strength: Dp = 16.dp,
    background: Color = Color.Unspecified,
): Modifier = composed {
    val ground = background.takeOrElse { LiteTheme.colors.bg }
    val content = rememberGraphicsLayer()
    val blurs = List(BlurLayers) { rememberGraphicsLayer() }
    val masks = List(BlurLayers) { rememberGraphicsLayer() }

    fun DrawScope.towards(from: Float, to: Float, color: Color): Brush {
        val reach = size.toPx()
        val (a, b) = from * reach to to * reach
        val (width, height) = this.size
        val clear = color.copy(alpha = 0f)
        return when (side) {
            LiteBlurSide.Bottom -> Brush.verticalGradient(listOf(clear, color), height - reach + a, height - reach + b)
            LiteBlurSide.Top -> Brush.verticalGradient(listOf(color, clear), reach - b, reach - a)
            LiteBlurSide.Right -> Brush.horizontalGradient(listOf(clear, color), width - reach + a, width - reach + b)
            LiteBlurSide.Left -> Brush.horizontalGradient(listOf(color, clear), reach - b, reach - a)
        }
    }

    drawWithContent {
        if (Build.VERSION.SDK_INT < 31) {
            drawContent()
            return@drawWithContent drawRect(towards(0f, 1f, ground))
        }
        // Asked for here: inside a layer that is being recorded, sizes in dp can't be read.
        val edges = List(BlurLayers) { towards(it / (BlurLayers + 1f), (it + 2) / (BlurLayers + 1f), Color.Black) }
        val strongest = strength.toPx()
        content.record {
            // Without it the sharp letters would show through the soft ones.
            drawRect(ground)
            this@drawWithContent.drawContent()
        }
        drawLayer(content)
        for (i in 0 until BlurLayers) {
            // Each layer is twice as strong as the one before and starts nearer to the edge.
            val blur = strongest / (1 shl (BlurLayers - 1 - i))
            blurs[i].renderEffect = BlurEffect(blur, blur, TileMode.Clamp)
            blurs[i].record { drawLayer(content) }
            masks[i].compositingStrategy = CompositingStrategy.Offscreen
            masks[i].record {
                drawLayer(blurs[i])
                drawRect(edges[i], blendMode = BlendMode.DstIn)
            }
            clipRect { drawLayer(masks[i]) }
        }
    }
}
