package liteds.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.hasStateDescription
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipe
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** What the navigation, overlay and feedback components do when people use them. */
@RunWith(RobolectricTestRunner::class)
class NavigationTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) = compose.setContent { LiteMaterialTheme { content() } }

    @Test
    fun aBranchOpensAndAnItemIsChosen() {
        var chosen by mutableStateOf<String?>(null)
        show { LiteTreeView(listOf(LiteTreeItem("src", "src", children = listOf(LiteTreeItem("page", "page.tsx")))), chosen, { chosen = it.id }) }
        compose.onNodeWithText("page.tsx").assertDoesNotExist()
        compose.onNodeWithText("src").performClick()
        compose.onNodeWithText("page.tsx").performClick().assertIsSelected()
        assertEquals("page", chosen)
    }

    @Test
    fun theUsageMeterSaysWhatIsLeft() {
        show {
            Column {
                LiteUsageMeter("Storage", 48.0, 100.0)
                LiteUsageMeter("Seats", 5.0, 5.0)
                LiteUsageMeter("Files", 7.0, 5.0)
            }
        }
        compose.onNodeWithText("52 left", substring = true).assertExists()
        compose.onNodeWithText("Limit reached", substring = true).assertExists()
        compose.onNodeWithText("2 over the limit", substring = true).assertExists()
    }

    @Test
    fun theCountdownEndsOnce() {
        var ends = 0
        show { LiteCountdown(System.currentTimeMillis() - 1, onEnd = { ends++ }) }
        compose.onNodeWithText("Time is up").assertExists()
        compose.waitForIdle()
        assertEquals(1, ends)
    }

    @Test
    fun theLargestUnitTakesTheRest() {
        show { LiteCountdown(System.currentTimeMillis() + 90_000_500, units = listOf(LiteCountdownUnit.Hours, LiteCountdownUnit.Minutes)) }
        compose.onNodeWithContentDescription("25 hours 0 minutes").assertExists()
    }

    @Test
    fun theSpeedDialClosesAfterAnAction() {
        var ran = 0
        show { LiteSpeedDial(listOf(LiteAction("New note", AgentIcons.Pencil) { ran++ }), "Create") }
        compose.onNodeWithText("New note").assertDoesNotExist()
        compose.onNodeWithContentDescription("Create").performClick()
        compose.onNodeWithText("New note").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("New note").assertDoesNotExist()
        assertEquals(1, ran)
    }

    @Test
    fun theActionBarCountsAndClears() {
        var count by mutableStateOf(2)
        show { LiteActionBar(count, { count = 0 }, emptyList()) }
        compose.onNodeWithText("2 selected").assertExists()
        compose.onNodeWithContentDescription("Clear selection").performClick()
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Clear selection").assertDoesNotExist()
    }

    @Test
    fun aShortPressDoesNotConfirm() {
        var done = 0
        show { LiteHoldToConfirm("Hold to delete", { done++ }, milliseconds = 500) }
        val button = compose.onNodeWithContentDescription("Hold to delete")
        button.performTouchInput { down(center); advanceEventTime(100); up() }
        compose.waitForIdle()
        assertEquals(0, done)
        button.performTouchInput { down(center) }
        compose.mainClock.advanceTimeBy(700)
        button.performTouchInput { up() }
        compose.waitForIdle()
        assertEquals(1, done)
    }

    @Test
    fun talkBackConfirmsWithASecondPress() {
        var done = 0
        show { LiteHoldToConfirm("Hold to delete", { done++ }) }
        val button = compose.onNodeWithContentDescription("Hold to delete")
        button.performSemanticsAction(SemanticsActions.OnClick)
        assertEquals(0, done)
        button.assert(hasStateDescription("Press again to confirm"))
        button.performSemanticsAction(SemanticsActions.OnClick)
        compose.waitForIdle()
        assertEquals(1, done)
    }

    @Test
    fun swipingToTheEndConfirms() {
        var done = 0
        show { Box(Modifier.width(300.dp)) { LiteSwipeToConfirm("Swipe to pay", { done++; true }) } }
        val bar = compose.onNodeWithContentDescription("Swipe to pay")
        bar.performTouchInput { swipe(centerLeft + Offset(28f, 0f), center) }
        compose.waitForIdle()
        assertEquals(0, done)
        bar.performTouchInput { swipe(centerLeft + Offset(28f, 0f), centerRight) }
        compose.waitForIdle()
        assertEquals(1, done)
        compose.onNodeWithContentDescription("Done").assertExists()
    }

    @Test
    fun aFailedSwipeGoesBack() {
        show { LiteSwipeToConfirm("Swipe to pay", { false }) }
        compose.onNodeWithContentDescription("Swipe to pay").performSemanticsAction(SemanticsActions.OnClick)
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Swipe to pay").assertExists()
    }

    @Test
    fun aFullSwipeRunsTheOuterAction() {
        val ran = mutableListOf<String>()
        show {
            LiteSwipeRow(Modifier.testTag("row"), trailing = listOf(LiteAction("Archive", DataIcons.Folder) { ran += "archive" }, LiteAction("Delete", DataIcons.Trash) { ran += "delete" })) { Box(Modifier.fillMaxWidth().height(64.dp)) }
        }
        compose.onNodeWithTag("row").performTouchInput { swipe(centerRight, centerLeft) }
        compose.waitForIdle()
        assertEquals(listOf("delete"), ran)
        compose.onNodeWithTag("row").assert(SemanticsMatcher("offers both to TalkBack") { node -> node.config[SemanticsActions.CustomActions].map { it.label } == listOf("Archive", "Delete") })
    }

    @Test
    fun theTourGoesThroughItsSteps() {
        val state = LiteCoachmarkState(null)
        var done = 0
        show {
            Text("New", Modifier.liteCoachmarkTarget(state, "new"))
            LiteCoachmark(state, listOf(LiteCoachmarkStep("new", "One", "First"), LiteCoachmarkStep("new", "Two", "Last"))) { done++ }
        }
        compose.runOnIdle { state.start() }
        compose.onNodeWithText("Next").performClick()
        compose.onNodeWithText("Two").assertExists()
        compose.onNodeWithText("Done").performClick()
        compose.waitForIdle()
        assertEquals(1, done)
        assertNull(state.step)
    }

    @Test
    fun onlyUnreadMessagesShow() {
        show { LiteNotificationList(listOf(LiteNotification("1", "New", "now", unread = true), LiteNotification("2", "Old", "Yesterday")), {}, {}) }
        compose.onNodeWithText("Unread").performClick()
        compose.onNodeWithText("New").assertExists()
        compose.onNodeWithText("Old").assertDoesNotExist()
    }

    @Test
    fun theCardOpensAndCloses() {
        show { LiteMorphingDialog("Hills") { Text("Bring a jacket") } }
        compose.onNodeWithText("Hills").performClick()
        compose.onNodeWithText("Bring a jacket").assertExists()
        compose.onNodeWithContentDescription("Close").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Bring a jacket").assertDoesNotExist()
    }

    @Test
    fun theCropStaysInsideThePicture() {
        val state = LiteImageCropperState(hills(Color.Blue, Color.Green, 200, 100))
        assertEquals(Rect(50f, 0f, 150f, 100f), state.area)
        state.move(Offset(500f, 500f))
        assertEquals(Rect(100f, 0f, 200f, 100f), state.area)
        state.zoomTo(9f)
        assertEquals(4f, state.zoom)
        assertEquals(25, state.crop().width)
        state.zoomTo(1f)
        assertEquals(Rect(100f, 0f, 200f, 100f), state.area)
    }

    @Test
    fun filtersAreAddedAndRemoved() {
        var value by mutableStateOf(LiteFilterGroup("root"))
        show { LiteFilterBuilder(listOf(LiteFilterField("name", "Name")), value, { value = it }) }
        compose.onNodeWithText("Add condition").performClick()
        val rule = value.items.single() as LiteFilterRule
        assertEquals("name" to LiteFilterOperator.Contains, rule.field to rule.operator)
        compose.onNodeWithText("Add group").performClick()
        assertFalse((value.items[1] as LiteFilterGroup).matchAll)
        compose.onAllNodesWithContentDescription("Remove condition 1").onFirst().performClick()
        assertEquals(1, value.items.size)
    }

    @Test
    fun theThemeButtonGoesToTheOther() {
        var theme by mutableStateOf(LiteThemeChoice.Light)
        show { LiteThemeToggle(theme, { theme = it }) }
        compose.onNodeWithContentDescription("Switch to dark").performClick()
        assertEquals(LiteThemeChoice.Dark, theme)
        compose.onNodeWithContentDescription("Switch to light").assertExists()
    }
}
