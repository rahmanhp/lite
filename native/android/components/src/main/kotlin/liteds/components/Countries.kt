package liteds.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.selection.selectable
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import java.text.Collator
import java.util.Locale
import kotlinx.coroutines.flow.filter
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A country or region: its two letters and its calling code without the plus. */
internal class Country(val code: String, val dial: String) {
    val flag: String get() = code.map { String(Character.toChars(0x1F1A5 + it.code)) }.joinToString("")

    fun name(locale: Locale): String = Locale.Builder().setRegion(code).build().getDisplayCountry(locale)
}

internal val Countries: List<Country> by lazy { InputData.Countries.split(" ").map { Country(it.take(2), it.drop(2)) } }

internal fun countryOf(code: String): Country? = Countries.firstOrNull { it.code == code }

/** The country of a full number such as "+62812…": the longest calling code that fits. */
internal fun countryOfNumber(number: String): Country? {
    val digits = number.filter(Char::isDigit)
    for (length in minOf(4, digits.length) downTo 1) {
        val dial = digits.take(length)
        val found = Countries.filter { it.dial == dial }
        if (found.isNotEmpty()) return found.firstOrNull { it.code == InputData.MainCountries[dial] } ?: found.first()
    }
    return null
}

/** The digits in the groups people in the country use. Digits past the usual length join the last group. */
internal fun groupedDigits(country: String, digits: String): Pair<String, IntArray> {
    val places = IntArray(digits.length)
    val groups = InputData.DigitGroups[country] ?: listOf(3, 3, 4)
    val shown = StringBuilder()
    var group = 0
    var inGroup = 0
    digits.forEachIndexed { index, digit ->
        if (inGroup == groups[group] && group < groups.lastIndex) {
            shown.append(' ')
            group++
            inGroup = 0
        }
        places[index] = shown.length
        shown.append(digit)
        inGroup++
    }
    return shown.toString() to places
}

/** The list of countries in a sheet, with a search. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun CountrySheet(
    selected: String?,
    onPick: (String) -> Unit,
    onDismiss: () -> Unit,
    countries: List<String>?,
    suggested: List<String>,
    showDial: Boolean,
) {
    LiteModalBottomSheet(onDismiss, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)) {
        CountryList(selected, onPick, countries, suggested, showDial, Modifier.fillMaxHeight(0.8f))
    }
}

@Composable
internal fun CountryList(
    selected: String?,
    onPick: (String) -> Unit,
    countries: List<String>?,
    suggested: List<String>,
    showDial: Boolean,
    modifier: Modifier = Modifier,
) {
    val labels = LocalLiteInputLabels.current
    val locale = locale()
    var query by remember { mutableStateOf("") }
    val all = remember(locale, countries, suggested) {
        val rows = Countries.filter { countries == null || it.code in countries }.map { it to it.name(locale) }
        val order = Collator.getInstance(locale)
        val first = suggested.mapNotNull { code -> rows.firstOrNull { it.first.code == code } }
        first to rows.filter { it !in first }.sortedWith { a, b -> order.compare(a.second, b.second) }
    }
    val words = searchable(query.trim())
    val fits = { row: Pair<Country, String> ->
        words.isEmpty() || searchable(row.second).contains(words) || row.first.code.lowercase(Locale.ROOT) == words ||
            showDial && words.any(Char::isDigit) && row.first.dial.startsWith(words.removePrefix("+"))
    }
    val first = all.first.filter(fits)
    val rest = all.second.filter(fits)
    Column(modifier) {
        LiteSearchInput(query, { query = it }, labels.searchCountries, Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S4))
        LazyColumn(Modifier.weight(1f).padding(top = LiteSpace.S2)) {
            items(first, { "first-${it.first.code}" }) { (country, name) -> CountryRow(country, name, country.code == selected, showDial, onPick) }
            if (first.isNotEmpty() && rest.isNotEmpty()) item { Line(Modifier.padding(vertical = LiteSpace.S2)) }
            items(rest, { it.first.code }) { (country, name) -> CountryRow(country, name, country.code == selected, showDial, onPick) }
            if (first.isEmpty() && rest.isEmpty()) item { Body(labels.noCountry, Modifier.padding(LiteSpace.S4), LiteTheme.colors.fgMuted) }
        }
    }
}

@Composable
private fun CountryRow(country: Country, name: String, chosen: Boolean, showDial: Boolean, onPick: (String) -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .selectable(chosen, role = Role.RadioButton) { onPick(country.code) }
            .background(if (chosen) LiteTheme.colors.primarySubtle else Color.Transparent)
            .heightIn(min = LitePlatform.SizeTarget)
            .padding(horizontal = LiteSpace.S4),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(country.flag, Modifier.hidden(), style = MaterialTheme.typography.titleLarge)
        Text(name, Modifier.weight(1f), LiteTheme.colors.fg, style = MaterialTheme.typography.bodyLarge)
        if (showDial) Body("+${country.dial}", color = LiteTheme.colors.fgMuted)
        if (chosen) Icon(CheckIcon, null, Modifier.size(LitePlatform.IconControl), LiteTheme.colors.link)
    }
}
