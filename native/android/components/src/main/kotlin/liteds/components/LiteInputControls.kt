package liteds.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.drag
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ProvideTextStyle
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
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
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import java.text.DecimalFormatSymbols
import kotlin.math.roundToInt
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteSpring
import liteds.tokens.LiteTheme

public enum class LiteRatingIcon { Star, Heart }

/**
 * A score, usually from one to five. Without [onValueChange] it only shows one, and parts of a star show too, such as 4.3.
 *
 * @param value 0 means no rating yet.
 * @param onValueChange gets 0 when people tap the rating they already gave.
 */
@Composable
public fun LiteRating(
    value: Float,
    modifier: Modifier = Modifier,
    onValueChange: ((Int) -> Unit)? = null,
    max: Int = 5,
    icon: LiteRatingIcon = LiteRatingIcon.Star,
    size: Dp = if (onValueChange == null) 20.dp else 32.dp,
    enabled: Boolean = true,
) {
    val labels = LocalLiteInputLabels.current
    val colors = LiteTheme.colors
    val image = if (icon == LiteRatingIcon.Star) InputIcons.StarSolid else InputIcons.HeartSolid
    val tone = if (icon == LiteRatingIcon.Star) LitePrimitives.Amber400 else colors.danger
    if (onValueChange == null) {
        Row(
            modifier.clearAndSetSemantics { contentDescription = labels.rating(plainText((value * 10).roundToInt() / 10.0), max) },
            horizontalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            for (n in 1..max) {
                val part = (value - n + 1).coerceIn(0f, 1f)
                Box(Modifier.size(size)) {
                    Icon(image, null, Modifier.fillMaxSize(), colors.lineStrong)
                    Icon(image, null, Modifier.fillMaxSize().drawWithContent { clipRect(right = this.size.width * part) { this@drawWithContent.drawContent() } }, tone)
                }
            }
        }
        return
    }
    val given = value.roundToInt()
    Row(modifier.alpha(if (enabled) 1f else 0.5f).selectableGroup()) {
        for (n in 1..max) {
            val scale by animateFloatAsState(if (n <= given) 1f else 0.88f, spring(LiteSpring.SnappyDampingRatio, LiteSpring.SnappyStiffness), label = "star")
            Box(
                Modifier
                    .size(maxOf(size + 8.dp, 40.dp))
                    .clip(CircleShape)
                    .selectable(n == given, enabled = enabled, role = Role.RadioButton) { onValueChange(if (n == given) 0 else n) }
                    .semantics { contentDescription = labels.rating("$n", max) },
                Alignment.Center,
            ) {
                Icon(image, null, Modifier.size(size).graphicsLayer { scaleX = scale; scaleY = scale }, if (n <= given) tone else colors.lineStrong)
            }
        }
    }
}

/**
 * Text that turns into a field when people tap it. Done or the check saves, the cross or Escape brings the old text back.
 *
 * @param label what the text is, such as "Project name".
 * @param onSave saves the text and says whether that worked. The field waits for it, and stays open when it returns false.
 * @param required an empty text is not saved: the old one comes back.
 * @param style the type of the text, so a heading stays a heading while it is edited.
 */
@Composable
public fun LiteInlineEdit(
    value: String,
    onSave: suspend (String) -> Boolean,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String = "",
    required: Boolean = false,
    enabled: Boolean = true,
    style: TextStyle = MaterialTheme.typography.titleMedium,
) {
    val labels = LocalLiteInputLabels.current
    val colors = LiteTheme.colors
    val scope = rememberCoroutineScope()
    var draft by remember { mutableStateOf<TextFieldValue?>(null) }
    var saving by remember { mutableStateOf(false) }
    var failed by remember { mutableStateOf(false) }
    val close = {
        draft = null
        failed = false
    }
    val save: () -> Unit = {
        val next = draft?.text?.trim()
        if (next == null || next == value || required && next.isEmpty()) {
            close()
        } else if (!saving) {
            scope.launch {
                saving = true
                failed = false
                val worked = onSave(next)
                saving = false
                if (worked) close() else failed = true
            }
        }
    }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
        val field = draft
        if (field == null) {
            Row(
                Modifier
                    .clip(RoundedCornerShape(LiteRadius.Md))
                    .clickable(enabled = enabled, onClickLabel = labels.edit(label), role = Role.Button) { draft = TextFieldValue(value, TextRange(0, value.length)) }
                    .heightIn(min = LitePlatform.SizeTarget)
                    .padding(horizontal = LiteSpace.S2),
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(value.ifEmpty { placeholder }, Modifier.weight(1f, fill = false), if (value.isEmpty()) colors.fgMuted else colors.fg, style = style)
                if (enabled) Icon(AgentIcons.Pencil, null, Modifier.size(LitePlatform.IconInline), colors.fgMuted)
            }
        } else {
            val focus = remember { FocusRequester() }
            LaunchedEffect(Unit) { focus.requestFocus() }
            BasicTextField(
                field, { draft = it },
                Modifier.fillMaxWidth().focusRequester(focus).semantics { contentDescription = label }.onPreviewKeyEvent {
                    val hit = it.key == Key.Escape && it.type == KeyEventType.KeyUp
                    if (hit) close()
                    hit
                },
                enabled = !saving,
                textStyle = style.copy(color = colors.fg),
                cursorBrush = SolidColor(colors.link),
                keyboardOptions = KeyboardOptions(KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { save() }),
                singleLine = true,
                decorationBox = { text ->
                    Row(
                        Modifier
                            .heightIn(min = LitePlatform.SizeTarget)
                            .border(LiteBorder.Strong, if (failed) colors.danger else colors.link, RoundedCornerShape(LiteRadius.Md))
                            .padding(start = LiteSpace.S2),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(Modifier.weight(1f), Alignment.CenterStart) {
                            if (field.text.isEmpty()) Text(placeholder, color = colors.fgMuted, style = style)
                            text()
                        }
                        if (saving) {
                            Working(Modifier.padding(LiteSpace.S4).semantics { contentDescription = labels.saving })
                        } else {
                            IconAction(ChatIcons.Cancel, labels.cancel) { close() }
                            IconAction(CheckIcon, labels.save, tint = colors.link) { save() }
                        }
                    }
                },
            )
        }
        if (failed) {
            Small(labels.notSaved, Modifier.padding(horizontal = LiteSpace.S2).semantics { liveRegion = LiveRegionMode.Polite }, colors.danger)
        }
    }
}

/**
 * Text people take somewhere else, such as a link or an API key, with a button to copy it.
 *
 * @param secret hides the text behind dots, with a button to show it. Copy still copies the real text.
 */
@Composable
public fun LiteCopyField(
    value: String,
    label: String,
    modifier: Modifier = Modifier,
    secret: Boolean = false,
    supportingText: String? = null,
) {
    val labels = LocalLiteInputLabels.current
    var shown by remember { mutableStateOf(!secret) }
    ProvideTextStyle(MaterialTheme.typography.bodyLarge.copy(fontFamily = FontFamily.Monospace)) {
        LiteTextField(
            if (shown) value else "•".repeat(minOf(value.length, 24)), {}, modifier.fillMaxWidth(),
            label = { Text(label) },
            supportingText = supportingText?.let { { Text(it) } },
            trailingIcon = {
                Row {
                    if (secret) IconAction(if (shown) InputIcons.EyeSlash else AgentIcons.Eye, if (shown) labels.hide else labels.show) { shown = !shown }
                    CopyButton(value)
                }
            },
            readOnly = true,
            singleLine = true,
        )
    }
}

private const val PadWidth = 600f
private const val PadHeight = 200f

/** A smooth line through the points: each one bends the curve to the middle of the next. */
private fun List<Offset>.toPath(scale: Float): Path = Path().apply {
    val points = map { it * scale }
    moveTo(points[0].x, points[0].y)
    // A dot, as on an i, is a line with no length and round ends.
    if (points.size == 1) return@apply lineTo(points[0].x + 0.1f, points[0].y)
    for (i in 1 until points.lastIndex) {
        val middle = (points[i] + points[i + 1]) / 2f
        quadraticTo(points[i].x, points[i].y, middle.x, middle.y)
    }
    lineTo(points.last().x, points.last().y)
}

private fun number(value: Float) = plainText((value * 10).roundToInt() / 10.0)

/** The lines as an SVG of 600 by 200, or null when there are none. */
internal fun signatureSvg(lines: List<List<Offset>>): String? {
    if (lines.isEmpty()) return null
    val paths = lines.joinToString("") { points ->
        val first = "M${number(points[0].x)} ${number(points[0].y)}"
        val rest = if (points.size == 1) {
            "h.1"
        } else {
            (1 until points.lastIndex).joinToString("") { i ->
                val middle = (points[i] + points[i + 1]) / 2f
                "Q${number(points[i].x)} ${number(points[i].y)} ${number(middle.x)} ${number(middle.y)}"
            } + "L${number(points.last().x)} ${number(points.last().y)}"
        }
        "<path d=\"$first$rest\"/>"
    }
    return "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 600 200\"><g fill=\"none\" stroke=\"#000\" stroke-width=\"3\" " +
        "stroke-linecap=\"round\" stroke-linejoin=\"round\">$paths</g></svg>"
}

private fun typedSvg(name: String): String? {
    val text = name.trim()
    if (text.isEmpty()) return null
    val safe = text.replace(Regex("[&<>\"']")) { "&#${it.value[0].code};" }
    return "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 600 200\"><text x=\"300\" y=\"115\" text-anchor=\"middle\" " +
        "dominant-baseline=\"middle\" font-size=\"${number(minOf(72f, 1000f / text.length))}\" font-family=\"cursive\">$safe</text></svg>"
}

/**
 * A place to sign with a finger or a pen. People who can't draw switch to Type and write their name.
 *
 * @param onSignatureChange gets the signature as an SVG, or null once it is empty.
 */
@Composable
public fun LiteSignaturePad(onSignatureChange: (svg: String?) -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true) {
    val labels = LocalLiteInputLabels.current
    val colors = LiteTheme.colors
    var typing by rememberSaveable { mutableStateOf(false) }
    var name by rememberSaveable { mutableStateOf("") }
    var lines by remember { mutableStateOf(emptyList<List<Offset>>()) }
    val send by rememberUpdatedState(onSignatureChange)
    fun replace(next: List<List<Offset>>) {
        lines = next
        send(signatureSvg(next))
    }
    val empty = if (typing) name.isBlank() else lines.isEmpty()
    Column(modifier.fillMaxWidth().alpha(if (enabled) 1f else 0.5f), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            LiteSegmentedButtons(
                listOf(labels.draw, labels.type), if (typing) 1 else 0,
                {
                    typing = it == 1
                    send(if (typing) typedSvg(name) else signatureSvg(lines))
                },
                Modifier.width(184.dp), enabled,
            )
            Spacer(Modifier.weight(1f))
            if (!typing) IconAction(InputIcons.Undo, labels.undo, enabled = enabled && !empty) { replace(lines.dropLast(1)) }
            LiteButton(
                {
                    if (typing) {
                        name = ""
                        send(null)
                    } else {
                        replace(emptyList())
                    }
                },
                variant = LiteButtonVariant.Text, enabled = enabled && !empty,
            ) { Text(labels.clear) }
        }
        val shape = RoundedCornerShape(LitePlatform.RadiusCard)
        BoxWithConstraints(Modifier.fillMaxWidth().aspectRatio(PadWidth / PadHeight).clip(shape).background(colors.bg).border(LiteBorder.Default, colors.lineStrong, shape)) {
            Box(Modifier.align(Alignment.BottomCenter).padding(horizontal = LiteSpace.S6).padding(bottom = maxHeight * 0.22f).fillMaxWidth().height(LiteBorder.Default).background(colors.lineStrong))
            if (typing) {
                val size = with(LocalDensity.current) { (minOf(72f, 1000f / maxOf(name.length, 1)) / PadWidth * maxWidth.toPx()).toSp() }
                BasicTextField(
                    name,
                    {
                        name = it.take(60)
                        send(typedSvg(name))
                    },
                    Modifier.align(Alignment.Center).fillMaxWidth().padding(horizontal = LiteSpace.S6).semantics { contentDescription = labels.fullName },
                    enabled = enabled,
                    textStyle = if (name.isEmpty()) {
                        MaterialTheme.typography.bodyLarge.copy(color = colors.fg, textAlign = TextAlign.Center)
                    } else {
                        TextStyle(color = colors.fg, fontFamily = FontFamily.Cursive, fontSize = size, textAlign = TextAlign.Center)
                    },
                    cursorBrush = SolidColor(colors.link),
                    keyboardOptions = KeyboardOptions(KeyboardCapitalization.Words, autoCorrectEnabled = false, imeAction = ImeAction.Done),
                    singleLine = true,
                    decorationBox = { field ->
                        Box(contentAlignment = Alignment.Center) {
                            if (name.isEmpty()) Text(labels.fullName, Modifier.hidden(), colors.fgSubtle, style = MaterialTheme.typography.bodyLarge)
                            field()
                        }
                    },
                )
            } else {
                if (empty) {
                    Body(labels.signHere, Modifier.align(Alignment.BottomStart).padding(start = LiteSpace.S6, bottom = maxHeight * 0.22f + LiteSpace.S1).hidden(), colors.fgMuted)
                }
                val drawing = if (!enabled) {
                    Modifier
                } else {
                    Modifier.pointerInput(Unit) {
                        awaitEachGesture {
                            val scale = PadWidth / size.width
                            val down = awaitFirstDown()
                            down.consume()
                            var line = listOf(down.position * scale)
                            val before = lines
                            lines = before + listOf(line)
                            drag(down.id) {
                                it.consume()
                                val point = it.position * scale
                                // Points closer than this only make the line shake.
                                if ((point - line.last()).getDistance() >= 3f) {
                                    line = line + point
                                    lines = before + listOf(line)
                                }
                            }
                            send(signatureSvg(lines))
                        }
                    }
                }
                Canvas(Modifier.fillMaxSize().semantics { contentDescription = if (empty) labels.signature else labels.signed }.then(drawing)) {
                    val scale = size.width / PadWidth
                    lines.forEach { drawPath(it.toPath(scale), colors.fg, style = Stroke(3f * scale, cap = StrokeCap.Round, join = StrokeJoin.Round)) }
                }
            }
        }
    }
}

/**
 * Big number keys for a PIN or an amount.
 *
 * @param length digits in a code. Shows a dot for each one and stops there. Without it, any number can be typed.
 * @param onComplete gets the code when its last digit is in.
 * @param isError the code was wrong: the dots turn red and shake. Empty [value] to try again.
 * @param decimal adds a decimal point in the free corner, for amounts.
 * @param extraKey your own key in the free corner, such as a fingerprint button.
 */
@Composable
public fun LiteKeypad(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    length: Int? = null,
    onComplete: (String) -> Unit = {},
    isError: Boolean = false,
    decimal: Boolean = false,
    enabled: Boolean = true,
    extraKey: (@Composable () -> Unit)? = null,
) {
    val labels = LocalLiteInputLabels.current
    val colors = LiteTheme.colors
    val shake = remember { Animatable(0f) }
    LaunchedEffect(isError) {
        if (isError) for (x in listOf(-8f, 8f, -6f, 6f, -3f, 0f)) shake.animateTo(x, tween(LitePlatform.MotionFast / 2))
    }
    fun add(key: String) {
        if (length != null && value.length >= length || key == "." && (value.isEmpty() || '.' in value)) return
        // An amount has no zeros in front; a code can.
        val next = if (length == null && value == "0" && key != ".") key else value + key
        onValueChange(next)
        if (next.length == length) onComplete(next)
    }
    Column(modifier.widthIn(max = 320.dp), Arrangement.spacedBy(LiteSpace.S5), Alignment.CenterHorizontally) {
        if (length != null) {
            Row(
                Modifier.height(LiteSpace.S4).graphicsLayer { translationX = shake.value.dp.toPx() }.clearAndSetSemantics {
                    contentDescription = labels.digitsEntered(value.length, length)
                    liveRegion = LiveRegionMode.Polite
                },
                horizontalArrangement = Arrangement.spacedBy(14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                repeat(length) { i ->
                    val on = i < value.length
                    val tone = if (isError) colors.danger else if (on) colors.primary else colors.lineStrong
                    val scale by animateFloatAsState(if (on) 1.1f else 1f, spring(LiteSpring.SnappyDampingRatio, LiteSpring.SnappyStiffness), label = "dot")
                    Box(
                        Modifier.size(14.dp).graphicsLayer { scaleX = scale; scaleY = scale }.border(LiteBorder.Strong, tone, CircleShape)
                            .background(if (on) tone else Color.Transparent, CircleShape),
                    )
                }
            }
        }
        val rows = listOf(listOf("1", "2", "3"), listOf("4", "5", "6"), listOf("7", "8", "9"), listOf(null, "0", "<"))
        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            rows.forEach { keys ->
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                    keys.forEach { key ->
                        val place = Modifier.weight(1f).height(60.dp)
                        when {
                            key == "<" -> Key(place, enabled && value.isNotEmpty(), { onValueChange(value.dropLast(1)) }) {
                                Icon(InputIcons.Backspace, labels.delete, Modifier.size(LitePlatform.IconNav), if (enabled && value.isNotEmpty()) colors.fg else colors.fgSubtle)
                            }
                            key != null -> Key(place, enabled, { add(key) }) { Digit(key, enabled) }
                            decimal -> Key(place.semantics { contentDescription = labels.decimalPoint }, enabled, { add(".") }) {
                                Digit(DecimalFormatSymbols.getInstance(locale()).decimalSeparator.toString(), enabled, Modifier.hidden())
                            }
                            else -> Box(place, Alignment.Center) { extraKey?.invoke() }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Key(modifier: Modifier, enabled: Boolean, onClick: () -> Unit, content: @Composable () -> Unit) {
    Box(modifier.clip(CircleShape).clickable(enabled = enabled, role = Role.Button, onClick = onClick), Alignment.Center) { content() }
}

@Composable
private fun Digit(text: String, enabled: Boolean, modifier: Modifier = Modifier) {
    Text(text, modifier, if (enabled) LiteTheme.colors.fg else LiteTheme.colors.fgSubtle, style = MaterialTheme.typography.headlineMedium)
}

/** One row of a tree. One with [children] is a branch that opens. */
@Immutable
public data class LiteTreeItem(
    public val id: String,
    public val label: String,
    public val details: String? = null,
    public val children: List<LiteTreeItem> = emptyList(),
    public val enabled: Boolean = true,
) {
    internal val ends: List<LiteTreeItem> get() = if (children.isEmpty()) listOf(this) else children.flatMap { it.ends }
    internal val free: List<String> get() = if (!enabled) emptyList() else if (children.isEmpty()) listOf(id) else children.flatMap { it.free }
}

/**
 * Checkboxes in branches. Checking a branch checks everything in it, and a branch with only some of its items on shows a dash.
 *
 * @param checked the ids of the checked items at the ends of the branches. A branch follows from what is in it.
 * @param initiallyOpen the ids of the branches that start open.
 */
@Composable
public fun LiteCheckboxTree(
    items: List<LiteTreeItem>,
    checked: Set<String>,
    onCheckedChange: (Set<String>) -> Unit,
    modifier: Modifier = Modifier,
    initiallyOpen: Set<String> = emptySet(),
) {
    var open by remember { mutableStateOf(initiallyOpen) }
    Column(modifier.fillMaxWidth()) {
        items.forEach { TreeBranch(it, 0, checked, open, onCheckedChange) { id -> open = if (id in open) open - id else open + id } }
    }
}

@Composable
private fun TreeBranch(item: LiteTreeItem, level: Int, checked: Set<String>, open: Set<String>, onChange: (Set<String>) -> Unit, onOpen: (String) -> Unit) {
    val labels = LocalLiteInputLabels.current
    val colors = LiteTheme.colors
    val isOpen = item.id in open
    val ends = item.ends.map { it.id }
    val on = ends.count { it in checked }
    val state = if (on == 0) ToggleableState.Off else if (on == ends.size) ToggleableState.On else ToggleableState.Indeterminate
    val enabled = item.free.isNotEmpty()
    Row(Modifier.padding(start = LiteSpace.S6 * level), verticalAlignment = Alignment.CenterVertically) {
        if (item.children.isEmpty()) {
            Spacer(Modifier.width(LiteSpace.S10))
        } else {
            val turn by animateFloatAsState(if (isOpen) 90f else 0f, tween(LitePlatform.MotionSlow), label = "chevron")
            LiteIconButton({ onOpen(item.id) }, Modifier.size(LiteSpace.S10)) {
                Icon(ChatIcons.ChevronRight, (if (isOpen) labels.close else labels.open)(item.label), Modifier.size(LitePlatform.IconInline).graphicsLayer { rotationZ = turn }, colors.fgMuted)
            }
        }
        LiteTriStateCheckbox(
            state,
            { onChange(if (item.free.all { it in checked }) checked - item.free.toSet() else checked + item.free) },
            item.label, Modifier.weight(1f), enabled,
        )
        if (item.details != null) Small(item.details, Modifier.padding(start = LiteSpace.S2))
    }
    AnimatedVisibility(isOpen && item.children.isNotEmpty()) {
        Column { item.children.forEach { TreeBranch(it, level + 1, checked, open, onChange, onOpen) } }
    }
}

/** Something to move between the lists of [LiteTransferList]. */
@Immutable
public data class LiteTransferItem(public val id: String, public val label: String, public val details: String? = null, public val enabled: Boolean = true)

/**
 * Two lists: what there is and what was chosen. They stand side by side on wide screens and above each other on a phone. Check
 * items and move them with the buttons between the lists.
 *
 * @param chosen the ids in the second list, in their order.
 */
@Composable
public fun LiteTransferList(
    items: List<LiteTransferItem>,
    chosen: List<String>,
    onChosenChange: (List<String>) -> Unit,
    modifier: Modifier = Modifier,
    availableTitle: String = LocalLiteInputLabels.current.available,
    chosenTitle: String = LocalLiteInputLabels.current.chosen,
    searchable: Boolean = true,
) {
    val labels = LocalLiteInputLabels.current
    var picked by remember { mutableStateOf(emptySet<String>()) }
    val right = chosen.mapNotNull { id -> items.firstOrNull { it.id == id } }
    val left = items.filter { it.id !in chosen }
    fun move(ids: List<String>, add: Boolean) {
        onChosenChange(if (add) chosen + ids else chosen - ids.toSet())
        picked = picked - ids.toSet()
    }
    fun free(list: List<LiteTransferItem>) = list.filter { it.enabled }.map { it.id }
    fun pickedIn(list: List<LiteTransferItem>) = list.filter { it.id in picked }.map { it.id }
    BoxWithConstraints(modifier.fillMaxWidth()) {
        val wide = maxWidth >= 480.dp
        val turn = if (wide) 0f else 90f
        val actions: @Composable () -> Unit = {
            MoveButton(InputIcons.ChevronsRight, labels.moveAll(chosenTitle), turn, free(left)) { move(it, true) }
            MoveButton(ChatIcons.ChevronRight, labels.moveSelected(chosenTitle), turn, pickedIn(left)) { move(it, true) }
            MoveButton(ChatIcons.ChevronLeft, labels.moveSelected(availableTitle), turn, pickedIn(right)) { move(it, false) }
            MoveButton(InputIcons.ChevronsLeft, labels.moveAll(availableTitle), turn, free(right)) { move(it, false) }
        }
        val pane: @Composable (String, List<LiteTransferItem>, Modifier) -> Unit = { title, list, place ->
            TransferPane(title, list, picked, searchable, place) { picked = if (it in picked) picked - it else picked + it }
        }
        if (wide) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                pane(availableTitle, left, Modifier.weight(1f))
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) { actions() }
                pane(chosenTitle, right, Modifier.weight(1f))
            }
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2), horizontalAlignment = Alignment.CenterHorizontally) {
                pane(availableTitle, left, Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) { actions() }
                pane(chosenTitle, right, Modifier.fillMaxWidth())
            }
        }
    }
}

@Composable
private fun MoveButton(icon: ImageVector, label: String, turn: Float, ids: List<String>, onMove: (List<String>) -> Unit) {
    LiteIconButton({ onMove(ids) }, variant = LiteIconButtonVariant.Tonal, enabled = ids.isNotEmpty()) {
        Icon(icon, label, Modifier.size(LitePlatform.IconControl).graphicsLayer { rotationZ = turn })
    }
}

@Composable
private fun TransferPane(title: String, items: List<LiteTransferItem>, picked: Set<String>, search: Boolean, modifier: Modifier, onPick: (String) -> Unit) {
    val labels = LocalLiteInputLabels.current
    var query by remember { mutableStateOf("") }
    val words = searchable(query.trim())
    val rows = items.filter { searchable("${it.label} ${it.details.orEmpty()}").contains(words) }
    ChatCard(modifier) {
        Row(Modifier.padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S3), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
            Title(title, Modifier.weight(1f), lines = 1)
            Small(labels.selectedOf(items.count { it.id in picked }, items.size))
        }
        if (search) LiteSearchInput(query, { query = it }, labels.searchIn(title), Modifier.fillMaxWidth().padding(start = LiteSpace.S3, end = LiteSpace.S3, bottom = LiteSpace.S3))
        Line()
        Box(Modifier.fillMaxWidth().height(208.dp)) {
            if (rows.isEmpty()) Body(if (items.isEmpty()) labels.nothingHere else labels.nothingFound, Modifier.align(Alignment.Center), LiteTheme.colors.fgMuted)
            LazyColumn {
                items(rows, { it.id }) { item ->
                    Row(Modifier.animateItem().padding(horizontal = LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
                        LiteCheckbox(item.id in picked, { onPick(item.id) }, item.label, Modifier.weight(1f), item.enabled)
                        if (item.details != null) Small(item.details)
                    }
                }
            }
        }
    }
}

/**
 * A row of filters over a list. Put [LiteFilterChip]s and [LiteFilterChipMenu]s in [content].
 *
 * @param onClear shows Clear all when set. Set it only while a filter is on.
 * @param scroll keeps the chips in one row that scrolls sideways, instead of going on in the next row.
 */
@Composable
public fun LiteFilterChips(modifier: Modifier = Modifier, onClear: (() -> Unit)? = null, scroll: Boolean = true, content: @Composable () -> Unit) {
    val clear: @Composable () -> Unit = {
        if (onClear != null) LiteButton(onClear, variant = LiteButtonVariant.Text) { Text(LocalLiteInputLabels.current.clearAll) }
    }
    if (scroll) {
        Row(modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
            content()
            clear()
        }
    } else {
        FlowRow(modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S2), itemVerticalAlignment = Alignment.CenterVertically) {
            content()
            clear()
        }
    }
}

/** One filter with several [options] in a menu. The chip shows the option that is on, or how many are. */
@Composable
public fun LiteFilterChipMenu(
    label: String,
    options: List<String>,
    selected: Set<Int>,
    onSelectedChange: (Set<Int>) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    var open by remember { mutableStateOf(false) }
    val on = selected.filter { it in options.indices }.sorted()
    Box(modifier) {
        LiteFilterChip(
            on.isNotEmpty(), { open = true },
            { Text(if (on.isEmpty()) label else "$label: ${if (on.size == 1) options[on[0]] else on.size}") },
            enabled = enabled,
            trailingIcon = { Icon(ChatIcons.ChevronDown, null, Modifier.size(LitePlatform.IconInline)) },
        )
        LiteDropdownMenu(open, { open = false }) {
            options.forEachIndexed { index, option ->
                Box(Modifier.padding(horizontal = LiteSpace.S4)) {
                    // The menu stays open, so people can choose more than one.
                    LiteCheckbox(index in selected, { onSelectedChange(if (it) selected + index else selected - index) }, option, Modifier.widthIn(min = 160.dp))
                }
            }
        }
    }
}

/** An answer of a [LitePoll]. [votes] are those of other people; the vote given here is added to it. */
@Immutable
public data class LitePollOption(public val id: String, public val label: String, public val votes: Int = 0)

/**
 * A question people vote on. After the vote, the answers turn into bars that grow to their share.
 *
 * @param voted the ids this person voted for. An empty set shows the choices.
 * @param multiple lets people choose more than one answer.
 * @param closed voting is over: only the results show.
 * @param note text after the number of votes, such as "2 days left".
 */
@Composable
public fun LitePoll(
    question: String,
    options: List<LitePollOption>,
    voted: Set<String>,
    onVote: (Set<String>) -> Unit,
    modifier: Modifier = Modifier,
    multiple: Boolean = false,
    closed: Boolean = false,
    note: String? = null,
) {
    val labels = LocalLiteInputLabels.current
    var picked by remember(voted) { mutableStateOf(voted) }
    var changing by remember(voted) { mutableStateOf(false) }
    val results = closed || voted.isNotEmpty() && !changing
    val counts = options.map { it.votes + if (it.id in voted) 1 else 0 }
    val total = counts.sum()
    ChatCard(modifier) {
        Column(CardPadding, verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
            Title(question)
            Column(
                Modifier.animateContentSize(tween(LitePlatform.MotionSlow)).then(if (results || multiple) Modifier else Modifier.selectableGroup()),
                verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
            ) {
                options.forEachIndexed { index, option ->
                    if (results) {
                        PollResult(option.label, counts[index], total, counts[index] == counts.max() && total > 0, option.id in voted)
                    } else {
                        PollChoice(option.label, option.id in picked, multiple) {
                            picked = if (!multiple) setOf(option.id) else if (option.id in picked) picked - option.id else picked + option.id
                        }
                    }
                }
            }
            Row(Modifier.heightIn(min = 40.dp), Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically) {
                if (!results) {
                    LiteButton(
                        {
                            onVote(picked)
                            changing = false
                        },
                        enabled = picked.isNotEmpty(),
                    ) { Text(labels.vote) }
                }
                Small(listOfNotNull(if (closed) labels.finalResults else null, labels.votes(total), note).joinToString(" · "), Modifier.weight(1f))
                if (results && !closed) LiteButton({ changing = true }, variant = LiteButtonVariant.Text) { Text(labels.changeVote) }
            }
        }
    }
}

@Composable
private fun PollChoice(label: String, on: Boolean, multiple: Boolean, onClick: () -> Unit) {
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LiteRadius.Md)
    Box(
        Modifier.fillMaxWidth().clip(shape).background(if (on) colors.primarySubtle else colors.bg)
            .border(LiteBorder.Default, if (on) colors.primary else colors.line, shape).padding(horizontal = LiteSpace.S3),
    ) {
        if (multiple) LiteCheckbox(on, { onClick() }, label, Modifier.fillMaxWidth()) else LiteRadioButton(on, onClick, label, Modifier.fillMaxWidth())
    }
}

@Composable
private fun PollResult(label: String, votes: Int, total: Int, most: Boolean, mine: Boolean) {
    val labels = LocalLiteInputLabels.current
    val colors = LiteTheme.colors
    val part = if (total == 0) 0f else votes.toFloat() / total
    val shown = remember { Animatable(0f) }
    LaunchedEffect(part) { shown.animateTo(part, tween(LitePlatform.MotionSlowest)) }
    val percent = "${(part * 100).roundToInt()}%"
    val weight = if (most) FontWeight.Medium else null
    Box(
        Modifier.fillMaxWidth().height(IntrinsicSize.Min).clip(RoundedCornerShape(LiteRadius.Md)).background(colors.surface).clearAndSetSemantics {
            contentDescription = listOfNotNull(label, percent, if (mine) labels.yourVote else null).joinToString(", ")
        },
    ) {
        Box(Modifier.fillMaxHeight().fillMaxWidth(shown.value).background(if (mine) colors.primarySubtle else colors.muted, RoundedCornerShape(LiteRadius.Md)))
        Row(
            Modifier.fillMaxWidth().heightIn(min = 44.dp).padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S2),
            Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically,
        ) {
            Body(label, Modifier.weight(1f, fill = false), weight = weight)
            if (mine) Icon(DataIcons.CheckCircle, null, Modifier.size(LitePlatform.IconInline), colors.link)
            Spacer(Modifier.weight(0.01f))
            Body(percent, color = if (most) colors.fg else colors.fgMuted, weight = weight)
        }
    }
}

/**
 * A main action with a menu of actions close to it. Put a `Text` in [content] and [LiteDropdownMenuItem]s in [menu], which gets
 * a function that closes it.
 *
 * @param menuLabel what the arrow opens, for TalkBack.
 */
@Composable
public fun LiteSplitButton(
    onClick: () -> Unit,
    menu: @Composable ColumnScope.(close: () -> Unit) -> Unit,
    modifier: Modifier = Modifier,
    variant: LiteButtonVariant = LiteButtonVariant.Filled,
    menuLabel: String = LocalLiteInputLabels.current.moreActions,
    enabled: Boolean = true,
    content: @Composable RowScope.() -> Unit,
) {
    val colors = LiteTheme.colors
    val (container, color) = when (variant) {
        LiteButtonVariant.Filled -> colors.primary to colors.primaryFg
        LiteButtonVariant.Tonal -> colors.primarySubtle to colors.link
        LiteButtonVariant.Outlined, LiteButtonVariant.Text -> Color.Transparent to colors.link
    }
    val border = if (variant == LiteButtonVariant.Outlined) BorderStroke(LiteBorder.Default, if (enabled) colors.lineStrong else colors.line) else null
    var open by remember { mutableStateOf(false) }
    val turn by animateFloatAsState(if (open) 180f else 0f, tween(LitePlatform.MotionSlow), label = "arrow")
    val back = if (enabled || container == Color.Transparent) container else colors.muted
    val front = if (enabled) color else colors.fgSubtle
    Row(modifier.height(40.dp), Arrangement.spacedBy(2.dp)) {
        Surface(onClick, Modifier.fillMaxHeight().semantics { role = Role.Button }, enabled, RoundedCornerShape(20.dp, 4.dp, 4.dp, 20.dp), back, front, border = border) {
            ProvideTextStyle(MaterialTheme.typography.labelLarge) {
                Row(Modifier.padding(start = LiteSpace.S6, end = LiteSpace.S4), Arrangement.Center, Alignment.CenterVertically, content)
            }
        }
        Box {
            Surface(
                { open = true }, Modifier.fillMaxHeight().semantics { role = Role.DropdownList }, enabled,
                RoundedCornerShape(4.dp, 20.dp, 20.dp, 4.dp), back, front, border = border,
            ) {
                Box(Modifier.padding(start = LiteSpace.S3, end = 14.dp), Alignment.Center) {
                    Icon(ChatIcons.ChevronDown, menuLabel, Modifier.size(LitePlatform.IconControl).graphicsLayer { rotationZ = turn })
                }
            }
            LiteDropdownMenu(open, { open = false }) { menu { open = false } }
        }
    }
}
