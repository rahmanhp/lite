package liteds.blocks

import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import liteds.components.LiteFilterChip
import liteds.components.LiteFilterChips
import liteds.components.LiteIconButton
import liteds.components.LiteLightbox
import liteds.components.LiteLightboxPicture
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A photo in [LitePhotoGalleryBlock]. [description] says what it shows, and [tag] is a place in the tags of the content. */
public class LiteGalleryPhoto(
    public val image: Painter,
    public val description: String,
    public val caption: String,
    public val tag: Int,
)

/** The words of [LitePhotoGalleryBlock]. The defaults are an example: replace them with your own. */
public data class LitePhotoGalleryContent(
    val title: String = "A week in the hills",
    val lead: String = "Five photos, December 2026",
    val back: String = "Back",
    val open: (String) -> String = { "Open $it" },
    val tags: List<String> = listOf("Morning", "Day", "Evening"),
)

/** The example photos of [LitePhotoGalleryBlock]: drawings, so the example needs no files. */
public val LiteExamplePhotos: List<LiteGalleryPhoto> = listOf(
    LiteGalleryPhoto(HillPainter(0xFFDFEAFF, 0xFFFFF5EC, 0xFF6C9AFF, 0xFF0833AF, 0.48f), "First light over the hills", "Monday, 5:40", 0),
    LiteGalleryPhoto(HillPainter(0xFFECF9FF, 0xFFFEE4CF, 0xFF7BD38F, 0xFF006C2F, 0.22f), "Green hills at noon", "Tuesday, 12:10", 1),
    LiteGalleryPhoto(HillPainter(0xFFFBCBA3, 0xFFFFF4F2, 0xFFFF9E93, 0xFF660005, 0.5f), "A red evening", "Wednesday, 17:55", 2),
    LiteGalleryPhoto(HillPainter(0xFF02165A, 0xFFDFEAFF, 0xFF0D41DA, 0xFF052482, 0.25f), "The moon above the valley", "Thursday, 21:30", 2),
    LiteGalleryPhoto(HillPainter(0xFF65CBF1, 0xFFFFFFFF, 0xFF3BBA63, 0xFF006C2F, 0.28f), "A clear afternoon", "Saturday, 14:45", 1),
)

/**
 * Photos in a grid with a large first one. A tap opens a photo in full, and people swipe to the next. Start with
 * [LiteExamplePhotos].
 */
@Composable
public fun LitePhotoGalleryBlock(
    photos: List<LiteGalleryPhoto>,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LitePhotoGalleryContent = LitePhotoGalleryContent(),
) {
    var tag by rememberSaveable { mutableStateOf<Int?>(null) }
    var open by rememberSaveable { mutableStateOf<Int?>(null) }
    val shown = photos.filter { tag == null || it.tag == tag }

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        LazyVerticalGrid(
            GridCells.Adaptive(168.dp),
            Modifier.fillMaxSize(),
            contentPadding = PaddingValues(
                LiteSpace.S4,
                padding.calculateTopPadding(),
                LiteSpace.S4,
                padding.calculateBottomPadding() + LiteSpace.S4,
            ),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
            horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
        ) {
            item(span = { GridItemSpan(maxLineSpan) }) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    Text(content.lead, color = LiteTheme.colors.fgMuted)
                    LiteFilterChips(onClear = if (tag == null) null else ({ tag = null })) {
                        content.tags.forEachIndexed { index, name ->
                            LiteFilterChip(tag == index, { tag = if (tag == index) null else index }, { Text(name) })
                        }
                    }
                }
            }
            itemsIndexed(shown, span = { index, _ -> GridItemSpan(if (index == 0) minOf(2, maxLineSpan) else 1) }) { index, photo ->
                Image(
                    photo.image,
                    content.open(photo.description),
                    Modifier
                        .fillMaxWidth()
                        .aspectRatio(if (index == 0) 1.5f else 1f)
                        .clip(RoundedCornerShape(LitePlatform.RadiusCard))
                        .clickable(role = Role.Button) { open = index },
                    contentScale = ContentScale.Crop,
                )
            }
        }
    }
    LiteLightbox(shown.map { LiteLightboxPicture(it.image, it.description, it.caption) }, open, { open = it })
}

/** Stands in for a real photo. [height] is the place of the sun, from the top. */
private class HillPainter(sky: Long, sun: Long, far: Long, near: Long, private val height: Float) : Painter() {
    private val colors = listOf(sky, sun, far, near).map { Color(it) }
    override val intrinsicSize: Size = Size(1200f, 1200f)

    override fun DrawScope.onDraw() {
        val hill = { left: Float, top: Float, right: Float ->
            Path().apply {
                moveTo(0f, left * size.height)
                cubicTo(size.width * 0.3f, top * size.height, size.width * 0.6f, right * size.height * 1.2f, size.width, right * size.height)
                lineTo(size.width, size.height)
                lineTo(0f, size.height)
                close()
            }
        }
        drawRect(colors[0])
        drawCircle(colors[1], size.minDimension * 0.11f, Offset(size.width * 0.68f, size.height * height))
        drawPath(hill(0.68f, 0.44f, 0.57f), colors[2])
        drawPath(hill(0.83f, 0.64f, 0.75f), colors[3])
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}
