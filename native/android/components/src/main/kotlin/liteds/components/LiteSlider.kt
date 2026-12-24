package liteds.components

import androidx.compose.material3.RangeSlider
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderColors
import androidx.compose.material3.SliderDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import liteds.tokens.LiteTheme

/**
 * A slider for a value in [valueRange]. Name it with `Modifier.semantics { contentDescription = "Brightness" }`.
 *
 * @param steps the number of stops between the two ends; 0 for any value.
 */
@Composable
public fun LiteSlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    valueRange: ClosedFloatingPointRange<Float> = 0f..1f,
    steps: Int = 0,
    enabled: Boolean = true,
    onValueChangeFinished: (() -> Unit)? = null,
) {
    Slider(value, onValueChange, modifier, enabled, valueRange, steps, onValueChangeFinished, sliderColors())
}

/** A slider with a start and an end. */
@Composable
public fun LiteRangeSlider(
    value: ClosedFloatingPointRange<Float>,
    onValueChange: (ClosedFloatingPointRange<Float>) -> Unit,
    modifier: Modifier = Modifier,
    valueRange: ClosedFloatingPointRange<Float> = 0f..1f,
    steps: Int = 0,
    enabled: Boolean = true,
    onValueChangeFinished: (() -> Unit)? = null,
) {
    RangeSlider(value, onValueChange, modifier, enabled, valueRange, steps, onValueChangeFinished, sliderColors())
}

@Composable
private fun sliderColors(): SliderColors {
    val colors = LiteTheme.colors
    return SliderDefaults.colors(
        thumbColor = colors.primary,
        activeTrackColor = colors.primary,
        activeTickColor = colors.primaryFg,
        inactiveTrackColor = colors.muted,
        inactiveTickColor = colors.fgMuted,
        disabledThumbColor = colors.fgSubtle,
        disabledActiveTrackColor = colors.fgSubtle,
        disabledActiveTickColor = colors.bg,
        disabledInactiveTrackColor = colors.muted,
        disabledInactiveTickColor = colors.fgSubtle,
    )
}
