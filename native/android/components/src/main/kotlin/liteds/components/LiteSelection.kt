package liteds.components

import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.selection.triStateToggleable
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxColors
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.RadioButtonDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TriStateCheckbox
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.state.ToggleableState
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The text next to a checkbox, radio button or switch. */
@Composable
private fun ControlLabel(text: String, enabled: Boolean, modifier: Modifier = Modifier) {
    Text(
        text,
        modifier,
        color = if (enabled) LiteTheme.colors.fg else LiteTheme.colors.fgSubtle,
        style = MaterialTheme.typography.bodyLarge,
    )
}

private val RowMinSize = Modifier.defaultMinSize(minHeight = LitePlatform.SizeTarget)

/** A checkbox on its own. Say what it does in the semantics, or use the one with a label. */
@Composable
public fun LiteCheckbox(
    checked: Boolean,
    onCheckedChange: ((Boolean) -> Unit)?,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    interactionSource: MutableInteractionSource? = null,
) {
    Checkbox(checked, onCheckedChange, modifier, enabled, checkboxColors(), interactionSource)
}

/** A checkbox with its [label]; the whole row can be tapped and is read as one control. */
@Composable
public fun LiteCheckbox(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Row(
        modifier.toggleable(checked, enabled = enabled, role = Role.Checkbox, onValueChange = onCheckedChange).then(RowMinSize),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Checkbox(checked, onCheckedChange = null, enabled = enabled, colors = checkboxColors())
        ControlLabel(label, enabled)
    }
}

/** A checkbox that can also be partly on, for the parent of a group of options. */
@Composable
public fun LiteTriStateCheckbox(
    state: ToggleableState,
    onClick: () -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Row(
        modifier.triStateToggleable(state, enabled = enabled, role = Role.Checkbox, onClick = onClick).then(RowMinSize),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        TriStateCheckbox(state, onClick = null, enabled = enabled, colors = checkboxColors())
        ControlLabel(label, enabled)
    }
}

@Composable
private fun checkboxColors(): CheckboxColors {
    val colors = LiteTheme.colors
    return CheckboxDefaults.colors(
        checkedColor = colors.primary,
        uncheckedColor = colors.fgMuted,
        checkmarkColor = colors.primaryFg,
        disabledCheckedColor = colors.fgSubtle,
        disabledUncheckedColor = colors.lineStrong,
        disabledIndeterminateColor = colors.fgSubtle,
    )
}

/** One radio button with its [label]. Use [LiteRadioGroup] for a whole group. */
@Composable
public fun LiteRadioButton(
    selected: Boolean,
    onClick: () -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    val colors = LiteTheme.colors
    Row(
        modifier.selectable(selected, enabled = enabled, role = Role.RadioButton, onClick = onClick).then(RowMinSize),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        RadioButton(
            selected,
            onClick = null,
            enabled = enabled,
            colors = RadioButtonDefaults.colors(
                selectedColor = colors.link,
                unselectedColor = colors.fgMuted,
                disabledSelectedColor = colors.fgSubtle,
                disabledUnselectedColor = colors.lineStrong,
            ),
        )
        ControlLabel(label, enabled)
    }
}

/** Options in rows, to pick one from. */
@Composable
public fun LiteRadioGroup(
    options: List<String>,
    selectedIndex: Int?,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Column(modifier.selectableGroup()) {
        options.forEachIndexed { index, option ->
            LiteRadioButton(index == selectedIndex, { onSelect(index) }, option, Modifier.fillMaxWidth(), enabled)
        }
    }
}

/**
 * A switch on its own. Say what it does in the semantics, or use the one with a label.
 *
 * @param showCheck shows a check in the thumb while on.
 */
@Composable
public fun LiteSwitch(
    checked: Boolean,
    onCheckedChange: ((Boolean) -> Unit)?,
    modifier: Modifier = Modifier,
    showCheck: Boolean = false,
    enabled: Boolean = true,
    interactionSource: MutableInteractionSource? = null,
) {
    val colors = LiteTheme.colors
    val check: (@Composable () -> Unit)? = if (showCheck && checked) {
        { Icon(CheckIcon, contentDescription = null, modifier = Modifier.size(SwitchDefaults.IconSize)) }
    } else {
        null
    }
    Switch(
        checked,
        onCheckedChange,
        modifier,
        thumbContent = check,
        enabled = enabled,
        colors = SwitchDefaults.colors(
            checkedThumbColor = colors.primaryFg,
            checkedTrackColor = colors.primary,
            checkedBorderColor = colors.primary,
            checkedIconColor = colors.primary,
            uncheckedThumbColor = colors.fgMuted,
            uncheckedTrackColor = colors.muted,
            uncheckedBorderColor = colors.fgMuted,
            disabledCheckedThumbColor = colors.bg,
            disabledCheckedTrackColor = colors.lineStrong,
            disabledCheckedBorderColor = colors.lineStrong,
            disabledCheckedIconColor = colors.fgSubtle,
            disabledUncheckedThumbColor = colors.lineStrong,
            disabledUncheckedTrackColor = colors.surface,
            disabledUncheckedBorderColor = colors.lineStrong,
        ),
        interactionSource = interactionSource,
    )
}

/** A setting: the [label] with a switch at the end. The whole row can be tapped and is read as one control. */
@Composable
public fun LiteSwitch(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    showCheck: Boolean = false,
    enabled: Boolean = true,
) {
    Row(
        modifier.toggleable(checked, enabled = enabled, role = Role.Switch, onValueChange = onCheckedChange).then(RowMinSize),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        ControlLabel(label, enabled, Modifier.weight(1f))
        LiteSwitch(checked, onCheckedChange = null, showCheck = showCheck, enabled = enabled)
    }
}
