import LiteDS
import SwiftUI

/// One event of a ``LiteTimeline``.
public struct LiteTimelineItem: Sendable {
  /// Where it is in the course of things.
  public enum State: Sendable {
    case done, current, upcoming
  }

  public var title: String
  public var time: String?
  public var details: String?
  public var state: State
  /// Shown in a circle in the color of `tone`, instead of the dot.
  public var systemImage: String?
  public var tone: LiteDataTone

  public init(
    _ title: String, time: String? = nil, details: String? = nil, state: State = .done, systemImage: String? = nil,
    tone: LiteDataTone = .blue
  ) {
    self.title = title
    self.time = time
    self.details = details
    self.state = state
    self.systemImage = systemImage
    self.tone = tone
  }
}

/// Events in order on one line: an order on its way, or the history of a company. The line is dashed for what is still to come.
public struct LiteTimeline: View {
  @Environment(\.liteDataLabels) private var labels
  let items: [LiteTimelineItem]

  public init(_ items: [LiteTimelineItem]) {
    self.items = items
  }

  public var body: some View {
    let icons = items.contains { $0.systemImage != nil }
    VStack(alignment: .leading, spacing: 0) {
      ForEach(items.indices, id: \.self) { i in
        let item = items[i]
        let isLast = i == items.count - 1
        HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
          VStack(spacing: 2) {
            mark(item).frame(height: icons ? 32 : 20)
            if !isLast {
              VerticalLine()
                .stroke(
                  LiteTokens.Color.lineStrong,
                  style: StrokeStyle(lineWidth: 2, lineCap: .round, dash: items[i + 1].state == .upcoming ? [3, 5] : [])
                )
                .frame(width: 2)
            }
          }
          .frame(width: icons ? 32 : 16)
          VStack(alignment: .leading, spacing: 2) {
            HStack(alignment: .firstTextBaseline) {
              Text(item.title)
                .font(.body.weight(.medium))
                .foregroundStyle(item.state == .upcoming ? LiteTokens.Color.fgMuted : LiteTokens.Color.fg)
              Spacer(minLength: LiteTokens.Space.s3)
              if let time = item.time { Text(time).small() }
            }
            if let details = item.details { Text(details).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted) }
          }
          .padding(.top, icons ? 5 : 0)
          .padding(.bottom, isLast ? 0 : LiteTokens.Space.s5)
        }
        .fixedSize(horizontal: false, vertical: true)
        .accessibilityElement(children: .combine)
        .accessibilityValue(word(for: item.state))
      }
    }
  }

  @ViewBuilder
  private func mark(_ item: LiteTimelineItem) -> some View {
    if let systemImage = item.systemImage {
      Image(systemName: systemImage)
        .font(.system(size: 14))
        .foregroundStyle(item.tone.solid)
        .frame(width: 32, height: 32)
        .background(item.tone.soft, in: Circle())
        .accessibilityHidden(true)
    } else {
      switch item.state {
      case .done: Dot(color: LiteTokens.Color.fgMuted, size: 10)
      case .current: Dot(color: LiteTokens.Color.link, size: 10).padding(3).background(LiteTokens.Color.primarySubtle, in: Circle())
      case .upcoming: Circle().strokeBorder(LiteTokens.Color.lineStrong, lineWidth: 2).frame(width: 10, height: 10)
      }
    }
  }

  private func word(for state: LiteTimelineItem.State) -> String {
    switch state {
    case .done: return labels.done
    case .current: return labels.now
    case .upcoming: return labels.later
    }
  }
}

private struct VerticalLine: Shape {
  func path(in rect: CGRect) -> Path {
    Path {
      $0.move(to: CGPoint(x: rect.midX, y: rect.minY + 2))
      $0.addLine(to: CGPoint(x: rect.midX, y: rect.maxY - 2))
    }
  }
}

private struct SlidePlaces: PreferenceKey {
  static let defaultValue: [Int: CGRect] = [:]
  static func reduce(value: inout [Int: CGRect], nextValue: () -> [Int: CGRect]) { value.merge(nextValue()) { $1 } }
}

/// Slides next to each other that people swipe through, with dots and arrows under them. The next slide shows a little, so
/// people see that there is more.
public struct LiteCarousel<Slide: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteDataLabels) private var labels
  @State private var places: [Int: CGRect] = [:]
  @State private var width: CGFloat = 0
  let label: String
  let count: Int
  let slideWidth: CGFloat
  let slide: (Int) -> Slide

  /// - Parameters:
  ///   - label: what the slides are, for VoiceOver, such as "Places to stay".
  ///   - slide: makes the slide with this number, from 0.
  public init(_ label: String, count: Int, slideWidth: CGFloat = 260, @ViewBuilder slide: @escaping (Int) -> Slide) {
    self.label = label
    self.count = count
    self.slideWidth = slideWidth
    self.slide = slide
  }

  public var body: some View {
    ScrollViewReader { proxy in
      VStack(spacing: LiteTokens.Space.s2) {
        ScrollView(.horizontal, showsIndicators: false) {
          HStack(alignment: .top, spacing: LiteTokens.Space.s4) {
            ForEach(0..<count, id: \.self) { i in
              slide(i)
                .frame(width: slideWidth)
                .background(GeometryReader { Color.clear.preference(key: SlidePlaces.self, value: [i: $0.frame(in: .named("carousel"))]) })
                .accessibilityElement(children: .contain)
                .accessibilityLabel(labels.slide(i + 1, count))
                .id(i)
            }
          }
          .snaps()
        }
        .snapping()
        .coordinateSpace(name: "carousel")
        .background(GeometryReader { box in Color.clear.onAppear { width = box.size.width }.onChange(of: box.size.width) { width = $0 } })
        .onPreferenceChange(SlidePlaces.self) { places = $0 }
        HStack(spacing: 6) {
          ForEach(0..<count, id: \.self) { i in
            Capsule().fill(i == current ? LiteTokens.Color.primary : LiteTokens.Color.lineStrong).frame(width: i == current ? 20 : 8, height: 8)
          }
          .accessibilityHidden(true)
          Spacer()
          arrow(labels.previousSlide, "chevron.left", current > 0, to: current - 1, proxy)
          arrow(labels.nextSlide, "chevron.right", current < count - 1, to: current + 1, proxy)
        }
        .animation(reduceMotion ? nil : LiteTokens.Spring.snappy, value: current)
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }

  private func arrow(_ title: String, _ systemImage: String, _ isOn: Bool, to: Int, _ proxy: ScrollViewProxy) -> some View {
    ChatIconButton(title, systemImage: systemImage, color: isOn ? LiteTokens.Color.fgMuted : LiteTokens.Color.fgSubtle) {
      withAnimation(reduceMotion ? nil : LiteTokens.Spring.gentle) { proxy.scrollTo(to, anchor: .leading) }
    }
    .disabled(!isOn)
  }

  /// The slide at the start. At the end of the row the last slides show together, so then it is the last one.
  private var current: Int {
    if let last = places[count - 1], width > 0, last.maxX <= width + 1 { return count - 1 }
    return places.min { abs($0.value.minX) < abs($1.value.minX) }?.key ?? 0
  }
}

extension View {
  @ViewBuilder
  fileprivate func snaps() -> some View {
    if #available(iOS 17, macOS 14, *) { scrollTargetLayout() } else { self }
  }

  @ViewBuilder
  fileprivate func snapping() -> some View {
    if #available(iOS 17, macOS 14, *) { scrollTargetBehavior(.viewAligned) } else { self }
  }
}

/// One row of a ``LiteSortableList``. A fixed row keeps its place.
public struct LiteSortableItem: Identifiable, Sendable, Hashable {
  public let id: String
  public var title: String
  public var details: String?
  public var isFixed: Bool

  public init(id: String, title: String, details: String? = nil, isFixed: Bool = false) {
    self.id = id
    self.title = title
    self.details = details
    self.isFixed = isFixed
  }
}

/// A list people put in their own order by dragging the handle. VoiceOver has the actions Move up and Move down.
public struct LiteSortableList: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteDataLabels) private var labels
  @State private var heights: [String: CGFloat] = [:]
  @State private var dragged: String?
  /// How far the row was moved by changing places, taken off the finger's distance.
  @State private var travelled: CGFloat = 0
  @State private var offset: CGFloat = 0
  @Binding var items: [LiteSortableItem]
  private let gap = LiteTokens.Space.s2

  public init(_ items: Binding<[LiteSortableItem]>) {
    _items = items
  }

  public var body: some View {
    VStack(spacing: gap) { ForEach(items) { row($0) } }
      .onPreferenceChange(DataHeights.self) { heights = $0 }
  }

  private func row(_ item: LiteSortableItem) -> some View {
    let isHeld = dragged == item.id
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    let content = HStack(spacing: 0) {
      Image(systemName: "line.3.horizontal")
        .foregroundStyle(item.isFixed ? LiteTokens.Color.lineStrong : LiteTokens.Color.fgMuted)
        .frame(width: 44, height: 44)
        .contentShape(Rectangle())
        .gesture(drag(item), including: item.isFixed ? .none : .all) {
          guard dragged == item.id else { return }
          withAnimation(LiteTokens.Spring.snappy) {
            dragged = nil
            offset = 0
          }
        }
        .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: 2) {
        Text(item.title).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
        if let details = item.details { Text(details).small() }
      }
      .padding(.vertical, LiteTokens.Space.s2)
      .frame(maxWidth: .infinity, alignment: .leading)
    }
    .padding(.trailing, LiteTokens.Space.s3)
    .background(item.isFixed ? LiteTokens.Color.surface : LiteTokens.Color.bg, in: shape)
    .overlay(shape.strokeBorder(LiteTokens.Color.line, lineWidth: LiteTokens.Border.default))
    .rowHeight(item.id)
    .shadow(color: .black.opacity(isHeld ? 0.15 : 0), radius: LiteTokens.Space.s2, y: 2)
    .offset(y: isHeld ? offset : 0)
    .zIndex(isHeld ? 1 : 0)
    .accessibilityElement(children: .combine)
    return Group {
      if item.isFixed {
        content
      } else {
        content
          .accessibilityAction(named: labels.moveUp) { move(item.id, by: -1) }
          .accessibilityAction(named: labels.moveDown) { move(item.id, by: 1) }
      }
    }
  }

  private func drag(_ item: LiteSortableItem) -> some Gesture {
    DragGesture(minimumDistance: 2, coordinateSpace: .global)
      .onChanged { value in
        if dragged != item.id {
          dragged = item.id
          travelled = 0
        }
        offset = value.translation.height - travelled
        guard let at = items.firstIndex(where: { $0.id == item.id }) else { return }
        let step = offset > 0 ? 1 : -1
        guard items.indices.contains(at + step), let height = heights[items[at + step].id] else { return }
        // Past the middle of the neighbor, they change places.
        if abs(offset) > height / 2, move(item.id, by: step) {
          travelled += CGFloat(step) * (height + gap)
          offset -= CGFloat(step) * (height + gap)
        }
      }
      .onEnded { _ in
        withAnimation(LiteTokens.Spring.snappy) {
          dragged = nil
          offset = 0
        }
      }
  }

  @discardableResult
  private func move(_ id: String, by step: Int) -> Bool {
    guard let moved = Self.moved(items, id: id, by: step) else { return false }
    withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { items = moved }
    if let at = moved.firstIndex(where: { $0.id == id }) { announce(labels.moved(moved[at].title, at + 1, moved.count)) }
    return true
  }

  /// The new order, or nil when there is no place to go. Nothing goes past a fixed row.
  static func moved(_ items: [LiteSortableItem], id: String, by step: Int) -> [LiteSortableItem]? {
    guard let from = items.firstIndex(where: { $0.id == id }), items.indices.contains(from + step) else { return nil }
    if items[from].isFixed || items[from + step].isFixed { return nil }
    var result = items
    result.swapAt(from, from + step)
    return result
  }
}

/// A number whose digits roll when it changes: visitors, sales, a score. Give it the text as people should read it, with its
/// signs and separators, such as "$1,284", and set the font on it as on a `Text`.
public struct LiteRollingNumber: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let text: String

  public init(_ text: String) {
    self.text = text
  }

  public var body: some View {
    Text(text)
      .monospacedDigit()
      .contentTransition(reduceMotion ? .opacity : .numericText())
      .animation(LiteTokens.Spring.gentle, value: text)
  }
}

/// Two versions of one picture on top of each other, with a line people drag to see more of one or the other. It has no height
/// of its own: give it a frame or an aspect ratio.
public struct LiteImageCompare<Before: View, After: View>: View {
  @Environment(\.liteDataLabels) private var labels
  @State private var at: Double
  let showsTags: Bool
  let before: Before
  let after: After

  /// - Parameters:
  ///   - start: where the line starts, from 0 to 1.
  ///   - showsTags: shows Before and After in the corners.
  public init(start: Double = 0.5, showsTags: Bool = true, @ViewBuilder before: () -> Before, @ViewBuilder after: () -> After) {
    _at = State(initialValue: min(1, max(0, start)))
    self.showsTags = showsTags
    self.before = before()
    self.after = after()
  }

  public var body: some View {
    GeometryReader { box in
      let x = box.size.width * at
      ZStack(alignment: .topLeading) {
        after.frame(width: box.size.width, height: box.size.height).clipped()
        before
          .frame(width: box.size.width, height: box.size.height)
          .mask(alignment: .leading) { Rectangle().frame(width: x) }
        if showsTags {
          HStack {
            tag(labels.before).opacity(at < 0.2 ? 0 : 1)
            Spacer()
            tag(labels.after).opacity(at > 0.8 ? 0 : 1)
          }
          .padding(LiteTokens.Space.s3)
        }
        ZStack {
          Rectangle().fill(.white).frame(width: 2)
          Image(systemName: "chevron.left.chevron.right")
            .font(.system(size: 14, weight: .semibold))
            .foregroundStyle(LiteTokens.Primitive.neutral900)
            .frame(width: 36, height: 36)
            .background(.white, in: Circle())
            .shadow(color: .black.opacity(0.2), radius: 4, y: 1)
        }
        .frame(width: 36, height: box.size.height)
        .offset(x: x - 18)
      }
      .contentShape(Rectangle())
      .gesture(DragGesture(minimumDistance: 0).onChanged { at = min(1, max(0, $0.location.x / box.size.width)) })
    }
    .background(LiteTokens.Color.muted)
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(labels.compare)
    .accessibilityValue("\(Int((at * 100).rounded()))% \(labels.before)")
    .accessibilityAdjustableAction { direction in
      at = min(1, max(0, at + (direction == .increment ? 0.05 : -0.05)))
    }
  }

  private func tag(_ text: String) -> some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(.white)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, LiteTokens.Space.s1)
      .background(.black.opacity(0.6), in: RoundedRectangle(cornerRadius: LiteTokens.Radius.sm))
  }
}

/// One fact of a ``LiteKeyValueList``. Without a value the list says that it is not set.
public struct LiteKeyValue: Sendable, Hashable {
  public var label: String
  public var value: String?
  /// Shows a copy button for this text.
  public var copy: String?

  public init(_ label: String, value: String? = nil, copy: String? = nil) {
    self.label = label
    self.value = value
    self.copy = copy
  }
}

/// Facts about one thing, each with its label: an order, a server, a person.
public struct LiteKeyValueList: View {
  public enum Layout: Sendable {
    /// The value on the other side of the row, with lines between the rows.
    case rows
    /// The value under its label.
    case stacked
    /// As `stacked`, in as many columns as fit.
    case grid
  }

  @Environment(\.liteDataLabels) private var labels
  let items: [LiteKeyValue]
  let layout: Layout

  public init(_ items: [LiteKeyValue], layout: Layout = .rows) {
    self.items = items
    self.layout = layout
  }

  public var body: some View {
    switch layout {
    case .rows:
      VStack(spacing: 0) {
        ForEach(items.indices, id: \.self) { i in
          if i > 0 { Line() }
          HStack(spacing: LiteTokens.Space.s4) {
            Text(items[i].label).font(.body).foregroundStyle(LiteTokens.Color.fgMuted)
            Spacer(minLength: 0)
            value(items[i]).multilineTextAlignment(.trailing)
          }
          .frame(minHeight: rowHeight)
          .accessibilityElement(children: items[i].copy == nil ? .combine : .contain)
        }
      }
    case .stacked:
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) { stacked }
    case .grid:
      LazyVGrid(
        columns: [GridItem(.adaptive(minimum: 140), spacing: LiteTokens.Space.s4, alignment: .topLeading)], alignment: .leading,
        spacing: LiteTokens.Space.s4
      ) { stacked }
    }
  }

  private var stacked: some View {
    ForEach(items.indices, id: \.self) { i in
      VStack(alignment: .leading, spacing: 2) {
        Text(items[i].label).small()
        value(items[i])
      }
      .accessibilityElement(children: items[i].copy == nil ? .combine : .contain)
    }
  }

  private func value(_ item: LiteKeyValue) -> some View {
    HStack(spacing: 0) {
      if let value = item.value {
        Text(value).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
      } else {
        Text(labels.notSet).font(.body).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      if let copy = item.copy {
        CopyButton(text: copy).padding(.vertical, -LiteTokens.Space.s2).accessibilityLabel(labels.copyItem(item.label))
      }
    }
  }

  private var rowHeight: CGFloat {
    #if os(macOS)
    return 32
    #else
    return 44
    #endif
  }
}

/// A plan or product in a ``LiteComparisonTable``. The featured one has a colored column and a badge.
public struct LiteComparisonColumn: Sendable, Hashable {
  public var name: String
  public var details: String?
  public var isFeatured: Bool
  public var badge: String?

  public init(_ name: String, details: String? = nil, isFeatured: Bool = false, badge: String? = nil) {
    self.name = name
    self.details = details
    self.isFeatured = isFeatured
    self.badge = badge
  }
}

/// What a row of a ``LiteComparisonTable`` says about a column.
public enum LiteComparisonValue: Sendable, Hashable, ExpressibleByStringLiteral, ExpressibleByBooleanLiteral {
  case text(String)
  /// A check or a dash.
  case included(Bool)

  public init(stringLiteral value: String) { self = .text(value) }
  public init(booleanLiteral value: Bool) { self = .included(value) }
}

/// One row, with a value for every column in their order.
public struct LiteComparisonRow: Sendable, Hashable {
  public var label: String
  public var details: String?
  public var values: [LiteComparisonValue]

  public init(_ label: String, details: String? = nil, values: [LiteComparisonValue]) {
    self.label = label
    self.details = details
    self.values = values
  }
}

/// Rows under one title.
public struct LiteComparisonGroup: Sendable, Hashable {
  public var title: String?
  public var rows: [LiteComparisonRow]

  public init(_ title: String? = nil, rows: [LiteComparisonRow]) {
    self.title = title
    self.rows = rows
  }
}

/// What each plan or product has, next to each other. The names of the rows stay in view while the columns scroll sideways.
public struct LiteComparisonTable: View {
  @Environment(\.liteDataLabels) private var labels
  @State private var width: CGFloat = 360
  @State private var scrolled: CGFloat = 0
  let label: String
  let columns: [LiteComparisonColumn]
  let groups: [LiteComparisonGroup]

  /// - Parameter label: what is compared, for VoiceOver.
  public init(_ label: String, columns: [LiteComparisonColumn], groups: [LiteComparisonGroup]) {
    self.label = label
    self.columns = columns
    self.groups = groups
  }

  private var first: CGFloat { min(width * 0.38, 200) }
  private var cell: CGFloat { max(112, (width - first) / CGFloat(max(1, columns.count))) }

  public var body: some View {
    ScrollView(.horizontal, showsIndicators: false) {
      VStack(alignment: .leading, spacing: 0) {
        line { Color.clear.frame(height: 1) } value: { heading(columns[$0]) }
        ForEach(groups.indices, id: \.self) { g in
          Line()
          if let title = groups[g].title {
            Text(title)
              .font(ChatMetrics.caption.weight(.semibold))
              .foregroundStyle(LiteTokens.Color.fgMuted)
              .padding(.horizontal, LiteTokens.Space.s3)
              .padding(.vertical, LiteTokens.Space.s2)
              .offset(x: scrolled)
              .frame(maxWidth: .infinity, alignment: .leading)
              .background(LiteTokens.Color.surface)
              .accessibilityAddTraits(.isHeader)
            Line()
          }
          ForEach(groups[g].rows.indices, id: \.self) { r in
            let row = groups[g].rows[r]
            if r > 0 { Line() }
            line {
              VStack(alignment: .leading, spacing: 2) {
                Text(row.label).font(.body).foregroundStyle(LiteTokens.Color.fg)
                if let details = row.details { Text(details).small() }
              }
            } value: { value(row.values.indices.contains($0) ? row.values[$0] : .included(false), in: columns[$0].name) }
          }
        }
      }
      .readsScroll(in: "comparison")
    }
    .coordinateSpace(name: "comparison")
    .onPreferenceChange(ScrolledBy.self) { scrolled = max(0, $0) }
    .background(GeometryReader { box in Color.clear.onAppear { width = box.size.width }.onChange(of: box.size.width) { width = $0 } })
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }

  private func line<Name: View, Value: View>(@ViewBuilder name: () -> Name, @ViewBuilder value: @escaping (Int) -> Value) -> some View {
    HStack(spacing: 0) {
      name()
        .padding(LiteTokens.Space.s3)
        .frame(width: first, alignment: .leading)
        .frame(maxHeight: .infinity)
        .background(LiteTokens.Color.bg)
        .offset(x: scrolled)
        .zIndex(1)
      ForEach(columns.indices, id: \.self) { i in
        value(i)
          .multilineTextAlignment(.center)
          .padding(LiteTokens.Space.s2)
          .frame(width: cell)
          .frame(maxHeight: .infinity)
          .background(columns[i].isFeatured ? LiteTokens.Color.surface : .clear)
      }
    }
    .fixedSize(horizontal: false, vertical: true)
  }

  private func heading(_ column: LiteComparisonColumn) -> some View {
    VStack(spacing: LiteTokens.Space.s1) {
      if let badge = column.badge { Pill(text: badge, color: LiteTokens.Color.primaryFg, background: LiteTokens.Color.primary) }
      Text(column.name).font(.headline).foregroundStyle(LiteTokens.Color.fg)
      if let details = column.details { Text(details).small() }
    }
    .padding(.vertical, LiteTokens.Space.s2)
    .accessibilityElement(children: .combine)
    .accessibilityAddTraits(.isHeader)
  }

  @ViewBuilder
  private func value(_ value: LiteComparisonValue, in column: String) -> some View {
    switch value {
    case .included(let isIn):
      Image(systemName: isIn ? "checkmark" : "minus")
        .foregroundStyle(isIn ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
        .accessibilityLabel("\(column), \(isIn ? labels.included : labels.notIncluded)")
    case .text(let text):
      Text(text).font(.body).foregroundStyle(LiteTokens.Color.fg).accessibilityLabel("\(column), \(text)")
    }
  }
}

/// One person, team or shop of a ``LiteLeaderboard``.
public struct LiteLeaderboardEntry: Identifiable, Sendable {
  public var person: LitePerson
  public var score: Double
  /// How many places it went up, or down when it is less than 0. Without it, nothing shows.
  public var change: Int?
  /// The person who looks at the list: the row stands out.
  public var isYou: Bool

  public init(_ person: LitePerson, score: Double, change: Int? = nil, isYou: Bool = false) {
    self.person = person
    self.score = score
    self.change = change
    self.isYou = isYou
  }

  public var id: String { person.id }
}

/// Who has the most points. It sorts by score, the same score gets the same place, and rows move when the order changes.
public struct LiteLeaderboard: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteDataLabels) private var labels
  let entries: [LiteLeaderboardEntry]
  let unit: String?
  let showsBars: Bool

  /// - Parameters:
  ///   - unit: after the score, such as "pts".
  ///   - showsBars: shows the score as a bar too.
  public init(_ entries: [LiteLeaderboardEntry], unit: String? = nil, showsBars: Bool = false) {
    self.entries = entries.sorted { $0.score > $1.score }
    self.unit = unit
    self.showsBars = showsBars
  }

  /// The same score has the same place.
  func place(of entry: LiteLeaderboardEntry) -> Int { 1 + entries.filter { $0.score > entry.score }.count }

  public var body: some View {
    let most = max(entries.first?.score ?? 0, .leastNonzeroMagnitude)
    VStack(spacing: 0) {
      ForEach(entries) { entry in
        let place = place(of: entry)
        HStack(spacing: LiteTokens.Space.s3) {
          Text("\(place)")
            .font(.caption.weight(.medium))
            .foregroundStyle(place == 3 ? .white : place < 3 ? LiteTokens.Primitive.neutral950 : LiteTokens.Color.fgMuted)
            .frame(width: 24, height: 24)
            .background(medal(place), in: Circle())
          PersonMark(person: entry.person, size: 32)
          VStack(alignment: .leading, spacing: 2) {
            HStack(spacing: 6) {
              Text(entry.person.name).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg).lineLimit(1)
              if entry.isYou { Text(labels.you).font(ChatMetrics.caption.weight(.medium)).foregroundStyle(LiteTokens.Color.link) }
            }
            if showsBars {
              GeometryReader { box in
                Capsule().fill(LiteTokens.Color.muted)
                Capsule().fill(LiteTokens.Color.primary).frame(width: box.size.width * min(1, max(0, entry.score / most)))
              }
              .frame(height: 6)
            } else if let details = entry.person.details {
              Text(details).small().lineLimit(1)
            }
          }
          Spacer(minLength: 0)
          HStack(alignment: .firstTextBaseline, spacing: 2) {
            LiteRollingNumber(entry.score.formatted()).font(.body.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg)
            if let unit { Text(unit).small() }
          }
          if let change = entry.change { moved(change).frame(width: 34, alignment: .trailing) }
        }
        .padding(.horizontal, LiteTokens.Space.s3)
        .frame(minHeight: 56)
        .background(entry.isYou ? LiteTokens.Color.primarySubtle : .clear, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel([labels.rank(place), entry.person.name, entry.isYou ? labels.you : nil].compactMap { $0 }.joined(separator: ", "))
        .accessibilityValue([entry.score.formatted() + (unit.map { " \($0)" } ?? ""), entry.change.map(word)].compactMap { $0 }.joined(separator: ", "))
      }
    }
    .animation(reduceMotion ? nil : LiteTokens.Spring.gentle, value: entries.map(\.id))
  }

  private func medal(_ place: Int) -> Color {
    switch place {
    case 1: return LiteTokens.Primitive.amber400
    case 2: return LiteTokens.Primitive.neutral300
    case 3: return LiteTokens.Primitive.amber800
    default: return .clear
    }
  }

  private func moved(_ change: Int) -> some View {
    HStack(spacing: 2) {
      Image(systemName: change > 0 ? "arrow.up" : change < 0 ? "arrow.down" : "minus").font(.system(size: 10, weight: .semibold))
      if change != 0 { Text("\(abs(change))").font(ChatMetrics.caption.weight(.medium)) }
    }
    .foregroundStyle(change > 0 ? LiteTokens.Color.success : change < 0 ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
  }

  private func word(_ change: Int) -> String {
    change > 0 ? labels.up(change) : change < 0 ? labels.down(-change) : labels.samePlace
  }
}

/// Somebody in a ``LiteOrgChart``, with the people who report to them.
public struct LiteOrgPerson: Identifiable, Sendable {
  public var person: LitePerson
  public var reports: [LiteOrgPerson]

  public init(_ person: LitePerson, reports: [LiteOrgPerson] = []) {
    self.person = person
    self.reports = reports
  }

  public var id: String { person.id }
  var everyone: Int { reports.reduce(0) { $0 + 1 + $1.everyone } }
}

/// Who works with whom, from the top down. People open and close a team with the button next to its lead.
public struct LiteOrgChart: View {
  let root: LiteOrgPerson
  let openLevels: Int
  let onSelect: ((LitePerson) -> Void)?

  /// - Parameters:
  ///   - openLevels: how many levels are open at the start.
  ///   - onSelect: makes the cards buttons, for example to open a profile.
  public init(_ root: LiteOrgPerson, openLevels: Int = 2, onSelect: ((LitePerson) -> Void)? = nil) {
    self.root = root
    self.openLevels = openLevels
    self.onSelect = onSelect
  }

  public var body: some View {
    OrgBranch(node: root, level: 1, openLevels: openLevels, onSelect: onSelect)
  }
}

private struct OrgBranch: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteDataLabels) private var labels
  @State private var isOpen: Bool
  let node: LiteOrgPerson
  let level: Int
  let openLevels: Int
  let onSelect: ((LitePerson) -> Void)?

  init(node: LiteOrgPerson, level: Int, openLevels: Int, onSelect: ((LitePerson) -> Void)?) {
    _isOpen = State(initialValue: level < openLevels)
    self.node = node
    self.level = level
    self.openLevels = openLevels
    self.onSelect = onSelect
  }

  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      HStack(spacing: LiteTokens.Space.s1) {
        HStack(spacing: LiteTokens.Space.s3) {
          PersonMark(person: node.person, size: 32)
          VStack(alignment: .leading, spacing: 2) {
            Text(node.person.name).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
            if let details = node.person.details { Text(details).small() }
          }
          .lineLimit(1)
          Spacer(minLength: 0)
        }
        .padding(LiteTokens.Space.s3)
        .chatCard()
        .opens(onSelect.map { select in { select(node.person) } })
        .accessibilityElement(children: .combine)
        if !node.reports.isEmpty {
          ChatIconButton(
            isOpen ? labels.hidePeople(node.everyone, node.person.name) : labels.showPeople(node.everyone, node.person.name),
            systemImage: isOpen ? "minus.circle" : "plus.circle"
          ) {
            withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { isOpen.toggle() }
          }
        }
      }
      .padding(.vertical, LiteTokens.Space.s1)
      if isOpen {
        ForEach(node.reports) { report in
          OrgBranch(node: report, level: level + 1, openLevels: openLevels, onSelect: onSelect)
            .padding(.leading, 32)
            .background(alignment: .topLeading) { OrgLine(isLast: report.id == node.reports.last?.id).stroke(LiteTokens.Color.lineStrong) }
        }
      }
    }
  }
}

/// A line down from the person above, and one to the middle of this card.
private struct OrgLine: Shape {
  let isLast: Bool

  func path(in rect: CGRect) -> Path {
    Path {
      $0.move(to: CGPoint(x: 18, y: 0))
      $0.addLine(to: CGPoint(x: 18, y: isLast ? 34 : rect.maxY))
      $0.move(to: CGPoint(x: 18, y: 34))
      $0.addLine(to: CGPoint(x: 32, y: 34))
    }
  }
}

// MARK: - JSON

/// A value read from JSON. Numbers keep the way they were written, and keys their order.
indirect enum JSONPart: Equatable {
  struct Pair: Equatable {
    let key: String
    let value: JSONPart
  }

  case text(String)
  case word(String)
  case items([JSONPart])
  case keys([Pair])

  /// Nil when the text is not JSON.
  init?(_ text: String) {
    var reader = JSONReader(text)
    guard let part = try? reader.whole() else { return nil }
    self = part
  }

  /// What is inside, each with its key or number.
  var children: [Pair] {
    switch self {
    case .keys(let pairs): return pairs
    case .items(let items): return items.enumerated().map { Pair(key: "\($0)", value: $1) }
    default: return []
    }
  }

  func branches(_ path: String = "") -> [String] {
    switch self {
    case .keys, .items: return [path] + children.flatMap { $0.value.branches("\(path)/\($0.key)") }
    default: return []
    }
  }
}

private struct JSONReader {
  struct Wrong: Error {}
  private let signs: [Unicode.Scalar]
  private var at = 0

  init(_ text: String) { signs = Array(text.unicodeScalars) }

  mutating func whole() throws -> JSONPart {
    let part = try value(0)
    space()
    guard at == signs.count else { throw Wrong() }
    return part
  }

  private mutating func space() {
    while at < signs.count, " \n\r\t".unicodeScalars.contains(signs[at]) { at += 1 }
  }

  private mutating func next() throws -> Unicode.Scalar {
    space()
    guard at < signs.count else { throw Wrong() }
    return signs[at]
  }

  private mutating func take(_ sign: Unicode.Scalar) throws {
    guard try next() == sign else { throw Wrong() }
    at += 1
  }

  private mutating func value(_ depth: Int) throws -> JSONPart {
    guard depth < 200 else { throw Wrong() }
    switch try next() {
    case "{":
      return .keys(
        try list(until: "}") { reader in
          let key = try reader.string()
          try reader.take(":")
          return JSONPart.Pair(key: key, value: try reader.value(depth + 1))
        }
      )
    case "[": return .items(try list(until: "]") { try $0.value(depth + 1) })
    case "\"": return .text(try string())
    default:
      var word = ""
      while at < signs.count, !",]} \n\r\t".unicodeScalars.contains(signs[at]) {
        word.unicodeScalars.append(signs[at])
        at += 1
      }
      let isNumber = word.range(of: #"^-?\d+(\.\d+)?([eE][+-]?\d+)?$"#, options: .regularExpression) != nil
      guard isNumber || ["true", "false", "null"].contains(word) else { throw Wrong() }
      return .word(word)
    }
  }

  private mutating func list<Item>(until end: Unicode.Scalar, item: (inout JSONReader) throws -> Item) throws -> [Item] {
    at += 1
    var items: [Item] = []
    if try next() == end {
      at += 1
      return items
    }
    while true {
      _ = try next()
      items.append(try item(&self))
      if try next() == end {
        at += 1
        return items
      }
      try take(",")
    }
  }

  private mutating func string() throws -> String {
    try take("\"")
    var made = String.UnicodeScalarView()
    while at < signs.count {
      let sign = signs[at]
      at += 1
      if sign == "\"" { return String(made) }
      guard sign == "\\" else {
        made.append(sign)
        continue
      }
      guard at < signs.count else { throw Wrong() }
      let escaped = signs[at]
      at += 1
      switch escaped {
      case "n": made.append("\n")
      case "t": made.append("\t")
      case "r": made.append("\r")
      case "b": made.append("\u{8}")
      case "f": made.append("\u{C}")
      case "u":
        var code = try unit()
        // Signs outside the first 65,536 come in two halves.
        if (0xD800..<0xDC00).contains(code), at + 1 < signs.count, signs[at] == "\\", signs[at + 1] == "u" {
          at += 2
          let low = try unit()
          guard (0xDC00..<0xE000).contains(low) else { throw Wrong() }
          code = 0x10000 + (code - 0xD800) << 10 + (low - 0xDC00)
        }
        made.append(Unicode.Scalar(code) ?? "\u{FFFD}")
      default: made.append(escaped)
      }
    }
    throw Wrong()
  }

  private mutating func unit() throws -> UInt32 {
    guard at + 4 <= signs.count else { throw Wrong() }
    var hex = ""
    hex.unicodeScalars.append(contentsOf: signs[at..<at + 4])
    guard let code = UInt32(hex, radix: 16) else { throw Wrong() }
    at += 4
    return code
  }
}

/// JSON as a tree people open and close: the answer of a server, a log, a setting. A text that is not JSON is shown as it is.
public struct LiteJSONViewer: View {
  @Environment(\.liteDataLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  @State private var open: [String: Bool] = [:]
  @State private var shown: [String: Int] = [:]
  let json: String
  let title: String?
  let openLevels: Int
  let pageSize: Int
  let value: JSONPart?

  /// - Parameters:
  ///   - json: the JSON as text.
  ///   - title: such as the name of the file.
  ///   - openLevels: how many levels are open at the start.
  ///   - pageSize: long lists show this many rows, then "Show more".
  public init(_ json: String, title: String? = nil, openLevels: Int = 2, pageSize: Int = 50) {
    self.json = json
    self.title = title
    self.openLevels = openLevels
    self.pageSize = pageSize
    value = JSONPart(json)
  }

  /// One line: a value, or the start or end of a branch.
  struct Row: Identifiable {
    enum Kind { case value, end, more(Int) }
    let id: String
    let path: String
    let depth: Int
    let key: String?
    let value: JSONPart
    var kind = Kind.value
  }

  static func rows(_ value: JSONPart, open: [String: Bool], openLevels: Int, shown: [String: Int], pageSize: Int) -> [Row] {
    var rows: [Row] = []
    func add(_ key: String?, _ part: JSONPart, _ path: String, _ depth: Int) {
      rows.append(Row(id: path, path: path, depth: depth, key: key, value: part))
      let children = part.children
      guard !children.isEmpty, open[path] ?? (depth < openLevels) else { return }
      let count = shown[path] ?? pageSize
      for child in children.prefix(count) { add(child.key, child.value, "\(path)/\(child.key)", depth + 1) }
      if children.count > count {
        rows.append(Row(id: path + "//more", path: path, depth: depth + 1, key: nil, value: part, kind: .more(children.count - count)))
      }
      rows.append(Row(id: path + "//end", path: path, depth: depth, key: nil, value: part, kind: .end))
    }
    add(nil, value, "", 0)
    return rows
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      HStack(spacing: 0) {
        Text(title ?? labels.json).font(ChatMetrics.code).foregroundStyle(LiteTokens.Color.fgMuted).lineLimit(1)
        Spacer()
        if let branches = value?.branches(), branches.count > 1 {
          let isClosed = !open.values.contains(true)
          Button(isClosed ? labels.openAll : labels.closeAll) {
            open = Dictionary(branches.map { ($0, isClosed || $0.isEmpty) }) { $1 }
            if !isClosed { open[""] = nil }
          }
          .buttonStyle(.borderless)
          .font(ChatMetrics.caption)
          .tint(LiteTokens.Color.link)
        }
        CopyButton(text: json)
      }
      .padding(.leading, LiteTokens.Space.s4)
      .background(LiteTokens.Color.surface)
      Line()
      ScrollView(.horizontal, showsIndicators: false) {
        VStack(alignment: .leading, spacing: 0) {
          if let value {
            ForEach(Self.rows(value, open: open, openLevels: openLevels, shown: shown, pageSize: pageSize)) { row($0) }
          } else {
            Text(json).foregroundStyle(LiteTokens.Color.fg)
          }
        }
        .font(ChatMetrics.code)
        .padding(.horizontal, LiteTokens.Space.s3)
        .padding(.vertical, LiteTokens.Space.s2)
      }
    }
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .accessibilityElement(children: .contain)
    .accessibilityLabel(title ?? labels.json)
  }

  @ViewBuilder
  private func row(_ row: Row) -> some View {
    let indent = CGFloat(row.depth) * LiteTokens.Space.s4
    switch row.kind {
    case .more(let count):
      Button(labels.showMore(count)) { shown[row.path] = (shown[row.path] ?? pageSize) + pageSize }
        .buttonStyle(.borderless)
        .tint(LiteTokens.Color.link)
        .padding(.leading, indent + 20)
        .frame(minHeight: 28)
    case .end:
      Text(isList(row.value) ? "]" : "}")
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .padding(.leading, indent + 20)
        .frame(minHeight: 22)
        .accessibilityHidden(true)
    case .value:
      let count = row.value.children.count
      let isOpen = open[row.path] ?? (row.depth < openLevels)
      if count == 0 {
        text(row, isOpen: false).padding(.leading, indent + 20).frame(minHeight: 22)
      } else {
        Button { open[row.path] = !isOpen } label: {
          HStack(spacing: 0) {
            Image(systemName: isOpen ? "chevron.down" : "chevron.right")
              .font(.system(size: 10, weight: .semibold))
              .foregroundStyle(LiteTokens.Color.fgMuted)
              .frame(width: 20, alignment: .leading)
            text(row, isOpen: isOpen)
          }
          .padding(.leading, indent)
          .frame(minHeight: 28)
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityValue(isOpen ? chat.expanded : chat.collapsed)
      }
    }
  }

  private func isList(_ value: JSONPart) -> Bool {
    if case .items = value { return true }
    return false
  }

  private func text(_ row: Row, isOpen: Bool) -> Text {
    var made = Text("")
    if let key = row.key {
      made = Text(key).fontWeight(.medium).foregroundColor(LiteTokens.Color.fg) + Text(": ").foregroundColor(LiteTokens.Color.fgMuted)
    }
    switch row.value {
    case .text(let value):
      return made + Text("\"\(value.replacingOccurrences(of: "\n", with: "\\n"))\"").foregroundColor(LiteTokens.Color.success)
    case .word(let word):
      let color = word == "null" ? LiteTokens.Color.fgMuted : word == "true" || word == "false" ? LiteTokens.Color.warning : LiteTokens.Color.link
      return made + Text(word).foregroundColor(color)
    case .items(let items):
      let brackets = items.isEmpty ? "[]" : isOpen ? "[" : "[…]"
      return made + Text(items.isEmpty ? brackets : "\(brackets)  \(labels.items(items.count))").foregroundColor(LiteTokens.Color.fgMuted)
    case .keys(let keys):
      let brackets = keys.isEmpty ? "{}" : isOpen ? "{" : "{…}"
      return made + Text(keys.isEmpty ? brackets : "\(brackets)  \(labels.keys(keys.count))").foregroundColor(LiteTokens.Color.fgMuted)
    }
  }
}
