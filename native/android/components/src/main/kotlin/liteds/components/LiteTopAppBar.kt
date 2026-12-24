package liteds.components

import androidx.compose.foundation.layout.RowScope
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LargeTopAppBar
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.TopAppBarScrollBehavior
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import liteds.tokens.LiteTheme

public enum class LiteTopAppBarVariant {
    /** Most screens. */
    Small,

    /** The main screen of an app. */
    CenterAligned,

    /** A long title that collapses on scroll; give it a scroll behavior. */
    Large,
}

/**
 * The bar at the top of a screen.
 *
 * @param scrollBehavior from `TopAppBarDefaults`, also passed to the content with `Modifier.nestedScroll`; the bar changes
 * color once content scrolls under it.
 */
@ExperimentalMaterial3Api
@Composable
public fun LiteTopAppBar(
    title: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    variant: LiteTopAppBarVariant = LiteTopAppBarVariant.Small,
    navigationIcon: @Composable () -> Unit = {},
    actions: @Composable RowScope.() -> Unit = {},
    scrollBehavior: TopAppBarScrollBehavior? = null,
) {
    val lite = LiteTheme.colors
    val colors = TopAppBarDefaults.topAppBarColors(
        containerColor = lite.bg,
        scrolledContainerColor = lite.surface,
        navigationIconContentColor = lite.fg,
        titleContentColor = lite.fg,
        actionIconContentColor = lite.fgMuted,
    )
    when (variant) {
        LiteTopAppBarVariant.Small ->
            TopAppBar(title, modifier, navigationIcon, actions, colors = colors, scrollBehavior = scrollBehavior)
        LiteTopAppBarVariant.CenterAligned ->
            CenterAlignedTopAppBar(title, modifier, navigationIcon, actions, colors = colors, scrollBehavior = scrollBehavior)
        LiteTopAppBarVariant.Large ->
            LargeTopAppBar(title, modifier, navigationIcon, actions, colors = colors, scrollBehavior = scrollBehavior)
    }
}
