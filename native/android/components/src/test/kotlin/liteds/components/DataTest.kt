package liteds.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import java.util.Locale
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class DataTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) = compose.setContent { LiteMaterialTheme { Column { content() } } }

    private fun action(name: String, label: String) {
        val actions = compose.onNodeWithText(name).fetchSemanticsNode().config[SemanticsActions.CustomActions]
        compose.runOnUiThread { actions.first { it.label == label }.action() }
        compose.waitForIdle()
    }

    @Test
    fun daysCountOverMonthsAndLeapYears() {
        assertEquals(LiteDay(1970, 1, 1), LiteDay.of(0))
        assertEquals(LiteDay(2028, 2, 29), LiteDay(2028, 2, 28) + 1)
        assertEquals(LiteDay(2027, 1, 1), LiteDay(2026, 12, 31) + 1)
        assertEquals(29, LiteDay(2028, 3, 1) - LiteDay(2028, 2, 1))
        assertEquals(LiteDay(2027, 1, 1), LiteDay(2026, 12, 25).month(1))
        // 25 December 2026 is a Friday.
        assertEquals(4, LiteDay(2026, 12, 25).weekday)
        assertEquals("Friday, December 25", LiteDay(2026, 12, 25).text("EEEEMMMMd", Locale.US))
    }

    @Test
    fun jsonKeepsOrderAndNumbers() {
        val value = readJson("""{"b": 1.50, "a": [true, null, "x\n\u0041"]}""") as JsonPart.Keys
        assertEquals(listOf("b", "a"), value.values.map { it.first })
        assertEquals(JsonPart.Word("1.50"), value.values[0].second)
        assertEquals(JsonPart.Quoted("x\nA"), (value.values[1].second as JsonPart.Items).values[2])
        for (wrong in listOf("", "{", "[1,]", "{\"a\" 1}", "nope", "1 2", "\"\\u00")) assertNull(wrong, readJson(wrong))
    }

    @Test
    fun eventsAtTheSameTimeShareTheWidth() {
        val event = { id: String, start: Int, end: Int -> LiteCalendarEvent(id, id, LiteDay(2026, 12, 16), start, end) }
        val placed = lanes(listOf(event("a", 600, 690), event("b", 660, 720), event("c", 690, 720), event("d", 780, 840)))
        assertEquals(listOf(Triple("a", 0, 2), Triple("b", 1, 2), Triple("c", 0, 2), Triple("d", 0, 1)), placed.map { Triple(it.first.id, it.second, it.third) })
    }

    @Test
    fun sortableListMovesWithActions() {
        var items by mutableStateOf(listOf("One", "Two", "Three").map { LiteSortableItem(it, it, fixed = it == "Three") })
        show { LiteSortableList(items, { items = it }) }
        action("One", "Move down")
        assertEquals(listOf("Two", "One", "Three"), items.map { it.id })
        // The last row is fixed, so nothing goes past it.
        action("One", "Move down")
        assertEquals(listOf("Two", "One", "Three"), items.map { it.id })
    }

    @Test
    fun reactionsAddAndTakeBack() {
        var reactions by mutableStateOf(listOf(LiteReaction("👍", 2), LiteReaction("🎉", 1, true)))
        show { LiteReactionBar(reactions, { reactions = it }) }
        compose.onNodeWithContentDescription("👍 2 reactions").performClick()
        assertEquals(LiteReaction("👍", 3, true), reactions.first())
        compose.onNodeWithContentDescription("🎉 1 reaction").performClick()
        assertEquals(listOf("👍"), reactions.map { it.emoji })
    }

    @Test
    fun kanbanMovesFromTheMenu() {
        var moved: Triple<String, String, Int>? = null
        show {
            LiteKanban(
                listOf(LiteKanbanColumn("a", "To do", listOf(LiteKanbanCard("1", "Card"))), LiteKanbanColumn("b", "Done", listOf(LiteKanbanCard("2", "Other")))),
                { card, column, index -> moved = Triple(card, column, index) },
            )
        }
        compose.onNodeWithContentDescription("Options for Card").performClick()
        compose.onNode(hasText("Done") and hasClickAction()).performClick()
        assertEquals(Triple("1", "b", 1), moved)
    }

    @Test
    fun kanbanMovesWithADrag() {
        var moved: Triple<String, String, Int>? = null
        show {
            LiteKanban(
                listOf(LiteKanbanColumn("a", "To do", listOf(LiteKanbanCard("1", "First"), LiteKanbanCard("2", "Second"), LiteKanbanCard("3", "Third")))),
                { card, column, index -> moved = Triple(card, column, index) },
            )
        }
        compose.onNodeWithText("First").performTouchInput {
            down(center)
            advanceEventTime(1_000)
            repeat(10) { moveBy(Offset(0f, height * 0.8f)) }
            up()
        }
        compose.waitForIdle()
        assertEquals("1", moved?.first)
        assertTrue("${moved?.third}", (moved?.third ?: 0) > 0)
    }

    @Test
    fun ganttTasksMoveWithActions() {
        var task by mutableStateOf(LiteGanttTask("a", "Design", LiteDay(2026, 12, 16), LiteDay(2026, 12, 18), 0.4f))
        show { LiteGantt(listOf(task), onTaskChange = { task = it }) }
        val said = "Design, December 16 – December 18, 40% done"
        val actions = compose.onNodeWithContentDescription(said).fetchSemanticsNode().config[SemanticsActions.CustomActions]
        compose.runOnUiThread { actions.first { it.label == "Move one day later" }.action() }
        assertEquals(LiteDay(2026, 12, 17) to LiteDay(2026, 12, 19), task.start to task.end)
    }

    @Test
    fun filesOpenAndGoBack() {
        val files = listOf(LiteFile("1", "Brand", LiteFileKind.Folder), LiteFile("2", "Mark.png", LiteFileKind.Image, "1"), LiteFile("3", "Plan.txt", LiteFileKind.Document))
        show { LiteFileManager(files, LiteFileActions()) }
        compose.onNodeWithText("Mark.png").assertDoesNotExist()
        compose.onNodeWithText("Brand").performClick()
        compose.onNodeWithText("Mark.png").assertExists()
        compose.onNodeWithText("Plan.txt").assertDoesNotExist()
        compose.onNodeWithText("All files").performClick()
        compose.onNodeWithText("Plan.txt").assertExists()
    }

    @Test
    fun gridKeepsWrongValuesOut() {
        val changes = mutableListOf<String>()
        show {
            LiteEditableGrid(
                listOf(LiteGridColumn("stock", "In stock", kind = LiteGridKind.Number, check = { if ((it.toIntOrNull() ?: -1) < 0) "Not below 0" else null }), LiteGridColumn("name", "Name")),
                listOf(LiteGridRow("1", mapOf("stock" to "4", "name" to "Lamp"))), "Products", { _, _, value -> changes += value },
            )
        }
        val stock = compose.onNodeWithContentDescription("In stock, Row 1")
        stock.performTextReplacement("-2")
        compose.onNodeWithContentDescription("Name, Row 1").performClick()
        compose.onNodeWithText("Not below 0").assertExists()
        assertEquals(emptyList<String>(), changes)
        stock.performTextReplacement("7")
        compose.onNodeWithContentDescription("Name, Row 1").performClick()
        compose.onNodeWithText("Not below 0").assertDoesNotExist()
        assertEquals(listOf("7"), changes)
    }

    @Test
    fun deckChoosesAndUndoes() {
        val chosen = mutableListOf<String>()
        show { LiteSwipeDeck(listOf("One", "Two"), { it }, "Skip", "Save", { card, right -> chosen += "$card $right" }, onUndo = { chosen += "back $it" }) { Text(it) } }
        compose.onNode(hasText("Save") and hasClickAction()).performClick()
        compose.waitForIdle()
        compose.onNodeWithText("1 left").assertExists()
        compose.onNodeWithContentDescription("Undo").performClick()
        compose.waitForIdle()
        assertEquals(listOf("One true", "back One"), chosen)
        compose.onNodeWithText("2 left").assertExists()
    }

    @Test
    fun versionsCanBeRestoredButNotTheCurrentOne() {
        var selected by mutableStateOf("1")
        var restored: String? = null
        val me = LitePerson("a", "Ayu Pratama")
        show { LiteVersionHistory(listOf(LiteVersion("1", "9:41", listOf(me)), LiteVersion("2", "8:15", listOf(me))), selected, { selected = it }, onRestore = { restored = it.id }) }
        compose.onNodeWithText("Restore this version").assertDoesNotExist()
        compose.onNodeWithText("8:15").performClick()
        compose.onNodeWithText("Restore this version").performClick()
        assertEquals("2", restored)
    }
}
