package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteIconButton
import liteds.components.LiteRichText
import liteds.components.LiteRichTextEditor
import liteds.components.LiteSuggestions
import liteds.components.LiteTextBlockKind
import liteds.components.LiteTopAppBar
import liteds.components.LiteTypingIndicator
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Something the assistant can do with the text in [LiteWritingAssistantBlock]. */
public data class LiteWritingHelp(val id: String, val name: String)

/** What the assistant wrote. [isWriting] is true until the text is complete. */
public data class LiteWritingSuggestion(val helpName: String, val text: LiteRichText, val isWriting: Boolean = false)

/** The words of [LiteWritingAssistantBlock]. The defaults are an example: replace them with your own. */
public data class LiteWritingAssistantContent(
    val title: String = "Invitation to the open day",
    val back: String = "Back",
    val text: String = "Text",
    val ask: String = "Help me with this text",
    val helps: List<LiteWritingHelp> = listOf(
        LiteWritingHelp("shorter", "Shorter"),
        LiteWritingHelp("friendlier", "Friendlier"),
        LiteWritingHelp("list", "Add a list"),
    ),
    val writing: String = "Writing",
    val suggestion: (help: String) -> String = { "Suggestion: $it" },
    val use: String = "Use this",
    val keep: String = "Keep mine",
    val used: String = "Your text was replaced.",
    val undo: String = "Undo",
)

/**
 * A text with help under it: the assistant writes a suggestion, and nothing changes until people say so.
 *
 * @param suggestion what the assistant wrote, or null when nothing was asked.
 * @param onHelp ask your model here, then set [suggestion].
 * @param onClose people used the suggestion or do not want it: set [suggestion] to null.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteWritingAssistantBlock(
    text: LiteRichText,
    onTextChange: (LiteRichText) -> Unit,
    suggestion: LiteWritingSuggestion?,
    onHelp: (LiteWritingHelp) -> Unit,
    onClose: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteWritingAssistantContent = LiteWritingAssistantContent(),
) {
    var before by remember { mutableStateOf<LiteRichText?>(null) }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            LiteRichTextEditor(text, onTextChange, content.text, Modifier.fillMaxWidth())
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                Icon(LiteBlockIcons.Sparkle, contentDescription = null, Modifier.size(20.dp), LiteTheme.colors.link)
                Text(content.ask, style = MaterialTheme.typography.titleSmall)
            }
            LiteSuggestions(content.helps.map { it.name }, { name ->
                before = null
                onHelp(content.helps.first { it.name == name })
            })
            if (suggestion != null) {
                LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                    if (suggestion.isWriting) {
                        LiteTypingIndicator(label = content.writing)
                    } else {
                        Text(
                            content.suggestion(suggestion.helpName),
                            Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                            color = LiteTheme.colors.fgMuted,
                            style = MaterialTheme.typography.labelLarge,
                        )
                        Written(suggestion.text, Modifier.padding(vertical = LiteSpace.S3))
                        Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S2, Alignment.End)) {
                            LiteButton(onClose, variant = LiteButtonVariant.Text) { Text(content.keep) }
                            LiteButton({
                                before = text
                                onTextChange(suggestion.text)
                                onClose()
                            }) { Text(content.use) }
                        }
                    }
                }
            }
            before?.let { old ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(content.used, Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite }, color = LiteTheme.colors.fgMuted)
                    LiteButton(
                        {
                            onTextChange(old)
                            before = null
                        },
                        variant = LiteButtonVariant.Text,
                    ) { Text(content.undo) }
                }
            }
        }
    }
}

/** The suggestion with its bold words and lists. */
@Composable
private fun Written(text: LiteRichText, modifier: Modifier = Modifier) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        text.blocks.forEach { block ->
            val words = buildAnnotatedString {
                if (block.kind == LiteTextBlockKind.Bullets) append("•  ")
                block.runs.forEach { run ->
                    val weight = if (run.style.bold) FontWeight.SemiBold else null
                    withStyle(SpanStyle(fontWeight = weight, fontStyle = if (run.style.italic) FontStyle.Italic else null)) { append(run.text) }
                }
            }
            Text(words)
        }
    }
}
