package liteds.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.OffsetMapping
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.input.TransformedText
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import liteds.tokens.LiteBorder
import liteds.tokens.LiteColors
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * Text with headings, lists, links and emphasis. "- " and "## " at the start of a line work while people type.
 *
 * Save [LiteRichText.toHtml] and read it back with [LiteRichText.fromHtml]. Clean the HTML on your server before others see it.
 */
@Composable
public fun LiteRichTextEditor(
    value: LiteRichText,
    onValueChange: (LiteRichText) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String = "",
    enabled: Boolean = true,
) {
    val colors = LiteTheme.colors
    var draft by remember { mutableStateOf(RichDraft.of(value)) }
    var sent by remember { mutableStateOf(value) }
    var field by remember { mutableStateOf(TextFieldValue(draft.text, TextRange(draft.text.length))) }
    // The style chosen in the toolbar for what comes next, until the caret moves.
    var typed by remember { mutableStateOf<LiteTextStyle?>(null) }
    val undo = remember { mutableStateListOf<Pair<RichDraft, TextRange>>() }
    val redo = remember { mutableStateListOf<Pair<RichDraft, TextRange>>() }
    var typing by remember { mutableStateOf(false) }
    // The parent set another text, such as a cleared form.
    if (value != sent) {
        draft = RichDraft.of(value)
        sent = value
        field = TextFieldValue(draft.text, TextRange(draft.text.length))
        undo.clear()
        redo.clear()
    }
    fun show(next: RichDraft, selection: TextRange, composition: TextRange? = null) {
        draft = next
        field = TextFieldValue(next.text, selection, composition)
        sent = next.toRichText()
        onValueChange(sent)
    }
    fun change(next: RichDraft, selection: TextRange, isTyping: Boolean = false, composition: TextRange? = null) {
        // One step of Undo takes back a whole word, not one letter.
        if (!isTyping || !typing) undo += draft to field.selection
        if (undo.size > 100) undo.removeAt(0)
        redo.clear()
        typing = isTyping
        show(next, selection, composition)
    }
    fun back(from: MutableList<Pair<RichDraft, TextRange>>, to: MutableList<Pair<RichDraft, TextRange>>) {
        val (next, selection) = from.removeAt(from.lastIndex)
        to += draft to field.selection
        typing = false
        show(next, selection)
    }
    val from = field.selection.min
    val to = field.selection.max
    val style = typed ?: if (from == to) draft.styleAt(from).copy(link = null) else draft.styles[from]
    val shape = RoundedCornerShape(LitePlatform.RadiusControl)
    var focused by remember { mutableStateOf(false) }
    Column(modifier.fillMaxWidth().alpha(if (enabled) 1f else 0.5f).clip(shape).border(if (focused) LiteBorder.Strong else LiteBorder.Default, if (focused) colors.link else colors.lineStrong, shape)) {
        Tools(
            style, draft.kinds.slice(draft.lineAt(from)..draft.lineAt(to)), if (from == to) draft.styles.getOrNull(from)?.link else draft.styles[from].link, enabled,
            undo.isNotEmpty(), redo.isNotEmpty(),
            onStyle = { next ->
                if (from == to) {
                    typed = next(style)
                } else {
                    val on = next(LiteTextStyle())
                    // When every letter has it already, the button takes it away.
                    val all = draft.styles.subList(from, to).all { it == it.with(on, true) }
                    change(draft.restyled(from, to) { it.with(on, !all) }, field.selection)
                }
            },
            onKind = { change(draft.turned(from, to, it), field.selection) },
            onLink = { link ->
                if (from == to && link != null && draft.styles.getOrNull(from)?.link == null) {
                    // With nothing selected, the address itself becomes the text.
                    val words = link.removePrefix("https://")
                    val next = draft.edited(draft.text.substring(0, from) + words + draft.text.substring(from), from + words.length, LiteTextStyle(link = link))
                    change(next, TextRange(from + words.length))
                } else {
                    var start = from
                    var end = to
                    if (from == to) {
                        val now = draft.styles.getOrNull(from)?.link
                        while (start > 0 && draft.styles[start - 1].link == now) start--
                        while (end < draft.styles.size && draft.styles[end].link == now) end++
                    }
                    change(draft.restyled(start, end) { it.copy(link = link) }, field.selection)
                }
            },
            onUndo = { back(undo, redo) },
            onRedo = { back(redo, undo) },
        )
        Line()
        var layout by remember { mutableStateOf<TextLayoutResult?>(null) }
        val quote = colors.lineStrong
        val look = richLook(draft, colors)
        BasicTextField(
            field,
            { next ->
                if (next.text == field.text) {
                    if (next.selection != field.selection) {
                        typed = null
                        typing = false
                    }
                    field = next
                } else {
                    val edited = draft.edited(next.text, next.selection.end, typed ?: draft.styleAt(from).copy(link = null))
                    val turned = if (edited.text.length > draft.text.length) edited.shortcut(next.selection.end) else null
                    when {
                        turned != null -> change(turned, TextRange(next.selection.end - (edited.text.length - turned.text.length)))
                        edited.text != next.text -> change(edited, field.selection)
                        else -> change(edited, next.selection, !next.text.endsWith(' ') && next.text.length == draft.text.length + 1, next.composition)
                    }
                }
            },
            Modifier
                .fillMaxWidth()
                .onFocusChanged { focused = it.isFocused }
                .semantics { contentDescription = label }
                .padding(LiteSpace.S4)
                .heightIn(min = 112.dp)
                .drawBehind {
                    // The bar in front of a quote. The text of the layout can be older than the draft for one frame.
                    val result = layout ?: return@drawBehind
                    var at = 0
                    draft.text.split('\n').forEachIndexed { line, words ->
                        val start = look.shown(at).coerceAtMost(result.layoutInput.text.length)
                        val end = look.shown(at + words.length).coerceAtMost(result.layoutInput.text.length)
                        if (draft.kinds[line] == LiteTextBlockKind.Quote) {
                            val top = result.getLineTop(result.getLineForOffset(start))
                            val bottom = result.getLineBottom(result.getLineForOffset(end))
                            drawRect(quote, Offset(0f, top), Size(2.dp.toPx(), bottom - top))
                        }
                        at += words.length + 1
                    }
                },
            enabled = enabled,
            textStyle = MaterialTheme.typography.bodyLarge.copy(color = colors.fg, lineHeight = 1.5.em),
            cursorBrush = SolidColor(colors.link),
            visualTransformation = { TransformedText(look.text, look) },
            keyboardOptions = KeyboardOptions(KeyboardCapitalization.Sentences),
            onTextLayout = { layout = it },
            decorationBox = { text ->
                Box {
                    if (draft.toRichText().isEmpty) Text(placeholder, Modifier.hidden(), colors.fgSubtle, style = MaterialTheme.typography.bodyLarge)
                    text()
                }
            },
        )
    }
}

/** Adds what is on in [other] to this style, or takes it away. */
private fun LiteTextStyle.with(other: LiteTextStyle, on: Boolean): LiteTextStyle = copy(
    bold = if (other.bold) on else bold,
    italic = if (other.italic) on else italic,
    underline = if (other.underline) on else underline,
    strikethrough = if (other.strikethrough) on else strikethrough,
    code = if (other.code) on else code,
)

/** The draft as it shows: with its styles, and a dot, a number or a space in front of the lines that need one. */
private class RichLook(val text: AnnotatedString, private val places: IntArray) : OffsetMapping {
    fun shown(offset: Int): Int = places[offset.coerceIn(0, places.lastIndex)]

    override fun originalToTransformed(offset: Int): Int = shown(offset)

    override fun transformedToOriginal(offset: Int): Int = places.indexOfLast { it <= offset }.coerceAtLeast(0)
}

private fun richLook(draft: RichDraft, colors: LiteColors): RichLook {
    val places = IntArray(draft.text.length + 1)
    var number = 0
    var at = 0
    val text = buildAnnotatedString {
        draft.text.split('\n').forEachIndexed { line, words ->
            val kind = draft.kinds[line]
            number = if (kind == LiteTextBlockKind.Numbers) number + 1 else 0
            val mark = when (kind) {
                LiteTextBlockKind.Bullets -> "•\u2002"
                LiteTextBlockKind.Numbers -> "$number.\u2002"
                LiteTextBlockKind.Quote -> "\u2002"
                else -> ""
            }
            val whole = when (kind) {
                LiteTextBlockKind.Heading -> SpanStyle(fontSize = 1.375.em, fontWeight = FontWeight.SemiBold)
                LiteTextBlockKind.Subheading -> SpanStyle(fontSize = 1.125.em, fontWeight = FontWeight.SemiBold)
                LiteTextBlockKind.Quote -> SpanStyle(color = colors.fgMuted)
                else -> SpanStyle()
            }
            withStyle(whole) {
                withStyle(SpanStyle(color = colors.fgMuted)) { append(mark) }
                words.forEach { char ->
                    val style = draft.styles[at]
                    places[at++] = length
                    withStyle(style.span(colors)) { append(char) }
                }
                places[at] = length
                if (at < draft.text.length) {
                    append('\n')
                    at++
                }
            }
        }
    }
    return RichLook(text, places)
}

private fun LiteTextStyle.span(colors: LiteColors) = SpanStyle(
    color = if (link != null) colors.link else Color.Unspecified,
    fontWeight = if (bold) FontWeight.SemiBold else null,
    fontStyle = if (italic) FontStyle.Italic else null,
    fontFamily = if (code) FontFamily.Monospace else null,
    background = if (code) colors.muted else Color.Unspecified,
    textDecoration = listOfNotNull(
        if (underline || link != null) TextDecoration.Underline else null, if (strikethrough) TextDecoration.LineThrough else null,
    ).takeIf { it.isNotEmpty() }?.let(TextDecoration::combine),
)

@Composable
private fun Tools(
    style: LiteTextStyle,
    kinds: List<LiteTextBlockKind>,
    link: String?,
    enabled: Boolean,
    canUndo: Boolean,
    canRedo: Boolean,
    onStyle: ((LiteTextStyle) -> LiteTextStyle) -> Unit,
    onKind: (LiteTextBlockKind) -> Unit,
    onLink: (String?) -> Unit,
    onUndo: () -> Unit,
    onRedo: () -> Unit,
) {
    val labels = LocalLiteInputLabels.current
    var asking by remember { mutableStateOf(false) }
    val gap: @Composable () -> Unit = { Box(Modifier.padding(horizontal = LiteSpace.S1).size(LiteBorder.Default, LiteSpace.S6).background(LiteTheme.colors.line)) }
    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = LiteSpace.S1), verticalAlignment = Alignment.CenterVertically) {
        val kind: @Composable (LiteTextBlockKind, ImageVector, String) -> Unit = { which, icon, label ->
            Tool(icon, label, kinds.all { it == which }, enabled) { onKind(which) }
        }
        kind(LiteTextBlockKind.Heading, InputIcons.Heading, labels.heading)
        kind(LiteTextBlockKind.Subheading, InputIcons.Subheading, labels.subheading)
        gap()
        Tool(InputIcons.Bold, labels.bold, style.bold, enabled) { onStyle { it.copy(bold = !it.bold) } }
        Tool(InputIcons.Italic, labels.italic, style.italic, enabled) { onStyle { it.copy(italic = !it.italic) } }
        Tool(InputIcons.Underline, labels.underline, style.underline, enabled) { onStyle { it.copy(underline = !it.underline) } }
        Tool(InputIcons.Strike, labels.strikethrough, style.strikethrough, enabled) { onStyle { it.copy(strikethrough = !it.strikethrough) } }
        gap()
        kind(LiteTextBlockKind.Bullets, InputIcons.Bullets, labels.bulletedList)
        kind(LiteTextBlockKind.Numbers, InputIcons.Numbers, labels.numberedList)
        kind(LiteTextBlockKind.Quote, InputIcons.Quote, labels.quote)
        Tool(AgentIcons.Code, labels.code, style.code, enabled) { onStyle { it.copy(code = !it.code) } }
        Tool(InputIcons.Link, labels.link, link != null, enabled) { asking = true }
        gap()
        IconAction(InputIcons.Undo, labels.undo, enabled = enabled && canUndo, onClick = onUndo)
        IconAction(InputIcons.Redo, labels.redo, enabled = enabled && canRedo, onClick = onRedo)
    }
    if (asking) {
        var address by remember { mutableStateOf(link.orEmpty()) }
        LiteAlertDialog(
            { asking = false },
            confirmButton = {
                LiteButton(
                    {
                        onLink(safeLink(address))
                        asking = false
                    },
                    variant = LiteButtonVariant.Text, enabled = safeLink(address) != null,
                ) { Text(labels.apply) }
            },
            dismissButton = {
                LiteButton(
                    {
                        if (link != null) onLink(null)
                        asking = false
                    },
                    variant = LiteButtonVariant.Text, destructive = link != null,
                ) { Text(if (link != null) labels.removeLink else labels.cancel) }
            },
            title = { Text(labels.link) },
            text = {
                LiteTextField(
                    address, { address = it }, Modifier.fillMaxWidth(),
                    label = { Text(labels.webAddress) }, placeholder = { Text("https://") }, singleLine = true,
                    keyboardOptions = KeyboardOptions(KeyboardCapitalization.None, autoCorrectEnabled = false, KeyboardType.Uri, ImeAction.Done),
                )
            },
        )
    }
}

@Composable
private fun Tool(icon: ImageVector, label: String, on: Boolean, enabled: Boolean, onClick: () -> Unit) {
    val colors = LiteTheme.colors
    Box(
        Modifier
            .size(44.dp)
            .padding(2.dp)
            .clip(RoundedCornerShape(LiteRadius.Md))
            .background(if (on) colors.primarySubtle else Color.Transparent)
            .toggleable(on, enabled = enabled, role = Role.Checkbox) { onClick() },
        Alignment.Center,
    ) { Icon(icon, label, Modifier.size(LitePlatform.IconControl), if (on) colors.link else if (enabled) colors.fgMuted else colors.fgSubtle) }
}
