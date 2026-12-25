package liteds.components

import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.painter.ColorPainter
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.unit.dp
import kotlin.math.abs
import kotlin.math.sin
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters

/** Draws the data and collaboration components in Light and Dark to build/gallery, to look at. */
@RunWith(ParameterizedRobolectricTestRunner::class)
class DataGalleryTest(private val dark: Boolean) {
    @get:Rule
    val compose = createComposeRule()

    private fun draw(name: String, tap: String? = null, content: @Composable ColumnScope.() -> Unit) = compose.drawToGallery(name, dark, tap, content)

    @Test
    fun timeline() = draw("data-timeline") {
        LiteTimeline(
            listOf(
                LiteTimelineItem("Order placed", "Mon 9:12", "We sent the receipt by email."),
                LiteTimelineItem("On its way", "Tue 8:05", "The driver is 4 stops away.", LiteTimelineState.Current),
                LiteTimelineItem("Delivered", "Tue 14:00", state = LiteTimelineState.Upcoming),
            ),
        )
        LiteTimeline(
            listOf(
                LiteTimelineItem("Two people and an idea", "2021", "The first version was a spreadsheet.", icon = ChatIcons.Sparkle),
                LiteTimelineItem("First 1,000 customers", "2023", "The team grew to twelve.", icon = DataIcons.Heart, tone = LiteDataTone.Green),
                LiteTimelineItem("New office in Bandung", "2025", icon = DataIcons.Tag, tone = LiteDataTone.Amber),
            ),
        )
    }

    @Test
    fun lists() = draw("data-lists") {
        LiteSortableList(
            listOf(LiteSortableItem("a", "Read the brief", "10 minutes"), LiteSortableItem("b", "Sketch three ideas", "1 hour"), LiteSortableItem("c", "Send the notes", fixed = true)), {},
        )
        LiteKeyValueList(
            listOf(
                LiteKeyValue("Order number", "10482", "10482"), LiteKeyValue("Placed", "24 December 2026"),
                LiteKeyValue("Paid with", "Visa ending in 4242"), LiteKeyValue("Note for the driver"),
            ),
        )
        LiteKeyValueList(
            listOf(LiteKeyValue("Region", "Singapore"), LiteKeyValue("Memory", "16 GB"), LiteKeyValue("Address", "203.0.113.24", "203.0.113.24"), LiteKeyValue("System", "Ubuntu 26.04")),
            layout = LiteKeyValueLayout.Grid,
        )
    }

    @Test
    fun pictures() = draw("data-pictures") {
        LiteCarousel(5, "Places to stay", slideWidth = 240.dp) {
            ChatCard {
                Box(Modifier.fillMaxWidth().height(100.dp).background(LiteTheme.colors.primarySubtle))
                Body("Lake house", Modifier.padding(LiteSpace.S3))
            }
        }
        LiteImageCompare(
            { Box(Modifier.fillMaxSize().background(LitePrimitives.Amber400)) }, { Box(Modifier.fillMaxSize().background(LitePrimitives.Blue900)) },
            Modifier.fillMaxWidth().height(180.dp), 0.4f,
        )
        LiteRollingNumber("$1,284.50")
    }

    @Test
    fun ranks() = draw("data-ranks") {
        LiteLeaderboard(People.mapIndexed { i, person -> LiteLeaderboardEntry(person, 1280.0 - i * 85, 2 - i, i == 3) }, unit = "pts")
        Line()
        LiteLeaderboard(listOf("Bandung" to 84.0, "Jakarta" to 71.0, "Medan" to 46.0).map { LiteLeaderboardEntry(LitePerson(it.first, it.first), it.second) }, bars = true)
    }

    @Test
    fun plans() = draw("data-plans") {
        LiteComparisonTable(
            listOf(LiteComparisonColumn("Free", "$0"), LiteComparisonColumn("Team", "$12 a month", true, "Popular"), LiteComparisonColumn("Company", "$28 a month")),
            listOf(
                LiteComparisonGroup(
                    listOf(
                        LiteComparisonRow("Projects", listOf("3", "No limit", "No limit")),
                        LiteComparisonRow("Storage", listOf("2 GB", "100 GB", "1 TB"), "For each person"),
                        LiteComparisonRow("Guests", listOf("no", "yes", "yes")),
                    ),
                    "Work",
                ),
                LiteComparisonGroup(listOf(LiteComparisonRow("Single sign-on", listOf("no", "no", "yes"))), "Safety"),
            ),
            "Compare the plans",
        )
        LiteOrgChart(
            LiteOrgPerson(
                LitePerson("r", "Ratna Dewanti", "Chief executive"),
                listOf(LiteOrgPerson(People[2], listOf(LiteOrgPerson(People[0]))), LiteOrgPerson(People[1], listOf(LiteOrgPerson(People[3]))), LiteOrgPerson(People[4])),
            ),
        )
    }

    @Test
    fun json() = draw("data-json") {
        LiteJsonViewer("""{"id":10482,"status":"paid","gift":false,"note":null,"customer":{"name":"Ayu Pratama","tags":["newsletter","returning"]},"items":[{"sku":"LAMP-01","price":39}],"discounts":[]}""", title = "order.json")
        LiteJsonViewer("{ not json", title = "broken.json")
    }

    @Test
    fun media() = draw("data-media") {
        val state = rememberLiteMediaState(Uri.EMPTY, 74f)
        LaunchedEffect(Unit) { state.seekTo(28f) }
        LiteAudioPlayer(state, "A slow morning", details = "Lite sessions, part 4", peaks = List(48) { 0.3f + 0.7f * abs(kotlin.math.sin(it * 0.9f)) })
        LiteAudioPlayer(state, "Voice message from Budi")
        LiteVideoPlayer(state, "Slow colors", poster = ColorPainter(LitePrimitives.Cyan700))
    }

    @Test
    fun calendarMonth() = draw("data-calendar") { LiteEventCalendar(Events, initialDay = LiteDay(2026, 12, 16), today = LiteDay(2026, 12, 16)) }

    @Test
    fun calendarWeek() = draw("data-calendar-week") {
        LiteEventCalendar(Events, initialView = LiteCalendarView.Week, initialDay = LiteDay(2026, 12, 16), today = LiteDay(2026, 12, 16))
    }

    @Test
    fun gantt() = draw("data-gantt") {
        val day = LiteDay(2026, 12, 7)
        LiteGantt(
            listOf(
                LiteGanttTask("a", "Talk to customers", day, day + 4, 1f, tone = LiteDataTone.Green),
                LiteGanttTask("b", "Write the brief", day + 7, day + 8, 1f, listOf("a"), LiteDataTone.Green),
                LiteGanttTask("c", "Design the pages", day + 9, day + 15, 0.4f, listOf("b")),
                LiteGanttTask("d", "Test", day + 15, day + 18, 0f, listOf("c"), LiteDataTone.Amber),
                LiteGanttTask("e", "Launch", day + 21, day + 21, 0f, listOf("d"), LiteDataTone.Red, true),
            ),
            today = LiteDay(2026, 12, 16), onTaskChange = {},
        )
    }

    @Test
    fun kanban() = draw("data-kanban") {
        LiteKanban(
            listOf(
                LiteKanbanColumn(
                    "todo", "To do",
                    listOf(
                        LiteKanbanCard("1", "Write the FAQ", label = "Content", person = People[1], note = "18 Dec"),
                        LiteKanbanCard("2", "Choose photos for the home page", "Six are enough.", "Design", LiteDataTone.Blue, People[0], "21 Dec"),
                    ),
                ),
                LiteKanbanColumn("doing", "In progress", listOf(LiteKanbanCard("3", "New header"), LiteKanbanCard("4", "Faster search")), LiteDataTone.Blue, 1),
                LiteKanbanColumn("done", "Done", emptyList(), LiteDataTone.Green),
            ),
            { _, _, _ -> }, columnWidth = 250.dp, onAdd = {},
        )
    }

    @Test
    fun files() = draw("data-files") { Files() }

    @Test
    fun filesGrid() = draw("data-files-grid", tap = "Show as a grid") { Files() }

    @Composable
    private fun Files() = LiteFileManager(
        listOf(
            LiteFile("1", "Brand", LiteFileKind.Folder, changed = "Today"),
            LiteFile("2", "Launch plan.txt", LiteFileKind.Document, size = 18_400, changed = "Today"),
            LiteFile("3", "Budget 2027.pdf", LiteFileKind.Pdf, size = 412_000, changed = "Yesterday"),
            LiteFile("4", "Teaser.mp4", LiteFileKind.Video, size = 48_600_000, changed = "12 Dec"),
            LiteFile("5", "Old site.zip", LiteFileKind.Archive, size = 126_000_000, changed = "3 Nov"),
            LiteFile("6", "Mark.png", LiteFileKind.Image, "1", 84_000),
        ),
        LiteFileActions({}, { _, _ -> }, {}, { _, _ -> }, { _, _ -> }),
    )

    @Test
    fun grid() = draw("data-grid") {
        val row = { id: String, name: String, kind: String, stock: String, online: String -> LiteGridRow(id, mapOf("name" to name, "kind" to kind, "stock" to stock, "online" to online)) }
        LiteEditableGrid(
            listOf(
                LiteGridColumn("name", "Product", 130.dp), LiteGridColumn("kind", "Kind", 100.dp),
                LiteGridColumn("stock", "In stock", 90.dp, LiteGridKind.Number), LiteGridColumn("online", "Online", 72.dp, LiteGridKind.Check),
            ),
            listOf(row("1", "Desk lamp", "Lighting", "24", "true"), row("2", "Oak shelf", "Storage", "6", "true"), row("3", "Wool rug", "Textile", "0", "false")),
            "Products", { _, _, _ -> }, onAddRow = {},
        )
        LiteSwipeDeck(listOf("🍲 Chicken soto", "🥗 Gado-gado", "🍢 Satay"), { it }, "Skip", "Cook it", { _, _ -> }, onUndo = {}, height = 260.dp) {
            Text(it, Modifier.align(Alignment.Center), style = MaterialTheme.typography.titleLarge)
        }
    }

    @Test
    fun comments() = draw("collab-comments") {
        LiteCommentThread(
            listOf(
                LiteComment("1", People[0], "@Budi Santoso is this date safe? Testing ends on the 15th.", "2 hours ago", reactions = listOf(LiteReaction("👀", 1))),
                LiteComment("2", People[1], "Yes, there are three free days after the tests.", "1 hour ago", reactions = listOf(LiteReaction("👍", 2, true))),
                LiteComment("3", People[3], "I can start a day earlier if that helps.", "20 minutes ago", isEdited = true, isMine = true),
            ),
            LiteCommentActions({}, { _, _ -> }, {}, { _, _ -> }, {}), me = People[3], quote = "We will launch on 18 January.",
        )
    }

    @Test
    fun activity() = draw("collab-activity") {
        LiteActivityFeed(
            listOf(
                LiteFeedItem("1", People[0], "commented on", "Launch plan", "9:41 AM", "Today", "Is this date safe?", ChatIcons.Sparkle, LiteDataTone.Blue, true),
                LiteFeedItem("2", People[1], "finished", "Price page", "9:05 AM", "Today", icon = CheckIcon, tone = LiteDataTone.Green),
                LiteFeedItem("3", People[2], "added 3 files to", "Brand", "5:12 PM", "Yesterday"),
            ),
            onOpen = {},
        )
        LitePresenceBar(People.mapIndexed { i, person -> LitePresence(person, i == 2) }, onFollow = {})
        LiteLiveCursors(
            listOf(LiteLiveCursor("a", "Ayu Pratama", 0.1f, 0.2f, "Can we make this bigger?"), LiteLiveCursor("b", "Budi Santoso", 0.6f, 0.5f)),
            Modifier.fillMaxWidth().height(180.dp).background(LiteTheme.colors.surface),
        ) {}
    }

    @Test
    fun presence() = draw("collab-presence", tap = "5 people here") { LitePresenceBar(People.map { LitePresence(it) }, followed = "Budi Santoso", onFollow = {}) }

    @Test
    fun versions() = draw("collab-versions") {
        LiteVersionHistory(
            listOf(
                LiteVersion("1", "9:41 AM", listOf(People[0], People[1]), "Today", summary = "Changed the launch date"),
                LiteVersion("2", "5:30 PM", listOf(People[2]), "Yesterday", "Sent to the client"),
                LiteVersion("3", "10:02 AM", listOf(People[0]), "Monday", summary = "New budget"),
            ),
            "2", {}, onRestore = {},
        )
    }

    private companion object {
        val People = listOf("Ayu Pratama" to "Design", "Budi Santoso" to "Engineering", "Citra Lestari" to "Product", "Dewi Anggraini" to "Engineering", "Eko Wijaya" to "Support")
            .map { LitePerson(it.first, it.first, it.second) }
        val Events = listOf(
            LiteCalendarEvent("1", "Team standup", LiteDay(2026, 12, 14), 9 * 60, 9 * 60 + 30),
            LiteCalendarEvent("2", "Design review", LiteDay(2026, 12, 16), 10 * 60, 11 * 60 + 30, tone = LiteDataTone.Green, place = "Room 2"),
            LiteCalendarEvent("3", "Call with the client", LiteDay(2026, 12, 16), 11 * 60, 12 * 60, tone = LiteDataTone.Amber, place = "Online"),
            LiteCalendarEvent("4", "Lunch with Citra", LiteDay(2026, 12, 16), 13 * 60, 14 * 60, tone = LiteDataTone.Cyan),
            LiteCalendarEvent("5", "Workshop", LiteDay(2026, 12, 17), lastDay = LiteDay(2026, 12, 18), tone = LiteDataTone.Green),
            LiteCalendarEvent("6", "Launch day", LiteDay(2026, 12, 22), tone = LiteDataTone.Red),
        )

        @JvmStatic
        @Parameters(name = "dark={0}")
        fun themes() = listOf(false, true)
    }
}
