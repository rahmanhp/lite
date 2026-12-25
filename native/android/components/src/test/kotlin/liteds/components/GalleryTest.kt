package liteds.components

import android.graphics.Bitmap
import android.graphics.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.painter.ColorPainter
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.dp
import java.io.File
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters

/** Draws every component in Light and Dark to build/gallery, to look at. Fails when one can't be drawn. */
@OptIn(ExperimentalMaterial3Api::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
class GalleryTest(private val dark: Boolean) {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun actions() = draw("actions") {
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            LiteButton({}) { Text("Filled") }
            LiteButton({}, variant = LiteButtonVariant.Tonal) { Text("Tonal") }
            LiteButton({}, variant = LiteButtonVariant.Outlined) { Text("Outlined") }
            LiteButton({}, variant = LiteButtonVariant.Text) { Text("Text") }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            LiteButton({}, destructive = true) { Text("Delete") }
            LiteButton({}, variant = LiteButtonVariant.Tonal, destructive = true) { Text("Delete") }
            LiteButton({}, enabled = false) { Text("Off") }
            LiteButton({}, variant = LiteButtonVariant.Outlined, enabled = false) { Text("Off") }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
            LiteIconButton({}) { Sample() }
            LiteIconButton({}, variant = LiteIconButtonVariant.Filled) { Sample() }
            LiteIconButton({}, variant = LiteIconButtonVariant.Tonal) { Sample() }
            LiteIconToggleButton(false, {}) { Sample() }
            LiteIconToggleButton(true, {}) { Sample() }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
            LiteFab({}) { Sample() }
            LiteFab({}, small = true) { Sample() }
            LiteExtendedFab({ Text("Compose") }, { Sample() }, {})
        }
        LiteSegmentedButtons(listOf("Day", "Week", "Month"), 0, {})
        LiteMultiSegmentedButtons(listOf("Bold", "Italic", "Underline"), setOf(0, 2), { _, _ -> })
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            LiteFilterChip(true, {}, { Text("Open") })
            LiteFilterChip(false, {}, { Text("Closed") })
            LiteAssistChip({}, { Text("Add to calendar") }, leadingIcon = { Sample() })
        }
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            LiteInputChip(false, {}, { Text("Ana") }, trailingIcon = { Sample() })
            LiteInputChip(true, {}, { Text("Budi") })
            LiteSuggestionChip({}, { Text("Sounds good") })
        }
    }

    @Test
    fun input() = draw("input") {
        LiteTextField("", {}, label = { Text("Email") }, supportingText = { Text("We’ll send the receipt here.") })
        LiteTextField("name@", {}, label = { Text("Email") }, isError = true, supportingText = { Text("Add the rest of the address") })
        LiteTextField("Notes", {}, variant = LiteTextFieldVariant.Filled, label = { Text("Title") })
        LiteTextField("Fixed", {}, label = { Text("Off") }, enabled = false)
        LiteExposedDropdownMenu(listOf("English", "Bahasa Indonesia"), 0, {}, "Language")
    }

    @Test
    fun selection() = draw("selection") {
        LiteCheckbox(true, {}, "Email me updates")
        LiteCheckbox(false, {}, "Email me offers")
        LiteTriStateCheckbox(ToggleableState.Indeterminate, {}, "All")
        LiteRadioGroup(listOf("Light", "Dark"), 0, {})
        LiteSwitch(true, {}, "Wi‑Fi", showCheck = true)
        LiteSwitch(false, {}, "Bluetooth")
        LiteSwitch(true, {}, "Off", enabled = false)
        LiteSlider(0.6f, {})
        LiteSlider(0.5f, {}, steps = 3)
        LiteRangeSlider(0.2f..0.7f, {})
    }

    @Test
    fun feedback() = draw("feedback") {
        LiteLinearProgressIndicator({ 0.6f })
        LiteCircularProgressIndicator({ 0.6f })
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S8), modifier = Modifier.padding(LiteSpace.S2)) {
            LiteBadgedBox({ LiteBadge() }) { Sample() }
            LiteBadgedBox({ LiteBadge(3) }) { Sample() }
            LiteBadgedBox({ LiteBadge(120) }) { Sample() }
        }
        val host = remember { SnackbarHostState() }
        LaunchedEffect(Unit) { host.showSnackbar("Message archived", actionLabel = "Undo") }
        LiteSnackbarHost(host)
    }

    @Test
    fun layout() = draw("layout") {
        LiteTopAppBar({ Text("Inbox") }, navigationIcon = { LiteIconButton({}) { Sample() } }, actions = { LiteIconButton({}) { Sample() } })
        LiteTopAppBar({ Text("Lite Notes") }, variant = LiteTopAppBarVariant.CenterAligned)
        LiteTabRow(0) { listOf("All", "Notes", "Tasks").forEachIndexed { i, title -> LiteTab(i == 0, {}, text = { Text(title) }) } }
        LiteTabRow(1, variant = LiteTabRowVariant.Secondary) {
            listOf("All", "Notes", "Tasks").forEachIndexed { i, title -> LiteTab(i == 1, {}, text = { Text(title) }) }
        }
        LiteTabRow(0, scrollable = true) { listOf("All", "Notes", "Tasks").forEachIndexed { i, title -> LiteTab(i == 0, {}, text = { Text(title) }) } }
        LiteListItem({ Text("Wi‑Fi") }, supporting = { Text("Connected to Home") }, leading = { Sample() }, trailing = { Text("On") }, onClick = {})
        LiteHorizontalDivider(inset = 56.dp)
        LiteListItem({ Text("Bluetooth") }, leading = { Sample() })
        Row(Modifier.height(80.dp), horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            LiteCardVariant.entries.forEach { variant -> LiteCard(Modifier.weight(1f), variant) { Text(variant.name) } }
            LiteVerticalDivider()
        }
        LiteNavigationBar {
            listOf("Home", "Search", "Inbox").forEachIndexed { i, name -> LiteNavigationBarItem(i == 0, {}, { Sample() }, label = { Text(name) }) }
        }
    }

    @Test
    fun drawer() = draw("drawer") {
        LitePermanentNavigationDrawer({
            LiteNavigationDrawerItem({ Text("Inbox") }, true, {}, icon = { Sample() }, badge = { Text("24") })
            LiteNavigationDrawerItem({ Text("Starred") }, false, {}, icon = { Sample() })
        }) {
            LiteNavigationRail {
                LiteNavigationRailItem(true, {}, { Sample() }, label = { Text("Home") })
                LiteNavigationRailItem(false, {}, { Sample() }, label = { Text("Search") })
            }
        }
    }

    @Test
    fun menu() = draw("menu") {
        LiteDropdownMenu(true, {}) {
            LiteDropdownMenuItem({ Text("Rename") }, {}, leadingIcon = { Sample() })
            LiteDropdownMenuItem({ Text("Share") }, {}, enabled = false)
            LiteDropdownMenuItem({ Text("Delete") }, {}, leadingIcon = { Sample() }, destructive = true)
        }
    }

    @Test
    fun dialog() = draw("dialog") {
        LiteAlertDialog(
            onDismissRequest = {},
            title = { Text("Delete 3 photos?") },
            text = { Text("They will be removed from all your devices.") },
            confirmButton = { LiteButton({}, variant = LiteButtonVariant.Text, destructive = true) { Text("Delete") } },
            dismissButton = { LiteButton({}, variant = LiteButtonVariant.Text) { Text("Cancel") } },
        )
    }

    @Test
    fun fullScreenDialog() = draw("full-screen-dialog") {
        LiteFullScreenDialog({}, { Text("New event") }, { LiteIconButton({}) { Sample() } }) { Text("Content") }
    }

    @Test
    fun sheet() = draw("sheet") {
        LiteModalBottomSheet({}) {
            LiteListItem({ Text("Share") }, leading = { Sample() })
            LiteListItem({ Text("Copy link") }, leading = { Sample() })
        }
    }

    @Test
    fun sheetScaffold() = draw("sheet-scaffold") {
        LiteBottomSheetScaffold({ Text("Sheet") }, sheetPeekHeight = 120.dp) { Text("Content") }
    }

    @Test
    fun chatMessages() = draw("chat-messages") {
        LiteMessage("Can you plan three days in Kyoto?", from = LiteMessageFrom.User)
        LiteMessage(
            "Sure. Start in Higashiyama, then spend a day in Arashiyama and one around the station.",
            actions = {
                LiteBranchSwitcher(1, 3, {})
                LiteMessageActions("Sure", rating = LiteMessageRating.Good, onRatingChange = {}, onRetry = {})
            },
        )
        LiteMessage("Which of them is best for", status = LiteMessageStatus.Writing)
        LiteMessage("Here is the first part", status = LiteMessageStatus.Error, error = "The connection was lost.", onRetry = {})
        LiteTypingIndicator()
        LiteSources(Pages)
        Row { Pages.forEachIndexed { i, page -> LiteSourceMark(page, i + 1, Modifier.padding(end = LiteSpace.S1)) } }
    }

    @Test
    fun chatWork() = draw("chat-work") {
        LiteReasoning(LiteReasoningStatus.Thinking) {}
        LiteReasoning(LiteReasoningStatus.Done, seconds = 8, initiallyOpen = true) {
            Text("Compare the opening hours of the temples.")
            Text("Group the places that are close to each other.")
        }
        LiteToolCall("Search files", details = "Looking for “Kyoto”")
        LiteToolCall("Search files", status = LiteToolCallStatus.Done, details = "3 files", input = "{ \"query\": \"Kyoto\" }", initiallyOpen = true)
        LiteToolCall("Send email", status = LiteToolCallStatus.Error, details = "No access to the mailbox", onRetry = {})
    }

    @Test
    fun chatQuestions() = draw("chat-questions") {
        LiteApproval("Send this email?", {}, {}, details = "To 3 people. This can’t be undone.")
        LiteApproval("Send this email?", {}, {}, status = LiteApprovalStatus.Approved, result = "Allowed once, at 9:41")
        LiteClarifyingQuestion("How do you want to travel?", listOf("By train", "By car"), {}, onSkip = {})
        LiteClarifyingQuestion("How long?", listOf("3 days", "5 days"), {}, answered = listOf("3 days"))
    }

    @Test
    fun chatInput() = draw("chat-input") {
        LiteSuggestions(listOf("Plan a trip", "Write an email", "Explain this code"), {})
        LiteSuggestions(listOf("Plan a trip", "Write an email"), {}, layout = LiteSuggestionsLayout.List)
        LiteAttachment("A very long name of a quarterly report.pdf", size = 2_400_000, onRemove = {})
        LiteAttachment("photo.jpg", status = LiteAttachmentStatus.Uploading, progress = 0.4f, onRemove = {})
        LiteAttachment("notes.docx", status = LiteAttachmentStatus.Error, onRetry = {}, onRemove = {})
        LiteContextMeter(170_000, 200_000, variant = LiteContextMeterVariant.Bar)
        LitePromptInput(TextFieldState(), {}, onAdd = {}, toolbar = {
            LiteModelPicker(listOf(LiteModel("fast", "Fast")), "fast", {}, Modifier.weight(1f, fill = false))
            LiteContextMeter(64_000, 200_000)
        })
        LitePromptInput(TextFieldState("Make it shorter"), {}, writing = true, onAdd = {}, message = "You can send this when the reply is done.")
    }

    @Test
    fun chatConversation() = draw("chat-conversation") {
        LiteConversation(listOf("Plan three days in Kyoto", "Sure. Start in Higashiyama."), { it }, { it.startsWith("Plan") }) {
            LiteMessage(it, from = if (it.startsWith("Plan")) LiteMessageFrom.User else LiteMessageFrom.Assistant)
        }
    }

    @Test
    fun chatList() = draw("chat-list") {
        val now = System.currentTimeMillis()
        val titles = listOf("Three days in Kyoto", "A very long title about the quarterly report", "Dinner ideas", "Old plans")
        val items = titles.mapIndexed { i, title -> LiteConversationItem(title, title, now - i * i * 86_400_000L * 4) }
        LiteConversationList(items, {}, selectedId = titles[0], onNew = {}, menu = { _, _ -> })
        LiteConversationList(emptyList(), {})
        LiteSourceList(Pages)
    }

    @Test
    fun chatModels() = draw("chat-models", tap = "Model, Deep") {
        LiteModelPicker(listOf(LiteModel("fast", "Fast", "Quick answers"), LiteModel("deep", "Deep", "Hard problems")), "deep", {})
    }

    @Test
    fun agentPlan() = draw("agent-plan") {
        LitePlan(
            "Move the shop to a new server", listOf(
                LitePlanStep("1", "Copy the data", "About 2 GB, the shop stays open"), LitePlanStep("2", "Test every page"), LitePlanStep("3", "Switch the address"),
            ), summary = "Three steps, about an hour.", note = "Nothing changes before you start.", onStart = {}, onEdit = {},
        )
        LiteTaskList(listOf(
            LiteTask("1", "Read the brief", LiteWorkStatus.Done), LiteTask("2", "Compare the prices", LiteWorkStatus.Running, "Page 3 of 8"),
            LiteTask("3", "Pick a hotel", LiteWorkStatus.Waiting), LiteTask("4", "Book the train", LiteWorkStatus.Error, "The card was refused"),
            LiteTask("5", "Find a museum", LiteWorkStatus.Skipped), LiteTask("6", "Write the summary"),
        ))
    }

    @Test
    fun agentQueue() = draw("agent-queue") {
        LiteCheckpoint("Before the redesign", details = "4 files, 9:41", onRestore = {})
        LiteCheckpoint("After the redesign", restored = true)
        LiteQueue(listOf(LiteQueueItem("1", "Make the header smaller"), LiteQueueItem("2", "Then check it on a phone", "1 image")), {}, onSendNow = {}, onEdit = {})
        LiteAgentCard(
            "Researcher", role = "Finds and compares sources", status = LiteWorkStatus.Running, activity = "Reading 4 pages about Kyoto",
            tools = listOf("Search", "Browser", "Files"), facts = listOf(LiteAgentFact("Tokens", "12.4k"), LiteAgentFact("Time", "1m 12s")),
        )
        LiteAgentCard("Writer", role = "Writes the final text")
    }

    @Test
    fun agentRuns() = draw("agent-runs") {
        LiteSubagentTree(
            listOf(LiteAgentNode("lead", "Lead", LiteWorkStatus.Running, "Plans the trip", "2m 4s", listOf(
                LiteAgentNode("research", "Research", LiteWorkStatus.Done, "Found 12 places", "48s", listOf(LiteAgentNode("web", "Web search", LiteWorkStatus.Done, time = "31s"))),
                LiteAgentNode("book", "Booking", LiteWorkStatus.Error, "The site did not answer", "12s"),
                LiteAgentNode("write", "Writer", task = "Waits for the others"),
            ))),
            selectedId = "research", onSelect = {},
        )
        LiteRunTimeline(listOf(
            LiteRunSpan("1", "Plan the work", 0, 1800, LiteRunKind.Model), LiteRunSpan("2", "Research", 1800, 7200, LiteRunKind.Agent),
            LiteRunSpan("3", "Search the web", 2100, 4600, depth = 1, details = "12 results"), LiteRunSpan("4", "Open a page", 4600, 5100, depth = 1, failed = true),
            LiteRunSpan("5", "Allow the payment", 7200, 9400, LiteRunKind.Wait), LiteRunSpan("6", "Write the answer", 9400, null, LiteRunKind.Model),
        ), now = 11_600)
    }

    @Test
    fun agentCode() = draw("agent-code") {
        val before = "package shop\n\nfun total(items: List<Item>): Int {\n  var sum = 0\n  for (item in items) sum += item.price\n  return sum\n}\n"
        val after = "package shop\n\nfun total(items: List<Item>): Int {\n  return items.sumOf { it.price }\n}\n"
        LiteDiffViewer("src/shop/Cart.kt", before, after, onViewChange = {}, context = 1, status = LiteDiffStatus.Waiting)
        LiteDiffViewer("src/shop/Cart.kt", before, after, view = LiteDiffView.SideBySide, context = 1, status = LiteDiffStatus.Accepted)
        LiteTerminal(listOf(
            LiteTerminalEntry("1", "npm test", "\u001B[32m✓\u001B[0m 18 passed\n\u001B[31m✗\u001B[0m 1 failed\n\u001B[90mcart.test.ts\u001B[0m", 1),
            LiteTerminalEntry("2", "npm run build", "Creating the build"),
        ), title = "~/shop")
    }

    @Test
    fun agentErrors() = draw("agent-errors") {
        LiteStackTrace(
            "java.lang.IllegalStateException: The cart is empty\n\tat shop.Cart.total(Cart.kt:12)\n\tat shop.Checkout.pay(Checkout.kt:40)\n\tat java.util.ArrayList.forEach(ArrayList.java:1596)\n\tat android.os.Looper.loop(Looper.java:317)",
            excerpt = LiteStackExcerpt("fun total(): Int {\n  check(items.isNotEmpty()) { \"The cart is empty\" }\n  return items.sumOf { it.price }", 11, 12), onOpen = {},
        )
        LiteTestResults(listOf(
            LiteTestSuite("cart.test.ts", listOf(
                LiteTestCase("1", "adds an item", LiteTestStatus.Passed, 12), LiteTestCase("2", "removes an item", LiteTestStatus.Failed, 31, "Expected 1 item, got 2"),
                LiteTestCase("3", "keeps the total", LiteTestStatus.Passed, 8), LiteTestCase("4", "pays by card", LiteTestStatus.Skipped),
            )),
        ), onRerun = {})
    }

    @Test
    fun agentPanels() = draw("agent-panels") {
        LiteArtifactPanel("Landing page", Modifier.height(300.dp), "Web page", code = "<h1>Kyoto</h1>", version = 1, versions = 3, onDownload = {}, onFullScreenChange = {}, onClose = {}) {
            Text("Three days in Kyoto", Modifier.padding(LiteSpace.S4))
        }
        LiteArtifactPanel("Budget", Modifier.height(140.dp), writing = true, onClose = {}) { Text("Hotel, train, food", Modifier.padding(LiteSpace.S4)) }
        LiteWebPreview("Shop", Modifier.height(260.dp), address = "localhost:3000", status = LiteWebPreviewStatus.Error, onOpen = {})
    }

    @Test
    fun agentVoice() = draw("agent-voice") {
        LiteVoiceInput(LiteVoiceInputStatus.Idle, {}, {}, {})
        LiteVoiceInput(LiteVoiceInputStatus.Listening, {}, {}, {}, level = 0.7f)
        LiteVoiceInput(LiteVoiceInputStatus.Processing, {}, {}, {})
        LiteVoiceInput(LiteVoiceInputStatus.Error, {}, {}, {})
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S6), verticalAlignment = Alignment.CenterVertically) {
            LiteVoiceOrb(LiteVoiceOrbStatus.Speaking, level = 0.6f, showLabel = true)
            LiteVoiceOrb(LiteVoiceOrbStatus.Idle, size = LiteVoiceOrbSize.Small)
        }
        LiteTranscript(listOf(
            LiteTranscriptSegment("1", "Maya", 0f, 4f, "Shall we look at the plan for Kyoto?"), LiteTranscriptSegment("2", "Tom", 5f, 11f, "Yes. I would start with the temples in the east."),
            LiteTranscriptSegment("3", "Tom", 11f, 14f, "They are quiet before eight."), LiteTranscriptSegment("4", "Maya", 15f, 18f, "Good idea."),
        ), time = 8f, onSeek = {})
    }

    @Test
    fun agentImages() = draw("agent-images") {
        LiteImageGeneration(listOf(
            LiteGeneratedImage("1", "Blue", ColorPainter(LiteTheme.colors.primary)), LiteGeneratedImage("2", "Green", ColorPainter(LiteTheme.colors.success)),
            LiteGeneratedImage("3", "Red", status = LiteImageStatus.Creating, progress = 0.4f), LiteGeneratedImage("4", "Gray", status = LiteImageStatus.Error),
        ), prompt = "A quiet street in Kyoto at sunrise", ratio = 4f / 3, selectedId = "1", onSelect = {}, onDownload = {}, onRetry = {})
    }

    @Test
    fun agentWorkflow() = draw("agent-workflow") {
        LiteWorkflowCanvas(listOf(
            LiteWorkflowStep("a", "New order", "Trigger", LiteWorkStatus.Done), LiteWorkflowStep("b", "Check the stock", "Tool", LiteWorkStatus.Done),
            LiteWorkflowStep("c", "Ask the manager", "Over €500", LiteWorkStatus.Waiting), LiteWorkflowStep("d", "Write the email", "Model", LiteWorkStatus.Running),
            LiteWorkflowStep("e", "Send it"),
        ), listOf(LiteWorkflowLink("a", "b"), LiteWorkflowLink("b", "c", "Large"), LiteWorkflowLink("b", "d", "Small"), LiteWorkflowLink("c", "e"), LiteWorkflowLink("d", "e")),
            Modifier.height(480.dp), selectedId = "d", onSelect = {})
    }

    private val Pages = listOf(
        LiteSource("Kyoto travel guide", "https://www.example.com/kyoto"),
        LiteSource("Temples by season", "https://example.org/temples"),
        LiteSource("brief.pdf", address = "brief.pdf, page 4"),
    )

    @Composable
    private fun Sample() = Icon(CheckIcon, contentDescription = "Sample")

    private fun draw(name: String, tap: String? = null, content: @Composable ColumnScope.() -> Unit) = compose.drawToGallery(name, dark, tap, content)

    companion object {
        @JvmStatic
        @Parameters(name = "dark={0}")
        fun themes() = listOf(false, true)
    }
}

/** Draws [content] to build/gallery. With [tap], after a click on the element with that name. */
internal fun ComposeContentTestRule.drawToGallery(name: String, dark: Boolean, tap: String? = null, content: @Composable ColumnScope.() -> Unit) =
    drawToGallery(name, dark, tap, content) {}

/** The same, after [before]. */
internal fun ComposeContentTestRule.drawToGallery(name: String, dark: Boolean, tap: String? = null, content: @Composable ColumnScope.() -> Unit, before: () -> Unit) {
    setContent {
        LiteMaterialTheme(dark) {
            Column(
                Modifier.fillMaxSize().background(LiteTheme.colors.bg).padding(LiteSpace.S4),
                verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                content = content,
            )
        }
    }
    if (tap != null) onNodeWithContentDescription(tap).performClick()
    before()
    waitForIdle()
    // The last root is the open menu, dialog or sheet when there is one.
    val view = (onAllNodes(isRoot()).onLast().fetchSemanticsNode().root as ViewRootForTest).view.rootView
    val bitmap = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
    runOnUiThread { view.draw(Canvas(bitmap)) }
    val file = File("build/gallery/$name-${if (dark) "dark" else "light"}.png")
    file.parentFile?.mkdirs()
    file.outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
}
