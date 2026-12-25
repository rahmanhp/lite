import LiteDS
import SwiftUI

// MARK: Donut and rings

/// The parts of one whole, with the total in the middle and every part named beside it. Keep it to five parts and combine the rest into
/// "Other".
public struct LiteDonutChart: View {
  private let title: String
  private let description: String?
  private let data: [LiteChartItem]
  private let centerLabel: String?
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  /// - Parameter centerLabel: The words under the total in the middle. Nil says "Total".
  public init(
    _ title: String, description: String? = nil, data: [LiteChartItem], centerLabel: String? = nil, format: LiteChartFormat = .number,
    showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    self.data = data
    self.centerLabel = centerLabel
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let total = data.reduce(0) { $0 + $1.value }
    let shares = data.map { total == 0 ? 0 : $0.value / total }
    let starts = shares.reduce(into: [CGFloat(0)]) { $0.append(($0.last ?? 0) + CGFloat($1)) }
    let percents = shares.map { style.write($0, .percent) }
    let middle = CGPoint(x: 0.5, y: 0.5)
    let points = data.indices.map { i in
      ChartPoint(
        at: ChartMath.polar(middle, 0.42, (starts[i] + starts[i + 1]) / 2), label: data[i].label,
        rows: [ChartPoint.Row(value: style.write(data[i].value, format), label: percents[i])]
      )
    }
    let table = ChartTable(
      columns: [style.words.name, style.words.value, "%"], rows: data.indices.map { (data[$0].label, [style.write(data[$0].value, format), percents[$0]]) }
    )
    let pick = ChartPick.mark { place in
      let turn = ChartMath.turn(place, around: middle)
      guard (0.28...0.54).contains(ChartMath.distance(place, middle)) else { return nil }
      return data.indices.first { turn >= starts[$0] && turn < starts[$0 + 1] }
    }
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      ChartWithLegend(legend: data.indices.map { LegendItem(label: data[$0].label, color: style.color($0), value: percents[$0]) }) {
        ChartPlot(title: title, points: points, pick: pick) { context, size, active in
          for i in data.indices {
            let share = starts[i + 1] - starts[i]
            context.dimmed(active, i).ring(
              CGPoint(x: size.width / 2, y: size.height / 2), radius: size.width * 0.42, start: starts[i], share: max(0, share - (share < 1 ? 0.0057 : 0)),
              width: size.width * 0.12, style.color(i)
            )
          }
        } overlay: { _ in
          VStack(spacing: 0) {
            Text(style.write(total, format)).font(.title3.weight(.semibold).monospacedDigit()).foregroundStyle(LiteTokens.Color.fg)
            Text(centerLabel ?? style.words.total).small()
          }
        }
      }
    }
  }
}

/// A few values against the same whole, each as its own ring. Keep it to four, the first one is outside.
public struct LiteRadialChart: View {
  private let title: String
  private let description: String?
  private let data: [LiteChartItem]
  private let max: Double
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  /// - Parameter max: The value of a full ring.
  public init(
    _ title: String, description: String? = nil, data: [LiteChartItem], max: Double = 100, format: LiteChartFormat = .number, showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    self.data = data
    self.max = max
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let radius = { (i: Int) -> CGFloat in 0.45 - CGFloat(i) * 0.11 }
    let share = { (i: Int) -> CGFloat in ChartMath.share(data[i].value, 0, max) }
    let middle = CGPoint(x: 0.5, y: 0.5)
    let texts = data.map { style.write($0.value, format) }
    let points = data.indices.map { i in
      ChartPoint(at: ChartMath.polar(middle, radius(i), share(i)), label: data[i].label, rows: [ChartPoint.Row(value: texts[i])])
    }
    let pick = ChartPick.mark { place in data.indices.first { abs(radius($0) - ChartMath.distance(place, middle)) <= 0.055 } }
    let table = ChartTable(columns: [style.words.name, style.words.value], rows: data.indices.map { (data[$0].label, [texts[$0]]) })
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      ChartWithLegend(legend: data.indices.map { LegendItem(label: data[$0].label, color: style.color($0), value: texts[$0]) }) {
        ChartPlot(title: title, points: points, pick: pick) { context, size, active in
          let center = CGPoint(x: size.width / 2, y: size.height / 2)
          for i in data.indices {
            let context = context.dimmed(active, i)
            let (radius, width) = (size.width * radius(i), size.width * 0.07)
            context.stroke(Path(center: center, radius: radius), with: .color(style.color(i).opacity(0.15)), lineWidth: width)
            if share(i) > 0 { context.ring(center, radius: radius, start: 0, share: share(i), width: width, style.color(i), cap: .round) }
          }
        }
      }
    }
  }
}

// MARK: Radar

/// A few things scored on the same measures, to compare the shape of each. Keep it to three series and at least three measures.
public struct LiteRadarChart: View {
  private let title: String
  private let description: String?
  private let series: [String]
  private let data: [LiteChartValues]
  private let max: Double?
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()
  private static let nameRoom: CGFloat = 80

  /// - Parameter max: The value at the edge. Nil takes a round number above the highest value.
  public init(
    _ title: String, description: String? = nil, series: [String], data: [LiteChartValues], max: Double? = nil, format: LiteChartFormat = .number,
    showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    self.series = series
    self.data = data
    self.max = max
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let top = max ?? ChartMath.ticks(data.flatMap(\.values)).last ?? 1
    let count = data.count
    let points = data.indices.map { i in
      ChartPoint(
        at: at(i, data[i].values.max() ?? 0, top), label: data[i].label,
        rows: series.indices.map {
          ChartPoint.Row(value: style.write(data[i].value($0), format), label: series.count > 1 ? series[$0] : nil, color: style.color($0))
        }
      )
    }
    // The measure whose direction is the nearest.
    let pick = ChartPick.mark { place in
      count == 0 ? nil : Int(ChartMath.turn(place, around: CGPoint(x: 0.5, y: 0.5)) * CGFloat(count) + 0.5) % count
    }
    let table = ChartTable(
      columns: [style.words.name] + series, rows: data.map { row in (row.label, series.indices.map { style.write(row.value($0), format) }) }
    )
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      ChartPlot(title: title, points: points, pick: pick) { context, size, active in
        draw(context, size, active, top)
      } overlay: { active in
        // The names can be wider than the room beside the web.
        Canvas { context, size in
          context.translateBy(x: Self.nameRoom, y: 0)
          drawNames(context, CGSize(width: size.width - 2 * Self.nameRoom, height: size.height), active)
        }
        .padding(.horizontal, -Self.nameRoom)
      }
        .aspectRatio(1, contentMode: .fit)
        .frame(maxWidth: 260)
        .frame(maxWidth: .infinity)
        .zIndex(1)
      if series.count > 1 {
        ChartLegend(items: series.indices.map { LegendItem(label: series[$0], color: style.color($0)) }).frame(maxWidth: .infinity)
      }
    }
  }

  private func at(_ i: Int, _ value: Double, _ top: Double) -> CGPoint {
    ChartMath.polar(CGPoint(x: 0.5, y: 0.5), 0.4 * ChartMath.share(value, 0, top), CGFloat(i) / CGFloat(data.count))
  }

  private func draw(_ context: GraphicsContext, _ size: CGSize, _ active: Int?, _ top: Double) {
    let center = CGPoint(x: size.width / 2, y: size.height / 2)
    let place = { (i: Int, value: Double) -> CGPoint in
      let part = at(i, value, top)
      return CGPoint(x: part.x * size.width, y: part.y * size.height)
    }
    for ring in 1...4 {
      context.stroke(Path(data.indices.map { place($0, top * Double(ring) / 4) }, isClosed: true), with: .color(LiteTokens.Color.line), lineWidth: 1)
    }
    for i in data.indices { context.line(from: center, to: place(i, top), active == i ? LiteTokens.Color.fgMuted : LiteTokens.Color.line) }
    for s in series.indices {
      let shape = data.indices.map { place($0, data[$0].value(s)) }
      context.fill(Path(shape, isClosed: true), with: .color(style.color(s).opacity(0.1)))
      context.trend(shape, style.color(s), isClosed: true)
    }
    if let active {
      for s in series.indices { context.dot(place(active, data[active].value(s)), style.color(s)) }
    }
  }

  private func drawNames(_ context: GraphicsContext, _ size: CGSize, _ active: Int?) {
    let center = CGPoint(x: size.width / 2, y: size.height / 2)
    for i in data.indices {
      let text = context.words(data[i].label, active == i ? LiteTokens.Color.fg : LiteTokens.Color.fgMuted)
      let corner = ChartMath.polar(center, size.width * 0.44, CGFloat(i) / CGFloat(data.count))
      let side = (corner.x - center.x) / size.width
      let anchor = UnitPoint(
        x: side > 0.05 ? 0 : side < -0.05 ? 1 : 0.5, y: corner.y < size.height * 0.3 ? 0.8 : corner.y > size.height * 0.7 ? 0.1 : 0.5
      )
      context.draw(text, at: corner, anchor: anchor)
    }
  }
}

// MARK: Gauge

/// A stretch of a ``LiteGaugeChart``.
public struct LiteGaugeZone: Sendable {
  /// The zone ends at this value and starts where the one before it ends.
  public var to: Double
  public var tone: LiteChartTone
  /// What the zone means, such as "Good".
  public var label: String

  public init(to: Double, tone: LiteChartTone, label: String) {
    self.to = to
    self.tone = tone
    self.label = label
  }
}

/// One value between its lowest and highest, with zones that say if it is good.
public struct LiteGaugeChart: View {
  private let title: String
  private let description: String?
  private let value: Double
  private let range: ClosedRange<Double>
  private let zones: [LiteGaugeZone]
  private let format: LiteChartFormat
  private var style = ChartStyle()

  /// - Parameter zones: From low to high. The arc takes the color of the zone the value is in, and its label is written below.
  public init(
    _ title: String, description: String? = nil, value: Double, in range: ClosedRange<Double> = 0...100, zones: [LiteGaugeZone] = [],
    format: LiteChartFormat = .number
  ) {
    self.title = title
    self.description = description
    self.value = value
    self.range = range
    self.zones = zones
    self.format = format
  }

  /// The zone the value is in.
  static func zone(_ value: Double, _ zones: [LiteGaugeZone]) -> LiteGaugeZone? { zones.first { value <= $0.to } ?? zones.last }

  public var body: some View {
    let zone = Self.zone(value, zones)
    let color = style.color(zone?.tone ?? .primary)
    ChartCard(title: title, description: description) {
      VStack(spacing: LiteTokens.Space.s1) {
        Canvas { context, size in draw(context, size, color) }
          .aspectRatio(100 / 54, contentMode: .fit)
          .overlay(alignment: .bottom) {
            Text(style.write(value, format)).font(.title.weight(.semibold).monospacedDigit()).foregroundStyle(LiteTokens.Color.fg)
          }
        HStack {
          Text(style.write(range.lowerBound, format)).small()
          Spacer(minLength: LiteTokens.Space.s2)
          if let zone {
            HStack(spacing: 6) {
              Dot(color: color)
              Text(zone.label).font(ChatMetrics.caption.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
            }
          }
          Spacer(minLength: LiteTokens.Space.s2)
          Text(style.write(range.upperBound, format)).small()
        }
      }
      .environment(\.layoutDirection, .leftToRight)
      .frame(maxWidth: 220)
      .frame(maxWidth: .infinity)
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(title)
      .accessibilityValue([style.write(value, format), zone?.label].compactMap { $0 }.joined(separator: ", "))
    }
  }

  private func draw(_ context: GraphicsContext, _ size: CGSize, _ color: Color) {
    let center = CGPoint(x: size.width / 2, y: size.width / 2)
    let (radius, width) = (size.width * 0.44, size.width * 0.08)
    let share = { (value: Double) in ChartMath.share(value, range.lowerBound, range.upperBound) }
    context.ring(center, radius: radius, start: -0.25, share: 0.5, width: width, LiteTokens.Color.muted, cap: .round)
    if share(value) > 0 { context.ring(center, radius: radius, start: -0.25, share: share(value) / 2, width: width, color, cap: .round) }
    for zone in zones.dropLast() {
      let turn = share(zone.to) / 2 - 0.25
      context.line(
        from: ChartMath.polar(center, size.width * 0.4, turn), to: ChartMath.polar(center, size.width * 0.48, turn), LiteTokens.Color.bg,
        width: size.width * 0.0125
      )
    }
  }
}

// MARK: Funnel

/// How many people are left at every step, and where most of them stop. The largest step comes first.
public struct LiteFunnelChart: View {
  private let title: String
  private let description: String?
  private let data: [LiteChartItem]
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  public init(_ title: String, description: String? = nil, data: [LiteChartItem], format: LiteChartFormat = .number, showsTable: Bool = false) {
    self.title = title
    self.description = description
    self.data = data
    self.format = format
    self.showsTable = showsTable
  }

  private var first: Double { data.first.map { $0.value > 0 ? $0.value : 1 } ?? 1 }
  private func ofAll(_ i: Int) -> String { style.write(data[i].value / first, .percent) }
  private func ofPrevious(_ i: Int) -> String { i > 0 && data[i - 1].value > 0 ? style.write(data[i].value / data[i - 1].value, .percent) : "–" }

  public var body: some View {
    let words = style.words
    let points = data.indices.map { i in
      ChartPoint(
        at: CGPoint(x: 0.5, y: (CGFloat(i) + 0.5) / CGFloat(data.count)), label: data[i].label,
        rows: [ChartPoint.Row(value: style.write(data[i].value, format)), ChartPoint.Row(value: ofAll(i), label: words.ofAll)]
          + (i > 0 ? [ChartPoint.Row(value: ofPrevious(i), label: words.ofPrevious)] : [])
      )
    }
    let table = ChartTable(
      columns: [words.name, words.value, "% \(words.ofAll)", "% \(words.ofPrevious)"],
      rows: data.indices.map { (data[$0].label, [style.write(data[$0].value, format), ofAll($0), ofPrevious($0)]) }
    )
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      ChartPlot(title: title, points: points, pick: .down) { _, _, _ in
      } overlay: { active in
        VStack(spacing: 2) {
          ForEach(data.indices, id: \.self) { i in step(i).opacity(active != nil && active != i ? 0.4 : 1) }
        }
      }
      .frame(height: CGFloat(data.count) * 46)
    }
  }

  private func step(_ i: Int) -> some View {
    let (top, bottom) = (CGFloat(data[i].value / first), CGFloat((i + 1 < data.count ? data[i + 1] : data[i]).value / first))
    return GeometryReader { geometry in
      let part = (geometry.size.width - LiteTokens.Space.s2 * 2) / 4
      HStack(spacing: LiteTokens.Space.s2) {
        Text(data[i].label).small().lineLimit(2).frame(width: max(0, part), alignment: .leading)
        Canvas { context, size in
          let shape = [(-top, 0), (top, 0), (bottom, 1), (-bottom, 1)].map { CGPoint(x: size.width / 2 * (1 + $0.0), y: size.height * $0.1) }
          context.fill(Path(shape, isClosed: true), with: .color(style.color(0)))
        }
        VStack(alignment: .trailing, spacing: 0) {
          Text(style.write(data[i].value, format)).font(ChatMetrics.caption.weight(.semibold).monospacedDigit()).foregroundStyle(LiteTokens.Color.fg)
          Text(ofAll(i)).small()
        }
        .lineLimit(1)
        .minimumScaleFactor(0.7)
        .frame(width: max(0, part), alignment: .trailing)
      }
      .frame(height: geometry.size.height)
    }
  }
}

// MARK: Bullet

/// A value against its target in one thin row, with ranges behind it, for a list of goals.
public struct LiteBulletChart: View {
  private let title: String
  private let description: String?
  private let data: [LiteBulletItem]
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()
  @ScaledMetric(relativeTo: .footnote) private var row: CGFloat = 60

  public init(_ title: String, description: String? = nil, data: [LiteBulletItem], format: LiteChartFormat = .number, showsTable: Bool = false) {
    self.title = title
    self.description = description
    self.data = data
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let words = style.words
    let points = data.indices.map { i in
      ChartPoint(
        at: CGPoint(x: ChartMath.share(data[i].value, 0, data[i].end), y: (CGFloat(i) + 0.5) / CGFloat(data.count)), label: data[i].label,
        rows: [ChartPoint.Row(value: style.write(data[i].value, format), color: style.color(0))]
          + (data[i].target.map { [ChartPoint.Row(value: style.write($0, format), label: words.target)] } ?? [])
      )
    }
    let table = ChartTable(
      columns: [words.name, words.value, words.target],
      rows: data.map { ($0.label, [style.write($0.value, format), $0.target.map { style.write($0, format) } ?? "–"]) }
    )
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      ChartPlot(title: title, points: points, pick: .down) { _, _, _ in
      } overlay: { _ in
        VStack(spacing: 0) {
          ForEach(data.indices, id: \.self) { i in
            VStack(alignment: .leading, spacing: 6) {
              HStack {
                Text(data[i].label).small()
                Spacer(minLength: LiteTokens.Space.s3)
                Text(style.write(data[i].value, format)).font(ChatMetrics.caption.weight(.semibold).monospacedDigit()).foregroundStyle(LiteTokens.Color.fg)
              }
              .lineLimit(1)
              Canvas { context, size in draw(data[i], context, size) }.frame(height: 20)
            }
            .frame(maxHeight: .infinity)
          }
        }
      }
      .frame(height: CGFloat(data.count) * row)
      .environment(\.layoutDirection, .leftToRight)
      .zIndex(1)
      HStack(spacing: 6) {
        Capsule().fill(LiteTokens.Color.fg).frame(width: 2, height: 12)
        Text(words.target).small()
      }
      .accessibilityHidden(true)
    }
  }

  private func draw(_ item: LiteBulletItem, _ context: GraphicsContext, _ size: CGSize) {
    // The darkest shade is for the lowest range.
    let shades = [LiteTokens.Color.lineStrong, LiteTokens.Color.line, LiteTokens.Color.muted]
    let x = { (value: Double) in size.width * ChartMath.share(value, 0, item.end) }
    let ends = item.ends
    // The widest range first, so the shorter ones lie on top of it.
    for i in ends.indices.reversed() {
      let rect = CGRect(x: 0, y: 0, width: x(ends[i]), height: size.height)
      context.fill(Path(roundedRect: rect, cornerRadius: LiteTokens.Radius.sm), with: .color(shades[max(0, shades.count - ends.count + i)]))
    }
    let bar = UnevenRoundedRectangle(bottomTrailingRadius: LiteTokens.Radius.sm, topTrailingRadius: LiteTokens.Radius.sm)
    context.fill(bar.path(in: CGRect(x: 0, y: size.height / 2 - 4, width: x(item.value), height: 8)), with: .color(style.color(0)))
    if let target = item.target {
      let at = min(max(1, x(target)), size.width - 1)
      context.line(from: CGPoint(x: at, y: 3), to: CGPoint(x: at, y: size.height - 3), LiteTokens.Color.fg, width: 2, cap: .round)
    }
  }
}

// MARK: Heatmap

/// A grid where a darker cell is a higher number, to find busy hours or how groups come back over time.
public struct LiteHeatmap: View {
  private let title: String
  private let description: String?
  private let columns: [String]
  private let rows: [LiteHeatmapRow]
  private let showsValues: Bool
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  /// - Parameters:
  ///   - columns: The names across the top, such as hours.
  ///   - showsValues: Writes the number in every cell. Use it with a few columns only.
  public init(
    _ title: String, description: String? = nil, columns: [String], rows: [LiteHeatmapRow], showsValues: Bool = false, format: LiteChartFormat = .number,
    showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    self.columns = columns
    self.rows = rows
    self.showsValues = showsValues
    self.format = format
    self.showsTable = showsTable
  }

  private struct Cell {
    var row: Int
    var column: Int
    var value: Double
  }

  public var body: some View {
    let height: CGFloat = showsValues ? 32 : 24
    let cells = rows.indices.flatMap { r in columns.indices.compactMap { c in rows[r].value(c).map { Cell(row: r, column: c, value: $0) } } }
    let points = cells.map { cell in
      ChartPoint(
        at: CGPoint(x: (CGFloat(cell.column) + 0.5) / CGFloat(columns.count), y: (CGFloat(cell.row) + 0.5) / CGFloat(rows.count)),
        label: "\(rows[cell.row].label), \(columns[cell.column])", rows: [ChartPoint.Row(value: style.write(cell.value, format))]
      )
    }
    let pick = ChartPick.mark { place in
      let (r, c) = (Int(place.y * CGFloat(rows.count)), Int(place.x * CGFloat(columns.count)))
      return cells.firstIndex { $0.row == r && $0.column == c }
    }
    let table = ChartTable(
      columns: [style.words.name] + columns,
      rows: rows.map { row in (row.label, columns.indices.map { row.value($0).map { style.write($0, format) } ?? "–" }) }
    )
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      HStack(alignment: .bottom, spacing: LiteTokens.Space.s3) {
        VStack(alignment: .leading, spacing: 0) {
          ForEach(rows.indices, id: \.self) { Text(rows[$0].label).small().lineLimit(1).frame(height: height) }
        }
        .accessibilityHidden(true)
        VStack(spacing: 6) {
          Text(" ").small().frame(maxWidth: .infinity).overlay { Canvas { context, size in drawNames(context, size) } }.accessibilityHidden(true)
          ChartPlot(title: title, points: points, pick: pick, step: columns.count) { context, size, active in draw(cells, context, size, active) }
            .frame(height: height * CGFloat(rows.count))
        }
      }
      .environment(\.layoutDirection, .leftToRight)
      .zIndex(1)
      HStack(spacing: LiteTokens.Space.s1) {
        Text(style.words.less).small()
        ForEach(ChartMath.heatSteps, id: \.self) {
          RoundedRectangle(cornerRadius: 2).fill(LiteTokens.Color.primary.opacity($0)).frame(width: 12, height: 12)
        }
        Text(style.words.more).small()
      }
      .frame(maxWidth: .infinity, alignment: .trailing)
      .accessibilityHidden(true)
    }
  }

  private func draw(_ cells: [Cell], _ context: GraphicsContext, _ size: CGSize, _ active: Int?) {
    let (low, high) = (cells.map(\.value).min() ?? 0, cells.map(\.value).max() ?? 0)
    let (width, height) = (size.width / CGFloat(columns.count), size.height / CGFloat(rows.count))
    for (i, cell) in cells.enumerated() {
      let rect = CGRect(x: CGFloat(cell.column) * width, y: CGFloat(cell.row) * height, width: width, height: height).insetBy(dx: 1, dy: 1)
      let shape = Path(roundedRect: rect, cornerRadius: LiteTokens.Radius.sm)
      let step = ChartMath.heatStep(cell.value, low, high)
      context.fill(shape, with: .color(LiteTokens.Color.primary.opacity(ChartMath.heatSteps[step])))
      if i == active { context.stroke(shape, with: .color(LiteTokens.Color.fg), lineWidth: 2) }
      if showsValues {
        let color = step == ChartMath.heatSteps.count - 1 ? LiteTokens.Color.primaryFg : LiteTokens.Color.fg
        context.draw(context.words(style.write(cell.value, format), color), at: CGPoint(x: rect.midX, y: rect.midY))
      }
    }
  }

  /// The names over their columns. Only every second or third one when they do not all fit.
  private func drawNames(_ context: GraphicsContext, _ size: CGSize) {
    guard !columns.isEmpty else { return }
    let one = size.width / CGFloat(columns.count)
    let widest = (columns.map { context.width(of: $0) }.max() ?? 0) + 4
    let every = min(columns.count, max(1, Int((widest / one).rounded(.up))))
    for c in stride(from: 0, to: columns.count, by: every) {
      let text = context.words(columns[c])
      let width = min(text.measure(in: size).width.rounded(.up), one * CGFloat(every))
      context.draw(text, in: CGRect(x: max(0, (CGFloat(c) + 0.5) * one - width / 2), y: 0, width: width, height: size.height))
    }
  }
}

// MARK: Treemap

/// Many parts of one whole as tiles, the largest first, when a donut would have too many.
public struct LiteTreemap: View {
  private let title: String
  private let description: String?
  private let items: [LiteChartItem]
  private let height: CGFloat
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  public init(
    _ title: String, description: String? = nil, data: [LiteChartItem], height: CGFloat = 220, format: LiteChartFormat = .number, showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    items = data.filter { $0.value > 0 }.sorted { $0.value > $1.value }
    self.height = height
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let total = items.reduce(0) { $0 + $1.value }
    let percents = items.map { style.write($0.value / total, .percent(fractionDigits: 1)) }
    let table = ChartTable(
      columns: [style.words.name, style.words.value, "%"], rows: items.indices.map { (items[$0].label, [style.write(items[$0].value, format), percents[$0]]) }
    )
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      // The tiles are laid out for the real size, so they stay close to squares on every screen.
      GeometryReader { geometry in
        let size = geometry.size
        let tiles = ChartMath.treemap(items.map(\.value), in: size)
        let points = tiles.indices.map { i in
          ChartPoint(
            at: CGPoint(x: tiles[i].midX / size.width, y: tiles[i].midY / size.height), label: items[i].label,
            rows: [ChartPoint.Row(value: style.write(items[i].value, format), label: percents[i])]
          )
        }
        let pick = ChartPick.mark { place in tiles.firstIndex { $0.contains(CGPoint(x: place.x * size.width, y: place.y * size.height)) } }
        ChartPlot(title: title, points: points, pick: pick) { context, _, active in
          for i in tiles.indices { draw(items[i].label, percents[i], in: tiles[i].insetBy(dx: 1, dy: 1), context.dimmed(active, i)) }
        }
      }
      .frame(height: height)
      .zIndex(1)
    }
  }

  private func draw(_ label: String, _ percent: String, in tile: CGRect, _ context: GraphicsContext) {
    guard !tile.isNull, tile.width > 0, tile.height > 0 else { return }
    context.fill(Path(roundedRect: tile, cornerRadius: LiteTokens.Radius.sm), with: .color(LiteTokens.Color.primary))
    // A tile too small for its words stays empty: a tap and the table say what it is.
    let room = CGSize(width: 1000, height: 100)
    let (name, share) = (context.words(label, LiteTokens.Color.primaryFg, weight: .medium), context.words(percent, LiteTokens.Color.primaryFg))
    let (first, second) = (name.measure(in: room), share.measure(in: room))
    guard first.width + 16 <= tile.width, first.height + 8 <= tile.height else { return }
    context.draw(name, at: CGPoint(x: tile.minX + 8, y: tile.minY + 6), anchor: .topLeading)
    guard second.width + 16 <= tile.width, first.height + second.height + 8 <= tile.height else { return }
    context.draw(share, at: CGPoint(x: tile.minX + 8, y: tile.minY + 6 + first.height), anchor: .topLeading)
  }
}

// MARK: Sankey

/// How an amount splits and joins on its way, such as from traffic source to page to result.
public struct LiteSankeyChart: View {
  private let title: String
  private let description: String?
  private let layout: SankeyLayout
  private let height: CGFloat
  private let format: LiteChartFormat
  private let showsTable: Bool
  private var style = ChartStyle()

  /// - Parameter flows: Every name used in them becomes a block.
  public init(
    _ title: String, description: String? = nil, flows: [LiteChartFlow], height: CGFloat = 240, format: LiteChartFormat = .number, showsTable: Bool = false
  ) {
    self.title = title
    self.description = description
    layout = SankeyLayout(flows)
    self.height = height
    self.format = format
    self.showsTable = showsTable
  }

  public var body: some View {
    let name = { (flow: LiteChartFlow) in "\(flow.from) → \(flow.to)" }
    let blocks = layout.nodes.map { node in
      ChartPoint(at: CGPoint(x: node.frame.midX, y: node.frame.midY), label: node.name, rows: [ChartPoint.Row(value: style.write(node.value, format))])
    }
    let ways = layout.flows.map { flow in
      ChartPoint(
        at: CGPoint(x: (flow.start.x + flow.end.x) / 2, y: (flow.start.y + flow.end.y + flow.height) / 2), label: name(flow.flow),
        rows: [ChartPoint.Row(value: style.write(flow.flow.value, format))]
      )
    }
    let table = ChartTable(
      columns: [style.words.name, style.words.value], rows: layout.flows.map { (name($0.flow), [style.write($0.flow.value, format)]) }
    )
    ChartCard(title: title, description: description, table: showsTable ? table : nil) {
      ChartPlot(title: title, points: blocks + ways, pick: .mark(layout.mark), draw: draw)
        .frame(height: height)
        .environment(\.layoutDirection, .leftToRight)
        .zIndex(1)
    }
  }

  /// A block lights up its flows, a flow lights up only itself.
  private func isLit(_ i: Int, _ active: Int?) -> Bool {
    guard let active else { return false }
    guard active < layout.nodes.count else { return active - layout.nodes.count == i }
    let name = layout.nodes[active].name
    return layout.flows[i].flow.from == name || layout.flows[i].flow.to == name
  }

  private func draw(_ context: GraphicsContext, _ size: CGSize, _ active: Int?) {
    let color = style.color(0)
    for (i, flow) in layout.flows.enumerated() {
      let (x1, x2) = (flow.start.x * size.width, flow.end.x * size.width)
      let (y1, y2, height) = (flow.start.y * size.height, flow.end.y * size.height, flow.height * size.height)
      let middle = (x1 + x2) / 2
      let ribbon = Path {
        $0.move(to: CGPoint(x: x1, y: y1))
        $0.addCurve(to: CGPoint(x: x2, y: y2), control1: CGPoint(x: middle, y: y1), control2: CGPoint(x: middle, y: y2))
        $0.addLine(to: CGPoint(x: x2, y: y2 + height))
        $0.addCurve(to: CGPoint(x: x1, y: y1 + height), control1: CGPoint(x: middle, y: y2 + height), control2: CGPoint(x: middle, y: y1 + height))
        $0.closeSubpath()
      }
      context.fill(ribbon, with: .color(color.opacity(isLit(i, active) ? 0.45 : 0.2)))
    }
    for node in layout.nodes {
      let rect = CGRect(
        x: node.frame.minX * size.width, y: node.frame.minY * size.height, width: node.frame.width * size.width, height: node.frame.height * size.height
      )
      context.fill(Path(roundedRect: rect, cornerRadius: 2), with: .color(color))
      let text = context.words(node.name, LiteTokens.Color.fg, weight: .medium)
      context.draw(text, at: CGPoint(x: node.isLast ? rect.minX - 6 : rect.maxX + 6, y: rect.midY), anchor: node.isLast ? .trailing : .leading)
    }
  }
}
