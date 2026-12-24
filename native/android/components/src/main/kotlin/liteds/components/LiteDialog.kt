package liteds.components

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteTheme

/** Asks for a decision. Put a [LiteButton] with the Text variant in [confirmButton] and [dismissButton]. */
@Composable
public fun LiteAlertDialog(
    onDismissRequest: () -> Unit,
    confirmButton: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    dismissButton: (@Composable () -> Unit)? = null,
    icon: (@Composable () -> Unit)? = null,
    title: (@Composable () -> Unit)? = null,
    text: (@Composable () -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LitePlatform.RadiusSheet)
    AlertDialog(
        onDismissRequest = onDismissRequest,
        confirmButton = confirmButton,
        // The line keeps the edge visible in Dark, where the dialog and the page are almost the same color.
        modifier = modifier.border(LiteBorder.Default, colors.line, shape),
        dismissButton = dismissButton,
        icon = icon,
        title = title,
        text = text,
        shape = shape,
        containerColor = colors.bg,
        iconContentColor = colors.link,
        titleContentColor = colors.fg,
        textContentColor = colors.fgMuted,
    )
}

/** A task that fills a small screen, such as a new event. [navigationIcon] closes it, [actions] hold Save. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteFullScreenDialog(
    onDismissRequest: () -> Unit,
    title: @Composable () -> Unit,
    navigationIcon: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    actions: @Composable () -> Unit = {},
    content: @Composable ColumnScope.() -> Unit,
) {
    Dialog(onDismissRequest, DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(modifier.fillMaxSize(), color = LiteTheme.colors.bg, contentColor = LiteTheme.colors.fg) {
            Column {
                LiteTopAppBar(title = title, navigationIcon = navigationIcon, actions = { actions() })
                content()
            }
        }
    }
}
