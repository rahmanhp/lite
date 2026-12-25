package liteds.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.input.OffsetMapping
import androidx.compose.ui.text.input.TransformedText
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.PopupProperties
import java.math.BigDecimal
import java.text.Normalizer
import java.util.Locale
import kotlinx.coroutines.flow.filter
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * The words the input components say by themselves. Give your own once, around them, for another language or tone:
 * `CompositionLocalProvider(LocalLiteInputLabels provides LiteInputLabels(clearAll = "Hapus semua")) { … }`. Words they share
 * with the chat, such as Copy, come from [LiteChatLabels].
 */
@Immutable
public class LiteInputLabels(
    public val decrease: String = "Decrease",
    public val increase: String = "Increase",
    public val showPassword: String = "Show password",
    public val hidePassword: String = "Hide password",
    public val strength: String = "Password strength",
    public val strengthLevels: List<String> = listOf("Too weak", "Weak", "Good", "Strong"),
    public val met: String = "Met",
    public val notMet: String = "Not met",
    public val search: String = "Search",
    public val clearSearch: String = "Clear search",
    public val searching: String = "Searching",
    public val alreadyThere: (tag: String) -> String = { "$it is already there" },
    public val country: String = "Country",
    public val chooseCountry: String = "Choose a country",
    public val searchCountries: String = "Search countries",
    public val noCountry: String = "No country found",
    public val noPeople: String = "No one found",
    public val chooseTime: String = "Choose a time",
    public val showClock: String = "Show the clock",
    public val typeTime: String = "Type the time",
    public val confirm: String = "OK",
    public val cancel: String = "Cancel",
    public val colorArea: String = "Saturation and brightness",
    public val saturationAndBrightness: (saturation: Int, brightness: Int) -> String = { saturation, brightness ->
        "Saturation $saturation%, brightness $brightness%"
    },
    public val brighter: String = "Brighter",
    public val darker: String = "Darker",
    public val hue: String = "Hue",
    public val opacity: String = "Opacity",
    public val colorCode: String = "Color code",
    public val searchEmoji: String = "Search emoji",
    public val emojiResults: String = "Results",
    public val noEmoji: String = "No emoji found",
    public val rating: (value: String, max: Int) -> String = { value, max -> "$value out of $max" },
    public val edit: (name: String) -> String = { "Edit $it" },
    public val save: String = "Save",
    public val saving: String = "Saving",
    public val notSaved: String = "Your change was not saved. Try again.",
    public val show: String = "Show",
    public val hide: String = "Hide",
    public val draw: String = "Draw",
    public val type: String = "Type",
    public val signHere: String = "Sign here",
    public val fullName: String = "Your full name",
    public val signature: String = "Signature",
    public val signed: String = "Signature, signed",
    public val undo: String = "Undo",
    public val redo: String = "Redo",
    public val clear: String = "Clear",
    public val delete: String = "Delete",
    public val decimalPoint: String = "Decimal point",
    public val digitsEntered: (count: Int, length: Int) -> String = { count, length -> "$count of $length digits entered" },
    public val open: (name: String) -> String = { "Open $it" },
    public val close: (name: String) -> String = { "Close $it" },
    public val available: String = "Available",
    public val chosen: String = "Chosen",
    public val searchIn: (list: String) -> String = { "Search $it" },
    public val nothingHere: String = "Nothing here",
    public val nothingFound: String = "Nothing found",
    public val selectedOf: (selected: Int, total: Int) -> String = { selected, total -> "$selected of $total" },
    public val moveSelected: (list: String) -> String = { "Move selected to $it" },
    public val moveAll: (list: String) -> String = { "Move all to $it" },
    public val clearAll: String = "Clear all",
    public val vote: String = "Vote",
    public val changeVote: String = "Change vote",
    public val votes: (count: Int) -> String = { if (it == 1) "1 vote" else "$it votes" },
    public val yourVote: String = "Your vote",
    public val finalResults: String = "Final results",
    public val moreActions: String = "More actions",
    public val heading: String = "Heading",
    public val subheading: String = "Subheading",
    public val bold: String = "Bold",
    public val italic: String = "Italic",
    public val underline: String = "Underline",
    public val strikethrough: String = "Strikethrough",
    public val bulletedList: String = "Bulleted list",
    public val numberedList: String = "Numbered list",
    public val quote: String = "Quote",
    public val code: String = "Code",
    public val link: String = "Link",
    public val webAddress: String = "Web address",
    public val apply: String = "Apply",
    public val removeLink: String = "Remove link",
)

/** The [LiteInputLabels] in use, in English unless you provide your own. */
public val LocalLiteInputLabels: ProvidableCompositionLocal<LiteInputLabels> = staticCompositionLocalOf { LiteInputLabels() }

/** The space Material leaves over an outlined field for the label on its edge. */
internal val LabelSpace = 8.dp

/** The box of an outlined text field, with [content] that is more than text in it: tags, a flag, a time. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun FieldFrame(
    label: String,
    filled: Boolean,
    interactionSource: MutableInteractionSource,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    supportingText: String? = null,
    leading: (@Composable () -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
    padding: PaddingValues = OutlinedTextFieldDefaults.contentPadding(),
    content: @Composable () -> Unit,
) {
    val colors = outlinedColors()
    Box(modifier.padding(top = LabelSpace), propagateMinConstraints = true) {
        OutlinedTextFieldDefaults.DecorationBox(
            value = if (filled) " " else "",
            innerTextField = content,
            enabled = enabled,
            singleLine = false,
            visualTransformation = VisualTransformation.None,
            interactionSource = interactionSource,
            isError = isError,
            label = { Text(label) },
            placeholder = placeholder?.let { { Text(it) } },
            leadingIcon = leading,
            trailingIcon = trailing,
            supportingText = supportingText?.let { { Text(it) } },
            colors = colors,
            contentPadding = padding,
            container = {
                OutlinedTextFieldDefaults.Container(
                    enabled = enabled,
                    isError = isError,
                    interactionSource = interactionSource,
                    colors = colors,
                    shape = RoundedCornerShape(LitePlatform.RadiusControl),
                )
            },
        )
    }
}

/** A field people press to choose a value somewhere else, such as in a sheet or a dialog. Reads as one button. */
@Composable
internal fun PickerField(
    label: String,
    text: String?,
    onClick: () -> Unit,
    icon: ImageVector,
    modifier: Modifier = Modifier,
    leading: (@Composable () -> Unit)? = null,
    supportingText: String? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
) {
    val source = remember { MutableInteractionSource() }
    FieldFrame(
        label, text != null, source,
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(LitePlatform.RadiusControl))
            .clickable(source, indication = null, enabled = enabled, role = Role.DropdownList, onClick = onClick),
        supportingText = supportingText, leading = leading, isError = isError, enabled = enabled,
        trailing = { Icon(icon, null, Modifier.size(LitePlatform.IconControl)) },
    ) {
        Text(
            text.orEmpty(), color = if (enabled) LiteTheme.colors.fg else LiteTheme.colors.fgSubtle,
            maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.bodyLarge,
        )
    }
}

/** One value inside a field, with a button to remove it. */
@Composable
internal fun Tag(
    text: String,
    modifier: Modifier = Modifier,
    leading: (@Composable () -> Unit)? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
    onRemove: () -> Unit,
) {
    val colors = LiteTheme.colors
    val color = if (isError) colors.danger else if (enabled) colors.fg else colors.fgMuted
    Row(
        modifier.height(32.dp).clip(RoundedCornerShape(LiteRadius.Sm)).background(if (isError) colors.dangerSubtle else colors.muted),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (leading != null) Box(Modifier.padding(start = LiteSpace.S1)) { leading() }
        Text(
            text, Modifier.padding(start = LiteSpace.S2, end = if (enabled) 0.dp else LiteSpace.S2).weight(1f, fill = false),
            color, maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.bodyMedium,
        )
        if (enabled) {
            Box(Modifier.size(32.dp).clickable(role = Role.Button, onClick = onRemove), Alignment.Center) {
                Icon(ChatIcons.Cancel, LocalLiteChatLabels.current.remove(text), Modifier.size(LitePlatform.IconInline), color.copy(alpha = 0.7f))
            }
        }
    }
}

/** The bare text field inside a [FieldFrame], next to its tags. */
@Composable
internal fun InnerField(
    value: String,
    onValueChange: (String) -> Unit,
    interactionSource: MutableInteractionSource,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    keyboardActions: KeyboardActions = KeyboardActions.Default,
) {
    BasicTextField(
        value, onValueChange, modifier.heightIn(min = 32.dp).wrapContentHeight(),
        enabled = enabled,
        textStyle = MaterialTheme.typography.bodyLarge.copy(color = if (enabled) LiteTheme.colors.fg else LiteTheme.colors.fgSubtle),
        cursorBrush = SolidColor(LiteTheme.colors.link),
        keyboardOptions = keyboardOptions,
        keyboardActions = keyboardActions,
        interactionSource = interactionSource,
        singleLine = true,
    )
}

/** Backspace in the empty field takes the last tag away. */
internal fun Modifier.removesLast(text: String, remove: () -> Unit): Modifier = onPreviewKeyEvent {
    val hit = text.isEmpty() && it.key == Key.Backspace && it.type == KeyEventType.KeyDown
    if (hit) remove()
    hit
}

/** Suggestions under a field. The field keeps the focus, so people can go on typing. */
@Composable
internal fun Suggested(open: Boolean, onDismiss: () -> Unit, content: @Composable ColumnScope.() -> Unit) {
    DropdownMenu(
        open, onDismiss, Modifier.heightIn(max = 280.dp).widthIn(min = 240.dp),
        properties = PopupProperties(focusable = false),
        shape = RoundedCornerShape(LiteRadius.Sm),
        containerColor = LiteTheme.colors.bg,
        border = BorderStroke(LiteBorder.Default, LiteTheme.colors.line),
        content = content,
    )
}

/** Somebody in a list to choose from. */
@Composable
internal fun PersonItem(person: LitePerson, chosen: Boolean, onClick: () -> Unit) {
    LiteDropdownMenuItem(
        { NameAndDetails(person.name, person.details, nameLines = 1) }, onClick,
        Modifier.semantics { selected = chosen },
        leadingIcon = { PersonMark(person, 32.dp) },
        trailingIcon = if (chosen) ({ Icon(CheckIcon, null, Modifier.size(LitePlatform.IconControl), LiteTheme.colors.link) }) else null,
    )
}

/** 2.0 as "2", 2.5 as "2.5". */
internal fun plainText(value: Double): String =
    if (value.isInfinite() || value.isNaN()) "" else BigDecimal.valueOf(value).stripTrailingZeros().let { if (it.signum() == 0) BigDecimal.ZERO else it }.toPlainString()

/**
 * Text shown with something between its characters, such as "81234567" as "812 3456 7". [show] gives the text to show and
 * where each typed character is in it.
 */
internal class Spaced(private val show: (String) -> Pair<String, IntArray>) : VisualTransformation {
    override fun filter(text: AnnotatedString): TransformedText {
        val (shown, places) = show(text.text)
        return TransformedText(
            AnnotatedString(shown),
            object : OffsetMapping {
                override fun originalToTransformed(offset: Int): Int = if (offset == 0) 0 else places[offset - 1] + 1

                override fun transformedToOriginal(offset: Int): Int = places.count { it < offset }
            },
        )
    }
}

/** Lower case and without accents, so "sao" finds "São Tomé". */
internal fun searchable(text: String): String =
    Normalizer.normalize(text, Normalizer.Form.NFD).replace(Regex("\\p{M}+"), "").lowercase(Locale.ROOT)
