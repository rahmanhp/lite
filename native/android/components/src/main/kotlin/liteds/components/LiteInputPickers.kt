package liteds.components

import androidx.compose.foundation.Canvas
import android.graphics.Paint
import android.text.format.DateFormat
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.drag
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.material3.TimeInput
import androidx.compose.material3.TimePicker
import androidx.compose.material3.TimePickerDefaults
import androidx.compose.material3.rememberTimePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.pointer.PointerInputScope
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.toSize
import java.util.Locale
import kotlin.math.roundToInt
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A time of day. [hour] goes from 0 to 23, whichever clock people read. */
@Immutable
public data class LiteTime(public val hour: Int, public val minute: Int)

/**
 * A field with a time of day. It opens the Material clock, where people can also type the time.
 *
 * @param is24Hour the clock to show; by default the one the device uses.
 */
@Composable
public fun LiteTimePicker(
    time: LiteTime?,
    onTimeChange: (LiteTime) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    is24Hour: Boolean = DateFormat.is24HourFormat(LocalContext.current),
    supportingText: String? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
) {
    var open by rememberSaveable { mutableStateOf(false) }
    val locale = locale()
    PickerField(
        label, time?.let { written((it.hour * 60 + it.minute) * 60_000L, if (is24Hour) "Hmm" else "hmma", locale) },
        { open = true }, InputIcons.Clock, modifier,
        supportingText = supportingText, isError = isError, enabled = enabled,
    )
    if (open) {
        LiteTimePickerDialog(
            time ?: LiteTime(9, 0),
            {
                onTimeChange(it)
                open = false
            },
            { open = false },
            is24Hour = is24Hour,
        )
    }
}

/** The dialog of [LiteTimePicker], to open from your own button. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteTimePickerDialog(
    time: LiteTime,
    onConfirm: (LiteTime) -> Unit,
    onDismissRequest: () -> Unit,
    modifier: Modifier = Modifier,
    title: String = LocalLiteInputLabels.current.chooseTime,
    is24Hour: Boolean = DateFormat.is24HourFormat(LocalContext.current),
) {
    val labels = LocalLiteInputLabels.current
    val lite = LiteTheme.colors
    val state = rememberTimePickerState(time.hour, time.minute, is24Hour)
    var typing by rememberSaveable { mutableStateOf(false) }
    val colors = TimePickerDefaults.colors(
        clockDialColor = lite.muted,
        clockDialSelectedContentColor = lite.primaryFg,
        clockDialUnselectedContentColor = lite.fg,
        selectorColor = lite.primary,
        containerColor = lite.bg,
        periodSelectorBorderColor = lite.lineStrong,
        periodSelectorSelectedContainerColor = lite.primarySubtle,
        periodSelectorUnselectedContainerColor = Color.Transparent,
        periodSelectorSelectedContentColor = lite.link,
        periodSelectorUnselectedContentColor = lite.fgMuted,
        timeSelectorSelectedContainerColor = lite.primarySubtle,
        timeSelectorUnselectedContainerColor = lite.muted,
        timeSelectorSelectedContentColor = lite.link,
        timeSelectorUnselectedContentColor = lite.fg,
    )
    LiteAlertDialog(
        onDismissRequest,
        confirmButton = { LiteButton({ onConfirm(LiteTime(state.hour, state.minute)) }, variant = LiteButtonVariant.Text) { Text(labels.confirm) } },
        modifier = modifier,
        dismissButton = { LiteButton(onDismissRequest, variant = LiteButtonVariant.Text) { Text(labels.cancel) } },
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(title, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium)
                IconAction(if (typing) InputIcons.Clock else InputIcons.Keyboard, if (typing) labels.showClock else labels.typeTime) { typing = !typing }
            }
        },
        text = {
            Box(Modifier.fillMaxWidth(), Alignment.Center) { if (typing) TimeInput(state, colors = colors) else TimePicker(state, colors = colors) }
        },
    )
}

/** Hue from 0 to 360, and saturation and brightness from 0 to 1. */
internal data class Hsv(val hue: Float, val saturation: Float, val brightness: Float) {
    val color: Color get() = Color.hsv(hue, saturation, brightness)
}

internal fun Color.hsv(): Hsv = FloatArray(3).let {
    android.graphics.Color.colorToHSV(toArgb(), it)
    Hsv(it[0], it[1], it[2])
}

/** "#1955FF", with two more digits when it is not opaque. */
internal fun Color.hex(): String {
    val argb = toArgb()
    val rgb = String.format(Locale.ROOT, "#%06X", argb and 0xFFFFFF)
    return if (argb ushr 24 == 255) rgb else rgb + String.format(Locale.ROOT, "%02X", argb ushr 24)
}

/** Reads "#1955ff", "1955ff", "15f" and, with [opacity], "1955ff80". */
internal fun colorOf(text: String, opacity: Boolean): Color? {
    val hex = text.trim().removePrefix("#")
    if (!hex.all { it.isDigit() || it.lowercaseChar() in 'a'..'f' }) return null
    val long = if (hex.length == 3 || opacity && hex.length == 4) hex.map { "$it$it" }.joinToString("") else hex
    val rgb = long.take(6).toLongOrNull(16) ?: return null
    return when {
        long.length == 6 -> Color(0xFF000000 or rgb)
        long.length == 8 && opacity -> Color((long.takeLast(2).toLong(16) shl 24) or rgb)
        else -> null
    }
}

/**
 * Lets people choose a color by eye, by its code, or from [presets].
 *
 * @param opacity adds a slider for how opaque the color is.
 */
@Composable
public fun LiteColorPicker(
    color: Color,
    onColorChange: (Color) -> Unit,
    modifier: Modifier = Modifier,
    presets: List<Color> = emptyList(),
    opacity: Boolean = false,
    enabled: Boolean = true,
) {
    val labels = LocalLiteInputLabels.current
    // Black and gray have no hue: remember the one people chose.
    var hsv by remember { mutableStateOf(color.hsv()) }
    if (hsv.color.toArgb() != color.copy(alpha = 1f).toArgb()) {
        hsv = color.hsv().let { if (it.saturation == 0f || it.brightness == 0f) it.copy(hue = hsv.hue) else it }
    }
    var code by remember { mutableStateOf<String?>(null) }
    fun set(next: Hsv) {
        hsv = next
        code = null
        onColorChange(next.color.copy(alpha = color.alpha))
    }
    Column(modifier.widthIn(max = 360.dp).alpha(if (enabled) 1f else 0.5f), verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
        ColorArea(hsv, enabled, ::set)
        Band(
            labels.hue, "${hsv.hue.roundToInt()}°", hsv.hue / 360f, Color.hsv(hsv.hue, 1f, 1f), enabled,
            Brush.horizontalGradient(List(7) { Color.hsv(it * 60f % 360f, 1f, 1f) }),
        ) { set(hsv.copy(hue = (it * 360f).coerceAtMost(359.9f))) }
        if (opacity) {
            Band(
                labels.opacity, "${(color.alpha * 100).roundToInt()}%", color.alpha, color, enabled,
                Brush.horizontalGradient(listOf(hsv.color.copy(alpha = 0f), hsv.color)), squares = true,
            ) {
                code = null
                onColorChange(hsv.color.copy(alpha = it))
            }
        }
        LiteTextField(
            code ?: color.hex(),
            { text ->
                code = text.take(9)
                colorOf(text, opacity)?.let {
                    hsv = it.hsv()
                    onColorChange(it)
                }
            },
            Modifier.fillMaxWidth().onFocusChanged { if (!it.isFocused) code = null },
            label = { Text(labels.colorCode) },
            leadingIcon = { Swatch(color, 24.dp) },
            isError = code?.let { colorOf(it, opacity) == null } ?: false,
            enabled = enabled,
            singleLine = true,
            keyboardOptions = KeyboardOptions(KeyboardCapitalization.Characters, autoCorrectEnabled = false, KeyboardType.Ascii, ImeAction.Done),
        )
        if (presets.isNotEmpty()) {
            FlowRow(Modifier.selectableGroup(), horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                presets.forEach { preset ->
                    val on = preset.toArgb() == color.toArgb()
                    Box(
                        Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .selectable(on, enabled = enabled, role = Role.RadioButton) {
                                hsv = preset.hsv()
                                code = null
                                onColorChange(preset)
                            }
                            .semantics { contentDescription = preset.hex() },
                        Alignment.Center,
                    ) {
                        Swatch(preset, if (on) 28.dp else 32.dp)
                        if (on) Box(Modifier.matchParentSize().padding(2.dp).border(LiteBorder.Strong, LiteTheme.colors.link, CircleShape))
                    }
                }
            }
        }
    }
}

@Composable
private fun Swatch(color: Color, size: Dp) {
    Box(Modifier.size(size).clip(CircleShape).drawBehind { squares() }.background(color).border(LiteBorder.Default, LiteTheme.colors.fg.copy(alpha = 0.15f), CircleShape))
}

/** The gray squares people know as "see-through". */
private fun DrawScope.squares() {
    val side = 6.dp.toPx()
    drawRect(Color.White)
    for (x in 0..(size.width / side).toInt()) {
        for (y in 0..(size.height / side).toInt()) {
            if ((x + y) % 2 == 0) drawRect(Color(0xFFD4D4D4), Offset(x * side, y * side), Size(side, side))
        }
    }
}

/** Saturation from left to right and brightness from bottom to top, for the hue below it. */
@Composable
private fun ColorArea(hsv: Hsv, enabled: Boolean, onChange: (Hsv) -> Unit) {
    val labels = LocalLiteInputLabels.current
    val now by rememberUpdatedState(hsv)
    val change by rememberUpdatedState(onChange)
    val step = { by: Float ->
        change(now.copy(brightness = (now.brightness + by).coerceIn(0f, 1f)))
        true
    }
    val semantics = Modifier.semantics {
        contentDescription = labels.colorArea
        stateDescription = labels.saturationAndBrightness((hsv.saturation * 100).roundToInt(), (hsv.brightness * 100).roundToInt())
        if (enabled) {
            progressBarRangeInfo = ProgressBarRangeInfo(hsv.saturation, 0f..1f)
            setProgress {
                change(now.copy(saturation = it.coerceIn(0f, 1f)))
                true
            }
            customActions = listOf(CustomAccessibilityAction(labels.brighter) { step(0.05f) }, CustomAccessibilityAction(labels.darker) { step(-0.05f) })
        }
    }
    Canvas(
        Modifier.fillMaxWidth().height(176.dp).clip(RoundedCornerShape(LiteRadius.Md)).then(semantics).then(
            if (!enabled) Modifier else Modifier.follows { at, size ->
                change(now.copy(saturation = (at.x / size.width).coerceIn(0f, 1f), brightness = 1f - (at.y / size.height).coerceIn(0f, 1f)))
            },
        ),
    ) {
        drawRect(Brush.horizontalGradient(listOf(Color.White, Color.hsv(hsv.hue, 1f, 1f))))
        drawRect(Brush.verticalGradient(listOf(Color.Transparent, Color.Black)))
        val radius = 10.dp.toPx()
        val at = Offset(
            (hsv.saturation * size.width).coerceIn(radius, size.width - radius),
            ((1f - hsv.brightness) * size.height).coerceIn(radius, size.height - radius),
        )
        drawCircle(Color.Black.copy(alpha = 0.25f), radius + 1.dp.toPx(), at)
        drawCircle(Color.White, radius, at)
        drawCircle(hsv.color, radius - 3.dp.toPx(), at)
    }
}

/** A slider whose track shows the colors it goes through. */
@Composable
private fun Band(label: String, text: String, at: Float, thumb: Color, enabled: Boolean, colors: Brush, squares: Boolean = false, onChange: (Float) -> Unit) {
    val change by rememberUpdatedState(onChange)
    val semantics = Modifier.semantics {
        contentDescription = label
        stateDescription = text
        if (enabled) {
            progressBarRangeInfo = ProgressBarRangeInfo(at, 0f..1f)
            setProgress {
                change(it.coerceIn(0f, 1f))
                true
            }
        }
    }
    val inset = 12.dp
    Canvas(
        Modifier.fillMaxWidth().height(32.dp).then(semantics).then(
            if (!enabled) Modifier else Modifier.follows { place, size -> change(((place.x - inset.toPx()) / (size.width - 2 * inset.toPx())).coerceIn(0f, 1f)) },
        ),
    ) {
        val height = 12.dp.toPx()
        val track = Path().apply { addRoundRect(RoundRect(0f, center.y - height / 2, size.width, center.y + height / 2, CornerRadius(height / 2))) }
        clipPath(track) {
            if (squares) squares()
            drawRect(colors)
        }
        val place = Offset(inset.toPx() + at.coerceIn(0f, 1f) * (size.width - 2 * inset.toPx()), center.y)
        drawCircle(Color.Black.copy(alpha = 0.25f), 11.dp.toPx(), place)
        drawCircle(Color.White, 10.dp.toPx(), place)
        drawCircle(thumb.copy(alpha = 1f), 7.dp.toPx(), place)
    }
}

/** Calls [onMove] for the first touch and for every move after it. */
internal fun Modifier.follows(onMove: PointerInputScope.(at: Offset, size: Size) -> Unit): Modifier = pointerInput(Unit) {
    awaitEachGesture {
        val down = awaitFirstDown()
        down.consume()
        onMove(down.position, size.toSize())
        drag(down.id) {
            it.consume()
            onMove(it.position, size.toSize())
        }
    }
}

/** An emoji with its name and more [words] to find it by. */
@Immutable
public data class LiteEmoji(public val emoji: String, public val name: String, public val words: String = "")

/** Emoji under one heading. [icon] stands for it in the row at the top. */
@Immutable
public class LiteEmojiGroup(public val id: String, public val label: String, public val emoji: List<LiteEmoji>, public val icon: ImageVector? = null)

/** The common emoji in eight groups, without the ones the device can't draw. */
public val LiteEmojiGroups: List<LiteEmojiGroup> by lazy {
    val icons = mapOf(
        "smileys" to DataIcons.Smiley, "people" to InputIcons.HandWaving, "nature" to InputIcons.Leaf, "food" to InputIcons.Cake,
        "activities" to InputIcons.Basketball, "travel" to InputIcons.Car, "objects" to InputIcons.Lightbulb, "symbols" to DataIcons.Heart,
    )
    val paint = Paint()
    InputData.Emoji.map { (id, label, lines) ->
        val emoji = lines.trim().lines().map { line ->
            val (name, words) = "${line.trim().substringAfter(' ')}|".split('|')
            LiteEmoji(line.trim().substringBefore(' '), name, words)
        }
        LiteEmojiGroup(id, label, emoji.filter { paint.hasGlyph(it.emoji) }.ifEmpty { emoji }, icons[id])
    }
}

/** Emoji in groups, with a search. Put it in a bottom sheet to open it from a button. */
@Composable
public fun LiteEmojiPicker(onSelect: (String) -> Unit, modifier: Modifier = Modifier, groups: List<LiteEmojiGroup> = LiteEmojiGroups) {
    val labels = LocalLiteInputLabels.current
    val colors = LiteTheme.colors
    val scope = rememberCoroutineScope()
    val state = rememberLazyGridState()
    var query by remember { mutableStateOf("") }
    val words = query.trim().lowercase(Locale.ROOT).split(' ').filter(String::isNotEmpty)
    val shown = remember(words, groups) {
        if (words.isEmpty()) {
            groups
        } else {
            val found = groups.flatMap { it.emoji }.filter { emoji -> words.all { it in "${emoji.name} ${emoji.words}" } }.distinctBy { it.emoji }
            if (found.isEmpty()) emptyList() else listOf(LiteEmojiGroup("results", labels.emojiResults, found))
        }
    }
    // Where each group starts in the grid: its heading and its emoji are items.
    val starts = remember(shown) { shown.runningFold(0) { at, group -> at + group.emoji.size + 1 } }
    val here by remember(starts) { derivedStateOf { starts.indexOfLast { it <= state.firstVisibleItemIndex }.coerceIn(0, maxOf(0, shown.lastIndex)) } }
    Column(modifier.fillMaxWidth().height(360.dp), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        LiteSearchInput(query, { query = it }, labels.searchEmoji, Modifier.fillMaxWidth())
        if (words.isEmpty()) {
            Row(Modifier.fillMaxWidth().selectableGroup(), Arrangement.SpaceBetween) {
                groups.forEachIndexed { index, group ->
                    val on = index == here
                    Box(
                        Modifier
                            .height(40.dp)
                            .weight(1f)
                            .clip(RoundedCornerShape(LiteRadius.Md))
                            .background(if (on) colors.primarySubtle else Color.Transparent)
                            .selectable(on, role = Role.Tab) { scope.launch { state.animateScrollToItem(starts[index]) } },
                        Alignment.Center,
                    ) {
                        Icon(group.icon ?: DataIcons.Tag, group.label, Modifier.size(LitePlatform.IconControl), if (on) colors.link else colors.fgMuted)
                    }
                }
            }
        }
        if (shown.isEmpty()) Box(Modifier.fillMaxWidth().weight(1f), Alignment.Center) { Body(labels.noEmoji, color = colors.fgMuted) }
        LazyVerticalGrid(GridCells.Adaptive(44.dp), Modifier.fillMaxWidth().weight(1f, fill = shown.isNotEmpty()), state) {
            shown.forEach { group ->
                item(group.id, { GridItemSpan(maxLineSpan) }) {
                    Small(group.label, Modifier.padding(vertical = LiteSpace.S2).semantics { heading() }, weight = FontWeight.Medium)
                }
                items(group.emoji, { "${group.id} ${it.emoji}" }) { emoji ->
                    Box(
                        Modifier.height(44.dp).clip(RoundedCornerShape(LiteRadius.Md)).clickable(role = Role.Button) { onSelect(emoji.emoji) }
                            .clearAndSetSemantics {
                                contentDescription = emoji.name
                                role = Role.Button
                                onClick {
                                    onSelect(emoji.emoji)
                                    true
                                }
                            },
                        Alignment.Center,
                    ) { Text(emoji.emoji, style = MaterialTheme.typography.headlineSmall) }
                }
            }
        }
    }
}

/**
 * People to assign, invite or share with. Type a name and choose from the list; everybody chosen becomes a tag with a picture.
 *
 * @param max the most people to choose. With 1, a new choice replaces the old one.
 * @param onSearch gets what people type, to load others from a server. Give the result as [people].
 */
@Composable
public fun LitePeoplePicker(
    people: List<LitePerson>,
    selected: List<LitePerson>,
    onSelectedChange: (List<LitePerson>) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    max: Int = Int.MAX_VALUE,
    supportingText: String? = null,
    enabled: Boolean = true,
    onSearch: (query: String) -> Unit = {},
) {
    val labels = LocalLiteInputLabels.current
    val source = remember { MutableInteractionSource() }
    val focus = remember { FocusRequester() }
    var query by remember { mutableStateOf("") }
    var open by remember { mutableStateOf(false) }
    val words = searchable(query.trim())
    val found = people.filter { searchable("${it.name} ${it.details.orEmpty()}").contains(words) }
    fun search(text: String) {
        query = text
        onSearch(text)
    }
    Box(modifier.fillMaxWidth()) {
        FieldFrame(
            label, selected.isNotEmpty() || query.isNotEmpty(), source,
            Modifier.fillMaxWidth().clickable(remember { MutableInteractionSource() }, indication = null, enabled = enabled) {
                focus.requestFocus()
                open = true
            },
            placeholder = placeholder, supportingText = supportingText, enabled = enabled, padding = TagPadding,
        ) {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                selected.forEach { person ->
                    key(person.id) {
                        Tag(person.name, leading = { PersonMark(person, 24.dp) }, enabled = enabled) { onSelectedChange(selected.filter { it.id != person.id }) }
                    }
                }
                InnerField(
                    query,
                    {
                        search(it)
                        open = true
                    },
                    source,
                    Modifier.widthIn(min = 96.dp).weight(1f).focusRequester(focus)
                        .onFocusChanged { open = it.isFocused }
                        .removesLast(query) { if (selected.isNotEmpty()) onSelectedChange(selected.dropLast(1)) }
                        .semantics { contentDescription = label },
                    enabled,
                    KeyboardOptions(KeyboardCapitalization.Words, autoCorrectEnabled = false, imeAction = ImeAction.Done),
                )
            }
        }
        Suggested(open && enabled, { open = false }) {
            if (found.isEmpty()) Body(labels.noPeople, Modifier.padding(LiteSpace.S4), LiteTheme.colors.fgMuted)
            found.forEach { person ->
                val chosen = selected.any { it.id == person.id }
                PersonItem(person, chosen) {
                    when {
                        chosen -> onSelectedChange(selected.filter { it.id != person.id })
                        max == 1 -> onSelectedChange(listOf(person))
                        selected.size < max -> onSelectedChange(selected + person)
                    }
                    if (!chosen && selected.size + 1 >= max) open = false
                    search("")
                }
            }
        }
    }
}

/**
 * A country with its flag, chosen from a sheet with a search. The names are in the language of the device.
 *
 * @param country two letters, such as "ID", or null when nothing is chosen.
 * @param countries the countries to offer, or null for all of them.
 * @param suggested the countries to put first in the list.
 * @param showDial shows the calling codes, and finds a country by them.
 */
@Composable
public fun LiteCountryPicker(
    country: String?,
    onCountryChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    countries: List<String>? = null,
    suggested: List<String> = emptyList(),
    showDial: Boolean = false,
    supportingText: String? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
) {
    var open by rememberSaveable { mutableStateOf(false) }
    val chosen = country?.let(::countryOf)
    PickerField(
        label, chosen?.name(locale()), { open = true }, InputIcons.UpDown, modifier,
        leading = chosen?.let { { Text(it.flag, Modifier.hidden(), style = MaterialTheme.typography.titleLarge) } },
        supportingText = supportingText, isError = isError, enabled = enabled,
    )
    if (open) {
        CountrySheet(
            country,
            {
                onCountryChange(it)
                open = false
            },
            { open = false }, countries, suggested, showDial,
        )
    }
}
