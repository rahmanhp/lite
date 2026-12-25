package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import liteds.components.LiteAction
import liteds.components.LiteActionBar
import liteds.components.LiteCheckbox
import liteds.components.LiteDataTone
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteSnackbarHost
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One row of [LiteBulkEditBlock]. */
public data class LiteBulkTask(val id: String, val name: String, val team: String, val isDone: Boolean = false)

/** The words of [LiteBulkEditBlock]. The defaults are an example: replace them with your own. */
public data class LiteBulkEditContent(
    val title: String = "Tasks",
    val all: String = "Select all",
    val done: String = "Mark as done",
    val archive: String = "Archive",
    val remove: String = "Delete",
    val undo: String = "Undo",
    val empty: String = "Nothing left here.",
    val isDone: String = "Done",
    val marked: (Int) -> String = { "$it marked as done" },
    val archived: (Int) -> String = { "$it archived" },
    val removed: (Int) -> String = { "$it deleted" },
    val tasks: List<LiteBulkTask> = listOf(
        LiteBulkTask("copy", "Rewrite the pricing page", "Marketing"),
        LiteBulkTask("logos", "Collect customer logos", "Marketing"),
        LiteBulkTask("invoice", "Send December invoices", "Finance"),
        LiteBulkTask("backup", "Test the backup", "Engineering", isDone = true),
        LiteBulkTask("guide", "Update the welcome guide", "Support"),
    ),
)

/**
 * A list to clean up in one go: select rows, act on all of them from the bar, and undo when it was a mistake.
 *
 * @param tasks start with the ones of [LiteBulkEditContent].
 * @param onTasksChange gets the tasks after each action, and the old ones after Undo.
 * @param initialSelection the ids that are selected first.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteBulkEditBlock(
    tasks: List<LiteBulkTask>,
    onTasksChange: (List<LiteBulkTask>) -> Unit,
    modifier: Modifier = Modifier,
    initialSelection: Set<String> = emptySet(),
    content: LiteBulkEditContent = LiteBulkEditContent(),
) {
    var selected by remember { mutableStateOf(initialSelection) }
    val snackbar = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    val change by rememberUpdatedState(onTasksChange)
    val chosen = tasks.filter { it.id in selected }
    val run = { told: String, next: List<LiteBulkTask> ->
        val before = tasks
        selected = emptySet()
        change(next)
        scope.launch {
            snackbar.currentSnackbarData?.dismiss()
            if (snackbar.showSnackbar(told, content.undo, duration = SnackbarDuration.Long) == SnackbarResult.ActionPerformed) change(before)
        }
        Unit
    }

    Scaffold(
        modifier = modifier,
        topBar = { LiteTopAppBar({ Text(content.title) }) },
        snackbarHost = { LiteSnackbarHost(snackbar) },
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(padding)) {
            if (tasks.isEmpty()) Text(content.empty, Modifier.align(Alignment.Center), color = LiteTheme.colors.fgMuted)
            LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 88.dp)) {
                if (tasks.isNotEmpty()) {
                    item {
                        SelectRow(chosen.size == tasks.size, { on -> selected = if (on) tasks.map { it.id }.toSet() else emptySet() }) {
                            Text(content.all, color = LiteTheme.colors.fgMuted)
                        }
                        LiteHorizontalDivider()
                    }
                }
                items(tasks, key = { it.id }) { task ->
                    SelectRow(task.id in selected, { on -> selected = if (on) selected + task.id else selected - task.id }) {
                        Column(Modifier.weight(1f)) {
                            Text(task.name)
                            Text(task.team, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                        }
                        if (task.isDone) Pill(content.isDone, LiteTheme.colors.success, LiteTheme.colors.successSubtle)
                    }
                }
            }
            LiteActionBar(
                chosen.size,
                { selected = emptySet() },
                listOf(
                    LiteAction(content.done, LiteBlockIcons.CheckCircle) {
                        run(content.marked(chosen.size), tasks.map { if (it.id in selected) it.copy(isDone = true) else it })
                    },
                    LiteAction(content.archive, LiteBlockIcons.Archive) { run(content.archived(chosen.size), tasks - chosen.toSet()) },
                    LiteAction(content.remove, LiteBlockIcons.Trash, LiteDataTone.Red) { run(content.removed(chosen.size), tasks - chosen.toSet()) },
                ),
                Modifier.align(Alignment.BottomCenter).padding(LiteSpace.S4),
            )
        }
    }
}

/** The whole row is the checkbox, so it is easy to hit and TalkBack reads it once. */
@Composable
private fun SelectRow(isSelected: Boolean, onSelect: (Boolean) -> Unit, content: @Composable RowScope.() -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .background(if (isSelected) LiteTheme.colors.primarySubtle else LiteTheme.colors.bg)
            .toggleable(isSelected, role = Role.Checkbox, onValueChange = onSelect)
            .padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S3),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        LiteCheckbox(isSelected, onCheckedChange = null)
        content()
    }
}

@Composable
private fun Pill(text: String, color: Color, container: Color) {
    Text(
        text,
        Modifier.background(container, CircleShape).padding(horizontal = LiteSpace.S2, vertical = 2.dp),
        color = color,
        style = MaterialTheme.typography.labelMedium,
    )
}
