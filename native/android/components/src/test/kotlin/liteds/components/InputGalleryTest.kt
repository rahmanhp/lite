package liteds.components

import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.test.junit4.createComposeRule
import java.util.Locale
import liteds.tokens.LitePrimitives
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters

/** Draws the inputs in Light and Dark to build/gallery, to look at. */
@RunWith(ParameterizedRobolectricTestRunner::class)
class InputGalleryTest(private val dark: Boolean) {
    @get:Rule
    val compose = createComposeRule()

    private val people = listOf(LitePerson("1", "Maya Putri", "Design"), LitePerson("2", "Tom Baker", "Engineering"), LitePerson("3", "Ana Silva", "Support"))

    private fun draw(name: String, tap: String? = null, content: @Composable ColumnScope.() -> Unit) = compose.drawToGallery(name, dark, tap, content)

    @Test
    fun fields() = draw("input-fields") {
        LiteNumberInput(2.0, {}, "Guests", min = 1.0, max = 8.0, supportingText = "Up to 8 people")
        LiteCurrencyInput(1250.0, {}, "Price", "USD", locale = Locale.US)
        LitePhoneInput("+6281234567890", {}, "Phone number")
        LiteSearchInput("", {}, "Search orders")
        LiteSearchInput("Kyoto", {}, "Search orders", loading = true)
        LiteTagInput(listOf("design", "tokens", "release"), {}, "Tags", placeholder = "Add a tag")
        LiteMentionInput("Hi @Maya Putri, can you look at this?", { _, _ -> }, people, "Comment")
    }

    @Test
    fun password() = draw("input-password") {
        LitePasswordInput(
            "Kyoto2026", {}, "Password",
            rules = listOf(LitePasswordRule("At least 8 characters") { it.length >= 8 }, LitePasswordRule("A number") { p -> p.any(Char::isDigit) }, LitePasswordRule("A symbol") { p -> p.any { !it.isLetterOrDigit() } }),
        )
        LitePasswordInput("", {}, "Password", isError = true, supportingText = "Enter your password")
        LiteTimePicker(LiteTime(9, 30), {}, "Start", is24Hour = false)
        LiteCountryPicker("ID", {}, "Country")
        LiteCountryPicker(null, {}, "Country", supportingText = "Where you live")
        LitePeoplePicker(people, people.take(2), {}, "Reviewers", placeholder = "Add people")
    }

    @Test
    fun time() = draw("input-time") {
        LiteTimePickerDialog(LiteTime(9, 30), {}, {}, is24Hour = false)
    }

    @Test
    fun color() = draw("input-color") {
        LiteColorPicker(LitePrimitives.Blue600, {}, presets = listOf(LitePrimitives.Blue600, LitePrimitives.Green600, LitePrimitives.Amber400, LitePrimitives.Red600), opacity = true)
    }

    @Test
    fun emoji() = draw("input-emoji") { LiteEmojiPicker({}) }

    @Test
    fun small() = draw("input-small") {
        LiteRating(3f, onValueChange = {})
        LiteRating(4.5f)
        LiteRating(2f, onValueChange = {}, icon = LiteRatingIcon.Heart)
        LiteInlineEdit("Trip to Kyoto", { true }, "Name")
        LiteCopyField("https://example.com/i/8f2k", "Invite link")
        LiteCopyField("sk_live_1234567890", "Key", secret = true, supportingText = "Keep it to yourself")
        LiteFilterChips(onClear = {}) {
            LiteFilterChipMenu("Status", listOf("Open", "Paid"), setOf(1), {})
            LiteFilterChipMenu("Date", listOf("Today", "This week"), setOf(), {})
        }
        LiteSplitButton({}, { }) { Text("Save") }
        LiteSplitButton({}, { }, variant = LiteButtonVariant.Outlined) { Text("Export") }
        LiteSignaturePad({})
    }

    @Test
    fun keypad() = draw("input-keypad") { LiteKeypad("482", {}, length = 6) }

    @Test
    fun lists() = draw("input-lists") {
        LiteCheckboxTree(
            listOf(
                LiteTreeItem("mail", "Email", children = listOf(LiteTreeItem("news", "News", "Once a week"), LiteTreeItem("offers", "Offers"))),
                LiteTreeItem("phone", "Phone", children = listOf(LiteTreeItem("call", "Calls"))),
            ),
            setOf("news"), {}, initiallyOpen = setOf("mail"),
        )
        LitePoll("Where shall we go?", listOf(LitePollOption("a", "Kyoto", 12), LitePollOption("b", "Osaka", 5), LitePollOption("c", "Nara", 3)), setOf(), {})
        LitePoll("Where shall we go?", listOf(LitePollOption("a", "Kyoto", 12), LitePollOption("b", "Osaka", 5), LitePollOption("c", "Nara", 3)), setOf("a"), {}, note = "2 days left")
    }

    @Test
    fun transfer() = draw("input-transfer") {
        LiteTransferList(
            listOf(LiteTransferItem("1", "Name"), LiteTransferItem("2", "Email", "Required"), LiteTransferItem("3", "Phone"), LiteTransferItem("4", "City")),
            listOf("2"), {},
        )
    }

    @Test
    fun richText() = draw("input-rich-text") {
        LiteRichTextEditor(
            LiteRichText.fromHtml(
                "<h2>Trip to Kyoto</h2><p>We leave on <strong>Monday</strong>. See the <a href=\"https://example.com\">plan</a> and <em>pack light</em>.</p>" +
                    "<ul><li>Train tickets</li><li>Hotel near the river</li></ul><h3>Day one</h3><ol><li>Temples in the east</li><li>Lunch at <code>12:30</code></li></ol>" +
                    "<blockquote><p>Go early. The gardens are quiet before eight.</p></blockquote>",
            ),
            {}, "Note",
        )
        LiteRichTextEditor(LiteRichText(), {}, "Note", placeholder = "Write a note")
    }

    companion object {
        @JvmStatic
        @Parameters(name = "dark={0}")
        fun themes() = listOf(false, true)
    }
}
