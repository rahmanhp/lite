package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteDropdownMenu
import liteds.components.LiteDropdownMenuItem
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteRating
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** What one buyer wrote in [LiteProductReviewsBlock]. The list is sorted from new to old. */
public data class LiteReview(val id: String, val name: String, val date: String, val stars: Int, val text: String)

/** The words of [LiteProductReviewsBlock]. The defaults are an example: replace them with your own. */
public data class LiteProductReviewsContent(
    val title: String = "Reviews of the desk lamp",
    val back: String = "Back",
    val average: Float = 4.6f,
    val based: (count: Int) -> String = { "From $it buyers" },
    /** Buyers who gave 5, 4, 3, 2 and 1 stars. */
    val counts: List<Int> = listOf(152, 41, 12, 4, 3),
    val stars: (stars: Int) -> String = { if (it == 1) "1 star" else "$it stars" },
    val only: (stars: String) -> String = { "Only $it" },
    val all: String = "Show all",
    val write: String = "Write a review",
    val score: String = "Your score",
    val text: String = "Your review",
    val placeholder: String = "What do you use it for? What would you change?",
    val send: String = "Post review",
    val cancel: String = "Cancel",
    val sort: String = "Sort by",
    val newest: String = "Newest",
    val high: String = "Highest score",
    val low: String = "Lowest score",
    val none: String = "No one wrote a review with this score yet.",
    val reviews: List<LiteReview> = listOf(
        LiteReview("a", "Dina K.", "12 December 2026", 5, "Warm light, and it stays where you put it. I read under it every evening."),
        LiteReview("b", "Eko W.", "3 December 2026", 4, "Good lamp for a small desk. The cable could be longer."),
        LiteReview("c", "Nadia R.", "20 November 2026", 2, "Mine came with a scratch. The shop sent a new one within two days."),
    ),
)

/**
 * What buyers think: the average, how the scores are spread (tap a row to filter), and a short form to add your own.
 *
 * @param onPost save the review and add it to the start of [reviews].
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteProductReviewsBlock(
    reviews: List<LiteReview>,
    onPost: (stars: Int, text: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteProductReviewsContent = LiteProductReviewsContent(),
) {
    var only by rememberSaveable { mutableStateOf<Int?>(null) }
    var sort by rememberSaveable { mutableIntStateOf(0) }
    var writing by rememberSaveable { mutableStateOf(false) }
    val found = reviews.filter { only == null || it.stars == only }
    val shown = when (sort) {
        1 -> found.sortedByDescending { it.stars }
        2 -> found.sortedBy { it.stars }
        else -> found
    }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
    ) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            item { Scores(content, only) { only = if (only == it) null else it } }
            item {
                if (writing) {
                    Form(content, { writing = false }) { stars, text ->
                        writing = false
                        only = null
                        sort = 0
                        onPost(stars, text)
                    }
                } else {
                    LiteButton({ writing = true }, Modifier.fillMaxWidth(), LiteButtonVariant.Outlined) { Text(content.write) }
                }
            }
            item {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    only?.let {
                        Text(content.only(content.stars(it)), Modifier.semantics { liveRegion = LiveRegionMode.Polite })
                        LiteButton({ only = null }, variant = LiteButtonVariant.Text) { Text(content.all) }
                    }
                    Spacer(Modifier.weight(1f))
                    SortMenu(listOf(content.newest, content.high, content.low), sort, content.sort) { sort = it }
                }
            }
            if (shown.isEmpty()) item { Text(content.none, color = LiteTheme.colors.fgMuted) }
            items(shown, key = { it.id }) { review ->
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        LiteRating(review.stars.toFloat(), size = 16.dp)
                        Spacer(Modifier.weight(1f))
                        Text(review.date, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                    Text(review.text)
                    Text(review.name, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.labelLarge)
                    LiteHorizontalDivider(Modifier.padding(top = LiteSpace.S2))
                }
            }
        }
    }
}

@Composable
private fun Scores(content: LiteProductReviewsContent, only: Int?, onScore: (Int) -> Unit) {
    val colors = LiteTheme.colors
    val total = content.counts.sum()
    Column {
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
            Text(content.average.toString(), style = MaterialTheme.typography.displaySmall)
            Column {
                LiteRating(content.average)
                Text(content.based(total), color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            }
        }
        content.counts.forEachIndexed { index, count ->
            val score = 5 - index
            Row(
                Modifier
                    .fillMaxWidth()
                    .clip(MaterialTheme.shapes.small)
                    .background(if (only == score) colors.primarySubtle else Color.Transparent)
                    .toggleable(only == score) { onScore(score) }
                    .heightIn(min = 48.dp)
                    .padding(horizontal = LiteSpace.S2),
                Arrangement.spacedBy(LiteSpace.S3),
                Alignment.CenterVertically,
            ) {
                Text(content.stars(score), Modifier.width(56.dp), style = MaterialTheme.typography.bodyMedium)
                Box(Modifier.weight(1f).height(8.dp).background(colors.muted, CircleShape)) {
                    Box(Modifier.fillMaxWidth(if (total == 0) 0f else count / total.toFloat()).fillMaxHeight().background(colors.link, CircleShape))
                }
                Text(count.toString(), Modifier.width(32.dp), textAlign = TextAlign.End, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
private fun Form(content: LiteProductReviewsContent, onCancel: () -> Unit, onSend: (stars: Int, text: String) -> Unit) {
    var stars by rememberSaveable { mutableIntStateOf(0) }
    var text by rememberSaveable { mutableStateOf("") }
    LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
        Text(content.score, style = MaterialTheme.typography.titleSmall)
        LiteRating(stars.toFloat(), Modifier.semantics { contentDescription = content.score }, { stars = it })
        LiteTextField(
            text,
            { text = it },
            Modifier.fillMaxWidth().padding(top = LiteSpace.S2),
            label = { Text(content.text) },
            placeholder = { Text(content.placeholder) },
            minLines = 3,
        )
        Row(Modifier.fillMaxWidth().padding(top = LiteSpace.S3), Arrangement.spacedBy(LiteSpace.S2, Alignment.End)) {
            LiteButton(onCancel, variant = LiteButtonVariant.Text) { Text(content.cancel) }
            LiteButton({ onSend(stars, text.trim()) }, enabled = stars > 0 && text.isNotBlank()) { Text(content.send) }
        }
    }
}

/** A button with the order of the list. */
@Composable
private fun SortMenu(options: List<String>, selected: Int, label: String, onSelect: (Int) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        LiteButton({ open = true }, Modifier.semantics { contentDescription = "$label: ${options[selected]}" }, LiteButtonVariant.Text) {
            Text(options[selected])
            Icon(LiteBlockIcons.ChevronDown, contentDescription = null, Modifier.padding(start = LiteSpace.S1).size(18.dp))
        }
        LiteDropdownMenu(open, { open = false }) {
            options.forEachIndexed { index, option ->
                LiteDropdownMenuItem(
                    { Text(option) },
                    {
                        open = false
                        onSelect(index)
                    },
                )
            }
        }
    }
}
