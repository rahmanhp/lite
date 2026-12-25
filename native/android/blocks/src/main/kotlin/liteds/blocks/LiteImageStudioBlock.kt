package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteGeneratedImage
import liteds.components.LiteImageGeneration
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A shape of the pictures in [LiteImageStudioBlock]; [ratio] is the width divided by the height. */
public data class LiteImageShape(val name: String, val ratio: Float)

/** What [LiteImageStudioBlock] asks for. */
public data class LiteImageRequest(val prompt: String, val shape: LiteImageShape, val style: String)

/** The words of [LiteImageStudioBlock]. The defaults are an example: replace them with your own. */
public data class LiteImageStudioContent(
    val title: String = "Image studio",
    val prompt: String = "Describe the picture",
    val example: String = "Quiet hills for the cover of our yearly report",
    val shape: String = "Shape",
    val shapes: List<LiteImageShape> =
        listOf(LiteImageShape("Square", 1f), LiteImageShape("Wide", 4 / 3f), LiteImageShape("Tall", 3 / 4f)),
    val style: String = "Style",
    val styles: List<String> = listOf("Flat", "Painted", "Photo"),
    val create: String = "Create 4 pictures",
    val creating: String = "Creating",
    val stop: String = "Stop",
    val pick: String = "Pick one to go on with.",
    val picked: (name: String) -> String = { "Picked: $it" },
    val more: String = "Make more like it",
    val download: String = "Download",
)

/**
 * Pictures from a description: the words, the shape and the style, then the results to pick from.
 *
 * @param images the pictures, also while they are made. Leave it empty until the first ones are asked for.
 * @param isCreating pictures are being made: Create becomes Stop.
 */
@Composable
public fun LiteImageStudioBlock(
    images: List<LiteGeneratedImage>,
    isCreating: Boolean,
    onCreate: (LiteImageRequest) -> Unit,
    onStop: () -> Unit,
    selectedId: String?,
    onSelect: (id: String) -> Unit,
    onMore: (id: String) -> Unit,
    onDownload: (id: String) -> Unit,
    modifier: Modifier = Modifier,
    content: LiteImageStudioContent = LiteImageStudioContent(),
) {
    var prompt by rememberSaveable { mutableStateOf(content.example) }
    var shape by rememberSaveable { mutableIntStateOf(0) }
    var style by rememberSaveable { mutableIntStateOf(0) }
    val chosen = images.find { it.id == selectedId }

    Scaffold(modifier = modifier, topBar = { TitleBar(content.title) }) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            LiteTextField(prompt, { prompt = it }, Modifier.fillMaxWidth(), label = { Text(content.prompt) }, minLines = 3)
            Choice(content.shape, content.shapes.map { it.name }, shape, !isCreating) { shape = it }
            Choice(content.style, content.styles, style, !isCreating) { style = it }
            if (isCreating) {
                LiteButton(onStop, Modifier.fillMaxWidth(), LiteButtonVariant.Tonal) { Text(content.stop) }
            } else {
                LiteButton(
                    { onCreate(LiteImageRequest(prompt.trim(), content.shapes[shape], content.styles[style])) },
                    Modifier.fillMaxWidth(),
                    enabled = prompt.isNotBlank(),
                ) {
                    ButtonIcon(LiteBlockIcons.Sparkle)
                    Text(content.create)
                }
            }
            if (images.isNotEmpty()) {
                LiteImageGeneration(
                    images,
                    ratio = content.shapes[shape].ratio,
                    selectedId = selectedId,
                    onSelect = if (isCreating) null else onSelect,
                )
                Text(
                    if (isCreating) content.creating else if (chosen != null) content.picked(chosen.description) else content.pick,
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    color = LiteTheme.colors.fgMuted,
                )
            }
            if (chosen != null && !isCreating) {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteButton({ onMore(chosen.id) }, variant = LiteButtonVariant.Outlined) { Text(content.more) }
                    LiteButton({ onDownload(chosen.id) }) {
                        ButtonIcon(LiteBlockIcons.Download)
                        Text(content.download)
                    }
                }
            }
        }
    }
}

@Composable
private fun Choice(title: String, options: List<String>, selected: Int, enabled: Boolean, onSelect: (Int) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        Text(title, style = MaterialTheme.typography.labelLarge)
        LiteSegmentedButtons(options, selected, onSelect, Modifier.fillMaxWidth().semantics { contentDescription = title }, enabled)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TitleBar(title: String) {
    LiteTopAppBar({ Text(title) }, variant = LiteTopAppBarVariant.Large)
}

/** An icon in front of the text of a button. */
@Composable
private fun ButtonIcon(icon: ImageVector) {
    Icon(icon, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(18.dp))
}
