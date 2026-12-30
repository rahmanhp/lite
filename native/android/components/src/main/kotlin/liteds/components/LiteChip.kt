package liteds.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.selection.DisableSelection
import androidx.compose.material3.AssistChip
import androidx.compose.material3.AssistChipDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.InputChip
import androidx.compose.material3.InputChipDefaults
import androidx.compose.material3.SuggestionChip
import androidx.compose.material3.SuggestionChipDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteTheme

private val ChipShape = RoundedCornerShape(LiteRadius.Md)

@Composable
private fun chipBorder(enabled: Boolean, selected: Boolean = false): BorderStroke = BorderStroke(
    LiteBorder.Default,
    when {
        !enabled -> LiteTheme.colors.line
        selected -> Color.Transparent
        else -> LiteTheme.colors.lineStrong
    },
)

/** Narrows a list. Shows a check while [selected], unless [leadingIcon] is given. */
@Composable
public fun LiteFilterChip(
    selected: Boolean,
    onClick: () -> Unit,
    label: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    leadingIcon: (@Composable () -> Unit)? = null,
    trailingIcon: (@Composable () -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val check: (@Composable () -> Unit)? = if (selected) {
        { Icon(CheckIcon, contentDescription = null, modifier = Modifier.size(LitePlatform.IconInline)) }
    } else {
        null
    }
    FilterChip(
        selected = selected,
        onClick = onClick,
        label = { DisableSelection(label) },
        modifier = modifier,
        enabled = enabled,
        leadingIcon = leadingIcon ?: check,
        trailingIcon = trailingIcon,
        shape = ChipShape,
        colors = FilterChipDefaults.filterChipColors(
            containerColor = Color.Transparent,
            labelColor = colors.fg,
            iconColor = colors.link,
            disabledContainerColor = Color.Transparent,
            disabledLabelColor = colors.fgSubtle,
            disabledLeadingIconColor = colors.fgSubtle,
            disabledTrailingIconColor = colors.fgSubtle,
            selectedContainerColor = colors.primarySubtle,
            disabledSelectedContainerColor = colors.muted,
            selectedLabelColor = colors.link,
            selectedLeadingIconColor = colors.link,
            selectedTrailingIconColor = colors.link,
        ),
        border = chipBorder(enabled, selected),
    )
}

/** A smart action, such as Add to calendar. */
@Composable
public fun LiteAssistChip(
    onClick: () -> Unit,
    label: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    leadingIcon: (@Composable () -> Unit)? = null,
    trailingIcon: (@Composable () -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    AssistChip(
        onClick = onClick,
        label = { DisableSelection(label) },
        modifier = modifier,
        enabled = enabled,
        leadingIcon = leadingIcon,
        trailingIcon = trailingIcon,
        shape = ChipShape,
        colors = AssistChipDefaults.assistChipColors(
            containerColor = Color.Transparent,
            labelColor = colors.fg,
            leadingIconContentColor = colors.link,
            trailingIconContentColor = colors.link,
            disabledContainerColor = Color.Transparent,
            disabledLabelColor = colors.fgSubtle,
            disabledLeadingIconContentColor = colors.fgSubtle,
            disabledTrailingIconContentColor = colors.fgSubtle,
        ),
        border = chipBorder(enabled),
    )
}

/** A value people entered, such as a recipient. Put a remove icon in [trailingIcon]. */
@Composable
public fun LiteInputChip(
    selected: Boolean,
    onClick: () -> Unit,
    label: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    avatar: (@Composable () -> Unit)? = null,
    leadingIcon: (@Composable () -> Unit)? = null,
    trailingIcon: (@Composable () -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    InputChip(
        selected = selected,
        onClick = onClick,
        label = { DisableSelection(label) },
        modifier = modifier,
        enabled = enabled,
        avatar = avatar,
        leadingIcon = leadingIcon,
        trailingIcon = trailingIcon,
        shape = ChipShape,
        colors = InputChipDefaults.inputChipColors(
            containerColor = Color.Transparent,
            labelColor = colors.fg,
            leadingIconColor = colors.fgMuted,
            trailingIconColor = colors.fgMuted,
            disabledContainerColor = Color.Transparent,
            disabledLabelColor = colors.fgSubtle,
            disabledLeadingIconColor = colors.fgSubtle,
            disabledTrailingIconColor = colors.fgSubtle,
            selectedContainerColor = colors.primarySubtle,
            disabledSelectedContainerColor = colors.muted,
            selectedLabelColor = colors.link,
            selectedLeadingIconColor = colors.link,
            selectedTrailingIconColor = colors.link,
        ),
        border = chipBorder(enabled, selected),
    )
}

/** A suggestion that fills in or sends text for people, such as a quick reply. */
@Composable
public fun LiteSuggestionChip(
    onClick: () -> Unit,
    label: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    icon: (@Composable () -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    SuggestionChip(
        onClick = onClick,
        label = { DisableSelection(label) },
        modifier = modifier,
        enabled = enabled,
        icon = icon,
        shape = ChipShape,
        colors = SuggestionChipDefaults.suggestionChipColors(
            containerColor = Color.Transparent,
            labelColor = colors.fg,
            iconContentColor = colors.link,
            disabledContainerColor = Color.Transparent,
            disabledLabelColor = colors.fgSubtle,
            disabledIconContentColor = colors.fgSubtle,
        ),
        border = chipBorder(enabled),
    )
}
