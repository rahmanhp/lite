package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.layout.AnimatedPane
import androidx.compose.material3.adaptive.layout.ListDetailPaneScaffoldRole
import androidx.compose.material3.adaptive.layout.PaneAdaptedValue
import androidx.compose.material3.adaptive.navigation.NavigableListDetailPaneScaffold
import androidx.compose.material3.adaptive.navigation.rememberListDetailPaneScaffoldNavigator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.key
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import java.util.UUID
import kotlinx.coroutines.launch
import liteds.components.LiteDataTone
import liteds.components.LiteExtendedFab
import liteds.components.LiteIconButton
import liteds.components.LiteInlineEdit
import liteds.components.LiteRichText
import liteds.components.LiteRichTextEditor
import liteds.components.LiteStatusIndicator
import liteds.components.LiteTopAppBar
import liteds.components.LiteTreeItem
import liteds.components.LiteTreeView
import liteds.components.LiteVerticalDivider
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A note in [LiteNoteEditorBlock]. [folder] is the id of its folder. */
public data class LiteNote(val id: String, val folder: String, val title: String, val text: LiteRichText = LiteRichText())

/** The words of [LiteNoteEditorBlock]. The defaults are an example: replace them with your own. */
public data class LiteNoteEditorContent(
    val title: String = "Notes",
    val add: String = "New note",
    val untitled: String = "Untitled",
    val name: String = "Title",
    val text: String = "Text of the note",
    val placeholder: String = "Write something",
    val saving: String = "Saving",
    val saved: String = "Saved",
    val back: String = "Back to notes",
    val nothingOpen: String = "Choose a note to read it here.",
    /** An id with its name. A new note goes in the last one. */
    val folders: List<Pair<String, String>> = listOf("team" to "Team", "own" to "Only you"),
    val notes: List<LiteNote> = listOf(
        LiteNote(
            "kickoff",
            "team",
            "Kickoff, spring campaign",
            LiteRichText.fromHtml(
                "<p>Goal: <strong>500 new sign-ups</strong> before the end of March.</p><ul><li>Dina writes the page</li>" +
                    "<li>Bima plans the letters</li><li>Nadia sets up the numbers</li></ul><p>We meet again on Thursday.</p>",
            ),
        ),
        LiteNote("retro", "team", "What went well", LiteRichText.fromHtml("<p>The checklist saved us a day.</p>")),
        LiteNote("ideas", "own", "Ideas for later", LiteRichText.fromHtml("<p>A page that shows every change of the year.</p>")),
    ),
)

/**
 * Notes in folders: the list and the open note side by side on a tablet, one at a time on a phone. The title is edited in place,
 * and saving happens by itself.
 *
 * @param notes start with the ones of [LiteNoteEditorContent].
 * @param onNotesChange save here, a moment after people stop typing.
 * @param isSaving true while the last change is on its way.
 * @param initialId the note that is open first.
 */
@OptIn(ExperimentalMaterial3AdaptiveApi::class, ExperimentalMaterial3Api::class)
@Composable
public fun LiteNoteEditorBlock(
    notes: List<LiteNote>,
    onNotesChange: (List<LiteNote>) -> Unit,
    isSaving: Boolean,
    modifier: Modifier = Modifier,
    initialId: String? = null,
    content: LiteNoteEditorContent = LiteNoteEditorContent(),
) {
    val navigator = rememberListDetailPaneScaffoldNavigator<String>()
    val scope = rememberCoroutineScope()
    LaunchedEffect(initialId) {
        if (initialId != null) navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, initialId)
    }
    val openId = navigator.currentDestination?.contentKey
    val sideBySide = navigator.scaffoldValue[ListDetailPaneScaffoldRole.List] == PaneAdaptedValue.Expanded &&
        navigator.scaffoldValue[ListDetailPaneScaffoldRole.Detail] == PaneAdaptedValue.Expanded
    val open = { id: String ->
        scope.launch { navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, id) }
        Unit
    }

    NavigableListDetailPaneScaffold(
        navigator,
        modifier = modifier.background(LiteTheme.colors.bg),
        listPane = {
            AnimatedPane {
                Row {
                    Scaffold(
                        Modifier.weight(1f),
                        topBar = { LiteTopAppBar({ Text(content.title) }) },
                        floatingActionButton = {
                            LiteExtendedFab(
                                { Text(content.add) },
                                { Icon(LiteBlockIcons.Add, content.add) },
                                {
                                    val note = LiteNote(UUID.randomUUID().toString(), content.folders.last().first, "")
                                    onNotesChange(notes + note)
                                    open(note.id)
                                },
                            )
                        },
                    ) { padding ->
                        Column(Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S2)) {
                            LiteTreeView(
                                content.folders.map { (id, name) ->
                                    LiteTreeItem(
                                        id,
                                        name,
                                        children = notes.filter { it.folder == id }.map { LiteTreeItem(it.id, it.title.ifEmpty { content.untitled }) },
                                    )
                                },
                                if (sideBySide) openId else null,
                                { item -> if (notes.any { it.id == item.id }) open(item.id) },
                                initiallyOpen = content.folders.map { it.first }.toSet(),
                            )
                        }
                    }
                    if (sideBySide) LiteVerticalDivider()
                }
            }
        },
        detailPane = {
            AnimatedPane {
                val note = notes.find { it.id == openId }
                if (note == null) {
                    Box(Modifier.fillMaxSize(), Alignment.Center) { Text(content.nothingOpen, color = LiteTheme.colors.fgMuted) }
                } else {
                    key(note.id) {
                        OpenNote(
                            note,
                            isSaving,
                            content,
                            { next -> onNotesChange(notes.map { if (it.id == next.id) next else it }) },
                            if (sideBySide) null else ({ scope.launch { navigator.navigateBack() } }),
                        )
                    }
                }
            }
        },
    )
}

/** @param onBack null where the list stays next to the note. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun OpenNote(note: LiteNote, isSaving: Boolean, content: LiteNoteEditorContent, onChange: (LiteNote) -> Unit, onBack: (() -> Unit)?) {
    Scaffold(
        topBar = {
            LiteTopAppBar(
                {},
                navigationIcon = { if (onBack != null) LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
                actions = {
                    LiteStatusIndicator(
                        if (isSaving) content.saving else content.saved,
                        Modifier.padding(end = LiteSpace.S4).semantics { liveRegion = LiveRegionMode.Polite },
                        if (isSaving) LiteDataTone.Blue else LiteDataTone.Green,
                        pulse = isSaving,
                        small = true,
                    )
                },
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).imePadding().verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            Arrangement.spacedBy(LiteSpace.S3),
        ) {
            LiteInlineEdit(
                note.title,
                {
                    onChange(note.copy(title = it))
                    true
                },
                content.name,
                placeholder = content.untitled,
                style = MaterialTheme.typography.headlineSmall,
            )
            LiteRichTextEditor(note.text, { onChange(note.copy(text = it)) }, content.text, placeholder = content.placeholder)
        }
    }
}
