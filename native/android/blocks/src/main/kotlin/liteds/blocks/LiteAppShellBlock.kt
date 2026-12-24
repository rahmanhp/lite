package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.semantics.contentDescription
import liteds.components.LiteBadge
import liteds.components.LiteBadgedBox
import liteds.components.LiteFab
import liteds.components.LiteListItem
import liteds.components.LiteNavigationBar
import liteds.components.LiteNavigationBarItem
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One main section of the app in [LiteAppShellBlock]. */
public data class LiteDestination(val name: String, val icon: ImageVector, val selectedIcon: ImageVector = icon, val badge: Int = 0)

/** The words of [LiteAppShellBlock]. The defaults are an example: replace them with your own. */
public data class LiteAppShellContent(
    val destinations: List<LiteDestination> = listOf(
        LiteDestination("Home", LiteBlockIcons.Home, LiteBlockIcons.HomeFilled),
        LiteDestination("Search", LiteBlockIcons.Search),
        LiteDestination("Inbox", LiteBlockIcons.Bell, badge = 3),
        LiteDestination("Saved", LiteBlockIcons.Star, LiteBlockIcons.StarFilled),
    ),
    val add: String = "New message",
)

/**
 * The navigation bar for the main sections, and a floating button for the action people take most. Use three to five
 * destinations.
 *
 * @param page the content of the destination with this index; pad it with the values it gets.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteAppShellBlock(
    onAdd: () -> Unit,
    modifier: Modifier = Modifier,
    initialDestination: Int = 0,
    content: LiteAppShellContent = LiteAppShellContent(),
    page: @Composable (destination: Int, padding: PaddingValues) -> Unit = { _, padding -> Inbox(padding) },
) {
    var current by rememberSaveable { mutableIntStateOf(initialDestination) }
    val scroll = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()

    Scaffold(
        modifier = modifier.nestedScroll(scroll.nestedScrollConnection),
        topBar = {
            LiteTopAppBar(
                { Text(content.destinations[current].name) },
                variant = LiteTopAppBarVariant.Large,
                scrollBehavior = scroll,
            )
        },
        bottomBar = { LiteAppNavigationBar(content.destinations, current, { current = it }) },
        floatingActionButton = { LiteFab(onAdd) { Icon(LiteBlockIcons.Add, content.add) } },
    ) { padding -> page(current, padding) }
}

/** The navigation bar of [LiteAppShellBlock] on its own, to pass to the `bottomBar` of another block. */
@Composable
public fun LiteAppNavigationBar(destinations: List<LiteDestination>, current: Int, onSelect: (Int) -> Unit, modifier: Modifier = Modifier) {
    LiteNavigationBar(modifier) {
        destinations.forEachIndexed { index, destination ->
            LiteNavigationBarItem(
                index == current,
                { onSelect(index) },
                {
                    BadgedIcon(destination.badge) {
                        Icon(if (index == current) destination.selectedIcon else destination.icon, contentDescription = null)
                    }
                },
                label = { Text(destination.name) },
            )
        }
    }
}

@Composable
private fun BadgedIcon(count: Int, icon: @Composable () -> Unit) {
    if (count == 0) icon() else LiteBadgedBox({ LiteBadge(count) }) { icon() }
}

/** Example page: replace it with your own. */
@Composable
private fun Inbox(padding: PaddingValues) {
    val messages = listOf(
        Triple("Design review", "Notes from Monday", "9:20"),
        Triple("Weekly report", "Revenue is up 12%", "8:05"),
        Triple("Release notes", "Version 2.0", "Yesterday"),
    )
    LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
        items(messages) { (title, text, time) ->
            LiteListItem(
                { Text(title) },
                supporting = { Text(text) },
                leading = {
                    Box(Modifier.size(LiteSpace.S10).background(LiteTheme.colors.primarySubtle, CircleShape), Alignment.Center) {
                        Icon(LiteBlockIcons.File, contentDescription = null, tint = LiteTheme.colors.link)
                    }
                },
                trailing = { Text(time) },
                onClick = {},
            )
        }
    }
}
