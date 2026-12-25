package liteds.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.takeOrElse
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.text
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import kotlin.math.floor
import kotlin.math.roundToInt
import kotlin.random.Random
import kotlinx.coroutines.delay
import liteds.tokens.LitePlatform
import liteds.tokens.LiteTheme

private class Word(val start: Int, val end: Int)

private fun words(text: String): List<Word> = Regex("\\S+").findAll(text).map { Word(it.range.first, it.range.last + 1) }.toList()

/** The box of some letters on one line. A word that is broken over two lines is cut at the end of the first. */
private fun TextLayoutResult.box(start: Int, end: Int): Rect {
    val line = getLineForOffset(start)
    val last = minOf(end, getLineEnd(line, visibleEnd = true)) - 1
    val (a, b) = getBoundingBox(start) to getBoundingBox(maxOf(last, start))
    return Rect(minOf(a.left, b.left), getLineTop(line), maxOf(a.right, b.right), getLineBottom(line))
}

/**
 * Text that shows up word by word, once it is on the screen. TalkBack reads the whole text at once.
 *
 * @param stagger milliseconds between two words.
 * @param progress from 0 to 1, to give the words their color with something else, such as how far people scrolled. They are
 *   then there from the start, a little lighter.
 */
@Composable
public fun LiteTextReveal(
    text: String,
    modifier: Modifier = Modifier,
    style: TextStyle = LocalTextStyle.current,
    color: Color = Color.Unspecified,
    stagger: Int = 50,
    progress: (() -> Float)? = null,
) {
    val calm = isCalm()
    val words = remember(text) { words(text) }
    var seen by remember { mutableStateOf(false) }
    val milliseconds = words.size * stagger + LitePlatform.MotionSlowest
    val time = remember(text) { Animatable(0f) }
    LaunchedEffect(text, seen) {
        if (seen && progress == null) time.animateTo(1f, tween(milliseconds, easing = LinearEasing))
    }
    DrawnText(text, modifier.onSeen { if (it) seen = true }, style, color) { layout, tint ->
        val at = progress?.invoke()?.coerceIn(0f, 1f)
        words.forEachIndexed { i, word ->
            val box = layout.box(word.start, word.end)
            // Room for the parts of letters that hang over, up to half a space.
            clipRect(box.left - box.height * 0.1f, box.top, box.right + box.height * 0.1f, box.bottom) {
                if (at != null) {
                    // Starts at 0.6, so that the words that still wait are easy to read.
                    val share = if (calm) 1f else (at * words.size - i).coerceIn(0f, 1f)
                    drawText(layout, tint, alpha = 0.6f + 0.4f * share)
                } else {
                    val share = if (calm) 1f else ((time.value * milliseconds - i * stagger) / LitePlatform.MotionSlowest).coerceIn(0f, 1f)
                    val left = 1 - FastOutSlowInEasing.transform(share)
                    if (left < 1) drawText(layout, tint, Offset(0f, box.height * left), alpha = 1 - left)
                }
            }
        }
    }
}

/**
 * Text with a band of light that passes over it, for something that is being worked on.
 *
 * @param durationMillis for one pass of the light.
 */
@Composable
public fun LiteTextShimmer(text: String, modifier: Modifier = Modifier, style: TextStyle = LocalTextStyle.current, durationMillis: Int = 2400) {
    val colors = LiteTheme.colors
    val clock = effectClock()
    val calm = isCalm()
    DrawnText(text, modifier, style, colors.fgMuted) { layout, tint ->
        val band = maxOf(size.width * 0.5f, size.height * 2)
        val at = (clock.floatValue * 1000 / durationMillis) % 1f * (size.width + band * 2) - band * 1.5f
        if (calm) drawText(layout, tint)
        else drawText(layout, Brush.linearGradient(listOf(tint, colors.fg, tint), Offset(at, 0f), Offset(at + band, 0f)))
    }
}

/** The colors of a [LiteGradientText]. They are text colors, so they are easy to read in Light and Dark. */
public enum class LiteGradientTone { Brand, Cool, Warm, Fade }

/**
 * Text in a gradient of two Lite colors, for one word or line in a large heading.
 *
 * @param animated moves the colors slowly.
 * @param durationMillis for the colors to move there and back.
 */
@Composable
public fun LiteGradientText(
    text: String,
    modifier: Modifier = Modifier,
    tone: LiteGradientTone = LiteGradientTone.Brand,
    style: TextStyle = LocalTextStyle.current,
    animated: Boolean = false,
    durationMillis: Int = 8000,
) {
    val (one, two) = with(LiteTheme.colors) {
        when (tone) {
            LiteGradientTone.Brand -> link to info
            LiteGradientTone.Cool -> info to success
            LiteGradientTone.Warm -> danger to warning
            LiteGradientTone.Fade -> fg to fgMuted
        }
    }
    val clock = effectClock(animated)
    DrawnText(text, modifier, style, one) { layout, _ ->
        // Only as wide as the words, not as the box.
        val width = (0 until layout.lineCount).maxOf { layout.getLineRight(it) } - (0 until layout.lineCount).minOf { layout.getLineLeft(it) }
        val left = (0 until layout.lineCount).minOf { layout.getLineLeft(it) }
        val share = clock.floatValue * 1000 / durationMillis % 1f * 2
        val from = left - width * easeInOut(if (share > 1) 2 - share else share)
        val end = from + width * (if (animated) 2 else 1)
        drawText(layout, Brush.linearGradient(listOf(one, two, one), Offset(from, 0f), Offset(end, 0f), TileMode.Repeated))
    }
}

private const val ScrambleLetters = "abcdefghijklmnopqrstuvwxyz0123456789#%&*+="

/**
 * Text whose letters roll through random signs until they are right, from the first to the last. It starts when it comes on
 * the screen and with every new [text]. Every letter keeps its own width, so nothing around it moves.
 *
 * @param durationMillis until every letter is right.
 * @param letters the signs it picks from.
 */
@Composable
public fun LiteTextScramble(
    text: String,
    modifier: Modifier = Modifier,
    style: TextStyle = LocalTextStyle.current,
    color: Color = Color.Unspecified,
    durationMillis: Int = 900,
    letters: String = ScrambleLetters,
) {
    val calm = isCalm()
    val measurer = rememberTextMeasurer(64)
    val muted = LiteTheme.colors.fgMuted
    var seen by remember { mutableStateOf(false) }
    val time = remember(text) { Animatable(0f) }
    LaunchedEffect(text, seen) {
        if (seen) time.animateTo(1f, tween(durationMillis, easing = LinearEasing))
    }
    DrawnText(text, modifier.onSeen { if (it) seen = true }, style, color) { layout, tint ->
        val right = floor(time.value * text.length).toInt()
        if (calm || right >= text.length) return@DrawnText drawText(layout, tint)
        // A new sign every 45 milliseconds.
        val random = Random((time.value * durationMillis / 45).toInt())
        for (i in text.indices) {
            if (text[i].isWhitespace()) continue
            val box = layout.box(i, i + 1)
            if (i < right) {
                clipRect(box.left, box.top, box.right, box.bottom) { drawText(layout, tint) }
            } else {
                val sign = measurer.measure(letters[random.nextInt(letters.length)].toString(), style)
                drawText(sign, muted, Offset(box.center.x - sign.size.width / 2f, box.top))
            }
        }
    }
}

private class Glyph(val key: String, val layout: TextLayoutResult, val x: Float)

private class Glyphs(val all: List<Glyph>, val width: Float, val height: Float)

private fun glyphs(text: String, measurer: TextMeasurer, style: TextStyle): Glyphs {
    val whole = measurer.measure(text, style, softWrap = false, maxLines = 1)
    val count = mutableMapOf<Char, Int>()
    val all = text.mapIndexed { i, letter ->
        val number = (count[letter] ?: 0) + 1
        count[letter] = number
        Glyph("$letter$number", measurer.measure(letter.toString(), style), whole.getHorizontalPosition(i, usePrimaryDirection = true))
    }
    return Glyphs(all, whole.size.width.toFloat(), whole.size.height.toFloat())
}

/**
 * One line of text that turns into the next [text]: letters that are in both slide to their new place, the others fade in and
 * out. Good for short words, such as Save, Saving and Saved.
 */
@Composable
public fun LiteTextMorph(text: String, modifier: Modifier = Modifier, style: TextStyle = LocalTextStyle.current, color: Color = Color.Unspecified) {
    val calm = isCalm()
    val measurer = rememberTextMeasurer(64)
    val tint = color.takeOrElse { style.color.takeOrElse { LocalContentColor.current } }
    val next = remember(text, style, measurer) { glyphs(text, measurer, style) }
    var from by remember { mutableStateOf(next) }
    var to by remember { mutableStateOf(next) }
    val time = remember { Animatable(1f) }
    LaunchedEffect(next) {
        if (next === to) return@LaunchedEffect
        from = to
        to = next
        time.snapTo(if (calm) 1f else 0f)
        time.animateTo(1f, tween(LitePlatform.MotionSlow, easing = FastOutSlowInEasing))
    }
    Spacer(
        modifier.clearAndSetSemantics { this.text = AnnotatedString(text) }
            .layout { measurable, constraints ->
                val width = (from.width + (to.width - from.width) * time.value).roundToInt().coerceIn(constraints.minWidth, constraints.maxWidth)
                val height = to.height.roundToInt().coerceIn(constraints.minHeight, constraints.maxHeight)
                val placeable = measurable.measure(Constraints.fixed(width, height))
                layout(width, height) { placeable.place(0, 0) }
            }
            .drawBehind {
                val t = time.value
                for (glyph in to.all) {
                    val old = from.all.firstOrNull { it.key == glyph.key }
                    if (old != null) drawText(glyph.layout, tint, Offset(old.x + (glyph.x - old.x) * t, 0f)) else drawGlyph(glyph, tint, t)
                }
                for (glyph in from.all) {
                    if (t < 1 && to.all.none { it.key == glyph.key }) drawGlyph(glyph, tint, (1 - t * 2).coerceAtLeast(0f))
                }
            },
    )
}

private fun DrawScope.drawGlyph(glyph: Glyph, color: Color, share: Float) {
    if (share <= 0) return
    val middle = Offset(glyph.x + glyph.layout.size.width / 2f, glyph.layout.size.height / 2f)
    scale(0.6f + 0.4f * share, middle) { drawText(glyph.layout, color, Offset(glyph.x, 0f), alpha = share) }
}

/**
 * Words that are typed and erased, one after the other. TalkBack hears all of them once, as a list. When people turned
 * animations off, the first one is simply there.
 *
 * @param letterMillis for one letter. Erasing takes half of it.
 * @param pauseMillis a finished word stays.
 * @param loop starts again after the last one. Without it, the last one stays.
 */
@Composable
public fun LiteTypewriter(
    words: List<String>,
    modifier: Modifier = Modifier,
    style: TextStyle = LocalTextStyle.current,
    color: Color = Color.Unspecified,
    letterMillis: Int = 70,
    pauseMillis: Int = 1800,
    loop: Boolean = true,
    showsCursor: Boolean = true,
) {
    val calm = isCalm()
    var word by remember(words) { mutableIntStateOf(0) }
    var length by remember(words) { mutableIntStateOf(0) }
    var seen by remember { mutableStateOf(false) }
    LaunchedEffect(words, seen, calm) {
        if (!seen || calm || words.isEmpty()) return@LaunchedEffect
        while (true) {
            while (length < words[word].length) {
                delay(letterMillis.toLong())
                length++
            }
            if (words.size < 2 || (!loop && word == words.lastIndex)) break
            delay(pauseMillis.toLong())
            while (length > 0) {
                delay(letterMillis / 2L)
                length--
            }
            word = (word + 1) % words.size
        }
    }
    val shown = if (calm) words.firstOrNull().orEmpty() else words.getOrNull(word).orEmpty().take(length)
    val typing = length < words.getOrNull(word).orEmpty().length
    val clock = effectClock(showsCursor && !typing)
    val cursor = LiteTheme.colors.link
    var layout by remember { mutableStateOf<TextLayoutResult?>(null) }
    // The empty sign keeps the height of the line while nothing is typed.
    Text(
        shown + "\u200b",
        // Never without a width, or it would not count as seen before the first letter.
        modifier.defaultMinSize(minWidth = 1.dp).onSeen { seen = it }.clearAndSetSemantics { contentDescription = words.joinToString() }.drawBehind {
            val text = layout ?: return@drawBehind
            if (!showsCursor || (!typing && clock.floatValue / 1.1f % 1f >= 0.5f)) return@drawBehind
            val end = text.getCursorRect(minOf(shown.length, text.layoutInput.text.length))
            drawRect(cursor, Offset(end.left + end.height * 0.05f, end.top + end.height * 0.12f), Size(maxOf(end.height * 0.06f, 1.dp.toPx()), end.height * 0.76f))
        },
        color, style = style, onTextLayout = { layout = it },
    )
}
