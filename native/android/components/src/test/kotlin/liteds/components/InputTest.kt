package liteds.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextInputSelection
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.text.TextRange
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class InputTest {
    @get:Rule
    val compose = createComposeRule()

    private val people = listOf(LitePerson("1", "Maya Putri", "Design"), LitePerson("2", "Tom Baker", "Code"))

    private fun show(content: @Composable () -> Unit) = compose.setContent { LiteMaterialTheme { Column { content() } } }

    @Test
    fun countriesAreKnownByTheirNumber() {
        assertEquals("ID", countryOfNumber("+62812")?.code)
        assertEquals("US", countryOfNumber("+1202")?.code)
        assertNull(countryOfNumber("+"))
        assertTrue(Countries.size > 200)
    }

    @Test
    fun colorsAreReadAndWritten() {
        assertEquals("#1859FF", Color(0xFF1859FF).hex())
        assertEquals(Color(0xFF1859FF), colorOf("1859ff", false))
        assertEquals(Color.White, colorOf("#fff", false))
        assertNull(colorOf("blue", false))
    }

    @Test
    fun mentionsNeedTheWholeName() {
        assertEquals(listOf("1"), mentions("Hi @Maya Putri, ask @Tom", people).map { it.second.id })
    }

    @Test
    fun emojiGroupsAreFilled() {
        assertTrue(LiteEmojiGroups.size > 5)
        assertTrue(LiteEmojiGroups.all { it.emoji.isNotEmpty() })
    }

    @Test
    fun signatureIsAnSvg() {
        assertNull(signatureSvg(emptyList()))
        assertTrue(signatureSvg(listOf(listOf(Offset(1f, 2f), Offset(30f, 20f))))!!.startsWith("<svg"))
    }

    @Test
    fun numberStepsAndStaysInRange() {
        var value by mutableStateOf<Double?>(9.0)
        show { LiteNumberInput(value, { value = it }, "Guests", max = 10.0) }
        compose.onNodeWithContentDescription("Increase").performClick()
        assertEquals(10.0, value)
        compose.onNodeWithContentDescription("Increase").assertIsNotEnabled()
        compose.onNodeWithContentDescription("Decrease").performClick()
        assertEquals(9.0, value)
    }

    @Test
    fun passwordShowsAndHides() {
        show { LitePasswordInput("secret", {}, "Password") }
        compose.onNodeWithContentDescription("Show password").performClick()
        compose.onNodeWithContentDescription("Hide password").assertIsDisplayed()
    }

    @Test
    fun tagsAreAddedOnceAndRemoved() {
        var tags by mutableStateOf(listOf("news"))
        show { LiteTagInput(tags, { tags = it }, "Tags") }
        val field = compose.onNode(hasSetTextAction())
        field.performTextInput("shop,")
        assertEquals(listOf("news", "shop"), tags)
        field.performTextInput("news,")
        assertEquals(listOf("news", "shop"), tags)
        compose.onNodeWithContentDescription("Remove news").performClick()
        assertEquals(listOf("shop"), tags)
    }

    @Test
    fun starsAreGiven() {
        var stars by mutableStateOf(0)
        show { LiteRating(stars.toFloat(), onValueChange = { stars = it }) }
        compose.onNodeWithContentDescription("4 out of 5").performClick()
        assertEquals(4, stars)
    }

    @Test
    fun inlineEditSaves() {
        var name by mutableStateOf("Kyoto")
        show {
            LiteInlineEdit(name, {
                name = it
                true
            }, "Name")
        }
        compose.onNodeWithText("Kyoto").performClick()
        compose.onNode(hasSetTextAction()).performTextReplacement("Osaka")
        compose.onNodeWithContentDescription("Save").performClick()
        compose.waitForIdle()
        assertEquals("Osaka", name)
    }

    @Test
    fun keypadStopsAtTheLastDigit() {
        var code by mutableStateOf("")
        var done = ""
        show { LiteKeypad(code, { code = it }, length = 2, onComplete = { done = it }) }
        compose.onNodeWithText("1").performClick()
        compose.onNodeWithText("2").performClick()
        assertEquals("12", done)
        compose.onNodeWithContentDescription("Delete").performClick()
        assertEquals("1", code)
    }

    @Test
    fun parentChecksItsChildren() {
        var checked by mutableStateOf(setOf<String>())
        val tree = listOf(LiteTreeItem("a", "Email", children = listOf(LiteTreeItem("a1", "News"), LiteTreeItem("a2", "Offers"))))
        show { LiteCheckboxTree(tree, checked, { checked = it }, initiallyOpen = setOf("a")) }
        compose.onNodeWithText("Email").performClick()
        assertTrue(checked.containsAll(listOf("a1", "a2")))
        compose.onNodeWithText("News").performClick()
        assertFalse("a1" in checked)
        assertTrue("a2" in checked)
    }

    @Test
    fun voteShowsTheResult() {
        var voted by mutableStateOf(setOf<String>())
        show { LitePoll("Where to?", listOf(LitePollOption("a", "Kyoto", 3), LitePollOption("b", "Osaka", 1)), voted, { voted = it }) }
        compose.onNodeWithText("Kyoto").performClick()
        compose.onNodeWithText("Vote").performClick()
        assertEquals(setOf("a"), voted)
    }

    // Rich text

    private val html = "<h2>Trip</h2><p>See <strong>Kyoto</strong> &amp; <a href=\"https://example.com\"><em>more</em></a></p>" +
        "<ul><li>Train</li><li>Hotel</li></ul><ol><li>Pack</li></ol><blockquote><p>Go slow</p></blockquote>"

    @Test
    fun htmlComesBackTheSame() {
        assertEquals(html, LiteRichText.fromHtml(html).toHtml())
        assertEquals("", LiteRichText().toHtml())
    }

    @Test
    fun htmlOfOthersIsCleaned() {
        assertEquals("<p>Hi there</p><p>You</p>", LiteRichText.fromHtml("<div class=x>Hi\n  there</div><section>You</section>").toHtml())
        assertEquals("<p>Click</p>", LiteRichText.fromHtml("<a href=\"javascript:alert(1)\">Click</a>").toHtml())
        assertEquals("<ul><li>One</li></ul>", LiteRichText.fromHtml("<ul><li><p>One</p></li></ul>").toHtml())
        assertEquals("<p>a</p><p>b</p>", LiteRichText.fromHtml("<p>a<br>b</p>").toHtml())
    }

    private fun draft(html: String) = RichDraft.of(LiteRichText.fromHtml(html))

    private fun RichDraft.type(at: Int, text: String) = edited(this.text.substring(0, at) + text + this.text.substring(at), at + text.length, styleAt(at))

    @Test
    fun typingKeepsTheStyle() {
        assertEquals("<p><strong>Hey</strong></p>", draft("<p><strong>Hy</strong></p>").type(1, "e").toRichText().toHtml())
    }

    @Test
    fun enterContinuesAListAndLeavesAHeading() {
        val list = draft("<ul><li>One</li></ul>").type(3, "\n")
        assertEquals(listOf(LiteTextBlockKind.Bullets, LiteTextBlockKind.Bullets), list.kinds)
        assertEquals(listOf(LiteTextBlockKind.Bullets, LiteTextBlockKind.Paragraph), list.type(4, "\n").kinds)
        assertEquals(listOf(LiteTextBlockKind.Heading, LiteTextBlockKind.Paragraph), draft("<h2>One</h2>").type(3, "\n").kinds)
        assertEquals(listOf(LiteTextBlockKind.Paragraph, LiteTextBlockKind.Heading), draft("<h2>One</h2>").type(0, "\n").kinds)
    }

    @Test
    fun deletingLinesDropsTheirKinds() {
        val draft = draft("<h2>One</h2><ul><li>Two</li><li>Three</li></ul>")
        assertEquals("<h2>One</h2>", draft.edited("One", 3, LiteTextStyle()).toRichText().toHtml())
        assertEquals("", draft.edited("", 0, LiteTextStyle()).let { it.copy(kinds = listOf(LiteTextBlockKind.Paragraph)) }.toRichText().toHtml())
    }

    @Test
    fun shortcutsMakeListsAndHeadings() {
        assertEquals("<ul><li></li></ul>", draft("<p>- </p>").let { RichDraft("- ", List(2) { LiteTextStyle() }, it.kinds) }.shortcut(2)?.toRichText()?.toHtml())
        assertNull(draft("<p>Hi - </p>").shortcut(4))
    }

    @Test
    fun editorMakesTextBoldAndUndoes() {
        var value by mutableStateOf(LiteRichText.fromHtml("<p>Hello</p>"))
        show { LiteRichTextEditor(value, { value = it }, "Note") }
        compose.onNodeWithContentDescription("Note").performTextInputSelection(TextRange(0, 5))
        compose.onNodeWithContentDescription("Bold").performClick()
        assertEquals("<p><strong>Hello</strong></p>", value.toHtml())
        compose.onNodeWithContentDescription("Heading").performClick()
        assertEquals("<h2><strong>Hello</strong></h2>", value.toHtml())
        compose.onNodeWithContentDescription("Undo").performScrollTo().performClick()
        assertEquals("<p><strong>Hello</strong></p>", value.toHtml())
        compose.onNodeWithContentDescription("Note").performTextInput("New")
        assertEquals("<p><strong>New</strong></p>", value.toHtml())
    }
}
