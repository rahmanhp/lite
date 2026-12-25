package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteMessage
import liteds.components.LiteMessageActions
import liteds.components.LiteMessageFrom
import liteds.components.LiteMessageRating
import liteds.components.LiteReasoning
import liteds.components.LiteReasoningStatus
import liteds.components.LiteSource
import liteds.components.LiteSourceMark
import liteds.components.LiteSources
import liteds.components.LiteSuggestions
import liteds.components.LiteSuggestionsLayout
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One claim of an answer in [LiteAnswerWithSourcesBlock], and the index of the source it comes from. */
public data class LiteClaim(val text: String, val source: Int)

/** The words of [LiteAnswerWithSourcesBlock]. The defaults are an example: replace them with your own. */
public data class LiteAnswerWithSourcesContent(
    val question: String = "How many vacation days can I move to next year?",
    val steps: List<String> = listOf("Looked for the leave policy of 2026.", "Checked if the rule is different for your office."),
    val seconds: Int = 6,
    val answer: List<LiteClaim> = listOf(
        LiteClaim("You can move up to 5 unused days to next year.", 0),
        LiteClaim("Use them before 31 March, or they expire.", 0),
        LiteClaim("In the Jakarta office your manager has to agree by 15 December.", 1),
    ),
    val sources: List<LiteSource> = listOf(
        LiteSource("Leave policy 2026", address = "Handbook, page 12"),
        LiteSource("Jakarta office guide", address = "Handbook, page 4"),
        LiteSource("Leave calendar", address = "People team"),
    ),
    val more: String = "Ask next",
    val suggestions: List<String> = listOf("How many days do I have left?", "Who approves my leave?"),
)

/** An answer people can check: a number after each claim opens its source, with feedback and the next questions. */
@Composable
public fun LiteAnswerWithSourcesBlock(
    onAsk: (question: String) -> Unit,
    onOpenSource: (LiteSource) -> Unit,
    modifier: Modifier = Modifier,
    rating: LiteMessageRating? = null,
    onRatingChange: (LiteMessageRating?) -> Unit = {},
    content: LiteAnswerWithSourcesContent = LiteAnswerWithSourcesContent(),
) {
    Column(modifier.fillMaxWidth().padding(LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S5)) {
        LiteMessage(content.question, from = LiteMessageFrom.User)
        LiteMessage(
            actions = {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                    LiteSources(content.sources, onOpen = onOpenSource)
                    LiteMessageActions(content.answer.joinToString(" ") { it.text }, rating = rating, onRatingChange = onRatingChange)
                }
            },
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                LiteReasoning(LiteReasoningStatus.Done, seconds = content.seconds) { content.steps.forEach { Text(it) } }
                content.answer.forEach { claim ->
                    FlowClaim(claim.text) {
                        content.sources.getOrNull(claim.source)?.let { LiteSourceMark(it, claim.source + 1, onOpen = onOpenSource) }
                    }
                }
            }
        }
        LiteHorizontalDivider()
        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            Text(content.more, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.labelMedium)
            LiteSuggestions(content.suggestions, onAsk, layout = LiteSuggestionsLayout.List)
        }
    }
}

/** The words of a claim with its number right after the last one, as if it was part of the text. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun FlowClaim(text: String, mark: @Composable () -> Unit) {
    val words = text.split(' ')
    FlowRow(Modifier.semantics(mergeDescendants = false) {}, itemVerticalAlignment = Alignment.CenterVertically) {
        // TalkBack reads the sentence once, not word by word.
        words.forEachIndexed { i, word ->
            Text("$word ", if (i == 0) Modifier.clearAndSetSemantics { contentDescription = text } else Modifier.clearAndSetSemantics {})
        }
        mark()
    }
}
