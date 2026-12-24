package liteds.blocks

import androidx.compose.runtime.Composable
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performTextInput
import liteds.components.LiteMaterialTheme
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** The behavior the blocks have on their own; how they look is in GalleryTest. */
@RunWith(RobolectricTestRunner::class)
class BlocksTest {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun signInSendsWhatWasTyped() {
        var sent = "" to ""
        show { LiteSignInBlock({ email, password -> sent = email to password }, {}, {}) }
        field("Email").performTextInput("ana@example.com ")
        field("Password").performTextInput("secret 1")
        compose.onNodeWithText("Sign in").performClick()
        assertEquals("ana@example.com" to "secret 1", sent)
    }

    @Test
    fun signUpNeedsTheTermsAndAFullEmail() {
        var sent = ""
        show { LiteSignUpBlock({ _, email, _ -> sent = email }, {}, {}) }
        val button = compose.onNode(hasText("Create account") and hasClickAction())
        button.assertIsNotEnabled()
        field("Email").performTextInput("ana@example")
        field("Password").performTextInput("12345678")
        compose.onNodeWithText("I agree to the Terms and Privacy").performClick()
        button.assertIsEnabled().performClick()
        compose.onNodeWithText("Enter a full email, like name@example.com.").assertIsDisplayed()
        assertEquals("", sent)
        field("Email").performTextInput(".com")
        button.performClick()
        assertEquals("ana@example.com", sent)
    }

    @Test
    fun inviteTurnsEmailsIntoChips() {
        var sent = emptyList<String>()
        show { LiteInviteTeamBlock({ sent = it }, {}, {}, people = listOf("ana@example.com")) }
        field("Email").performTextInput("budi")
        field("Email").performImeAction()
        compose.onNodeWithText("Enter a full email, like name@example.com.").assertIsDisplayed()
        field("Email").performTextInput("@example.com")
        field("Email").performImeAction()
        compose.onNodeWithContentDescription("Remove ana@example.com", useUnmergedTree = true).performClick()
        compose.onNodeWithText("Send invites").performClick()
        assertEquals(listOf("budi@example.com"), sent)
    }

    @Test
    fun codeTakesSixDigits() {
        var sent = ""
        show { LiteTwoStepBlock({ sent = it }, {}, {}) }
        compose.onNodeWithText("Verify").assertIsNotEnabled()
        compose.onNodeWithContentDescription("Verification code").performTextInput("48 15-162")
        compose.onNodeWithText("Verify").performClick()
        assertEquals("481516", sent)
    }

    @Test
    fun listFiltersWhileTyping() {
        show { LiteFilteredListBlock({}) }
        compose.onNodeWithText("5 customers").assertIsDisplayed()
        field("Search customers").performTextInput("jakarta")
        compose.onNodeWithText("3 customers").assertIsDisplayed()
        compose.onNodeWithText("Archived").performClick()
        compose.onNodeWithText("1 customer").assertIsDisplayed()
    }

    @Test
    fun deleteAsksFirst() {
        var deleted = false
        show { LiteConfirmDeleteBlock({ deleted = true }, {}, {}, {}) }
        compose.onNodeWithText("Delete project").performClick()
        assertEquals(false, deleted)
        compose.onNodeWithText("Delete").performClick()
        assertEquals(true, deleted)
    }

    @Test
    fun listOpensItsDetailAndGoesBack() {
        show { LiteListDetailBlock() }
        compose.onNodeWithText("Mobile app").performClick()
        compose.onNodeWithText("Budi Santoso").assertIsDisplayed()
        compose.onNodeWithContentDescription("Back to projects").performClick()
        compose.onNodeWithText("Brand refresh").assertIsDisplayed()
    }

    private fun field(label: String) = compose.onNode(hasSetTextAction() and hasText(label))

    private fun show(content: @Composable () -> Unit) = compose.setContent { LiteMaterialTheme(dark = false) { content() } }
}
