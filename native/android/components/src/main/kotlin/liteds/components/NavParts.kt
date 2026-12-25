package liteds.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.border
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.vector.ImageVector
import liteds.tokens.LiteBorder
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * The words the navigation, overlay and feedback components say by themselves. Give your own once, around them, for another
 * language or tone: `CompositionLocalProvider(LocalLiteNavigationLabels provides LiteNavigationLabels(back = "Kembali")) { … }`.
 */
@Immutable
public class LiteNavigationLabels(
    public val open: (name: String) -> String = { "Open $it" },
    public val close: (name: String) -> String = { "Close $it" },
    public val back: String = "Back",
    public val next: String = "Next",
    public val done: String = "Done",
    public val closeOverlay: String = "Close",
    public val clear: String = "Clear selection",
    public val moreActions: String = "More actions",
    public val selected: (count: Int) -> String = { "$it selected" },
    public val counter: (index: Int, total: Int) -> String = { index, total -> "$index of $total" },
    public val previousPicture: String = "Previous picture",
    public val nextPicture: String = "Next picture",
    public val zoomIn: String = "Zoom in",
    public val zoomOut: String = "Zoom out",
    public val showPicture: (index: Int, name: String) -> String = { index, name -> "Show picture $index: $name" },
    public val skipTour: String = "Skip the tour",
    public val notifications: String = "Notifications",
    public val notificationsUnread: (count: String) -> String = { "Notifications, $it unread" },
    public val all: String = "All",
    public val unread: String = "Unread",
    public val markAllRead: String = "Mark all as read",
    public val noNotifications: String = "No notifications",
    public val noNotificationsText: String = "New ones show up here.",
    public val caughtUp: String = "You're all caught up",
    public val caughtUpText: String = "There is nothing left to read.",
    public val picture: String = "Picture to crop",
    public val moveLeft: String = "Move left",
    public val moveRight: String = "Move right",
    public val moveUp: String = "Move up",
    public val moveDown: String = "Move down",
    public val zoom: String = "Zoom",
    public val keepHolding: String = "Keep holding",
    public val pressAgain: String = "Press again to confirm",
    public val working: String = "Working on it",
    public val usedOf: (used: String, limit: String) -> String = { used, limit -> "$used of $limit" },
    public val left: (amount: String) -> String = { "$it left" },
    public val limitReached: String = "Limit reached",
    public val over: (amount: String) -> String = { "$it over the limit" },
    public val days: (count: Int) -> String = { if (it == 1) "day" else "days" },
    public val hours: (count: Int) -> String = { if (it == 1) "hour" else "hours" },
    public val minutes: (count: Int) -> String = { if (it == 1) "minute" else "minutes" },
    public val seconds: (count: Int) -> String = { if (it == 1) "second" else "seconds" },
    public val timeIsUp: String = "Time is up",
    public val readingProgress: String = "Reading progress",
    public val backToTop: String = "Back to top",
    public val light: String = "Light",
    public val dark: String = "Dark",
    public val system: String = "System",
    public val toLight: String = "Switch to light",
    public val toDark: String = "Switch to dark",
    public val match: String = "Match",
    public val matchAll: String = "all of these",
    public val matchAny: String = "any of these",
    public val field: String = "Field",
    public val rule: String = "Rule",
    public val value: String = "Value",
    public val chooseDate: String = "Choose a date",
    public val cancel: String = "Cancel",
    public val choose: String = "Choose",
    public val addCondition: String = "Add condition",
    public val addGroup: String = "Add group",
    public val removeCondition: (index: Int) -> String = { "Remove condition $it" },
    public val removeGroup: String = "Remove group",
    public val noConditions: String = "No conditions yet, so everything shows.",
    public val operator: (LiteFilterOperator) -> String = ::operatorName,
)

/** The words of the navigation, overlay and feedback components in this part of the app. */
public val LocalLiteNavigationLabels: ProvidableCompositionLocal<LiteNavigationLabels> = staticCompositionLocalOf { LiteNavigationLabels() }

private fun operatorName(operator: LiteFilterOperator) = when (operator) {
    LiteFilterOperator.Contains -> "contains"
    LiteFilterOperator.NotContains -> "does not contain"
    LiteFilterOperator.Is -> "is"
    LiteFilterOperator.IsNot -> "is not"
    LiteFilterOperator.Equals -> "="
    LiteFilterOperator.More -> "is more than"
    LiteFilterOperator.Less -> "is less than"
    LiteFilterOperator.Before -> "is before"
    LiteFilterOperator.After -> "is after"
    LiteFilterOperator.Empty -> "is empty"
    LiteFilterOperator.NotEmpty -> "is not empty"
}

/** An action with an icon and a name. */
@Immutable
public class LiteAction(
    public val name: String,
    public val icon: ImageVector,
    public val tone: LiteDataTone = LiteDataTone.Neutral,
    public val enabled: Boolean = true,
    public val onClick: () -> Unit,
)

/** The look of things that float over the page: a thin line and a soft shadow. */
@Composable
internal fun FloatingSurface(shape: Shape, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Surface(
        modifier, shape, LiteTheme.colors.bg, LiteTheme.colors.fg,
        shadowElevation = LiteSpace.S2, border = BorderStroke(LiteBorder.Default, LiteTheme.colors.line), content = content,
    )
}
