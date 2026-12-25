package liteds.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDefaults
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.key.key
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.text
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import java.util.Calendar
import java.util.Date
import java.util.UUID
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** What the values of a [LiteFilterField] are. */
public enum class LiteFilterFieldType { Text, Number, Date, Select }

/** How a [LiteFilterRule] compares its field with its value. */
public enum class LiteFilterOperator { Contains, NotContains, Is, IsNot, Equals, More, Less, Before, After, Empty, NotEmpty }

/** Something people can filter by. [options] are the choices of a Select field: an id and its name. */
@Immutable
public class LiteFilterField(
    public val id: String,
    public val label: String,
    public val type: LiteFilterFieldType = LiteFilterFieldType.Text,
    public val options: List<Pair<String, String>> = emptyList(),
) {
    /** The comparisons that fit this field. */
    public val operators: List<LiteFilterOperator>
        get() = when (type) {
            LiteFilterFieldType.Text -> listOf(LiteFilterOperator.Contains, LiteFilterOperator.NotContains, LiteFilterOperator.Is, LiteFilterOperator.IsNot)
            LiteFilterFieldType.Number -> listOf(LiteFilterOperator.Equals, LiteFilterOperator.More, LiteFilterOperator.Less)
            LiteFilterFieldType.Date -> listOf(LiteFilterOperator.Is, LiteFilterOperator.Before, LiteFilterOperator.After)
            LiteFilterFieldType.Select -> listOf(LiteFilterOperator.Is, LiteFilterOperator.IsNot)
        } + listOf(LiteFilterOperator.Empty, LiteFilterOperator.NotEmpty)
}

/** A [LiteFilterRule] or a [LiteFilterGroup]. */
@Immutable
public sealed interface LiteFilterItem {
    public val id: String
}

/** One condition. [value] is text for every type: a number as "500", a date as "2027-01-31", a choice as its id. */
public data class LiteFilterRule(
    override val id: String,
    public val field: String,
    public val operator: LiteFilterOperator,
    public val value: String = "",
) : LiteFilterItem

/** Conditions that all have to be true with [matchAll], or at least one of them without it. */
public data class LiteFilterGroup(
    override val id: String,
    public val matchAll: Boolean = true,
    public val items: List<LiteFilterItem> = emptyList(),
) : LiteFilterItem {
    internal fun with(id: String, next: LiteFilterItem?): LiteFilterGroup =
        copy(items = items.flatMap { if (it.id != id) listOf(it) else listOfNotNull(next) })
}

/**
 * People put a filter together: conditions, and groups of them. The value is plain data, so you can save it or send it to a
 * server. On a phone, open it in a sheet.
 *
 * @param maxDepth how many groups fit in each other. 1 allows no groups inside the list.
 */
@Composable
public fun LiteFilterBuilder(
    fields: List<LiteFilterField>,
    value: LiteFilterGroup,
    onValueChange: (LiteFilterGroup) -> Unit,
    modifier: Modifier = Modifier,
    maxDepth: Int = 2,
) {
    BoxWithConstraints(modifier.fillMaxWidth()) { FilterGroup(fields, value, 1, maxDepth, maxWidth >= 600.dp, onValueChange, null) }
}

private fun newRule(fields: List<LiteFilterField>) = LiteFilterRule(UUID.randomUUID().toString(), fields.first().id, fields.first().operators.first())

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun FilterGroup(
    fields: List<LiteFilterField>,
    group: LiteFilterGroup,
    depth: Int,
    maxDepth: Int,
    wide: Boolean,
    onChange: (LiteFilterGroup) -> Unit,
    onRemove: (() -> Unit)?,
) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LitePlatform.RadiusCard)
    Column(
        Modifier.fillMaxWidth().background(if (depth % 2 == 1) colors.bg else colors.surface, shape).border(LiteBorder.Default, colors.line, shape).padding(LiteSpace.S3),
        Arrangement.spacedBy(LiteSpace.S3),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Body(labels.match, Modifier.padding(end = LiteSpace.S2), colors.fgMuted)
            Choice(labels.match, listOf(labels.matchAll, labels.matchAny), if (group.matchAll) 0 else 1) { onChange(group.copy(matchAll = it == 0)) }
            Spacer(Modifier.weight(1f))
            if (onRemove != null) IconAction(ChatIcons.Cancel, labels.removeGroup, onClick = onRemove)
        }
        if (group.items.isEmpty()) Body(labels.noConditions, color = colors.fgMuted)
        group.items.forEachIndexed { index, item ->
            key(item.id) {
                val change = { next: LiteFilterItem? -> onChange(group.with(item.id, next)) }
                when (item) {
                    is LiteFilterGroup -> FilterGroup(fields, item, depth + 1, maxDepth, wide, change) { change(null) }
                    is LiteFilterRule -> FilterRule(fields, item, labels.removeCondition(index + 1), wide, change)
                }
            }
        }
        FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
            LiteButton({ onChange(group.copy(items = group.items + newRule(fields))) }, variant = LiteButtonVariant.Text) {
                ButtonIcon(ChatIcons.Plus)
                Text(labels.addCondition)
            }
            if (depth < maxDepth) {
                LiteButton(
                    { onChange(group.copy(items = group.items + LiteFilterGroup(UUID.randomUUID().toString(), false, listOf(newRule(fields))))) },
                    variant = LiteButtonVariant.Text,
                ) {
                    ButtonIcon(ChatIcons.Plus)
                    Text(labels.addGroup)
                }
            }
        }
    }
}

@Composable
private fun FilterRule(fields: List<LiteFilterField>, rule: LiteFilterRule, removeLabel: String, wide: Boolean, onChange: (LiteFilterRule?) -> Unit) {
    val labels = LocalLiteNavigationLabels.current
    val field = fields.firstOrNull { it.id == rule.field } ?: fields.first()
    val asks = rule.operator != LiteFilterOperator.Empty && rule.operator != LiteFilterOperator.NotEmpty
    val pickField = @Composable { modifier: Modifier ->
        FieldChoice(labels.field, fields.map { it.label }, fields.indexOf(field), modifier) {
            val next = fields[it]
            onChange(rule.copy(field = next.id, operator = if (rule.operator in next.operators) rule.operator else next.operators.first(), value = ""))
        }
    }
    val pickOperator = @Composable { modifier: Modifier ->
        FieldChoice(labels.rule, field.operators.map(labels.operator), field.operators.indexOf(rule.operator), modifier) { onChange(rule.copy(operator = field.operators[it])) }
    }
    val remove = @Composable { IconAction(ChatIcons.Cancel, removeLabel, Modifier.padding(top = LabelSpace)) { onChange(null) } }
    if (wide) {
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
            pickField(Modifier.weight(1f))
            pickOperator(Modifier.weight(1f))
            if (asks) FilterValue(field, rule, Modifier.weight(1.2f), onChange) else Spacer(Modifier.weight(1.2f))
            remove()
        }
    } else {
        Row(verticalAlignment = Alignment.Top) {
            Column(Modifier.weight(1f), Arrangement.spacedBy(LiteSpace.S1)) {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    pickField(Modifier.weight(1f))
                    pickOperator(Modifier.weight(1f))
                }
                if (asks) FilterValue(field, rule, Modifier.fillMaxWidth(), onChange)
            }
            remove()
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun FilterValue(field: LiteFilterField, rule: LiteFilterRule, modifier: Modifier, onChange: (LiteFilterRule) -> Unit) {
    val labels = LocalLiteNavigationLabels.current
    when (field.type) {
        LiteFilterFieldType.Select -> FieldChoice(labels.value, field.options.map { it.second }, field.options.indexOfFirst { it.first == rule.value }, modifier) {
            onChange(rule.copy(value = field.options[it].first))
        }
        LiteFilterFieldType.Date -> {
            var open by remember { mutableStateOf(false) }
            val locale = locale()
            val day = dayOf(rule.value)
            PickerField(labels.value, day?.text("yMMMd", locale), { open = true }, NavIcons.Calendar, modifier)
            if (open) {
                val colors = LiteTheme.colors
                val state = rememberDatePickerState(day?.let { it.number * 86_400_000L })
                val look = DatePickerDefaults.colors(
                    containerColor = colors.bg, selectedDayContainerColor = colors.primary, selectedDayContentColor = colors.primaryFg,
                    todayContentColor = colors.link, todayDateBorderColor = colors.link, selectedYearContainerColor = colors.primary, selectedYearContentColor = colors.primaryFg,
                )
                DatePickerDialog(
                    { open = false },
                    confirmButton = {
                        LiteButton({
                            state.selectedDateMillis?.let { onChange(rule.copy(value = LiteDay.of(Math.floorDiv(it, 86_400_000L).toInt()).plain())) }
                            open = false
                        }, variant = LiteButtonVariant.Text) { Text(labels.choose) }
                    },
                    dismissButton = { LiteButton({ open = false }, variant = LiteButtonVariant.Text) { Text(labels.cancel) } },
                    colors = look,
                ) { DatePicker(state, title = { Text(labels.chooseDate, Modifier.padding(start = LiteSpace.S6, top = LiteSpace.S4)) }, colors = look) }
            }
        }
        else -> LiteTextField(
            rule.value, { onChange(rule.copy(value = it)) }, modifier, label = { Text(labels.value) }, singleLine = true,
            keyboardOptions = if (field.type == LiteFilterFieldType.Number) KeyboardOptions(keyboardType = KeyboardType.Decimal) else KeyboardOptions.Default,
        )
    }
}

private fun LiteDay.plain() = "$year-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}"

private fun dayOf(text: String): LiteDay? {
    val parts = text.split("-").mapNotNull { it.toIntOrNull() }
    return if (parts.size == 3) LiteDay(parts[0], parts[1], parts[2]) else null
}

/** A field that opens a menu with [options]. */
@Composable
private fun FieldChoice(label: String, options: List<String>, index: Int, modifier: Modifier, onSelect: (Int) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box(modifier) {
        PickerField(label, options.getOrNull(index), { open = true }, ChatIcons.ChevronDown)
        OptionsMenu(open, options, index, { open = false }, onSelect)
    }
}

/** A small button that opens a menu with [options]. */
@Composable
private fun Choice(label: String, options: List<String>, index: Int, onSelect: (Int) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        LiteButton({ open = true }, Modifier.semantics { contentDescription = "$label ${options[index]}" }, LiteButtonVariant.Outlined, contentPadding = PaddingValues(start = LiteSpace.S4, end = LiteSpace.S3)) {
            Text(options[index], Modifier.padding(end = LiteSpace.S2), maxLines = 1)
            Icon(ChatIcons.ChevronDown, null, Modifier.size(LitePlatform.IconInline))
        }
        OptionsMenu(open, options, index, { open = false }, onSelect)
    }
}

@Composable
private fun OptionsMenu(open: Boolean, options: List<String>, index: Int, onClose: () -> Unit, onSelect: (Int) -> Unit) {
    LiteDropdownMenu(open, onClose) {
        options.forEachIndexed { at, option ->
            LiteDropdownMenuItem(
                { Text(option) }, { onClose(); onSelect(at) }, Modifier.semantics { selected = at == index },
                trailingIcon = if (at == index) ({ Icon(CheckIcon, null, Modifier.size(LitePlatform.IconControl), LiteTheme.colors.link) }) else null,
            )
        }
    }
}
