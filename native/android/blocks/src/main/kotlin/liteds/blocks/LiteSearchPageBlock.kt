package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.withStyle
import liteds.components.LiteAssistChip
import liteds.components.LiteFilterChip
import liteds.components.LiteFilterChips
import liteds.components.LiteListItem
import liteds.components.LiteSearchInput
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A kind of result in [LiteSearchPageBlock]. */
public data class LiteResultKind(val id: String, val name: String, val icon: ImageVector)

/** Something [LiteSearchPageBlock] can find. [kindId] is the id of a [LiteResultKind]. */
public data class LiteSearchResult(val id: String, val kindId: String, val title: String, val path: String, val text: String)

/** The words of [LiteSearchPageBlock]. The defaults are an example: replace them with your own. */
public data class LiteSearchPageContent(
    val title: String = "Search",
    val placeholder: String = "Projects, files and people",
    val kinds: List<LiteResultKind> = listOf(
        LiteResultKind("project", "Projects", LiteBlockIcons.Folder),
        LiteResultKind("file", "Files", LiteBlockIcons.File),
        LiteResultKind("person", "People", LiteBlockIcons.Person),
    ),
    val count: (count: Int, query: String) -> String = { count, query -> if (count == 1) "1 result for “$query”" else "$count results for “$query”" },
    val recent: String = "Searched before",
    val before: List<String> = listOf("price list", "brand", "Dina"),
    val none: (query: String) -> String = { "Nothing found for “$it”" },
    val noneText: String = "Check the spelling, or try one of these.",
    val results: List<LiteSearchResult> = listOf(
        LiteSearchResult("1", "project", "Launch week", "Marketing", "Everything for the launch on Tuesday 5 January."),
        LiteSearchResult(
            "2", "file", "Launch plan", "Marketing / Launch week", "One idea for each day: a teaser, the launch and a customer story.",
        ),
        LiteSearchResult("3", "file", "Price list 2027", "Finance", "The prices that start on the day of the launch."),
        LiteSearchResult("4", "file", "Brand guide", "Design", "Colors, type and how to use the logo."),
        LiteSearchResult("5", "person", "Dina Kusuma", "Support", "Answers questions about the launch."),
        LiteSearchResult("6", "person", "Ana Putri", "Design", "Looks after the brand."),
    ),
)

/** A page for all results: they change while people type, the found word is marked, and chips say how many of each kind. */
@OptIn(ExperimentalLayoutApi::class, ExperimentalMaterial3Api::class)
@Composable
public fun LiteSearchPageBlock(
    query: String,
    onQueryChange: (String) -> Unit,
    onOpen: (resultId: String) -> Unit,
    modifier: Modifier = Modifier,
    content: LiteSearchPageContent = LiteSearchPageContent(),
    bottomBar: @Composable () -> Unit = {},
) {
    var kind by rememberSaveable { mutableStateOf<String?>(null) }
    val word = query.trim()
    val found = content.results.filter { result -> listOf(result.title, result.path, result.text).any { it.contains(word, ignoreCase = true) } }
    val shown = found.filter { kind == null || it.kindId == kind }
    val search = { text: String ->
        kind = null
        onQueryChange(text)
    }

    Scaffold(modifier = modifier, topBar = { LiteTopAppBar({ Text(content.title) }) }, bottomBar = bottomBar) { padding ->
        LazyColumn(Modifier.fillMaxSize().padding(padding)) {
            item {
                Column(Modifier.padding(horizontal = LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    LiteSearchInput(query, search, content.placeholder, Modifier.fillMaxWidth())
                    if (word.isEmpty()) {
                        Text(content.recent, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleSmall)
                    } else if (found.isEmpty()) {
                        Text(
                            content.none(word),
                            Modifier.padding(top = LiteSpace.S4).semantics { liveRegion = LiveRegionMode.Polite },
                            style = MaterialTheme.typography.titleMedium,
                        )
                        Text(content.noneText, color = LiteTheme.colors.fgMuted)
                    }
                    if (word.isEmpty() || found.isEmpty()) {
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                            content.before.forEach { text -> LiteAssistChip({ search(text) }, { Text(text) }) }
                        }
                    } else {
                        LiteFilterChips {
                            content.kinds.forEach { one ->
                                val count = found.count { it.kindId == one.id }
                                LiteFilterChip(
                                    kind == one.id,
                                    { kind = if (kind == one.id) null else one.id },
                                    { Text("${one.name} $count") },
                                    enabled = count > 0,
                                )
                            }
                        }
                        Text(
                            content.count(shown.size, word),
                            Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                            color = LiteTheme.colors.fgMuted,
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    }
                }
            }
            if (word.isNotEmpty()) {
                items(shown, key = { it.id }) { result ->
                    LiteListItem(
                        { Text(marked(result.title, word)) },
                        supporting = {
                            Column {
                                Text(result.path, style = MaterialTheme.typography.bodySmall)
                                Text(marked(result.text, word))
                            }
                        },
                        leading = { content.kinds.find { it.id == result.kindId }?.let { Icon(it.icon, it.name) } },
                        onClick = { onOpen(result.id) },
                    )
                }
            }
        }
    }
}

/** The text with the found words marked. */
@Composable
private fun marked(text: String, word: String): AnnotatedString {
    val colors = LiteTheme.colors
    return buildAnnotatedString {
        var from = 0
        var at = text.indexOf(word, ignoreCase = true)
        while (at >= 0) {
            append(text.substring(from, at))
            from = at + word.length
            withStyle(SpanStyle(color = colors.fg, background = colors.warningSubtle)) { append(text.substring(at, from)) }
            at = text.indexOf(word, from, ignoreCase = true)
        }
        append(text.substring(from))
    }
}
