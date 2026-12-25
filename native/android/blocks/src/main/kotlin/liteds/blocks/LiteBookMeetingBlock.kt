package liteds.blocks

import android.text.format.DateFormat
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SelectableDates
import androidx.compose.material3.Text
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteDay
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteTagInput
import liteds.components.LiteTextField
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** What people booked in [LiteBookMeetingBlock]. */
public data class LiteMeetingBooking(
    val day: LiteDay,
    val time: String,
    val name: String,
    val email: String,
    val guests: List<String>,
    val notes: String,
)

/** The words of [LiteBookMeetingBlock]. The defaults are an example: replace them with your own. */
public data class LiteBookMeetingContent(
    val host: String = "Ana Putri",
    val title: String = "Meet the design team",
    val text: String = "Show us what you are working on, and we help you with the next step.",
    val length: String = "30 minutes",
    val place: String = "Video call",
    val zone: String = "Jakarta time, GMT+7",
    val pick: String = "Pick a time",
    val noTimes: String = "No free time on this day. Try another one.",
    val back: String = "Other time",
    val name: String = "Your name",
    val email: String = "Email",
    val guests: String = "Guests",
    val guestsHint: String = "Email addresses, press Enter after each.",
    val notes: String = "What do you want to talk about?",
    val book: String = "Book this time",
    val booked: String = "It is in the calendar",
    val bookedText: (email: String) -> String = { "The invitation is on its way to $it." },
    val change: String = "Change the time",
)

/**
 * Book a meeting in two steps: a day with its free times, then who comes. Days without free times are off.
 *
 * @param today earlier days can't be chosen.
 * @param initialDay the day that is chosen first.
 * @param times the free times of a day, such as "9:30".
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteBookMeetingBlock(
    today: LiteDay,
    times: (LiteDay) -> List<String>,
    onBook: (LiteMeetingBooking) -> Unit,
    modifier: Modifier = Modifier,
    initialDay: LiteDay = today,
    initialTime: String? = null,
    content: LiteBookMeetingContent = LiteBookMeetingContent(),
) {
    val dates = rememberDatePickerState(
        initialSelectedDateMillis = millisOf(initialDay),
        yearRange = today.year..today.year + 1,
        selectableDates = object : SelectableDates {
            override fun isSelectableDate(utcTimeMillis: Long): Boolean = dayOf(utcTimeMillis).let { it >= today && times(it).isNotEmpty() }
        },
    )
    val day = dayOf(dates.selectedDateMillis ?: millisOf(initialDay))
    var time by rememberSaveable { mutableStateOf(initialTime) }
    var booked by rememberSaveable { mutableStateOf<String?>(null) }

    Scaffold(modifier = modifier) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            val chosen = time
            val email = booked
            if (email != null && chosen != null) {
                Booked("${written(day)}, $chosen", content.bookedText(email), content) {
                    booked = null
                    time = null
                }
            } else if (chosen != null) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("${written(day)}, $chosen", Modifier.weight(1f).semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                    LiteButton({ time = null }, variant = LiteButtonVariant.Text) { Text(content.back) }
                }
                Guest(content) { name, address, guests, notes ->
                    booked = address
                    onBook(LiteMeetingBooking(day, chosen, name, address, guests, notes))
                }
            } else {
                About(content)
                LiteHorizontalDivider()
                DatePicker(
                    dates,
                    Modifier.fillMaxWidth(),
                    title = null,
                    headline = null,
                    showModeToggle = false,
                    colors = DatePickerDefaults.colors(containerColor = Color.Transparent),
                )
                Column {
                    Text(content.pick, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                    Text(written(day), Modifier.semantics { liveRegion = LiveRegionMode.Polite }, color = LiteTheme.colors.fgMuted)
                }
                val free = times(day)
                if (free.isEmpty()) Text(content.noTimes)
                free.chunked(3).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                        row.forEach { option ->
                            LiteButton({ time = option }, Modifier.weight(1f), LiteButtonVariant.Outlined) { Text(option) }
                        }
                        repeat(3 - row.size) { Box(Modifier.weight(1f)) }
                    }
                }
            }
        }
    }
}

@Composable
private fun About(content: LiteBookMeetingContent) {
    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        Text(content.host, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.titleSmall)
        Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineSmall)
        Text(content.text, color = LiteTheme.colors.fgMuted)
        Fact(LiteBlockIcons.Clock, content.length)
        Fact(LiteBlockIcons.Video, content.place)
        Fact(LiteBlockIcons.Globe, content.zone)
    }
}

@Composable
private fun Fact(icon: ImageVector, text: String) {
    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, contentDescription = null, Modifier.size(20.dp), LiteTheme.colors.fgMuted)
        Text(text, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun Guest(content: LiteBookMeetingContent, onSend: (name: String, email: String, guests: List<String>, notes: String) -> Unit) {
    var name by rememberSaveable { mutableStateOf("") }
    var email by rememberSaveable { mutableStateOf("") }
    var guests by rememberSaveable { mutableStateOf(emptyList<String>()) }
    var notes by rememberSaveable { mutableStateOf("") }
    LiteTextField(name, { name = it }, Modifier.fillMaxWidth(), label = { Text(content.name) }, singleLine = true)
    LiteTextField(
        email,
        { email = it },
        Modifier.fillMaxWidth(),
        label = { Text(content.email) },
        singleLine = true,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
    )
    LiteTagInput(
        guests,
        { guests = it },
        content.guests,
        Modifier.fillMaxWidth(),
        isValid = ::isEmail,
        supportingText = content.guestsHint,
        keyboardType = KeyboardType.Email,
    )
    LiteTextField(notes, { notes = it }, Modifier.fillMaxWidth(), label = { Text(content.notes) }, minLines = 3)
    LiteButton(
        { onSend(name.trim(), email.trim(), guests, notes.trim()) },
        Modifier.fillMaxWidth(),
        enabled = name.isNotBlank() && isEmail(email.trim()),
    ) { Text(content.book) }
}

@Composable
private fun Booked(moment: String, text: String, content: LiteBookMeetingContent, onChange: () -> Unit) {
    Column(
        Modifier.fillMaxWidth().padding(vertical = LiteSpace.S10).semantics { liveRegion = LiveRegionMode.Polite },
        Arrangement.spacedBy(LiteSpace.S2),
        Alignment.CenterHorizontally,
    ) {
        Icon(LiteBlockIcons.CheckCircle, contentDescription = null, Modifier.size(40.dp), LiteTheme.colors.success)
        Text(content.booked, style = MaterialTheme.typography.titleLarge)
        Text(moment)
        Text(text, color = LiteTheme.colors.fgMuted, textAlign = TextAlign.Center)
        LiteButton(onChange, variant = LiteButtonVariant.Text) { Text(content.change) }
    }
}

private fun isEmail(text: String) = Regex("[^@ ]+@[^@ ]+\\.[^@ ]+").matches(text)

// The Material calendar counts in milliseconds of the UTC day.
private fun utc() = Calendar.getInstance(TimeZone.getTimeZone("UTC"))

private fun millisOf(day: LiteDay): Long = utc().apply {
    clear()
    set(day.year, day.month - 1, day.day)
}.timeInMillis

private fun dayOf(millis: Long): LiteDay =
    utc().apply { timeInMillis = millis }.let { LiteDay(it.get(Calendar.YEAR), it.get(Calendar.MONTH) + 1, it.get(Calendar.DAY_OF_MONTH)) }

private fun written(day: LiteDay): String {
    val locale = Locale.getDefault()
    return SimpleDateFormat(DateFormat.getBestDateTimePattern(locale, "EEEEMMMMd"), locale)
        .apply { timeZone = TimeZone.getTimeZone("UTC") }
        .format(Date(millisOf(day)))
}
