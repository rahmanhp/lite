package liteds.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotDisplayed
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.assertTouchHeightIsEqualTo
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeDown
import androidx.compose.ui.unit.dp
import java.util.Calendar
import liteds.tokens.LitePlatform
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class ChatTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) = compose.setContent { LiteMaterialTheme { Column { content() } } }

    @Test
    fun sendIsOffUntilThereIsText() {
        val state = TextFieldState()
        var sent = ""
        show { LitePromptInput(state, { sent = state.text.toString() }) }
        compose.onNodeWithContentDescription("Send").assertIsNotEnabled()
        compose.onNodeWithContentDescription("Message").performTextInput("Hello")
        compose.onNodeWithContentDescription("Send").assertIsEnabled().performClick()
        assertEquals("Hello", sent)
        // The app clears the text, so a message that could not be sent is not lost.
        assertEquals("Hello", state.text.toString())
    }

    @Test
    fun sendTurnsIntoStopWhileWriting() {
        var stopped = false
        show { LitePromptInput(TextFieldState("Next"), {}, writing = true, onStop = { stopped = true }) }
        compose.onNodeWithContentDescription("Send").assertDoesNotExist()
        compose.onNodeWithContentDescription("Stop").performClick()
        assertTrue(stopped)
    }

    @Test
    fun reasoningClosesWhenDoneUnlessItWasOpened() {
        var status by mutableStateOf(LiteReasoningStatus.Thinking)
        show {
            LiteReasoning(status, seconds = 8, initiallyOpen = true) { Text("Compare the plans") }
            LiteReasoning(status, seconds = 9) { Text("Look at the dates") }
        }
        compose.onNodeWithText("Compare the plans").assertIsDisplayed()
        compose.onAllNodesWithText("Thinking")[1].performClick()
        compose.onNodeWithText("Look at the dates").assertIsDisplayed()
        status = LiteReasoningStatus.Done
        compose.waitForIdle()
        compose.onNodeWithText("Thought for 8 seconds").assertIsDisplayed()
        compose.onNodeWithText("Compare the plans").assertDoesNotExist()
        compose.onNodeWithText("Look at the dates").assertIsDisplayed()
    }

    @Test
    fun aToolCallShowsItsDataOnlyWhenOpened() {
        var retried = false
        show {
            LiteToolCall("Search files", status = LiteToolCallStatus.Error, details = "No access", input = "{ q: 1 }", onRetry = { retried = true })
        }
        compose.onNodeWithText("{ q: 1 }").assertDoesNotExist()
        compose.onNodeWithText("Try again").performClick()
        assertTrue(retried)
        compose.onNodeWithText("{ q: 1 }").assertDoesNotExist()
        compose.onNodeWithText("Search files").performClick()
        compose.onNodeWithText("{ q: 1 }").assertIsDisplayed()
    }

    @Test
    fun approvalSaysHowFarTheYesGoes() {
        val answers = mutableListOf<String>()
        var status by mutableStateOf(LiteApprovalStatus.Waiting)
        show { LiteApproval("Send this email?", { answers += it.name }, { answers += "No" }, status = status, result = "Allowed once, at 9:41") }
        for (label in listOf("Allow once", "Always allow", "Do not allow")) {
            compose.onNodeWithText(label).assertTouchHeightIsEqualTo(LitePlatform.SizeTarget).performClick()
        }
        assertEquals(listOf("Once", "Always", "No"), answers)
        status = LiteApprovalStatus.Approved
        compose.onNodeWithText("Allow once").assertDoesNotExist()
        compose.onNodeWithText("Allowed once, at 9:41").assertExists()
    }

    @Test
    fun aQuestionSendsItsAnswersInTheirOwnOrder() {
        var sent = listOf<String>()
        show { LiteClarifyingQuestion("Which days?", listOf("Monday", "Tuesday", "Friday"), { sent = it }, multiple = true) }
        compose.onNodeWithText("Send").assertIsNotEnabled()
        compose.onNodeWithText("Friday").performClick()
        compose.onNodeWithText("Monday").performClick()
        compose.onNodeWithText("Send").performClick()
        assertEquals(listOf("Monday", "Friday"), sent)
        compose.onNodeWithText("Monday, Friday").assertExists()
        compose.onNodeWithText("Tuesday").assertDoesNotExist()
    }

    @Test
    fun aSingleAnswerReplacesTheOneBefore() {
        show { LiteClarifyingQuestion("Which size?", listOf("Small", "Large"), {}) }
        compose.onNodeWithText("Small").performClick().assertIsSelected()
        compose.onNodeWithText("Large").performClick().assertIsSelected()
    }

    @Test
    fun aRatingTurnsOffWithASecondTap() {
        var rating by mutableStateOf<LiteMessageRating?>(null)
        show { LiteMessageActions("Hi", rating = rating, onRatingChange = { rating = it }) }
        compose.onNodeWithContentDescription("Good reply").performClick()
        assertEquals(LiteMessageRating.Good, rating)
        compose.onNodeWithContentDescription("Good reply").performClick()
        assertEquals(null, rating)
    }

    @Test
    fun versionsStopAtBothEnds() {
        var index by mutableStateOf(0)
        show { LiteBranchSwitcher(index, 2, { index = it }) }
        compose.onNodeWithContentDescription("Previous version").assertIsNotEnabled()
        compose.onNodeWithContentDescription("Next version").performClick()
        compose.onNodeWithText("2 of 2").assertExists()
        compose.onNodeWithContentDescription("Next version").assertIsNotEnabled()
    }

    @Test
    fun theModelSheetPicksAModel() {
        var picked by mutableStateOf("fast")
        show { LiteModelPicker(listOf(LiteModel("fast", "Fast", "Quick answers"), LiteModel("deep", "Deep", "Hard problems")), picked, { picked = it }) }
        compose.onNodeWithContentDescription("Model, Fast").performClick()
        compose.onNodeWithText("Deep").performClick()
        compose.waitForIdle()
        assertEquals("deep", picked)
        compose.onNodeWithContentDescription("Model, Deep").assertExists()
    }

    @Test
    fun aFailedFileCanBeRemovedOrTriedAgain() {
        val taps = mutableListOf<String>()
        show { LiteAttachment("brief.pdf", status = LiteAttachmentStatus.Error, onRetry = { taps += "retry" }, onRemove = { taps += "remove" }) }
        compose.onNodeWithContentDescription("Try again").performClick()
        compose.onNodeWithContentDescription("Remove brief.pdf").performClick()
        assertEquals(listOf("retry", "remove"), taps)
    }

    @Test
    fun aConversationFollowsUntilPeopleScrollUp() {
        val messages = mutableStateListOf<Pair<Int, String>>()
        repeat(20) { messages += it to "Message $it\nwith\nthree lines" }
        val state = LazyListState()
        show {
            LiteConversation(messages, { it.first }, { it.first % 2 == 0 }, Modifier.fillMaxWidth().height(400.dp), state) { Text(it.second) }
        }
        compose.waitForIdle()
        assertFalse("starts at the end", state.canScrollForward)
        messages[19] = 19 to "A long reply\n".repeat(60)
        compose.waitForIdle()
        assertFalse("follows a growing reply", state.canScrollForward)
        compose.onNodeWithContentDescription("Conversation").performTouchInput { swipeDown() }
        compose.waitForIdle()
        assertTrue(state.canScrollForward)
        messages[19] = 19 to "A long reply\n".repeat(80)
        compose.waitForIdle()
        assertTrue("stays where people read", state.canScrollForward)
        compose.onNodeWithContentDescription("Jump to latest").performClick()
        compose.waitForIdle()
        assertFalse(state.canScrollForward)
    }

    @Test
    fun aNewQuestionGoesToTheTop() {
        val messages = mutableStateListOf(0 to "First", 1 to "Reply\n".repeat(40))
        val state = LazyListState()
        show {
            LiteConversation(messages, { it.first }, { it.first % 2 == 0 }, Modifier.fillMaxWidth().height(400.dp), state) { Text(it.second) }
        }
        messages += 2 to "Second"
        compose.waitForIdle()
        assertEquals(1, state.firstVisibleItemIndex)
        compose.onNodeWithText("Second").assertIsDisplayed()
        compose.onNodeWithText("Reply", substring = true).assertIsNotDisplayed()
    }

    @Test
    fun conversationsAreGroupedByDate() {
        val noon = Calendar.getInstance().apply { set(2026, Calendar.MARCH, 20, 12, 0, 0) }.timeInMillis
        val day = 86_400_000L
        val items = listOf(40, 3, 0, 1, 7).map { LiteConversationItem("$it", "Chat $it", noon - it * day) }
        val groups = groupByDate(items, noon, LiteChatLabels())
        assertEquals(listOf("Today", "Yesterday", "Last 7 days", "February 2026"), groups.map { it.first })
        assertEquals(listOf("3", "7"), groups[2].second.map { it.id })
    }

    @Test
    fun aTurnIsAQuestionWithItsReplies() {
        assertEquals(listOf(listOf("a"), listOf("q1", "b", "c"), listOf("q2")), turns(listOf("a", "q1", "b", "c", "q2")) { it.startsWith("q") })
    }

    @Test
    fun amountsAreShort() {
        assertEquals(listOf("900", "64k", "1.2M"), listOf(900L, 64_000L, 1_200_000L).map(::shortCount))
        assertEquals(1f, contextFraction(300, 200))
        assertEquals(0f, contextFraction(1, 0))
        assertEquals("example.com/plans", LiteSource("Plans", "https://www.example.com/plans/").address)
    }
}
