package liteds.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.text.selection.DisableSelection
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonColors
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import liteds.tokens.LiteBorder
import liteds.tokens.LiteTheme

public enum class LiteButtonVariant {
    /** The main action of a screen. */
    Filled,

    /** A secondary action that still needs weight. */
    Tonal,

    /** A medium-emphasis action. */
    Outlined,

    /** A low-emphasis action, such as in a dialog. */
    Text,
}

/**
 * A Material 3 button in Lite colors. Put a `Text` in [content], with an icon before it if it helps.
 *
 * @param destructive for actions that delete: red instead of blue.
 */
@Composable
public fun LiteButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    variant: LiteButtonVariant = LiteButtonVariant.Filled,
    destructive: Boolean = false,
    enabled: Boolean = true,
    contentPadding: PaddingValues? = null,
    interactionSource: MutableInteractionSource? = null,
    content: @Composable RowScope.() -> Unit,
) {
    val colors = buttonColors(variant, destructive)
    // In a message, holding a finger on a button must not select its words.
    val words: @Composable RowScope.() -> Unit = { DisableSelection { content() } }
    when (variant) {
        LiteButtonVariant.Filled -> Button(
            onClick, modifier, enabled,
            colors = colors,
            contentPadding = contentPadding ?: ButtonDefaults.ContentPadding,
            interactionSource = interactionSource,
            content = words,
        )
        LiteButtonVariant.Tonal -> FilledTonalButton(
            onClick, modifier, enabled,
            colors = colors,
            contentPadding = contentPadding ?: ButtonDefaults.ContentPadding,
            interactionSource = interactionSource,
            content = words,
        )
        LiteButtonVariant.Outlined -> OutlinedButton(
            onClick, modifier, enabled,
            colors = colors,
            border = BorderStroke(LiteBorder.Default, if (enabled) LiteTheme.colors.lineStrong else LiteTheme.colors.line),
            contentPadding = contentPadding ?: ButtonDefaults.ContentPadding,
            interactionSource = interactionSource,
            content = words,
        )
        LiteButtonVariant.Text -> TextButton(
            onClick, modifier, enabled,
            colors = colors,
            contentPadding = contentPadding ?: ButtonDefaults.TextButtonContentPadding,
            interactionSource = interactionSource,
            content = words,
        )
    }
}

@Composable
private fun buttonColors(variant: LiteButtonVariant, destructive: Boolean): ButtonColors {
    val colors = LiteTheme.colors
    val accent = if (destructive) colors.danger else colors.link
    val (container, label) = when (variant) {
        LiteButtonVariant.Filled -> (if (destructive) colors.dangerSolid else colors.primary) to colors.primaryFg
        LiteButtonVariant.Tonal -> (if (destructive) colors.dangerSubtle else colors.primarySubtle) to accent
        LiteButtonVariant.Outlined, LiteButtonVariant.Text -> Color.Transparent to accent
    }
    return ButtonDefaults.buttonColors(
        containerColor = container,
        contentColor = label,
        disabledContainerColor = if (container == Color.Transparent) container else colors.muted,
        disabledContentColor = colors.fgSubtle,
    )
}
