package liteds.blocks

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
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
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One question of [LiteHelpBlock]. Write it the way people ask it. */
public data class LiteQuestion(val question: String, val answer: String)

/** The words of [LiteHelpBlock]. The defaults are an example: replace them with your own. */
public data class LiteHelpContent(
    val title: String = "Help",
    val back: String = "Back",
    val questions: List<LiteQuestion> = listOf(
        LiteQuestion("How do I invite my team?", "Open a project, choose Share, and enter their email."),
        LiteQuestion("Can I use Lite offline?", "Yes. Changes sync when you are back online."),
        LiteQuestion("How do I change my plan?", "Go to Settings, then Account, then Plan."),
        LiteQuestion("Where is my data stored?", "On our servers, encrypted. You can export it at any time."),
    ),
    val open: String = "Open",
    val closed: String = "Closed",
    val more: String = "Still need help?",
    val contact: String = "Contact support",
)

/** Common questions people can open, and a way to reach a person at the end. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteHelpBlock(
    onContact: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteHelpContent = LiteHelpContent(),
) {
    val scroll = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()

    Scaffold(
        modifier = modifier.nestedScroll(scroll.nestedScrollConnection),
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                variant = LiteTopAppBarVariant.Large,
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
                scrollBehavior = scroll,
            )
        },
    ) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            content.questions.forEach { question -> Question(question, content) }
            LiteCard(Modifier.fillMaxWidth().padding(LiteSpace.S4)) {
                Column(
                    Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(content.more, style = MaterialTheme.typography.titleMedium)
                    LiteButton(onContact, variant = LiteButtonVariant.Tonal) { Text(content.contact) }
                }
            }
        }
    }
}

@Composable
private fun Question(question: LiteQuestion, content: LiteHelpContent) {
    var open by rememberSaveable { mutableStateOf(false) }
    val turn by animateFloatAsState(if (open) 180f else 0f)
    Column {
        LiteListItem(
            { Text(question.question) },
            Modifier.semantics { stateDescription = if (open) content.open else content.closed },
            trailing = { Icon(LiteBlockIcons.ChevronDown, contentDescription = null, Modifier.size(LitePlatform.IconControl).rotate(turn)) },
            onClick = { open = !open },
        )
        AnimatedVisibility(open) {
            Text(
                question.answer,
                Modifier.padding(start = LiteSpace.S4, end = LiteSpace.S12, bottom = LiteSpace.S3),
                color = LiteTheme.colors.fgMuted,
                style = MaterialTheme.typography.bodyMedium,
            )
        }
    }
}
