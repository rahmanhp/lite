package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import liteds.components.LiteIconButton
import liteds.components.LiteIconToggleButton
import liteds.components.LiteScrollProgress
import liteds.components.LiteScrollToTop
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTopAppBar
import liteds.components.liteProgress
import liteds.tokens.LiteBorder
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A part of the article in [LiteArticleReaderBlock]: a title with its paragraphs, or a [quote]. */
public data class LiteArticlePart(val title: String = "", val text: List<String> = emptyList(), val quote: String = "")

/** The words of [LiteArticleReaderBlock]. The defaults are an example: replace them with your own. */
public data class LiteArticleReaderContent(
    val back: String = "Back",
    val topic: String = "Design",
    val title: String = "Color is the last thing we choose",
    val lead: String = "Why our screens start in gray, and what happens when the first color comes in.",
    val author: String = "Nadia Lestari",
    val details: String = "18 December 2026 · 4 min read",
    /** Small, normal and large. */
    val sizes: List<String> = listOf("Small", "Normal", "Large"),
    val save: String = "Save for later",
    val share: String = "Share",
    val parts: List<LiteArticlePart> = listOf(
        LiteArticlePart(
            "Start with the order",
            listOf(
                "Every screen answers one question first. In gray, you see right away which one that is, because nothing shouts louder than " +
                    "it should.",
                "If two things look equally important in gray, a color will not settle it. It only hides the problem for a week.",
            ),
        ),
        LiteArticlePart(
            "Then add one color",
            listOf(
                "The first color goes to the one thing people came to do. A button, a link, a line in a chart. Never all three at once.",
                "We count them. More than one filled button on a screen means that we have not decided yet.",
            ),
        ),
        LiteArticlePart(quote = "A color that means everything means nothing."),
        LiteArticlePart(
            "Check it without color",
            listOf(
                "Before we ship, we turn the color off again. Errors still say that they are errors, and the chart still names its lines.",
                "It takes a minute, and it helps everyone: people who see colors differently, people in the sun, and people who print the page.",
            ),
        ),
        LiteArticlePart(
            "What changed for us",
            listOf(
                "Reviews got shorter. We talk about what matters first, and the color talk at the end takes five minutes instead of an hour.",
                "Dark mode came almost for free, because the order never depended on a color.",
            ),
        ),
    ),
)

/** An article to read in peace: a line that shows how far you are, three text sizes and a way back up. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteArticleReaderBlock(
    isSaved: Boolean,
    onSavedChange: (Boolean) -> Unit,
    onShare: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteArticleReaderContent = LiteArticleReaderContent(),
) {
    val colors = LiteTheme.colors
    val scroll = rememberScrollState()
    val scope = rememberCoroutineScope()
    var size by rememberSaveable { mutableIntStateOf(1) }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                {},
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
                actions = {
                    LiteIconToggleButton(isSaved, onSavedChange) {
                        Icon(if (isSaved) LiteBlockIcons.BookmarkFilled else LiteBlockIcons.Bookmark, content.save)
                    }
                    LiteIconButton(onShare) { Icon(LiteBlockIcons.Share, content.share) }
                },
            )
        },
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(padding)) {
            Column(Modifier.fillMaxSize().verticalScroll(scroll), horizontalAlignment = Alignment.CenterHorizontally) {
                Column(Modifier.widthIn(max = 640.dp).padding(LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S6)) {
                    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                        Text(content.topic, color = colors.link, style = MaterialTheme.typography.titleSmall)
                        Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineMedium)
                        Text(content.lead, color = colors.fgMuted, style = MaterialTheme.typography.bodyLarge)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                        Initials(content.author)
                        Column {
                            Text(content.author, style = MaterialTheme.typography.titleSmall)
                            Text(content.details, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                        }
                    }
                    LiteSegmentedButtons(content.sizes, size, { size = it }, Modifier.fillMaxWidth())
                    content.parts.forEach { Part(it, size) }
                }
            }
            LiteScrollProgress({ scroll.liteProgress })
            LiteScrollToTop(
                { scroll.liteProgress },
                { scope.launch { scroll.animateScrollTo(0) } },
                Modifier.align(Alignment.BottomEnd).padding(LiteSpace.S4),
            )
        }
    }
}

@Composable
private fun Part(part: LiteArticlePart, size: Int) {
    val type = MaterialTheme.typography
    if (part.quote.isNotEmpty()) {
        Row(Modifier.height(IntrinsicSize.Min), Arrangement.spacedBy(LiteSpace.S4)) {
            Box(Modifier.width(LiteBorder.Strong).fillMaxHeight().background(LiteTheme.colors.primary))
            Text(part.quote, style = type.titleLarge)
        }
        return
    }
    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
        Text(part.title, Modifier.semantics { heading() }, style = type.titleLarge)
        part.text.forEach { Text(it, style = listOf(type.bodyMedium, type.bodyLarge, type.titleLarge.copy(fontWeight = FontWeight.Normal))[size]) }
    }
}

/** The initials in a circle. They only repeat the name, so TalkBack skips them. */
@Composable
private fun Initials(name: String, size: Dp = LiteSpace.S10) {
    val colors = LiteTheme.colors
    val initials = name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.take(1) }
    Box(Modifier.size(size).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(
            initials,
            color = colors.link,
            style = if (size > LiteSpace.S12) MaterialTheme.typography.titleLarge else MaterialTheme.typography.titleSmall,
        )
    }
}
