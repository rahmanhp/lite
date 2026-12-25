package liteds.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuAnchorType
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.MenuDefaults
import androidx.compose.material3.MenuItemColors
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import liteds.tokens.LiteBorder
import liteds.tokens.LiteRadius
import liteds.tokens.LiteTheme

private val MenuShape = RoundedCornerShape(LiteRadius.Sm)

/** A menu that opens from a button. Put it in a `Box` with the button, and [LiteDropdownMenuItem]s in [content]. */
@Composable
public fun LiteDropdownMenu(
    expanded: Boolean,
    onDismissRequest: () -> Unit,
    modifier: Modifier = Modifier,
    offset: DpOffset = DpOffset(0.dp, 0.dp),
    content: @Composable ColumnScope.() -> Unit,
) {
    DropdownMenu(
        expanded = expanded,
        onDismissRequest = onDismissRequest,
        modifier = modifier,
        offset = offset,
        shape = MenuShape,
        containerColor = LiteTheme.colors.bg,
        border = BorderStroke(LiteBorder.Default, LiteTheme.colors.line),
        content = content,
    )
}

/** @param destructive for an action that deletes; put it last. */
@Composable
public fun LiteDropdownMenuItem(
    text: @Composable () -> Unit,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    leadingIcon: (@Composable () -> Unit)? = null,
    trailingIcon: (@Composable () -> Unit)? = null,
    destructive: Boolean = false,
    enabled: Boolean = true,
) {
    DropdownMenuItem(text, onClick, modifier, leadingIcon, trailingIcon, enabled, menuItemColors(destructive))
}

@Composable
private fun menuItemColors(destructive: Boolean = false): MenuItemColors {
    val colors = LiteTheme.colors
    return MenuDefaults.itemColors(
        textColor = if (destructive) colors.danger else colors.fg,
        leadingIconColor = if (destructive) colors.danger else colors.fgMuted,
        trailingIconColor = if (destructive) colors.danger else colors.fgMuted,
        disabledTextColor = colors.fgSubtle,
        disabledLeadingIconColor = colors.fgSubtle,
        disabledTrailingIconColor = colors.fgSubtle,
    )
}

/** A field that opens a list of [options] to pick one from. Shows an empty field while [selectedIndex] is null. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteExposedDropdownMenu(
    options: List<String>,
    selectedIndex: Int?,
    onSelect: (Int) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    supportingText: String? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
) {
    var expanded by rememberSaveable { mutableStateOf(false) }
    // The field is as wide as the modifier asks, for example with fillMaxWidth.
    BoxWithConstraints(modifier) {
        val width = Modifier.widthIn(min = minWidth)
        ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = enabled && it }, modifier = width) {
            LiteTextField(
                value = selectedIndex?.let(options::getOrNull).orEmpty(),
                onValueChange = {},
                modifier = width.menuAnchor(ExposedDropdownMenuAnchorType.PrimaryNotEditable, enabled),
                label = { Text(label) },
                supportingText = supportingText?.let { { Text(it) } },
                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
                isError = isError,
                enabled = enabled,
                readOnly = true,
                singleLine = true,
            )
            ExposedDropdownMenu(
                expanded = expanded,
                onDismissRequest = { expanded = false },
                shape = MenuShape,
                containerColor = LiteTheme.colors.bg,
                border = BorderStroke(LiteBorder.Default, LiteTheme.colors.line),
            ) {
                options.forEachIndexed { index, option ->
                    DropdownMenuItem(
                        text = { Text(option) },
                        onClick = {
                            onSelect(index)
                            expanded = false
                        },
                        colors = menuItemColors(),
                        contentPadding = ExposedDropdownMenuDefaults.ItemContentPadding,
                    )
                }
            }
        }
    }
}
