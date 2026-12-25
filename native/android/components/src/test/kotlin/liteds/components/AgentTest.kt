package liteds.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class AgentTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) = compose.setContent { LiteMaterialTheme { Column { content() } } }

    @Test
    fun timesAreShort() {
        assertEquals("850ms", formatDuration(850))
        assertEquals("4.2s", formatDuration(4_200))
        assertEquals("4s", formatDuration(4_000))
        assertEquals("1m", formatDuration(59_990))
        assertEquals("1m 12s", formatDuration(72_000))
        assertEquals("1:15", formatClock(75f))
        assertEquals("1:01:15", formatClock(3675f))
    }

    @Test
    fun axisStepsAreRound() {
        assertEquals(listOf(0L, 2000L, 4000L, 6000L), ticks(7_300))
        assertEquals(listOf(0L), ticks(1))
    }

    @Test
    fun diffKeepsEqualLinesAndMarksTheChangedPart() {
        val lines = diffLines("a\nconst x = 1;\nc\n", "a\nconst x = 22;\nc\nd\n")
        assertEquals(listOf(DiffKind.Same, DiffKind.Remove, DiffKind.Add, DiffKind.Same, DiffKind.Add), lines.map { it.kind })
        assertEquals("1", lines[1].text.substring(lines[1].mark!!))
        assertEquals("22", lines[2].text.substring(lines[2].mark!!))
        assertEquals(4, lines.last().new)
        assertNull(lines.last().old)
    }

    @Test
    fun diffFoldsLongRunsWithoutChanges() {
        val before = (1..20).joinToString("\n")
        val parts = foldLines(diffLines(before, "$before\nnew"), 3)
        assertEquals(listOf(true, false), parts.map { it.hidden })
        assertEquals(17, parts[0].lines.size)
    }

    @Test
    fun diffPairsRemovedAndAddedLines() {
        val rows = pairLines(diffLines("one\ntwo\n", "three\n"))
        assertEquals(listOf("one" to "three", "two" to null), rows.map { it.first?.text to it.second?.text })
    }

    @Test
    fun ansiColorsAreRead() {
        val parts = ansiParts("\u001B[32mok\u001B[0m then \u001B[1;91mbad\u001B[2K")
        assertEquals(listOf(AnsiPart("ok", 32, false, false), AnsiPart(" then ", 0, false, false), AnsiPart("bad", 31, true, false)), parts)
        assertEquals("ok then", plainText("\u001B[32mok\u001B[0m then"))
    }

    @Test
    fun stackTracesOfTheJvmAreRead() {
        val error = parseStack(
            """
            java.lang.IllegalStateException: The cart is empty
                at com.shop.Cart.total(Cart.kt:42)
                at java.base/java.util.ArrayList.forEach(ArrayList.java:1596)
                at android.os.Looper.loop(Looper.java:317)
            Caused by: java.io.IOException: closed
            """.trimIndent(),
        )
        assertEquals("IllegalStateException", error.name)
        assertEquals("The cart is empty", error.message)
        assertEquals(LiteStackFrame("com.shop.Cart.total", "Cart.kt", 42), error.frames[0])
        assertEquals(listOf(false, true, true), error.frames.map { it.isFromLibrary() })
    }

    @Test
    fun stackTracesOfJavaScriptAreRead() {
        val error = parseStack("TypeError: x is undefined\n    at total (/app/cart.ts:12:7)\n    at /app/node_modules/react/index.js:9:1\nrun@/app/a.js:3:4")
        assertEquals("TypeError", error.name)
        assertEquals("/app/cart.ts:12:7", error.frames[0].place)
        assertNull(error.frames[1].name)
        assertTrue(error.frames[1].isFromLibrary())
        assertEquals(LiteStackFrame("run", "/app/a.js", 3, 4), error.frames[2])
    }

    @Test
    fun workflowGoesFromFirstToLastEvenWithALoop() {
        val steps = listOf("a", "b", "c", "d").map { LiteWorkflowStep(it, it) }
        val links = listOf(LiteWorkflowLink("a", "b"), LiteWorkflowLink("a", "c"), LiteWorkflowLink("b", "d"), LiteWorkflowLink("c", "d"))
        val spots = workflowLayout(steps, links, down = true)
        assertEquals(Offset(0f, 0f), spots["a"])
        assertEquals(Offset(0f, 240f), spots["d"])
        assertEquals(spots["b"]!!.y, spots["c"]!!.y)
        assertEquals(4, workflowLayout(steps, links + LiteWorkflowLink("d", "a"), down = false).size)
    }

    @Test
    fun wordsLightUpAsTheyAreSaid() {
        val segment = LiteTranscriptSegment("1", "Maya", 10f, 12f, "Hello there you")
        assertEquals(0, saidLetters(segment, 10f))
        assertEquals(6, saidLetters(segment, 10.1f))
        assertEquals(15, saidLetters(segment, 12f))
    }

    @Test
    fun planStarts() {
        var started = false
        show { LitePlan("Move the shop", listOf(LitePlanStep("1", "Copy the data")), onStart = { started = true }) }
        compose.onNodeWithText("Start").performClick()
        assertTrue(started)
    }

    @Test
    fun checkpointAsksFirst() {
        var restored = false
        show { LiteCheckpoint("Before the redesign", onRestore = { restored = true }) }
        compose.onNodeWithText("Restore").performClick()
        assertFalse(restored)
        compose.onNodeWithText("Go back").performClick()
        assertTrue(restored)
    }

    @Test
    fun queueMovesWithoutDragging() {
        var items by mutableStateOf(listOf(LiteQueueItem("a", "First"), LiteQueueItem("b", "Second")))
        show { LiteQueue(items, { items = it }) }
        val row = compose.onNodeWithText("First")
        val action = row.fetchSemanticsNode().config[SemanticsActions.CustomActions].first { it.label == "Move down" }
        compose.runOnUiThread { action.action() }
        assertEquals(listOf("b", "a"), items.map { it.id })
    }

    @Test
    fun agentsCloseAndSayTheirState() {
        var chosen = ""
        show {
            LiteSubagentTree(
                listOf(LiteAgentNode("lead", "Lead", LiteWorkStatus.Running, children = listOf(LiteAgentNode("research", "Research", LiteWorkStatus.Done)))),
                onSelect = { chosen = it },
            )
        }
        compose.onNodeWithText("Research").assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Done")).performClick()
        assertEquals("research", chosen)
        compose.onNodeWithText("Lead").performSemanticsAction(SemanticsActions.Collapse)
        compose.onNodeWithText("Research").assertDoesNotExist()
    }

    @Test
    fun timelineOpensDetails() {
        show { LiteRunTimeline(listOf(LiteRunSpan("1", "Search", 0, 1200, details = "3 results"))) }
        compose.onNodeWithText("3 results").assertDoesNotExist()
        compose.onNodeWithText("Search").performClick()
        compose.onNodeWithText("3 results").assertIsDisplayed()
    }

    @Test
    fun diffIsAccepted() {
        var status by mutableStateOf(LiteDiffStatus.Waiting)
        show { LiteDiffViewer("cart.kt", "a\n", "b\n", status = status, onAccept = { status = LiteDiffStatus.Accepted }) }
        compose.onNodeWithContentDescription("Added: b").assertExists()
        compose.onNodeWithText("Accept").performClick()
        compose.onNodeWithText("Accepted").assertIsDisplayed()
    }

    @Test
    fun terminalSaysHowItEnded() {
        show { LiteTerminal(listOf(LiteTerminalEntry("1", "npm test", "\u001B[31m1 failed\u001B[0m", exitCode = 1))) }
        compose.onNodeWithText("Stopped with exit code 1").assertIsDisplayed()
        compose.onNodeWithText("1 failed", substring = true).assertIsDisplayed()
    }

    @Test
    fun libraryCallsAreFolded() {
        var opened = ""
        show {
            LiteStackTrace("Error: no\n at a (/app/a.ts:1:2)\n at b (node:internal/x:3:4)", onOpen = { opened = it.file })
        }
        compose.onNodeWithText("node:internal/x:3:4").assertDoesNotExist()
        compose.onNodeWithText("1 library call").performClick()
        compose.onNodeWithText("node:internal/x:3:4").assertIsDisplayed()
        compose.onNodeWithText("/app/a.ts:1:2").performClick()
        assertEquals("/app/a.ts", opened)
    }

    @Test
    fun firstFailedTestIsOpen() {
        val tests = listOf(
            LiteTestCase("1", "adds", LiteTestStatus.Passed, 12),
            LiteTestCase("2", "removes", LiteTestStatus.Failed, 30, "Expected 1, got 2"),
        )
        show { LiteTestResults(listOf(LiteTestSuite("cart.test", tests))) }
        compose.onNodeWithText("1 of 2 tests failed").assertIsDisplayed()
        compose.onNodeWithText("Expected 1, got 2").assertIsDisplayed()
        compose.onNodeWithText("Passed 1").performClick()
        compose.onNodeWithText("removes").assertDoesNotExist()
    }

    @Test
    fun artifactSwitchesToItsCode() {
        show { LiteArtifactPanel("Landing page", Modifier.height(400.dp), code = "<h1>Hi</h1>") { Text("Hi") } }
        compose.onNodeWithText("Hi").assertIsDisplayed()
        compose.onNodeWithText("Code").performClick()
        compose.onNodeWithText("<h1>Hi</h1>").assertIsDisplayed()
    }

    @Test
    fun webPreviewSaysThatItFailed() {
        show { LiteWebPreview("Shop", Modifier.height(400.dp), url = "http://localhost:3000", status = LiteWebPreviewStatus.Error) }
        compose.onNodeWithText("The page did not load").assertIsDisplayed()
        compose.onNodeWithContentDescription("Address").assertIsDisplayed()
    }

    @Test
    fun voiceInputGoesFromStartToFinish() {
        var status by mutableStateOf(LiteVoiceInputStatus.Idle)
        show {
            LiteVoiceInput(status, { status = LiteVoiceInputStatus.Listening }, { status = LiteVoiceInputStatus.Idle }, { status = LiteVoiceInputStatus.Processing })
        }
        compose.onNodeWithContentDescription("Start talking").performClick()
        compose.onNodeWithContentDescription("Finish recording").performClick()
        compose.onNodeWithText("Writing down what you said").assertIsDisplayed()
    }

    @Test
    fun orbSaysItsState() {
        show { LiteVoiceOrb(LiteVoiceOrbStatus.Speaking, level = 0.5f) }
        compose.onNodeWithContentDescription("Speaking").assertExists()
    }

    @Test
    fun transcriptPlaysFromALine() {
        var from = -1f
        val lines = listOf(LiteTranscriptSegment("1", "Maya", 0f, 2f, "Shall we start?"), LiteTranscriptSegment("2", "Tom", 65f, 67f, "Yes, let’s go."))
        show { LiteTranscript(lines, time = 1f, onSeek = { from = it }) }
        compose.onNodeWithText("Shall we start?").assertIsSelected()
        compose.onNodeWithText("Yes, let’s go.").performClick()
        assertEquals(65f, from)
    }

    @Test
    fun imagesAreChosenAndRetried() {
        var chosen = ""
        var retried = ""
        val images = listOf(
            LiteGeneratedImage("1", "A red boat"),
            LiteGeneratedImage("2", "A blue boat", status = LiteImageStatus.Error),
            LiteGeneratedImage("3", "A green boat", status = LiteImageStatus.Creating, progress = 0.4f),
        )
        show { LiteImageGeneration(images, onSelect = { chosen = it }, onRetry = { retried = it.id }) }
        compose.onNodeWithContentDescription("Choose A red boat").performClick()
        compose.onNodeWithText("Try again").performClick()
        compose.onNodeWithText("Creating 40%").assertExists()
        assertEquals("1", chosen)
        assertEquals("2", retried)
    }

    @Test
    fun workflowStepsSayWhereTheyLead() {
        var chosen = ""
        show {
            LiteWorkflowCanvas(
                listOf(LiteWorkflowStep("a", "New order", status = LiteWorkStatus.Done), LiteWorkflowStep("b", "Send email", status = LiteWorkStatus.Running)),
                listOf(LiteWorkflowLink("a", "b")),
                Modifier.height(400.dp),
                onSelect = { chosen = it },
            )
        }
        compose.onNodeWithText("New order").assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Done, leads to Send email")).performClick()
        assertEquals("a", chosen)
    }
}
