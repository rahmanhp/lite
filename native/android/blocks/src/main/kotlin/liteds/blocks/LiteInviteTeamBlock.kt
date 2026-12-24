package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteIconButton
import liteds.components.LiteInputChip
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace

/** The words of [LiteInviteTeamBlock]. The defaults are an example: replace them with your own. */
public data class LiteInviteTeamContent(
    val title: String = "Invite your team",
    val back: String = "Back",
    val email: String = "Email",
    val hint: String = "Press Enter to add",
    val emailError: String = "Enter a full email, like name@example.com.",
    val remove: (email: String) -> String = { "Remove $it" },
    val send: String = "Send invites",
    val skip: String = "Skip for now",
)

/**
 * Invite people by email, shown as chips you can remove. Each email is checked before it becomes a chip.
 *
 * @param people the emails that are already added when the screen opens.
 */
@OptIn(ExperimentalLayoutApi::class, ExperimentalMaterial3Api::class)
@Composable
public fun LiteInviteTeamBlock(
    onSend: (emails: List<String>) -> Unit,
    onSkip: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    people: List<String> = emptyList(),
    content: LiteInviteTeamContent = LiteInviteTeamContent(),
) {
    var added by rememberSaveable { mutableStateOf(people) }
    var typed by rememberSaveable { mutableStateOf("") }
    var wrong by rememberSaveable { mutableStateOf(false) }

    // Adds what is typed. False when it isn't an email.
    fun add(): Boolean {
        val email = typed.trim()
        if (email.isEmpty()) return true
        wrong = !Regex("""\S+@\S+\.\S+""").matches(email)
        if (wrong) return false
        added = (added + email).distinct()
        typed = ""
        return true
    }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
        bottomBar = {
            Column(
                Modifier.navigationBarsPadding().imePadding().padding(LiteSpace.S4),
                verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
            ) {
                LiteButton(
                    { if (add()) onSend(added) },
                    Modifier.fillMaxWidth(),
                    enabled = added.isNotEmpty() || typed.isNotBlank(),
                ) { Text(content.send) }
                LiteButton(onSkip, Modifier.fillMaxWidth(), LiteButtonVariant.Text) { Text(content.skip) }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        ) {
            LiteTextField(
                typed,
                {
                    typed = it
                    wrong = false
                },
                Modifier.fillMaxWidth(),
                label = { Text(content.email) },
                supportingText = { Text(if (wrong) content.emailError else content.hint) },
                isError = wrong,
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { add() }),
            )
            FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                added.forEach { email ->
                    LiteInputChip(
                        selected = false,
                        onClick = { added = added - email },
                        label = { Text(email) },
                        trailingIcon = { Icon(LiteBlockIcons.Close, content.remove(email), Modifier.size(LitePlatform.IconInline)) },
                    )
                }
            }
        }
    }
}
