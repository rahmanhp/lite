package liteds.blocks

import android.text.format.DateFormat
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCheckbox
import liteds.components.LiteComment
import liteds.components.LiteCommentActions
import liteds.components.LiteCommentThread
import liteds.components.LiteDay
import liteds.components.LiteExposedDropdownMenu
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteInlineEdit
import liteds.components.LitePeoplePicker
import liteds.components.LitePerson
import liteds.components.LiteTagInput
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One step of a task. */
public data class LiteTaskStep(val id: String, val title: String, val isDone: Boolean = false)

/** The task in [LiteTaskDetailBlock]. [state] is a place in the states of [LiteTaskDetailContent]. */
public data class LiteTaskDetails(
    val title: String,
    val state: Int,
    val steps: List<LiteTaskStep>,
    val people: List<LitePerson>,
    val due: LiteDay?,
    val labels: List<String>,
)

/** The words of [LiteTaskDetailBlock]. The defaults are an example: replace them with your own. */
public data class LiteTaskDetailContent(
    val project: String = "Website refresh",
    val back: String = "Back",
    val name: String = "Task name",
    val text: String = "The last item is cut off below 360 pixels. Let the menu scroll, and keep the sign-up button in view.",
    val done: String = "Mark as done",
    val open: String = "Open again",
    val steps: String = "Steps",
    val count: (done: Int, total: Int) -> String = { done, total -> "$done of $total" },
    val state: String = "State",
    /** From new to done: the last one means that the task is done. */
    val states: List<String> = listOf("To do", "In progress", "Review", "Done"),
    val people: String = "People",
    val team: List<LitePerson> = listOf(
        LitePerson("dina", "Dina Kusuma", "Design"),
        LitePerson("bima", "Bima Surya", "Engineering"),
        LitePerson("nadia", "Nadia Lestari", "Marketing"),
    ),
    val due: String = "Due",
    val noDate: String = "No date",
    val setDate: String = "Set",
    val cancel: String = "Cancel",
    val labels: String = "Labels",
    val talk: String = "Comments",
)

/**
 * One task in full: a name to edit in place, steps, the facts, and the talk about it.
 *
 * @param comments the talk, oldest first. [commentActions] say what people can do with it.
 * @param me the person who looks.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteTaskDetailBlock(
    task: LiteTaskDetails,
    onTaskChange: (LiteTaskDetails) -> Unit,
    comments: List<LiteComment>,
    commentActions: LiteCommentActions,
    me: LitePerson,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteTaskDetailContent = LiteTaskDetailContent(),
) {
    val colors = LiteTheme.colors
    val isDone = task.state == content.states.lastIndex
    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.project) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).imePadding().verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            LiteInlineEdit(
                task.title,
                {
                    onTaskChange(task.copy(title = it))
                    true
                },
                content.name,
                required = true,
                style = MaterialTheme.typography.titleLarge,
            )
            Text(content.text)
            LiteButton(
                { onTaskChange(task.copy(state = if (isDone) 1 else content.states.lastIndex)) },
                Modifier.fillMaxWidth(),
                if (isDone) LiteButtonVariant.Tonal else LiteButtonVariant.Filled,
            ) {
                Icon(LiteBlockIcons.CheckCircle, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline))
                Text(if (isDone) content.open else content.done)
            }
            Column {
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                    Heading(content.steps)
                    Text(content.count(task.steps.count { it.isDone }, task.steps.size), color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                }
                task.steps.forEach { step ->
                    LiteCheckbox(
                        step.isDone,
                        { on -> onTaskChange(task.copy(steps = task.steps.map { if (it.id == step.id) it.copy(isDone = on) else it })) },
                        step.title,
                        Modifier.fillMaxWidth(),
                    )
                }
            }
            LiteHorizontalDivider()
            LiteExposedDropdownMenu(content.states, task.state, { onTaskChange(task.copy(state = it)) }, content.state, Modifier.fillMaxWidth())
            LitePeoplePicker(content.team, task.people, { onTaskChange(task.copy(people = it)) }, content.people, Modifier.fillMaxWidth())
            DueField(task.due, content) { onTaskChange(task.copy(due = it)) }
            LiteTagInput(task.labels, { onTaskChange(task.copy(labels = it)) }, content.labels, Modifier.fillMaxWidth())
            LiteHorizontalDivider()
            Heading(content.talk)
            LiteCommentThread(comments, commentActions, me = me)
        }
    }
}

@Composable
private fun Heading(text: String) {
    Text(text, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
}

/** The day as a field: one tap opens the calendar of Android. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DueField(due: LiteDay?, content: LiteTaskDetailContent, onChange: (LiteDay?) -> Unit) {
    var isOpen by rememberSaveable { mutableStateOf(false) }
    val text = due?.let(::dayText) ?: content.noDate
    Box {
        LiteTextField(
            text,
            {},
            Modifier.fillMaxWidth().clearAndSetSemantics {},
            label = { Text(content.due) },
            trailingIcon = { Icon(LiteBlockIcons.Calendar, contentDescription = null) },
            readOnly = true,
            singleLine = true,
        )
        Box(
            Modifier.matchParentSize().clickable(role = Role.Button) { isOpen = true }.semantics { contentDescription = "${content.due}, $text" },
        )
    }
    if (isOpen) {
        val dates = rememberDatePickerState(initialSelectedDateMillis = due?.let(::millisOf))
        DatePickerDialog(
            onDismissRequest = { isOpen = false },
            confirmButton = {
                LiteButton(
                    {
                        isOpen = false
                        onChange(dates.selectedDateMillis?.let(::dayOf))
                    },
                    variant = LiteButtonVariant.Text,
                ) { Text(content.setDate) }
            },
            dismissButton = { LiteButton({ isOpen = false }, variant = LiteButtonVariant.Text) { Text(content.cancel) } },
        ) { DatePicker(dates) }
    }
}

// The Material calendar counts in milliseconds of the UTC day.
private fun utc() = Calendar.getInstance(TimeZone.getTimeZone("UTC"))

private fun millisOf(day: LiteDay): Long = utc().apply {
    clear()
    set(day.year, day.month - 1, day.day)
}.timeInMillis

private fun dayOf(millis: Long): LiteDay =
    utc().apply { timeInMillis = millis }.let { LiteDay(it.get(Calendar.YEAR), it.get(Calendar.MONTH) + 1, it.get(Calendar.DAY_OF_MONTH)) }

private fun dayText(day: LiteDay): String {
    val locale = Locale.getDefault()
    return SimpleDateFormat(DateFormat.getBestDateTimePattern(locale, "yMMMd"), locale)
        .apply { timeZone = TimeZone.getTimeZone("UTC") }
        .format(Date(millisOf(day)))
}
