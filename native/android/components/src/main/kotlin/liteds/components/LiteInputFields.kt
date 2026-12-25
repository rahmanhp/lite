package liteds.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.ProvideTextStyle
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.key.key
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.OffsetMapping
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.input.TransformedText
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import java.math.BigDecimal
import java.math.RoundingMode
import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.text.NumberFormat
import java.util.Currency
import java.util.Locale
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.filter
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * A number with buttons to change it one [step] at a time. Hold a button to keep going. The number is kept between [min] and
 * [max] when the field loses focus, and is null while the field is empty.
 *
 * @param suffix a unit after the number, such as "kg".
 */
@Composable
public fun LiteNumberInput(
    value: Double?,
    onValueChange: (Double?) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    min: Double = Double.NEGATIVE_INFINITY,
    max: Double = Double.POSITIVE_INFINITY,
    step: Double = 1.0,
    suffix: String? = null,
    supportingText: String? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
) {
    val labels = LocalLiteInputLabels.current
    val current by rememberUpdatedState(value)
    val change by rememberUpdatedState(onValueChange)
    var draft by remember { mutableStateOf<String?>(null) }
    // From an empty field, the first step lands on 0 or on the lowest number.
    fun add(steps: Int) {
        val now = current
        draft = null
        change((if (now == null) 0.0 else BigDecimal.valueOf(now).add(BigDecimal.valueOf(step).multiply(BigDecimal(steps))).toDouble()).coerceIn(min, max))
    }
    ProvideTextStyle(LocalTextStyle.current.copy(textAlign = TextAlign.Center, fontFeatureSettings = "tnum")) {
        LiteTextField(
            value = draft ?: value?.let(::plainText).orEmpty(),
            onValueChange = { typed ->
                val text = typed.replace(',', '.')
                if (Regex("-?\\d*\\.?\\d*").matches(text)) {
                    draft = text
                    if (text.isEmpty()) change(null) else text.toDoubleOrNull()?.let { change(it) }
                }
            },
            modifier = modifier.onFocusChanged {
                if (!it.isFocused && draft != null) {
                    draft = null
                    current?.let { now -> if (now.coerceIn(min, max) != now) change(now.coerceIn(min, max)) }
                }
            },
            label = { Text(label) },
            leadingIcon = { StepButton(AgentIcons.Minus, labels.decrease, enabled && (value == null || value > min)) { add(-1) } },
            trailingIcon = { StepButton(ChatIcons.Plus, labels.increase, enabled && (value == null || value < max)) { add(1) } },
            suffix = suffix?.let { { Text(it) } },
            supportingText = supportingText?.let { { Text(it) } },
            isError = isError,
            enabled = enabled,
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = if (step % 1.0 == 0.0) KeyboardType.Number else KeyboardType.Decimal, imeAction = ImeAction.Done),
        )
    }
}

/** Steps once for a tap, and over and over while it is held. */
@Composable
private fun StepButton(icon: ImageVector, label: String, enabled: Boolean, onStep: () -> Unit) {
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val step by rememberUpdatedState(onStep)
    val can by rememberUpdatedState(enabled)
    var held by remember { mutableStateOf(false) }
    LaunchedEffect(pressed) {
        if (pressed) {
            held = false
            delay(400)
            while (can) {
                held = true
                step()
                delay(60)
            }
        }
    }
    LiteIconButton({ if (!held) step() }, enabled = enabled, interactionSource = source) {
        Icon(icon, label, Modifier.size(LitePlatform.IconControl))
    }
}

/** Something a new password needs. */
@Immutable
public class LitePasswordRule(public val label: String, public val test: (password: String) -> Boolean)

/**
 * A password with a button to show it.
 *
 * @param rules for a new password: what it needs, as a list that ticks off while people type, with a strength bar.
 */
@Composable
public fun LitePasswordInput(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    rules: List<LitePasswordRule> = emptyList(),
    supportingText: String? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
    imeAction: ImeAction = ImeAction.Done,
    keyboardActions: KeyboardActions = KeyboardActions.Default,
) {
    val labels = LocalLiteInputLabels.current
    var shown by remember { mutableStateOf(false) }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        LiteTextField(
            value, onValueChange,
            Modifier.fillMaxWidth().semantics { contentType = if (rules.isEmpty()) ContentType.Password else ContentType.NewPassword },
            label = { Text(label) },
            supportingText = supportingText?.let { { Text(it) } },
            trailingIcon = {
                IconAction(if (shown) InputIcons.EyeSlash else AgentIcons.Eye, if (shown) labels.hidePassword else labels.showPassword, enabled = enabled) { shown = !shown }
            },
            isError = isError,
            enabled = enabled,
            singleLine = true,
            visualTransformation = if (shown) VisualTransformation.None else PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(KeyboardCapitalization.None, autoCorrectEnabled = false, KeyboardType.Password, imeAction),
            keyboardActions = keyboardActions,
        )
        if (rules.isNotEmpty()) PasswordRules(value, rules)
    }
}

@Composable
private fun PasswordRules(value: String, rules: List<LitePasswordRule>) {
    val labels = LocalLiteInputLabels.current
    val colors = LiteTheme.colors
    val met = rules.map { it.test(value) }
    // None while empty, and all four only when every rule is met.
    val bars = if (value.isEmpty()) 0 else maxOf(1, met.count { it } * 4 / rules.size)
    val tone = listOf(colors.dangerSolid, colors.warning, colors.primary, colors.success)[maxOf(bars, 1) - 1]
    val level = if (bars == 0) null else labels.strengthLevels.getOrNull(bars - 1)
    Row(
        Modifier.fillMaxWidth().clearAndSetSemantics {
            contentDescription = listOfNotNull(labels.strength, level).joinToString(", ")
            liveRegion = LiveRegionMode.Polite
        },
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
            for (bar in 1..4) {
                val fill by animateFloatAsState(if (bar <= bars) 1f else 0f, tween(LitePlatform.MotionSlower), label = "bar")
                Box(Modifier.weight(1f).height(LiteSpace.S1).clip(CircleShape).background(colors.muted)) {
                    Box(Modifier.fillMaxHeight().fillMaxWidth(fill).background(tone, CircleShape))
                }
            }
        }
        if (level != null) Small(level)
    }
    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
        rules.forEachIndexed { index, rule ->
            Row(
                Modifier.clearAndSetSemantics { contentDescription = "${rule.label}, ${if (met[index]) labels.met else labels.notMet}" },
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(if (met[index]) CheckIcon else InputIcons.Circle, null, Modifier.size(LitePlatform.IconInline), if (met[index]) colors.success else colors.fgMuted)
                Small(rule.label, color = if (met[index]) colors.fg else colors.fgMuted)
            }
        }
    }
}

/**
 * A field to find things in a list or on a screen. Search on the keyboard calls [onSearch]; the button at the end empties it.
 *
 * @param loading turns the icon into a ring while results load.
 */
@Composable
public fun LiteSearchInput(
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String,
    modifier: Modifier = Modifier,
    onSearch: (String) -> Unit = {},
    loading: Boolean = false,
    enabled: Boolean = true,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteInputLabels.current
    val focus = remember { FocusRequester() }
    val manager = LocalFocusManager.current
    BasicTextField(
        value, onValueChange,
        modifier.widthIn(min = 200.dp).focusRequester(focus).semantics { contentDescription = placeholder },
        enabled = enabled,
        textStyle = MaterialTheme.typography.bodyLarge.copy(color = if (enabled) colors.fg else colors.fgSubtle),
        cursorBrush = SolidColor(colors.link),
        singleLine = true,
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
        keyboardActions = KeyboardActions(onSearch = {
            onSearch(value)
            manager.clearFocus()
        }),
        decorationBox = { field ->
            Row(
                Modifier.height(LitePlatform.SizeTarget).background(colors.muted, CircleShape).padding(start = LiteSpace.S4),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (loading) {
                    Working(Modifier.semantics { contentDescription = labels.searching })
                } else {
                    Icon(DataIcons.Search, null, Modifier.size(LitePlatform.IconControl), if (enabled) colors.fgMuted else colors.fgSubtle)
                }
                Box(Modifier.weight(1f).padding(horizontal = LiteSpace.S3), Alignment.CenterStart) {
                    if (value.isEmpty()) {
                        Text(
                            placeholder, Modifier.hidden(), if (enabled) colors.fgMuted else colors.fgSubtle,
                            maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.bodyLarge,
                        )
                    }
                    field()
                }
                if (value.isNotEmpty()) {
                    IconAction(ChatIcons.Cancel, labels.clearSearch, enabled = enabled) {
                        onValueChange("")
                        focus.requestFocus()
                    }
                }
            }
        },
    )
}

/**
 * Several short values in one field. Done or a comma adds what was typed, a pasted list becomes many tags, and Backspace in
 * the empty field removes the last one.
 *
 * @param isValid tags that fail are shown as errors.
 */
@Composable
public fun LiteTagInput(
    tags: List<String>,
    onTagsChange: (List<String>) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    max: Int = Int.MAX_VALUE,
    isValid: (String) -> Boolean = { true },
    supportingText: String? = null,
    enabled: Boolean = true,
    keyboardType: KeyboardType = KeyboardType.Text,
) {
    val labels = LocalLiteInputLabels.current
    val source = remember { MutableInteractionSource() }
    val focus = remember { FocusRequester() }
    var text by remember { mutableStateOf("") }
    var twice by remember { mutableStateOf<String?>(null) }
    fun add(typed: String) {
        val next = tags.toMutableList()
        twice = null
        for (tag in typed.split(',', ';', '\n', '\t').map(String::trim).filter(String::isNotEmpty)) {
            val same = next.firstOrNull { it.equals(tag, ignoreCase = true) }
            if (same != null) twice = same else if (next.size < max) next += tag
        }
        text = ""
        if (next.size > tags.size) onTagsChange(next)
    }
    FieldFrame(
        label, tags.isNotEmpty() || text.isNotEmpty(), source,
        modifier.fillMaxWidth().clickable(remember { MutableInteractionSource() }, indication = null, enabled = enabled) { focus.requestFocus() },
        placeholder = placeholder, enabled = enabled,
        supportingText = twice?.let(labels.alreadyThere) ?: supportingText,
        padding = TagPadding,
    ) {
        FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            tags.forEach { tag ->
                key(tag) { Tag(tag, isError = !isValid(tag), enabled = enabled) { onTagsChange(tags - tag) } }
            }
            InnerField(
                text,
                { typed -> if (typed.any { it in ",;\n" }) add(typed) else text = typed.also { twice = null } },
                source,
                Modifier.widthIn(min = 96.dp).weight(1f).focusRequester(focus)
                    .onFocusChanged { if (!it.isFocused && text.isNotBlank()) add(text) }
                    .removesLast(text) { if (tags.isNotEmpty()) onTagsChange(tags.dropLast(1)) }
                    .semantics { contentDescription = label },
                enabled,
                KeyboardOptions(keyboardType = keyboardType, imeAction = ImeAction.Done),
                KeyboardActions(onDone = { add(text) }),
            )
        }
    }
}

internal val TagPadding = PaddingValues(start = 12.dp, top = 12.dp, end = 12.dp, bottom = 12.dp)

/**
 * A phone number with a list of calling codes. The digits group themselves, a pasted "+62 812…" picks its country, and [value]
 * is always the full number without spaces, such as "+628123456789". Check the number itself on your server.
 *
 * @param defaultCountry two letters of the country to start with while the number is empty.
 * @param countries the countries to offer, or null for all of them.
 * @param suggested the countries to put first in the list.
 */
@Composable
public fun LitePhoneInput(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    defaultCountry: String = "US",
    countries: List<String>? = null,
    suggested: List<String> = emptyList(),
    supportingText: String? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
) {
    val labels = LocalLiteInputLabels.current
    val colors = LiteTheme.colors
    var chosen by rememberSaveable { mutableStateOf(countryOfNumber(value)?.code ?: defaultCountry) }
    var open by rememberSaveable { mutableStateOf(false) }
    // A number from outside can belong to another country than the one that was chosen here.
    val picked = countryOf(chosen) ?: Countries.first()
    val country = if (value.isEmpty() || value.startsWith("+${picked.dial}")) picked else countryOfNumber(value) ?: picked
    val digits = value.filter(Char::isDigit).removePrefix(country.dial)
    fun write(to: Country, national: String) {
        // The longest number the phone network allows has 15 digits, with the calling code.
        val kept = national.take(15 - to.dial.length)
        onValueChange(if (kept.isEmpty()) "" else "+${to.dial}$kept")
    }
    val countryName = country.name(locale())
    LiteTextField(
        value = digits,
        onValueChange = { typed ->
            val all = typed.filter(Char::isDigit)
            val found = if (typed.trim().startsWith("+")) countryOfNumber(typed) else null
            if (found != null) {
                chosen = found.code
                write(found, all.removePrefix(found.dial))
            } else {
                // The 0 people dial inside their own country is not part of the full number (Italy keeps it).
                write(country, if (country.dial == "39") all else all.trimStart('0'))
            }
        },
        modifier = modifier.semantics { contentType = ContentType.PhoneNumber },
        label = { Text(label) },
        leadingIcon = {
            Row(
                Modifier
                    .padding(start = LiteSpace.S1, end = LiteSpace.S2)
                    .height(LitePlatform.SizeTarget)
                    .clip(RoundedCornerShape(LiteRadius.Sm))
                    .clickable(enabled = enabled, role = Role.DropdownList) { open = true }
                    .clearAndSetSemantics { contentDescription = "${labels.country}, $countryName, +${country.dial}" }
                    .padding(start = LiteSpace.S3, end = LiteSpace.S1),
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S1),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(country.flag, style = MaterialTheme.typography.titleMedium)
                Text("+${country.dial}", color = if (enabled) colors.fg else colors.fgSubtle, style = MaterialTheme.typography.bodyLarge)
                Icon(ChatIcons.ChevronDown, null, Modifier.size(LitePlatform.IconInline), colors.fgMuted)
            }
        },
        supportingText = supportingText?.let { { Text(it) } },
        isError = isError,
        enabled = enabled,
        singleLine = true,
        visualTransformation = remember(country.code) { Spaced { groupedDigits(country.code, it) } },
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone, imeAction = ImeAction.Done),
    )
    if (open) {
        CountrySheet(
            country.code,
            { code ->
                chosen = code
                open = false
                countryOf(code)?.let { write(it, digits) }
            },
            { open = false }, countries, suggested, showDial = true,
        )
    }
}

/** How a language writes an amount of money. */
internal class MoneyStyle(locale: Locale, currency: String, decimals: Int?) {
    private val whole = NumberFormat.getIntegerInstance(locale)
    private val money = Currency.getInstance(currency)
    val symbol: String = money.getSymbol(locale)
    val decimals: Int = decimals ?: money.defaultFractionDigits.coerceAtLeast(0)
    val point: Char = DecimalFormatSymbols.getInstance(locale).monetaryDecimalSeparator
    val symbolFirst: Boolean = (NumberFormat.getCurrencyInstance(locale) as? DecimalFormat)?.toPattern()?.let { it.indexOf('¤') < it.indexOf('0') } ?: true

    /** "1250000.5" as "1.250.000,5", with the place of every character. */
    fun show(raw: String): Pair<String, IntArray> {
        val places = IntArray(raw.length)
        val shown = StringBuilder()
        val digits = raw.removePrefix("-").substringBefore('.')
        var at = 0
        if (raw.startsWith("-")) {
            places[at++] = 0
            shown.append('-')
        }
        whole.format(digits.toLongOrNull() ?: 0L).takeIf { digits.isNotEmpty() }?.forEach {
            if (it.isDigit()) places[at++] = shown.length
            shown.append(it)
        }
        raw.drop(at).forEach {
            places[at++] = shown.length
            shown.append(if (it == '.') point else it)
        }
        return shown.toString() to places
    }

    /** What people typed or pasted, as plain digits with a dot. */
    fun read(text: String, negative: Boolean): String {
        val marks = text.filter { it == '.' || it == ',' }
        // One mark is the decimal point. Of several, the last one is, if it is not the same as the others.
        val pointAt = if (decimals == 0 || marks.isEmpty() || marks.length > 1 && marks.last() == marks.first()) -1 else text.lastIndexOfAny(charArrayOf('.', ','))
        val integer = (if (pointAt < 0) text else text.take(pointAt)).filter(Char::isDigit).trimStart('0').take(15)
        val sign = if (negative && text.trim().startsWith("-")) "-" else ""
        if (pointAt < 0) return sign + integer.ifEmpty { if (text.any { it == '0' }) "0" else "" }
        return "$sign${integer.ifEmpty { "0" }}.${text.drop(pointAt).filter(Char::isDigit).take(decimals)}"
    }
}

/**
 * An amount of money. The symbol and the separators follow the language, thousands group themselves while people type, and
 * [value] is a plain number, or null while the field is empty.
 *
 * @param currency the three letters of the currency, such as "IDR".
 * @param decimals digits after the separator, or null for what the currency uses.
 */
@Composable
public fun LiteCurrencyInput(
    value: Double?,
    onValueChange: (Double?) -> Unit,
    label: String,
    currency: String,
    modifier: Modifier = Modifier,
    min: Double = 0.0,
    max: Double = Double.POSITIVE_INFINITY,
    decimals: Int? = null,
    locale: Locale = locale(),
    supportingText: String? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
) {
    val style = remember(locale, currency, decimals) { MoneyStyle(locale, currency, decimals) }
    val whole = { amount: Double? -> amount?.let { BigDecimal.valueOf(it).setScale(style.decimals, RoundingMode.HALF_UP).toPlainString() }.orEmpty() }
    var raw by remember(style) { mutableStateOf(whole(value)) }
    // The parent set another amount.
    if (raw.toDoubleOrNull() != value) raw = whole(value).takeIf { value != null } ?: raw.takeIf { it == "-" }.orEmpty()
    val symbol: @Composable () -> Unit = { Text(style.symbol) }
    LiteTextField(
        value = raw,
        onValueChange = {
            raw = style.read(it, min < 0)
            onValueChange(raw.toDoubleOrNull())
        },
        modifier = modifier.onFocusChanged {
            if (!it.isFocused && value != null) {
                val kept = value.coerceIn(min, max)
                raw = whole(kept)
                if (kept != value) onValueChange(kept)
            }
        },
        label = { Text(label) },
        prefix = if (style.symbolFirst) symbol else null,
        suffix = if (style.symbolFirst) null else symbol,
        supportingText = supportingText?.let { { Text(it) } },
        isError = isError,
        enabled = enabled,
        singleLine = true,
        visualTransformation = remember(style) { Spaced(style::show) },
        keyboardOptions = KeyboardOptions(keyboardType = if (style.decimals == 0) KeyboardType.Number else KeyboardType.Decimal, imeAction = ImeAction.Done),
    )
}

private val MentionAtCaret = Regex("(?:^|[\\s(])@([\\p{L}\\p{N}'’.-]*(?: [\\p{L}\\p{N}'’.-]*)?)$")

/** Everybody whose name stands after an @ in [text]. The longest names go first, so "@Ayu Pratama" wins over "@Ayu". */
internal fun mentions(text: String, people: List<LitePerson>): List<Pair<IntRange, LitePerson>> {
    if (people.isEmpty()) return emptyList()
    val names = people.sortedByDescending { it.name.length }
    return Regex("@(${names.joinToString("|") { Regex.escape(it.name) }})(?![\\p{L}\\p{N}])").findAll(text).mapNotNull { match ->
        names.firstOrNull { it.name == match.groupValues[1] }?.let { match.range to it }
    }.toList()
}

/**
 * A text box where an @ opens a list of people. The names stand out in the text.
 *
 * @param onValueChange gets the text and the ids of the people whose names are in it.
 * @param onSearch gets what is typed after the @, to load others from a server.
 */
@Composable
public fun LiteMentionInput(
    value: String,
    onValueChange: (text: String, mentioned: List<String>) -> Unit,
    people: List<LitePerson>,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    supportingText: String? = null,
    minLines: Int = 3,
    isError: Boolean = false,
    enabled: Boolean = true,
    onSearch: (query: String) -> Unit = {},
) {
    val colors = LiteTheme.colors
    var field by remember { mutableStateOf(TextFieldValue(value, TextRange(value.length))) }
    if (field.text != value) field = TextFieldValue(value, TextRange(value.length))
    var query by remember { mutableStateOf<String?>(null) }
    val word = query
    val found = if (word == null) emptyList() else people.filter { person ->
        person.name.startsWith(word, ignoreCase = true) || person.name.split(' ').any { it.startsWith(word, ignoreCase = true) }
    }
    fun change(next: TextFieldValue) {
        val changed = next.text != field.text
        field = next
        val before = if (next.selection.collapsed) MentionAtCaret.find(next.text.take(next.selection.end))?.groupValues?.get(1) else null
        // Moving the caret closes the list, but only typing opens it.
        if (before != query && (changed || before == null)) {
            query = before
            before?.let(onSearch)
        }
        if (changed) onValueChange(next.text, mentions(next.text, people).map { it.second.id }.distinct())
    }
    val marks = SpanStyle(color = colors.link, background = colors.primarySubtle)
    val source = remember { MutableInteractionSource() }
    Box(modifier.fillMaxWidth()) {
        MentionField(
            field, ::change, label, placeholder, supportingText, minLines, isError, enabled, source,
            VisualTransformation { text ->
                TransformedText(
                    buildAnnotatedString {
                        append(text)
                        for ((range, _) in mentions(text.text, people)) addStyle(marks, range.first, range.last + 1)
                    },
                    OffsetMapping.Identity,
                )
            },
        )
        Suggested(word != null && found.isNotEmpty(), { query = null }) {
            found.forEach { person ->
                PersonItem(person, false) {
                    val end = field.selection.end
                    val start = end - (query?.length ?: 0) - 1
                    val text = "${field.text.take(start)}@${person.name} "
                    change(TextFieldValue(text + field.text.drop(end).removePrefix(" "), TextRange(text.length)))
                    query = null
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun MentionField(
    value: TextFieldValue,
    onValueChange: (TextFieldValue) -> Unit,
    label: String,
    placeholder: String?,
    supportingText: String?,
    minLines: Int,
    isError: Boolean,
    enabled: Boolean,
    source: MutableInteractionSource,
    marks: VisualTransformation,
) {
    OutlinedTextField(
        value, onValueChange, Modifier.fillMaxWidth(),
        enabled = enabled,
        label = { Text(label) },
        placeholder = placeholder?.let { { Text(it) } },
        supportingText = supportingText?.let { { Text(it) } },
        isError = isError,
        visualTransformation = marks,
        keyboardOptions = KeyboardOptions(KeyboardCapitalization.Sentences),
        minLines = minLines,
        interactionSource = source,
        shape = RoundedCornerShape(LitePlatform.RadiusControl),
        colors = outlinedColors(),
    )
}
