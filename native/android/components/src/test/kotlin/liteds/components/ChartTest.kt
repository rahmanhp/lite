package liteds.components

import androidx.compose.foundation.layout.Column
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.hasStateDescription
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performKeyInput
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.pressKey
import java.util.Locale
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class ChartTest {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun ticksAreRound() {
        assertEquals(listOf(0.0, 2500.0, 5000.0, 7500.0, 10000.0), niceTicks(0.0, 8300.0))
        assertEquals(listOf(0.0, 0.2, 0.4, 0.6), niceTicks(0.0, 0.6))
        assertEquals(listOf(-10.0, 0.0, 10.0, 20.0, 30.0), niceTicks(-8.0, 30.0))
        assertEquals(listOf(0.0, 1.0), niceTicks(0.0, 0.0))
        assertEquals(listOf(0.0, 1.0), ticksFor(emptyList()))
        assertTrue(niceTicks(41.2, 47.2).first() <= 41.2)
    }

    @Test
    fun stacksGrowAwayFromZero() {
        assertEquals(listOf(0.0 to 3.0, 0.0 to -2.0, 3.0 to 7.0, -2.0 to -3.0), spans(listOf(3.0, -2.0, 4.0, -1.0), stacked = true))
        assertEquals(listOf(0.0 to 3.0, 0.0 to -2.0), spans(listOf(3.0, -2.0), stacked = false))
    }

    @Test
    fun waterfallKeepsTheBalance() {
        val steps = listOf(LiteWaterfallStep("Start", 20.0, total = true), LiteWaterfallStep("Sales", 15.0), LiteWaterfallStep("Pay", -10.0), LiteWaterfallStep("End", total = true))
        assertEquals(listOf(0.0 to 20.0, 20.0 to 35.0, 35.0 to 25.0, 0.0 to 25.0), waterfall(steps))
    }

    @Test
    fun treemapFillsTheBox() {
        val tiles = treemap(listOf(48.0, 21.0, 17.0, 12.0, 7.0, 3.0), 360f, 220f)
        assertEquals(6, tiles.size)
        assertEquals(360f * 220f, tiles.sumOf { (it.width * it.height).toDouble() }.toFloat(), 1f)
        assertEquals(48f / 108 * 360 * 220, tiles[0].width * tiles[0].height, 1f)
        for (a in tiles) for (b in tiles) if (a !== b) assertTrue(!a.deflate(0.01f).overlaps(b.deflate(0.01f)))
        assertTrue(treemap(emptyList(), 360f, 220f).isEmpty())
    }

    @Test
    fun sankeyPutsBlocksInColumns() {
        val (nodes, flows) = sankey(listOf(LiteChartFlow("Search", "Home", 4.0), LiteChartFlow("Email", "Home", 2.0), LiteChartFlow("Home", "Left", 5.0)))
        assertEquals(listOf("Search", "Email", "Home", "Left"), nodes.map { it.name })
        assertEquals(6.0, nodes[2].value, 0.0)
        assertEquals(nodes[0].x, nodes[1].x, 0f)
        assertTrue(nodes[3].last)
        // The two flows into Home lie on top of each other, and nothing leaves the plot.
        assertEquals(flows[0].y2 + flows[0].height, flows[1].y2, 1e-4f)
        assertTrue(nodes.all { it.y >= -1e-4f && it.y + it.height <= 1.0001f })
        // A loop does not go on for ever.
        assertEquals(2, sankey(listOf(LiteChartFlow("A", "B", 1.0), LiteChartFlow("B", "A", 1.0))).first.size)
    }

    @Test
    fun zonesAndSteps() {
        val zones = listOf(LiteGaugeZone(50.0, LiteChartTone.Danger, "Slow"), LiteGaugeZone(100.0, LiteChartTone.Success, "Good"))
        assertEquals("Slow", zone(50.0, zones)?.label)
        assertEquals("Good", zone(120.0, zones)?.label)
        assertEquals(listOf(0, 2, 4), listOf(0.0, 5.0, 10.0).map { heatStep(it, 0.0, 10.0) })
        assertEquals(0, heatStep(3.0, 3.0, 3.0))
    }

    @Test
    fun numbersAreWritten() {
        assertEquals("8,300", LiteChartFormat.Number.write(8300.0, Locale.US))
        assertEquals("62%", LiteChartFormat.Percent.write(0.62, Locale.US))
        assertEquals("$24,000", LiteChartFormat.currency("USD", 0).write(24000.0, Locale.US))
        assertEquals("$24K", LiteChartFormat.currency("USD").short?.invoke(24000.0, Locale.US))
        assertEquals("20K", LiteChartFormat.Number.short?.invoke(20000.0, Locale.US))
    }

    @OptIn(ExperimentalTestApi::class)
    @Test
    fun valuesCanBeReadAndChosen() {
        compose.setContent {
            LiteMaterialTheme { LiteBarChart("Orders", listOf("New", "Returning"), listOf(LiteChartValues("Jan", 42, 31), LiteChartValues("Feb", 58, 36)), showTable = true) }
        }
        val plot = compose.onNodeWithContentDescription("Orders")
        compose.onNodeWithContentDescription("Feb: New 58, Returning 36").performClick()
        plot.assert(hasStateDescription("Feb: New 58, Returning 36"))
        compose.onNodeWithContentDescription("Feb: New 58, Returning 36").performClick()
        plot.assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.StateDescription))
        plot.performSemanticsAction(SemanticsActions.RequestFocus)
        plot.performKeyInput { pressKey(Key.DirectionRight) }
        plot.assert(hasStateDescription("Jan: New 42, Returning 31"))
        plot.performKeyInput { pressKey(Key.DirectionRight) }
        plot.assert(hasStateDescription("Feb: New 58, Returning 36"))
        plot.performKeyInput { pressKey(Key.Escape) }
        plot.assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.StateDescription))
        compose.onNodeWithText("Name").assertExists()
    }

    @Test
    fun emptyChartsDraw() {
        compose.setContent {
            LiteMaterialTheme {
                Column {
                    LiteAreaChart("A", emptyList(), emptyList())
                    LiteBarChart("B", emptyList(), emptyList())
                    LiteDonutChart("C", emptyList())
                    LiteTreemap("D", emptyList())
                    LiteSankeyChart("E", emptyList())
                    LiteHeatmap("F", emptyList(), emptyList())
                    LiteScatterChart("G", emptyList(), "x", "y")
                    LiteRadarChart("H", emptyList(), emptyList())
                    LiteSparkline(emptyList(), null)
                    LiteFunnelChart("I", emptyList())
                    LiteCandlestickChart("J", emptyList())
                }
            }
        }
        compose.onNodeWithText("J").assertExists()
    }
}
