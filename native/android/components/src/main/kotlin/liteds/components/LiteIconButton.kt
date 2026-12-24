package liteds.components

import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonColors
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.IconToggleButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import liteds.tokens.LiteTheme

public enum class LiteIconButtonVariant {
    /** App bars and dense layouts. */
    Standard,

    /** An icon action that stands alone. */
    Filled,

    /** An icon action with less weight than [Filled]. */
    Tonal,
}

/** A Material 3 icon button in Lite colors. Give the icon in [content] a content description that says what it does. */
@Composable
public fun LiteIconButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    variant: LiteIconButtonVariant = LiteIconButtonVariant.Standard,
    enabled: Boolean = true,
    interactionSource: MutableInteractionSource? = null,
    content: @Composable () -> Unit,
) {
    IconButton(onClick, modifier, enabled, iconButtonColors(variant), interactionSource, content = content)
}

/** An icon button that turns a state on and off, such as favorite. Blue while [checked]. */
@Composable
public fun LiteIconToggleButton(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    interactionSource: MutableInteractionSource? = null,
    content: @Composable () -> Unit,
) {
    val colors = LiteTheme.colors
    IconToggleButton(
        checked = checked,
        onCheckedChange = onCheckedChange,
        modifier = modifier,
        enabled = enabled,
        colors = IconButtonDefaults.iconToggleButtonColors(
            contentColor = colors.fgMuted,
            checkedContentColor = colors.link,
            disabledContentColor = colors.fgSubtle,
        ),
        interactionSource = interactionSource,
        content = content,
    )
}

@Composable
private fun iconButtonColors(variant: LiteIconButtonVariant): IconButtonColors {
    val colors = LiteTheme.colors
    val (container, icon) = when (variant) {
        LiteIconButtonVariant.Standard -> Color.Transparent to colors.fgMuted
        LiteIconButtonVariant.Filled -> colors.primary to colors.primaryFg
        LiteIconButtonVariant.Tonal -> colors.primarySubtle to colors.link
    }
    return IconButtonDefaults.iconButtonColors(
        containerColor = container,
        contentColor = icon,
        disabledContainerColor = if (container == Color.Transparent) container else colors.muted,
        disabledContentColor = colors.fgSubtle,
    )
}
