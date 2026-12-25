package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import java.text.NumberFormat
import java.util.Locale
import liteds.components.LiteAreaChart
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteChartFormat
import liteds.components.LiteChartValues
import liteds.components.LiteExposedDropdownMenu
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * One number in [LitePeriodComparisonBlock], with a value for every step of the period. [before] has the values of each period
 * to compare with. The total is their sum, or their average when [isAverage] is true.
 */
public data class LiteComparedNumber(
    val name: String,
    val now: List<Double>,
    val before: List<List<Double>>,
    val isAverage: Boolean = false,
    val lowerIsBetter: Boolean = false,
    val write: (Double) -> String = { NumberFormat.getIntegerInstance().format(it) },
)

/** The words and numbers of [LitePeriodComparisonBlock]. The defaults are an example: replace them with your own. */
public data class LitePeriodComparisonContent(
    val title: String = "Compare periods",
    val back: String = "Back",
    val now: String = "December 2026",
    val with: String = "Compare with",
    val periods: List<String> = listOf("November 2026", "December 2025"),
    val steps: List<String> = listOf("Week 1", "Week 2", "Week 3", "Week 4"),
    val hint: String = "Choose a row to see it in the chart.",
    val before: (String) -> String = { "Before: $it" },
    val numbers: List<LiteComparedNumber> = listOf(
        LiteComparedNumber(
            "Revenue",
            listOf(11200.0, 12400.0, 14100.0, 10500.0),
            listOf(listOf(10100.0, 10600.0, 11200.0, 10400.0), listOf(7800.0, 8300.0, 9600.0, 7100.0)),
            write = { dollars(it, 0) },
        ),
        LiteComparedNumber(
            "Orders",
            listOf(310.0, 342.0, 398.0, 286.0),
            listOf(listOf(298.0, 305.0, 322.0, 300.0), listOf(240.0, 251.0, 290.0, 214.0)),
        ),
        LiteComparedNumber(
            "Average order",
            listOf(36.13, 36.26, 35.43, 36.71),
            listOf(listOf(33.89, 34.75, 34.78, 34.67), listOf(32.5, 33.07, 33.1, 33.18)),
            isAverage = true,
            write = { dollars(it, 2) },
        ),
        LiteComparedNumber(
            "Returns",
            listOf(14.0, 17.0, 21.0, 18.0),
            listOf(listOf(16.0, 15.0, 14.0, 15.0), listOf(15.0, 19.0, 22.0, 17.0)),
            lowerIsBetter = true,
        ),
    ),
)

private fun dollars(value: Double, digits: Int): String =
    NumberFormat.getCurrencyInstance(Locale.US).apply { maximumFractionDigits = digits }.format(value)

/** This month next to another one: every number with its change, and the chosen one week by week. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LitePeriodComparisonBlock(
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LitePeriodComparisonContent = LitePeriodComparisonContent(),
) {
    val colors = LiteTheme.colors
    var period by rememberSaveable { mutableIntStateOf(0) }
    var chosen by rememberSaveable { mutableIntStateOf(0) }
    val number = content.numbers[chosen]

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            LiteExposedDropdownMenu(content.periods, period, { period = it }, content.with, Modifier.fillMaxWidth())
            LiteAreaChart(
                number.name,
                listOf(content.now, content.periods[period]),
                content.steps.mapIndexed { i, step -> LiteChartValues(step, number.now[i], number.before[period][i]) },
                format = LiteChartFormat { value, _ -> number.write(value) },
            )
            Text(content.hint, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            LiteCard(Modifier.fillMaxWidth().selectableGroup(), LiteCardVariant.Outlined, contentPadding = PaddingValues(0.dp)) {
                content.numbers.forEachIndexed { i, one ->
                    if (i > 0) LiteHorizontalDivider()
                    NumberRow(one, period, i == chosen, { chosen = i }, content)
                }
            }
        }
    }
}

@Composable
private fun NumberRow(number: LiteComparedNumber, period: Int, isChosen: Boolean, onChoose: () -> Unit, content: LitePeriodComparisonContent) {
    val colors = LiteTheme.colors
    fun total(values: List<Double>) = if (number.isAverage) values.average() else values.sum()
    val before = total(number.before[period])
    val change = total(number.now) / before - 1
    val percent = NumberFormat.getPercentInstance().apply { maximumFractionDigits = 1 }.format(change)
    val isGood = if (number.lowerIsBetter) change < 0 else change > 0
    Row(
        Modifier
            .fillMaxWidth()
            .background(if (isChosen) colors.primarySubtle else colors.bg)
            .selectable(isChosen, role = Role.RadioButton, onClick = onChoose)
            .padding(LiteSpace.S4),
        Arrangement.spacedBy(LiteSpace.S3),
        Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            Text(number.name, style = MaterialTheme.typography.titleSmall)
            Text(content.before(number.write(before)), color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
        }
        Text(number.write(total(number.now)), style = MaterialTheme.typography.titleMedium)
        Pill(
            if (change > 0) "+$percent" else percent,
            if (isGood) colors.success else colors.danger,
            if (isGood) colors.successSubtle else colors.dangerSubtle,
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

@Composable
private fun Pill(text: String, color: Color, container: Color) {
    Text(
        text,
        Modifier.background(container, CircleShape).padding(horizontal = LiteSpace.S2, vertical = 2.dp),
        color = color,
        style = MaterialTheme.typography.labelMedium,
    )
}
