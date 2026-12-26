import LiteDS
import SwiftUI

private struct BentoSpan: LayoutValueKey {
  static let defaultValue = (columns: 1, rows: 1)
}

/// Puts each card in the first free place, so that small cards fill the holes next to large ones.
struct BentoPlan {
  struct Cell: Equatable {
    var column: Int
    var row: Int
    var columns: Int
    var rows: Int
  }

  private(set) var cells: [Cell] = []
  private(set) var rows = 0

  init(_ spans: [(columns: Int, rows: Int)], columns: Int) {
    var taken: Set<[Int]> = []
    for span in spans {
      let wide = min(columns, max(1, span.columns))
      // On one column a card is as high as it needs to be.
      let high = columns == 1 ? 1 : max(1, span.rows)
      var at = 0
      while true {
        let (row, column) = (at / columns, at % columns)
        let spots = (row..<row + high).flatMap { row in (column..<column + wide).map { [row, $0] } }
        if column + wide <= columns, taken.isDisjoint(with: spots) {
          taken.formUnion(spots)
          cells.append(Cell(column: column, row: row, columns: wide, rows: high))
          rows = max(rows, row + high)
          break
        }
        at += 1
      }
    }
  }
}

private struct BentoLayout: Layout {
  let rowHeight: CGFloat
  let spacing: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let width = proposal.replacingUnspecifiedDimensions(by: CGSize(width: 360, height: 0)).width
    let (_, _, heights) = plan(width, subviews)
    return CGSize(width: width, height: heights.reduce(0, +) + spacing * CGFloat(max(0, heights.count - 1)))
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let (cells, side, heights) = plan(bounds.width, subviews)
    for (index, cell) in cells.enumerated() {
      let top = heights[..<cell.row].reduce(0, +) + spacing * CGFloat(cell.row)
      let height = heights[cell.row..<cell.row + cell.rows].reduce(0, +) + spacing * CGFloat(cell.rows - 1)
      subviews[index].place(
        at: CGPoint(x: bounds.minX + CGFloat(cell.column) * (side + spacing), y: bounds.minY + top),
        proposal: ProposedViewSize(width: wide(cell, side), height: height)
      )
    }
  }

  private func wide(_ cell: BentoPlan.Cell, _ side: CGFloat) -> CGFloat { side * CGFloat(cell.columns) + spacing * CGFloat(cell.columns - 1) }

  private func plan(_ width: CGFloat, _ subviews: Subviews) -> ([BentoPlan.Cell], CGFloat, [CGFloat]) {
    let columns = width < 480 ? 1 : width < 720 ? 2 : 3
    let side = max(0, (width - spacing * CGFloat(columns - 1)) / CGFloat(columns))
    let plan = BentoPlan(subviews.map { $0[BentoSpan.self] }, columns: columns)
    var heights = Array(repeating: rowHeight, count: plan.rows)
    for (index, cell) in plan.cells.enumerated().sorted(by: { $0.element.rows < $1.element.rows }) {
      let needed = subviews[index].sizeThatFits(ProposedViewSize(width: wide(cell, side), height: 0)).height
      let has = heights[cell.row..<cell.row + cell.rows].reduce(0, +) + spacing * CGFloat(cell.rows - 1)
      if needed > has { heights[cell.row + cell.rows - 1] += needed - has }
    }
    return (plan.cells, side, heights)
  }
}

/// Cards of different sizes that fit together. One column on iPhone, then two, then three, by the width it gets.
public struct LiteBentoGrid<Content: View>: View {
  let rowHeight: CGFloat
  let spacing: CGFloat
  let content: Content

  /// - Parameter rowHeight: The least height of a row.
  public init(rowHeight: CGFloat = 200, spacing: CGFloat = LiteTokens.Space.s4, @ViewBuilder content: () -> Content) {
    self.rowHeight = rowHeight
    self.spacing = spacing
    self.content = content()
  }

  public var body: some View {
    BentoLayout(rowHeight: rowHeight, spacing: spacing) { content }
  }
}

/// One card of a ``LiteBentoGrid``: a picture or a small demo as its content, with the title and a line of text under it.
public struct LiteBentoCard<Content: View>: View {
  let title: String
  let description: String?
  let systemImage: String?
  let columns: Int
  let rows: Int
  let action: (() -> Void)?
  let content: Content

  /// - Parameters:
  ///   - columns: How many columns and `rows` the card takes, when there is space for them.
  ///   - action: Makes the whole card a button.
  ///   - content: The picture. Leave it empty for a card with only words: `{}`.
  public init(
    _ title: String, description: String? = nil, systemImage: String? = nil, columns: Int = 1, rows: Int = 1, action: (() -> Void)? = nil,
    @ViewBuilder content: () -> Content
  ) {
    self.title = title
    self.description = description
    self.systemImage = systemImage
    self.columns = columns
    self.rows = rows
    self.action = action
    self.content = content()
  }

  public var body: some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    VStack(alignment: .leading, spacing: 0) {
      ZStack { content }.frame(maxWidth: .infinity, maxHeight: .infinity).clipped()
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        if let systemImage {
          Image(systemName: systemImage)
            .font(.system(size: LiteTokens.Platform.iconNav))
            .foregroundStyle(LiteTokens.Color.link)
            .padding(.bottom, LiteTokens.Space.s2)
            .accessibilityHidden(true)
        }
        Text(title).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        if let description { Text(description).font(.subheadline).foregroundStyle(LiteTokens.Color.fgMuted) }
      }
      .fixedSize(horizontal: false, vertical: true)
      .padding(LiteTokens.Space.s5)
    }
    .multilineTextAlignment(.leading)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .background(LiteTokens.Color.bg)
    .clipShape(shape)
    .overlay { shape.strokeBorder(LiteTokens.Color.line) }
    .opens(action)
    .layoutValue(key: BentoSpan.self, value: (columns, rows))
  }
}

/// A quote in a card of its own, or in large words without a box.
public enum LiteTestimonialSize: Sendable {
  case medium, large
}

/// What somebody said about a product, with their name, picture and job.
public struct LiteTestimonialCard<Logo: View>: View {
  let quote: String
  let person: LitePerson
  let rating: Int?
  let size: LiteTestimonialSize
  let logo: Logo

  /// - Parameters:
  ///   - person: Their `details` are the job and company.
  ///   - rating: Stars, from 1 to 5.
  ///   - logo: The logo of the company.
  public init(_ quote: String, person: LitePerson, rating: Int? = nil, size: LiteTestimonialSize = .medium, @ViewBuilder logo: () -> Logo) {
    self.quote = quote
    self.person = person
    self.rating = rating
    self.size = size
    self.logo = logo()
  }

  public var body: some View {
    if size == .large {
      VStack(spacing: LiteTokens.Space.s6) { parts }.multilineTextAlignment(.center).frame(maxWidth: 720)
    } else {
      let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) { parts }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(LiteTokens.Space.s5)
        .background(LiteTokens.Color.bg, in: shape)
        .overlay { shape.strokeBorder(LiteTokens.Color.line) }
        .frame(maxWidth: 384)
    }
  }

  @ViewBuilder
  private var parts: some View {
    logo
    if let rating { LiteRating(value: Double(rating)) }
    Text(quote)
      .font(size == .large ? .title2 : .body)
      .foregroundStyle(LiteTokens.Color.fg)
      .fixedSize(horizontal: false, vertical: true)
    HStack(spacing: LiteTokens.Space.s3) {
      PersonMark(person: person, size: 40)
      VStack(alignment: .leading, spacing: 0) {
        Text(person.name).font(.subheadline.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
        if let details = person.details { Text(details).small() }
      }
    }
    .accessibilityElement(children: .combine)
  }
}

extension LiteTestimonialCard where Logo == EmptyView {
  public init(_ quote: String, person: LitePerson, rating: Int? = nil, size: LiteTestimonialSize = .medium) {
    self.init(quote, person: person, rating: rating, size: size) { EmptyView() }
  }
}

/// A button with a light that passes over it now and then, for the one main action of a screen.
public struct LiteShimmerButton: View {
  @Environment(\.isEnabled) private var isEnabled
  let title: String
  let duration: Double
  let fullWidth: Bool
  let action: () -> Void

  /// - Parameters:
  ///   - duration: Seconds from one pass of the light to the next.
  ///   - fullWidth: Fills the width, for the main action of an iPhone screen.
  public init(_ title: String, duration: Double = 4, fullWidth: Bool = false, action: @escaping () -> Void) {
    self.title = title
    self.duration = duration
    self.fullWidth = fullWidth
    self.action = action
  }

  public var body: some View {
    Button(title, action: action)
      .buttonStyle(.lite(.filled, fullWidth: fullWidth))
      .overlay {
        if isEnabled {
          Moving { seconds in
            GeometryReader { room in
              let band = room.size.width / 2
              let at = easeInOut(min(1, share(seconds / duration) * 2))
              LinearGradient(colors: [.clear, LiteTokens.Color.primaryFg.opacity(0.25), .clear], startPoint: UnitPoint(x: 0, y: 0.4), endPoint: UnitPoint(x: 1, y: 0.6))
                .frame(width: band)
                .offset(x: -band + (room.size.width + band) * at)
            }
          }
          .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusControl, style: .continuous))
          .decorative()
        }
      }
  }
}

#if os(macOS)
/// A button that leans towards the pointer when it comes near, and springs back. With Reduce Motion on it stays put.
public struct LiteMagneticButton: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.isEnabled) private var isEnabled
  @State private var lean = CGSize.zero
  let title: String
  let reach: CGFloat
  let strength: Double
  let action: () -> Void

  /// - Parameters:
  ///   - reach: How near the pointer has to be, from the edge.
  ///   - strength: How much of the way it follows, from 0 to 1.
  public init(_ title: String, reach: CGFloat = 32, strength: Double = 0.3, action: @escaping () -> Void) {
    self.title = title
    self.reach = reach
    self.strength = strength
    self.action = action
  }

  public var body: some View {
    Button(title, action: action)
      .buttonStyle(.lite)
      .offset(lean)
      .padding(reach)
      .contentShape(Rectangle())
      .background(GeometryReader { Color.clear.preference(key: FrameKey.self, value: $0.frame(in: .global)) })
      .modifier(Follow { place, size in
        withAnimation(LiteTokens.Spring.snappy) {
          guard let place, isEnabled, !reduceMotion else { return lean = .zero }
          lean = CGSize(width: (place.x - size.width / 2) * strength, height: (place.y - size.height / 2) * strength)
        }
      })
      // The room for the pointer takes no space from the views around it.
      .padding(-reach)
  }
}

private struct FrameKey: PreferenceKey {
  static let defaultValue = CGRect.zero
  static func reduce(value: inout CGRect, nextValue: () -> CGRect) { value = nextValue() }
}

/// Tells where the pointer is in the view, and nil when it left.
private struct Follow: ViewModifier {
  @State private var frame = CGRect.zero
  let action: (CGPoint?, CGSize) -> Void

  func body(content: Content) -> some View {
    content
      .onPreferenceChange(FrameKey.self) { frame = $0 }
      // Measured in the window: a place in a view that leans would lean along, and send the card after its own pointer.
      .onContinuousHover(coordinateSpace: .global) { phase in
        if case .active(let place) = phase {
          action(CGPoint(x: place.x - frame.minX, y: place.y - frame.minY), frame.size)
        } else {
          action(nil, frame.size)
        }
      }
  }
}

/// A card with a soft light under the pointer, on its face and on its border.
public struct LiteSpotlightCard<Content: View>: View {
  @State private var place: CGPoint?
  @State private var last = CGPoint.zero
  let size: CGFloat
  let content: Content

  /// - Parameter size: How wide the light is.
  public init(size: CGFloat = 360, @ViewBuilder content: () -> Content) {
    self.size = size
    self.content = content()
  }

  public var body: some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    content
      .padding(LiteTokens.Space.s5)
      .background {
        ZStack {
          LiteTokens.Color.bg
          light(0.12, size)
        }
        .clipShape(shape)
      }
      .overlay {
        shape.strokeBorder(LiteTokens.Color.line).overlay { light(1, size * 0.7).mask { shape.strokeBorder(lineWidth: 1) } }.decorative()
      }
      .onContinuousHover { phase in
        if case .active(let point) = phase { last = point }
        withAnimation(.easeOut(duration: LiteTokens.Platform.motionSlow)) {
          if case .active(let point) = phase { place = point } else { place = nil }
        }
      }
  }

  private func light(_ strength: Double, _ width: CGFloat) -> some View {
    GeometryReader { _ in
      Circle()
        .fill(RadialGradient(colors: [LiteTokens.Color.link.opacity(strength), .clear], center: .center, startRadius: 0, endRadius: width * 0.35))
        .frame(width: width, height: width)
        .position(last)
    }
    .opacity(place == nil ? 0 : 1)
  }
}

/// A card that leans towards the pointer, as if it had a depth. With Reduce Motion on it lies flat.
public struct LiteTiltCard<Content: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  /// From -0.5 to 0.5 in both ways.
  @State private var lean = CGPoint.zero
  @State private var isHovered = false
  let maximum: Double
  let glares: Bool
  let content: Content

  /// - Parameters:
  ///   - maximum: The steepest angle, in degrees.
  ///   - glares: A soft light that moves with the angle.
  public init(maximum: Double = 8, glares: Bool = true, @ViewBuilder content: () -> Content) {
    self.maximum = maximum
    self.glares = glares
    self.content = content()
  }

  public var body: some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    content
      .background(LiteTokens.Color.bg)
      .overlay {
        if glares, isHovered {
          RadialGradient(
            colors: [.white.opacity(0.22), .clear], center: UnitPoint(x: lean.x + 0.5, y: lean.y + 0.5), startRadius: 0, endRadius: 240
          )
          .decorative()
        }
      }
      .clipShape(shape)
      .overlay { shape.strokeBorder(LiteTokens.Color.line) }
      .shadow(color: .black.opacity(isHovered ? 0.18 : 0.06), radius: isHovered ? 16 : 2, y: isHovered ? 8 : 1)
      .rotation3DEffect(.degrees(-lean.y * 2 * maximum), axis: (x: 1, y: 0, z: 0), perspective: 0.5)
      .rotation3DEffect(.degrees(lean.x * 2 * maximum), axis: (x: 0, y: 1, z: 0), perspective: 0.5)
      .contentShape(Rectangle())
      // The outer box stays flat, so the edge of the card can't run away from the pointer.
      .background(GeometryReader { Color.clear.preference(key: FrameKey.self, value: $0.frame(in: .global)) })
      .modifier(Follow { place, size in
        guard !reduceMotion else { return }
        withAnimation(LiteTokens.Spring.snappy) {
          isHovered = place != nil
          lean = place.map { CGPoint(x: ($0.x / max(1, size.width)).between(0, 1) - 0.5, y: ($0.y / max(1, size.height)).between(0, 1) - 0.5) } ?? .zero
        }
      })
  }
}
#endif
