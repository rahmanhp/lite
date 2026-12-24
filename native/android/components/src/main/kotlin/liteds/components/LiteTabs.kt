package liteds.components

import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.PrimaryScrollableTabRow
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.SecondaryScrollableTabRow
import androidx.compose.material3.SecondaryTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRowDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.Dp
import liteds.tokens.LiteTheme

public enum class LiteTabRowVariant {
    /** Top-level views, under the app bar. */
    Primary,

    /** Views inside a section. */
    Secondary,
}

/**
 * A row of [LiteTab]s.
 *
 * @param scrollable for more tabs than fit on the screen.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteTabRow(
    selectedTabIndex: Int,
    modifier: Modifier = Modifier,
    variant: LiteTabRowVariant = LiteTabRowVariant.Primary,
    scrollable: Boolean = false,
    tabs: @Composable () -> Unit,
) {
    val colors = LiteTheme.colors
    val divider: @Composable () -> Unit = { LiteHorizontalDivider() }
    when (variant) {
        LiteTabRowVariant.Primary -> if (scrollable) {
            PrimaryScrollableTabRow(
                selectedTabIndex, modifier,
                containerColor = colors.bg,
                contentColor = colors.link,
                indicator = {
                    TabRowDefaults.PrimaryIndicator(
                        Modifier.tabIndicatorOffset(selectedTabIndex, matchContentSize = true),
                        width = Dp.Unspecified,
                        color = colors.primary,
                    )
                },
                divider = divider,
                tabs = tabs,
            )
        } else {
            PrimaryTabRow(
                selectedTabIndex, modifier,
                containerColor = colors.bg,
                contentColor = colors.link,
                indicator = {
                    TabRowDefaults.PrimaryIndicator(
                        Modifier.tabIndicatorOffset(selectedTabIndex, matchContentSize = true),
                        width = Dp.Unspecified,
                        color = colors.primary,
                    )
                },
                divider = divider,
                tabs = tabs,
            )
        }
        LiteTabRowVariant.Secondary -> if (scrollable) {
            SecondaryScrollableTabRow(
                selectedTabIndex, modifier,
                containerColor = colors.bg,
                contentColor = colors.link,
                indicator = {
                    TabRowDefaults.SecondaryIndicator(Modifier.tabIndicatorOffset(selectedTabIndex), color = colors.primary)
                },
                divider = divider,
                tabs = tabs,
            )
        } else {
            SecondaryTabRow(
                selectedTabIndex, modifier,
                containerColor = colors.bg,
                contentColor = colors.link,
                indicator = {
                    TabRowDefaults.SecondaryIndicator(Modifier.tabIndicatorOffset(selectedTabIndex), color = colors.primary)
                },
                divider = divider,
                tabs = tabs,
            )
        }
    }
}

@Composable
public fun LiteTab(
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    text: (@Composable () -> Unit)? = null,
    icon: (@Composable () -> Unit)? = null,
    interactionSource: MutableInteractionSource? = null,
) {
    Tab(
        selected = selected,
        onClick = onClick,
        modifier = modifier,
        enabled = enabled,
        text = text,
        icon = icon,
        selectedContentColor = LiteTheme.colors.link,
        unselectedContentColor = LiteTheme.colors.fgMuted,
        interactionSource = interactionSource,
    )
}
