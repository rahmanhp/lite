package liteds.blocks

import android.text.format.DateFormat
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import java.util.TimeZone
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCalendarEvent
import liteds.components.LiteDataTone
import liteds.components.LiteDay
import liteds.components.LiteEventCalendar
import liteds.components.LiteFilterChip
import liteds.components.LiteFilterChips
import liteds.components.LiteIconButton
import liteds.components.LiteModalBottomSheet
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * One calendar people switch on and off in [LiteTeamCalendarBlock].
 *
 * @param canAnswer events of it can be joined or moved.
 */
public data class LiteTeamCalendar(
    val id: String,
    val name: String,
    val tone: LiteDataTone,
    val events: List<LiteCalendarEvent>,
    val canAnswer: Boolean = true,
)

/** What someone says to an event. */
public enum class LiteEventAnswer { Join, SuggestOther }

/** The words of [LiteTeamCalendarBlock]. The defaults are an example: replace them with your own. */
public data class LiteTeamCalendarContent(
    val title: String = "Team calendar",
    val add: String = "New event",
    val join: String = "Join",
    val move: String = "Suggest another time",
    val allDay: String = "All day",
    val fromTo: (start: String, end: String) -> String = { start, end -> "$start to $end" },
    val calendars: List<LiteTeamCalendar> = listOf(
        LiteTeamCalendar(
            "team",
            "Team",
            LiteDataTone.Blue,
            listOf(
                LiteCalendarEvent("standup", "Standup", LiteDay(2026, 12, 14), 9 * 60, 9 * 60 + 15, place = "Everyone, online"),
                LiteCalendarEvent("review", "Design review", LiteDay(2026, 12, 16), 10 * 60, 11 * 60, place = "Dina, Bima and Nadia, room 2"),
                LiteCalendarEvent("retro", "Look back", LiteDay(2026, 12, 18), 15 * 60, 16 * 60, place = "Everyone, room 1"),
            ),
        ),
        LiteTeamCalendar(
            "clients",
            "Clients",
            LiteDataTone.Amber,
            listOf(
                LiteCalendarEvent("call", "Call with Harbor Labs", LiteDay(2026, 12, 16), 13 * 60, 13 * 60 + 45, place = "Dina, online"),
                LiteCalendarEvent("visit", "Visit to Northwind", LiteDay(2026, 12, 22), 9 * 60 + 30, 12 * 60, place = "Bima, at their office"),
            ),
        ),
        LiteTeamCalendar(
            "away",
            "Away",
            LiteDataTone.Green,
            listOf(
                LiteCalendarEvent("nadia", "Nadia is away", LiteDay(2026, 12, 7), lastDay = LiteDay(2026, 12, 9), place = "Back on Thursday"),
                LiteCalendarEvent("holiday", "Office closed", LiteDay(2026, 12, 24), lastDay = LiteDay(2026, 12, 27), place = "Everyone"),
            ),
            canAnswer = false,
        ),
    ),
)

/**
 * When a team meets and who is away. Calendars go on and off, and an event opens in a sheet.
 *
 * @param initialDay the day in view at the start.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteTeamCalendarBlock(
    onAdd: () -> Unit,
    onAnswer: (eventId: String, answer: LiteEventAnswer) -> Unit,
    modifier: Modifier = Modifier,
    today: LiteDay = LiteDay.today(),
    initialDay: LiteDay = today,
    content: LiteTeamCalendarContent = LiteTeamCalendarContent(),
    bottomBar: @Composable () -> Unit = {},
) {
    var hidden by remember { mutableStateOf(emptySet<String>()) }
    var open by remember { mutableStateOf<LiteCalendarEvent?>(null) }
    val events = content.calendars.filter { it.id !in hidden }.flatMap { calendar -> calendar.events.map { it.copy(tone = calendar.tone) } }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar({ Text(content.title) }, actions = { LiteIconButton(onAdd) { Icon(LiteBlockIcons.Add, content.add) } })
        },
        bottomBar = bottomBar,
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(horizontal = LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        ) {
            LiteFilterChips {
                content.calendars.forEach { calendar ->
                    val on = calendar.id !in hidden
                    LiteFilterChip(on, { hidden = if (on) hidden + calendar.id else hidden - calendar.id }, { Text(calendar.name) })
                }
            }
            LiteEventCalendar(events, Modifier.padding(bottom = LiteSpace.S4), initialDay = initialDay, today = today, onOpen = { open = it })
        }
    }

    open?.let { event ->
        val calendar = content.calendars.first { one -> one.events.any { it.id == event.id } }
        LiteModalBottomSheet({ open = null }) {
            Column(Modifier.padding(horizontal = LiteSpace.S6).padding(bottom = LiteSpace.S6), Arrangement.spacedBy(LiteSpace.S1)) {
                Text(calendar.name, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.titleSmall)
                Text(event.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineSmall)
                Text(dayText(event.day), Modifier.padding(top = LiteSpace.S3), style = MaterialTheme.typography.titleMedium)
                val start = event.start
                Text(if (start == null) content.allDay else content.fromTo(timeText(start), timeText(event.end ?: (start + 60))))
                event.place?.let { Text(it, color = LiteTheme.colors.fgMuted) }
                if (calendar.canAnswer) {
                    val answer = { answer: LiteEventAnswer ->
                        open = null
                        onAnswer(event.id, answer)
                    }
                    LiteButton({ answer(LiteEventAnswer.Join) }, Modifier.fillMaxWidth().padding(top = LiteSpace.S5)) { Text(content.join) }
                    LiteButton({ answer(LiteEventAnswer.SuggestOther) }, Modifier.fillMaxWidth(), LiteButtonVariant.Text) { Text(content.move) }
                }
            }
        }
    }
}

private fun dayText(day: LiteDay) = written("EEEEMMMMd") { set(day.year, day.month - 1, day.day) }

/** Minutes after midnight as "9:30 AM" or "09:30", whichever the language uses. */
private fun timeText(minutes: Int) = written("jmm") { set(Calendar.MINUTE, minutes) }

private fun written(pattern: String, moment: Calendar.() -> Unit): String {
    val locale = Locale.getDefault()
    val zone = TimeZone.getTimeZone("UTC")
    val date = Calendar.getInstance(zone).apply {
        clear()
        moment()
    }.time
    return SimpleDateFormat(DateFormat.getBestDateTimePattern(locale, pattern), locale).apply { timeZone = zone }.format(date)
}
