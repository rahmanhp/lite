package liteds.components

import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.selection.TextSelectionColors
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.TextField
import androidx.compose.material3.TextFieldColors
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.VisualTransformation
import liteds.tokens.LitePlatform
import liteds.tokens.LiteTheme

public enum class LiteTextFieldVariant {
    /** Most forms. */
    Outlined,

    /** Fields with more emphasis, such as in a dialog. */
    Filled,
}

/** A Material 3 text field in Lite colors. Always give it a [label]; [placeholder] is only a hint about the format. */
@Composable
public fun LiteTextField(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    variant: LiteTextFieldVariant = LiteTextFieldVariant.Outlined,
    label: (@Composable () -> Unit)? = null,
    placeholder: (@Composable () -> Unit)? = null,
    supportingText: (@Composable () -> Unit)? = null,
    leadingIcon: (@Composable () -> Unit)? = null,
    trailingIcon: (@Composable () -> Unit)? = null,
    prefix: (@Composable () -> Unit)? = null,
    suffix: (@Composable () -> Unit)? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    singleLine: Boolean = false,
    minLines: Int = 1,
    maxLines: Int = if (singleLine) 1 else Int.MAX_VALUE,
    visualTransformation: VisualTransformation = VisualTransformation.None,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    keyboardActions: KeyboardActions = KeyboardActions.Default,
    interactionSource: MutableInteractionSource? = null,
) {
    when (variant) {
        LiteTextFieldVariant.Outlined -> OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = modifier,
            enabled = enabled,
            readOnly = readOnly,
            label = label?.let { { it() } },
            placeholder = placeholder,
            leadingIcon = leadingIcon,
            trailingIcon = trailingIcon,
            prefix = prefix,
            suffix = suffix,
            supportingText = supportingText,
            isError = isError,
            visualTransformation = visualTransformation,
            keyboardOptions = keyboardOptions,
            keyboardActions = keyboardActions,
            singleLine = singleLine,
            maxLines = maxLines,
            minLines = minLines,
            interactionSource = interactionSource,
            shape = RoundedCornerShape(LitePlatform.RadiusControl),
            colors = outlinedColors(),
        )
        LiteTextFieldVariant.Filled -> TextField(
            value = value,
            onValueChange = onValueChange,
            modifier = modifier,
            enabled = enabled,
            readOnly = readOnly,
            label = label?.let { { it() } },
            placeholder = placeholder,
            leadingIcon = leadingIcon,
            trailingIcon = trailingIcon,
            prefix = prefix,
            suffix = suffix,
            supportingText = supportingText,
            isError = isError,
            visualTransformation = visualTransformation,
            keyboardOptions = keyboardOptions,
            keyboardActions = keyboardActions,
            singleLine = singleLine,
            maxLines = maxLines,
            minLines = minLines,
            interactionSource = interactionSource,
            shape = RoundedCornerShape(topStart = LitePlatform.RadiusControl, topEnd = LitePlatform.RadiusControl),
            colors = filledColors(),
        )
    }
}

@Composable
internal fun selectionColors(): TextSelectionColors =
    TextSelectionColors(handleColor = LiteTheme.colors.link, backgroundColor = LiteTheme.colors.link.copy(alpha = 0.3f))

@Composable
internal fun outlinedColors(): TextFieldColors {
    val colors = LiteTheme.colors
    return OutlinedTextFieldDefaults.colors(
        focusedTextColor = colors.fg,
        unfocusedTextColor = colors.fg,
        disabledTextColor = colors.fgSubtle,
        errorTextColor = colors.fg,
        cursorColor = colors.link,
        errorCursorColor = colors.danger,
        selectionColors = selectionColors(),
        focusedBorderColor = colors.link,
        unfocusedBorderColor = colors.lineStrong,
        disabledBorderColor = colors.line,
        errorBorderColor = colors.danger,
        focusedLabelColor = colors.link,
        unfocusedLabelColor = colors.fgMuted,
        disabledLabelColor = colors.fgSubtle,
        errorLabelColor = colors.danger,
        focusedPlaceholderColor = colors.fgSubtle,
        unfocusedPlaceholderColor = colors.fgSubtle,
        focusedLeadingIconColor = colors.fgMuted,
        unfocusedLeadingIconColor = colors.fgMuted,
        focusedTrailingIconColor = colors.fgMuted,
        unfocusedTrailingIconColor = colors.fgMuted,
        errorTrailingIconColor = colors.danger,
        focusedSupportingTextColor = colors.fgMuted,
        unfocusedSupportingTextColor = colors.fgMuted,
        disabledSupportingTextColor = colors.fgSubtle,
        errorSupportingTextColor = colors.danger,
    )
}

@Composable
private fun filledColors(): TextFieldColors {
    val colors = LiteTheme.colors
    return TextFieldDefaults.colors(
        focusedTextColor = colors.fg,
        unfocusedTextColor = colors.fg,
        disabledTextColor = colors.fgSubtle,
        errorTextColor = colors.fg,
        focusedContainerColor = colors.muted,
        unfocusedContainerColor = colors.muted,
        disabledContainerColor = colors.surface,
        errorContainerColor = colors.muted,
        cursorColor = colors.link,
        errorCursorColor = colors.danger,
        selectionColors = selectionColors(),
        focusedIndicatorColor = colors.link,
        unfocusedIndicatorColor = colors.lineStrong,
        disabledIndicatorColor = colors.line,
        errorIndicatorColor = colors.danger,
        focusedLabelColor = colors.link,
        unfocusedLabelColor = colors.fgMuted,
        disabledLabelColor = colors.fgSubtle,
        errorLabelColor = colors.danger,
        focusedPlaceholderColor = colors.fgSubtle,
        unfocusedPlaceholderColor = colors.fgSubtle,
        focusedLeadingIconColor = colors.fgMuted,
        unfocusedLeadingIconColor = colors.fgMuted,
        focusedTrailingIconColor = colors.fgMuted,
        unfocusedTrailingIconColor = colors.fgMuted,
        errorTrailingIconColor = colors.danger,
        focusedSupportingTextColor = colors.fgMuted,
        unfocusedSupportingTextColor = colors.fgMuted,
        disabledSupportingTextColor = colors.fgSubtle,
        errorSupportingTextColor = colors.danger,
    )
}
