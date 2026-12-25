package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.semantics
import java.util.UUID
import kotlinx.coroutines.launch
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteFile
import liteds.components.LiteFileActions
import liteds.components.LiteFileKind
import liteds.components.LiteFileManager
import liteds.components.LiteLinearProgressIndicator
import liteds.components.LiteSnackbarHost
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteFileBrowserBlock]. The defaults are an example: replace them with your own. */
public data class LiteFileBrowserContent(
    val title: String = "Files",
    val allFiles: String = "All files",
    val storage: String = "Storage",
    val used: String = "6.4 of 15 GB",
    val more: String = "Get more",
    val undo: String = "Undo",
    val deleted: (count: Int) -> String = { if (it == 1) "1 item deleted" else "$it items deleted" },
    /** When something was changed right now. */
    val now: String = "Today",
)

/** The example files of [LiteFileBrowserBlock]. */
public val LiteExampleFiles: List<LiteFile> = listOf(
    LiteFile("design", "Design", LiteFileKind.Folder, changed = "Today"),
    LiteFile("contracts", "Contracts", LiteFileKind.Folder, changed = "Monday"),
    LiteFile("plan", "Plan for spring.txt", LiteFileKind.Document, size = 18_400, changed = "Today"),
    LiteFile("budget", "Budget 2027.pdf", LiteFileKind.Pdf, size = 412_000, changed = "Yesterday"),
    LiteFile("film", "Short film.mp4", LiteFileKind.Video, size = 48_600_000, changed = "12 Dec"),
    LiteFile("old", "Old site.zip", LiteFileKind.Archive, size = 126_000_000, changed = "3 Nov"),
    LiteFile("cover", "Cover.png", LiteFileKind.Image, "design", 2_300_000, "Yesterday"),
    LiteFile("voice", "How we write.txt", LiteFileKind.Document, "design", 9_100, "9 Dec"),
    LiteFile("harbor", "Harbor Labs.pdf", LiteFileKind.Pdf, "contracts", 230_000, "Monday"),
)

/**
 * The files of a team: folders, a list or a grid, new names, and a way back after deleting.
 *
 * @param storage how much of the storage is used, from 0 to 1.
 * @param onFilesChange gets all files after a change.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteFileBrowserBlock(
    files: List<LiteFile>,
    onFilesChange: (List<LiteFile>) -> Unit,
    onOpen: (fileId: String) -> Unit,
    storage: Float,
    onMoreStorage: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteFileBrowserContent = LiteFileBrowserContent(),
    bottomBar: @Composable () -> Unit = {},
) {
    val scope = rememberCoroutineScope()
    val messages = remember { SnackbarHostState() }
    val change by rememberUpdatedState(onFilesChange)
    val actions = LiteFileActions(
        onOpen = { onOpen(it.id) },
        onRename = { id, name -> onFilesChange(files.map { if (it.id == id) it.copy(name = name, changed = content.now) else it }) },
        onDelete = { id ->
            // A folder takes what is in it along.
            val gone = mutableSetOf(id)
            while (files.any { it.parent in gone && gone.add(it.id) }) Unit
            onFilesChange(files.filter { it.id !in gone })
            scope.launch {
                messages.currentSnackbarData?.dismiss()
                val result = messages.showSnackbar(content.deleted(gone.size), content.undo, duration = SnackbarDuration.Long)
                if (result == SnackbarResult.ActionPerformed) change(files)
            }
        },
        onMove = { id, parent -> onFilesChange(files.map { if (it.id == id) it.copy(parent = parent) else it }) },
        onNewFolder = { name, parent ->
            onFilesChange(files + LiteFile(UUID.randomUUID().toString(), name, LiteFileKind.Folder, parent, changed = content.now))
        },
    )

    Scaffold(
        modifier = modifier,
        topBar = { LiteTopAppBar({ Text(content.title) }) },
        bottomBar = bottomBar,
        snackbarHost = { LiteSnackbarHost(messages) },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            LiteFileManager(files, actions, title = content.allFiles)
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f).semantics(mergeDescendants = true) {}, Arrangement.spacedBy(LiteSpace.S2)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                        Text(content.storage, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall)
                        Text(content.used, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                    LiteLinearProgressIndicator({ storage }, Modifier.fillMaxWidth())
                }
                LiteButton(onMoreStorage, variant = LiteButtonVariant.Outlined) { Text(content.more) }
            }
        }
    }
}
