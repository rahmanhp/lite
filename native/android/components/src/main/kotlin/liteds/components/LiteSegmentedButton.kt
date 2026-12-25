package liteds.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.material3.MultiChoiceSegmentedButtonRow
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonColors
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import liteds.tokens.LiteBorder
import liteds.tokens.LiteTheme

/** A row of two to five [options] to pick one from. */
@Composable
public fun LiteSegmentedButtons(
    options: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    SingleChoiceSegmentedButtonRow(modifier) {
        options.forEachIndexed { index, label ->
            SegmentedButton(
                selected = index == selectedIndex,
                onClick = { onSelect(index) },
                shape = SegmentedButtonDefaults.itemShape(index, options.size),
                enabled = enabled,
                colors = segmentedColors(),
                border = segmentedBorder(),
                label = { Text(label) },
            )
        }
    }
}

/** A row of two to five [options] to pick several from. [onToggle] gets the index and whether it is now selected. */
@Composable
public fun LiteMultiSegmentedButtons(
    options: List<String>,
    selected: Set<Int>,
    onToggle: (index: Int, selected: Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    MultiChoiceSegmentedButtonRow(modifier) {
        options.forEachIndexed { index, label ->
            SegmentedButton(
                checked = index in selected,
                onCheckedChange = { onToggle(index, it) },
                shape = SegmentedButtonDefaults.itemShape(index, options.size),
                enabled = enabled,
                colors = segmentedColors(),
                border = segmentedBorder(),
                label = { Text(label) },
            )
        }
    }
}

@Composable
internal fun segmentedBorder(): BorderStroke = BorderStroke(LiteBorder.Default, LiteTheme.colors.lineStrong)

@Composable
internal fun segmentedColors(): SegmentedButtonColors {
    val colors = LiteTheme.colors
    return SegmentedButtonDefaults.colors(
        activeContainerColor = colors.primarySubtle,
        activeContentColor = colors.link,
        activeBorderColor = colors.lineStrong,
        inactiveContainerColor = colors.bg,
        inactiveContentColor = colors.fg,
        inactiveBorderColor = colors.lineStrong,
        disabledActiveContainerColor = colors.muted,
        disabledActiveContentColor = colors.fgSubtle,
        disabledActiveBorderColor = colors.line,
        disabledInactiveContainerColor = colors.bg,
        disabledInactiveContentColor = colors.fgSubtle,
        disabledInactiveBorderColor = colors.line,
    )
}
