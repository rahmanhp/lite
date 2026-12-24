package liteds.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ListItem
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A row in a list: a headline, with [supporting] text for two or three lines. [onClick] makes the whole row a button. */
@Composable
public fun LiteListItem(
    headline: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    supporting: (@Composable () -> Unit)? = null,
    overline: (@Composable () -> Unit)? = null,
    leading: (@Composable () -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null,
    onClick: (() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    ListItem(
        headlineContent = headline,
        modifier = if (onClick == null) modifier else modifier.clickable(role = Role.Button, onClick = onClick),
        overlineContent = overline,
        supportingContent = supporting,
        leadingContent = leading,
        trailingContent = trailing,
        colors = ListItemDefaults.colors(
            containerColor = colors.bg,
            headlineColor = colors.fg,
            leadingIconColor = colors.fgMuted,
            overlineColor = colors.fgMuted,
            supportingColor = colors.fgMuted,
            trailingIconColor = colors.fgMuted,
        ),
    )
}

public enum class LiteCardVariant {
    /** Subtle separation from the background. */
    Filled,

    /** A shadow, for more separation. */
    Elevated,

    /** A border, for dense layouts. */
    Outlined,
}

/** A group of related content. [onClick] makes the whole card a button. */
@Composable
public fun LiteCard(
    modifier: Modifier = Modifier,
    variant: LiteCardVariant = LiteCardVariant.Filled,
    onClick: (() -> Unit)? = null,
    contentPadding: PaddingValues = PaddingValues(LiteSpace.S4),
    content: @Composable ColumnScope.() -> Unit,
) {
    val lite = LiteTheme.colors
    val shape = RoundedCornerShape(LitePlatform.RadiusCard)
    val colors = CardDefaults.cardColors(
        containerColor = if (variant == LiteCardVariant.Outlined) lite.bg else lite.surface,
        contentColor = lite.fg,
    )
    val elevation = if (variant == LiteCardVariant.Elevated) CardDefaults.elevatedCardElevation() else CardDefaults.cardElevation()
    val border = if (variant == LiteCardVariant.Outlined) BorderStroke(LiteBorder.Default, lite.line) else null
    val body: @Composable ColumnScope.() -> Unit = { Column(Modifier.padding(contentPadding), content = content) }
    if (onClick == null) {
        Card(modifier, shape, colors, elevation, border, body)
    } else {
        Card(onClick, modifier, shape = shape, colors = colors, elevation = elevation, border = border, content = body)
    }
}

/**
 * A line between sections.
 *
 * @param inset space before the line, to align it with the text of a list.
 */
@Composable
public fun LiteHorizontalDivider(modifier: Modifier = Modifier, inset: Dp = 0.dp) {
    HorizontalDivider(modifier.padding(start = inset), LiteBorder.Default, LiteTheme.colors.line)
}

/** A line between things side by side. Give the row a height, such as `IntrinsicSize.Min`. */
@Composable
public fun LiteVerticalDivider(modifier: Modifier = Modifier) {
    VerticalDivider(modifier, LiteBorder.Default, LiteTheme.colors.line)
}
