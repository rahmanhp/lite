package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteFilterChip
import liteds.components.LiteIconButton
import liteds.components.LiteLinearProgressIndicator
import liteds.components.LiteRating
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The answers of [LiteFeedbackSurveyBlock]. */
public data class LiteSurveyAnswers(val score: Int, val reasons: List<String>, val text: String)

/** The words of [LiteFeedbackSurveyBlock]. The defaults are an example: replace them with your own. */
public data class LiteFeedbackSurveyContent(
    val close: String = "Close",
    val progress: (step: Int, total: Int) -> String = { step, total -> "Question $step of $total" },
    val score: String = "How was your first month with us?",
    val scoreHint: String = "1 is bad, 5 is great.",
    val low: String = "What went wrong?",
    val high: String = "What did you like most?",
    val reasonsHint: String = "Choose as many as you want.",
    val lowReasons: List<String> = listOf("Too slow", "Hard to find things", "Something was missing", "The price", "Something else"),
    val highReasons: List<String> = listOf("Easy to start", "Fast", "Looks good", "Helpful people", "Something else"),
    val text: String = "Is there anything we should know?",
    val textHint: String = "You can leave this empty.",
    val answer: String = "Your answer",
    val back: String = "Back",
    val next: String = "Next",
    val send: String = "Send",
    val thanks: String = "Thank you",
    val thanksText: String = "We read every answer. Yours helps us decide what to make next.",
    val again: String = "Change my answers",
)

/** Three short questions, one at a time. The second one depends on the score, and the last one is free to skip. */
@OptIn(ExperimentalLayoutApi::class, ExperimentalMaterial3Api::class)
@Composable
public fun LiteFeedbackSurveyBlock(
    onSend: (LiteSurveyAnswers) -> Unit,
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
    initialStep: Int = 1,
    initialScore: Int = 0,
    content: LiteFeedbackSurveyContent = LiteFeedbackSurveyContent(),
) {
    var step by rememberSaveable { mutableIntStateOf(initialStep) }
    var score by rememberSaveable { mutableIntStateOf(initialScore) }
    var reasons by rememberSaveable { mutableStateOf(emptyList<String>()) }
    var text by rememberSaveable { mutableStateOf("") }
    val isHappy = score >= 4

    Scaffold(
        modifier = modifier,
        topBar = { LiteTopAppBar({}, navigationIcon = { LiteIconButton(onClose) { Icon(LiteBlockIcons.Close, content.close) } }) },
        bottomBar = {
            if (step <= STEPS) {
                Row(Modifier.navigationBarsPadding().padding(LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S2)) {
                    if (step > 1) LiteButton({ step-- }, Modifier.weight(1f), LiteButtonVariant.Outlined) { Text(content.back) }
                    LiteButton(
                        {
                            if (step == STEPS) onSend(LiteSurveyAnswers(score, reasons, text.trim()))
                            step++
                        },
                        Modifier.weight(1f),
                        enabled = score > 0,
                    ) { Text(if (step == STEPS) content.send else content.next) }
                }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S6),
        ) {
            if (step > STEPS) {
                Thanks(content) { step = 1 }
                return@Column
            }
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                Text(content.progress(step, STEPS), color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.labelLarge)
                LiteLinearProgressIndicator({ (step - 1) / STEPS.toFloat() }, Modifier.fillMaxWidth().clearAndSetSemantics {})
            }
            when (step) {
                1 -> {
                    Question(content.score, content.scoreHint)
                    LiteRating(
                        score.toFloat(),
                        Modifier.semantics { contentDescription = content.score },
                        {
                            score = it
                            reasons = emptyList()
                        },
                        size = 40.dp,
                    )
                }
                2 -> {
                    Question(if (isHappy) content.high else content.low, content.reasonsHint)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                        (if (isHappy) content.highReasons else content.lowReasons).forEach { reason ->
                            LiteFilterChip(reason in reasons, { reasons = if (reason in reasons) reasons - reason else reasons + reason }, { Text(reason) })
                        }
                    }
                }
                else -> {
                    Question(content.text, content.textHint)
                    LiteTextField(text, { text = it }, Modifier.fillMaxWidth(), label = { Text(content.answer) }, minLines = 4)
                }
            }
        }
    }
}

private const val STEPS = 3

@Composable
private fun Question(title: String, hint: String) {
    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
        Text(
            title,
            Modifier.semantics {
                heading()
                liveRegion = LiveRegionMode.Polite
            },
            style = MaterialTheme.typography.headlineSmall,
        )
        Text(hint, color = LiteTheme.colors.fgMuted)
    }
}

@Composable
private fun Thanks(content: LiteFeedbackSurveyContent, onAgain: () -> Unit) {
    Column(
        Modifier.fillMaxWidth().padding(vertical = LiteSpace.S10).semantics { liveRegion = LiveRegionMode.Polite },
        Arrangement.spacedBy(LiteSpace.S2),
        Alignment.CenterHorizontally,
    ) {
        Icon(LiteBlockIcons.CheckCircle, contentDescription = null, Modifier.size(48.dp), LiteTheme.colors.success)
        Text(content.thanks, style = MaterialTheme.typography.headlineSmall)
        Text(content.thanksText, color = LiteTheme.colors.fgMuted, textAlign = TextAlign.Center)
        LiteButton(onAgain, variant = LiteButtonVariant.Text) { Text(content.again) }
    }
}
