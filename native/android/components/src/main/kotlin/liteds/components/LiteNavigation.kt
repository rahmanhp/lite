package liteds.components

import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.DrawerState
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.NavigationDrawerItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.PermanentDrawerSheet
import androidx.compose.material3.PermanentNavigationDrawer
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import liteds.tokens.LitePlatform
import liteds.tokens.LiteTheme

/** Three to five destinations at the bottom of a phone screen. Put [LiteNavigationBarItem]s in [content]. */
@Composable
public fun LiteNavigationBar(modifier: Modifier = Modifier, content: @Composable RowScope.() -> Unit) {
    NavigationBar(modifier, containerColor = LiteTheme.colors.surface, contentColor = LiteTheme.colors.fg, content = content)
}

@Composable
public fun RowScope.LiteNavigationBarItem(
    selected: Boolean,
    onClick: () -> Unit,
    icon: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    label: (@Composable () -> Unit)? = null,
    enabled: Boolean = true,
) {
    val colors = LiteTheme.colors
    NavigationBarItem(
        selected = selected,
        onClick = onClick,
        icon = icon,
        modifier = modifier,
        enabled = enabled,
        label = label,
        colors = NavigationBarItemDefaults.colors(
            selectedIconColor = colors.link,
            selectedTextColor = colors.fg,
            indicatorColor = colors.primarySubtle,
            unselectedIconColor = colors.fgMuted,
            unselectedTextColor = colors.fgMuted,
            disabledIconColor = colors.fgSubtle,
            disabledTextColor = colors.fgSubtle,
        ),
    )
}

/** The same destinations at the side, on tablets and foldables. Put [LiteNavigationRailItem]s in [content]. */
@Composable
public fun LiteNavigationRail(
    modifier: Modifier = Modifier,
    header: (@Composable ColumnScope.() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    NavigationRail(
        modifier,
        containerColor = LiteTheme.colors.surface,
        contentColor = LiteTheme.colors.fg,
        header = header,
        content = content,
    )
}

@Composable
public fun LiteNavigationRailItem(
    selected: Boolean,
    onClick: () -> Unit,
    icon: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    label: (@Composable () -> Unit)? = null,
    enabled: Boolean = true,
) {
    val colors = LiteTheme.colors
    NavigationRailItem(
        selected = selected,
        onClick = onClick,
        icon = icon,
        modifier = modifier,
        enabled = enabled,
        label = label,
        colors = NavigationRailItemDefaults.colors(
            selectedIconColor = colors.link,
            selectedTextColor = colors.fg,
            indicatorColor = colors.primarySubtle,
            unselectedIconColor = colors.fgMuted,
            unselectedTextColor = colors.fgMuted,
            disabledIconColor = colors.fgSubtle,
            disabledTextColor = colors.fgSubtle,
        ),
    )
}

/** A drawer that opens over the [content] on phones. Put [LiteNavigationDrawerItem]s in [drawerContent]. */
@Composable
public fun LiteModalNavigationDrawer(
    drawerContent: @Composable ColumnScope.() -> Unit,
    modifier: Modifier = Modifier,
    drawerState: DrawerState = rememberDrawerState(DrawerValue.Closed),
    gesturesEnabled: Boolean = true,
    content: @Composable () -> Unit,
) {
    ModalNavigationDrawer(
        drawerContent = {
            ModalDrawerSheet(
                drawerState = drawerState,
                drawerShape = RoundedCornerShape(topEnd = LitePlatform.RadiusSheet, bottomEnd = LitePlatform.RadiusSheet),
                drawerContainerColor = LiteTheme.colors.bg,
                drawerContentColor = LiteTheme.colors.fgMuted,
                content = drawerContent,
            )
        },
        modifier = modifier,
        drawerState = drawerState,
        gesturesEnabled = gesturesEnabled,
        scrimColor = LiteTheme.colors.materialScrim,
        content = content,
    )
}

/** A drawer that is always visible, on large screens. */
@Composable
public fun LitePermanentNavigationDrawer(
    drawerContent: @Composable ColumnScope.() -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    PermanentNavigationDrawer(
        drawerContent = {
            PermanentDrawerSheet(
                drawerContainerColor = LiteTheme.colors.bg,
                drawerContentColor = LiteTheme.colors.fgMuted,
                content = drawerContent,
            )
        },
        modifier = modifier,
        content = content,
    )
}

@Composable
public fun LiteNavigationDrawerItem(
    label: @Composable () -> Unit,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    icon: (@Composable () -> Unit)? = null,
    badge: (@Composable () -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    NavigationDrawerItem(
        label = label,
        selected = selected,
        onClick = onClick,
        modifier = modifier.padding(NavigationDrawerItemDefaults.ItemPadding),
        icon = icon,
        badge = badge,
        colors = NavigationDrawerItemDefaults.colors(
            selectedContainerColor = colors.primarySubtle,
            unselectedContainerColor = Color.Transparent,
            selectedIconColor = colors.link,
            unselectedIconColor = colors.fgMuted,
            selectedTextColor = colors.link,
            unselectedTextColor = colors.fg,
            selectedBadgeColor = colors.link,
            unselectedBadgeColor = colors.fgMuted,
        ),
    )
}
