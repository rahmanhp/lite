package liteds.blocks

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.toMutableStateList
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isPopup
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import liteds.components.LiteCommentActions
import liteds.components.LiteDay
import liteds.components.LiteMaterialTheme
import liteds.components.LitePerson
import liteds.components.LiteRichText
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

    @Test
    fun theTalkEndsAndStartsAgain() {
        var state by mutableStateOf(LiteTalkState.Listening)
        val said = LiteVoiceAssistantContent().talk
        show { LiteVoiceAssistantBlock(state, said, "0:18", { state = LiteTalkState.Listening }, { state = LiteTalkState.Ended }, false, {}) }
        compose.onNodeWithText("End").performClick()
        compose.onNodeWithText("Ended after 0:18").assertIsDisplayed()
        compose.onNodeWithText("Start again").performClick()
        compose.onNodeWithText("End").assertIsDisplayed()
    }

    @Test
    fun researchWaitsForAYes() {
        var stage by mutableStateOf(LiteResearchStage.Plan)
        show { LiteResearchReportBlock(stage, 1, { stage = LiteResearchStage.Work }, { stage = LiteResearchStage.Plan }, {}, {}) }
        compose.onNodeWithText("Start").performClick()
        compose.onNodeWithText("Price lists, up to 5 kg").assertIsDisplayed()
        compose.onNodeWithText("Stop").performClick()
        compose.onNodeWithText("About 5 minutes").assertIsDisplayed()
    }

    @Test
    fun imagesAreAskedForWithShapeAndStyle() {
        var asked: LiteImageRequest? = null
        show { LiteImageStudioBlock(emptyList(), false, { asked = it }, {}, null, {}, {}, {}) }
        compose.onNodeWithText("Wide").performClick()
        compose.onNodeWithText("Photo").performClick()
        compose.onNodeWithText("Create 4 pictures").performClick()
        assertEquals("Wide", asked?.shape?.name)
        assertEquals("Photo", asked?.style)
    }

    @Test
    fun agentsAreFilteredByState() {
        var answered = ""
        show { LiteAgentOverviewBlock(LiteAgentOverviewContent().agents, {}, {}, { answered = it }, {}) }
        compose.onAllNodesWithText("Needs you").onFirst().performClick()
        compose.onNodeWithText("Inbox helper").assertDoesNotExist()
        compose.onNodeWithContentDescription("Answer, Researcher").performClick()
        assertEquals("research", answered)
    }

    @Test
    fun answeredRequestsMoveToTheOtherView() {
        val answers = mutableStateMapOf<String, LiteApprovalAnswer>()
        show { LiteApprovalsInboxBlock(answers, { id, answer -> answers[id] = answer }) }
        compose.onAllNodesWithText("Do not allow").onFirst().performClick()
        assertEquals(LiteApprovalAnswer.Denied, answers["email"])
        compose.onNodeWithText("Send this email to Bima Surya?").assertDoesNotExist()
        compose.onNodeWithText("Answered (1)").performClick()
        compose.onNodeWithText("Not allowed. The agent was told.").assertIsDisplayed()
    }

    @Test
    fun theTraceShowsTheStepsOfOneAgent() {
        show { LiteRunTraceBlock({}, {}) }
        compose.onNodeWithText("Plan the report").assertExists()
        compose.onAllNodesWithText("Chart maker").onFirst().performScrollTo().performClick()
        compose.onNodeWithText("Draw the chart").assertExists()
        compose.onNodeWithText("Plan the report").assertDoesNotExist()
    }

    @Test
    fun theSuggestionIsUsedOnlyWhenPeopleSayYes() {
        var text by mutableStateOf(LiteRichText.fromHtml("<p>A long text</p>"))
        var suggestion by mutableStateOf<LiteWritingSuggestion?>(null)
        show {
            LiteWritingAssistantBlock(
                text, { text = it }, suggestion, { suggestion = LiteWritingSuggestion(it.name, LiteRichText.fromHtml("<p>Short</p>")) },
                { suggestion = null }, {},
            )
        }
        compose.onNodeWithText("Shorter").performScrollTo().performClick()
        assertEquals("A long text", text.text)
        compose.onNodeWithText("Use this").performScrollTo().performClick()
        assertEquals("Short", text.text)
        compose.onNodeWithText("Undo").performScrollTo().performClick()
        assertEquals("A long text", text.text)
    }

    @Test
    fun anAgentIsMadeWithItsLimits() {
        var made: LiteAgentDraft? = null
        show { LiteAgentSetupBlock({ made = it }, {}, {}) }
        compose.onNodeWithText("Send mail").performScrollTo().performClick()
        compose.onNodeWithText("Create agent").performClick()
        assertEquals(setOf("mail", "calendar", "send"), made?.toolIds)
        assertEquals(20, made?.steps)
        assertEquals(listOf("ana"), made?.approverIds)
    }

    @Test
    fun peopleAreFoundByCity() {
        var mailed = ""
        show { LitePeopleDirectoryBlock({}, { mailed = it }) }
        compose.onNode(hasSetTextAction()).performTextInput("surabaya")
        compose.onNodeWithText("1 person").assertIsDisplayed()
        compose.onNodeWithContentDescription("Write to Dina Kusuma").performClick()
        assertEquals("dina", mailed)
        compose.onNode(hasSetTextAction()).performTextInput("x")
        compose.onNodeWithText("Clear all").performClick()
        compose.onNodeWithText("6 people").assertIsDisplayed()
    }

    @Test
    fun accessCanBeTakenAway() {
        var removed = ""
        val people = LiteShareDialogContent().people
        show {
            LiteShareDialogBlock(
                listOf(LiteShareMember(people[0], null), LiteShareMember(people[1], 2)), { _, _ -> }, { _, _ -> }, { removed = it }, false, {},
            )
        }
        compose.onNodeWithText("Invite").assertIsNotEnabled()
        compose.onNodeWithContentDescription("Access of Bima Surya").performClick()
        compose.onNodeWithText("Remove").performClick()
        assertEquals("bima", removed)
    }

    @Test
    fun aMeetingNeedsANameAndAnEmail() {
        var booking: LiteMeetingBooking? = null
        show { LiteBookMeetingBlock(LiteDay(2027, 1, 14), { listOf("9:30") }, { booking = it }) }
        compose.onNodeWithText("9:30").performScrollTo().performClick()
        compose.onNodeWithText("Book this time").assertIsNotEnabled()
        field("Your name").performTextInput("Ana")
        field("Email").performTextInput("ana@example.com")
        compose.onNodeWithText("Book this time").performScrollTo().performClick()
        assertEquals(LiteDay(2027, 1, 14), booking?.day)
        compose.onNodeWithText("The invitation is on its way to ana@example.com.").assertIsDisplayed()
    }

    @Test
    fun productsOnSaleAreFiltered() {
        show { LiteProductCatalogBlock(emptyMap(), {}, {}) }
        compose.onNodeWithText("On sale").performScrollTo().performClick()
        compose.onNodeWithText("2 products").assertIsDisplayed()
        compose.onNodeWithText("Stone mug").assertDoesNotExist()
    }

    @Test
    fun aRemovedProductComesBack() {
        var items by mutableStateOf(LiteCartContent().items)
        show { LiteCartBlock(items, { items = it }, {}, {}, {}) }
        compose.onNodeWithContentDescription("Remove Stone mug").performClick()
        assertEquals(listOf("lamp", "notebook"), items.map { it.id })
        compose.onNodeWithText("Undo").performClick()
        assertEquals(listOf("lamp", "mug", "notebook"), items.map { it.id })
        field("Discount code").performScrollTo().performTextInput("nope")
        compose.onNodeWithText("Apply").performClick()
        compose.onNodeWithText("This code does not work. Check the spelling.").assertExists()
    }

    @Test
    fun checkoutSendsTheDetails() {
        var paid: LiteCheckoutDetails? = null
        show { LiteCheckoutBlock(null, { paid = it }, {}, {}) }
        compose.onNodeWithText("Pay $92.00").assertIsNotEnabled()
        compose.onNodeWithText("Pick it up").performScrollTo().performClick()
        listOf(
            "Email" to "ana@example.com", "Full name" to "Ana Putri", "Street and number" to "Main street 1", "City" to "Jakarta",
            "Postal code" to "10110", "Card number" to "4242 4242 4242 4242", "End date" to "0429", "Security code" to "123",
        ).forEach { (label, text) -> field(label).performScrollTo().performTextInput(text) }
        compose.onNodeWithText("Pay $84.00").performClick()
        assertEquals("4242424242424242", paid?.cardNumber)
        assertEquals("pickup", paid?.deliveryId)
    }

    @Test
    fun reviewsAreFilteredByScore() {
        show { LiteProductReviewsBlock(LiteProductReviewsContent().reviews, { _, _ -> }, {}) }
        compose.onNodeWithText("3 stars").performClick()
        compose.onNodeWithText("No one wrote a review with this score yet.").assertExists()
        compose.onNodeWithText("Show all").performClick()
        compose.onNodeWithText("Write a review").performClick()
        compose.onNodeWithText("Post review").assertIsNotEnabled()
    }

    @Test
    fun resultsFollowTheWords() {
        var query by mutableStateOf("launch")
        show { LiteSearchPageBlock(query, { query = it }, {}) }
        compose.onNodeWithText("4 results for “launch”").assertIsDisplayed()
        compose.onNodeWithText("Files 2").performClick()
        compose.onNodeWithText("2 results for “launch”").assertIsDisplayed()
        query = "zzz"
        compose.onNodeWithText("brand").performClick()
        assertEquals("brand", query)
    }

    @Test
    fun theSurveyAsksThreeQuestions() {
        var sent: LiteSurveyAnswers? = null
        show { LiteFeedbackSurveyBlock({ sent = it }, {}, initialScore = 2) }
        compose.onNodeWithText("Next").performClick()
        compose.onNodeWithText("Too slow").performClick()
        compose.onNodeWithText("Next").performClick()
        compose.onNodeWithText("Send").performClick()
        assertEquals(LiteSurveyAnswers(2, listOf("Too slow"), ""), sent)
        compose.onNodeWithText("Thank you").assertIsDisplayed()
    }

    @Test
    fun theBoardShowsTheTasksOfOnePerson() {
        show { LiteKanbanBoardBlock(LiteExampleBoard, { _, _, _ -> }, {}, {}, {}) }
        compose.onNodeWithText("1 of 6 done").assertIsDisplayed()
        compose.onNodeWithText("Nadia").performClick()
        compose.onNodeWithText("Choose photos for the team page").assertExists()
        compose.onNodeWithText("Menu for small phones").assertDoesNotExist()
    }

    @Test
    fun calendarsGoOffAndEventsOpen() {
        var said: Pair<String, LiteEventAnswer>? = null
        show { LiteTeamCalendarBlock({}, { id, answer -> said = id to answer }, today = LiteDay(2026, 12, 16)) }
        compose.onNodeWithText("Call with Harbor Labs").assertExists()
        compose.onNodeWithText("Clients").performClick()
        compose.onNodeWithText("Call with Harbor Labs").assertDoesNotExist()
        compose.onNodeWithText("Design review").performScrollTo().performClick()
        compose.onNodeWithText("Join").performClick()
        assertEquals("review" to LiteEventAnswer.Join, said)
    }

    @Test
    fun deletedFoldersComeBack() {
        var files by mutableStateOf(LiteExampleFiles)
        show { LiteFileBrowserBlock(files, { files = it }, {}, 0.4f, {}) }
        compose.onNodeWithContentDescription("Options for Contracts").performScrollTo().performClick()
        compose.onNodeWithText("Delete").performClick()
        assertEquals(LiteExampleFiles.size - 2, files.size)
        compose.onNodeWithText("2 items deleted").assertExists()
        compose.onNodeWithText("Undo").performClick()
        compose.waitForIdle()
        assertEquals(LiteExampleFiles, files)
    }

    @Test
    fun aTaskIsDoneAndOpenedAgain() {
        var task by mutableStateOf(LiteTaskDetails("Menu", 1, listOf(LiteTaskStep("a", "Test it")), emptyList(), LiteDay(2027, 1, 6), emptyList()))
        show { LiteTaskDetailBlock(task, { task = it }, emptyList(), LiteCommentActions({}), LitePerson("bima", "Bima Surya"), {}) }
        compose.onNodeWithText("Test it").performClick()
        compose.onNodeWithText("1 of 1").assertIsDisplayed()
        compose.onNodeWithText("Mark as done").performClick()
        assertEquals(3, task.state)
        compose.onNodeWithText("Open again").performClick()
        assertEquals(1, task.state)
        compose.onNodeWithContentDescription("Due, Jan 6, 2027").performScrollTo().performClick()
        compose.onNodeWithText("Set").performClick()
        assertEquals(LiteDay(2027, 1, 6), task.due)
    }

    @Test
    fun theProductGoesIntoTheCart() {
        var added: Pair<String, Int>? = null
        show { LiteProductDetailBlock({ color, amount -> added = color to amount }, {}, {}, added != null, false, {}) }
        compose.onNodeWithText("Sand").performScrollTo().performClick()
        compose.onNodeWithText("Size and material").performScrollTo().performClick()
        compose.onNodeWithText("42 cm").assertExists()
        compose.onNodeWithText("Add to cart").performClick()
        assertEquals("sand" to 1, added)
    }

    @Test
    fun ordersAreFilteredAndOpen() {
        var did: Pair<String, LitePurchaseAction>? = null
        show { LiteOrdersBlock({ number, action -> did = number to action }, {}) }
        compose.onNodeWithText("Track").performScrollTo().performClick()
        assertEquals("10482" to LitePurchaseAction.Track, did)
        compose.onAllNodesWithText("Delivered").onFirst().performClick()
        compose.onNodeWithText("Arrives Tuesday").assertDoesNotExist()
        compose.onNodeWithText("Delivered on 11 December").performClick()
        compose.onNodeWithText("Send back").performClick()
        assertEquals("10391" to LitePurchaseAction.SendBack, did)
    }

    @Test
    fun postsAreWrittenAndSaved() {
        var posts by mutableStateOf(LiteSocialFeedContent().posts)
        var sent = ""
        show { LiteSocialFeedBlock(posts, { posts = it }, { sent = it }, {}) }
        compose.onNodeWithText("Post").assertIsNotEnabled()
        field("What did you make today?").performTextInput(" A chair ")
        compose.onNodeWithText("Post").performClick()
        assertEquals("A chair", sent)
        compose.onNodeWithContentDescription("Save the post of Nadia Lestari").performClick()
        assertEquals(listOf(true, false), posts.map { it.isSaved })
    }

    @Test
    fun episodesChangeWithTheirWords() {
        show { LiteAudioPageBlock(false, {}, {}) }
        compose.onNodeWithText("Transcript").performScrollTo().performClick()
        compose.onNodeWithText("Wood remembers").performScrollTo().performClick()
        compose.onNodeWithText("With a chair that fell apart.").assertExists()
        compose.onNodeWithText("A slow morning").assertExists()
    }

    @Test
    fun analyticsChangeWithThePeriod() {
        show { LiteAnalyticsDashboardBlock(LiteExamplePeriods, initialPeriod = 1) }
        compose.onAllNodesWithText("24,580", useUnmergedTree = true).assertCountEquals(2)
        compose.onNodeWithText("7 days").performClick()
        compose.onAllNodesWithText("5,810", useUnmergedTree = true).assertCountEquals(2)
        compose.onNodeWithText("3,120 views", useUnmergedTree = true).assertExists()
    }

    @Test
    fun aMetricAddsUpItsReasons() {
        show { LiteMetricDetailBlock({}) }
        compose.onNodeWithText("+$5,900", useUnmergedTree = true).assertExists()
        compose.onNodeWithText("$24,100 · 50%", useUnmergedTree = true).assertExists()
        compose.onNodeWithText("By country").performScrollTo().performClick()
        compose.onNodeWithText("$19,800 · 41%", useUnmergedTree = true).assertExists()
    }

    @Test
    fun goalsShowWhatNeedsAttention() {
        show { LiteGoalsProgressBlock() }
        compose.onNodeWithText("Dina Kusuma", useUnmergedTree = true).assertExists()
        compose.onNodeWithText("Needs attention").performClick()
        compose.onNodeWithText("Dina Kusuma", useUnmergedTree = true).assertDoesNotExist()
        compose.onNodeWithText("Bima Surya", useUnmergedTree = true).assertExists()
    }

    @Test
    fun periodsAreCompared() {
        show { LitePeriodComparisonBlock({}) }
        compose.onNodeWithText("$48,200", useUnmergedTree = true).assertExists()
        compose.onNodeWithText("+13.9%", useUnmergedTree = true).assertExists()
        compose.onNodeWithText("Returns", useUnmergedTree = true).performScrollTo().performClick()
        compose.onAllNodesWithText("Returns", useUnmergedTree = true).assertCountEquals(2)
    }

    @Test
    fun theFunnelNamesTheBiggestLoss() {
        show { LiteConversionFunnelBlock({}) }
        compose.onNodeWithText("Most people leave between Payment and Order", useUnmergedTree = true).assertExists()
        compose.onNodeWithText("660 people stopped here, 25% of those who got this far.", useUnmergedTree = true).assertExists()
        compose.onAllNodesWithText("Computer").onFirst().performClick()
        compose.onNodeWithText("Most people leave between Cart and Address", useUnmergedTree = true).assertExists()
    }

    @Test
    fun aiCostsAreGrouped() {
        var stops by mutableStateOf(true)
        show { LiteAiUsageBlock(stops, { stops = it }, {}, {}) }
        compose.onNodeWithText("Stop agents at the budget").performScrollTo().performClick()
        assertEquals(false, stops)
        compose.onNodeWithText("By person").performScrollTo().performClick()
        compose.onNodeWithText("$71.60", useUnmergedTree = true).assertExists()
    }

    @Test
    fun aTourStartsWhenAskedAndEndsWithItsLastStep() {
        show { LiteProductTourBlock({}, {}, {}) }
        compose.onNodeWithText("Start here").assertDoesNotExist()
        compose.onNodeWithText("Take the tour").performClick()
        compose.onNodeWithText("Start here").assertExists()
        compose.onNodeWithText("Next").performClick()
        compose.onNodeWithText("Bring your team").assertExists()
        compose.onNodeWithText("Next").performClick()
        compose.onNodeWithText("Done").performClick()
        compose.onNodeWithText("Take it again").assertExists()
    }

    @Test
    fun manyTasksChangeAtOnceAndComeBack() {
        var tasks by mutableStateOf(LiteBulkEditContent().tasks)
        show { LiteBulkEditBlock(tasks, { tasks = it }) }
        compose.onNodeWithText("Select all").performClick()
        compose.onNodeWithContentDescription("Archive").performClick()
        assertEquals(0, tasks.size)
        compose.onNodeWithText("5 archived").assertExists()
        compose.onNodeWithText("Undo").performClick()
        compose.waitForIdle()
        assertEquals(5, tasks.size)
    }

    @Test
    fun aNewNoteOpensEmpty() {
        var notes by mutableStateOf(LiteNoteEditorContent().notes)
        show { LiteNoteEditorBlock(notes, { notes = it }, isSaving = false) }
        compose.onNodeWithContentDescription("New note").performClick()
        compose.waitForIdle()
        assertEquals(4, notes.size)
        assertEquals("own", notes.last().folder)
        compose.onNodeWithText("Saved").assertExists()
    }

    @Test
    fun aMessageIsReadAndAnInviteAnswered() {
        var items by mutableStateOf(LiteNotificationsInboxContent().items)
        show { LiteNotificationsInboxBlock(items, { items = it }, {}) }
        compose.onNodeWithText("Bima invited you to Spring campaign").performClick()
        compose.waitForIdle()
        assertEquals(false, items[1].isUnread)
        compose.onNodeWithText("Decline").performClick()
        assertEquals(false, items[1].isAccepted)
        compose.onNodeWithText("You said no. They get a short message.").assertExists()
    }

    @Test
    fun aDeletedMailComesBack() {
        var mails by mutableStateOf(LiteMailInboxContent().mails)
        show { LiteMailInboxBlock(mails, { mails = it }, {}, {}) }
        compose.onNodeWithText("Print proofs for Friday", useUnmergedTree = true).performClick()
        compose.waitForIdle()
        assertEquals(false, mails[0].isUnread)
        compose.onNodeWithContentDescription("Delete").performClick()
        compose.waitForIdle()
        assertEquals(LiteMailFolder.Trash, mails[0].folder)
        compose.onNodeWithText("Undo").performClick()
        compose.waitForIdle()
        assertEquals(LiteMailFolder.Inbox, mails[0].folder)
    }

    @Test
    fun photosAreFilteredAndOpened() {
        show { LitePhotoGalleryBlock(LiteExamplePhotos, {}) }
        compose.onNodeWithText("Evening").performClick()
        compose.onNodeWithContentDescription("Open Green hills at noon").assertDoesNotExist()
        compose.onNodeWithContentDescription("Open A red evening").performClick()
        compose.onNodeWithText("Wednesday, 17:55").assertExists()
    }

    @Test
    fun peopleAreToldWhenAServiceWorksAgain() {
        var follows by mutableStateOf(false)
        show { LiteServiceStatusBlock(follows, { follows = it }, {}) }
        compose.onNodeWithText("Tell me when it is fixed").performClick()
        compose.onNodeWithText("We will tell you").assertExists()
        compose.onNodeWithContentDescription("Last 30 days: 2 slow, 1 with an outage").assertExists()
    }

    private fun field(label: String) = compose.onNode(hasSetTextAction() and hasText(label))

    private fun show(content: @Composable () -> Unit) = compose.setContent { LiteMaterialTheme(dark = false) { content() } }
}
