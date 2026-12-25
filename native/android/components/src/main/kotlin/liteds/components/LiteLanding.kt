package liteds.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.layout.ParentDataModifier
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.toSize
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

private class BentoSpan(val columns: Int, val rows: Int) : ParentDataModifier {
    override fun Density.modifyParentData(parentData: Any?): Any = this@BentoSpan
}

private class BentoCell(val card: Measurable, val column: Int, val row: Int, val columns: Int, val rows: Int)

/** Puts each card in the first free place, so that small cards fill the holes next to large ones. */
private fun bento(cards: List<Measurable>, columns: Int): List<BentoCell> {
    val taken = mutableSetOf<Pair<Int, Int>>()
    return cards.map { card ->
        val span = card.parentData as? BentoSpan
        val wide = (span?.columns ?: 1).coerceIn(1, columns)
        // On one column a card is as high as it needs to be.
        val high = if (columns == 1) 1 else (span?.rows ?: 1).coerceAtLeast(1)
        var at = 0
        while (true) {
            val (row, column) = at / columns to at % columns
            val spots = (row until row + high).flatMap { r -> (column until column + wide).map { r to it } }
            if (column + wide <= columns && spots.none { it in taken }) {
                taken += spots
                return@map BentoCell(card, column, row, wide, high)
            }
            at++
        }
        @Suppress("UNREACHABLE_CODE")
        error("There is always a free row")
    }
}

/**
 * Cards of different sizes that fit together. One column on a phone, then two, then three, by the width it gets.
 *
 * @param rowHeight the least height of a row.
 */
@Composable
public fun LiteBentoGrid(modifier: Modifier = Modifier, rowHeight: Dp = 200.dp, spacing: Dp = LiteSpace.S4, content: @Composable () -> Unit) {
    Layout(content, modifier) { measurables, constraints ->
        val gap = spacing.roundToPx()
        val width = constraints.maxWidth
        val columns = if (width < 480.dp.toPx()) 1 else if (width < 720.dp.toPx()) 2 else 3
        val side = (width - gap * (columns - 1)) / columns
        val cells = bento(measurables, columns)
        val rows = IntArray(cells.maxOfOrNull { it.row + it.rows } ?: 0) { rowHeight.roundToPx() }
        fun wide(cell: BentoCell) = side * cell.columns + gap * (cell.columns - 1)
        fun high(cell: BentoCell) = (cell.row until cell.row + cell.rows).sumOf { rows[it] } + gap * (cell.rows - 1)
        for (cell in cells.sortedBy { it.rows }) {
            val missing = cell.card.minIntrinsicHeight(wide(cell)) - high(cell)
            if (missing > 0) rows[cell.row + cell.rows - 1] += missing
        }
        val placed = cells.map { it to it.card.measure(Constraints.fixed(wide(it), high(it))) }
        layout(width, rows.sum() + gap * (rows.size - 1).coerceAtLeast(0)) {
            for ((cell, card) in placed) card.placeRelative(cell.column * (side + gap), rows.take(cell.row).sum() + cell.row * gap)
        }
    }
}

/**
 * One card of a [LiteBentoGrid]: a picture or a small demo as its [content], with the title and a line of text under it.
 *
 * @param onClick makes the whole card a button.
 * @param columns how many columns and [rows] the card takes, when there is space for them.
 */
@Composable
public fun LiteBentoCard(
    title: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    icon: ImageVector? = null,
    onClick: (() -> Unit)? = null,
    columns: Int = 1,
    rows: Int = 1,
    content: (@Composable BoxScope.() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LitePlatform.RadiusCard)
    val border = BorderStroke(LiteBorder.Default, colors.line)
    val inside = @Composable {
        Column {
            if (content != null) Box(Modifier.weight(1f).fillMaxWidth().clipToBounds(), Alignment.Center, content = content) else Spacer(Modifier.weight(1f))
            Column(Modifier.padding(LiteSpace.S5), Arrangement.spacedBy(LiteSpace.S1)) {
                if (icon != null) Icon(icon, null, Modifier.padding(bottom = LiteSpace.S2).size(LitePlatform.IconNav), colors.link)
                Title(title)
                if (description != null) Body(description, color = colors.fgMuted)
            }
        }
    }
    val spanned = modifier.then(BentoSpan(columns, rows)).fillMaxWidth()
    if (onClick != null) {
        Surface(onClick, spanned, shape = shape, color = colors.bg, contentColor = colors.fg, border = border, content = inside)
    } else {
        Surface(spanned, shape, colors.bg, colors.fg, border = border, content = inside)
    }
}

/** A quote in a card of its own, or in large words without a box. */
public enum class LiteTestimonialSize { Medium, Large }

/**
 * What somebody said about a product, with their name, picture and job.
 *
 * @param person their [LitePerson.details] are the job and company.
 * @param rating stars, from 1 to 5.
 * @param logo of the company.
 */
@Composable
public fun LiteTestimonialCard(
    quote: String,
    person: LitePerson,
    modifier: Modifier = Modifier,
    rating: Int? = null,
    size: LiteTestimonialSize = LiteTestimonialSize.Medium,
    logo: (@Composable () -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val isLarge = size == LiteTestimonialSize.Large
    val who = @Composable {
        Row(Modifier.semantics(mergeDescendants = true) {}, Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically) {
            PersonMark(person, 40.dp)
            Column {
                Text(person.name, color = colors.fg, style = MaterialTheme.typography.labelLarge)
                if (person.details != null) Small(person.details)
            }
        }
    }
    val inside = @Composable {
        logo?.invoke()
        if (rating != null) LiteRating(rating.toFloat(), size = 16.dp)
        Text(
            quote, color = colors.fg, textAlign = if (isLarge) TextAlign.Center else TextAlign.Start,
            style = if (isLarge) MaterialTheme.typography.headlineSmall else MaterialTheme.typography.bodyLarge,
        )
        who()
    }
    if (isLarge) {
        Column(modifier.widthIn(max = 720.dp), Arrangement.spacedBy(LiteSpace.S6), Alignment.CenterHorizontally) { inside() }
    } else {
        Surface(
            modifier.widthIn(max = 384.dp), RoundedCornerShape(LitePlatform.RadiusCard), colors.bg, colors.fg,
            border = BorderStroke(LiteBorder.Default, colors.line),
        ) { Column(Modifier.padding(LiteSpace.S5), Arrangement.spacedBy(LiteSpace.S4)) { inside() } }
    }
}

/**
 * A button with a light that passes over it now and then, for the one main action of a screen.
 *
 * @param durationMillis from one pass of the light to the next.
 */
@Composable
public fun LiteShimmerButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    durationMillis: Int = 4000,
    content: @Composable RowScope.() -> Unit,
) {
    val clock = effectClock(enabled)
    // The button can be wider than its words, and the light goes from edge to edge.
    var button by remember { mutableStateOf(Rect.Zero) }
    LiteButton(onClick, modifier, enabled = enabled, contentPadding = PaddingValues(0.dp)) {
        val light = LocalContentColor.current.copy(alpha = 0.25f)
        Row(
            // Under the words, so they stay easy to read.
            Modifier.weight(1f, fill = false).onPlaced { words ->
                words.parentLayoutCoordinates?.let { button = Rect(-words.positionInParent(), it.size.toSize()) }
            }.drawBehind {
                val band = button.width / 2
                val share = easeInOut((clock.floatValue * 1000 / durationMillis % 1f * 2).coerceAtMost(1f))
                val at = button.left - band * 1.2f + (button.width + band * 1.4f) * share
                val colors = listOf(light.copy(alpha = 0f), light, light.copy(alpha = 0f))
                if (enabled) drawRect(Brush.linearGradient(colors, Offset(at, 0f), Offset(at + band, band * 0.18f)), button.topLeft, button.size)
            }.defaultMinSize(minHeight = 40.dp).padding(horizontal = LiteSpace.S6, vertical = LiteSpace.S2),
            Arrangement.Center, Alignment.CenterVertically, content,
        )
    }
}
