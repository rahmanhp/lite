import SwiftUI
import XCTest

@testable import LiteDSComponents

@MainActor
final class ChartTests: XCTestCase {
  private let us = Locale(identifier: "en_US")

  func testTicksAreRound() {
    XCTAssertEqual(ChartMath.niceTicks(0, 8300), [0, 2500, 5000, 7500, 10000])
    XCTAssertEqual(ChartMath.niceTicks(-8, 30), [-10, 0, 10, 20, 30])
    XCTAssertEqual(ChartMath.niceTicks(0, 0), [0, 1])
    XCTAssertEqual(ChartMath.ticks([]), [0, 1])
    XCTAssertEqual(ChartMath.niceTicks(0, 0.6).count, 4)
  }

  func testStacksGrowAwayFromZero() {
    func pairs(_ values: [Double], _ stacked: Bool) -> [[Double]] { ChartMath.spans(values, stacked: stacked).map { [$0.from, $0.to] } }
    XCTAssertEqual(pairs([3, -2, 4, -1], true), [[0, 3], [0, -2], [3, 7], [-2, -3]])
    XCTAssertEqual(pairs([3, -2], false), [[0, 3], [0, -2]])
  }

  func testWaterfallKeepsTheBalance() {
    let steps = [
      LiteWaterfallStep("Start", 20, isTotal: true), LiteWaterfallStep("Sales", 15), LiteWaterfallStep("Pay", -10), LiteWaterfallStep("End", isTotal: true),
    ]
    XCTAssertEqual(ChartMath.waterfall(steps).map { [$0.from, $0.to] }, [[0, 20], [20, 35], [35, 25], [0, 25]])
  }

  func testTreemapFillsTheBox() {
    let size = CGSize(width: 360, height: 220)
    let tiles = ChartMath.treemap([48, 21, 17, 12, 7, 3], in: size)
    XCTAssertEqual(tiles.count, 6)
    XCTAssertEqual(tiles.reduce(0) { $0 + $1.width * $1.height }, 360 * 220, accuracy: 0.1)
    for a in tiles.indices {
      for b in tiles.indices where a < b {
        XCTAssertFalse(tiles[a].insetBy(dx: 0.01, dy: 0.01).intersects(tiles[b].insetBy(dx: 0.01, dy: 0.01)))
      }
    }
    XCTAssertTrue(ChartMath.treemap([], in: size).isEmpty)
  }

  func testSankeyPutsBlocksInColumns() {
    let layout = SankeyLayout([LiteChartFlow(from: "Search", to: "Home", 4), LiteChartFlow(from: "Email", to: "Home", 2), LiteChartFlow(from: "Home", to: "Left", 5)])
    XCTAssertEqual(layout.nodes.map(\.name), ["Search", "Email", "Home", "Left"])
    XCTAssertEqual(layout.nodes[2].value, 6)
    XCTAssertEqual(layout.nodes[0].frame.minX, layout.nodes[1].frame.minX)
    XCTAssertTrue(layout.nodes[3].isLast)
    XCTAssertEqual(layout.flows[0].end.y + layout.flows[0].height, layout.flows[1].end.y, accuracy: 0.0001)
    XCTAssertEqual(layout.mark(at: CGPoint(x: layout.nodes[2].frame.midX, y: layout.nodes[2].frame.midY)), 2)
    // A loop does not go on for ever.
    XCTAssertEqual(SankeyLayout([LiteChartFlow(from: "A", to: "B", 1), LiteChartFlow(from: "B", to: "A", 1)]).nodes.count, 2)
  }

  func testZonesAndSteps() {
    let zones = [LiteGaugeZone(to: 50, tone: .danger, label: "Slow"), LiteGaugeZone(to: 100, tone: .success, label: "Good")]
    XCTAssertEqual(LiteGaugeChart.zone(50, zones)?.label, "Slow")
    XCTAssertEqual(LiteGaugeChart.zone(120, zones)?.label, "Good")
    XCTAssertEqual([0, 5, 10].map { ChartMath.heatStep($0, 0, 10) }, [0, 2, 4])
    XCTAssertEqual(ChartMath.heatStep(3, 3, 3), 0)
  }

  func testNumbersAreWritten() {
    XCTAssertEqual(LiteChartFormat.number.write(8300, us), "8,300")
    XCTAssertEqual(LiteChartFormat.number.short(20_000, us), "20K")
    XCTAssertEqual(LiteChartFormat.percent.write(0.62, us), "62%")
    XCTAssertEqual(LiteChartFormat.currency("USD", fractionDigits: 0).write(24_000, us), "$24,000")
    XCTAssertEqual(LiteChartFormat.currency("USD").short(24_000, us), "$24K")
  }

  func testAFingerPicksTheNearestPoint() {
    let points = [0.1, 0.5, 0.9].map { ChartPoint(at: CGPoint(x: $0, y: 0.5), label: "", rows: []) }
    let size = CGSize(width: 200, height: 100)
    XCTAssertEqual(ChartPick.across.find(points, at: CGPoint(x: 150, y: 0), in: size), 2)
    XCTAssertEqual(ChartPick.near.find(points, at: CGPoint(x: 105, y: 60), in: size), 1)
    XCTAssertNil(ChartPick.near.find(points, at: CGPoint(x: 60, y: 0), in: size))
    XCTAssertNil(ChartPick.across.find([], at: .zero, in: size))
  }

  #if os(macOS)
  func testEmptyChartsDraw() {
    let charts = VStack {
      LiteAreaChart("A", series: [], data: [])
      LiteBarChart("B", series: ["New"], data: [])
      LiteDonutChart("C", data: [])
      LiteRadialChart("D", data: [])
      LiteTreemap("E", data: [])
      LiteSankeyChart("F", flows: [])
      LiteHeatmap("G", columns: [], rows: [])
      LiteScatterChart("H", series: [], xLabel: "x", yLabel: "y")
      LiteRadarChart("I", series: [], data: [])
      Group {
        LiteSparkline([])
        LiteFunnelChart("J", data: [])
        LiteBulletChart("K", data: [])
        LiteCandlestickChart("L", data: [])
        LiteBoxPlot("M", data: [])
        LiteWaterfallChart("N", data: [])
      }
    }
    XCTAssertNotNil(ImageRenderer(content: charts.frame(width: 400)).nsImage)
  }
  #endif
}
