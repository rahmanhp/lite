package liteds.components

import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import liteds.tokens.LiteRadius
import liteds.tokens.LiteTheme

/** Shows the snackbars of [hostState] in Lite colors. Pass it to `Scaffold(snackbarHost = …)`. */
@Composable
public fun LiteSnackbarHost(hostState: SnackbarHostState, modifier: Modifier = Modifier) {
    SnackbarHost(hostState, modifier) { data ->
        val colors = LiteTheme.colors
        Snackbar(
            data,
            shape = RoundedCornerShape(LiteRadius.Sm),
            containerColor = colors.inverse,
            contentColor = colors.bg,
            actionColor = colors.primarySubtle,
            actionContentColor = colors.primarySubtle,
            dismissActionContentColor = colors.bg,
        )
    }
}

/** A bar for a task with a known length. [progress] is from 0 to 1. */
@Composable
public fun LiteLinearProgressIndicator(progress: () -> Float, modifier: Modifier = Modifier) {
    LinearProgressIndicator(progress, modifier, color = LiteTheme.colors.primary, trackColor = LiteTheme.colors.muted)
}

/** A bar for a task with an unknown length. */
@Composable
public fun LiteLinearProgressIndicator(modifier: Modifier = Modifier) {
    LinearProgressIndicator(modifier, color = LiteTheme.colors.primary, trackColor = LiteTheme.colors.muted)
}

/** A ring for a task with a known length. [progress] is from 0 to 1. */
@Composable
public fun LiteCircularProgressIndicator(progress: () -> Float, modifier: Modifier = Modifier) {
    CircularProgressIndicator(progress, modifier, color = LiteTheme.colors.primary, trackColor = LiteTheme.colors.muted)
}

/** A ring for a task with an unknown length. */
@Composable
public fun LiteCircularProgressIndicator(modifier: Modifier = Modifier) {
    CircularProgressIndicator(modifier, color = LiteTheme.colors.primary, trackColor = LiteTheme.colors.muted)
}

/** A dot for new content. */
@Composable
public fun LiteBadge(modifier: Modifier = Modifier) {
    Badge(modifier, containerColor = LiteTheme.colors.dangerSolid)
}

/** A [count], shown as "99+" above [max]. */
@Composable
public fun LiteBadge(count: Int, modifier: Modifier = Modifier, max: Int = 99) {
    Badge(modifier, containerColor = LiteTheme.colors.dangerSolid, contentColor = LiteTheme.colors.primaryFg) {
        Text(badgeText(count, max))
    }
}

internal fun badgeText(count: Int, max: Int): String = if (count > max) "$max+" else count.toString()

/** Puts a [badge], such as [LiteBadge], at the corner of an icon. Say the count in the icon's content description. */
@Composable
public fun LiteBadgedBox(
    badge: @Composable BoxScope.() -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit,
) {
    BadgedBox(badge, modifier, content)
}
