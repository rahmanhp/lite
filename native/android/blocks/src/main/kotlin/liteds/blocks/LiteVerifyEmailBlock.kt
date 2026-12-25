package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteIconButton
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteVerifyEmailBlock]. The defaults are an example: replace them with your own. */
public data class LiteVerifyEmailContent(
    val back: String = "Back",
    val heading: String = "Check your inbox",
    val before: String = "We sent a link to",
    val email: String = "ana@example.com",
    val after: String = "Open it to finish creating your account. It works for 24 hours.",
    val open: String = "Open email app",
    val resend: String = "Send it again",
    val resendIn: (seconds: Int) -> String = { "Send it again in ${it}s" },
    val sent: String = "Sent. It can take a minute to arrive.",
    val change: String = "Use another email",
)

/**
 * After sign-up: where the link went, how long it works, and what to do when it does not arrive.
 *
 * @param resendAfter seconds until the link can be sent once more, after it was sent again.
 */
@Composable
public fun LiteVerifyEmailBlock(
    onOpenEmail: () -> Unit,
    onResend: () -> Unit,
    onChangeEmail: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    resendAfter: Int = 30,
    content: LiteVerifyEmailContent = LiteVerifyEmailContent(),
) {
    var seconds by rememberSaveable { mutableIntStateOf(0) }
    // Counts down once a second, and starts again after a new link is sent.
    var sent by rememberSaveable { mutableIntStateOf(0) }
    LaunchedEffect(sent) {
        while (seconds > 0) {
            delay(1000)
            seconds--
        }
    }

    Scaffold(
        modifier = modifier,
        topBar = { BackBar("", content.back, onBack) },
        bottomBar = {
            Column(Modifier.navigationBarsPadding().padding(LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                LiteButton(onOpenEmail, Modifier.fillMaxWidth()) { Text(content.open) }
                LiteButton(
                    {
                        onResend()
                        seconds = resendAfter
                        sent++
                    },
                    Modifier.fillMaxWidth(),
                    LiteButtonVariant.Outlined,
                    enabled = seconds == 0,
                ) { Text(if (seconds == 0) content.resend else content.resendIn(seconds)) }
                LiteButton(onChangeEmail, Modifier.fillMaxWidth(), LiteButtonVariant.Text) { Text(content.change) }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S6),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3, Alignment.CenterVertically),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            BigIcon(LiteBlockIcons.Envelope, LiteTheme.colors.link, LiteTheme.colors.primarySubtle)
            CenteredHeading(content.heading)
            Text("${content.before} ${content.email}. ${content.after}", color = LiteTheme.colors.fgMuted, textAlign = TextAlign.Center)
            if (sent > 0) {
                Text(
                    content.sent,
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    color = LiteTheme.colors.success,
                    textAlign = TextAlign.Center,
                    style = MaterialTheme.typography.bodyMedium,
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

@Composable
private fun CenteredHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
}

@Composable
private fun BigIcon(icon: ImageVector, color: Color, container: Color) {
    Box(Modifier.size(72.dp).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
}
