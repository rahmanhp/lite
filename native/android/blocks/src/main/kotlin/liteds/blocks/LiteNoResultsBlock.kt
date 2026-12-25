package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteIconButton
import liteds.components.LiteInputChip
import liteds.components.LiteListItem
import liteds.components.LiteTextField
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteNoResultsBlock]. The defaults are an example: replace them with your own. */
public data class LiteNoResultsContent(
    val back: String = "Back",
    val search: String = "Search projects",
    val clearSearch: String = "Clear search",
    val removeFilter: (filter: String) -> String = { "Remove filter $it" },
    val heading: (query: String) -> String = { "No results for “$it”" },
    val text: String = "Check the spelling, or remove a filter to see more.",
    val clear: String = "Clear filters",
    val close: String = "Did you mean",
)

/**
 * What a search shows when nothing matches: the words, the filters in the way, and close matches to go on with.
 *
 * @param filters the filters that are on.
 * @param matches the closest things you have.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteNoResultsBlock(
    query: String,
    onQueryChange: (String) -> Unit,
    filters: List<String>,
    onRemoveFilter: (filter: String) -> Unit,
    onClearFilters: () -> Unit,
    matches: List<String>,
    onOpen: (match: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteNoResultsContent = LiteNoResultsContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTextField(
                query,
                onQueryChange,
                Modifier.fillMaxWidth().statusBarsPadding().padding(LiteSpace.S4, LiteSpace.S2),
                placeholder = { Text(content.search) },
                leadingIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
                trailingIcon = {
                    if (query.isNotEmpty()) LiteIconButton({ onQueryChange("") }) { Icon(LiteBlockIcons.Close, content.clearSearch) }
                },
                singleLine = true,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
            )
        },
    ) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            FlowRow(Modifier.padding(horizontal = LiteSpace.S4), horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                filters.forEach { filter ->
                    val label = content.removeFilter(filter)
                    LiteInputChip(
                        true,
                        { onRemoveFilter(filter) },
                        { Text(filter) },
                        Modifier.semantics { contentDescription = label },
                        trailingIcon = { Icon(LiteBlockIcons.Close, contentDescription = null, Modifier.size(LitePlatform.IconInline)) },
                    )
                }
            }
            Column(
                Modifier.fillMaxWidth().padding(LiteSpace.S6, LiteSpace.S10),
                verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                BigIcon(LiteBlockIcons.Search, colors.fgMuted, colors.muted)
                CenteredHeading(content.heading(query))
                Text(content.text, color = colors.fgMuted, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium)
                if (filters.isNotEmpty()) LiteButton(onClearFilters, variant = LiteButtonVariant.Tonal) { Text(content.clear) }
            }
            if (matches.isNotEmpty()) {
                GroupTitle(content.close)
                matches.forEach { match -> LiteListItem({ Text(match) }, onClick = { onOpen(match) }) }
            }
        }
    }
}

@Composable
private fun CenteredHeading(text: String) {
    Text(text, Modifier.semantics { heading() }, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
}

@Composable
private fun BigIcon(icon: ImageVector, color: Color, container: Color) {
    Box(Modifier.size(72.dp).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
}

@Composable
private fun GroupTitle(text: String) {
    Text(
        text,
        Modifier.padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S2).semantics { heading() },
        color = LiteTheme.colors.link,
        style = MaterialTheme.typography.titleSmall,
    )
}
