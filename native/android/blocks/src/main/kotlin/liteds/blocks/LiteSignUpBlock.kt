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
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCheckbox
import liteds.components.LiteIconButton
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace

/** The words of [LiteSignUpBlock]. The defaults are an example: replace them with your own. */
public data class LiteSignUpContent(
    val title: String = "Create account",
    val back: String = "Back",
    val name: String = "Name",
    val email: String = "Email",
    val emailError: String = "Enter a full email, like name@example.com.",
    val password: String = "Password",
    val passwordHint: String = "At least 8 characters",
    val terms: String = "I agree to the Terms and Privacy",
    val readTerms: String = "Read the Terms and Privacy",
    val createAccount: String = "Create account",
)

/**
 * The few details an account needs, with the terms next to the button. The button works once the terms are accepted; what is
 * wrong shows under its field, and what was typed stays.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteSignUpBlock(
    onSignUp: (name: String, email: String, password: String) -> Unit,
    onBack: () -> Unit,
    onReadTerms: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteSignUpContent = LiteSignUpContent(),
) {
    var name by rememberSaveable { mutableStateOf("") }
    var email by rememberSaveable { mutableStateOf("") }
    // Not saved with the screen: a password should not be written to disk.
    var password by remember { mutableStateOf("") }
    var accepted by rememberSaveable { mutableStateOf(false) }
    var checked by rememberSaveable { mutableStateOf(false) }
    val emailWrong = !Regex("""\S+@\S+\.\S+""").matches(email.trim())
    val passwordShort = password.length < 8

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
                    checked = true
                    if (!emailWrong && !passwordShort) onSignUp(name.trim(), email.trim(), password)
                },
                Modifier.navigationBarsPadding().imePadding().padding(LiteSpace.S4).fillMaxWidth(),
                enabled = accepted,
            ) { Text(content.createAccount) }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            LiteTextField(
                name,
                { name = it },
                Modifier.fillMaxWidth().semantics { contentType = ContentType.PersonFullName },
                label = { Text(content.name) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
            )
            LiteTextField(
                email,
                { email = it },
                Modifier.fillMaxWidth().semantics { contentType = ContentType.NewUsername + ContentType.EmailAddress },
                label = { Text(content.email) },
                supportingText = if (checked && emailWrong) ({ Text(content.emailError) }) else null,
                isError = checked && emailWrong,
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next),
            )
            LiteTextField(
                password,
                { password = it },
                Modifier.fillMaxWidth().semantics { contentType = ContentType.NewPassword },
                label = { Text(content.password) },
                supportingText = { Text(content.passwordHint) },
                isError = checked && passwordShort,
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
            )
            Column {
                LiteCheckbox(accepted, { accepted = it }, content.terms)
                LiteButton(onReadTerms, variant = LiteButtonVariant.Text) { Text(content.readTerms) }
            }
        }
    }
}
