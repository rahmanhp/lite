package liteds.components

import android.os.Build
import android.text.format.DateFormat
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The color of a kind of thing: an event, a task, a column. Say in words what it means too. */
public enum class LiteDataTone { Neutral, Blue, Green, Amber, Red, Cyan }

/** Somebody who takes part. [picture] is optional; without it the letters of the name are shown. */
@Immutable
public class LitePerson(
    public val id: String,
    public val name: String,
    public val details: String? = null,
    public val picture: Painter? = null,
)

/** A day without a time or a time zone. Months and days start at 1. */
@Immutable
public data class LiteDay(public val year: Int, public val month: Int, public val day: Int) : Comparable<LiteDay> {
    override fun compareTo(other: LiteDay): Int = number.compareTo(other.number)

    /** The day [days] later, or earlier when it is less than 0. */
    public operator fun plus(days: Int): LiteDay = of(number + days)

    /** How many days there are from [other] to this day. */
    public operator fun minus(other: LiteDay): Int = number - other.number

    /** Days since 1 January 1970. */
    internal val number: Int
        get() {
            val y = if (month <= 2) year - 1 else year
            val era = Math.floorDiv(y, 400)
            val yearOfEra = y - era * 400
            val dayOfYear = (153 * (month + (if (month > 2) -3 else 9)) + 2) / 5 + day - 1
            return era * 146_097 + yearOfEra * 365 + yearOfEra / 4 - yearOfEra / 100 + dayOfYear - 719_468
        }

    /** From 0 for Monday to 6 for Sunday. */
    internal val weekday: Int get() = Math.floorMod(number + 3, 7)

    internal val firstOfMonth: LiteDay get() = LiteDay(year, month, 1)

    /** The first day of a month [months] later. */
    internal fun month(months: Int): LiteDay {
        val at = year * 12 + month - 1 + months
        return LiteDay(Math.floorDiv(at, 12), Math.floorMod(at, 12) + 1, 1)
    }

    /** The day written the way people in the language of the device write it, for a pattern such as "MMMd". */
    internal fun text(pattern: String, locale: Locale): String = written(number * 86_400_000L, pattern, locale)

    public companion object {
        /** Today, where the device is. */
        public fun today(): LiteDay = Calendar.getInstance().let { LiteDay(it.get(Calendar.YEAR), it.get(Calendar.MONTH) + 1, it.get(Calendar.DAY_OF_MONTH)) }

        internal fun of(number: Int): LiteDay {
            val z = number + 719_468
            val era = Math.floorDiv(z, 146_097)
            val dayOfEra = z - era * 146_097
            val yearOfEra = (dayOfEra - dayOfEra / 1460 + dayOfEra / 36_524 - dayOfEra / 146_096) / 365
            val dayOfYear = dayOfEra - (365 * yearOfEra + yearOfEra / 4 - yearOfEra / 100)
            val m = (5 * dayOfYear + 2) / 153
            val month = if (m < 10) m + 3 else m - 9
            return LiteDay(yearOfEra + era * 400 + (if (month <= 2) 1 else 0), month, dayOfYear - (153 * m + 2) / 5 + 1)
        }
    }
}

/** A weekday without a date is "c" in some languages. "E" says the same, and every version knows it. */
private val WeekdayAlone = Regex("c(?=(?:[^']*'[^']*')*[^']*$)")

internal fun written(milliseconds: Long, pattern: String, locale: Locale): String =
    SimpleDateFormat(DateFormat.getBestDateTimePattern(locale, pattern).replace(WeekdayAlone, "E"), locale)
        .apply { timeZone = TimeZone.getTimeZone("UTC") }
        .format(Date(milliseconds))

/** Minutes after midnight as "9:41 AM" or "09:41", whichever the language uses. */
internal fun timeText(minutes: Int, locale: Locale): String = written(minutes * 60_000L, "jmm", locale)

/**
 * The words the data and collaboration components say by themselves. Give your own once, around them, for another language or
 * tone: `CompositionLocalProvider(LocalLiteDataLabels provides LiteDataLabels(today = "Hari ini")) { … }`. Words they share
 * with the chat, such as Copy and Send, come from [LiteChatLabels].
 */
@Immutable
public class LiteDataLabels(
    public val done: String = "Done",
    public val now: String = "Now",
    public val later: String = "Later",
    public val previousSlide: String = "Previous slide",
    public val nextSlide: String = "Next slide",
    public val slide: (number: Int, count: Int) -> String = { number, count -> "Slide $number of $count" },
    public val moveUp: String = "Move up",
    public val moveDown: String = "Move down",
    public val moved: (name: String, place: Int, count: Int) -> String = { name, place, count -> "$name is at position $place of $count" },
    public val compare: String = "Compare the images",
    public val before: String = "Before",
    public val after: String = "After",
    public val notSet: String = "Not set",
    public val copyItem: (name: String) -> String = { "Copy $it" },
    public val included: String = "Included",
    public val notIncluded: String = "Not included",
    public val json: String = "JSON",
    public val openAll: String = "Open all",
    public val closeAll: String = "Close all",
    public val items: (count: Int) -> String = { if (it == 1) "1 item" else "$it items" },
    public val keys: (count: Int) -> String = { if (it == 1) "1 key" else "$it keys" },
    public val showMore: (count: Int) -> String = { "Show $it more" },
    public val play: String = "Play",
    public val pause: String = "Pause",
    public val back10: String = "Back 10 seconds",
    public val forward10: String = "Forward 10 seconds",
    public val position: String = "Position",
    public val speed: String = "Speed",
    public val mute: String = "Mute",
    public val unmute: String = "Turn the sound on",
    public val mediaFailed: String = "This can’t be played",
    public val month: String = "Month",
    public val week: String = "Week",
    public val list: String = "List",
    public val today: String = "Today",
    public val previous: String = "Previous",
    public val next: String = "Next",
    public val allDay: String = "All day",
    public val nothingPlanned: String = "Nothing planned",
    public val events: (count: Int) -> String = { if (it == 1) "1 event" else "$it events" },
    public val schedule: String = "Schedule",
    public val days: String = "Days",
    public val weeks: String = "Weeks",
    public val months: String = "Months",
    public val percentDone: (percent: Int) -> String = { "$it% done" },
    public val afterTasks: (names: List<String>) -> String = { "after ${it.joinToString(" and ")}" },
    public val dayEarlier: String = "Move one day earlier",
    public val dayLater: String = "Move one day later",
    public val endEarlier: String = "End one day earlier",
    public val endLater: String = "End one day later",
    public val moveTo: String = "Move to",
    public val noCards: String = "No cards",
    public val cards: (count: Int) -> String = { if (it == 1) "1 card" else "$it cards" },
    public val overLimit: String = "Over the limit",
    public val addCard: (column: String) -> String = { "Add a card to $it" },
    public val movedTo: (name: String, column: String, place: Int, count: Int) -> String = { name, column, place, count ->
        "$name is in $column, at position $place of $count"
    },
    public val showPeople: (count: Int, name: String) -> String = { count, name -> "Show the $count people under $name" },
    public val hidePeople: (count: Int, name: String) -> String = { count, name -> "Hide the $count people under $name" },
    public val rank: (place: Int) -> String = { "Rank $it" },
    public val up: (places: Int) -> String = { "Up $it" },
    public val down: (places: Int) -> String = { "Down $it" },
    public val samePlace: String = "Same place",
    public val you: String = "You",
    public val allFiles: String = "All files",
    public val searchFolder: String = "Search this folder",
    public val showAsGrid: String = "Show as a grid",
    public val showAsList: String = "Show as a list",
    public val newFolder: String = "New folder",
    public val folder: String = "Folder",
    public val rename: String = "Rename",
    public val delete: String = "Delete",
    public val name: String = "Name",
    public val emptyFolder: String = "This folder is empty",
    public val nothingFound: String = "Nothing found",
    public val addRow: String = "Add a row",
    public val row: (number: Int) -> String = { "Row $it" },
    public val yes: String = "Yes",
    public val no: String = "No",
    public val undo: String = "Undo",
    public val cardsLeft: (count: Int) -> String = { "$it left" },
    public val deckEmpty: String = "That was the last one",
    public val reply: String = "Reply",
    public val writeReply: String = "Write a reply",
    public val save: String = "Save",
    public val cancel: String = "Cancel",
    public val edit: String = "Edit",
    public val edited: String = "Edited",
    public val resolve: String = "Resolve",
    public val openAgain: String = "Open again",
    public val resolved: String = "Resolved",
    public val moreReplies: (count: Int) -> String = { if (it == 1) "Show 1 more reply" else "Show $it more replies" },
    public val new: String = "New",
    public val addReaction: String = "Add a reaction",
    public val reactions: (emoji: String, count: Int) -> String = { emoji, count -> if (count == 1) "$emoji 1 reaction" else "$emoji $count reactions" },
    public val here: (count: Int) -> String = { if (it == 1) "1 person here" else "$it people here" },
    public val active: String = "Active",
    public val away: String = "Away",
    public val follow: String = "Follow",
    public val following: String = "Following",
    public val versions: String = "Version history",
    public val onlyNamed: String = "Only named versions",
    public val currentVersion: String = "Current",
    public val restoreVersion: String = "Restore this version",
    public val noNamedVersions: String = "No named versions yet",
)

/** The [LiteDataLabels] in use, in English unless you provide your own. */
public val LocalLiteDataLabels: ProvidableCompositionLocal<LiteDataLabels> = staticCompositionLocalOf { LiteDataLabels() }

// MARK: Pieces the data and collaboration components share.

/** The color itself, for dots, edges and bars without text. */
@Composable
internal fun LiteDataTone.solid(): Color = with(LiteTheme.colors) {
    when (this@solid) {
        LiteDataTone.Neutral -> fgMuted
        LiteDataTone.Blue -> link
        LiteDataTone.Green -> success
        LiteDataTone.Amber -> warning
        LiteDataTone.Red -> danger
        LiteDataTone.Cyan -> info
    }
}

/** The quiet background for text in the [solid] color. */
@Composable
internal fun LiteDataTone.soft(): Color = with(LiteTheme.colors) {
    when (this@soft) {
        LiteDataTone.Neutral -> muted
        LiteDataTone.Blue -> primarySubtle
        LiteDataTone.Green -> successSubtle
        LiteDataTone.Amber -> warningSubtle
        LiteDataTone.Red -> dangerSubtle
        LiteDataTone.Cyan -> infoSubtle
    }
}

/** Colors that tell people apart: the same in Light and Dark, and dark enough for white text. */
internal val PersonColors: List<Color> = with(LitePrimitives) { listOf(Blue600, Red600, Green600, Amber600, Cyan600, Neutral600) }

@Composable
internal fun Body(text: String, modifier: Modifier = Modifier, color: Color = LiteTheme.colors.fg, weight: FontWeight? = null, lines: Int = Int.MAX_VALUE) {
    Text(text, modifier, color, fontWeight = weight, maxLines = lines, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.bodyMedium)
}

@Composable
internal fun Small(text: String, modifier: Modifier = Modifier, color: Color = LiteTheme.colors.fgMuted, weight: FontWeight? = null, lines: Int = Int.MAX_VALUE) {
    Text(text, modifier, color, fontWeight = weight, maxLines = lines, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.bodySmall)
}

@Composable
internal fun Title(text: String, modifier: Modifier = Modifier, lines: Int = Int.MAX_VALUE) {
    Text(
        text, modifier.semantics { heading() }, LiteTheme.colors.fg, maxLines = lines, overflow = TextOverflow.Ellipsis,
        style = MaterialTheme.typography.titleMedium,
    )
}

/** An icon button with its name for TalkBack. */
@Composable
internal fun IconAction(
    icon: ImageVector,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    tint: Color = LiteTheme.colors.fgMuted,
    onClick: () -> Unit,
) {
    LiteIconButton(onClick, modifier, enabled = enabled) {
        Icon(icon, label, Modifier.size(LitePlatform.IconControl), if (enabled) tint else LiteTheme.colors.fgSubtle)
    }
}

/** The icon in front of the text of a button. */
@Composable
internal fun ButtonIcon(icon: ImageVector) {
    Icon(icon, null, Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline))
}

/** Three dots that open a menu. [items] gets a function that closes it. */
@Composable
internal fun MoreMenu(label: String, modifier: Modifier = Modifier, items: @Composable ColumnScope.(close: () -> Unit) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box(modifier) {
        IconAction(ChatIcons.Dots, label) { open = true }
        LiteDropdownMenu(open, { open = false }) { items { open = false } }
    }
}

internal fun initials(name: String): String = name.trim().split(Regex("\\s+")).let { words ->
    (words.first().take(1) + if (words.size > 1) words.last().take(1) else "").uppercase()
}

/** The picture of somebody, or the letters of the name. */
@Composable
internal fun PersonMark(person: LitePerson, size: Dp, modifier: Modifier = Modifier, ring: Color? = null) {
    val colors = LiteTheme.colors
    val shape = if (ring == null) Modifier else Modifier.border(LiteBorder.Strong, ring, CircleShape).padding(LiteBorder.Strong * 1.5f)
    Box(modifier.size(size).then(shape).clip(CircleShape).background(colors.primarySubtle).hidden(), Alignment.Center) {
        if (person.picture != null) {
            Image(person.picture, contentDescription = null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        } else {
            // The letters belong to the circle, so they keep their size when people make text larger.
            val letters = with(LocalDensity.current) { (size * 0.36f).toSp() }
            Text(initials(person.name), color = colors.link, fontSize = letters, lineHeight = letters, fontWeight = FontWeight.SemiBold, maxLines = 1)
        }
    }
}

@Composable
internal fun Dot(color: Color, modifier: Modifier = Modifier, size: Dp = LiteSpace.S2) {
    Box(modifier.size(size).background(color, CircleShape))
}

@Composable
internal fun Line(modifier: Modifier = Modifier) {
    HorizontalDivider(modifier, color = LiteTheme.colors.line)
}

/** A small rounded label, such as Current. */
@Composable
internal fun Pill(text: String, modifier: Modifier = Modifier, container: Color = LiteTheme.colors.primarySubtle, color: Color = LiteTheme.colors.link) {
    Text(
        text, modifier.background(container, CircleShape).padding(horizontal = LiteSpace.S2, vertical = 2.dp), color,
        maxLines = 1, style = MaterialTheme.typography.labelSmall,
    )
}

/** The language of the device, for days, times and numbers. */
@Composable
internal fun locale(): Locale {
    val configuration = LocalConfiguration.current
    @Suppress("DEPRECATION")
    return (if (Build.VERSION.SDK_INT >= 24) configuration.locales[0] else configuration.locale) ?: Locale.getDefault()
}

/** The list with the item at [from] put at [to]. */
internal fun <T> List<T>.moving(from: Int, to: Int): List<T> = toMutableList().apply { add(to, removeAt(from)) }

/** A part of the screen with a [name] that TalkBack reads before what is in it. */
internal fun Modifier.group(name: String): Modifier = semantics {
    isTraversalGroup = true
    contentDescription = name
}

/** Glides to its new place in the column when the order changes. */
internal fun Modifier.glides(): Modifier = composed {
    val scope = rememberCoroutineScope()
    var target by remember { mutableStateOf<Float?>(null) }
    val place = remember { Animatable(0f) }
    this
        .onPlaced {
            val y = it.positionInParent().y
            val before = target
            target = y
            if (before != null && before != y) {
                scope.launch {
                    // The row is already drawn at its new place, so it starts as far off as it moved.
                    place.snapTo(place.value + before - y)
                    place.animateTo(0f, tween(LitePlatform.MotionSlow))
                }
            }
        }
        .graphicsLayer { translationY = place.value }
}
