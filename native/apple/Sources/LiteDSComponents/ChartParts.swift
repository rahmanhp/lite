import LiteDS
import SwiftUI

/// What a color says about a value. Use success, warning and danger only when the value itself is good or bad.
public enum LiteChartTone: Sendable, CaseIterable {
  case primary, muted, success, warning, danger
}

/// The words the charts say by themselves. Change the ones you need once, on the view around them, for another language:
/// `.liteChartLabels(labels)`.
public struct LiteChartLabels: Sendable {
  public var name = "Name"
  public var value = "Value"
  public var total = "Total"
  public var less = "Less"
  public var more = "More"
  public var ofAll = "of all"
  public var ofPrevious = "of the step before"
  public var increase = "Increase"
  public var decrease = "Decrease"
  public var balance = "Balance"
  public var open = "Open"
  public var high = "High"
  public var low = "Low"
  public var close = "Close"
  public var up = "Up"
  public var down = "Down"
  public var target = "Target"
  public var lowest = "Lowest"
  public var lowerQuarter = "Lower quarter"
  public var median = "Median"
  public var upperQuarter = "Upper quarter"
  public var highest = "Highest"
  public var outliers = "Outliers"

  /// The English words.
  public init() {}
}

private struct LiteChartLabelsKey: EnvironmentKey {
  static let defaultValue = LiteChartLabels()
}

extension EnvironmentValues {
  var liteChartLabels: LiteChartLabels {
    get { self[LiteChartLabelsKey.self] }
    set { self[LiteChartLabelsKey.self] = newValue }
  }
}

extension View {
  /// Your own words for the charts inside this view.
  public func liteChartLabels(_ labels: LiteChartLabels) -> some View {
    environment(\.liteChartLabels, labels)
  }
}

private struct ChartOpenPointKey: EnvironmentKey {
  static let defaultValue: Int? = nil
}

extension EnvironmentValues {
  var chartOpenPoint: Int? {
    get { self[ChartOpenPointKey.self] }
    set { self[ChartOpenPointKey.self] = newValue }
  }
}

extension View {
  /// Opens the values of a point without a tap, for the pictures of the gallery.
  @_spi(Gallery) public func liteChartOpenPoint(_ index: Int?) -> some View {
    environment(\.chartOpenPoint, index)
  }
}

// MARK: - Pieces the charts share

/// The words, the language and the colors around a chart.
struct ChartStyle: DynamicProperty {
  @Environment(\.liteChartLabels) var words
  @Environment(\.locale) private var locale
  @Environment(\.colorScheme) private var scheme

  /// The colors of the series in their fixed order. Everything after the fifth is gray: combine it into "Other".
  func color(_ series: Int) -> Color {
    switch series {
    case 0: return scheme == .dark ? LiteTokens.Primitive.blue500 : LiteTokens.Color.primary
    case 1: return LiteTokens.Primitive.amber400
    case 2: return LiteTokens.Primitive.cyan600
    case 3: return LiteTokens.Primitive.green400
    case 4: return LiteTokens.Primitive.red600
    default: return LiteTokens.Primitive.neutral400
    }
  }

  func color(_ tone: LiteChartTone) -> Color {
    switch tone {
    case .primary: return color(0)
    case .muted: return LiteTokens.Color.fgSubtle
    case .success: return LiteTokens.Color.success
    case .warning: return LiteTokens.Color.warning
    case .danger: return LiteTokens.Color.danger
    }
  }

  func write(_ value: Double, _ format: LiteChartFormat) -> String { format.write(value, locale) }

  /// The numbers beside an axis: shorter from 10,000 up, so they stay narrow.
  func axis(_ ticks: [Double], _ format: LiteChartFormat) -> [String] {
    let isLong = ticks.contains { abs($0) >= 10_000 }
    return ticks.map { isLong ? format.short($0, locale) : format.write($0, locale) }
  }
}

struct ChartTable {
  var columns: [String]
  var rows: [(String, [String])]
}

/// The card: title, plot, legend and, when asked for, a table with every number.
struct ChartCard<Content: View>: View {
  let title: String
  let description: String?
  var table: ChartTable?
  @ViewBuilder let content: Content

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      VStack(alignment: .leading, spacing: 2) {
        Text(title).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        if let description { Text(description).small() }
      }
      content
      if let table { ChartNumbers(table: table) }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .chatCard()
  }
}

private struct ChartNumbers: View {
  let table: ChartTable

  var body: some View {
    ViewThatFits(in: .horizontal) {
      grid
      ScrollView(.horizontal) { grid }
    }
  }

  private var grid: some View {
    Grid(horizontalSpacing: LiteTokens.Space.s3, verticalSpacing: LiteTokens.Space.s2) {
      row(table.columns[0], Array(table.columns.dropFirst()), color: LiteTokens.Color.fgMuted, weight: .medium)
      ForEach(table.rows.indices, id: \.self) { i in
        Line().gridCellUnsizedAxes(.horizontal)
        row(table.rows[i].0, table.rows[i].1, color: LiteTokens.Color.fg, weight: .regular)
      }
    }
    .font(ChatMetrics.caption.monospacedDigit())
    .lineLimit(1)
  }

  private func row(_ name: String, _ cells: [String], color: Color, weight: Font.Weight) -> some View {
    GridRow {
      Text(name).foregroundStyle(color).frame(maxWidth: .infinity, alignment: .leading)
      ForEach(cells.indices, id: \.self) { Text(cells[$0]).foregroundStyle(LiteTokens.Color.fgMuted).gridColumnAlignment(.trailing) }
    }
    .fontWeight(weight)
    .accessibilityElement(children: .combine)
  }
}

struct LegendItem {
  var label: String
  var color: Color
  var value: String?
  var isHollow = false
}

/// The names of the series. The points in the plot say them too, so VoiceOver skips these.
struct ChartLegend: View {
  let items: [LegendItem]
  /// Under each other, with the values at the end.
  var isList = false

  var body: some View {
    let layout = isList ? AnyLayout(VStackLayout(alignment: .leading, spacing: LiteTokens.Space.s2)) : AnyLayout(FlowLayout(spacing: LiteTokens.Space.s3))
    layout {
      ForEach(items.indices, id: \.self) { i in
        let shape = RoundedRectangle(cornerRadius: 2)
        HStack(spacing: 6) {
          Group {
            if items[i].isHollow { shape.strokeBorder(items[i].color, lineWidth: 1) } else { shape.fill(items[i].color) }
          }
          .frame(width: 8, height: 8)
          Text(items[i].label).small()
          if let value = items[i].value {
            Spacer(minLength: LiteTokens.Space.s2)
            Text(value).font(ChatMetrics.caption.weight(.medium).monospacedDigit()).foregroundStyle(LiteTokens.Color.fg)
          }
        }
      }
    }
    .accessibilityHidden(true)
  }
}

/// A round chart with its legend: beside each other, or under each other where that does not fit.
struct ChartWithLegend<Plot: View>: View {
  let legend: [LegendItem]
  @ViewBuilder let plot: Plot

  var body: some View {
    ViewThatFits(in: .horizontal) {
      HStack(spacing: LiteTokens.Space.s6) {
        plot.frame(width: 160, height: 160)
        ChartLegend(items: legend, isList: true).frame(minWidth: 112, maxWidth: .infinity)
      }
      VStack(spacing: LiteTokens.Space.s4) {
        plot.frame(width: 160, height: 160)
        ChartLegend(items: legend, isList: true)
      }
    }
    .zIndex(1)
  }
}

/// A mark or a place on the axis that can be read: where its values show, and what they say.
struct ChartPoint {
  struct Row {
    var value: String
    var label: String?
    var color: Color?
  }

  var at: CGPoint
  var label: String
  var rows: [Row]

  var text: String { rows.map { [$0.label, $0.value].compactMap { $0 }.joined(separator: " ") }.joined(separator: ", ") }
}

/// What a finger picks: the nearest place across or down, a dot close to it, or the mark that is there. Places are from 0 to 1.
enum ChartPick {
  case across, down, near
  case mark((CGPoint) -> Int?)

  func find(_ points: [ChartPoint], at place: CGPoint, in size: CGSize) -> Int? {
    guard size.width > 0, size.height > 0 else { return nil }
    func away(_ i: Int) -> CGFloat {
      let (x, y) = (points[i].at.x * size.width - place.x, points[i].at.y * size.height - place.y)
      switch self {
      case .across: return abs(x)
      case .down: return abs(y)
      default: return (x * x + y * y).squareRoot()
      }
    }
    if case .mark(let at) = self { return at(CGPoint(x: place.x / size.width, y: place.y / size.height)) }
    guard let nearest = points.indices.min(by: { away($0) < away($1) }) else { return nil }
    if case .near = self, away(nearest) > 32 { return nil }
    return nearest
  }
}

/// The plot. A tap or the pointer shows the values of a mark, and where `pick` goes across a finger can slide along them; the arrow
/// keys do the same on the Mac. VoiceOver finds every point as its own item.
struct ChartPlot<Overlay: View>: View {
  let title: String
  let points: [ChartPoint]
  let pick: ChartPick
  /// How many points the up and down keys move, for a grid.
  var step = 1
  let draw: (GraphicsContext, CGSize, Int?) -> Void
  @ViewBuilder let overlay: (Int?) -> Overlay
  @State private var chosen: Int?
  @Environment(\.chartOpenPoint) private var opened

  private var active: Int? { (chosen ?? opened).flatMap { points.indices.contains($0) ? $0 : nil } }

  var body: some View {
    let active = active
    GeometryReader { geometry in
      let size = geometry.size
      ZStack {
        Canvas { context, size in draw(context, size, active) }
        overlay(active)
      }
      .accessibilityHidden(true)
      .frame(width: size.width, height: size.height)
      .overlay { if let active { ChartTooltipPlace(at: points[active].at) { ChartTooltip(point: points[active]) } } }
      .contentShape(Rectangle())
      .onTapGesture(coordinateSpace: .local) { place in
        let next = pick.find(points, at: place, in: size)
        chosen = next == chosen ? nil : next
      }
      .gesture(slide(in: size), isSimultaneous: true) {
        if case .across = pick { chosen = nil }
      }
      .onContinuousHover(coordinateSpace: .local) { phase in
        switch phase {
        case .active(let place): chosen = pick.find(points, at: place, in: size)
        case .ended: chosen = nil
        }
      }
      .background { reader(size) }
    }
    .modifier(ChartKeys(count: points.count, step: step, chosen: $chosen))
    .accessibilityElement(children: .contain)
    .accessibilityLabel(title)
    .zIndex(1)
  }

  private func slide(in size: CGSize) -> some Gesture {
    DragGesture(minimumDistance: 12, coordinateSpace: .local)
      .onChanged { drag in
        // Up and down belong to the page that scrolls.
        guard case .across = pick, abs(drag.translation.width) > abs(drag.translation.height) else { return }
        chosen = pick.find(points, at: drag.location, in: size)
      }
      .onEnded { _ in
        if case .across = pick { chosen = nil }
      }
  }

  private func reader(_ size: CGSize) -> some View {
    ForEach(points.indices, id: \.self) { i in
      let frame = frame(of: points[i], in: size)
      Color.clear
        .frame(width: frame.width, height: frame.height)
        .accessibilityElement()
        .accessibilityLabel(points[i].label)
        .accessibilityValue(points[i].text)
        .position(x: frame.midX, y: frame.midY)
    }
  }

  private func frame(of point: ChartPoint, in size: CGSize) -> CGRect {
    let share = CGFloat(max(1, points.count))
    let center = CGPoint(x: point.at.x * size.width, y: point.at.y * size.height)
    switch pick {
    case .across: return CGRect(x: center.x - size.width / share / 2, y: 0, width: size.width / share, height: size.height)
    case .down: return CGRect(x: 0, y: center.y - size.height / share / 2, width: size.width, height: size.height / share)
    default: return CGRect(x: center.x - 14, y: center.y - 14, width: 28, height: 28)
    }
  }
}

extension ChartPlot where Overlay == EmptyView {
  init(title: String, points: [ChartPoint], pick: ChartPick, step: Int = 1, draw: @escaping (GraphicsContext, CGSize, Int?) -> Void) {
    self.init(title: title, points: points, pick: pick, step: step, draw: draw) { _ in EmptyView() }
  }
}

private struct ChartKeys: ViewModifier {
  let count: Int
  let step: Int
  @Binding var chosen: Int?

  func body(content: Content) -> some View {
    #if os(macOS)
    content
      .focusable()
      .onMoveCommand { direction in
        let move: Int
        switch direction {
        case .right: move = 1
        case .left: move = -1
        case .down: move = step
        case .up: move = -step
        @unknown default: return
        }
        let next = chosen.map { $0 + move } ?? 0
        if (0..<count).contains(next) { chosen = next }
      }
      .onExitCommand { chosen = nil }
    #else
    content
    #endif
  }
}

/// Puts the tooltip above its point, or below a point at the top, and keeps it between the sides of the plot.
private struct ChartTooltipPlace: Layout {
  let at: CGPoint

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize { proposal.replacingUnspecifiedDimensions() }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    for tooltip in subviews {
      let size = tooltip.sizeThatFits(.unspecified)
      let x = min(max(0, at.x * bounds.width - size.width / 2), max(0, bounds.width - size.width))
      let y = at.y * bounds.height
      let top = at.y < 0.12 ? y + 12 : y - 12 - size.height
      tooltip.place(at: CGPoint(x: bounds.minX + x, y: bounds.minY + top), anchor: .topLeading, proposal: .unspecified)
    }
  }
}

private struct ChartTooltip: View {
  let point: ChartPoint

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
    VStack(alignment: .leading, spacing: 2) {
      Text(point.label).small()
      ForEach(point.rows.indices, id: \.self) { i in
        let row = point.rows[i]
        HStack(spacing: LiteTokens.Space.s2) {
          if let color = row.color { Capsule().fill(color).frame(width: 10, height: 2) }
          Text(row.value).font(ChatMetrics.caption.weight(.semibold).monospacedDigit()).foregroundStyle(LiteTokens.Color.fg)
          if let label = row.label { Text(label).small() }
        }
      }
    }
    .lineLimit(1)
    .fixedSize()
    .padding(.horizontal, 10)
    .padding(.vertical, LiteTokens.Space.s2)
    .background(LiteTokens.Color.bg, in: shape)
    .overlay(shape.strokeBorder(LiteTokens.Color.line, lineWidth: LiteTokens.Border.default))
    .shadow(color: .black.opacity(0.12), radius: 8, y: 4)
    .allowsHitTesting(false)
    .accessibilityHidden(true)
  }
}

struct AxisLabel {
  var at: CGFloat
  var text: String
}

/// A plot with numbers on the left and labels under it. With `isThin`, labels that do not fit are left out, for points in time; names
/// get cut short instead. Time and numbers run from left to right in every language.
struct ChartAxes: View {
  let title: String
  let ticks: [Double]
  let numbers: [String]
  let across: [AxisLabel]
  let points: [ChartPoint]
  let height: CGFloat
  var pick = ChartPick.across
  var isThin = false
  let draw: (GraphicsContext, CGSize, Int?) -> Void

  var body: some View {
    HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      VStack(alignment: .trailing, spacing: 0) {
        ForEach(Array(numbers.indices.reversed()), id: \.self) { i in
          if i < numbers.count - 1 { Spacer(minLength: 0) }
          Text(numbers[i]).font(ChatMetrics.caption.monospacedDigit()).foregroundStyle(LiteTokens.Color.fgMuted).fixedSize().frame(height: 0)
        }
      }
      .frame(height: height)
      .accessibilityHidden(true)
      VStack(spacing: LiteTokens.Space.s2) {
        ChartPlot(title: title, points: points, pick: pick) { context, size, active in
          for tick in ticks {
            let y = size.height * (1 - ChartMath.part(tick, of: ticks))
            context.line(from: CGPoint(x: 0, y: y), to: CGPoint(x: size.width, y: y), tick == 0 ? LiteTokens.Color.lineStrong : LiteTokens.Color.line)
          }
          draw(context, size, active)
        }
        .frame(height: height)
        Text(" ")
          .font(ChatMetrics.caption)
          .frame(maxWidth: .infinity)
          .overlay { Canvas { context, size in drawLabels(context, size) } }
          .accessibilityHidden(true)
      }
      .zIndex(1)
    }
    .padding(.top, 6)
    .environment(\.layoutDirection, .leftToRight)
    .zIndex(1)
  }

  private func drawLabels(_ context: GraphicsContext, _ size: CGSize) {
    guard !across.isEmpty else { return }
    let one = size.width / CGFloat(across.count)
    var every = Int((Double(across.count) / 7).rounded(.up))
    let widest = (across.map { context.width(of: $0.text) }.max() ?? 0) + 8
    while isThin, every < across.count, one * CGFloat(every) < widest { every += 1 }
    for i in stride(from: 0, to: across.count, by: every) {
      let text = context.words(across[i].text)
      let width = min(text.measure(in: size).width.rounded(.up), one * CGFloat(every))
      let x = min(max(0, across[i].at * size.width - width / 2), max(0, size.width - width))
      context.draw(text, in: CGRect(x: x, y: 0, width: width, height: size.height))
    }
  }
}

extension GraphicsContext {
  func line(from: CGPoint, to: CGPoint, _ color: Color, width: CGFloat = LiteTokens.Border.default, cap: CGLineCap = .butt) {
    stroke(Path { $0.move(to: from); $0.addLine(to: to) }, with: .color(color), style: StrokeStyle(lineWidth: width, lineCap: cap))
  }

  func trend(_ points: [CGPoint], _ color: Color, width: CGFloat = 2, isClosed: Bool = false) {
    stroke(Path(points, isClosed: isClosed), with: .color(color), style: StrokeStyle(lineWidth: width, lineCap: .round, lineJoin: .round))
  }

  /// A dot with a ring in the color of the card, so it stands out on lines.
  func dot(_ center: CGPoint, _ color: Color, size: CGFloat = 8) {
    fill(Path(center: center, radius: size / 2 + 2), with: .color(LiteTokens.Color.bg))
    fill(Path(center: center, radius: size / 2), with: .color(color))
  }

  /// The column behind the active place.
  func band(_ active: Int?, of count: Int, in size: CGSize) {
    guard let active else { return }
    let width = size.width / CGFloat(count)
    let rect = CGRect(x: width * CGFloat(active), y: 0, width: width, height: size.height)
    fill(Path(roundedRect: rect, cornerRadius: LiteTokens.Radius.sm), with: .color(LiteTokens.Color.muted))
  }

  /// A bar between two parts of the height, counted from the bottom. Only the end at `to` is round.
  func bar(at center: CGFloat, width: CGFloat, from: CGFloat, to: CGFloat, in size: CGSize, _ color: Color, isRound: Bool = true) {
    let (start, end) = (size.height * (1 - from), size.height * (1 - to))
    guard start != end, width > 0 else { return }
    let radius = isRound ? min(LiteTokens.Radius.sm, width / 2, abs(end - start)) : 0
    let isUp = end < start
    let shape = UnevenRoundedRectangle(
      topLeadingRadius: isUp ? radius : 0, bottomLeadingRadius: isUp ? 0 : radius, bottomTrailingRadius: isUp ? 0 : radius,
      topTrailingRadius: isUp ? radius : 0
    )
    fill(shape.path(in: CGRect(x: center - width / 2, y: min(start, end), width: width, height: abs(end - start))), with: .color(color))
  }

  /// An arc from `start` for `share` of a full turn; 0 is the top.
  func ring(_ center: CGPoint, radius: CGFloat, start: CGFloat, share: CGFloat, width: CGFloat, _ color: Color, cap: CGLineCap = .butt) {
    let from = Angle.degrees(Double(start) * 360 - 90)
    let to = Angle.degrees(Double(start + share) * 360 - 90)
    let path = Path {
      $0.addArc(center: center, radius: radius, startAngle: from, endAngle: to, clockwise: false)
    }
    stroke(path, with: .color(color), style: StrokeStyle(lineWidth: width, lineCap: cap))
  }

  func words(_ text: String, _ color: Color = LiteTokens.Color.fgMuted, weight: Font.Weight = .regular) -> ResolvedText {
    resolve(Text(text).font(ChatMetrics.caption.weight(weight).monospacedDigit()).foregroundColor(color))
  }

  func width(of text: String) -> CGFloat { words(text).measure(in: CGSize(width: 1000, height: 100)).width }

  /// Fainter while another mark is active.
  func dimmed(_ active: Int?, _ index: Int) -> GraphicsContext {
    var copy = self
    if let active, active != index { copy.opacity = 0.4 }
    return copy
  }
}

extension Path {
  init(_ points: [CGPoint], isClosed: Bool = false) {
    self.init()
    addLines(points)
    if isClosed, !points.isEmpty { closeSubpath() }
  }

  init(center: CGPoint, radius: CGFloat) {
    self.init(ellipseIn: CGRect(x: center.x - radius, y: center.y - radius, width: radius * 2, height: radius * 2))
  }
}
