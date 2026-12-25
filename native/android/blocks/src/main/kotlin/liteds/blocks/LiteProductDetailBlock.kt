package liteds.blocks

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteCarousel
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteIconToggleButton
import liteds.components.LiteKeyValue
import liteds.components.LiteKeyValueList
import liteds.components.LiteNumberInput
import liteds.components.LiteRating
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One color of the product. [views] says what each photo shows, for TalkBack. */
public data class LiteProductColor(
    val id: String,
    val name: String,
    val views: List<String> = listOf("from the front", "turned to the left", "turned to the right"),
)

/** The words and the example product of [LiteProductDetailBlock]. Replace them with your own. */
public data class LiteProductDetailContent(
    val back: String = "Back",
    val photos: String = "Photos of the desk lamp",
    val name: String = "Desk lamp",
    val price: String = "$48.00",
    val rating: Float = 4.6f,
    val reviews: String = "128 reviews",
    val stock: String = "In stock",
    val text: String = "A warm light that turns to where you need it. The shade is made of recycled steel.",
    val color: String = "Color",
    val colors: List<LiteProductColor> = listOf(
        LiteProductColor("blue", "Blue"),
        LiteProductColor("sand", "Sand"),
        LiteProductColor("green", "Green"),
    ),
    val amount: String = "How many",
    val add: String = "Add to cart",
    val added: String = "In your cart",
    val save: String = "Save for later",
    val delivery: String = "Free delivery in 2 to 4 days. Send it back within 30 days.",
    val factsTitle: String = "Size and material",
    val facts: List<LiteKeyValue> = listOf(
        LiteKeyValue("Height", "42 cm"),
        LiteKeyValue("Weight", "1.8 kg"),
        LiteKeyValue("Material", "Recycled steel"),
        LiteKeyValue("Bulb", "E27, 8 W, included"),
    ),
    val careTitle: String = "Care",
    val care: String = "Wipe it with a dry cloth. Unplug it first.",
)

/**
 * One product to buy: photos that follow the color, the price, how many, and one button that stays in view.
 *
 * @param isAdded the chosen color is in the cart. Turn it off again in [onColorChange].
 * @param photo draws one photo of a color. The default is a drawing: show your own.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteProductDetailBlock(
    onAdd: (colorId: String, amount: Int) -> Unit,
    onOpenReviews: () -> Unit,
    onBack: () -> Unit,
    isAdded: Boolean,
    isSaved: Boolean,
    onSavedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    onColorChange: (colorId: String) -> Unit = {},
    content: LiteProductDetailContent = LiteProductDetailContent(),
    photo: @Composable (color: LiteProductColor, index: Int) -> Unit = { color, index -> LampDrawing(content.colors.indexOf(color), index) },
) {
    val colors = LiteTheme.colors
    var chosen by rememberSaveable { mutableIntStateOf(0) }
    var amount by rememberSaveable { mutableIntStateOf(1) }
    val color = content.colors[chosen]

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                {},
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
                actions = {
                    LiteIconToggleButton(isSaved, onSavedChange) {
                        Icon(if (isSaved) LiteBlockIcons.HeartFilled else LiteBlockIcons.Heart, content.save)
                    }
                },
            )
        },
        bottomBar = {
            LiteButton({ onAdd(color.id, amount) }, Modifier.navigationBarsPadding().padding(LiteSpace.S4).fillMaxWidth()) {
                if (isAdded) Icon(LiteBlockIcons.Check, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline))
                Text(if (isAdded) content.added else content.add, Modifier.semantics { liveRegion = LiveRegionMode.Polite })
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(horizontal = LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            key(color.id) {
                LiteCarousel(color.views.size, content.photos) { index ->
                    Box(
                        Modifier.fillMaxWidth().aspectRatio(1.2f).clip(MaterialTheme.shapes.large).clearAndSetSemantics {
                            role = Role.Image
                            contentDescription = "${content.name}, ${color.name}, ${color.views[index]}"
                        },
                    ) { photo(color, index) }
                }
            }
            Column {
                Text(content.name, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineSmall)
                Row(
                    Modifier.clip(MaterialTheme.shapes.small).clickable(role = Role.Button, onClick = onOpenReviews).heightIn(min = LitePlatform.SizeTarget),
                    Arrangement.spacedBy(LiteSpace.S2),
                    Alignment.CenterVertically,
                ) {
                    LiteRating(content.rating)
                    Text(content.reviews, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                    Text(content.price, style = MaterialTheme.typography.titleLarge)
                    Pill(content.stock, colors.success, colors.successSubtle)
                }
            }
            Text(content.text, color = colors.fgMuted)
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                Text(content.color, style = MaterialTheme.typography.titleSmall)
                LiteSegmentedButtons(
                    content.colors.map { it.name },
                    chosen,
                    {
                        if (it != chosen) onColorChange(content.colors[it].id)
                        chosen = it
                    },
                    Modifier.fillMaxWidth(),
                )
            }
            LiteNumberInput(amount.toDouble(), { it?.let { value -> amount = value.toInt() } }, content.amount, Modifier.fillMaxWidth(), min = 1.0, max = 10.0)
            Text(content.delivery, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            Column {
                LiteHorizontalDivider()
                Fold(content.factsTitle) { LiteKeyValueList(content.facts) }
                LiteHorizontalDivider()
                Fold(content.careTitle) { Text(content.care, color = colors.fgMuted) }
                LiteHorizontalDivider()
            }
        }
    }
}

/** A title that shows and hides what is under it. */
@Composable
private fun Fold(title: String, body: @Composable () -> Unit) {
    var isOpen by rememberSaveable { mutableStateOf(false) }
    Row(
        Modifier.fillMaxWidth().toggleable(isOpen, role = Role.Button) { isOpen = it }.heightIn(min = 56.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(title, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall)
        Icon(if (isOpen) LiteBlockIcons.ChevronUp else LiteBlockIcons.ChevronDown, contentDescription = null, tint = LiteTheme.colors.fgMuted)
    }
    AnimatedVisibility(isOpen) { Box(Modifier.padding(bottom = LiteSpace.S4)) { body() } }
}

private val LampColors = listOf(
    Triple(Color(0xFFDFEAFF), Color(0xFF1759FF), Color(0xFF171717)),
    Triple(Color(0xFFFFF5EC), Color(0xFFE2840D), Color(0xFF331900)),
    Triple(Color(0xFFEFFCF1), Color(0xFF008437), Color(0xFF171717)),
)

/** Stands in for a real photo, so the example needs no files. */
@Composable
private fun LampDrawing(color: Int, view: Int) {
    val (wall, shade, foot) = LampColors[color.coerceAtLeast(0) % LampColors.size]
    Canvas(Modifier.fillMaxSize().background(wall)) {
        val unit = size.height / 400
        val left = (size.width - size.height) / 2
        val at = { x: Float, y: Float -> Offset(left + x * unit, y * unit) }
        drawRect(foot.copy(alpha = 0.15f), Offset(0f, 320 * unit))
        drawLine(foot, at(200f, 310f), at(200f, 190f), 10 * unit)
        drawLine(foot, at(147f, 315f), at(253f, 315f), 14 * unit, StrokeCap.Round)
        rotate(listOf(0f, -14f, 12f)[view % 3], at(200f, 170f)) {
            val lamp = Path().apply {
                listOf(at(150f, 90f), at(250f, 90f), at(295f, 185f), at(105f, 185f)).forEachIndexed { i, point ->
                    if (i == 0) moveTo(point.x, point.y) else lineTo(point.x, point.y)
                }
                close()
            }
            drawPath(lamp, shade)
        }
    }
}

@Composable
private fun Pill(text: String, color: Color, container: Color) {
    Text(
        text,
        Modifier.background(container, CircleShape).padding(horizontal = LiteSpace.S2, vertical = 2.dp),
        color = color,
        style = MaterialTheme.typography.labelMedium,
    )
}
