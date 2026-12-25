package liteds.blocks

import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteAudioPlayer
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTab
import liteds.components.LiteTabRow
import liteds.components.LiteTopAppBar
import liteds.components.rememberLiteMediaState
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * One episode in [LiteAudioPageBlock].
 *
 * @param source a file, a content address or a web address. Web addresses need the internet permission in your app.
 * @param seconds how long it is, to show before the file is loaded.
 * @param words who says what.
 */
public data class LiteEpisode(
    val id: String,
    val title: String,
    val details: String,
    val length: String,
    val source: Uri,
    val seconds: Float,
    val notes: List<String>,
    val words: List<Pair<String, String>>,
)

/** The words of [LiteAudioPageBlock]. The defaults are an example: replace them with your own. */
public data class LiteAudioPageContent(
    val back: String = "Back",
    val show: String = "Small talks",
    val about: String = "People who make things, ten minutes at a time. New on Mondays.",
    val follow: String = "Follow",
    val following: String = "Following",
    val notes: String = "Notes",
    val transcript: String = "Transcript",
    val more: String = "More episodes",
    val play: String = "Play",
    val episodes: List<LiteEpisode> = listOf(
        LiteEpisode(
            "14", "A slow morning", "Episode 14 · 21 December", "10 min", Uri.EMPTY, 600f,
            listOf(
                "Why Dina starts every day without a screen, and what she draws instead.",
                "Her three tools: a pencil, a kitchen timer and a window.",
            ),
            listOf("Host" to "What do you do first in the morning?", "Dina" to "I make tea, and I look outside until it is cold enough to drink."),
        ),
        LiteEpisode(
            "13", "Wood remembers", "Episode 13 · 14 December", "12 min", Uri.EMPTY, 720f,
            listOf("Bima on shelves, mistakes and measuring twice."),
            listOf("Host" to "How did you begin?", "Bima" to "With a chair that fell apart."),
        ),
        LiteEpisode(
            "12", "One color a week", "Episode 12 · 7 December", "9 min", Uri.EMPTY, 540f,
            listOf("Nadia painted with one color at a time for a year."),
            listOf("Host" to "Which one was the hardest?", "Nadia" to "Yellow. It is never quiet."),
        ),
    ),
)

/** One episode to listen to, with its notes and its words, and the other ones below. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteAudioPageBlock(
    isFollowing: Boolean,
    onFollowingChange: (Boolean) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteAudioPageContent = LiteAudioPageContent(),
) {
    val colors = LiteTheme.colors
    var chosen by rememberSaveable { mutableStateOf(content.episodes.first().id) }
    var tab by rememberSaveable { mutableIntStateOf(0) }
    val episode = content.episodes.find { it.id == chosen } ?: content.episodes.first()

    Scaffold(
        modifier = modifier,
        topBar = { LiteTopAppBar({}, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } }) },
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState())) {
            Column(Modifier.padding(horizontal = LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        Modifier.size(LiteSpace.S20).background(colors.primary, MaterialTheme.shapes.medium).padding(LiteSpace.S3)
                            .clearAndSetSemantics {},
                        Alignment.BottomStart,
                    ) { Text(content.show.take(1), color = colors.primaryFg, style = MaterialTheme.typography.headlineMedium) }
                    Column(Modifier.weight(1f)) {
                        Text(content.show, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
                        Text(content.about, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                }
                LiteButton(
                    { onFollowingChange(!isFollowing) },
                    Modifier.fillMaxWidth(),
                    if (isFollowing) LiteButtonVariant.Tonal else LiteButtonVariant.Filled,
                ) { Text(if (isFollowing) content.following else content.follow) }
                key(episode.id) { LiteAudioPlayer(rememberLiteMediaState(episode.source, episode.seconds), episode.title, details = episode.details) }
            }
            LiteTabRow(tab, Modifier.padding(top = LiteSpace.S4)) {
                listOf(content.notes, content.transcript).forEachIndexed { i, name -> LiteTab(tab == i, { tab = i }, text = { Text(name) }) }
            }
            Column(Modifier.padding(LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                if (tab == 0) {
                    episode.notes.forEach { Text(it) }
                } else {
                    episode.words.forEach { (name, text) ->
                        Row(Modifier.semantics(mergeDescendants = true) {}) {
                            Text(name, Modifier.width(LiteSpace.S16), style = MaterialTheme.typography.titleSmall)
                            Text(text, Modifier.weight(1f))
                        }
                    }
                }
            }
            LiteHorizontalDivider()
            Text(
                content.more,
                Modifier.padding(horizontal = LiteSpace.S4).padding(top = LiteSpace.S4).semantics { heading() },
                style = MaterialTheme.typography.titleMedium,
            )
            content.episodes.filter { it.id != episode.id }.forEach { other ->
                LiteListItem(
                    { Text(other.title) },
                    supporting = { Text(other.details) },
                    leading = { Icon(LiteBlockIcons.Play, content.play) },
                    trailing = { Text(other.length) },
                    onClick = { chosen = other.id },
                )
            }
        }
    }
}
