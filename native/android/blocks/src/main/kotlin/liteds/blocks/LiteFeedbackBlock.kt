package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteCard
import liteds.components.LiteIconButton
import liteds.components.LiteLinearProgressIndicator
import liteds.components.LiteListItem
import liteds.components.LiteSnackbarHost
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One file in [LiteFeedbackBlock]. */
public data class LiteUpload(val name: String, val isDone: Boolean)

/** The words of [LiteFeedbackBlock]. The defaults are an example: replace them with your own. */
public data class LiteFeedbackContent(
    val title: String = "Uploads",
    val back: String = "Back",
    val progress: (done: Int, total: Int) -> String = { done, total ->
        if (done < total) "Uploading $done of $total files" else "$total files uploaded"
    },
    val done: String = "Done",
    val waiting: String = "Waiting",
    val undo: String = "Undo",
)

/**
 * Progress while something runs, and a snackbar when it is done.
 *
 * @param message what just happened, such as "Upload removed"; the snackbar shows each new message once.
 * @param onUndo called when people undo what [message] says; leave it out when it can't be undone.
 * @param onMessageShown called when the snackbar is gone: clear [message] here.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteFeedbackBlock(
    uploads: List<LiteUpload>,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    message: String? = null,
    onUndo: (() -> Unit)? = null,
    onMessageShown: () -> Unit = {},
    content: LiteFeedbackContent = LiteFeedbackContent(),
) {
    val snackbar = remember { SnackbarHostState() }
    val done = uploads.count { it.isDone }
    LaunchedEffect(message) {
        if (message != null) {
            val result = snackbar.showSnackbar(message, actionLabel = if (onUndo == null) null else content.undo)
            if (result == SnackbarResult.ActionPerformed) onUndo?.invoke()
            onMessageShown()
        }
    }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
        snackbarHost = { LiteSnackbarHost(snackbar) },
    ) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item {
                LiteCard(Modifier.fillMaxWidth().padding(LiteSpace.S4)) {
                    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                        Text(
                            content.progress(done, uploads.size),
                            Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                            style = MaterialTheme.typography.titleMedium,
                        )
                        LiteLinearProgressIndicator({ if (uploads.isEmpty()) 0f else done.toFloat() / uploads.size }, Modifier.fillMaxWidth())
                    }
                }
            }
            items(uploads, key = { it.name }) { upload ->
                LiteListItem(
                    { Text(upload.name) },
                    leading = {
                        Box(Modifier.size(LiteSpace.S10).background(LiteTheme.colors.primarySubtle, CircleShape), Alignment.Center) {
                            Icon(LiteBlockIcons.Image, contentDescription = null, tint = LiteTheme.colors.link)
                        }
                    },
                    trailing = { Text(if (upload.isDone) content.done else content.waiting) },
                )
            }
        }
    }
}
