import LiteDS
import SwiftUI

/// One agent of a ``LiteSubagentTree``.
public struct LiteAgentNode: Identifiable, Sendable, Hashable {
  public let id: String
  public var name: String
  public var status: LiteWorkStatus
  /// What it was asked to do, or what it does now.
  public var task: String?
  /// How long it has been running, such as "1m 12s".
  public var time: String?
  /// The agents it started.
  public var children: [LiteAgentNode]

  public init(
    id: String,
    name: String,
    status: LiteWorkStatus = .pending,
    task: String? = nil,
    time: String? = nil,
    children: [LiteAgentNode] = []
  ) {
    self.id = id
    self.name = name
    self.status = status
    self.task = task
    self.time = time
    self.children = children
  }
}

/// An agent on screen. `lines` says for each level above it if the line of that level goes on below.
struct AgentRow: Identifiable {
  let agent: LiteAgentNode
  let lines: [Bool]
  var id: String { agent.id }

  static func rows(_ agents: [LiteAgentNode], closed: Set<String>, lines: [Bool]? = nil) -> [AgentRow] {
    agents.enumerated().flatMap { index, agent in
      let own = lines.map { $0 + [index < agents.count - 1] } ?? []
      let row = AgentRow(agent: agent, lines: own)
      return [row] + (closed.contains(agent.id) ? [] : rows(agent.children, closed: closed, lines: own))
    }
  }
}

/// An agent and the agents it started, as a tree. Lines join each agent to its parent; the state, the task and the time are
/// on one row.
public struct LiteSubagentTree: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  @State private var closed: Set<String>
  let agents: [LiteAgentNode]
  let selection: String?
  let onSelect: ((String) -> Void)?

  /// - Parameters:
  ///   - selection: the agent that is shown elsewhere on the screen.
  ///   - initiallyClosed: ids that start closed. All others are open.
  ///   - onSelect: makes the rows buttons.
  public init(
    _ agents: [LiteAgentNode],
    selection: String? = nil,
    initiallyClosed: Set<String> = [],
    onSelect: ((String) -> Void)? = nil
  ) {
    self.agents = agents
    self.selection = selection
    self.onSelect = onSelect
    _closed = State(initialValue: initiallyClosed)
  }

  public var body: some View {
    VStack(spacing: 0) {
      ForEach(AgentRow.rows(agents, closed: closed)) { row($0).transition(.opacity) }
    }
    .padding(LiteTokens.Space.s2)
    .chatCard()
    .accessibilityElement(children: .contain)
    .accessibilityLabel(labels.agents)
  }

  private func toggle(_ id: String) {
    withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { closed.formSymmetricDifference([id]) }
  }

  @ViewBuilder
  private func row(_ row: AgentRow) -> some View {
    let agent = row.agent
    let isOpen = !closed.contains(agent.id)
    let state = [labels.text(for: agent.status), agent.children.isEmpty ? nil : isOpen ? chat.expanded : chat.collapsed]
    HStack(spacing: 0) {
      Group {
        if let onSelect {
          Button { onSelect(agent.id) } label: { content(agent).contentShape(Rectangle()) }.buttonStyle(.plain)
        } else {
          content(agent)
        }
      }
      .accessibilityElement(children: .combine)
      .accessibilityValue(state.compactMap { $0 }.joined(separator: ", "))
      .accessibilityAddTraits(selection == agent.id ? .isSelected : [])
      if !agent.children.isEmpty {
        Button { toggle(agent.id) } label: {
          Chevron(isOpen: isOpen)
            .frame(width: LiteTokens.Platform.sizeTarget, height: LiteTokens.Platform.sizeTarget)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(agent.name)
        .accessibilityValue(isOpen ? chat.expanded : chat.collapsed)
      }
    }
    .frame(minHeight: LiteTokens.Platform.sizeTarget)
    .background(
      selection == agent.id ? LiteTokens.Color.muted : .clear,
      in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
    )
    .padding(.leading, CGFloat(row.lines.count) * LiteTokens.Space.s6)
    .background { TreeLines(lines: row.lines).stroke(LiteTokens.Color.lineStrong, lineWidth: LiteTokens.Border.default) }
  }

  private func content(_ agent: LiteAgentNode) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      StatusMark(status: agent.status)
      VStack(alignment: .leading, spacing: 0) {
        Text(agent.name).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
        if let task = agent.task {
          Text(task)
            .font(ChatMetrics.caption)
            .foregroundStyle(agent.status == .error ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
        }
      }
      .lineLimit(1)
      .frame(maxWidth: .infinity, alignment: .leading)
      if let time = agent.time {
        Text(time).font(ChatMetrics.caption).monospacedDigit().foregroundStyle(LiteTokens.Color.fgMuted)
      }
    }
    .padding(.leading, LiteTokens.Space.s2)
    .padding(.trailing, agent.children.isEmpty ? LiteTokens.Space.s3 : 0)
    .padding(.vertical, LiteTokens.Space.s1)
  }
}

/// One line per level, and a corner into the row for the last one.
private struct TreeLines: Shape {
  let lines: [Bool]

  func path(in rect: CGRect) -> Path {
    var path = Path()
    let step = LiteTokens.Space.s6
    let bend = LiteTokens.Radius.md
    for (level, goesOn) in lines.enumerated() {
      let x = step * CGFloat(level) + LiteTokens.Space.s2 + ChatMetrics.status / 2
      if level == lines.count - 1 {
        path.move(to: CGPoint(x: x, y: 0))
        path.addLine(to: CGPoint(x: x, y: rect.midY - bend))
        path.addQuadCurve(to: CGPoint(x: x + bend, y: rect.midY), control: CGPoint(x: x, y: rect.midY))
        path.addLine(to: CGPoint(x: step * CGFloat(level + 1) + LiteTokens.Space.s1, y: rect.midY))
      }
      if goesOn {
        path.move(to: CGPoint(x: x, y: 0))
        path.addLine(to: CGPoint(x: x, y: rect.maxY))
      }
    }
    return path
  }
}

public enum LiteRunKind: CaseIterable, Sendable {
  /// The model writes or thinks.
  case model
  case tool
  /// Another agent.
  case agent
  /// The run waits for people.
  case wait

  var systemImage: String {
    switch self {
    case .model: return "brain"
    case .tool: return "wrench.and.screwdriver"
    case .agent: return "sparkles"
    case .wait: return "hand.raised"
    }
  }

  var color: Color {
    switch self {
    case .model: return LiteTokens.Color.link
    case .tool: return LiteTokens.Color.info
    case .agent: return LiteTokens.Color.success
    case .wait: return LiteTokens.Color.warning
    }
  }

  func title(_ labels: LiteAgentLabels) -> String {
    switch self {
    case .model: return labels.model
    case .tool: return labels.tool
    case .agent: return labels.agent
    case .wait: return labels.wait
    }
  }
}

/// One step of a ``LiteRunTimeline``.
public struct LiteRunSpan: Identifiable, Sendable, Hashable {
  public let id: String
  public var name: String
  /// Seconds from the start of the run.
  public var start: TimeInterval
  /// Nil while it runs.
  public var end: TimeInterval?
  public var kind: LiteRunKind
  /// 1 for a step inside the step above it, 2 for one inside that.
  public var depth: Int
  public var hasFailed: Bool
  /// Shown under the row when it is open: tokens, input, output.
  public var details: String?

  public init(
    id: String,
    name: String,
    start: TimeInterval,
    end: TimeInterval? = nil,
    kind: LiteRunKind = .tool,
    depth: Int = 0,
    hasFailed: Bool = false,
    details: String? = nil
  ) {
    self.id = id
    self.name = name
    self.start = start
    self.end = end
    self.kind = kind
    self.depth = depth
    self.hasFailed = hasFailed
    self.details = details
  }
}

/// Every step of a run on one time axis, so the slow ones stand out. The bar shows when a step ran and for how long; its
/// color and icon say what kind it was.
public struct LiteRunTimeline: View {
  @Environment(\.liteAgentLabels) private var labels
  @State private var open: String?
  @State private var width: CGFloat = 0
  let spans: [LiteRunSpan]
  let now: TimeInterval

  /// - Parameter now: how long the run has taken so far, in seconds. Needed while a step has no end.
  public init(_ spans: [LiteRunSpan], now: TimeInterval = 0) {
    self.spans = spans
    self.now = now
  }

  var total: TimeInterval { max(0.001, now, spans.map { $0.end ?? $0.start }.max() ?? 0) }

  /// Name, track and time next to each other where there is room.
  private var isWide: Bool { width >= 520 }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      FlowLayout(spacing: LiteTokens.Space.s3) {
        ForEach(LiteRunKind.allCases.filter { kind in spans.contains { $0.kind == kind } }, id: \.self) { kind in
          HStack(spacing: 6) {
            Circle().fill(kind.color).frame(width: LiteTokens.Space.s2, height: LiteTokens.Space.s2)
            Text(kind.title(labels)).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          .accessibilityHidden(true)
        }
        Text("\(labels.total) \(formatDuration(total))").fontWeight(.medium).foregroundStyle(LiteTokens.Color.fg)
      }
      .font(ChatMetrics.caption)
      .padding(ChatMetrics.cardPadding)
      Rectangle().fill(LiteTokens.Color.line).frame(height: LiteTokens.Border.default)
      VStack(spacing: 0) {
        line(name: Color.clear.frame(height: 0), track: axis, time: Color.clear.frame(height: 0))
          .padding(.horizontal, LiteTokens.Space.s2)
          .accessibilityHidden(true)
        ForEach(spans) { row($0) }
      }
      .padding(LiteTokens.Space.s2)
      .background(GeometryReader { room in
        Color.clear.onAppear { width = room.size.width }.onChange(of: room.size.width) { width = $0 }
      })
    }
    .chatCard()
    .accessibilityElement(children: .contain)
    .accessibilityLabel(labels.run)
  }

  @ViewBuilder
  private func line(name: some View, track: some View, time: some View) -> some View {
    if isWide {
      HStack(spacing: LiteTokens.Space.s3) {
        name.frame(width: 176, alignment: .leading)
        track.frame(maxWidth: .infinity)
        time.frame(width: 56, alignment: .leading)
      }
    } else {
      VStack(spacing: LiteTokens.Space.s1) {
        HStack(spacing: LiteTokens.Space.s3) {
          name.frame(maxWidth: .infinity, alignment: .leading)
          time
        }
        track
      }
    }
  }

  private var axis: some View {
    let total = total
    return Canvas { context, size in
      for at in ticks(total) {
        let text = context.resolve(
          Text(at == 0 ? "0" : formatDuration(at)).font(ChatMetrics.caption).foregroundColor(LiteTokens.Color.fgMuted)
        )
        let x = size.width * CGFloat(at / total)
        if x + text.measure(in: size).width <= size.width { context.draw(text, at: CGPoint(x: x, y: size.height / 2), anchor: .leading) }
      }
    }
    .frame(height: LiteTokens.Space.s5)
  }

  @ViewBuilder
  private func row(_ span: LiteRunSpan) -> some View {
    let isOpen = open == span.id
    let state = [span.kind.title(labels), span.end == nil ? labels.running : nil, span.hasFailed ? labels.failed : nil]
      .compactMap { $0 }
      .joined(separator: ", ")
    VStack(spacing: 0) {
      if span.details == nil {
        summary(span).accessibilityElement(children: .combine).accessibilityValue(state)
      } else {
        Disclosure(isOpen: Binding(get: { isOpen }, set: { open = $0 ? span.id : nil }), state: state) { summary(span) }
      }
      if isOpen, let details = span.details {
        Text(details)
          .font(ChatMetrics.caption)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .textSelection(.enabled)
          .frame(maxWidth: .infinity, alignment: .leading)
          .padding(.horizontal, LiteTokens.Space.s3)
          .padding(.vertical, LiteTokens.Space.s2)
          .transition(.opacity)
      }
    }
    .background(
      isOpen ? LiteTokens.Color.surface : .clear,
      in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
    )
  }

  private func summary(_ span: LiteRunSpan) -> some View {
    let name = HStack(spacing: LiteTokens.Space.s2) {
      Image(systemName: span.kind.systemImage)
        .font(.system(size: LiteTokens.Platform.iconInline * 0.85))
        .foregroundStyle(span.hasFailed ? LiteTokens.Color.danger : span.kind.color)
        .frame(width: LiteTokens.Space.s5)
        .accessibilityHidden(true)
      Text(span.name).font(ChatMetrics.reasoning).foregroundStyle(LiteTokens.Color.fg).lineLimit(1)
    }
    .padding(.leading, CGFloat(span.depth) * 14)
    let time = Text(formatDuration((span.end ?? total) - span.start))
      .font(ChatMetrics.caption)
      .monospacedDigit()
      .lineLimit(1)
      .foregroundStyle(span.hasFailed ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
    return line(name: name, track: SpanTrack(span: span, total: total), time: time)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 6)
  }
}

private struct SpanTrack: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let span: LiteRunSpan
  let total: TimeInterval

  var body: some View {
    TimelineView(.animation(paused: span.end != nil || reduceMotion)) { time in
      Canvas { context, size in
        for at in ticks(total) {
          let x = size.width * CGFloat(at / total)
          context.fill(Path(CGRect(x: x, y: 0, width: LiteTokens.Border.default, height: size.height)), with: .color(LiteTokens.Color.line))
        }
        let height: CGFloat = LiteTokens.Space.s3
        let width: CGFloat = size.width * CGFloat(((span.end ?? total) - span.start) / total)
        let top: CGFloat = (size.height - height) / 2
        let bar = CGRect(
          x: size.width * CGFloat(span.start / total),
          y: top,
          width: max(width, LiteTokens.Space.s1),
          height: height
        )
        let shape = Path(roundedRect: bar, cornerRadius: LiteTokens.Radius.sm / 2)
        context.fill(shape, with: .color(color))
        guard span.end == nil else { return }
        // Light stripes that move over the bar while the step runs.
        context.clip(to: shape)
        let step: CGFloat = 12
        let loop = LiteTokens.Platform.motionLoop
        let move = CGFloat(time.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: loop) / loop)
        var stripes = Path()
        for x in stride(from: bar.minX - step * 2 + step * move, to: bar.maxX + step, by: step) {
          stripes.move(to: CGPoint(x: x, y: bar.maxY))
          stripes.addLine(to: CGPoint(x: x + height, y: bar.minY))
        }
        context.stroke(stripes, with: .color(.white.opacity(0.3)), lineWidth: step / 3)
      }
    }
    .frame(height: LiteTokens.Space.s5)
    .accessibilityHidden(true)
  }

  private var color: Color {
    if span.hasFailed { return LiteTokens.Color.danger }
    return span.kind == .model ? LiteTokens.Color.primary : span.kind.color
  }
}

/// One step of a ``LiteWorkflowCanvas``.
public struct LiteWorkflowStep: Identifiable, Sendable, Hashable {
  public let id: String
  public var title: String
  /// The kind of step, or what it does now.
  public var details: String?
  public var status: LiteWorkStatus
  /// An SF Symbol.
  public var systemImage: String?
  /// Its place on the canvas. Steps are laid out from the first to the last when it is nil.
  public var position: CGPoint?

  public init(
    id: String,
    title: String,
    details: String? = nil,
    status: LiteWorkStatus = .pending,
    systemImage: String? = nil,
    position: CGPoint? = nil
  ) {
    self.id = id
    self.title = title
    self.details = details
    self.status = status
    self.systemImage = systemImage
    self.position = position
  }

  public static func == (a: LiteWorkflowStep, b: LiteWorkflowStep) -> Bool {
    a.id == b.id && a.title == b.title && a.details == b.details && a.status == b.status && a.systemImage == b.systemImage
      && a.position == b.position
  }

  public func hash(into hasher: inout Hasher) { hasher.combine(id) }
}

/// A line between two steps.
public struct LiteWorkflowLink: Sendable, Hashable {
  public var from: String
  public var to: String
  /// A condition, such as "Approved".
  public var label: String?

  public init(from: String, to: String, label: String? = nil) {
    self.from = from
    self.to = to
    self.label = label
  }
}

public enum LiteWorkflowDirection: Sendable {
  case down
  case right
}

private let stepSize = CGSize(width: 208, height: 64)

/// Columns by the longest way from a first step; inside a column, each step sits near the steps it comes from.
func workflowLayout(_ steps: [LiteWorkflowStep], _ links: [LiteWorkflowLink], direction: LiteWorkflowDirection) -> [String: CGPoint] {
  var rank = Dictionary(steps.map { ($0.id, 0) }, uniquingKeysWith: { first, _ in first })
  // At most one round per step, so a loop in the workflow cannot run forever.
  for _ in steps {
    var hasChanged = false
    for link in links {
      guard let from = rank[link.from], let to = rank[link.to] else { continue }
      if from + 1 < steps.count, from + 1 > to {
        rank[link.to] = from + 1
        hasChanged = true
      }
    }
    if !hasChanged { break }
  }
  let isDown = direction == .down
  let across = (isDown ? stepSize.width : stepSize.height) + 32
  let along = isDown ? stepSize.height + 56 : stepSize.width + 64
  var place: [String: CGFloat] = [:]
  var spots: [String: CGPoint] = [:]
  let columns = Dictionary(grouping: steps.map(\.id)) { rank[$0] ?? 0 }.sorted { $0.key < $1.key }.map(\.value)
  for (i, column) in columns.enumerated() {
    func pull(_ id: String) -> CGFloat {
      let parents = links.filter { $0.to == id }.compactMap { place[$0.from] }
      return parents.isEmpty ? 0 : parents.reduce(0, +) / CGFloat(parents.count)
    }
    let sorted = column.enumerated().sorted { a, b in
      let (left, right) = (pull(a.element), pull(b.element))
      return left == right ? a.offset < b.offset : left < right
    }
    for (k, item) in sorted.enumerated() {
      let at = (CGFloat(k) - CGFloat(column.count - 1) / 2) * across
      place[item.element] = at
      spots[item.element] = isDown ? CGPoint(x: at, y: CGFloat(i) * along) : CGPoint(x: CGFloat(i) * along, y: at)
    }
  }
  return spots
}

/// The steps of an automation and how they connect. The line into a running step moves, and finished lines turn green. Drag
/// to look around, pinch to zoom. Give it a height.
public struct LiteWorkflowCanvas: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @State private var zoom: CGFloat = 1
  @State private var pan = CGSize.zero
  @State private var moved: [String: CGPoint] = [:]
  @GestureState private var pinch: CGFloat = 1
  @GestureState private var drag = CGSize.zero
  let steps: [LiteWorkflowStep]
  let links: [LiteWorkflowLink]
  let direction: LiteWorkflowDirection
  let selection: String?
  let onSelect: ((String) -> Void)?
  let onStepMove: ((String, CGPoint) -> Void)?

  /// - Parameters:
  ///   - selection: the chosen step.
  ///   - onSelect: makes the steps buttons.
  ///   - onStepMove: lets people drag the steps. Gets the new place.
  public init(
    _ steps: [LiteWorkflowStep],
    links: [LiteWorkflowLink],
    direction: LiteWorkflowDirection = .down,
    selection: String? = nil,
    onSelect: ((String) -> Void)? = nil,
    onStepMove: ((String, CGPoint) -> Void)? = nil
  ) {
    self.steps = steps
    self.links = links
    self.direction = direction
    self.selection = selection
    self.onSelect = onSelect
    self.onStepMove = onStepMove
  }

  private var spots: [String: CGPoint] {
    let laidOut = workflowLayout(steps, links, direction: direction)
    return Dictionary(steps.map { ($0.id, moved[$0.id] ?? $0.position ?? laidOut[$0.id] ?? .zero) }, uniquingKeysWith: { first, _ in first })
  }

  /// Everything the steps cover.
  private func bounds(_ spots: [String: CGPoint]) -> CGRect {
    spots.values.reduce(CGRect.null) { $0.union(CGRect(origin: $1, size: stepSize)) }
  }

  public var body: some View {
    GeometryReader { room in
      let spots = spots
      let bounds = bounds(spots)
      let scale = clamped(zoom * pinch)
      ZStack {
        Dots(scale: scale, offset: shift(by: drag))
        ZStack {
          WorkflowLinks(steps: steps, links: links, spots: spots, direction: direction, bounds: bounds)
          ForEach(steps) { step in
            let spot = spots[step.id] ?? .zero
            card(step, spot: spot, scale: scale)
              .position(x: spot.x - bounds.minX + stepSize.width / 2, y: spot.y - bounds.minY + stepSize.height / 2)
          }
        }
        .frame(width: max(bounds.width, 1), height: max(bounds.height, 1))
        .scaleEffect(scale)
        .offset(shift(by: drag))
        .frame(width: room.size.width, height: room.size.height)
      }
      .contentShape(Rectangle())
      .gesture(DragGesture().updating($drag) { value, drag, _ in drag = value.translation }.onEnded { pan = shift(by: $0.translation) })
      .simultaneousGesture(MagnificationGesture().updating($pinch) { value, pinch, _ in pinch = value }.onEnded { zoom = clamped(zoom * $0) })
      .overlay(alignment: .bottomLeading) { controls(room.size, bounds: bounds) }
      .onAppear { zoom = fit(room.size, bounds: bounds) }
      .onChange(of: room.size) { zoom = fit($0, bounds: bounds) }
    }
    .frame(minHeight: 240)
    .background(LiteTokens.Color.surface)
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(LiteTokens.Color.line, lineWidth: LiteTokens.Border.default)
    )
    .accessibilityElement(children: .contain)
    .accessibilityLabel(labels.workflow)
  }

  private func shift(by drag: CGSize) -> CGSize { CGSize(width: pan.width + drag.width, height: pan.height + drag.height) }

  private func clamped(_ zoom: CGFloat) -> CGFloat { min(max(zoom, 0.3), 1.5) }

  /// Everything in view, at most at its own size.
  private func fit(_ room: CGSize, bounds: CGRect) -> CGFloat {
    clamped(min((room.width - 32) / max(bounds.width, 1), (room.height - 32) / max(bounds.height, 1), 1))
  }

  private func controls(_ room: CGSize, bounds: CGRect) -> some View {
    HStack(spacing: 0) {
      ChatIconButton(labels.zoomOut, systemImage: "minus") { go(zoom / 1.25, pan: pan) }
      ChatIconButton(labels.zoomIn, systemImage: "plus") { go(zoom * 1.25, pan: pan) }
      ChatIconButton(labels.showEverything, systemImage: "arrow.down.right.and.arrow.up.left") { go(fit(room, bounds: bounds), pan: .zero) }
    }
    .background(LiteTokens.Color.bg, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
    .shadow(color: .black.opacity(0.1), radius: 2, y: 1)
    .padding(LiteTokens.Space.s3)
  }

  private func go(_ zoom: CGFloat, pan: CGSize) {
    withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) {
      self.zoom = clamped(zoom)
      self.pan = pan
    }
  }

  @ViewBuilder
  private func card(_ step: LiteWorkflowStep, spot: CGPoint, scale: CGFloat) -> some View {
    let titles = Dictionary(steps.map { ($0.id, $0.title) }, uniquingKeysWith: { first, _ in first })
    let next = links.filter { $0.from == step.id }.compactMap { titles[$0.to] }
    let state = [labels.text(for: step.status), next.isEmpty ? nil : labels.leadsTo(next)].compactMap { $0 }.joined(separator: ", ")
    let view = StepCard(step: step, isSelected: step.id == selection)
    Group {
      if let onSelect {
        Button { onSelect(step.id) } label: { view }.buttonStyle(.plain)
      } else {
        view
      }
    }
    .accessibilityElement(children: .combine)
    .accessibilityValue(state)
    .accessibilityAddTraits(step.id == selection ? .isSelected : [])
    .highPriorityGesture(move(step.id, from: step.position, spot: spot, scale: scale), including: onStepMove == nil ? .subviews : .all)
    .onChange(of: dragging) { if $0 == nil { drop(step.id) } }
  }

  private func move(_ id: String, from position: CGPoint?, spot: CGPoint, scale: CGFloat) -> some Gesture {
    DragGesture(minimumDistance: 6, coordinateSpace: .global)
      .onChanged { value in
        let start = dragStart[id] ?? spot
        if dragStart[id] == nil { dragStart[id] = spot }
        moved[id] = CGPoint(x: start.x + value.translation.width / scale, y: start.y + value.translation.height / scale)
      }
      .updating($dragging) { _, dragging, _ in dragging = id }
      .onEnded { _ in drop(id) }
  }

  private func drop(_ id: String) {
    guard dragStart[id] != nil else { return }
    dragStart[id] = nil
    if let place = moved[id] { onStepMove?(id, place) }
  }

  /// The step in motion. SwiftUI empties it by itself, also when the system takes the drag away and `onEnded` stays silent.
  @GestureState private var dragging: String?

  /// Where the steps in motion came from.
  @State private var dragStart: [String: CGPoint] = [:]
}

/// The dotted ground that moves with the steps.
private struct Dots: View {
  let scale: CGFloat
  let offset: CGSize

  var body: some View {
    Canvas { context, size in
      let gap = 20 * scale
      guard gap >= 6 else { return }
      var dots = Path()
      let left = (size.width / 2 + offset.width).truncatingRemainder(dividingBy: gap)
      let top = (size.height / 2 + offset.height).truncatingRemainder(dividingBy: gap)
      for x in stride(from: left - gap, to: size.width + gap, by: gap) {
        for y in stride(from: top - gap, to: size.height + gap, by: gap) {
          dots.addEllipse(in: CGRect(x: x - 0.75, y: y - 0.75, width: 1.5, height: 1.5))
        }
      }
      context.fill(dots, with: .color(LiteTokens.Color.lineStrong))
    }
    .accessibilityHidden(true)
  }
}

private struct WorkflowLinks: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let steps: [LiteWorkflowStep]
  let links: [LiteWorkflowLink]
  let spots: [String: CGPoint]
  let direction: LiteWorkflowDirection
  let bounds: CGRect

  private func isLive(_ link: LiteWorkflowLink, _ status: [String: LiteWorkStatus]) -> Bool {
    status[link.from] == .done && (status[link.to] == .running || status[link.to] == .waiting)
  }

  var body: some View {
    let status = Dictionary(steps.map { ($0.id, $0.status) }, uniquingKeysWith: { first, _ in first })
    TimelineView(.animation(paused: reduceMotion || !links.contains { isLive($0, status) })) { time in
      Canvas { context, _ in
        context.translateBy(x: -bounds.minX, y: -bounds.minY)
        let loop = LiteTokens.Platform.motionSlowest
        let move = CGFloat(time.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: loop) / loop)
        for link in links {
          guard let from = spots[link.from], let to = spots[link.to] else { continue }
          let isLive = isLive(link, status)
          let isDone = status[link.from] == .done && status[link.to] == .done
          let color = isLive ? LiteTokens.Color.link : isDone ? LiteTokens.Color.success : LiteTokens.Color.lineStrong
          let line = Elbow(from: from, to: to, direction: direction)
          context.stroke(
            line.path,
            with: .color(color),
            style: StrokeStyle(lineWidth: 1.5, dash: isLive ? [6, 5] : [], dashPhase: 11 * (1 - move))
          )
          context.stroke(line.head, with: .color(color), style: StrokeStyle(lineWidth: 1.5, lineJoin: .round))
          if let label = link.label {
            let text = context.resolve(
              Text(label).font(ChatMetrics.caption.weight(.medium)).foregroundColor(LiteTokens.Color.fgMuted)
            )
            let size = text.measure(in: CGSize(width: 200, height: 40))
            let middle = line.labelSpot
            let box = CGRect(x: middle.x - size.width / 2 - 3, y: middle.y - size.height / 2, width: size.width + 6, height: size.height)
            context.fill(Path(box), with: .color(LiteTokens.Color.surface))
            context.draw(text, at: middle)
          }
        }
      }
    }
    .accessibilityHidden(true)
  }
}

/// A line between two steps with two round corners halfway.
private struct Elbow {
  let start: CGPoint
  let end: CGPoint
  let isDown: Bool

  init(from: CGPoint, to: CGPoint, direction: LiteWorkflowDirection) {
    isDown = direction == .down
    if isDown {
      start = CGPoint(x: from.x + stepSize.width / 2, y: from.y + stepSize.height)
      end = CGPoint(x: to.x + stepSize.width / 2, y: to.y)
    } else {
      start = CGPoint(x: from.x + stepSize.width, y: from.y + stepSize.height / 2)
      end = CGPoint(x: to.x, y: to.y + stepSize.height / 2)
    }
  }

  var middle: CGPoint { CGPoint(x: (start.x + end.x) / 2, y: (start.y + end.y) / 2) }

  /// On the last stretch, where lines to different steps are apart.
  var labelSpot: CGPoint { isDown ? CGPoint(x: end.x, y: middle.y) : middle }

  var path: Path {
    let corner = isDown ? CGPoint(x: start.x, y: middle.y) : CGPoint(x: middle.x, y: start.y)
    let next = isDown ? CGPoint(x: end.x, y: middle.y) : CGPoint(x: middle.x, y: end.y)
    let radius = min(LiteTokens.Radius.md, abs(end.x - start.x) / 2, abs(end.y - start.y) / 2)
    var path = Path()
    path.move(to: start)
    path.addArc(tangent1End: corner, tangent2End: next, radius: radius)
    path.addArc(tangent1End: next, tangent2End: end, radius: radius)
    path.addLine(to: end)
    return path
  }

  var head: Path {
    let tip: CGFloat = 4
    var path = Path()
    path.move(to: CGPoint(x: end.x - tip, y: end.y - tip))
    path.addLine(to: end)
    path.addLine(to: isDown ? CGPoint(x: end.x + tip, y: end.y - tip) : CGPoint(x: end.x - tip, y: end.y + tip))
    return path
  }
}

private struct StepCard: View {
  let step: LiteWorkflowStep
  let isSelected: Bool

  private var border: Color {
    if isSelected { return LiteTokens.Color.ring }
    switch step.status {
    case .running: return LiteTokens.Color.link
    case .waiting: return LiteTokens.Color.warning
    case .error: return LiteTokens.Color.danger
    default: return LiteTokens.Color.line
    }
  }

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous)
    HStack(spacing: 10) {
      if let systemImage = step.systemImage { IconTile(systemImage: systemImage, size: LiteTokens.Space.s8) }
      VStack(alignment: .leading, spacing: 0) {
        Text(step.title).font(.system(size: 14, weight: .medium)).foregroundStyle(LiteTokens.Color.fg)
        if let details = step.details {
          Text(details)
            .font(.system(size: 12))
            .foregroundStyle(step.status == .error ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
        }
      }
      .lineLimit(1)
      .frame(maxWidth: .infinity, alignment: .leading)
      StatusMark(status: step.status, size: 18)
    }
    .padding(.horizontal, LiteTokens.Space.s3)
    .frame(width: stepSize.width, height: stepSize.height)
    .background(LiteTokens.Color.bg, in: shape)
    .overlay(shape.strokeBorder(border, lineWidth: isSelected ? LiteTokens.Border.strong : LiteTokens.Border.default))
    .contentShape(shape)
  }
}
