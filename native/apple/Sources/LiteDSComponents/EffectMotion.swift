import LiteDS
import SwiftUI

/// Copies of one row next to each other, moved to the left by a share of one row.
private struct BeltLayout: Layout {
  let at: Double
  let spacing: CGFloat

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let row = subviews.first?.sizeThatFits(.unspecified) ?? .zero
    return CGSize(width: min(proposal.width ?? row.width, 100_000), height: row.height)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    guard let row = subviews.first?.sizeThatFits(.unspecified) else { return }
    // A short row stands further apart, so that two copies always fill the width.
    let step = max(row.width + spacing, bounds.width / 2 + 1)
    for index in subviews.indices {
      subviews[index].place(at: CGPoint(x: bounds.minX + step * (Double(index) - at), y: bounds.minY), proposal: ProposedViewSize(row))
    }
  }
}

/// A row that runs past without an end, such as logos or quotes. People can stop it with its pause button; on macOS it stops under
/// the pointer too. With Reduce Motion on it stands still and scrolls by hand.
public struct LiteMarquee<Content: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteEffectLabels) private var labels
  @State private var isPaused = false
  @State private var isHovered = false
  let duration: Double
  let spacing: CGFloat
  let isReversed: Bool
  let fades: Bool
  let content: Content

  /// - Parameters:
  ///   - duration: Seconds for one round.
  ///   - isReversed: Runs to the right.
  ///   - fades: Fades the two ends out.
  public init(
    duration: Double = 40, spacing: CGFloat = LiteTokens.Space.s4, isReversed: Bool = false, fades: Bool = true,
    @ViewBuilder content: () -> Content
  ) {
    self.duration = duration
    self.spacing = spacing
    self.isReversed = isReversed
    self.fades = fades
    self.content = content()
  }

  private var row: some View { HStack(spacing: spacing) { content }.fixedSize() }

  public var body: some View {
    if reduceMotion {
      ScrollView(.horizontal, showsIndicators: false) { row }
    } else {
      Moving(isRunning: !isPaused && !isHovered) { seconds in
        let round = share(seconds / duration)
        BeltLayout(at: isReversed ? 1 - round : round, spacing: spacing) {
          row
          // The same items again, so the row never shows its end.
          row.accessibilityHidden(true)
          row.accessibilityHidden(true)
        }
      }
      .clipped()
      .mask {
        let ends: [Gradient.Stop] = [
          .init(color: fades ? .clear : .black, location: 0), .init(color: .black, location: 0.12), .init(color: .black, location: 0.88),
          .init(color: fades ? .clear : .black, location: 1),
        ]
        LinearGradient(stops: ends, startPoint: .leading, endPoint: .trailing)
      }
      .overlay(alignment: .bottomTrailing) { control }
      #if os(macOS)
      .onHover { isHovered = $0 }
      #endif
    }
  }

  private var control: some View {
    Button {
      isPaused.toggle()
    } label: {
      Image(systemName: isPaused ? "play.fill" : "pause.fill")
        .font(.system(size: 10))
        .foregroundStyle(LiteTokens.Color.fg)
        .frame(width: 28, height: 28)
        .background(LiteTokens.Color.bg, in: Circle())
        .overlay { Circle().strokeBorder(LiteTokens.Color.line) }
        .frame(width: LiteTokens.Platform.sizeTarget, height: LiteTokens.Platform.sizeTarget)
        .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(isPaused ? labels.playRow : labels.pauseRow)
    #if os(macOS)
    .opacity(isHovered || isPaused ? 1 : 0)
    #endif
  }
}

/// The way something moves while it comes in.
public enum LiteFadeDirection: Sendable, CaseIterable {
  case up, down, left, right, none
}

/// Brings its content in once it is on the screen: from soft and see-through to sharp.
public struct LiteBlurFade<Content: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var isSeen = false
  let delay: Double
  let direction: LiteFadeDirection
  let repeats: Bool
  let content: Content

  /// - Parameters:
  ///   - delay: Seconds to wait. Count up in a group: 0, 0.08, 0.16…
  ///   - repeats: Comes in again every time it gets on the screen.
  public init(delay: Double = 0, direction: LiteFadeDirection = .up, repeats: Bool = false, @ViewBuilder content: () -> Content) {
    self.delay = delay
    self.direction = direction
    self.repeats = repeats
    self.content = content()
  }

  private var way: CGSize {
    switch direction {
    case .up: return CGSize(width: 0, height: 12)
    case .down: return CGSize(width: 0, height: -12)
    case .left: return CGSize(width: 12, height: 0)
    case .right: return CGSize(width: -12, height: 0)
    case .none: return .zero
    }
  }

  public var body: some View {
    let isIn = isSeen || reduceMotion
    content
      .blur(radius: isIn ? 0 : 6)
      .opacity(isIn ? 1 : 0)
      .offset(isIn ? .zero : way)
      .animation(isSeen && !reduceMotion ? LiteTokens.Spring.gentle.delay(delay) : nil, value: isSeen)
      .onSeen { if $0 || repeats { isSeen = $0 } }
  }
}

/// The end of a ``LiteAnimatedList`` where new items come in.
public enum LiteListEnd: Sendable {
  case top, bottom
}

/// A short list whose items come in one after the other and push the rest away, such as notes or orders. An item you add later
/// moves in the same way.
public struct LiteAnimatedList<Item: Identifiable, Row: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var count = 1
  @State private var isSeen = false
  let items: [Item]
  let interval: Double?
  let from: LiteListEnd
  let spacing: CGFloat
  let row: (Item) -> Row

  /// - Parameter interval: Seconds between two items at the start. Leave it out to show what is there, and only move in new ones.
  public init(
    _ items: [Item], interval: Double? = nil, from: LiteListEnd = .top, spacing: CGFloat = LiteTokens.Space.s2,
    @ViewBuilder row: @escaping (Item) -> Row
  ) {
    self.items = items
    self.interval = interval
    self.from = from
    self.spacing = spacing
    self.row = row
  }

  public var body: some View {
    let shown = interval == nil || reduceMotion ? items : Array(items.prefix(count))
    VStack(spacing: spacing) {
      ForEach(from == .top ? shown.reversed() : shown) { item in
        row(item).transition(.scale(scale: 0.9, anchor: .top).combined(with: .opacity))
      }
    }
    .animation(reduceMotion ? nil : LiteTokens.Spring.gentle, value: shown.map(\.id))
    .onSeen { if $0 { isSeen = true } }
    .task(id: isSeen ? items.count : 0) {
      guard let interval, isSeen, !reduceMotion else { return }
      while count < items.count {
        try? await Task.sleep(nanoseconds: UInt64(interval * 1_000_000_000))
        if Task.isCancelled { return }
        count += 1
      }
    }
  }
}

/// A line with light between two views in a ``LiteAnimatedBeam``, named with `.liteBeamEnd("name")`.
public struct LiteBeam: Sendable {
  public var from: String
  public var to: String
  /// How far the line bends up. Less than 0 bends it down.
  public var curve: CGFloat
  /// Seconds for one trip of the light.
  public var duration: Double
  /// Seconds before the first trip.
  public var delay: Double
  /// The light goes from `to` back to `from`.
  public var isReversed: Bool

  public init(from: String, to: String, curve: CGFloat = 0, duration: Double = 3, delay: Double = 0, isReversed: Bool = false) {
    self.from = from
    self.to = to
    self.curve = curve
    self.duration = duration
    self.delay = delay
    self.isReversed = isReversed
  }

  /// The line between two points.
  func path(from a: CGPoint, to b: CGPoint) -> Path {
    Path { path in
      path.move(to: a)
      path.addQuadCurve(to: b, control: CGPoint(x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - curve))
    }
  }
}

private struct BeamEnds: PreferenceKey {
  static let defaultValue: [String: Anchor<CGPoint>] = [:]
  static func reduce(value: inout [String: Anchor<CGPoint>], nextValue: () -> [String: Anchor<CGPoint>]) { value.merge(nextValue()) { $1 } }
}

extension View {
  /// Lines of a ``LiteAnimatedBeam`` start and end at the middle of this view.
  public func liteBeamEnd(_ name: String) -> some View {
    anchorPreference(key: BeamEnds.self, value: .center) { [name: $0] }
  }
}

/// Lines between views, with light that runs along them. Give the views a name with `.liteBeamEnd("files")` and the lines go
/// there, also after they moved. Say in words what the picture shows; VoiceOver doesn't read the lines.
public struct LiteAnimatedBeam<Content: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let beams: [LiteBeam]
  let content: Content

  public init(_ beams: [LiteBeam], @ViewBuilder content: () -> Content) {
    self.beams = beams
    self.content = content()
  }

  public var body: some View {
    content.backgroundPreferenceValue(BeamEnds.self) { ends in
      GeometryReader { room in
        Moving { seconds in
          Canvas { context, _ in
            for beam in beams {
              guard let a = ends[beam.from], let b = ends[beam.to] else { continue }
              let line = beam.path(from: room[a], to: room[b])
              context.stroke(line, with: .color(LiteTokens.Color.line), lineWidth: 1.5)
              guard !reduceMotion, seconds >= beam.delay else { continue }
              let head = easeInOut(share((seconds - beam.delay) / beam.duration)) * 1.3
              context.light(on: line, head: head, length: 0.3, color: LiteTokens.Color.link, width: 2, isReversed: beam.isReversed)
            }
          }
        }
      }
      .decorative()
    }
  }
}

extension View {
  /// Light that runs around the border of this view. With Reduce Motion on it stands still.
  ///
  /// - Parameters:
  ///   - cornerRadius: The same as the corners of the view.
  ///   - duration: Seconds for one round.
  ///   - length: How much of the border it covers, from 0 to 1.
  ///   - offset: How far it is ahead, from 0 to 1, for a second beam on the same view.
  public func liteBorderBeam(
    cornerRadius: CGFloat = LiteTokens.Platform.radiusCard, duration: Double = 6, width: CGFloat = 1.5, length: Double = 0.25,
    offset: Double = 0, isReversed: Bool = false, color: Color = LiteTokens.Color.link
  ) -> some View {
    overlay {
      Moving { seconds in
        Canvas { context, size in
          let box = CGRect(origin: .zero, size: size).insetBy(dx: width / 2, dy: width / 2)
          let line = Path(roundedRect: box, cornerRadius: max(0, cornerRadius - width / 2), style: .continuous)
          context.light(
            on: line, head: share(seconds / duration + offset), length: length, color: color, width: width, isReversed: isReversed, isClosed: true
          )
        }
      }
      .decorative()
    }
  }
}

/// Puts its views on a circle around the middle.
private struct RingLayout: Layout {
  let radius: Double
  let turn: Double

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    proposal.replacingUnspecifiedDimensions(by: CGSize(width: 300, height: 300))
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let reach = min(bounds.width, bounds.height) * radius
    for index in subviews.indices {
      let angle = (Double(index) / Double(subviews.count) + turn) * 2 * .pi
      subviews[index].place(at: CGPoint(x: bounds.midX + cos(angle) * reach, y: bounds.midY + sin(angle) * reach), anchor: .center, proposal: .unspecified)
    }
  }
}

/// One orbit of ``LiteOrbitingCircles``. Its views stand at the same distance from each other, stay upright and go round.
public struct LiteOrbitRing<Content: View>: View {
  let radius: Double
  let duration: Double
  let isReversed: Bool
  let showsLine: Bool
  let content: Content

  /// - Parameters:
  ///   - radius: From the middle to the ring, as a share of the width: up to 0.45.
  ///   - duration: Seconds for one round.
  public init(radius: Double = 0.4, duration: Double = 24, isReversed: Bool = false, showsLine: Bool = true, @ViewBuilder content: () -> Content) {
    self.radius = radius
    self.duration = duration
    self.isReversed = isReversed
    self.showsLine = showsLine
    self.content = content()
  }

  public var body: some View {
    ZStack {
      if showsLine {
        GeometryReader { room in
          let side = min(room.size.width, room.size.height) * radius * 2
          Circle().stroke(LiteTokens.Color.line).frame(width: side, height: side).position(x: room.size.width / 2, y: room.size.height / 2)
        }
        .decorative()
      }
      Moving { seconds in
        RingLayout(radius: radius, turn: seconds / duration * (isReversed ? -1 : 1)) { content }
      }
    }
  }
}

/// Views that go round something in the middle, such as a logo. Put one or more ``LiteOrbitRing`` in it.
public struct LiteOrbitingCircles<Rings: View, Center: View>: View {
  let rings: Rings
  let center: Center

  public init(@ViewBuilder rings: () -> Rings, @ViewBuilder center: () -> Center) {
    self.rings = rings()
    self.center = center()
  }

  public var body: some View {
    ZStack {
      rings
      center
    }
    .aspectRatio(1, contentMode: .fit)
    .frame(maxWidth: 384)
  }
}
