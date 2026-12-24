package liteds.blocks

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import liteds.components.LiteAlertDialog
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteTheme

/** The words of [LiteConfirmDeleteBlock]. The defaults are an example: replace them with your own. */
public data class LiteConfirmDeleteContent(
    val title: String = "Project",
    val back: String = "Back",
    val rename: String = "Rename",
    val move: String = "Move to folder",
    val deleteRow: String = "Delete project",
    val question: String = "Delete “Website redesign”?",
    val text: String = "Its files and tasks will be deleted. You can’t undo this.",
    val cancel: String = "Cancel",
    val delete: String = "Delete",
)

/**
 * A dialog that asks before something that cannot be undone. The title names the thing, and the button says what it does.
 *
 * @param initiallyAsking opens the dialog with the screen.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteConfirmDeleteBlock(
    onDelete: () -> Unit,
    onRename: () -> Unit,
    onMove: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    initiallyAsking: Boolean = false,
    content: LiteConfirmDeleteContent = LiteConfirmDeleteContent(),
) {
    var asking by rememberSaveable { mutableStateOf(initiallyAsking) }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
    ) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            LiteListItem({ Text(content.rename) }, onClick = onRename)
            LiteListItem({ Text(content.move) }, onClick = onMove)
            LiteListItem({ Text(content.deleteRow, color = LiteTheme.colors.danger) }, onClick = { asking = true })
        }
    }
    if (asking) {
        LiteAlertDialog(
            onDismissRequest = { asking = false },
            title = { Text(content.question) },
            text = { Text(content.text) },
            confirmButton = {
                LiteButton(
                    {
                        asking = false
                        onDelete()
                    },
                    variant = LiteButtonVariant.Text,
                    destructive = true,
                ) { Text(content.delete) }
            },
            dismissButton = { LiteButton({ asking = false }, variant = LiteButtonVariant.Text) { Text(content.cancel) } },
        )
    }
}
