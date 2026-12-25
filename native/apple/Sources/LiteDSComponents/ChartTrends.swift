import LiteDS
import SwiftUI

// MARK: Area and bars

/// What Area Chart and Bar Chart share: names of the series and the values.
private struct SeriesData {
  let series: [String]
  let data: [LiteChartValues]
  let isStacked: Bool
  let format: LiteChartFormat

  var hasTotal: Bool { isStacked && series.count > 1 }

  var spans: [[ChartMath.Span]] { data.map { row in ChartMath.spans(series.indices.map(row.value), stacked: isStacked) } }

  func total(_ row: LiteChartValues) -> Double { row.values.reduce(0, +) }

  func table(_ style: ChartStyle) -> ChartTable {
    ChartTable(
      columns: [style.words.name] + series + (hasTotal ? [style.words.total] : []),
      rows: data.map { row in
        (row.label, series.indices.map { style.write(row.value($0), format) } + (hasTotal ? [style.write(total(row), format)] : []))
      }
    )
  }

  func rows(_ row: LiteChartValues, _ style: ChartStyle) -> [ChartPoint.Row] {
    series.indices.map { ChartPoint.Row(value: style.write(row.value($0), format), label: series.count > 1 ? series[$0] : nil, color: style.color($0)) }
      + (hasTotal ? [ChartPoint.Row(value: style.write(total(row), format), label: style.words.total)] : [])
  }
}

private struct SeriesLegend: View {
  let series: [String]
  private var style = ChartStyle()

  init(_ series: [String]) { self.series = series }

  var body: some View {
    if series.count > 1 { ChartLegend(items: series.indices.map { LegendItem(label: series[$0], color: style.color($0)) }) }
  }
}

/// Lines over a light fill for a trend over time, with one series or a few.
public struct LiteAreaChart: View {
  private let title: String
  private let description: String?
  private let content: SeriesData
  private let height: CGFloat
  private let showsTable: Bool
  private var style = ChartStyle()

  /// - Parameters:
  ///   - title: What the chart measures, such as "Visitors".
  ///   - series: The names of the series, in the order of the values.
  ///   - isStacked: Adds the series up, so the top line is the total.
  ///   - showsTable: Shows a table with the numbers under the chart.
  public init(
    _ title: String, description: String? = nil, series: [String], data: [LiteChartValues], isStacked: Bool = false, height: CGFloat = 180,
    format: LiteChartFormat = .number, showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    content = SeriesData(series: series, data: data, isStacked: isStacked, format: format)
    self.height = height
    self.showsTable = showsTable
  }

  public var body: some View {
    let (series, data, spans) = (content.series, content.data, content.spans)
    let ticks = ChartMath.ticks(spans.joined().flatMap { [$0.from, $0.to] })
    let x = { (i: Int) -> CGFloat in data.count > 1 ? CGFloat(i) / CGFloat(data.count - 1) : 0.5 }
    let y = { (value: Double) -> CGFloat in 1 - ChartMath.part(value, of: ticks) }
    let points = data.indices.map { i in
      ChartPoint(at: CGPoint(x: x(i), y: y(spans[i].map(\.to).max() ?? 0)), label: data[i].label, rows: content.rows(data[i], style))
    }
    ChartCard(title: title, description: description, table: showsTable ? content.table(style) : nil) {
      ChartAxes(
        title: title, ticks: ticks, numbers: style.axis(ticks, content.format), across: data.indices.map { AxisLabel(at: x($0), text: data[$0].label) },
        points: points, height: height, isThin: true
      ) { context, size, active in
        let place = { (i: Int, value: Double) in CGPoint(x: x(i) * size.width, y: y(value) * size.height) }
        for s in series.indices {
          let top = data.indices.map { place($0, spans[$0][s].to) }
          // Fills on top of each other turn muddy, so only the first series has one when they are not stacked.
          if content.isStacked || s == 0 {
            let bottom = data.indices.reversed().map { place($0, spans[$0][s].from) }
            context.fill(Path(top + bottom, isClosed: true), with: .color(style.color(s).opacity(content.isStacked ? 0.25 : 0.1)))
          }
          context.trend(top, style.color(s))
        }
        if let active {
          let x = x(active) * size.width
          context.line(from: CGPoint(x: x, y: 0), to: CGPoint(x: x, y: size.height), LiteTokens.Color.lineStrong)
          for s in series.indices { context.dot(place(active, spans[active][s].to), style.color(s)) }
        }
      }
      SeriesLegend(series)
    }
  }
}

/// Bars to compare the values of a few places: side by side, or stacked to compare totals and their parts.
public struct LiteBarChart: View {
  private let title: String
  private let description: String?
  private let content: SeriesData
  private let height: CGFloat
  private let showsTable: Bool
  private var style = ChartStyle()

  /// - Parameters:
  ///   - title: What the chart measures, such as "Orders".
  ///   - series: The names of the series, in the order of the values.
  ///   - isStacked: Puts the bars of a place on top of each other.
  ///   - showsTable: Shows a table with the numbers under the chart.
  public init(
    _ title: String, description: String? = nil, series: [String], data: [LiteChartValues], isStacked: Bool = false, height: CGFloat = 180,
    format: LiteChartFormat = .number, showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    content = SeriesData(series: series, data: data, isStacked: isStacked, format: format)
    self.height = height
    self.showsTable = showsTable
  }

  public var body: some View {
    let (series, data, spans) = (content.series, content.data, content.spans)
    let ticks = ChartMath.ticks(spans.joined().flatMap { [$0.from, $0.to] })
    let points = data.indices.map { i in
      let top = max(0, spans[i].map(\.to).max() ?? 0)
      return ChartPoint(
        at: CGPoint(x: (CGFloat(i) + 0.5) / CGFloat(data.count), y: 1 - ChartMath.part(top, of: ticks)), label: data[i].label,
        rows: content.rows(data[i], style)
      )
    }
    ChartCard(title: title, description: description, table: showsTable ? content.table(style) : nil) {
      ChartAxes(
        title: title, ticks: ticks, numbers: style.axis(ticks, content.format), across: points.map { AxisLabel(at: $0.at.x, text: $0.label) },
        points: points, height: height
      ) { context, size, active in
        context.band(active, of: data.count, in: size)
        for i in data.indices { bars(spans[i], at: points[i].at.x * size.width, ticks, context, size) }
      }
      SeriesLegend(series)
    }
  }

  private func bars(_ spans: [ChartMath.Span], at center: CGFloat, _ ticks: [Double], _ context: GraphicsContext, _ size: CGSize) {
    let gap: CGFloat = 2
    let slots = content.isStacked ? 1 : CGFloat(max(1, spans.count))
    let width = min(24, (size.width / CGFloat(content.data.count) * 0.75 - gap * (slots - 1)) / slots)
    let start = center - (width * slots + gap * (slots - 1)) / 2 + width / 2
    let (top, bottom) = (spans.map(\.to).max() ?? 0, spans.map(\.to).min() ?? 0)
    for (s, span) in spans.enumerated() where span.from != span.to {
      // Parts of a stack keep a small gap, and only the end of the stack is round.
      let lift = content.isStacked && span.from != 0 ? gap / size.height * (span.to > span.from ? 1 : -1) : 0
      let isEnd = !content.isStacked || (span.to > 0 && span.to == top) || (span.to < 0 && span.to == bottom)
      context.bar(
        at: start + (content.isStacked ? 0 : CGFloat(s) * (width + gap)), width: width, from: ChartMath.part(span.from, of: ticks) + lift,
        to: ChartMath.part(span.to, of: ticks), in: size, style.color(s), isRound: isEnd
      )
    }
  }
}

// MARK: Waterfall

/// How a number got from its start to its end, one gain or loss at a time.
public struct LiteWaterfallChart: View {
  private let title: String
  private let description: String?
  private let data: [LiteWaterfallStep]
  private let height: CGFloat
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  public init(
    _ title: String, description: String? = nil, data: [LiteWaterfallStep], height: CGFloat = 200, format: LiteChartFormat = .number,
    showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    self.data = data
    self.height = height
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let steps = ChartMath.waterfall(data)
    let ticks = ChartMath.ticks(steps.flatMap { [$0.from, $0.to] })
    let at = { (value: Double) in ChartMath.part(value, of: ticks) }
    let points = data.indices.map { i in
      ChartPoint(
        at: CGPoint(x: (CGFloat(i) + 0.5) / CGFloat(data.count), y: 1 - at(max(steps[i].from, steps[i].to))), label: data[i].label,
        rows: [ChartPoint.Row(value: change(i, steps[i]), color: color(i, steps[i]))]
          + (data[i].isTotal ? [] : [ChartPoint.Row(value: style.write(steps[i].to, format), label: style.words.balance)])
      )
    }
    ChartCard(title: title, description: description, table: showsTable ? table(steps) : nil) {
      ChartAxes(
        title: title, ticks: ticks, numbers: style.axis(ticks, format), across: points.map { AxisLabel(at: $0.at.x, text: $0.label) }, points: points,
        height: height
      ) { context, size, active in
        context.band(active, of: data.count, in: size)
        let width = min(24, size.width / CGFloat(data.count) * 0.6)
        for i in data.indices {
          let x = points[i].at.x * size.width
          if i < data.count - 1 {
            let y = size.height * (1 - at(steps[i].to))
            context.line(from: CGPoint(x: x, y: y), to: CGPoint(x: points[i + 1].at.x * size.width, y: y), LiteTokens.Color.fgSubtle)
          }
          context.bar(at: x, width: width, from: at(steps[i].from), to: at(steps[i].to), in: size, color(i, steps[i]))
        }
      }
      ChartLegend(items: [
        LegendItem(label: style.words.total, color: style.color(0)), LegendItem(label: style.words.increase, color: LiteTokens.Color.success),
        LegendItem(label: style.words.decrease, color: LiteTokens.Color.danger),
      ])
    }
  }

  private func color(_ i: Int, _ step: ChartMath.Span) -> Color {
    data[i].isTotal ? style.color(0) : step.to >= step.from ? LiteTokens.Color.success : LiteTokens.Color.danger
  }

  private func change(_ i: Int, _ step: ChartMath.Span) -> String {
    (!data[i].isTotal && step.to > step.from ? "+" : "") + style.write(step.to - step.from, format)
  }

  private func table(_ steps: [ChartMath.Span]) -> ChartTable {
    ChartTable(
      columns: [style.words.name, style.words.value, style.words.balance],
      rows: data.indices.map { (data[$0].label, [change($0, steps[$0]), style.write(steps[$0].to, format)]) }
    )
  }
}

// MARK: Candlestick

/// The open, high, low and close of a price per day. Days up are hollow, days down are filled.
public struct LiteCandlestickChart: View {
  private let title: String
  private let description: String?
  private let data: [LiteCandle]
  private let height: CGFloat
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  public init(
    _ title: String, description: String? = nil, data: [LiteCandle], height: CGFloat = 220, format: LiteChartFormat = .number, showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    self.data = data
    self.height = height
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let words = style.words
    let ticks = ChartMath.ticks(data.flatMap { [$0.low, $0.high] }, fromZero: false)
    let points = data.indices.map { i in
      let day = data[i]
      let rows = [(day.open, words.open), (day.high, words.high), (day.low, words.low), (day.close, words.close)]
      return ChartPoint(
        at: CGPoint(x: (CGFloat(i) + 0.5) / CGFloat(data.count), y: 1 - ChartMath.part(day.high, of: ticks)), label: day.label,
        rows: rows.map { ChartPoint.Row(value: style.write($0.0, format), label: $0.1) }
      )
    }
    let table = ChartTable(
      columns: [words.name, words.open, words.high, words.low, words.close],
      rows: data.map { day in (day.label, [day.open, day.high, day.low, day.close].map { style.write($0, format) }) }
    )
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      ChartAxes(
        title: title, ticks: ticks, numbers: style.axis(ticks, format), across: points.map { AxisLabel(at: $0.at.x, text: $0.label) }, points: points,
        height: height, isThin: true
      ) { context, size, active in
        context.band(active, of: data.count, in: size)
        for i in data.indices { candle(data[i], at: points[i].at.x * size.width, ticks, context, size) }
      }
      ChartLegend(items: [
        LegendItem(label: words.up, color: LiteTokens.Color.success, isHollow: true), LegendItem(label: words.down, color: LiteTokens.Color.danger),
      ])
    }
  }

  private func candle(_ day: LiteCandle, at x: CGFloat, _ ticks: [Double], _ context: GraphicsContext, _ size: CGSize) {
    let isUp = day.close >= day.open
    let color = isUp ? LiteTokens.Color.success : LiteTokens.Color.danger
    let y = { (value: Double) in size.height * (1 - ChartMath.part(value, of: ticks)) }
    let width = min(12, size.width / CGFloat(data.count) * 0.6)
    context.line(from: CGPoint(x: x, y: y(day.high)), to: CGPoint(x: x, y: y(day.low)), color)
    let top = y(max(day.open, day.close))
    let body = CGRect(x: x - width / 2, y: top, width: width, height: max(2, y(min(day.open, day.close)) - top))
    context.fill(Path(body), with: .color(isUp ? LiteTokens.Color.bg : color))
    context.stroke(Path(body.insetBy(dx: 0.5, dy: 0.5)), with: .color(color), lineWidth: 1)
  }
}

// MARK: Box plot

/// How values are spread in each group. The box holds the middle half, the line in it is the median.
public struct LiteBoxPlot: View {
  private let title: String
  private let description: String?
  private let data: [LiteBoxItem]
  private let height: CGFloat
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  public init(
    _ title: String, description: String? = nil, data: [LiteBoxItem], height: CGFloat = 220, format: LiteChartFormat = .number, showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    self.data = data
    self.height = height
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let ticks = ChartMath.ticks(data.flatMap { [$0.lowest, $0.highest] + $0.outliers }, fromZero: false)
    let points = data.indices.map { i in
      ChartPoint(
        at: CGPoint(x: (CGFloat(i) + 0.5) / CGFloat(data.count), y: 1 - ChartMath.part(data[i].highest, of: ticks)), label: data[i].label,
        rows: rows(data[i])
      )
    }
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      ChartAxes(
        title: title, ticks: ticks, numbers: style.axis(ticks, format), across: points.map { AxisLabel(at: $0.at.x, text: $0.label) }, points: points,
        height: height
      ) { context, size, active in
        context.band(active, of: data.count, in: size)
        for i in data.indices { box(data[i], at: points[i].at.x * size.width, ticks, context, size) }
      }
    }
  }

  private func rows(_ box: LiteBoxItem) -> [ChartPoint.Row] {
    let words = style.words
    let values = [
      (box.highest, words.highest), (box.upperQuarter, words.upperQuarter), (box.median, words.median), (box.lowerQuarter, words.lowerQuarter),
      (box.lowest, words.lowest),
    ]
    return values.map { ChartPoint.Row(value: style.write($0.0, format), label: $0.1) }
      + (box.outliers.isEmpty ? [] : [ChartPoint.Row(value: list(box.outliers), label: words.outliers)])
  }

  private func list(_ values: [Double]) -> String { values.map { style.write($0, format) }.joined(separator: ", ") }

  private var table: ChartTable {
    let words = style.words
    return ChartTable(
      columns: [words.name, words.lowest, words.lowerQuarter, words.median, words.upperQuarter, words.highest, words.outliers],
      rows: data.map { box in
        let values = [box.lowest, box.lowerQuarter, box.median, box.upperQuarter, box.highest].map { style.write($0, format) }
        return (box.label, values + [box.outliers.isEmpty ? "–" : list(box.outliers)])
      }
    )
  }

  private func box(_ box: LiteBoxItem, at x: CGFloat, _ ticks: [Double], _ context: GraphicsContext, _ size: CGSize) {
    let color = style.color(0)
    let half = min(32, size.width / CGFloat(data.count) * 0.6) / 2
    let y = { (value: Double) in size.height * (1 - ChartMath.part(value, of: ticks)) }
    let across = { (value: Double, reach: CGFloat, width: CGFloat) in
      context.line(from: CGPoint(x: x - reach, y: y(value)), to: CGPoint(x: x + reach, y: y(value)), color, width: width)
    }
    context.line(from: CGPoint(x: x, y: y(box.highest)), to: CGPoint(x: x, y: y(box.lowest)), color)
    across(box.highest, 6, 1)
    across(box.lowest, 6, 1)
    let top = y(box.upperQuarter)
    let shape = Path(roundedRect: CGRect(x: x - half, y: top, width: half * 2, height: y(box.lowerQuarter) - top), cornerRadius: LiteTokens.Radius.sm)
    context.fill(shape, with: .color(LiteTokens.Color.bg))
    context.fill(shape, with: .color(color.opacity(0.2)))
    context.stroke(shape, with: .color(color), lineWidth: 1)
    across(box.median, half, 2)
    for value in box.outliers {
      let dot = Path(center: CGPoint(x: x, y: y(value)), radius: 3)
      context.fill(dot, with: .color(LiteTokens.Color.bg))
      context.stroke(dot, with: .color(color), lineWidth: 1)
    }
  }
}

// MARK: Scatter

/// One dot per item on two measures, to see if they move together and which items stand out. Keep it to three series.
public struct LiteScatterChart: View {
  private let title: String
  private let description: String?
  private let series: [LiteScatterSeries]
  private let xLabel: String
  private let yLabel: String
  private let height: CGFloat
  private let xFormat: LiteChartFormat
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  /// - Parameters:
  ///   - xLabel: What the horizontal axis measures.
  ///   - yLabel: What the vertical axis measures.
  ///   - xFormat: How numbers on the horizontal axis are written. `format` is for the vertical one.
  public init(
    _ title: String, description: String? = nil, series: [LiteScatterSeries], xLabel: String, yLabel: String, height: CGFloat = 220,
    xFormat: LiteChartFormat = .number, format: LiteChartFormat = .number, showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    self.series = series
    self.xLabel = xLabel
    self.yLabel = yLabel
    self.height = height
    self.xFormat = xFormat
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let dots = series.enumerated().flatMap { s, group in group.points.map { (color: style.color(s), name: $0.label ?? group.name, x: $0.x, y: $0.y) } }
    let across = ChartMath.ticks(dots.map(\.x), fromZero: false)
    let ticks = ChartMath.ticks(dots.map(\.y), fromZero: false)
    let names = style.axis(across, xFormat)
    let points = dots.map { dot in
      ChartPoint(
        at: CGPoint(x: ChartMath.part(dot.x, of: across), y: 1 - ChartMath.part(dot.y, of: ticks)), label: dot.name,
        rows: [ChartPoint.Row(value: style.write(dot.x, xFormat), label: xLabel), ChartPoint.Row(value: style.write(dot.y, format), label: yLabel)]
      )
    }
    let table = ChartTable(
      columns: [style.words.name, xLabel, yLabel], rows: dots.map { ($0.name, [style.write($0.x, xFormat), style.write($0.y, format)]) }
    )
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        Text(yLabel).small().accessibilityHidden(true)
        ChartAxes(
          title: title, ticks: ticks, numbers: style.axis(ticks, format),
          across: across.indices.map { AxisLabel(at: ChartMath.part(across[$0], of: across), text: names[$0]) }, points: points, height: height, pick: .near
        ) { context, size, active in
          let place = { (i: Int) in CGPoint(x: points[i].at.x * size.width, y: points[i].at.y * size.height) }
          for i in dots.indices where i != active { context.dot(place(i), dots[i].color, size: 10) }
          if let active { context.dot(place(active), dots[active].color, size: 15) }
        }
        Text(xLabel).small().frame(maxWidth: .infinity, alignment: .trailing).accessibilityHidden(true)
      }
      .zIndex(1)
      SeriesLegend(series.map(\.name))
    }
  }
}

// MARK: Sparkline

/// A word-sized trend without axes, for a row, a card with a number or a sentence.
public struct LiteSparkline: View {
  public enum Kind: Sendable {
    case line, area, bar
  }

  private let data: [Double]
  private let label: String?
  private let kind: Kind
  private let tone: LiteChartTone
  private let size: CGSize
  private var style = ChartStyle()

  /// - Parameter label: The trend in words, such as "Visitors, up 12% in 7 days". Leave it out when the text beside it says so.
  public init(_ data: [Double], label: String? = nil, kind: Kind = .line, tone: LiteChartTone = .primary, size: CGSize = CGSize(width: 80, height: 24)) {
    self.data = data
    self.label = label
    self.kind = kind
    self.tone = tone
    self.size = size
  }

  public var body: some View {
    Canvas { context, size in
      guard let high = data.max(), let least = data.min() else { return }
      let low = kind == .line ? least : min(0, least)
      if kind == .bar { bars(low, high, context, size) } else { line(low, high, context, size) }
    }
    .frame(width: size.width, height: size.height)
    .accessibilityElement()
    .accessibilityLabel(label ?? "")
    .accessibilityAddTraits(.isImage)
    .accessibilityHidden(label == nil)
  }

  private func bars(_ low: Double, _ high: Double, _ context: GraphicsContext, _ size: CGSize) {
    let width = (size.width - 2 * CGFloat(data.count - 1)) / CGFloat(data.count)
    for i in data.indices {
      let color = style.color(tone).opacity(i == data.count - 1 ? 1 : 0.4)
      context.bar(
        at: CGFloat(i) * (width + 2) + width / 2, width: width, from: 0, to: max(0.04, ChartMath.part(data[i], low, high)), in: size, color
      )
    }
  }

  private func line(_ low: Double, _ high: Double, _ context: GraphicsContext, _ size: CGSize) {
    let box = CGRect(origin: .zero, size: size).insetBy(dx: 4, dy: 4)
    let points = data.indices.map { i in
      CGPoint(
        x: box.minX + box.width * (data.count > 1 ? CGFloat(i) / CGFloat(data.count - 1) : 0.5),
        y: box.minY + box.height * (low == high ? 0.5 : 1 - ChartMath.part(data[i], low, high))
      )
    }
    let color = style.color(tone)
    if kind == .area {
      let floor = [CGPoint(x: points[points.count - 1].x, y: box.maxY), CGPoint(x: points[0].x, y: box.maxY)]
      context.fill(Path(points + floor, isClosed: true), with: .color(color.opacity(0.1)))
    }
    context.trend(points, color, width: 1.5)
    context.fill(Path(center: points[points.count - 1], radius: 3), with: .color(color))
  }
}
