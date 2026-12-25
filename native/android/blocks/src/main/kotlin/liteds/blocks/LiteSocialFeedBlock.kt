package liteds.blocks

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCarousel
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconToggleButton
import liteds.components.LiteReaction
import liteds.components.LiteReactionBar
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One post in [LiteSocialFeedBlock]. [photos] says what each photo shows, for TalkBack. */
public data class LiteSocialPost(
    val id: String,
    val name: String,
    val details: String,
    val text: String,
    val photos: List<String> = emptyList(),
    val reactions: List<LiteReaction> = emptyList(),
    val comments: Int = 0,
    val isSaved: Boolean = false,
)

/** The words of [LiteSocialFeedBlock]. The defaults are an example: replace them with your own. */
public data class LiteSocialFeedContent(
    val title: String = "Home",
    val you: String = "Raka Putra",
    val field: String = "What did you make today?",
    val post: String = "Post",
    val photos: String = "Photos",
    val save: (name: String) -> String = { "Save the post of $it" },
    val comments: (count: Int) -> String = { if (it == 1) "1 comment" else "$it comments" },
    val posts: List<LiteSocialPost> = listOf(
        LiteSocialPost(
            "hike", "Nadia Lestari", "Bandung · 2 hours ago", "Up at four for this. Worth every step.",
            listOf("Red hills at sunrise", "Blue hills an hour later"),
            listOf(LiteReaction("❤️", 24, mine = true), LiteReaction("🎉", 5)), 8,
        ),
        LiteSocialPost(
            "shelf", "Bima Surya", "Jakarta · Yesterday",
            "My first shelf is on the wall, and it is almost straight. Any tips for the next one?",
            reactions = listOf(LiteReaction("👍", 11)), comments = 14,
        ),
    ),
)

/**
 * Posts from people you follow, with photos to swipe and reactions. A new post is written on top.
 *
 * @param onPostsChange gets all posts after a reaction or a change of what is saved.
 * @param onPost gets the text of a new post: put it on top of [posts].
 * @param photo draws one photo of a post. The default is a drawing: show your own.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteSocialFeedBlock(
    posts: List<LiteSocialPost>,
    onPostsChange: (List<LiteSocialPost>) -> Unit,
    onPost: (text: String) -> Unit,
    onOpenComments: (postId: String) -> Unit,
    modifier: Modifier = Modifier,
    content: LiteSocialFeedContent = LiteSocialFeedContent(),
    bottomBar: @Composable () -> Unit = {},
    photo: @Composable (post: LiteSocialPost, index: Int) -> Unit = { _, index -> HillDrawing(index) },
) {
    var draft by rememberSaveable { mutableStateOf("") }
    val change = { post: LiteSocialPost -> onPostsChange(posts.map { if (it.id == post.id) post else it }) }

    Scaffold(modifier = modifier, topBar = { LiteTopAppBar({ Text(content.title) }) }, bottomBar = bottomBar) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item(key = "new") {
                Row(Modifier.padding(LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S3)) {
                    Initials(content.you)
                    Column(Modifier.weight(1f), Arrangement.spacedBy(LiteSpace.S2), Alignment.End) {
                        LiteTextField(draft, { draft = it }, Modifier.fillMaxWidth(), label = { Text(content.field) }, minLines = 2)
                        LiteButton(
                            {
                                onPost(draft.trim())
                                draft = ""
                            },
                            enabled = draft.isNotBlank(),
                        ) { Text(content.post) }
                    }
                }
            }
            items(posts, key = { it.id }) { post ->
                LiteHorizontalDivider()
                Post(post, content, { change(it) }, { onOpenComments(post.id) }) { photo(post, it) }
            }
        }
    }
}

@Composable
private fun Post(
    post: LiteSocialPost,
    content: LiteSocialFeedContent,
    onChange: (LiteSocialPost) -> Unit,
    onOpenComments: () -> Unit,
    photo: @Composable (index: Int) -> Unit,
) {
    val colors = LiteTheme.colors
    Column(Modifier.padding(LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
            Initials(post.name)
            Column(Modifier.weight(1f)) {
                Text(post.name, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleSmall)
                Text(post.details, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            }
            LiteIconToggleButton(post.isSaved, { onChange(post.copy(isSaved = it)) }) {
                Icon(if (post.isSaved) LiteBlockIcons.BookmarkFilled else LiteBlockIcons.Bookmark, content.save(post.name))
            }
        }
        Text(post.text)
        if (post.photos.isNotEmpty()) {
            LiteCarousel(post.photos.size, content.photos) { index ->
                Box(
                    Modifier.fillMaxWidth().aspectRatio(16f / 9).clip(MaterialTheme.shapes.medium).clearAndSetSemantics {
                        role = Role.Image
                        contentDescription = post.photos[index]
                    },
                ) { photo(index) }
            }
        }
        LiteReactionBar(post.reactions, { onChange(post.copy(reactions = it)) })
        LiteButton(onOpenComments, variant = LiteButtonVariant.Text) {
            Icon(LiteBlockIcons.Chat, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline))
            Text(content.comments(post.comments))
        }
    }
}

private val Skies = listOf(
    listOf(Color(0xFFFBCBA3), Color(0xFFFFF4F2), Color(0xFFFF9E93), Color(0xFF660005)),
    listOf(Color(0xFFDFEAFF), Color(0xFFFFF5EC), Color(0xFF6C9AFF), Color(0xFF0833AF)),
)

/** Stands in for a real photo, so the example needs no files. */
@Composable
private fun HillDrawing(index: Int) {
    val (sky, sun, far, near) = Skies[index % Skies.size]
    Canvas(Modifier.fillMaxSize().background(sky)) {
        val hill = { left: Float, top: Float, right: Float ->
            Path().apply {
                moveTo(0f, left * size.height)
                cubicTo(size.width * 0.3f, top * size.height, size.width * 0.6f, right * size.height * 1.2f, size.width, right * size.height)
                lineTo(size.width, size.height)
                lineTo(0f, size.height)
                close()
            }
        }
        drawCircle(sun, size.height * 0.13f, Offset(size.width * 0.72f, size.height * 0.35f))
        drawPath(hill(0.71f, 0.4f, 0.53f), far)
        drawPath(hill(0.89f, 0.62f, 0.73f), near)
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
