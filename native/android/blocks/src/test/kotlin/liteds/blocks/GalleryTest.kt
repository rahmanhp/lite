package liteds.blocks

import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.painter.ColorPainter
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onLast
import java.io.File
import liteds.components.LiteApprovalStatus
import liteds.components.LiteComment
import liteds.components.LiteCommentActions
import liteds.components.LiteConversationItem
import liteds.components.LiteDay
import liteds.components.LiteGeneratedImage
import liteds.components.LiteMaterialTheme
import liteds.components.LiteModalBottomSheet
import liteds.components.LitePerson
import liteds.components.LiteReaction
import liteds.components.LiteRichText
import liteds.components.LiteThemeChoice
import liteds.components.rememberLiteCoachmarkState
import liteds.components.rememberLiteMediaState
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters
import org.robolectric.annotation.Config

/** Draws every block in Light and Dark to build/gallery, to look at. Fails when one can't be drawn. */
@RunWith(ParameterizedRobolectricTestRunner::class)
@Config(qualifiers = "w392dp-h800dp-xhdpi")
@OptIn(ExperimentalMaterial3Api::class)
class GalleryTest(private val dark: Boolean) {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun signIn() = draw("sign-in") { LiteSignInBlock({ _, _ -> }, {}, {}) }

    @Test
    fun signUp() = draw("sign-up") { LiteSignUpBlock({ _, _, _ -> }, {}, {}) }

    @Test
    fun resetPassword() = draw("reset-password") { LiteResetPasswordBlock({}, {}) }

    @Test
    fun twoStep() = draw("two-step") { LiteTwoStepBlock({}, {}, {}) }

    @Test
    fun welcomeSteps() = draw("welcome-steps") { LiteWelcomeStepsBlock({}) }

    @Test
    fun choosePlan() = draw("choose-plan") { LiteChoosePlanBlock({}, {}) }

    @Test
    fun inviteTeam() = draw("invite-team") { LiteInviteTeamBlock({}, {}, {}, people = listOf("ana@example.com", "citra@example.com")) }

    @Test
    fun checklist() = draw("checklist") {
        Surface(Modifier.fillMaxSize()) { Box(Modifier.padding(LiteSpace.S4)) { LiteChecklistBlock({}) } }
    }

    @Test
    fun statsOverview() = draw("stats-overview") { LiteStatsOverviewBlock(initialPeriod = 1, bottomBar = { Bar() }) }

    @Test
    fun recentActivity() = draw("recent-activity") { LiteRecentActivityBlock({}, {}, bottomBar = { Bar() }) }

    @Test
    fun accountSettings() = draw("account-settings") { LiteAccountSettingsBlock(true, {}, false, {}, {}, {}, {}) }

    @Test
    fun filteredList() = draw("filtered-list") { LiteFilteredListBlock({}, bottomBar = { Bar() }) }

    @Test
    fun teamMembers() = draw("team-members") { LiteTeamMembersBlock({}, {}, {}, {}) }

    @Test
    fun emptyState() = draw("empty-state") { LiteEmptyStateBlock({}, bottomBar = { Bar() }) }

    @Test
    fun whatsNew() = draw("whats-new") { LiteWhatsNewBlock({}) }

    @Test
    fun upgrade() = draw("upgrade") { LiteUpgradeBlock({}, {}, {}) }

    @Test
    fun help() = draw("help") { LiteHelpBlock({}, {}) }

    @Test
    fun appShell() = draw("app-shell") { LiteAppShellBlock({}, initialDestination = 2) }

    @Test
    fun feedback() = draw("feedback") {
        LiteFeedbackBlock((1..5).map { LiteUpload("photo-0$it.jpg", it <= 3) }, {}, message = "photo-06.jpg removed", onUndo = {})
    }

    @Test
    fun confirmDelete() = draw("confirm-delete") { LiteConfirmDeleteBlock({}, {}, {}, {}, initiallyAsking = true) }

    @Test
    fun notFound() = draw("not-found") { LiteNotFoundBlock({}, {}) }

    @Test
    fun list() = draw("list-detail-list") { LiteListDetailBlock() }

    @Test
    fun detail() = draw("list-detail-detail") { LiteListDetailBlock(initialId = "website") }

    @Test
    @Config(qualifiers = "w880dp-h800dp-xhdpi")
    fun unfolded() = draw("list-detail-unfolded") { LiteListDetailBlock(initialId = "website") }

    @Test
    @Config(qualifiers = "w720dp-h800dp-xhdpi")
    fun tabletop() = draw("tabletop") { LiteTabletopBlock(0.6f, {}, false, {}, {}, {}, {}, isTabletop = true) }

    @Test
    fun singleSignOn() = draw("single-sign-on") {
        LiteSingleSignOnBlock({}, {}, {}, {}, initialEmail = "ana@example.com", companyOf = { "Lite Design" })
    }

    @Test
    fun acceptInvite() = draw("accept-invite") { LiteAcceptInviteBlock({}, {}, {}) }

    @Test
    fun verifyEmail() = draw("verify-email") { LiteVerifyEmailBlock({}, {}, {}, {}) }

    @Test
    fun accountSwitcher() = draw("account-switcher") {
        LiteStatsOverviewBlock(bottomBar = { Bar() })
        LiteModalBottomSheet({}) { LiteAccountSwitcherBlock("ana", {}, {}, {}) }
    }

    @Test
    fun profileSettings() = draw("profile-settings") {
        val about = "I design the parts of Lite that you never notice."
        LiteProfileSettingsBlock(LiteProfile("Ana Putri", "Product designer", about, "Jakarta (GMT+7)"), {}, {}, {})
    }

    @Test
    fun notificationSettings() = draw("notification-settings") {
        LiteNotificationSettingsBlock(LiteNotificationSettingsContent().events, {}, LiteQuietHours(true, "22:00", "07:00"), {}, {})
    }

    @Test
    fun securitySettings() = draw("security-settings") { LiteSecuritySettingsBlock(true, {}, {}, {}, {}, {}, {}) }

    @Test
    fun appearanceSettings() = draw("appearance-settings") { LiteAppearanceSettingsBlock(LiteThemeChoice.System, {}, false, {}, {}) }

    @Test
    fun workspaceSettings() = draw("workspace-settings") {
        LiteWorkspaceSettingsBlock(LiteWorkspace("Lite Design", "design", "English"), {}, {}, {}, {})
    }

    @Test
    fun connectedApps() = draw("connected-apps") { LiteConnectedAppsBlock(LiteConnectedAppsContent().apps, {}, {}, {}) }

    @Test
    fun privacyData() = draw("privacy-data") { LitePrivacyDataBlock(true, {}, false, {}, {}, {}, {}, isRequested = true) }

    @Test
    fun noResults() = draw("no-results") {
        val matches = listOf("Website redesign", "Website copy", "Redesign notes")
        LiteNoResultsBlock("websit redesing", {}, listOf("Status: Done", "Owner: Ana"), {}, {}, matches, {}, {})
    }

    @Test
    fun loadError() = draw("load-error") { LiteLoadErrorBlock({}, showsDetails = true, bottomBar = { Bar() }) }

    @Test
    fun accessDenied() = draw("access-denied") { LiteAccessDeniedBlock({}, {}, {}) }

    @Test
    fun accessRequested() = draw("access-denied-sent") { LiteAccessDeniedBlock({}, {}, {}, isSent = true) }

    @Test
    fun offline() = draw("offline") { LiteOfflineBlock(LiteConnection.Offline, {}, bottomBar = { Bar() }) }

    @Test
    fun online() = draw("offline-saved") { LiteOfflineBlock(LiteConnection.Online, {}, bottomBar = { Bar() }) }

    @Test
    fun updateRequired() = draw("update-required") { LiteUpdateRequiredBlock({}, {}) }

    @Test
    fun loadingPage() = draw("loading-page") { LiteLoadingPageBlock(bottomBar = { Bar() }) }

    @Test
    fun permissionRequest() = draw("permission-request") { LitePermissionRequestBlock(setOf("notifications"), {}, {}) }

    @Test
    fun chatApp() = draw("chat-app") { ChatApp(LaunchChat) }

    @Test
    fun newChat() = draw("chat-app-new") { ChatApp(emptyList()) }

    @Test
    @Config(qualifiers = "w880dp-h800dp-xhdpi")
    fun wideChatApp() = draw("chat-app-unfolded") { ChatApp(LaunchChat) }

    @Test
    fun assistantHome() = draw("assistant-home") { LiteAssistantHomeBlock({}, {}, {}, onAdd = {}, bottomBar = { Bar() }) }

    @Test
    fun answerWithSources() = draw("answer-with-sources") {
        Surface(Modifier.fillMaxSize()) { LiteAnswerWithSourcesBlock({}, {}, Modifier.statusBarsPadding()) }
    }

    @Test
    fun assistantPanel() = draw("assistant-panel") { AssistantPanel(isOpen = true) }

    @Test
    fun closedAssistantPanel() = draw("assistant-panel-closed") { AssistantPanel(isOpen = false) }

    @Test
    @Config(qualifiers = "w880dp-h800dp-xhdpi")
    fun wideAssistantPanel() = draw("assistant-panel-unfolded") { AssistantPanel(isOpen = true) }

    @Test
    fun shareConversation() = draw("share-conversation") {
        LiteModalBottomSheet({}, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)) { LiteShareConversationBlock({ _, _ -> }) }
    }

    @Test
    fun assistantMemory() = draw("assistant-memory") {
        LiteAssistantMemoryBlock(true, {}, LiteAssistantMemoryContent().memories, {}, { _, _ -> }, {}, {})
    }

    @Test
    fun knowledgeSources() = draw("knowledge-sources") {
        LiteKnowledgeSourcesBlock(LiteKnowledgeSourcesContent().sources, { _, _ -> }, {}, {}, {})
    }

    @Composable
    private fun ChatApp(messages: List<LiteChatTurn>) {
        val now = System.currentTimeMillis()
        val chats = listOf("Launch week plan", "Names for the new plan", "Survey questions")
            .mapIndexed { i, title -> LiteConversationItem(title, title, now - i * i * 86_400_000L * 4) }
        LiteChatAppBlock(chats, if (messages.isEmpty()) null else chats[0].id, messages, {}, {}, {}, { _, _ -> }, {})
    }

    @Composable
    private fun AssistantPanel(isOpen: Boolean) {
        LiteAssistantPanelBlock(isOpen, {}, ReportChat, {}, {}, isWriting = true) {
            Surface(Modifier.fillMaxSize()) {
                Text("Revenue grew 12% compared with the second quarter.", Modifier.statusBarsPadding().padding(LiteSpace.S4))
            }
        }
    }

    @Test
    fun recordPanel() = draw("record-panel") { LiteRecordPanelBlock({}, {}) }

    @Test
    fun recordPanelOpen() = draw("record-panel-open") { LiteRecordPanelBlock({}, {}, initialId = "biru") }

    @Test
    fun accessRequests() = draw("access-requests") { LiteAccessRequestsBlock({ _, _ -> }, {}, {}, {}) }

    @Test
    fun paymentMethods() = draw("payment-methods") {
        LitePaymentMethodsBlock(LitePaymentMethodsContent().methods, "card-1", {}, {}, {}, {}, {})
    }

    @Test
    fun billingHistory() = draw("billing-history") { LiteBillingHistoryBlock({}, {}, {}) }

    @Test
    fun userProfile() = draw("user-profile") { LiteUserProfileBlock(false, {}, {}, {}, {}, {}) }

    @Test
    fun directMessages() = draw("direct-messages") { LiteDirectMessagesBlock(LiteDirectMessagesContent().chats, {}, { _, _ -> }) }

    @Test
    fun directMessagesOpen() = draw("direct-messages-open") {
        LiteDirectMessagesBlock(LiteDirectMessagesContent().chats, {}, { _, _ -> }, initialId = "bima")
    }

    @Test
    @Config(qualifiers = "w880dp-h800dp-xhdpi")
    fun directMessagesWide() = draw("direct-messages-wide") {
        LiteDirectMessagesBlock(LiteDirectMessagesContent().chats, {}, { _, _ -> }, initialId = "bima")
    }

    @Test
    fun helpCenter() = draw("help-center") { LiteHelpCenterBlock({}, {}, {}, {}) }

    private val LaunchChat = listOf(
        LiteChatTurn("1", "We launch on Tuesday. What should I post on Monday?", isFromUser = true),
        LiteChatTurn("2", "Post one picture and one line that says what changes for people. Keep the name and the price for Tuesday."),
    )

    private val ReportChat = listOf(LiteChatTurn("1", "Summarize it", isFromUser = true))

    @Composable
    private fun Bar() = LiteAppNavigationBar(LiteAppShellContent().destinations, 0, {})

    @Test
    fun voiceAssistant() = draw("voice-assistant") {
        LiteVoiceAssistantBlock(LiteTalkState.Speaking, LiteVoiceAssistantContent().talk.take(2), "0:07", {}, {}, false, {}, level = 0.6f)
    }

    @Test
    fun voiceAssistantEnded() = draw("voice-assistant-ended") {
        LiteVoiceAssistantBlock(LiteTalkState.Ended, LiteVoiceAssistantContent().talk, "0:18", {}, {}, false, {})
    }

    @Test
    fun researchPlan() = draw("research-plan") { LiteResearchReportBlock(LiteResearchStage.Plan, 0, {}, {}, {}, {}) }

    @Test
    fun researchWork() = draw("research-work") { LiteResearchReportBlock(LiteResearchStage.Work, 1, {}, {}, {}, {}) }

    @Test
    fun researchReport() = draw("research-report") { LiteResearchReportBlock(LiteResearchStage.Report, 0, {}, {}, {}, {}) }

    @Test
    fun imageStudio() = draw("image-studio") {
        val colors = LiteTheme.colors
        val images = listOf("Dawn" to colors.primarySubtle, "Noon" to colors.successSubtle, "Dusk" to colors.warning, "Night" to colors.primary)
            .map { (name, color) -> LiteGeneratedImage(name, name, ColorPainter(color)) }
        LiteImageStudioBlock(images, false, {}, {}, "Dawn", {}, {}, {})
    }

    @Test
    fun agentOverview() = draw("agent-overview") { LiteAgentOverviewBlock(LiteAgentOverviewContent().agents, {}, {}, {}, {}) }

    @Test
    fun approvalsInbox() = draw("approvals-inbox") { LiteApprovalsInboxBlock(emptyMap(), { _, _ -> }) }

    @Test
    fun approvalsDone() = draw("approvals-inbox-done") {
        LiteApprovalsInboxBlock(LiteApprovalsInboxContent().requests.associate { it.id to LiteApprovalAnswer.Once }, { _, _ -> })
    }

    @Test
    fun agentWorkspace() = draw("agent-workspace") { Workspace(false) }

    @Test
    fun agentWorkspaceResult() = draw("agent-workspace-result") { Workspace(true) }

    @Test
    @Config(qualifiers = "w1000dp-h700dp-land-xhdpi")
    fun agentWorkspaceWide() = draw("agent-workspace-wide") { Workspace(false) }

    @Test
    fun runTrace() = draw("run-trace") { LiteRunTraceBlock({}, {}) }

    @Test
    fun writingAssistant() = draw("writing-assistant") {
        val text = LiteRichText.fromHtml(
            "<p>Hello everyone,</p><p>We would like to inform you that our studio is going to be opening its doors to visitors on 16 " +
                "January, from 10:00 until 16:00.</p><p>It would be really very nice if you could come.</p>",
        )
        val help = LiteRichText.fromHtml(
            "<p>Hello everyone,</p><p>Our studio is open on <strong>16 January</strong>.</p><ul><li>10:00 to 16:00, come when you like</li>" +
                "<li>Meet the team and try the tools</li></ul>",
        )
        LiteWritingAssistantBlock(text, {}, LiteWritingSuggestion("Add a list", help), {}, {}, {})
    }

    @Test
    @Config(qualifiers = "w392dp-h1500dp-xhdpi")
    fun agentSetup() = draw("agent-setup") { LiteAgentSetupBlock({}, {}, {}) }

    @Test
    fun peopleDirectory() = draw("people-directory") { LitePeopleDirectoryBlock({}, {}, bottomBar = { Bar() }) }

    @Test
    fun shareDialog() = draw("share-dialog") {
        val people = LiteShareDialogContent().people
        Surface(Modifier.fillMaxSize(), color = LiteTheme.colors.bg) {
            LiteShareDialogBlock(
                listOf(LiteShareMember(people[0], null), LiteShareMember(people[1], 2)), { _, _ -> }, { _, _ -> }, {}, true, {},
                Modifier.statusBarsPadding().padding(top = LiteSpace.S6),
            )
        }
    }

    @Test
    @Config(qualifiers = "w392dp-h1000dp-xhdpi")
    fun bookMeeting() = draw("book-meeting") { Meeting(null) }

    @Test
    fun bookMeetingGuest() = draw("book-meeting-guest") { Meeting("9:30") }

    @Test
    fun productCatalog() = draw("product-catalog") { LiteProductCatalogBlock(mapOf("mug" to 2), {}, {}, bottomBar = { Bar() }) }

    @Test
    @Config(qualifiers = "w392dp-h1200dp-xhdpi")
    fun cart() = draw("cart") { LiteCartBlock(LiteCartContent().items, {}, {}, {}, {}, discount = 0.1) }

    @Test
    fun cartEmpty() = draw("cart-empty") { LiteCartBlock(emptyList(), {}, {}, {}, {}) }

    @Test
    @Config(qualifiers = "w392dp-h1700dp-xhdpi")
    fun checkout() = draw("checkout") { LiteCheckoutBlock(null, {}, {}, {}) }

    @Test
    fun checkoutPaid() = draw("checkout-paid") { LiteCheckoutBlock("ana@example.com", {}, {}, {}) }

    @Test
    fun productReviews() = draw("product-reviews") { LiteProductReviewsBlock(LiteProductReviewsContent().reviews, { _, _ -> }, {}) }

    @Test
    fun searchPage() = draw("search-page") { LiteSearchPageBlock("launch", {}, {}, bottomBar = { Bar() }) }

    @Test
    fun feedbackSurvey() = draw("feedback-survey") { LiteFeedbackSurveyBlock({}, {}, initialScore = 4) }

    @Test
    fun feedbackSurveyReasons() = draw("feedback-survey-reasons") { LiteFeedbackSurveyBlock({}, {}, initialStep = 2, initialScore = 4) }

    @Test
    fun kanbanBoard() = draw("kanban-board") { LiteKanbanBoardBlock(LiteExampleBoard, { _, _, _ -> }, {}, {}, {}) }

    @Test
    @Config(qualifiers = "w392dp-h1300dp-xhdpi")
    fun projectHome() = draw("project-home") { LiteProjectHomeBlock({}, {}, {}, {}, {}) }

    @Test
    fun teamCalendar() = draw("team-calendar") { LiteTeamCalendarBlock({}, { _, _ -> }, today = LiteDay(2026, 12, 16), bottomBar = { Bar() }) }

    @Test
    fun fileBrowser() = draw("file-browser") { LiteFileBrowserBlock(LiteExampleFiles, {}, {}, 0.43f, {}, bottomBar = { Bar() }) }

    @Test
    @Config(qualifiers = "w392dp-h1500dp-xhdpi")
    fun taskDetail() = draw("task-detail") {
        LiteTaskDetailBlock(ExampleTask, {}, ExampleTalk, LiteCommentActions({}, { _, _ -> }, {}, { _, _ -> }), LitePerson("bima", "Bima Surya"), {})
    }

    @Test
    @Config(qualifiers = "w392dp-h1100dp-xhdpi")
    fun productDetail() = draw("product-detail") { LiteProductDetailBlock({ _, _ -> }, {}, {}, isAdded = false, isSaved = true, {}) }

    @Test
    fun orders() = draw("orders") { LiteOrdersBlock({ _, _ -> }, {}) }

    @Test
    @Config(qualifiers = "w392dp-h1000dp-xhdpi")
    fun orderTracking() = draw("order-tracking") { LiteOrderTrackingBlock({}, {}, {}) }

    @Test
    fun socialFeed() = draw("social-feed") { LiteSocialFeedBlock(LiteSocialFeedContent().posts, {}, {}, {}, bottomBar = { Bar() }) }

    @Test
    @Config(qualifiers = "w392dp-h1300dp-xhdpi")
    fun analyticsDashboard() = draw("analytics-dashboard") { LiteAnalyticsDashboardBlock(LiteExamplePeriods, initialPeriod = 1, bottomBar = { Bar() }) }

    @Test
    @Config(qualifiers = "w392dp-h1120dp-xhdpi")
    fun metricDetail() = draw("metric-detail") { LiteMetricDetailBlock({}) }

    @Test
    @Config(qualifiers = "w392dp-h1200dp-xhdpi")
    fun goalsProgress() = draw("goals-progress") { LiteGoalsProgressBlock(bottomBar = { Bar() }) }

    @Test
    @Config(qualifiers = "w392dp-h820dp-xhdpi")
    fun periodComparison() = draw("period-comparison") { LitePeriodComparisonBlock({}) }

    @Test
    @Config(qualifiers = "w392dp-h960dp-xhdpi")
    fun conversionFunnel() = draw("conversion-funnel") { LiteConversionFunnelBlock({}) }

    @Test
    @Config(qualifiers = "w392dp-h1080dp-xhdpi")
    fun aiUsage() = draw("ai-usage") { LiteAiUsageBlock(true, {}, {}, {}) }

    @Test
    fun limitReached() = draw("limit-reached") { LiteLimitReachedBlock({}, {}, {}) }

    @Test
    fun productTour() = draw("product-tour") { LiteProductTourBlock({}, {}, {}, tour = rememberLiteCoachmarkState(initialStep = 1)) }

    @Test
    fun bulkEdit() = draw("bulk-edit") { LiteBulkEditBlock(LiteBulkEditContent().tasks, {}, initialSelection = setOf("copy", "logos")) }

    @Test
    fun noteEditor() = draw("note-editor") { LiteNoteEditorBlock(LiteNoteEditorContent().notes, {}, false, initialId = "kickoff") }

    @Test
    @Config(qualifiers = "w960dp-h800dp-xhdpi")
    fun noteEditorTablet() = draw("note-editor-tablet") { LiteNoteEditorBlock(LiteNoteEditorContent().notes, {}, true, initialId = "kickoff") }

    @Test
    fun notificationsInbox() = draw("notifications-inbox") { LiteNotificationsInboxBlock(LiteNotificationsInboxContent().items, {}, {}) }

    @Test
    @Config(qualifiers = "w960dp-h800dp-xhdpi")
    fun notificationsInboxTablet() = draw("notifications-inbox-tablet") { LiteNotificationsInboxBlock(LiteNotificationsInboxContent().items, {}, {}, initialId = "invite") }

    @Test
    fun mailInbox() = draw("mail-inbox") { LiteMailInboxBlock(LiteMailInboxContent().mails, {}, {}, {}) }

    @Test
    @Config(qualifiers = "w960dp-h800dp-xhdpi")
    fun mailInboxTablet() = draw("mail-inbox-tablet") { LiteMailInboxBlock(LiteMailInboxContent().mails, {}, {}, {}, initialId = "press") }

    @Test
    @Config(qualifiers = "w392dp-h1000dp-xhdpi")
    fun planUsage() = draw("plan-usage") { LitePlanUsageBlock({}, {}, {}, {}, {}, {}) }

    @Test
    fun photoGallery() = draw("photo-gallery") { LitePhotoGalleryBlock(LiteExamplePhotos, {}) }

    @Test
    fun articleReader() = draw("article-reader") { LiteArticleReaderBlock(true, {}, {}, {}) }

    @Test
    @Config(qualifiers = "w392dp-h1100dp-xhdpi")
    fun serviceStatus() = draw("service-status") { LiteServiceStatusBlock(false, {}, {}) }

    @Test
    fun audioPage() = draw("audio-page") { LiteAudioPageBlock(false, {}, {}) }

    @Test
    @Config(qualifiers = "w392dp-h1400dp-xhdpi")
    fun videoPage() = draw("video-page") {
        LiteVideoPageBlock(
            rememberLiteMediaState(Uri.EMPTY, 192f), true, {}, listOf(LiteReaction("👍", 840), LiteReaction("❤️", 312, mine = true)), {},
            listOf(
                LiteComment("1", LitePerson("nadia", "Nadia Lestari"), "I watch this before every meeting now.", "2 days ago"),
                LiteComment("2", LitePerson("bima", "Bima Surya"), "How did you get the blue to stay so clear?", "Yesterday"),
            ),
            LiteCommentActions({}), LitePerson("raka", "Raka Putra"), {}, {}, poster = ColorPainter(LiteTheme.colors.primary),
        )
    }

    @Composable
    private fun Meeting(time: String?) {
        LiteBookMeetingBlock(
            LiteDay(2027, 1, 11), { if (LiteDay(2027, 1, 16) <= it && it <= LiteDay(2027, 1, 17)) emptyList() else MeetingTimes }, {},
            initialDay = LiteDay(2027, 1, 14), initialTime = time,
        )
    }

    @Composable
    private fun Workspace(showsResult: Boolean) {
        val content = LiteAgentWorkspaceContent()
        LiteAgentWorkspaceBlock(
            content.turns, content.tasks, {}, {}, LiteApprovalStatus.Waiting, {}, 0, 2, {}, initiallyShowsResult = showsResult,
        )
    }

    private fun draw(name: String, content: @Composable () -> Unit) {
        compose.setContent { LiteMaterialTheme(dark) { content() } }
        compose.waitForIdle()
        // The last root is the open dialog when there is one: draw the screen first, then the dialog over it.
        val roots = compose.onAllNodes(isRoot())
        val screen = (roots[0].fetchSemanticsNode().root as ViewRootForTest).view.rootView
        val top = (roots.onLast().fetchSemanticsNode().root as ViewRootForTest).view.rootView
        val bitmap = Bitmap.createBitmap(screen.width, screen.height, Bitmap.Config.ARGB_8888)
        compose.runOnUiThread {
            val canvas = Canvas(bitmap)
            screen.draw(canvas)
            if (top !== screen) {
                canvas.drawColor(0x66000000)
                canvas.translate((screen.width - top.width) / 2f, (screen.height - top.height) / 2f)
                top.draw(canvas)
            }
        }
        val file = File("build/gallery/$name-${if (dark) "dark" else "light"}.png")
        file.parentFile?.mkdirs()
        file.outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    companion object {
        private val MeetingTimes = listOf("9:00", "9:30", "10:30", "13:00", "14:30", "16:00")
        private val ExampleTask = LiteTaskDetails(
            "Menu for small phones", 1,
            listOf(
                LiteTaskStep("scroll", "Let the menu scroll", true),
                LiteTaskStep("button", "Keep the button at the bottom", true),
                LiteTaskStep("test", "Try it on three real phones"),
            ),
            listOf(LiteTaskDetailContent().team[1]), LiteDay(2027, 1, 6), listOf("Code", "Phone"),
        )
        private val ExampleTalk = listOf(
            LiteComment(
                "1", LitePerson("nadia", "Nadia Lestari"), "On my phone the button sits on top of the last item.", "Yesterday",
                reactions = listOf(LiteReaction("👀", 1)),
            ),
            LiteComment("2", LitePerson("bima", "Bima Surya"), "Found it, the height was fixed. I will push a fix today.", "10:12", isMine = true),
        )

        @JvmStatic
        @Parameters(name = "dark={0}")
        fun themes() = listOf(false, true)
    }
}
