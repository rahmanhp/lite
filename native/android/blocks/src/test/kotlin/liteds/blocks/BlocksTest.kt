package liteds.blocks

import androidx.compose.runtime.Composable
import androidx.compose.runtime.toMutableStateList
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isPopup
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

    @Test
    fun workEmailNamesTheCompany() {
        var sent = ""
        show { LiteSingleSignOnBlock({ sent = it }, {}, {}, {}, companyOf = { if (it == "example.com") "Lite Design" else null }) }
        compose.onNodeWithText("Continue").assertIsNotEnabled()
        field("Work email").performTextInput("ana@example.com")
        compose.onNodeWithText("You will continue at Lite Design.", useUnmergedTree = true).assertIsDisplayed()
        compose.onNodeWithText("Continue").performClick()
        assertEquals("ana@example.com", sent)
    }

    @Test
    fun linkIsSentAgainAfterAWait() {
        var sent = 0
        show { LiteVerifyEmailBlock({}, { sent++ }, {}, {}, resendAfter = 2) }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.onNodeWithText("Send it again").performClick()
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(200)
        compose.onNodeWithText("Send it again in 2s").assertIsNotEnabled()
        compose.mainClock.advanceTimeBy(2500)
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(200)
        compose.onNodeWithText("Send it again").assertIsEnabled()
        assertEquals(1, sent)
    }

    @Test
    fun saveBarShowsOnlyAfterAChange() {
        var saved: LiteProfile? = null
        val profile = LiteProfile("Ana", "Designer", "", "Jakarta (GMT+7)")
        show { LiteProfileSettingsBlock(profile, { saved = it }, {}, {}) }
        compose.onNodeWithText("Save").assertDoesNotExist()
        field("Role").performTextInput("Lead ")
        compose.onNodeWithText("Save").performClick()
        assertEquals(profile.copy(role = "Lead Designer"), saved)
        compose.onNodeWithText("Discard").performClick()
        compose.onNodeWithText("Save").assertDoesNotExist()
    }

    @Test
    fun oneChannelChangesAtATime() {
        var changed: LiteNotificationEvent? = null
        val events = LiteNotificationSettingsContent().events
        show { LiteNotificationSettingsBlock(events, { changed = it }, LiteQuietHours(false, "22:00", "07:00"), {}, {}) }
        compose.onNodeWithContentDescription("Comments by email").performClick()
        assertEquals(events[2].copy(email = true), changed)
    }

    @Test
    fun downloadLeavesOutAPart() {
        var parts = emptyList<String>()
        show { LitePrivacyDataBlock(true, {}, false, {}, { parts = it }, {}, {}) }
        compose.onNodeWithText("Projects").performClick()
        compose.onNodeWithText("Request download").performClick()
        assertEquals(listOf("Profile", "Comments"), parts)
    }

    @Test
    fun forgottenMemoryComesBack() {
        val all = LiteAssistantMemoryContent().memories
        val memories = all.toMutableStateList()
        show {
            LiteAssistantMemoryBlock(true, {}, memories, { memories.remove(it) }, { memory, index -> memories.add(index, memory) }, {}, {})
        }
        compose.onNodeWithContentDescription("Forget: ${all[1].text}").performClick()
        assertEquals(2, memories.size)
        compose.onNodeWithText("Undo").performClick()
        compose.waitForIdle()
        assertEquals(all, memories.toList())
    }

    @Test
    fun chatSendsWithTheModelAndClears() {
        var sent = "" to ""
        show { LiteChatAppBlock(emptyList(), null, emptyList(), {}, {}, {}, { text, model -> sent = text to model }, {}) }
        compose.onNodeWithText("Plan a launch week").performClick()
        assertEquals("Plan a launch week" to "fast", sent)
    }

    @Test
    fun recordsOpenOneAfterAnother() {
        var edited = ""
        show { LiteRecordPanelBlock({}, { edited = it }) }
        compose.onNodeWithText("Studio Biru").performClick()
        compose.onNodeWithText("1 of 3").assertIsDisplayed()
        compose.onNodeWithContentDescription("Next customer").performClick()
        compose.onNodeWithText("2 of 3").assertIsDisplayed()
        compose.onNodeWithText("Edit").performClick()
        assertEquals("kopi", edited)
    }

    @Test
    fun anAnsweredRequestCanBeUndone() {
        var approved = "" to ""
        var undone = ""
        show { LiteAccessRequestsBlock({ id, role -> approved = id to role }, {}, { undone = it }, {}) }
        compose.onNodeWithContentDescription("Access for Dina Kusuma: Can view").performClick()
        compose.onNode(hasText("Can edit") and hasAnyAncestor(isPopup())).performClick()
        compose.onNodeWithContentDescription("Approve, Dina Kusuma").performClick()
        assertEquals("dina" to "Can edit", approved)
        compose.onNodeWithText("2 waiting for you").assertIsDisplayed()
        compose.onNodeWithContentDescription("Undo, Dina Kusuma").performClick()
        assertEquals("dina", undone)
        compose.onNodeWithText("3 waiting for you").assertIsDisplayed()
    }

    @Test
    fun theDefaultMethodCanNotBeRemoved() {
        var removed = ""
        show { LitePaymentMethodsBlock(LitePaymentMethodsContent().methods, "card-1", {}, {}, { removed = it }, {}, {}) }
        compose.onNodeWithContentDescription("Actions for Card ending in 4242").performClick()
        compose.onNodeWithText("Remove").assertDoesNotExist()
        compose.onNodeWithText("Update").performClick()
        compose.onNodeWithContentDescription("Actions for Card ending in 1881").performClick()
        compose.onNodeWithText("Remove").performClick()
        assertEquals("card-2", removed)
    }

    @Test
    fun invoicesShowOneYear() {
        var paid = ""
        show { LiteBillingHistoryBlock({}, { paid = it }, {}) }
        compose.onNodeWithContentDescription("Pay now, invoice of 1 December 2026").performClick()
        assertEquals("2612", paid)
        compose.onNodeWithText("2025").performClick()
        compose.onNodeWithText("1 December 2025").assertIsDisplayed()
        compose.onNodeWithText("1 December 2026").assertDoesNotExist()
    }

    @Test
    fun messagesGoToTheOpenChat() {
        var opened = ""
        var sent = "" to ""
        show { LiteDirectMessagesBlock(LiteDirectMessagesContent().chats, { opened = it }, { id, text -> sent = id to text }) }
        compose.onNodeWithText("Dina Kusuma").performClick()
        assertEquals("dina", opened)
        compose.onNode(hasSetTextAction()).performTextInput(" On it ")
        compose.onNodeWithContentDescription("Send").performClick()
        assertEquals("dina" to "On it", sent)
    }

    @Test
    fun helpFollowsWhatIsTyped() {
        show { LiteHelpCenterBlock({}, {}, {}, {}) }
        compose.onNode(hasSetTextAction()).performTextInput("plan")
        compose.onNodeWithText("1 for “plan”").assertIsDisplayed()
        compose.onNodeWithText("Change your plan").assertIsDisplayed()
        compose.onNodeWithText("Getting started").assertDoesNotExist()
        compose.onNodeWithContentDescription("Clear search").performClick()
        compose.onNodeWithText("Getting started").assertIsDisplayed()
    }

    private fun field(label: String) = compose.onNode(hasSetTextAction() and hasText(label))

    private fun show(content: @Composable () -> Unit) = compose.setContent { LiteMaterialTheme(dark = false) { content() } }
}
