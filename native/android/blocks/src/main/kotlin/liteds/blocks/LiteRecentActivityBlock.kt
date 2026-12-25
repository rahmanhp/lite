package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.semantics.clearAndSetSemantics
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteListItem
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One record of [LiteRecentActivityBlock]. */
public data class LiteRecentEvent(val id: String, val title: String, val status: String, val time: String)

/** The words of [LiteRecentActivityBlock]. The defaults are an example: replace them with your own. */
public data class LiteRecentActivityContent(
    val title: String = "Activity",
    val activities: List<LiteRecentEvent> = listOf(
        LiteRecentEvent("1042", "Order #1042", "Paid", "9:20"),
        LiteRecentEvent("1041", "Order #1041", "Shipped", "8:05"),
        LiteRecentEvent("1040", "Order #1040", "Refunded", "Yesterday"),
        LiteRecentEvent("1039", "Order #1039", "Paid", "Yesterday"),
    ),
    val seeAll: String = "See all activity",
)

/**
 * The latest records with their status, newest first, and a way to see all of them.
 *
 * @param bottomBar the navigation bar of the app, as in [LiteAppShellBlock].
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteRecentActivityBlock(
    onOpen: (id: String) -> Unit,
    onSeeAll: () -> Unit,
    modifier: Modifier = Modifier,
    bottomBar: @Composable () -> Unit = {},
    content: LiteRecentActivityContent = LiteRecentActivityContent(),
) {
    val scroll = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()

    Scaffold(
        modifier = modifier.nestedScroll(scroll.nestedScrollConnection),
        topBar = { LiteTopAppBar({ Text(content.title) }, variant = LiteTopAppBarVariant.Large, scrollBehavior = scroll) },
        bottomBar = bottomBar,
    ) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            items(content.activities, key = { it.id }) { activity ->
                LiteListItem(
                    { Text(activity.title) },
                    supporting = { Text(activity.status) },
                    leading = { Initial(activity.title) },
                    trailing = { Text(activity.time) },
                    onClick = { onOpen(activity.id) },
                )
            }
            item {
                LiteButton(onSeeAll, Modifier.padding(LiteSpace.S2), LiteButtonVariant.Text) { Text(content.seeAll) }
            }
        }
    }
}

/** The first letter in a circle. It only repeats the title, so TalkBack skips it. */
@Composable
private fun Initial(name: String) {
    val colors = LiteTheme.colors
    Box(Modifier.size(LiteSpace.S10).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(name.take(1), color = colors.link, style = MaterialTheme.typography.titleMedium)
    }
}
