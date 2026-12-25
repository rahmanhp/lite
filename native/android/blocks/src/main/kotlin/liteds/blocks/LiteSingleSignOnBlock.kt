package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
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
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteSingleSignOnBlock]. The defaults are an example: replace them with your own. */
public data class LiteSingleSignOnContent(
    val title: String = "Sign in with your company",
    val back: String = "Back",
    val lead: String = "Use your work email. We will open your company’s sign-in page.",
    val email: String = "Work email",
    val hint: String = "We look up your company by the part after @.",
    val found: (company: String) -> String = { "You will continue at $it." },
    val submit: String = "Continue",
    val or: String = "or",
    val passkey: String = "Use a passkey",
    val password: String = "Sign in with a password",
)

/**
 * Single sign-on by work email, which says where people go next, with a passkey and a password as other ways in.
 *
 * @param companyOf the name of the company with this domain, such as "example.com", or null when you don't know it.
 */
@Composable
public fun LiteSingleSignOnBlock(
    onContinue: (email: String) -> Unit,
    onPasskey: () -> Unit,
    onPassword: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    initialEmail: String = "",
    companyOf: (domain: String) -> String? = { null },
    content: LiteSingleSignOnContent = LiteSingleSignOnContent(),
) {
    var email by rememberSaveable { mutableStateOf(initialEmail) }
    val domain = email.trim().substringAfter('@', "").lowercase()
    val company = if (domain.isEmpty()) null else companyOf(domain)
    val canContinue = domain.contains('.') && !email.trim().startsWith('@')

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.lead, color = LiteTheme.colors.fgMuted)
            LiteTextField(
                email,
                { email = it },
                Modifier.fillMaxWidth().semantics { contentType = ContentType.EmailAddress },
                label = { Text(content.email) },
                supportingText = {
                    Text(company?.let(content.found) ?: content.hint, Modifier.semantics { liveRegion = LiveRegionMode.Polite })
                },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Go),
                keyboardActions = KeyboardActions(onGo = { if (canContinue) onContinue(email.trim()) }),
            )
            LiteButton({ onContinue(email.trim()) }, Modifier.fillMaxWidth(), enabled = canContinue) { Text(content.submit) }
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                LiteHorizontalDivider(Modifier.weight(1f))
                Text(content.or, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                LiteHorizontalDivider(Modifier.weight(1f))
            }
            LiteButton(onPasskey, Modifier.fillMaxWidth(), LiteButtonVariant.Outlined) {
                Icon(LiteBlockIcons.Fingerprint, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline))
                Text(content.passkey)
            }
            LiteButton(onPassword, Modifier.fillMaxWidth(), LiteButtonVariant.Text) { Text(content.password) }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}
