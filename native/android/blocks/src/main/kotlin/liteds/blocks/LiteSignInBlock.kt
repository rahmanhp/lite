package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteTextField
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteSignInBlock]. The defaults are an example: replace them with your own. */
public data class LiteSignInContent(
    val title: String = "Sign in to Lite",
    val lead: String = "Welcome back. Enter your details to continue.",
    val email: String = "Email",
    val password: String = "Password",
    val forgotPassword: String = "Forgot password?",
    val signIn: String = "Sign in",
    val createAccount: String = "Create account",
)

/**
 * Email and password, with a way to reset the password or create an account. The main button stays at the bottom, within
 * reach of the thumb. The fields tell Android what they hold, so it offers saved passwords.
 */
@Composable
public fun LiteSignInBlock(
    onSignIn: (email: String, password: String) -> Unit,
    onForgotPassword: () -> Unit,
    onCreateAccount: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteSignInContent = LiteSignInContent(),
) {
    var email by rememberSaveable { mutableStateOf("") }
    // Not saved with the screen: a password should not be written to disk.
    var password by remember { mutableStateOf("") }
    val signIn = { onSignIn(email.trim(), password) }

    Scaffold(
        modifier = modifier,
        bottomBar = {
            Column(
                Modifier.navigationBarsPadding().imePadding().padding(LiteSpace.S4),
                verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
            ) {
                LiteButton(signIn, Modifier.fillMaxWidth()) { Text(content.signIn) }
                LiteButton(onCreateAccount, Modifier.fillMaxWidth(), LiteButtonVariant.Outlined) { Text(content.createAccount) }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Column(Modifier.padding(top = LiteSpace.S6), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineMedium)
                Text(content.lead, color = LiteTheme.colors.fgMuted)
            }
            LiteTextField(
                email,
                { email = it },
                Modifier.fillMaxWidth().semantics { contentType = ContentType.EmailAddress },
                label = { Text(content.email) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next),
            )
            LiteTextField(
                password,
                { password = it },
                Modifier.fillMaxWidth().semantics { contentType = ContentType.Password },
                label = { Text(content.password) },
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { signIn() }),
            )
            LiteButton(onForgotPassword, Modifier.align(Alignment.End), LiteButtonVariant.Text) { Text(content.forgotPassword) }
        }
    }
}
