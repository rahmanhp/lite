package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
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
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardType
import liteds.components.LiteButton
import liteds.components.LiteIconButton
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteResetPasswordBlock]. The defaults are an example: replace them with your own. */
public data class LiteResetPasswordContent(
    val title: String = "Reset password",
    val back: String = "Back",
    val lead: String = "Enter the email for your account. We’ll send a link to reset your password.",
    val email: String = "Email",
    val hint: String = "The link works for 30 minutes.",
    val send: String = "Send link",
    val sent: String = "If this email has an account, the link is on its way.",
)

/**
 * One field to get a reset link by email. After sending it shows the same message whether or not the email has an account,
 * so nobody can find out who has one.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteResetPasswordBlock(
    onSend: (email: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteResetPasswordContent = LiteResetPasswordContent(),
) {
    var email by rememberSaveable { mutableStateOf("") }
    var sent by rememberSaveable { mutableStateOf(false) }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
        bottomBar = {
            LiteButton(
                {
                    onSend(email.trim())
                    sent = true
                },
                Modifier.navigationBarsPadding().imePadding().padding(LiteSpace.S4).fillMaxWidth(),
                enabled = "@" in email,
            ) { Text(content.send) }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.lead, color = LiteTheme.colors.fgMuted)
            LiteTextField(
                email,
                {
                    email = it
                    sent = false
                },
                Modifier.fillMaxWidth().semantics { contentType = ContentType.EmailAddress },
                label = { Text(content.email) },
                supportingText = {
                    Text(if (sent) content.sent else content.hint, Modifier.semantics { liveRegion = LiveRegionMode.Polite })
                },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
            )
        }
    }
}
