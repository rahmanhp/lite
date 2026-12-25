package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteComment
import liteds.components.LiteCommentActions
import liteds.components.LiteCommentThread
import liteds.components.LiteDataTone
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteMediaState
import liteds.components.LitePerson
import liteds.components.LiteReaction
import liteds.components.LiteReactionBar
import liteds.components.LiteTopAppBar
import liteds.components.LiteVideoPlayer
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One video to watch next. [tone] colors the picture that stands in for it. */
public data class LiteNextVideo(val id: String, val title: String, val length: String, val tone: LiteDataTone = LiteDataTone.Blue)

/** The words of [LiteVideoPageBlock]. The defaults are an example: replace them with your own. */
public data class LiteVideoPageContent(
    val back: String = "Back",
    val title: String = "Slow colors",
    val details: String = "12,480 views · 18 December 2026",
    val author: String = "Studio Kopi",
    val followers: String = "8,200 followers",
    val follow: String = "Follow",
    val following: String = "Following",
    val about: String = "Three minutes of color to look at while you breathe. Made with paint, water and a lot of patience.",
    val comments: String = "Comments",
    val next: String = "Up next",
    val videos: List<LiteNextVideo> = listOf(
        LiteNextVideo("ink", "Ink in water", "4 min"),
        LiteNextVideo("making", "The making of", "9 min", LiteDataTone.Amber),
        LiteNextVideo("paper", "Paper folds", "3 min", LiteDataTone.Green),
    ),
)

/**
 * A video with who made it, reactions, what to watch next, and the talk about it.
 *
 * @param video what plays, from `rememberLiteMediaState(source)`.
 * @param comments the talk, oldest first. [commentActions] say what people can do with it.
 * @param me the person who looks.
 * @param picture draws the picture of a video to watch next. The default is a plain color: show your own.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteVideoPageBlock(
    video: LiteMediaState,
    isFollowing: Boolean,
    onFollowingChange: (Boolean) -> Unit,
    reactions: List<LiteReaction>,
    onReactionsChange: (List<LiteReaction>) -> Unit,
    comments: List<LiteComment>,
    commentActions: LiteCommentActions,
    me: LitePerson,
    onOpenVideo: (videoId: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    poster: Painter? = null,
    content: LiteVideoPageContent = LiteVideoPageContent(),
    picture: @Composable (LiteNextVideo) -> Unit = { Box(Modifier.fillMaxSize().background(colorOf(it.tone))) },
) {
    val colors = LiteTheme.colors
    Scaffold(
        modifier = modifier,
        topBar = { LiteTopAppBar({}, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } }) },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).imePadding().verticalScroll(rememberScrollState()).padding(horizontal = LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            LiteVideoPlayer(video, content.title, poster = poster)
            Column {
                Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
                Text(content.details, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                Initials(content.author)
                Column(Modifier.weight(1f)) {
                    Text(content.author, style = MaterialTheme.typography.titleSmall)
                    Text(content.followers, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                }
                LiteButton(
                    { onFollowingChange(!isFollowing) },
                    variant = if (isFollowing) LiteButtonVariant.Tonal else LiteButtonVariant.Filled,
                ) { Text(if (isFollowing) content.following else content.follow) }
            }
            Text(content.about)
            LiteReactionBar(reactions, onReactionsChange)
            LiteHorizontalDivider()
            Heading(content.next)
            content.videos.forEach { next ->
                Row(
                    Modifier.fillMaxWidth().clip(MaterialTheme.shapes.small).clickable(role = Role.Button) { onOpenVideo(next.id) },
                    Arrangement.spacedBy(LiteSpace.S3),
                    Alignment.CenterVertically,
                ) {
                    Box(Modifier.width(120.dp).aspectRatio(16f / 9).clip(MaterialTheme.shapes.small).clearAndSetSemantics {}) { picture(next) }
                    Column {
                        Text(next.title, style = MaterialTheme.typography.titleSmall)
                        Text(next.length, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
            LiteHorizontalDivider()
            Heading(content.comments)
            LiteCommentThread(comments, commentActions, Modifier.padding(bottom = LiteSpace.S4), me)
        }
    }
}

@Composable
private fun Heading(text: String) {
    Text(text, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
}

@Composable
private fun colorOf(tone: LiteDataTone): Color {
    val colors = LiteTheme.colors
    return when (tone) {
        LiteDataTone.Neutral -> colors.lineStrong
        LiteDataTone.Blue, LiteDataTone.Cyan -> colors.primary
        LiteDataTone.Green -> colors.success
        LiteDataTone.Amber -> colors.warning
        LiteDataTone.Red -> colors.danger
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
