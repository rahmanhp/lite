package liteds.components

import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.painter.BitmapPainter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipe
import androidx.compose.ui.unit.dp
import java.util.Calendar
import java.util.Date
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteSpace
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters

/** Hills under a sky, so the pictures need no file. */
internal fun hills(sky: Color, ground: Color, width: Int = 320, height: Int = 200): ImageBitmap = ImageBitmap(width, height).also {
    val canvas = Canvas(it)
    val paint = Paint()
    paint.color = sky
    canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), paint)
    paint.color = ground
    canvas.drawCircle(Offset(width * 0.3f, height * 1.4f), height * 0.8f, paint)
    canvas.drawCircle(Offset(width * 0.8f, height * 1.5f), height * 0.8f, paint)
}

/** Draws the navigation, overlay and feedback components in Light and Dark to build/gallery, to look at. */
@RunWith(ParameterizedRobolectricTestRunner::class)
class NavigationGalleryTest(private val dark: Boolean) {
    @get:Rule
    val compose = createComposeRule()

    private val dawn = hills(LitePrimitives.Amber400, LitePrimitives.Green600)
    private val noon = hills(LitePrimitives.Blue600, LitePrimitives.Green600)
    private val person = LitePerson("1", "Ayu Pratama")
    private val fields = listOf(
        LiteFilterField("name", "Name"),
        LiteFilterField("status", "Status", LiteFilterFieldType.Select, listOf("open" to "Open", "done" to "Done")),
        LiteFilterField("total", "Total", LiteFilterFieldType.Number),
        LiteFilterField("due", "Due date", LiteFilterFieldType.Date),
    )

    private fun draw(name: String, tap: String? = null, content: @Composable ColumnScope.() -> Unit) = compose.drawToGallery(name, dark, tap, content)

    @Test
    fun page() = draw("nav-page") {
        LitePageHeader(
            "Website redesign", description = "New pages for the launch in March, with one design for phones and computers.", onBack = {},
            status = { LiteStatusIndicator("On track", tone = LiteDataTone.Green) },
            meta = listOf(NavIcons.Calendar to "Due 14 March", InputIcons.HandWaving to "5 people"),
            actions = {
                LiteButton({}) { Text("New task") }
                LiteButton({}, variant = LiteButtonVariant.Outlined) { Text("Share") }
            },
        )
        LiteTreeView(
            listOf(
                LiteTreeItem("src", "src", children = listOf(LiteTreeItem("app", "app", children = listOf(LiteTreeItem("page", "page.tsx"))), LiteTreeItem("ui", "components", "2", listOf(LiteTreeItem("button", "button.tsx"), LiteTreeItem("dialog", "dialog.tsx"))))),
                LiteTreeItem("readme", "README.md"),
                LiteTreeItem("old", "Archive", enabled = false),
            ),
            "button", {}, initiallyOpen = setOf("src", "ui"),
        )
    }

    @Test
    fun small() = draw("nav-small") {
        LiteDock(
            listOf(
                LiteDockItem("Home", AgentIcons.Desktop, active = true) {}, LiteDockItem("Messages", ChatIcons.FileText, badge = 3) {}, LiteDockItem("Calendar", NavIcons.Calendar) {},
                LiteDockItem("Trash", DataIcons.Trash, separated = true) {},
            ),
        )
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
            LiteStatusIndicator("Online", tone = LiteDataTone.Green, pulse = true)
            LiteStatusIndicator("Slow", tone = LiteDataTone.Amber)
            LiteStatusIndicator("Down", tone = LiteDataTone.Red)
            LiteStatusIndicator("Away")
            LiteStatusIndicator("Small", tone = LiteDataTone.Blue, small = true)
        }
        LiteUsageMeter("Storage", 48.0, 100.0, parts = listOf(LiteUsagePart("Photos", 28.0), LiteUsagePart("Files", 14.0), LiteUsagePart("Mail", 6.0)), format = { "${it.toInt()} GB" }, note = "Starts again on 1 January")
        LiteUsageMeter("Messages", 870.0, 1000.0)
        LiteUsageMeter("Seats", 6.0, 5.0) { LiteButton({}, variant = LiteButtonVariant.Tonal) { Text("Upgrade") } }
        LiteCountdown(System.currentTimeMillis() + 187_509_500)
        LiteCountdown(System.currentTimeMillis() + 599_500, units = listOf(LiteCountdownUnit.Minutes, LiteCountdownUnit.Seconds), inline = true)
        LiteCountdown(0)
        LiteScrollProgress({ 0.4f })
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
            LiteScrollToTop({ 0.4f }, {})
            LiteThemeToggle(if (dark) LiteThemeChoice.Dark else LiteThemeChoice.Light, {})
            LiteThemePicker(LiteThemeChoice.System, {})
        }
        LiteThemePicker(LiteThemeChoice.Light, {}, Modifier.fillMaxWidth(), showLabels = true)
    }

    private val actions = listOf(LiteAction("New note", AgentIcons.Pencil) {}, LiteAction("Upload a photo", ChatIcons.Image) {}, LiteAction("Record audio", AgentIcons.Microphone) {})

    @Test
    fun actions() = draw("nav-actions") {
        LiteSpeedDial(actions, "Create", Modifier.align(Alignment.End), initiallyOpen = true)
        LiteSpeedDial(actions, "Create", side = LiteSpeedDialSide.End, small = true, initiallyOpen = true)
        LiteActionBar(2, {}, listOf(LiteAction("Archive", NavIcons.Folder) {}, LiteAction("Download", AgentIcons.Download) {}, LiteAction("Delete", DataIcons.Trash, LiteDataTone.Red) {}))
        LiteHoldToConfirm("Hold to delete", {}, icon = DataIcons.Trash)
        LiteHoldToConfirm("Hold to publish", {}, danger = false)
        LiteHoldToConfirm("Hold to delete", {}, enabled = false)
        LiteSwipeToConfirm("Swipe to pay $24.00", { true })
        LiteSwipeToConfirm("Add a card first", { true }, enabled = false)
        Spacer(Modifier.height(LiteSpace.S10))
        LiteFloatingToolbar(
            Rect(60f, 0f, 160f, 20f),
            listOf(LiteTool("Bold", InputIcons.Bold, true) {}, LiteTool("Italic", InputIcons.Italic, false) {}, LiteTool("Add link", InputIcons.Link, separated = true) {}),
        ) { Body("Select a few words in this text to see the tools.") }
    }

    private fun swipe(name: String, by: Float) = compose.drawToGallery(name, dark, content = {
        LiteSwipeRow(
            Modifier.testTag("row"),
            listOf(LiteAction("Read", ChatIcons.FileText, LiteDataTone.Blue) {}),
            listOf(LiteAction("Archive", NavIcons.Folder) {}, LiteAction("Delete", DataIcons.Trash, LiteDataTone.Red) {}),
        ) { LiteListItem({ Text("Ayu Pratama") }, supporting = { Text("The new header is ready to check") }) }
    }) {
        compose.onNodeWithTag("row").performTouchInput { down(center); moveBy(Offset(by, 0f)); moveBy(Offset(by / 10, 0f)); up() }
    }

    @Test
    fun swipeEnd() = swipe("nav-swipe-end", -350f)

    @Test
    fun swipeStart() = swipe("nav-swipe-start", 260f)

    @Test
    fun lightbox() = draw("nav-lightbox") {
        LiteLightbox(listOf(LiteLightboxPicture(BitmapPainter(dawn), "Hills at dawn", "The first light of the day."), LiteLightboxPicture(BitmapPainter(noon), "Hills at noon")), 0, {})
    }

    @Test
    fun coachmark() = draw("nav-coachmark") {
        val state = rememberLiteCoachmarkState(0)
        LiteButton({}, Modifier.liteCoachmarkTarget(state, "new")) { Text("New project") }
        LiteCoachmark(state, listOf(LiteCoachmarkStep("new", "Start here", "A project holds your files, tasks and notes in one place."), LiteCoachmarkStep("new", "Two", "Two")))
    }

    @Test
    fun notifications() = draw("nav-notifications") {
        LiteNotificationCenter(listOf(LiteNotification("1", "A", "now", unread = true)), {}, {})
        LiteNotificationList(
            listOf(
                LiteNotification("1", "Ayu Pratama left a comment", "5 min ago", "The new header looks great on phones. Can we make the logo a little smaller?", true, person),
                LiteNotification("2", "Budi Santoso invited you to Mobile app", "1 hour ago", unread = true, person = LitePerson("2", "Budi Santoso"), actions = listOf("Accept" to {}, "Decline" to {})),
                LiteNotification("3", "Citra Lestari finished Pricing page", "Yesterday", person = LitePerson("3", "Citra Lestari")),
            ),
            {}, {}, footer = { LiteButton({}, variant = LiteButtonVariant.Text) { Text("See all") } },
        )
    }

    @Test
    fun morph() = draw("nav-morph") { Morph(false) }

    @Test
    fun morphOpen() = draw("nav-morph-open") { Morph(true) }

    @Composable
    private fun Morph(open: Boolean) = LiteMorphingDialog(
        "Hills at dawn", Modifier.width(240.dp), "Dieng, Central Java", { Image(dawn, null, contentScale = ContentScale.Crop) }, initiallyOpen = open,
    ) {
        Text("Leave before four in the morning to be up there for the first light. The path is easy, but it is cold.")
        LiteButton({}) { Text("Save this place") }
    }

    @Test
    fun cropper() = draw("nav-cropper") {
        LiteImageCropper(rememberLiteImageCropperState(dawn), round = true)
        LiteImageCropper(remember { LiteImageCropperState(noon, 16f / 9).apply { zoomTo(2f) } })
    }

    @Test
    fun filters() = draw("nav-filters") {
        LiteFilterBuilder(
            fields,
            LiteFilterGroup(
                "root", items = listOf(
                    LiteFilterRule("1", "status", LiteFilterOperator.Is, "open"),
                    LiteFilterRule("2", "total", LiteFilterOperator.More, "500"),
                    LiteFilterGroup("3", false, listOf(LiteFilterRule("4", "name", LiteFilterOperator.Empty), LiteFilterRule("5", "due", LiteFilterOperator.Before, "2027-01-31"))),
                ),
            ),
            {},
        )
    }

    companion object {
        @JvmStatic
        @Parameters(name = "dark={0}")
        fun themes() = listOf(false, true)
    }
}
