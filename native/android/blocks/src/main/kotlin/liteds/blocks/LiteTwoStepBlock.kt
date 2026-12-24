package liteds.blocks

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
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
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteIconButton
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteTwoStepBlock]. The defaults are an example: replace them with your own. */
public data class LiteTwoStepContent(
    val title: String = "Check your email",
    val back: String = "Back",
    val lead: String = "Enter the 6-digit code we sent to you@example.com.",
    val label: String = "Verification code",
    val error: String = "That code isn’t right. Check it and try again.",
    val verify: String = "Verify",
    val resend: String = "Resend code",
    val resendIn: (seconds: Int) -> String = { "Resend code in ${it / 60}:${(it % 60).toString().padStart(2, '0')}" },
)

private const val DIGITS = 6

/**
 * A six-digit code sent by email, with the time left before it can be sent again. It is one text field under six boxes, so
 * pasting works, Android can fill in the code, and TalkBack reads a single field.
 *
 * @param isWrong the last code was not right.
 * @param resendAfter seconds until the code can be sent again.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteTwoStepBlock(
    onVerify: (code: String) -> Unit,
    onResend: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    isWrong: Boolean = false,
    resendAfter: Int = 42,
    content: LiteTwoStepContent = LiteTwoStepContent(),
) {
    var code by rememberSaveable { mutableStateOf("") }
    var seconds by rememberSaveable { mutableIntStateOf(resendAfter) }
    // Counts down once a second, and starts again after a new code is sent.
    var sent by rememberSaveable { mutableIntStateOf(0) }
    LaunchedEffect(sent) {
        while (seconds > 0) {
            delay(1000)
            seconds--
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
        bottomBar = {
            Column(
                Modifier.navigationBarsPadding().imePadding().padding(LiteSpace.S4),
                verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
            ) {
                LiteButton({ onVerify(code) }, Modifier.fillMaxWidth(), enabled = code.length == DIGITS) { Text(content.verify) }
                LiteButton(
                    {
                        onResend()
                        seconds = resendAfter
                        sent++
                    },
                    Modifier.fillMaxWidth(),
                    LiteButtonVariant.Text,
                    enabled = seconds == 0,
                ) { Text(if (seconds == 0) content.resend else content.resendIn(seconds)) }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.lead, color = LiteTheme.colors.fgMuted)
            BasicTextField(
                code,
                { typed -> code = typed.filter { it.isDigit() }.take(DIGITS) },
                Modifier.fillMaxWidth().semantics {
                    contentDescription = content.label
                    contentType = ContentType.SmsOtpCode
                },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword, imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { if (code.length == DIGITS) onVerify(code) }),
                singleLine = true,
                decorationBox = { Boxes(code, isWrong) },
            )
            if (isWrong) {
                Text(
                    content.error,
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    color = LiteTheme.colors.danger,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
        }
    }
}

@Composable
private fun Boxes(code: String, isWrong: Boolean) {
    val colors = LiteTheme.colors
    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        repeat(DIGITS) { index ->
            val next = index == code.length
            val line = if (isWrong) colors.danger else if (next) colors.link else colors.fgMuted
            Box(
                Modifier
                    .weight(1f)
                    .widthIn(max = LiteSpace.S12)
                    .height(56.dp)
                    .border(if (next || isWrong) LiteBorder.Strong else LiteBorder.Default, line, RoundedCornerShape(LitePlatform.RadiusControl)),
                Alignment.Center,
            ) { Text(code.getOrNull(index)?.toString().orEmpty(), style = MaterialTheme.typography.titleLarge) }
        }
    }
}
