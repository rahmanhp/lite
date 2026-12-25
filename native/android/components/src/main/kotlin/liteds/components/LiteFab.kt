package liteds.components

import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.SmallFloatingActionButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import liteds.tokens.LitePlatform
import liteds.tokens.LiteTheme

private val FabShape = RoundedCornerShape(LitePlatform.RadiusCard)

/**
 * A floating action button in Lite colors, for the main action of a screen.
 *
 * @param small a secondary button next to a regular one.
 */
@Composable
public fun LiteFab(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    small: Boolean = false,
    interactionSource: MutableInteractionSource? = null,
    content: @Composable () -> Unit,
) {
    val container = LiteTheme.colors.primarySubtle
    val icon = LiteTheme.colors.link
    if (small) {
        SmallFloatingActionButton(onClick, modifier, FabShape, container, icon, interactionSource = interactionSource, content = content)
    } else {
        FloatingActionButton(onClick, modifier, FabShape, container, icon, interactionSource = interactionSource, content = content)
    }
}

/**
 * A floating action button with a label. It shrinks to the icon while [expanded] is false, such as during a scroll. TalkBack reads
 * only the icon, so describe the [icon] with the words of the [text].
 */
@Composable
public fun LiteExtendedFab(
    text: @Composable () -> Unit,
    icon: @Composable () -> Unit,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    expanded: Boolean = true,
    interactionSource: MutableInteractionSource? = null,
) {
    ExtendedFloatingActionButton(
        text = text,
        icon = icon,
        onClick = onClick,
        modifier = modifier,
        expanded = expanded,
        shape = FabShape,
        containerColor = LiteTheme.colors.primarySubtle,
        contentColor = LiteTheme.colors.link,
        interactionSource = interactionSource,
    )
}
