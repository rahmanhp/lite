package liteds.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.runtime.Composable
import androidx.compose.ui.test.junit4.createComposeRule
import liteds.tokens.LiteSpace
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters
import org.robolectric.annotation.Config

private val Dollars = LiteChartFormat.currency("USD", 0)
private val Months = listOf("Jan", "Feb", "Mar", "Apr", "May", "Jun")

private fun byMonth(vararg series: List<Int>) = Months.mapIndexed { i, month -> LiteChartValues(month, series.map { it[i].toDouble() }) }

/** Draws the charts in Light and Dark to build/gallery, to look at. */
@RunWith(ParameterizedRobolectricTestRunner::class)
@Config(qualifiers = "w400dp-h800dp-xhdpi")
class ChartGalleryTest(private val dark: Boolean) {
    @get:Rule
    val compose = createComposeRule()

    private fun draw(name: String, tap: String? = null, content: @Composable ColumnScope.() -> Unit) = compose.drawToGallery("chart-$name", dark, tap, content)

    private val thisYear = listOf(4200, 5100, 4800, 6400, 7100, 8300)

    @Test
    fun area() = draw("area", "Apr: This year 6,400, Last year 4,100") {
        LiteAreaChart("Visitors", listOf("This year", "Last year"), byMonth(thisYear, listOf(3100, 3600, 3900, 4100, 4700, 5200)), description = "January to June")
        LiteAreaChart(
            "Visitors by device", listOf("Phone", "Computer", "Tablet"),
            byMonth(listOf(2100, 2700, 2600, 3500, 4000, 4900), listOf(1600, 1800, 1700, 2200, 2400, 2600), listOf(500, 600, 500, 700, 700, 800)), stacked = true,
        )
    }

    @Test
    fun bar() = draw("bar", "May: New 66, Returning 57") {
        LiteBarChart("Orders", listOf("New", "Returning"), byMonth(listOf(42, 58, 51, 74, 66, 88), listOf(31, 36, 44, 49, 57, 62)), description = "New and returning customers")
        LiteBarChart(
            "Revenue by plan", listOf("Starter", "Team", "Business"),
            byMonth(listOf(2400, 2600, 2900, 3100, 3300, 3600), listOf(4100, 4600, 4800, 5600, 6100, 6900), listOf(1800, 1800, 2700, 2700, 3600, 4500)),
            stacked = true, format = Dollars,
        )
    }

    @Test
    fun table() = draw("table") {
        LiteBarChart("Profit", listOf("Shop", "Online"), listOf(LiteChartValues("Q1", 12, 30), LiteChartValues("Q2", -8, 24), LiteChartValues("Q3", 6, -14)), showTable = true)
        LiteBarChart("Stock", listOf("Items"), listOf(LiteChartValues("A very long name", 12), LiteChartValues("Another long name", 9), LiteChartValues("Short", 6), LiteChartValues("Something", 3)))
    }

    @Test
    fun round() = draw("round") {
        LiteDonutChart(
            "Traffic sources",
            listOf(LiteChartItem("Search", 4820.0), LiteChartItem("Direct", 2640.0), LiteChartItem("Social", 1580.0), LiteChartItem("Email", 960.0)),
            description = "Last 30 days", centerLabel = "Visits",
        )
        LiteRadialChart(
            "Storage", listOf(LiteChartItem("Photos", 0.82), LiteChartItem("Files", 0.56), LiteChartItem("Mail", 0.31)),
            description = "Share of each limit in use", max = 1.0, format = LiteChartFormat.Percent,
        )
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
            val data = listOf(12.0, 15.0, 13.0, 18.0, 17.0, 22.0, 21.0, 26.0, 24.0, 31.0)
            LiteSparkline(data, null)
            LiteSparkline(data, null, type = LiteSparklineType.Area, tone = LiteChartTone.Success)
            LiteSparkline(data.reversed(), null, tone = LiteChartTone.Danger)
            LiteSparkline(data, null, type = LiteSparklineType.Bar)
        }
    }

    @Test
    fun radar() = draw("radar", "Battery: Phone A 6, Phone B 9") {
        LiteRadarChart(
            "Phone comparison", listOf("Phone A", "Phone B"),
            listOf(LiteChartValues("Camera", 9, 7), LiteChartValues("Battery", 6, 9), LiteChartValues("Screen", 8, 8), LiteChartValues("Speed", 9, 6), LiteChartValues("Price", 4, 8)),
            description = "Test scores out of 10", max = 10.0,
        )
        LiteGaugeChart(
            "Page speed", 84.0, description = "Score out of 100",
            zones = listOf(LiteGaugeZone(50.0, LiteChartTone.Danger, "Slow"), LiteGaugeZone(80.0, LiteChartTone.Warning, "Fair"), LiteGaugeZone(100.0, LiteChartTone.Success, "Good")),
        )
    }

    @Test
    fun scatter() = draw("scatter", "Headphones: Price $119, Rating 4") {
        LiteScatterChart(
            "Price and rating",
            listOf(
                LiteScatterSeries("Headphones", listOf(39 to 3.4, 59 to 3.8, 89 to 4.1, 119 to 4.0, 149 to 4.4, 199 to 4.6, 249 to 4.5).map { LiteScatterPoint(it.first.toDouble(), it.second) }),
                LiteScatterSeries("Speakers", listOf(29 to 3.1, 49 to 3.9, 79 to 3.6, 99 to 4.3, 159 to 4.1, 219 to 4.8).map { LiteScatterPoint(it.first.toDouble(), it.second) }),
            ),
            "Price", "Rating", xFormat = Dollars,
        )
        LiteWaterfallChart(
            "Cash this quarter",
            listOf(
                LiteWaterfallStep("Start", 24000.0, total = true), LiteWaterfallStep("Sales", 18500.0), LiteWaterfallStep("Refunds", -2600.0),
                LiteWaterfallStep("Pay", -11200.0), LiteWaterfallStep("Ads", -4300.0), LiteWaterfallStep("End", total = true),
            ),
            format = Dollars,
        )
    }

    @Test
    fun heatmap() = draw("heatmap", "Wed, 12: 48") {
        LiteHeatmap(
            "Busy hours", (9..18).map { "$it" },
            listOf(
                LiteHeatmapRow("Mon", 12, 24, 38, 46, 41, 30, 28, 22, 18, 9), LiteHeatmapRow("Tue", 14, 28, 42, 52, 44, 36, 30, 25, 16, 11),
                LiteHeatmapRow("Wed", 10, 22, 35, 48, 47, 33, 26, 21, 19, 12), LiteHeatmapRow("Thu", 16, 31, 45, 58, 51, 40, 35, 27, 20, 14),
                LiteHeatmapRow("Fri", 18, 34, 49, 61, 55, 38, 31, 20, 12, 6),
            ),
            description = "Visits per hour",
        )
        LiteHeatmap(
            "People who come back", listOf("Month 1", "Month 2", "Month 3", "Month 4"),
            listOf(LiteHeatmapRow("Jan", 0.62, 0.48, 0.41, 0.38), LiteHeatmapRow("Feb", 0.65, 0.51, 0.44, null), LiteHeatmapRow("Mar", 0.71, 0.58), LiteHeatmapRow("Apr", 0.74)),
            showValues = true, format = LiteChartFormat.Percent,
        )
    }

    @Test
    fun funnel() = draw("funnel", "Payment: 2,310, of all 55%, of the step before 79%") {
        LiteFunnelChart(
            "Checkout", listOf(LiteChartItem("Cart", 4200.0), LiteChartItem("Address", 2940.0), LiteChartItem("Payment", 2310.0), LiteChartItem("Order", 1890.0)),
            description = "Last 30 days",
        )
        LiteBulletChart(
            "Goals this quarter",
            listOf(
                LiteBulletItem("New customers", 270.0, 250.0, 300.0, listOf(150.0, 225.0)), LiteBulletItem("Demos booked", 84.0, 110.0, 130.0, listOf(60.0, 95.0)),
                LiteBulletItem("Reviews", 46.0, 60.0, 80.0, listOf(30.0, 55.0)),
            ),
        )
    }

    @Test
    fun treemap() = draw("treemap") {
        LiteTreemap(
            "Spending",
            listOf("Salaries" to 48000, "Hosting" to 21000, "Marketing" to 17500, "Office" to 12000, "Travel" to 7400, "Tools" to 6100, "Training" to 3200, "Other" to 1900)
                .map { LiteChartItem(it.first, it.second.toDouble()) },
            description = "This year, by category", format = Dollars,
        )
        LiteSankeyChart(
            "From visit to result",
            listOf(
                LiteChartFlow("Search", "Home", 420.0), LiteChartFlow("Search", "Pricing", 260.0), LiteChartFlow("Social", "Home", 310.0), LiteChartFlow("Email", "Pricing", 180.0),
                LiteChartFlow("Home", "Sign-up", 240.0), LiteChartFlow("Home", "Left", 490.0), LiteChartFlow("Pricing", "Sign-up", 270.0), LiteChartFlow("Pricing", "Left", 170.0),
            ),
        )
    }

    @Test
    fun candlestick() = draw("candlestick", "West: Highest 10, Upper quarter 8, Median 6, Lower quarter 4, Lowest 3") {
        LiteCandlestickChart(
            "Share price",
            listOf(
                LiteCandle("2 Jun", 42.1, 43.4, 41.6, 43.0), LiteCandle("3 Jun", 43.0, 44.2, 42.7, 43.9), LiteCandle("4 Jun", 43.8, 44.0, 42.2, 42.6),
                LiteCandle("5 Jun", 42.6, 43.1, 41.2, 41.5), LiteCandle("6 Jun", 41.7, 43.6, 41.4, 43.3), LiteCandle("9 Jun", 43.4, 45.1, 43.2, 44.8),
                LiteCandle("10 Jun", 44.7, 46.0, 44.1, 45.7), LiteCandle("11 Jun", 45.6, 45.9, 44.0, 44.3), LiteCandle("12 Jun", 44.4, 46.4, 44.2, 46.1), LiteCandle("13 Jun", 46.0, 47.2, 45.5, 46.9),
            ),
            description = "Two weeks in June", format = LiteChartFormat.currency("USD"),
        )
        LiteBoxPlot(
            "Delivery time",
            listOf(
                LiteBoxItem("North", 1.0, 2.0, 3.0, 4.0, 6.0, listOf(9.0)), LiteBoxItem("East", 2.0, 3.0, 5.0, 6.0, 8.0),
                LiteBoxItem("South", 1.0, 2.0, 2.5, 3.5, 5.0, listOf(7.0, 8.0)), LiteBoxItem("West", 3.0, 4.0, 6.0, 8.0, 10.0),
            ),
            description = "Days from order to door",
        )
    }

    companion object {
        @JvmStatic
        @Parameters(name = "dark={0}")
        fun themes() = listOf(false, true)
    }
}
