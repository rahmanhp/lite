import Foundation

// The values the charts take, and the numbers behind their drawing. All places are parts of the plot, from 0 to 1.

/// One place on the axis of a chart, with a value for every series in the order of the series.
public struct LiteChartValues: Sendable {
  public var label: String
  public var values: [Double]

  public init(_ label: String, _ values: Double...) {
    self.init(label, values: values)
  }

  public init(_ label: String, values: [Double]) {
    self.label = label
    self.values = values
  }

  func value(_ series: Int) -> Double { series < values.count ? values[series] : 0 }
}

/// A name with one number: a part, a step, a tile.
public struct LiteChartItem: Sendable {
  public var label: String
  public var value: Double

  public init(_ label: String, _ value: Double) {
    self.label = label
    self.value = value
  }
}

/// How a chart writes its numbers, in the language of the view around it.
public struct LiteChartFormat: Sendable {
  let write: @Sendable (Double, Locale) -> String
  let short: @Sendable (Double, Locale) -> String

  /// Your own way to write numbers. `short` is for the numbers beside an axis; without it they are written like the others.
  public init(short: (@Sendable (Double, Locale) -> String)? = nil, write: @escaping @Sendable (Double, Locale) -> String) {
    self.write = write
    self.short = short ?? write
  }

  /// "8,300", and "20K" beside an axis.
  public static let number = LiteChartFormat(short: { compact(abs($0), $1, minus: $0 < 0) }) { value, locale in
    value.formatted(.number.precision(.fractionLength(0...3)).locale(locale))
  }

  /// "62%" for 0.62.
  public static let percent = percent(fractionDigits: 0)

  /// "62.5%" for 0.625, with at most this many digits.
  public static func percent(fractionDigits: Int) -> LiteChartFormat {
    LiteChartFormat { value, locale in value.formatted(.percent.precision(.fractionLength(0...fractionDigits)).locale(locale)) }
  }

  /// "$24,000", and "$24K" beside an axis. The code is that of the currency, such as "USD".
  public static func currency(_ code: String, fractionDigits: Int? = nil) -> LiteChartFormat {
    @Sendable func write(_ value: Double, _ locale: Locale, _ digits: Int?) -> String {
      let style = FloatingPointFormatStyle<Double>.Currency(code: code, locale: locale)
      return value.formatted(digits.map { style.precision(.fractionLength($0)) } ?? style)
    }
    // Short amounts of money need iOS 18, so the short number takes the place of the 1 in "$1".
    return LiteChartFormat(
      short: { value, locale in
        let one = write(1, locale, 0)
        let amount = compact(abs(value), locale, minus: false)
        return (value < 0 ? "-" : "") + (one.contains("1") ? one.replacingOccurrences(of: "1", with: amount) : write(abs(value), locale, 0))
      },
      write: { write($0, $1, fractionDigits) }
    )
  }

  private static func compact(_ value: Double, _ locale: Locale, minus: Bool) -> String {
    (minus ? "-" : "") + value.formatted(.number.notation(.compactName).precision(.fractionLength(0...1)).locale(locale))
  }
}

/// One step of a ``LiteWaterfallChart``.
public struct LiteWaterfallStep: Sendable {
  public var label: String
  /// A change, up or down. For a total it is left out, or it sets the balance, such as the opening one.
  public var value: Double?
  /// Draws the balance so far as a full bar.
  public var isTotal: Bool

  public init(_ label: String, _ value: Double? = nil, isTotal: Bool = false) {
    self.label = label
    self.value = value
    self.isTotal = isTotal
  }
}

/// The prices of one day, or of another stretch of time.
public struct LiteCandle: Sendable {
  public var label: String
  public var open: Double
  public var high: Double
  public var low: Double
  public var close: Double

  public init(_ label: String, open: Double, high: Double, low: Double, close: Double) {
    self.label = label
    self.open = open
    self.high = high
    self.low = low
    self.close = close
  }
}

/// How the values of one group are spread.
public struct LiteBoxItem: Sendable {
  public var label: String
  public var lowest: Double
  public var lowerQuarter: Double
  public var median: Double
  public var upperQuarter: Double
  public var highest: Double
  /// Single values far from the rest, drawn as dots.
  public var outliers: [Double]

  public init(
    _ label: String, lowest: Double, lowerQuarter: Double, median: Double, upperQuarter: Double, highest: Double, outliers: [Double] = []
  ) {
    self.label = label
    self.lowest = lowest
    self.lowerQuarter = lowerQuarter
    self.median = median
    self.upperQuarter = upperQuarter
    self.highest = highest
    self.outliers = outliers
  }
}

/// A group of dots in one color.
public struct LiteScatterSeries: Sendable {
  /// One dot. Without a label it is called by the name of its series.
  public struct Point: Sendable {
    public var x: Double
    public var y: Double
    public var label: String?

    public init(x: Double, y: Double, label: String? = nil) {
      self.x = x
      self.y = y
      self.label = label
    }
  }

  public var name: String
  public var points: [Point]

  public init(_ name: String, points: [Point]) {
    self.name = name
    self.points = points
  }
}

/// One row of a ``LiteHeatmap``: a value for every column. Nil leaves the cell empty.
public struct LiteHeatmapRow: Sendable {
  public var label: String
  public var values: [Double?]

  public init(_ label: String, _ values: [Double?]) {
    self.label = label
    self.values = values
  }

  func value(_ column: Int) -> Double? { column < values.count ? values[column] : nil }
}

/// One row of a ``LiteBulletChart``.
public struct LiteBulletItem: Sendable {
  public var label: String
  public var value: Double
  public var target: Double?
  /// The end of the row. Nil takes the highest of the value, the target and the ranges.
  public var max: Double?
  /// The ends of the shaded ranges behind the bar, from low to high, such as poor and fair.
  public var ranges: [Double]

  public init(_ label: String, _ value: Double, target: Double? = nil, max: Double? = nil, ranges: [Double] = []) {
    self.label = label
    self.value = value
    self.target = target
    self.max = max
    self.ranges = ranges
  }

  var end: Double { max ?? (ranges + [value, target ?? value]).max() ?? value }

  /// The shaded ranges with the rest of the row as the last one.
  var ends: [Double] { ranges.filter { $0 < end } + [end] }
}

/// An amount that goes from one block to another.
public struct LiteChartFlow: Sendable, Equatable {
  public var from: String
  public var to: String
  public var value: Double

  public init(from: String, to: String, _ value: Double) {
    self.from = from
    self.to = to
    self.value = value
  }
}

enum ChartMath {
  /// Round, evenly spaced numbers that cover `low` to `high`: 0, 20, 40, 60.
  static func niceTicks(_ low: Double, _ high: Double, count: Int = 4) -> [Double] {
    guard low.isFinite, high.isFinite else { return [0, 1] }
    if low == high { return low == 0 ? [0, 1] : niceTicks(min(0, low), max(0, high), count: count) }
    let rough = (high - low) / Double(count)
    let power = pow(10, floor(log10(rough)))
    let step = ([1, 2, 2.5, 5].first { $0 * power >= rough * 0.999 } ?? 10) * power
    let first = Int((low / step + 1e-9).rounded(.down))
    let last = Int((high / step - 1e-9).rounded(.up))
    // Through a power of ten, so 3 × 0.1 is 0.3.
    let digits = pow(10, max(0, 2 - floor(log10(step))))
    return (first...last).map { (Double($0) * step * digits).rounded() / digits }
  }

  /// Ticks that cover the values and, unless `fromZero` is off, zero.
  static func ticks(_ values: [Double], fromZero: Bool = true) -> [Double] {
    guard let low = values.min(), let high = values.max() else { return [0, 1] }
    return fromZero ? niceTicks(min(0, low), max(0, high)) : niceTicks(low, high)
  }

  /// Where a value sits between two ends: 0 at `low`, 1 at `high`.
  static func part(_ value: Double, _ low: Double, _ high: Double) -> CGFloat {
    high == low ? 0 : CGFloat((value - low) / (high - low))
  }

  static func part(_ value: Double, of ticks: [Double]) -> CGFloat { part(value, ticks[0], ticks[ticks.count - 1]) }

  /// The same, but never outside.
  static func share(_ value: Double, _ low: Double, _ high: Double) -> CGFloat { min(1, max(0, part(value, low, high))) }

  /// A point on a circle; 0 is the top and a full turn is 1.
  static func polar(_ center: CGPoint, _ radius: CGFloat, _ turn: CGFloat) -> CGPoint {
    CGPoint(x: center.x + radius * sin(turn * 2 * .pi), y: center.y - radius * cos(turn * 2 * .pi))
  }

  /// The part of a full turn, from the top, at which a place lies.
  static func turn(_ place: CGPoint, around center: CGPoint) -> CGFloat {
    let turn = atan2(place.x - center.x, center.y - place.y) / (2 * .pi)
    return turn < 0 ? turn + 1 : turn
  }

  static func distance(_ a: CGPoint, _ b: CGPoint) -> CGFloat {
    let (x, y) = (a.x - b.x, a.y - b.y)
    return (x * x + y * y).squareRoot()
  }

  struct Span: Equatable {
    var from: Double
    var to: Double
  }

  /// Where every value starts and ends: from zero, or on top of the values before it. Values below zero stack down.
  static func spans(_ values: [Double], stacked: Bool) -> [Span] {
    var (up, down) = (0.0, 0.0)
    return values.map { value in
      guard stacked else { return Span(from: 0, to: value) }
      let from = value < 0 ? down : up
      if value < 0 { down += value } else { up += value }
      return Span(from: from, to: from + value)
    }
  }

  /// From where to where each step goes.
  static func waterfall(_ steps: [LiteWaterfallStep]) -> [Span] {
    var balance = 0.0
    return steps.map { step in
      let from = step.isTotal ? 0 : balance
      balance = step.isTotal ? step.value ?? balance : balance + (step.value ?? 0)
      return Span(from: from, to: balance)
    }
  }

  static let heatSteps = [0.1, 0.25, 0.45, 0.6, 1]

  /// Which of the five steps of color a value gets.
  static func heatStep(_ value: Double, _ low: Double, _ high: Double) -> Int {
    min(heatSteps.count - 1, Int(part(value, low, high) * CGFloat(heatSteps.count)))
  }

  /// Lays the values, the largest first, out in rows that keep each tile close to a square.
  static func treemap(_ values: [Double], in size: CGSize) -> [CGRect] {
    let total = values.reduce(0, +)
    guard total > 0, size.width > 0, size.height > 0 else { return [] }
    let areas = values.map { CGFloat($0 / total) * size.width * size.height }
    var tiles: [CGRect] = []
    var box = CGRect(origin: .zero, size: size)
    while tiles.count < areas.count {
      let rest = areas[tiles.count...]
      let side = max(min(box.width, box.height), 0.001)
      // The least square tile when the first items share the short side.
      func worst(_ count: Int) -> CGFloat {
        let row = rest.prefix(count)
        let depth = row.reduce(0, +) / side
        return row.map { max(depth * depth / $0, $0 / (depth * depth)) }.max() ?? 0
      }
      var count = 1
      while count < rest.count, worst(count + 1) <= worst(count) { count += 1 }
      let row = rest.prefix(count)
      let depth = row.reduce(0, +) / side
      let isWide = box.width >= box.height
      var along: CGFloat = 0
      for area in row {
        let length = area / depth
        tiles.append(
          isWide
            ? CGRect(x: box.minX, y: box.minY + along, width: depth, height: length)
            : CGRect(x: box.minX + along, y: box.minY, width: length, height: depth)
        )
        along += length
      }
      box =
        isWide
        ? CGRect(x: box.minX + depth, y: box.minY, width: max(0, box.width - depth), height: box.height)
        : CGRect(x: box.minX, y: box.minY + depth, width: box.width, height: max(0, box.height - depth))
    }
    return tiles
  }
}

/// Blocks in columns with the flows between them.
struct SankeyLayout {
  struct Node {
    var name: String
    var value: Double
    var frame: CGRect
    var isLast: Bool
  }

  struct Flow {
    var flow: LiteChartFlow
    var start: CGPoint
    var end: CGPoint
    var height: CGFloat
  }

  /// The width of a block and the space between two.
  static let width: CGFloat = 0.025
  static let gap: CGFloat = 0.07

  private(set) var nodes: [Node] = []
  private(set) var flows: [Flow] = []

  init(_ links: [LiteChartFlow]) {
    guard !links.isEmpty else { return }
    var names: [String] = []
    for name in links.flatMap({ [$0.from, $0.to] }) where !names.contains(name) { names.append(name) }
    var depth = Dictionary(uniqueKeysWithValues: names.map { ($0, 0) })
    // Each pass moves targets one column past their sources; a loop in the data can't go on for ever.
    for _ in names {
      for link in links where link.from != link.to {
        depth[link.to] = min(names.count - 1, max(depth[link.to] ?? 0, (depth[link.from] ?? 0) + 1))
      }
    }
    let columns = Set(depth.values).sorted().map { column in names.filter { depth[$0] == column } }
    func total(_ name: String) -> Double {
      max(links.filter { $0.from == name }.reduce(0) { $0 + $1.value }, links.filter { $0.to == name }.reduce(0) { $0 + $1.value })
    }
    func total(_ column: [String]) -> Double { column.reduce(0) { $0 + total($1) } }
    let scale = columns.map { (1 - Self.gap * CGFloat($0.count - 1)) / CGFloat(total($0) > 0 ? total($0) : 1) }.min() ?? 1

    for (c, column) in columns.enumerated() {
      var y = (1 - CGFloat(total(column)) * scale - Self.gap * CGFloat(column.count - 1)) / 2
      let x = columns.count > 1 ? CGFloat(c) / CGFloat(columns.count - 1) * (1 - Self.width) : 0
      for name in column {
        let frame = CGRect(x: x, y: y, width: Self.width, height: CGFloat(total(name)) * scale)
        nodes.append(Node(name: name, value: total(name), frame: frame, isLast: c > 0 && c == columns.count - 1))
        y = frame.maxY + Self.gap
      }
    }
    let place = Dictionary(uniqueKeysWithValues: nodes.enumerated().map { ($1.name, $0) })
    // Flows leave and arrive in the order of the blocks at their other end, so they cross as little as possible.
    func offset(_ i: Int, _ own: KeyPath<LiteChartFlow, String>, _ other: KeyPath<LiteChartFlow, String>) -> CGFloat {
      let here = (place[links[i][keyPath: other]] ?? 0, i)
      let before = links.indices.filter { links[$0][keyPath: own] == links[i][keyPath: own] && (place[links[$0][keyPath: other]] ?? 0, $0) < here }
      return nodes[place[links[i][keyPath: own]] ?? 0].frame.minY + CGFloat(before.reduce(0) { $0 + links[$1].value }) * scale
    }
    flows = links.indices.map { i in
      Flow(
        flow: links[i],
        start: CGPoint(x: nodes[place[links[i].from] ?? 0].frame.maxX, y: offset(i, \.from, \.to)),
        end: CGPoint(x: nodes[place[links[i].to] ?? 0].frame.minX, y: offset(i, \.to, \.from)),
        height: CGFloat(links[i].value) * scale
      )
    }
  }

  /// The block or the flow at a place. Flows count on after the blocks.
  func mark(at place: CGPoint) -> Int? {
    // Blocks are thin, so they are easier to hit than they look.
    if let node = nodes.firstIndex(where: { $0.frame.insetBy(dx: -0.02, dy: 0).contains(place) }) { return node }
    let flow = flows.lastIndex { flow in
      let way = (place.x - flow.start.x) / (flow.end.x - flow.start.x)
      let top = flow.start.y + (flow.end.y - flow.start.y) * Self.bend(way)
      return (0...1).contains(way) && (top...top + flow.height).contains(place.y)
    }
    return flow.map { nodes.count + $0 }
  }

  /// How far down a flow is, for how far across it is.
  private static func bend(_ way: CGFloat) -> CGFloat {
    // x(t) = 1.5t − 1.5t² + t³ and y(t) = 3t² − 2t³. A few halvings find t.
    var (low, high): (CGFloat, CGFloat) = (0, 1)
    for _ in 0..<12 {
      let t = (low + high) / 2
      if 1.5 * t - 1.5 * t * t + t * t * t < way { low = t } else { high = t }
    }
    return 3 * low * low - 2 * low * low * low
  }
}
