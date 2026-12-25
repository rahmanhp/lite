import LiteDS
@_spi(Gallery) import LiteDSComponents
import SwiftUI

private let dollars = LiteChartFormat.currency("USD", fractionDigits: 0)

private func byMonth(_ series: [Double]...) -> [LiteChartValues] {
  ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].enumerated().map { i, month in LiteChartValues(month, values: series.map { $0[i] }) }
}

private func dots(_ values: [(Double, Double)]) -> [LiteScatterSeries.Point] { values.map { LiteScatterSeries.Point(x: $0.0, y: $0.1) } }

struct ChartPage: View {
  static let names = [
    "chart-area", "chart-bar", "chart-table", "chart-round", "chart-radar", "chart-scatter", "chart-heatmap", "chart-funnel", "chart-treemap",
    "chart-candlestick",
  ]
  let name: String

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      switch name {
      case "chart-bar": bar
      case "chart-table": table
      case "chart-round": round
      case "chart-radar": radar
      case "chart-scatter": scatter
      case "chart-heatmap": heatmap
      case "chart-funnel": funnel
      case "chart-treemap": treemap
      case "chart-candlestick": candlestick
      default: area
      }
    }
  }

  @ViewBuilder private var area: some View {
    LiteAreaChart(
      "Visitors", description: "January to June", series: ["This year", "Last year"],
      data: byMonth([4200, 5100, 4800, 6400, 7100, 8300], [3100, 3600, 3900, 4100, 4700, 5200])
    )
    .liteChartOpenPoint(3)
    LiteAreaChart(
      "Visitors by device", series: ["Phone", "Computer", "Tablet"],
      data: byMonth([2100, 2700, 2600, 3500, 4000, 4900], [1600, 1800, 1700, 2200, 2400, 2600], [500, 600, 500, 700, 700, 800]), isStacked: true
    )
  }

  @ViewBuilder private var bar: some View {
    LiteBarChart(
      "Orders", description: "New and returning customers", series: ["New", "Returning"], data: byMonth([42, 58, 51, 74, 66, 88], [31, 36, 44, 49, 57, 62])
    )
    .liteChartOpenPoint(4)
    LiteBarChart(
      "Revenue by plan", series: ["Starter", "Team", "Business"],
      data: byMonth([2400, 2600, 2900, 3100, 3300, 3600], [4100, 4600, 4800, 5600, 6100, 6900], [1800, 1800, 2700, 2700, 3600, 4500]), isStacked: true,
      format: dollars
    )
  }

  @ViewBuilder private var table: some View {
    LiteBarChart(
      "Profit", series: ["Shop", "Online"], data: [LiteChartValues("Q1", 12, 30), LiteChartValues("Q2", -8, 24), LiteChartValues("Q3", 6, -14)],
      showsTable: true
    )
    LiteBarChart(
      "Stock", series: ["Items"],
      data: [LiteChartValues("A very long name", 12), LiteChartValues("Another long name", 9), LiteChartValues("Short", 6), LiteChartValues("Something", 3)]
    )
  }

  @ViewBuilder private var round: some View {
    LiteDonutChart(
      "Traffic sources", description: "Last 30 days",
      data: [LiteChartItem("Search", 4820), LiteChartItem("Direct", 2640), LiteChartItem("Social", 1580), LiteChartItem("Email", 960)], centerLabel: "Visits"
    )
    LiteRadialChart(
      "Storage", description: "Share of each limit in use",
      data: [LiteChartItem("Photos", 0.82), LiteChartItem("Files", 0.56), LiteChartItem("Mail", 0.31)], max: 1, format: .percent
    )
    HStack(spacing: LiteTokens.Space.s4) {
      let data: [Double] = [12, 15, 13, 18, 17, 22, 21, 26, 24, 31]
      LiteSparkline(data, size: CGSize(width: 64, height: 24))
      LiteSparkline(data, kind: .area, tone: .success, size: CGSize(width: 64, height: 24))
      LiteSparkline(data.reversed(), tone: .danger, size: CGSize(width: 64, height: 24))
      LiteSparkline(data, kind: .bar, size: CGSize(width: 64, height: 24))
    }
  }

  @ViewBuilder private var radar: some View {
    LiteRadarChart(
      "Phone comparison", description: "Test scores out of 10", series: ["Phone A", "Phone B"],
      data: [
        LiteChartValues("Camera", 9, 7), LiteChartValues("Battery", 6, 9), LiteChartValues("Screen", 8, 8), LiteChartValues("Speed", 9, 6),
        LiteChartValues("Price", 4, 8),
      ], max: 10
    )
    .liteChartOpenPoint(1)
    LiteGaugeChart(
      "Page speed", description: "Score out of 100", value: 84,
      zones: [
        LiteGaugeZone(to: 50, tone: .danger, label: "Slow"), LiteGaugeZone(to: 80, tone: .warning, label: "Fair"),
        LiteGaugeZone(to: 100, tone: .success, label: "Good"),
      ]
    )
  }

  @ViewBuilder private var scatter: some View {
    LiteScatterChart(
      "Price and rating",
      series: [
        LiteScatterSeries("Headphones", points: dots([(39, 3.4), (59, 3.8), (89, 4.1), (119, 4), (149, 4.4), (199, 4.6), (249, 4.5)])),
        LiteScatterSeries("Speakers", points: dots([(29, 3.1), (49, 3.9), (79, 3.6), (99, 4.3), (159, 4.1), (219, 4.8)])),
      ], xLabel: "Price", yLabel: "Rating", xFormat: dollars
    )
    .liteChartOpenPoint(3)
    LiteWaterfallChart(
      "Cash this quarter",
      data: [
        LiteWaterfallStep("Start", 24000, isTotal: true), LiteWaterfallStep("Sales", 18500), LiteWaterfallStep("Refunds", -2600),
        LiteWaterfallStep("Pay", -11200), LiteWaterfallStep("Ads", -4300), LiteWaterfallStep("End", isTotal: true),
      ], format: dollars
    )
  }

  @ViewBuilder private var heatmap: some View {
    LiteHeatmap(
      "Busy hours", description: "Visits per hour", columns: (9...18).map { "\($0)" },
      rows: [
        LiteHeatmapRow("Mon", [12, 24, 38, 46, 41, 30, 28, 22, 18, 9]), LiteHeatmapRow("Tue", [14, 28, 42, 52, 44, 36, 30, 25, 16, 11]),
        LiteHeatmapRow("Wed", [10, 22, 35, 48, 47, 33, 26, 21, 19, 12]), LiteHeatmapRow("Thu", [16, 31, 45, 58, 51, 40, 35, 27, 20, 14]),
        LiteHeatmapRow("Fri", [18, 34, 49, 61, 55, 38, 31, 20, 12, 6]),
      ]
    )
    .liteChartOpenPoint(23)
    LiteHeatmap(
      "People who come back", columns: ["Month 1", "Month 2", "Month 3", "Month 4"],
      rows: [
        LiteHeatmapRow("Jan", [0.62, 0.48, 0.41, 0.38]), LiteHeatmapRow("Feb", [0.65, 0.51, 0.44]), LiteHeatmapRow("Mar", [0.71, 0.58]),
        LiteHeatmapRow("Apr", [0.74]),
      ], showsValues: true, format: .percent
    )
  }

  @ViewBuilder private var funnel: some View {
    LiteFunnelChart(
      "Checkout", description: "Last 30 days",
      data: [LiteChartItem("Cart", 4200), LiteChartItem("Address", 2940), LiteChartItem("Payment", 2310), LiteChartItem("Order", 1890)]
    )
    .liteChartOpenPoint(2)
    LiteBulletChart(
      "Goals this quarter",
      data: [
        LiteBulletItem("New customers", 270, target: 250, max: 300, ranges: [150, 225]),
        LiteBulletItem("Demos booked", 84, target: 110, max: 130, ranges: [60, 95]), LiteBulletItem("Reviews", 46, target: 60, max: 80, ranges: [30, 55]),
      ]
    )
  }

  @ViewBuilder private var treemap: some View {
    LiteTreemap(
      "Spending", description: "This year, by category",
      data: [
        LiteChartItem("Salaries", 48000), LiteChartItem("Hosting", 21000), LiteChartItem("Marketing", 17500), LiteChartItem("Office", 12000),
        LiteChartItem("Travel", 7400), LiteChartItem("Tools", 6100), LiteChartItem("Training", 3200), LiteChartItem("Other", 1900),
      ], format: dollars
    )
    LiteSankeyChart(
      "From visit to result",
      flows: [
        LiteChartFlow(from: "Search", to: "Home", 420), LiteChartFlow(from: "Search", to: "Pricing", 260), LiteChartFlow(from: "Social", to: "Home", 310),
        LiteChartFlow(from: "Email", to: "Pricing", 180), LiteChartFlow(from: "Home", to: "Sign-up", 240), LiteChartFlow(from: "Home", to: "Left", 490),
        LiteChartFlow(from: "Pricing", to: "Sign-up", 270), LiteChartFlow(from: "Pricing", to: "Left", 170),
      ]
    )
  }

  @ViewBuilder private var candlestick: some View {
    LiteCandlestickChart(
      "Share price", description: "Two weeks in June",
      data: [
        LiteCandle("2 Jun", open: 42.1, high: 43.4, low: 41.6, close: 43), LiteCandle("3 Jun", open: 43, high: 44.2, low: 42.7, close: 43.9),
        LiteCandle("4 Jun", open: 43.8, high: 44, low: 42.2, close: 42.6), LiteCandle("5 Jun", open: 42.6, high: 43.1, low: 41.2, close: 41.5),
        LiteCandle("6 Jun", open: 41.7, high: 43.6, low: 41.4, close: 43.3), LiteCandle("9 Jun", open: 43.4, high: 45.1, low: 43.2, close: 44.8),
        LiteCandle("10 Jun", open: 44.7, high: 46, low: 44.1, close: 45.7), LiteCandle("11 Jun", open: 45.6, high: 45.9, low: 44, close: 44.3),
        LiteCandle("12 Jun", open: 44.4, high: 46.4, low: 44.2, close: 46.1), LiteCandle("13 Jun", open: 46, high: 47.2, low: 45.5, close: 46.9),
      ], format: .currency("USD")
    )
    LiteBoxPlot(
      "Delivery time", description: "Days from order to door",
      data: [
        LiteBoxItem("North", lowest: 1, lowerQuarter: 2, median: 3, upperQuarter: 4, highest: 6, outliers: [9]),
        LiteBoxItem("East", lowest: 2, lowerQuarter: 3, median: 5, upperQuarter: 6, highest: 8),
        LiteBoxItem("South", lowest: 1, lowerQuarter: 2, median: 2.5, upperQuarter: 3.5, highest: 5, outliers: [7, 8]),
        LiteBoxItem("West", lowest: 3, lowerQuarter: 4, median: 6, upperQuarter: 8, highest: 10),
      ]
    )
    .liteChartOpenPoint(3)
  }
}
