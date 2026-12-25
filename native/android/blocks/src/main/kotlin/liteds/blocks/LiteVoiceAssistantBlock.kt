package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteFilterChip
import liteds.components.LiteTranscript
import liteds.components.LiteTranscriptSegment
import liteds.components.LiteVoiceOrb
import liteds.components.LiteVoiceOrbSize
import liteds.components.LiteVoiceOrbStatus
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Where the talk of [LiteVoiceAssistantBlock] is. */
public enum class LiteTalkState {
    /** Nothing was said yet. */
    Idle,

    /** The person talks, or may start to. */
    Listening,

    /** The assistant looks for an answer. */
    Thinking,

    /** The assistant talks. */
    Speaking,

    /** The talk is over; the transcript stays. */
    Ended,
}

/** The words of [LiteVoiceAssistantBlock]. The defaults are an example: replace them with your own. */
public data class LiteVoiceAssistantContent(
    val title: String = "Talk it through",
    val idle: String = "Ask out loud. You can stop at any time.",
    val start: String = "Start talking",
    val again: String = "Start again",
    val mute: String = "Mute",
    val muted: String = "You are muted",
    val end: String = "End",
    val ended: (time: String) -> String = { "Ended after $it" },
    val talk: List<LiteTranscriptSegment> = listOf(
        LiteTranscriptSegment("ask", "Ana", 0f, 3.5f, "What is left before we can launch on Tuesday?"),
        LiteTranscriptSegment("answer", "Assistant", 5f, 10f, "Two things: the final pictures, and a yes from Bima on the price."),
        LiteTranscriptSegment("ask-more", "Ana", 11f, 13.5f, "Remind Bima this afternoon, please."),
        LiteTranscriptSegment("answer-more", "Assistant", 15f, 18.5f, "Done. Bima gets a reminder at three."),
    ),
)

/**
 * A conversation by voice: the orb shows whose turn it is, the words show up under it, and the transcript stays after.
 *
 * @param said what was said so far, the oldest first. [LiteVoiceAssistantContent.talk] is an example.
 * @param time how long the talk takes, such as "0:42".
 * @param level the loudness from 0 to 1, of the person or of the assistant.
 */
@Composable
public fun LiteVoiceAssistantBlock(
    state: LiteTalkState,
    said: List<LiteTranscriptSegment>,
    time: String,
    onStart: () -> Unit,
    onEnd: () -> Unit,
    isMuted: Boolean,
    onMutedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    level: Float = 0f,
    content: LiteVoiceAssistantContent = LiteVoiceAssistantContent(),
) {
    val isOn = state != LiteTalkState.Idle && state != LiteTalkState.Ended
    Scaffold(modifier) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).padding(LiteSpace.S6),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S6),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                CenteredHeading(content.title)
                Text(
                    if (state == LiteTalkState.Ended) content.ended(time) else if (isOn) time else content.idle,
                    color = LiteTheme.colors.fgMuted,
                    textAlign = TextAlign.Center,
                )
            }
            if (state == LiteTalkState.Ended) {
                Orb(state, 0f, LiteVoiceOrbSize.Small)
                LiteTranscript(said, Modifier.weight(1f).widthIn(max = 560.dp))
            } else {
                Column(
                    Modifier.weight(1f).widthIn(max = 400.dp),
                    verticalArrangement = Arrangement.spacedBy(LiteSpace.S6, Alignment.CenterVertically),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Orb(state, if (isMuted) 0f else level, LiteVoiceOrbSize.Large)
                    if (isOn) {
                        Text(
                            if (isMuted) content.muted else said.lastOrNull()?.text.orEmpty(),
                            Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                            textAlign = TextAlign.Center,
                            minLines = 3,
                        )
                    }
                }
            }
            if (isOn) {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                    LiteFilterChip(isMuted, { onMutedChange(!isMuted) }, { Text(content.mute) })
                    LiteButton(onEnd, destructive = true) { Text(content.end) }
                }
            } else {
                LiteButton(onStart, variant = if (state == LiteTalkState.Ended) LiteButtonVariant.Tonal else LiteButtonVariant.Filled) {
                    ButtonIcon(if (state == LiteTalkState.Ended) LiteBlockIcons.Refresh else LiteBlockIcons.Microphone)
                    Text(if (state == LiteTalkState.Ended) content.again else content.start)
                }
            }
        }
    }
}

@Composable
private fun Orb(state: LiteTalkState, level: Float, size: LiteVoiceOrbSize) {
    val status = when (state) {
        LiteTalkState.Listening -> LiteVoiceOrbStatus.Listening
        LiteTalkState.Thinking -> LiteVoiceOrbStatus.Thinking
        LiteTalkState.Speaking -> LiteVoiceOrbStatus.Speaking
        else -> LiteVoiceOrbStatus.Idle
    }
    LiteVoiceOrb(status, level = level, size = size, showLabel = status != LiteVoiceOrbStatus.Idle)
}

@Composable
private fun CenteredHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
}

/** An icon in front of the text of a button. */
@Composable
private fun ButtonIcon(icon: ImageVector) {
    Icon(icon, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(18.dp))
}
