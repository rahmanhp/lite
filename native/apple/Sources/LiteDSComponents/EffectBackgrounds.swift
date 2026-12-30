import LiteDS
import SwiftUI

/// A field of dots behind something: `.background { LiteDotPattern() }`.
public struct LiteDotPattern: View {
  let gap: CGFloat
  let size: CGFloat
  let fade: LiteFade
  let shines: Bool
  let color: Color

  /// - Parameters:
  ///   - gap: From one dot to the next.
  ///   - size: How wide a dot is.
  ///   - shines: Lets a band of light pass over the dots.
  public init(gap: CGFloat = 16, size: CGFloat = 2, fade: LiteFade = .edges, shines: Bool = false, color: Color = LiteTokens.Color.lineStrong) {
    self.gap = gap
    self.size = size
    self.fade = fade
    self.shines = shines
    self.color = color
  }

  @ViewBuilder
  public var body: some View {
    dots(color)
      .overlay {
        if shines {
          Moving { seconds in
            // Nothing shows while it stands still.
            let at = seconds == 0 ? -1 : share(seconds / 5) * 2.2 - 0.6
            dots(LiteTokens.Color.link).mask {
              LinearGradient(
                colors: [.clear, .black, .clear], startPoint: UnitPoint(x: at - 0.3, y: 0.4), endPoint: UnitPoint(x: at + 0.3, y: 0.6)
              )
            }
          }
        }
      }
      .fadesOut(fade)
      .decorative()
  }

  private func dots(_ color: Color) -> some View {
    Canvas { context, area in
      let (columns, rows) = (Int(area.width / gap), Int(area.height / gap))
      let start = CGPoint(x: (area.width - CGFloat(columns) * gap - size) / 2, y: (area.height - CGFloat(rows) * gap - size) / 2)
      var path = Path()
      for row in 0...rows {
        for column in 0...columns {
          path.addEllipse(in: CGRect(x: start.x + CGFloat(column) * gap, y: start.y + CGFloat(row) * gap, width: size, height: size))
        }
      }
      context.fill(path, with: .color(color))
    }
  }
}

/// A filled square of a ``LiteGridPattern``, counted from 0 at the top left.
public struct LiteGridSquare: Hashable, Sendable {
  public var column: Int
  public var row: Int

  public init(column: Int, row: Int) {
    self.column = column
    self.row = row
  }
}

/// A grid of thin lines behind something: `.background { LiteGridPattern() }`.
public struct LiteGridPattern: View {
  let size: CGFloat
  let isDashed: Bool
  let squares: [LiteGridSquare]
  let pulses: Bool
  let fade: LiteFade

  /// - Parameters:
  ///   - size: The side of a square.
  ///   - pulses: Lets the filled squares come and go, one after the other.
  public init(size: CGFloat = 40, isDashed: Bool = false, squares: [LiteGridSquare] = [], pulses: Bool = false, fade: LiteFade = .edges) {
    self.size = size
    self.isDashed = isDashed
    self.squares = squares
    self.pulses = pulses
    self.fade = fade
  }

  public var body: some View {
    Moving(isRunning: pulses) { seconds in
      Canvas { context, area in
        var lines = Path()
        for x in stride(from: 0.5, through: area.width, by: size) {
          lines.move(to: CGPoint(x: x, y: 0))
          lines.addLine(to: CGPoint(x: x, y: area.height))
        }
        for y in stride(from: 0.5, through: area.height, by: size) {
          lines.move(to: CGPoint(x: 0, y: y))
          lines.addLine(to: CGPoint(x: area.width, y: y))
        }
        context.stroke(lines, with: .color(LiteTokens.Color.line), style: StrokeStyle(lineWidth: 1, dash: isDashed ? [4, 4] : []))
        for (index, square) in squares.enumerated() {
          let wave = pulses ? 0.75 + 0.25 * cos((seconds + Double(index) * 1.3) / 4 * 2 * .pi) : 1
          let box = CGRect(x: CGFloat(square.column) * size + 1, y: CGFloat(square.row) * size + 1, width: size - 1, height: size - 1)
          context.fill(Path(box), with: .color(LiteTokens.Color.link.opacity(0.12 * wave)))
        }
      }
    }
    .fadesOut(fade)
    .decorative()
  }
}

/// Small dots that drift behind something: `.background { LiteParticles() }`. With Reduce Motion on they stand still.
public struct LiteParticles: View {
  @State private var specks: [Speck] = []
  let count: Int
  let speed: Double
  let size: CGFloat
  let color: Color

  private struct Speck {
    let x = Double.random(in: 0..<1)
    let y = Double.random(in: 0..<1)
    let size = Double.random(in: 0.3...1)
    let opacity = Double.random(in: 0.25...0.85)
    let way = Double.random(in: 0..<(2 * .pi))
  }

  /// - Parameters:
  ///   - count: How many. Fewer is calmer.
  ///   - speed: 1 is a slow drift.
  ///   - size: The biggest one.
  public init(count: Int = 60, speed: Double = 1, size: CGFloat = 3, color: Color = LiteTokens.Color.link) {
    self.count = count
    self.speed = speed
    self.size = size
    self.color = color
  }

  public var body: some View {
    // Read here: a canvas draws later, and a change that only it reads would not draw again.
    let dots = specks
    Moving { seconds in
      Canvas { context, area in
        let way = 11 * speed * seconds
        for speck in dots {
          let x = share(speck.x + cos(speck.way) * way / area.width) * area.width
          let y = share(speck.y + sin(speck.way) * way / area.height) * area.height
          let side = speck.size * size
          context.fill(Path(ellipseIn: CGRect(x: x - side / 2, y: y - side / 2, width: side, height: side)), with: .color(color.opacity(speck.opacity)))
        }
      }
    }
    .decorative()
    .task(id: count) { specks = (0..<count).map { _ in Speck() } }
  }
}

/// One piece of confetti. The air slows it down, and it swings on the way down.
struct ConfettiBit {
  static let life = 2.6

  let vx: Double
  let vy: Double
  let turn = Double.random(in: 0..<360)
  let spin = Double.random(in: -400...400)
  let flip = Double.random(in: 0..<(2 * .pi))
  let size = CGSize(width: .random(in: 6...11), height: .random(in: 8...14))

  init(spread: Double) {
    let way = (-90 + Double.random(in: -0.5...0.5) * spread) * .pi / 180
    let force = Double.random(in: 480...1100)
    vx = cos(way) * force
    vy = sin(way) * force
  }

  /// How far it is from where it started, after `t` seconds.
  func place(after t: Double) -> CGPoint {
    let slowed = (1 - exp(-2.2 * t)) / 2.2
    let fall = 900 / 2.2
    return CGPoint(x: vx * slowed + 4.8 * (cos(flip) - cos(5 * t + flip)), y: fall * t + (vy - fall) * slowed)
  }
}

private struct ConfettiLayer: View {
  let bits: [ConfettiBit]
  let start: Date
  let origin: UnitPoint
  let colors: [Color]

  var body: some View {
    TimelineView(.animation) { time in
      Canvas { context, area in
        let t = max(0, time.date.timeIntervalSince(start))
        guard t < ConfettiBit.life else { return }
        for (index, bit) in bits.enumerated() {
          var piece = context
          let place = bit.place(after: t)
          piece.translateBy(x: origin.x * area.width + place.x, y: origin.y * area.height + place.y)
          piece.rotate(by: .degrees(bit.turn + bit.spin * t))
          piece.scaleBy(x: cos(t * 8 + bit.flip), y: 1)
          let box = CGRect(x: -bit.size.width / 2, y: -bit.size.height / 2, width: bit.size.width, height: bit.size.height)
          let shape = index % 4 == 0 ? Path(ellipseIn: CGRect(x: box.minX, y: -box.width / 2, width: box.width, height: box.width)) : Path(box)
          piece.fill(shape, with: .color(colors[index % colors.count].opacity(min(1, (ConfettiBit.life - t) * 2))))
        }
      }
    }
    .decorative()
  }
}

private struct Confetti<Trigger: Equatable>: ViewModifier {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var bursts: [Date: [ConfettiBit]] = [:]
  let trigger: Trigger
  let origin: UnitPoint
  let count: Int
  let spread: Double
  let colors: [Color]

  func body(content: Content) -> some View {
    content
      .overlay {
        ZStack {
          ForEach(bursts.keys.sorted(), id: \.self) { ConfettiLayer(bits: bursts[$0] ?? [], start: $0, origin: origin, colors: colors) }
        }
        .ignoresSafeArea()
        .decorative()
      }
      .onChange(of: trigger) { _ in
        guard !reduceMotion, !colors.isEmpty else { return }
        let now = Date()
        bursts[now] = (0..<count).map { _ in ConfettiBit(spread: spread) }
        Task { @MainActor in
          try? await Task.sleep(nanoseconds: UInt64(ConfettiBit.life * 1_000_000_000))
          bursts[now] = nil
        }
      }
  }
}

extension View {
  /// Throws confetti over this view every time `trigger` changes. Put it on the view that fills the screen. With Reduce Motion on
  /// nothing happens, so always say what went well in words too.
  ///
  /// - Parameters:
  ///   - origin: Where it starts.
  ///   - spread: How wide it opens, in degrees.
  public func liteConfetti<Trigger: Equatable>(
    trigger: Trigger, origin: UnitPoint = UnitPoint(x: 0.5, y: 0.8), count: Int = 90, spread: Double = 70,
    colors: [Color] = [
      LiteTokens.Primitive.blue500, LiteTokens.Primitive.cyan400, LiteTokens.Primitive.green500, LiteTokens.Primitive.amber400,
      LiteTokens.Primitive.red500,
    ]
  ) -> some View {
    modifier(Confetti(trigger: trigger, origin: origin, count: count, spread: spread, colors: colors))
  }
}

/// A place on a ``LiteGlobe``, such as -6.2 and 106.8 for Jakarta.
public struct LiteGlobePlace: Hashable, Sendable {
  public var latitude: Double
  public var longitude: Double

  public init(latitude: Double, longitude: Double) {
    self.latitude = latitude
    self.longitude = longitude
  }
}

/// A line between two places on a ``LiteGlobe``.
public struct LiteGlobeArc: Hashable, Sendable {
  public var from: LiteGlobePlace
  public var to: LiteGlobePlace

  public init(from: LiteGlobePlace, to: LiteGlobePlace) {
    self.from = from
    self.to = to
  }
}

/// A point of a ball with a radius of 1: x to the right, y up and z towards people.
struct GlobeSpot {
  var x: Double
  var y: Double
  var z: Double

  init(x: Double, y: Double, z: Double) {
    self.x = x
    self.y = y
    self.z = z
  }

  init(_ place: LiteGlobePlace) {
    let (latitude, longitude) = (place.latitude * .pi / 180, place.longitude * .pi / 180)
    self.init(x: cos(latitude) * sin(longitude), y: sin(latitude), z: cos(latitude) * cos(longitude))
  }

  /// After the earth turned by `turn` and leaned towards people by `lean`.
  func turned(_ turn: Double, _ lean: Double) -> GlobeSpot {
    let a = x * cos(turn) + z * sin(turn)
    let b = z * cos(turn) - x * sin(turn)
    return GlobeSpot(x: a, y: y * cos(lean) - b * sin(lean), z: y * sin(lean) + b * cos(lean))
  }

  /// A dot for every bit of land, at the same distance from each other.
  static let land: [GlobeSpot] = (0..<Land.rows).flatMap { row -> [GlobeSpot] in
    let latitude = 90 - (Double(row) + 0.5) * 180 / Double(Land.rows)
    let count = max(1, Int((Double(Land.columns) * cos(latitude * .pi / 180)).rounded()))
    return (0..<count).compactMap { index in
      let part = (Double(index) + 0.5) / Double(count)
      guard Land.at(row: row, column: Int(part * Double(Land.columns))) else { return nil }
      return GlobeSpot(LiteGlobePlace(latitude: latitude, longitude: part * 360 - 180))
    }
  }

  /// The points of a line that rises from one place and comes down at the other.
  static func arc(_ arc: LiteGlobeArc) -> [GlobeSpot] {
    let (a, b) = (GlobeSpot(arc.from), GlobeSpot(arc.to))
    let angle = acos(min(1, max(-1, a.x * b.x + a.y * b.y + a.z * b.z)))
    guard angle > 0.001 else { return [] }
    return (0...40).map { step in
      let t = Double(step) / 40
      let rise = 1 + 0.12 * angle * sin(t * .pi)
      let p = sin((1 - t) * angle) / sin(angle) * rise
      let q = sin(t * angle) / sin(angle) * rise
      return GlobeSpot(x: a.x * p + b.x * q, y: a.y * p + b.y * q, z: a.z * p + b.z * q)
    }
  }
}

/// The earth in small dots, with places and lines between them. It turns slowly and people can drag it to the side. With Reduce
/// Motion on it only moves when they drag it.
public struct LiteGlobe: View {
  @State private var turned: Double = 0
  @GestureState private var drag: Double? = nil
  let description: String
  let places: [LiteGlobePlace]
  let arcs: [LiteGlobeArc]
  let speed: Double
  let longitude: Double

  /// - Parameters:
  ///   - description: What the globe shows, for VoiceOver: “Our offices in Jakarta, Berlin and Austin”.
  ///   - speed: 0 stands still.
  ///   - longitude: The longitude that faces people at first.
  public init(_ description: String, places: [LiteGlobePlace] = [], arcs: [LiteGlobeArc] = [], speed: Double = 1, longitude: Double = 105) {
    self.description = description
    self.places = places
    self.arcs = arcs
    self.speed = speed
    self.longitude = longitude
  }

  private func turn(after seconds: Double) -> Double {
    turned + (drag ?? 0) + seconds * 0.18 * speed - longitude * Double.pi / 180
  }

  private func turn(of value: DragGesture.Value, in size: CGSize) -> Double {
    Double(value.translation.width / size.width) * Double.pi
  }

  public var body: some View {
    let marks = places.map { GlobeSpot($0) }
    let lines = arcs.map { GlobeSpot.arc($0) }
    GeometryReader { room in
      Moving(isRunning: speed != 0 && drag == nil) { seconds in
        let now = turn(after: seconds)
        Canvas { context, size in draw(context, size, turn: now, marks: marks, lines: lines) }
      }
      .contentShape(Circle())
      .gesture(
        // A little way first, so that a page with a globe still scrolls.
        DragGesture(minimumDistance: 10)
          .updating($drag) { value, drag, _ in drag = turn(of: value, in: room.size) }
          .onEnded { turned += turn(of: $0, in: room.size) }
      )
    }
    .aspectRatio(1, contentMode: .fit)
    .frame(maxWidth: 480)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(description)
    .accessibilityAddTraits(.isImage)
  }

  private func draw(_ context: GraphicsContext, _ size: CGSize, turn: Double, marks: [GlobeSpot], lines: [[GlobeSpot]]) {
    let radius = Double(min(size.width, size.height)) * 0.42
    let (middleX, middleY) = (Double(size.width) / 2, Double(size.height) / 2)
    let lean = 0.25
    func dot(_ spot: GlobeSpot, _ width: Double) -> CGRect {
      CGRect(x: middleX + spot.x * radius - width / 2, y: middleY - spot.y * radius - width / 2, width: width, height: width)
    }
    let ball = Path(ellipseIn: dot(GlobeSpot(x: 0, y: 0, z: 1), radius * 2))
    context.fill(ball, with: .color(LiteTokens.Color.surface))
    context.stroke(ball, with: .color(LiteTokens.Color.line), lineWidth: LiteTokens.Border.default)
    // Dots near the edge are smaller and lighter, which makes it round.
    var near = [Path(), Path(), Path(), Path()]
    for spot in GlobeSpot.land.map({ $0.turned(turn, lean) }) where spot.z > 0.04 {
      let ring = min(3, Int(spot.z * 4))
      near[ring].addEllipse(in: dot(spot, radius * (0.011 + 0.004 * Double(ring))))
    }
    for (ring, path) in near.enumerated() { context.fill(path, with: .color(LiteTokens.Color.fgMuted.opacity(0.3 + 0.2 * Double(ring)))) }
    for line in lines {
      let points = line.map { $0.turned(turn, lean) }
      var path = Path()
      for (a, b) in zip(points, points.dropFirst()) {
        // Hidden where the earth is in front of it.
        if min(a.z, b.z) < 0, a.x * a.x + a.y * a.y < 1 { continue }
        let (from, to) = (dot(a, 0).origin, dot(b, 0).origin)
        if path.currentPoint != from { path.move(to: from) }
        path.addLine(to: to)
      }
      context.stroke(path, with: .color(LiteTokens.Color.link), style: StrokeStyle(lineWidth: 1.5, lineCap: .round, lineJoin: .round))
    }
    for spot in marks.map({ $0.turned(turn, lean) }) where spot.z >= 0 {
      context.fill(Path(ellipseIn: dot(spot, radius * 0.11)), with: .color(LiteTokens.Color.link.opacity(0.2)))
      context.fill(Path(ellipseIn: dot(spot, radius * 0.05)), with: .color(LiteTokens.Color.link))
    }
  }
}

/// A blur that grows towards one edge, over a picture or a list that scrolls on: `.overlay(alignment: .bottom) {
/// LiteProgressiveBlur() }`. It is made of the system's material, so it follows Reduce Transparency, and ends in the background
/// color.
public struct LiteProgressiveBlur: View {
  let edge: Edge
  let size: CGFloat
  let background: Color

  /// - Parameters:
  ///   - edge: Where the blur is strongest.
  ///   - size: How far it reaches in.
  ///   - background: The color of the page under it.
  public init(edge: Edge = .bottom, size: CGFloat = 96, background: Color = LiteTokens.Color.bg) {
    self.edge = edge
    self.size = size
    self.background = background
  }

  public var body: some View {
    let isAcross = edge == .leading || edge == .trailing
    ZStack {
      Rectangle().fill(.ultraThinMaterial).mask {
        LinearGradient(
          stops: [.init(color: .clear, location: 0.05), .init(color: .black, location: 0.5)], startPoint: away, endPoint: towards
        )
      }
      // The material has a gray of its own, which would show as a box on the page. So the color of the page grows ahead of it.
      LinearGradient(
        stops: [
          .init(color: background.opacity(0), location: 0), .init(color: background.opacity(0.6), location: 0.3),
          .init(color: background.opacity(0.95), location: 0.6), .init(color: background, location: 1),
        ], startPoint: away, endPoint: towards
      )
    }
    .frame(width: isAcross ? size : nil, height: isAcross ? nil : size)
    .decorative()
  }

  private var towards: UnitPoint {
    switch edge {
    case .top: return .top
    case .bottom: return .bottom
    case .leading: return .leading
    case .trailing: return .trailing
    }
  }

  private var away: UnitPoint {
    switch edge {
    case .top: return .bottom
    case .bottom: return .top
    case .leading: return .trailing
    case .trailing: return .leading
    }
  }
}
