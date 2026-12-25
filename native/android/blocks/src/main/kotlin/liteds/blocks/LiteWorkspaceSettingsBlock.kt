package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.input.KeyboardType
import liteds.components.LiteAlertDialog
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteExposedDropdownMenu
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The settings of a workspace, in [LiteWorkspaceSettingsBlock]. */
public data class LiteWorkspace(val name: String, val address: String, val language: String)

/** The words of [LiteWorkspaceSettingsBlock]. The defaults are an example: replace them with your own. */
public data class LiteWorkspaceSettingsContent(
    val title: String = "Workspace",
    val back: String = "Back",
    val lead: String = "These settings apply to everyone in Lite Design.",
    val logo: String = "Change logo",
    val logoHint: String = "A square PNG or SVG works best.",
    val name: String = "Name",
    val address: String = "Address",
    val addressPrefix: String = "example.com/",
    val addressHint: String = "Old links stop working when you change it.",
    val language: String = "Default language",
    val languages: List<String> = listOf("English", "Bahasa Indonesia"),
    val save: String = "Save changes",
    val delete: String = "Delete workspace",
    val deleteDetails: String = "Removes every project, file and member. You cannot undo this.",
    val question: String = "Delete “Lite Design”?",
    val questionText: String = "This removes 14 projects and access for 12 people. You cannot undo this.",
    val cancel: String = "Cancel",
)

/**
 * Name, logo, address and language of a workspace, with deletion kept apart at the end.
 *
 * @param workspace what is saved now.
 */
@Composable
public fun LiteWorkspaceSettingsBlock(
    workspace: LiteWorkspace,
    onSave: (LiteWorkspace) -> Unit,
    onChangeLogo: () -> Unit,
    onDelete: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteWorkspaceSettingsContent = LiteWorkspaceSettingsContent(),
) {
    var name by rememberSaveable(workspace) { mutableStateOf(workspace.name) }
    var address by rememberSaveable(workspace) { mutableStateOf(workspace.address) }
    var language by rememberSaveable(workspace) { mutableStateOf(workspace.language) }
    var asking by rememberSaveable { mutableStateOf(false) }
    val draft = LiteWorkspace(name.trim(), address.trim(), language)

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.lead, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .size(LiteSpace.S16)
                        .background(LiteTheme.colors.inverse, RoundedCornerShape(LitePlatform.RadiusCard))
                        .clearAndSetSemantics {},
                    Alignment.Center,
                ) { Text(workspace.name.take(1), color = LiteTheme.colors.bg, style = MaterialTheme.typography.headlineSmall) }
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                    LiteButton(onChangeLogo, variant = LiteButtonVariant.Outlined) { Text(content.logo) }
                    Text(content.logoHint, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                }
            }
            LiteTextField(name, { name = it }, Modifier.fillMaxWidth(), label = { Text(content.name) }, singleLine = true)
            LiteTextField(
                address,
                { address = it },
                Modifier.fillMaxWidth(),
                label = { Text(content.address) },
                prefix = { Text(content.addressPrefix) },
                supportingText = { Text(content.addressHint) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri),
            )
            LiteExposedDropdownMenu(
                content.languages,
                content.languages.indexOf(language).takeIf { it >= 0 },
                { language = content.languages[it] },
                content.language,
                Modifier.fillMaxWidth(),
            )
            LiteButton(
                { onSave(draft) },
                Modifier.fillMaxWidth(),
                enabled = draft != workspace && draft.name.isNotEmpty() && draft.address.isNotEmpty(),
            ) { Text(content.save) }
            LiteHorizontalDivider(Modifier.padding(vertical = LiteSpace.S2))
            Text(content.deleteDetails, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            LiteButton({ asking = true }, variant = LiteButtonVariant.Outlined, destructive = true) { Text(content.delete) }
        }
    }
    if (asking) {
        AskDialog(content.question, content.questionText, content.delete, content.cancel, { asking = false }, onDelete)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

@Composable
private fun AskDialog(question: String, text: String, action: String, cancel: String, onClose: () -> Unit, onConfirm: () -> Unit) {
    LiteAlertDialog(
        onDismissRequest = onClose,
        title = { Text(question) },
        text = { Text(text) },
        confirmButton = {
            LiteButton(
                {
                    onClose()
                    onConfirm()
                },
                variant = LiteButtonVariant.Text,
                destructive = true,
            ) { Text(action) }
        },
        dismissButton = { LiteButton(onClose, variant = LiteButtonVariant.Text) { Text(cancel) } },
    )
}
