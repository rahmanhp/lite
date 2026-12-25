package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import kotlinx.coroutines.launch
import liteds.components.LiteButton
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteSnackbarHost
import liteds.components.LiteSwitch
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Something the assistant remembers, in [LiteAssistantMemoryBlock]. */
public data class LiteMemory(val id: String, val text: String, val from: String)

/** The words of [LiteAssistantMemoryBlock]. The defaults are an example: replace them with your own. */
public data class LiteAssistantMemoryContent(
    val title: String = "Memory",
    val back: String = "Back",
    val use: String = "Use memory",
    val useDetails: String = "Turn it off to start every chat fresh. Nothing is deleted.",
    val memories: List<LiteMemory> = listOf(
        LiteMemory("1", "Writes in Bahasa Indonesia with the team, in English for the site.", "From “Launch week plan”"),
        LiteMemory("2", "Prefers short answers with the conclusion first.", "From “Survey questions”"),
        LiteMemory("3", "Works on the Lite design system.", "Added by you"),
    ),
    val forget: (text: String) -> String = { "Forget: $it" },
    val forgotten: String = "Memory removed.",
    val undo: String = "Undo",
    val empty: String = "Nothing remembered yet.",
    val field: String = "Something to remember",
    val add: String = "Add",
)

/**
 * Everything the assistant remembers, in plain sentences: read it, remove one with Undo, add one, or turn it all off.
 *
 * @param memories what it remembers now, to start with the ones in [content].
 * @param onRestore the person took back the last removal: add this memory again where it was.
 */
@Composable
public fun LiteAssistantMemoryBlock(
    isOn: Boolean,
    onChange: (Boolean) -> Unit,
    memories: List<LiteMemory>,
    onForget: (LiteMemory) -> Unit,
    onRestore: (memory: LiteMemory, index: Int) -> Unit,
    onAdd: (text: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteAssistantMemoryContent = LiteAssistantMemoryContent(),
) {
    val snackbar = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    var draft by rememberSaveable { mutableStateOf("") }
    val add = {
        if (draft.isNotBlank()) {
            onAdd(draft.trim())
            draft = ""
        }
    }

    Scaffold(
        modifier = modifier,
        topBar = { BackBar(content.title, content.back, onBack) },
        snackbarHost = { LiteSnackbarHost(snackbar) },
        bottomBar = {
            Row(
                Modifier.navigationBarsPadding().imePadding().padding(LiteSpace.S4, LiteSpace.S2),
                Arrangement.spacedBy(LiteSpace.S2),
                Alignment.CenterVertically,
            ) {
                LiteTextField(
                    draft,
                    { draft = it },
                    Modifier.weight(1f),
                    label = { Text(content.field) },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                    keyboardActions = KeyboardActions(onDone = { add() }),
                )
                LiteButton(add, enabled = draft.isNotBlank()) { Text(content.add) }
            }
        },
    ) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item { SwitchRow(content.use, isOn, onChange, content.useDetails) }
            item { LiteHorizontalDivider(Modifier.padding(vertical = LiteSpace.S2)) }
            if (memories.isEmpty()) {
                item {
                    Text(
                        content.empty,
                        Modifier.fillMaxWidth().padding(LiteSpace.S6),
                        color = LiteTheme.colors.fgMuted,
                        textAlign = TextAlign.Center,
                    )
                }
            }
            itemsIndexed(memories, key = { _, memory -> memory.id }) { index, memory ->
                LiteListItem(
                    { Text(memory.text) },
                    Modifier.animateItem(),
                    supporting = { Text(memory.from) },
                    trailing = {
                        LiteIconButton(
                            {
                                onForget(memory)
                                scope.launch {
                                    snackbar.currentSnackbarData?.dismiss()
                                    val result = snackbar.showSnackbar(content.forgotten, content.undo)
                                    if (result == SnackbarResult.ActionPerformed) onRestore(memory, index)
                                }
                            },
                        ) { Icon(LiteBlockIcons.Trash, content.forget(memory.text)) }
                    },
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

/** The whole row is the switch, so it is easy to hit and TalkBack reads it once. */
@Composable
private fun SwitchRow(title: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit, details: String) {
    LiteListItem(
        { Text(title) },
        Modifier.toggleable(checked, role = Role.Switch, onValueChange = onCheckedChange),
        supporting = { Text(details) },
        trailing = { LiteSwitch(checked, onCheckedChange = null, showCheck = true) },
    )
}
