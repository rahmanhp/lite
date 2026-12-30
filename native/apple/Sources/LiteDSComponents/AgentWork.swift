import LiteDS
import SwiftUI

/// One step of a ``LitePlan``.
public struct LitePlanStep: Identifiable, Sendable, Hashable {
  public let id: String
  public var title: String
  public var details: String?

  public init(id: String, title: String, details: String? = nil) {
    self.id = id
    self.title = title
    self.details = details
  }
}

public enum LitePlanStatus: Sendable {
  /// Steps are still coming in.
  case writing
  /// Waits for Start.
  case ready
  case approved
}

/// What the assistant wants to do, before it does it: numbered steps on one line, with Start and Edit plan at the end.
public struct LitePlan: View {
  @Environment(\.liteAgentLabels) private var labels
  let title: String
  let steps: [LitePlanStep]
  let summary: String?
  let status: LitePlanStatus
  let note: String?
  let onStart: (() -> Void)?
  let onEdit: (() -> Void)?

  /// - Parameters:
  ///   - title: the goal in a few words.
  ///   - note: a line next to the buttons, such as "About 10 minutes".
  ///   - onEdit: shows Edit plan.
  public init(
    _ title: String,
    steps: [LitePlanStep],
    summary: String? = nil,
    status: LitePlanStatus = .ready,
    note: String? = nil,
    onStart: (() -> Void)? = nil,
    onEdit: (() -> Void)? = nil
  ) {
    self.title = title
    self.steps = steps
    self.summary = summary
    self.status = status
    self.note = note
    self.onStart = onStart
    self.onEdit = onEdit
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      HStack(alignment: summary == nil ? .center : .top, spacing: LiteTokens.Space.s3) {
        if status == .approved {
          IconTile(systemImage: "checkmark", background: LiteTokens.Color.successSubtle, color: LiteTokens.Color.success)
        } else {
          IconTile(systemImage: "checklist", background: LiteTokens.Color.primarySubtle, color: LiteTokens.Color.link)
        }
        NameAndDetails(name: title, details: summary)
      }
      .accessibilityElement(children: .combine)
      .accessibilityAddTraits(.isHeader)
      VStack(alignment: .leading, spacing: 0) {
        ForEach(Array(steps.enumerated()), id: \.element.id) { index, step in
          row(index, step).transition(.opacity)
        }
        if status == .writing { nextStep }
      }
      .animation(LiteTokens.Spring.snappy, value: steps)
      if status == .ready, onStart != nil || onEdit != nil { buttons }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(ChatMetrics.cardPadding)
    .chatCard()
    .accessibilityElement(children: .contain)
    .onChange(of: status) { status in
      switch status {
      case .writing: announce(labels.writingPlan)
      case .ready: announce(labels.planReady)
      case .approved: announce(labels.planApproved)
      }
    }
  }

  private func row(_ index: Int, _ step: LitePlanStep) -> some View {
    let isLast = index == steps.count - 1
    return HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      Text("\(index + 1)")
        .font(ChatMetrics.caption.weight(.medium))
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .frame(width: LiteTokens.Space.s6, height: LiteTokens.Space.s6)
        .overlay(Circle().strokeBorder(LiteTokens.Color.lineStrong, lineWidth: LiteTokens.Border.default))
        .frame(width: ChatMetrics.tile)
      VStack(alignment: .leading, spacing: 2) {
        Text(step.title).font(.body).foregroundStyle(LiteTokens.Color.fg)
        if let details = step.details { Text(details).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted) }
      }
      .padding(.top, 2)
      .padding(.bottom, isLast ? 0 : LiteTokens.Space.s4)
    }
    .background(alignment: .topLeading) {
      if !isLast {
        Rectangle()
          .fill(LiteTokens.Color.line)
          .frame(width: LiteTokens.Border.default)
          .padding(.top, LiteTokens.Space.s6 + LiteTokens.Space.s1)
          .padding(.bottom, LiteTokens.Space.s1)
          .frame(width: ChatMetrics.tile)
      }
    }
    .accessibilityElement(children: .combine)
  }

  private var nextStep: some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Circle().fill(LiteTokens.Color.muted).frame(width: LiteTokens.Space.s6, height: LiteTokens.Space.s6).frame(width: ChatMetrics.tile)
      Capsule().fill(LiteTokens.Color.muted).frame(width: 140, height: LiteTokens.Space.s3)
    }
    .padding(.top, steps.isEmpty ? 0 : LiteTokens.Space.s4)
    .pulsing()
    .accessibilityHidden(true)
  }

  private var buttons: some View {
    HStack(spacing: LiteTokens.Space.s2) {
      if let note { Text(note).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted) }
      Spacer(minLength: 0)
      if let onEdit { Button(labels.editPlan, action: onEdit).buttonStyle(.lite(.bordered)).fixedSize() }
      if let onStart { Button(labels.start, action: onStart).buttonStyle(.lite).fixedSize() }
    }
  }
}

/// One task of a ``LiteTaskList``.
public struct LiteTask: Identifiable, Sendable, Hashable {
  public let id: String
  public var title: String
  public var status: LiteWorkStatus
  /// What it is doing now, or why it stopped.
  public var details: String?

  public init(id: String, title: String, status: LiteWorkStatus = .pending, details: String? = nil) {
    self.id = id
    self.title = title
    self.status = status
    self.details = details
  }
}

/// The work of an agent as a checklist that changes while it runs. The header holds the count and a thin bar, and closes the
/// list to one line with the task that runs now.
public struct LiteTaskList: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  @State private var isOpen: Bool
  let tasks: [LiteTask]
  let title: String?

  public init(_ tasks: [LiteTask], title: String? = nil, initiallyOpen: Bool = true) {
    self.tasks = tasks
    self.title = title
    _isOpen = State(initialValue: initiallyOpen)
  }

  var done: Int { tasks.filter { $0.status == .done || $0.status == .skipped }.count }

  private var now: LiteTask? { tasks.first { $0.status == .running } ?? tasks.first { $0.status == .waiting } }

  private var tone: Color {
    if tasks.contains(where: { $0.status == .error }) { return LiteTokens.Color.danger }
    return done == tasks.count ? LiteTokens.Color.success : LiteTokens.Color.primary
  }

  public var body: some View {
    VStack(spacing: 0) {
      Disclosure(isOpen: $isOpen) {
        HStack(spacing: LiteTokens.Space.s3) {
          Text(title ?? labels.tasks).font(.headline).foregroundStyle(LiteTokens.Color.fg)
          Group {
            Text(isOpen ? "" : now?.title ?? "").lineLimit(1).frame(maxWidth: .infinity, alignment: .leading)
            Text(chat.version(done, tasks.count)).monospacedDigit().accessibilityLabel(labels.tasksDone(done, tasks.count))
          }
          .font(ChatMetrics.caption)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          Chevron(isOpen: isOpen)
        }
        .padding(.horizontal, ChatMetrics.cardPadding)
        .frame(minHeight: LiteTokens.Platform.sizeTarget + LiteTokens.Space.s1)
      }
      GeometryReader { room in
        ZStack(alignment: .leading) {
          LiteTokens.Color.line
          tone.frame(width: tasks.isEmpty ? 0 : room.size.width * CGFloat(done) / CGFloat(tasks.count))
        }
      }
      .frame(height: LiteTokens.Border.strong)
      .accessibilityHidden(true)
      if isOpen {
        VStack(spacing: 0) {
          ForEach(tasks) { row($0) }
        }
        .padding(LiteTokens.Space.s2)
        .transition(.opacity)
      }
    }
    .animation(reduceMotion ? nil : .easeOut(duration: LiteTokens.Platform.motionSlower), value: tasks)
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .accessibilityElement(children: .contain)
    .onChange(of: done) { announce(labels.tasksDone($0, tasks.count)) }
  }

  private func row(_ task: LiteTask) -> some View {
    let isQuiet = task.status == .done || task.status == .skipped
    return HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      StatusMark(status: task.status)
      VStack(alignment: .leading, spacing: 2) {
        Text(task.title)
          .font(task.status == .running ? .body.weight(.medium) : .body)
          .strikethrough(task.status == .done)
          .foregroundStyle(isQuiet ? LiteTokens.Color.fgMuted : LiteTokens.Color.fg)
        if let details = task.details {
          Text(details)
            .font(ChatMetrics.caption)
            .foregroundStyle(task.status == .error ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    }
    .padding(LiteTokens.Space.s2)
    .background(
      task.status == .running ? LiteTokens.Color.surface : .clear,
      in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
    )
    .accessibilityElement(children: .combine)
    .accessibilityValue(labels.text(for: task.status))
  }
}

/// A saved point in a conversation: a line across the screen with a name, a time and Restore. Restore asks once in the same
/// place, because it takes later work away.
public struct LiteCheckpoint: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @State private var isAsking = false
  let title: String
  let details: String?
  let isRestored: Bool
  let warning: String?
  let onRestore: (() -> Void)?

  /// - Parameters:
  ///   - details: when it was saved, such as "9:41".
  ///   - isRestored: this is where the conversation is now, after going back to it.
  ///   - warning: what goes away, such as "The 3 messages after this are deleted."
  ///   - onRestore: shows Restore. Called after people answered yes.
  public init(
    _ title: String,
    details: String? = nil,
    isRestored: Bool = false,
    warning: String? = nil,
    onRestore: (() -> Void)? = nil
  ) {
    self.title = title
    self.details = details
    self.isRestored = isRestored
    self.warning = warning
    self.onRestore = onRestore
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s2) {
      HStack(spacing: LiteTokens.Space.s2) {
        line
        HStack(spacing: LiteTokens.Space.s2) {
          Image(systemName: "bookmark")
            .font(.system(size: LiteTokens.Platform.iconInline * 0.9))
            .foregroundStyle(isRestored ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
            .accessibilityHidden(true)
          Text(title).font(ChatMetrics.caption.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg)
          if let details { Text(details).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted) }
        }
        .lineLimit(1)
        .accessibilityElement(children: .combine)
        .layoutPriority(1)
        if isRestored {
          Text(labels.restored)
            .font(ChatMetrics.caption.weight(.medium))
            .foregroundStyle(LiteTokens.Color.link)
            .padding(.horizontal, 10)
            .padding(.vertical, LiteTokens.Space.s1)
            .background(LiteTokens.Color.primarySubtle, in: Capsule())
            .fixedSize()
        } else if onRestore != nil, !isAsking {
          Button(labels.restore) { ask(true) }.buttonStyle(.lite(.plain)).fixedSize()
        }
        line
      }
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      if isAsking, !isRestored { question.transition(reduceMotion ? .opacity : .scale(scale: 0.95).combined(with: .opacity)) }
    }
    .accessibilityElement(children: .contain)
    .onChange(of: isRestored) { if $0 { announce(labels.restored) } }
  }

  private var line: some View {
    Rectangle()
      .fill(LiteTokens.Color.line)
      .frame(minWidth: LiteTokens.Space.s4, maxWidth: .infinity)
      .frame(height: LiteTokens.Border.default)
      .accessibilityHidden(true)
  }

  private var question: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      NameAndDetails(name: labels.restoreQuestion, details: warning)
      HStack(spacing: LiteTokens.Space.s2) {
        Spacer(minLength: 0)
        Button(labels.cancel) { ask(false) }.buttonStyle(.lite(.bordered))
        Button(labels.goBack) {
          ask(false)
          onRestore?()
        }
        .buttonStyle(.lite)
      }
    }
    .padding(ChatMetrics.cardPadding)
    .chatCard()
    .accessibilityElement(children: .contain)
  }

  private func ask(_ isAsking: Bool) {
    withAnimation(LiteTokens.Spring.snappy) { self.isAsking = isAsking }
    if isAsking { announce([labels.restoreQuestion, warning].compactMap { $0 }.joined(separator: " ")) }
  }
}

/// One message of a ``LiteQueue``.
public struct LiteQueueItem: Identifiable, Sendable, Hashable {
  public let id: String
  public var text: String
  /// One line under the text, such as the files that go with it.
  public var details: String?

  public init(id: String, text: String, details: String? = nil) {
    self.id = id
    self.text = text
    self.details = details
  }
}

private struct RowHeights: PreferenceKey {
  static let defaultValue: [String: CGFloat] = [:]
  static func reduce(value: inout [String: CGFloat], nextValue: () -> [String: CGFloat]) {
    value.merge(nextValue()) { $1 }
  }
}

/// Messages people wrote while the assistant was busy, in the order they will be sent. Drag the handle to change the order;
/// VoiceOver has the actions Move up and Move down. Sits above the prompt input and shows nothing when it is empty.
public struct LiteQueue: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  @State private var heights: [String: CGFloat] = [:]
  @State private var dragged: String?
  /// How far the row was moved by changing places, taken off the finger's distance.
  @State private var travelled: CGFloat = 0
  @State private var offset: CGFloat = 0
  @Binding var items: [LiteQueueItem]
  let title: String?
  let onSendNow: ((LiteQueueItem) -> Void)?
  let onEdit: ((LiteQueueItem) -> Void)?

  /// - Parameters:
  ///   - items: gets the new order after a move, and loses the item after Remove.
  ///   - onSendNow: shows Send now, which stops the reply and sends this one.
  ///   - onEdit: shows Edit. Put the text back in the prompt input.
  public init(
    _ items: Binding<[LiteQueueItem]>,
    title: String? = nil,
    onSendNow: ((LiteQueueItem) -> Void)? = nil,
    onEdit: ((LiteQueueItem) -> Void)? = nil
  ) {
    _items = items
    self.title = title
    self.onSendNow = onSendNow
    self.onEdit = onEdit
  }

  public var body: some View {
    if !items.isEmpty {
      VStack(alignment: .leading, spacing: 0) {
        HStack {
          Text(title ?? labels.queue).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
          Spacer()
          Text(labels.queued(items.count)).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        .padding(.horizontal, LiteTokens.Space.s2)
        .padding(.vertical, LiteTokens.Space.s1)
        ForEach(items) { row($0) }
      }
      .padding(LiteTokens.Space.s2)
      .chatCard()
      .onPreferenceChange(RowHeights.self) { heights = $0 }
      .accessibilityElement(children: .contain)
    }
  }

  private func row(_ item: LiteQueueItem) -> some View {
    let isHeld = dragged == item.id
    return HStack(spacing: LiteTokens.Space.s1) {
      Image(systemName: "line.3.horizontal")
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .frame(width: LiteTokens.Platform.sizeTarget, height: LiteTokens.Platform.sizeTarget)
        .contentShape(Rectangle())
        .gesture(drag(item)) {
          guard dragged == item.id else { return }
          withAnimation(LiteTokens.Spring.snappy) {
            dragged = nil
            offset = 0
          }
        }
        .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: 2) {
        Text(item.text).font(.body).foregroundStyle(LiteTokens.Color.fg).lineLimit(2)
        if let details = item.details {
          Text(details).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted).lineLimit(1)
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .accessibilityElement(children: .combine)
      .accessibilityAction(named: labels.moveUp) { move(item.id, by: -1) }
      .accessibilityAction(named: labels.moveDown) { move(item.id, by: 1) }
      actions(item)
    }
    .background(LiteTokens.Color.bg, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
    .background(GeometryReader { Color.clear.preference(key: RowHeights.self, value: [item.id: $0.size.height]) })
    .shadow(color: .black.opacity(isHeld ? 0.15 : 0), radius: LiteTokens.Space.s2, y: 2)
    .offset(y: isHeld ? offset : 0)
    .zIndex(isHeld ? 1 : 0)
  }

  private func drag(_ item: LiteQueueItem) -> some Gesture {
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
        if abs(offset) > height / 2 {
          travelled += CGFloat(step) * height
          offset -= CGFloat(step) * height
          move(item.id, by: step)
        }
      }
      .onEnded { _ in
        withAnimation(LiteTokens.Spring.snappy) {
          dragged = nil
          offset = 0
        }
      }
  }

  @ViewBuilder
  private func actions(_ item: LiteQueueItem) -> some View {
    if onSendNow == nil, onEdit == nil {
      ChatIconButton(chat.remove(item.text), systemImage: "xmark") { remove(item) }
    } else {
      Menu {
        if let onSendNow { Button { onSendNow(item) } label: { Label(labels.sendNow, systemImage: "arrow.up") } }
        if let onEdit { Button { onEdit(item) } label: { Label(labels.edit, systemImage: "pencil") } }
        Button(role: .destructive) { remove(item) } label: { Label(labels.remove, systemImage: "trash") }
      } label: {
        Image(systemName: "ellipsis")
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .frame(width: LiteTokens.Platform.sizeTarget, height: LiteTokens.Platform.sizeTarget)
          .contentShape(Rectangle())
      }
      .menuStyle(.borderlessButton)
      .menuIndicator(.hidden)
      .fixedSize()
      .accessibilityLabel(chat.options(item.text))
    }
  }

  private func remove(_ item: LiteQueueItem) {
    withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { items.removeAll { $0.id == item.id } }
  }

  private func move(_ id: String, by step: Int) {
    guard let moved = Self.moved(items, id: id, by: step) else { return }
    withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { items = moved }
    if let at = moved.firstIndex(where: { $0.id == id }) { announce(labels.moved(at + 1, moved.count)) }
  }

  /// The new order, or nil when there is no place to go.
  static func moved(_ items: [LiteQueueItem], id: String, by step: Int) -> [LiteQueueItem]? {
    guard let from = items.firstIndex(where: { $0.id == id }), items.indices.contains(from + step) else { return nil }
    var result = items
    result.swapAt(from, from + step)
    return result
  }
}

/// A small fact under a ``LiteAgentCard``, such as the model, the time or the cost.
public struct LiteAgentFact: Sendable, Hashable {
  public var label: String
  public var value: String

  public init(_ label: String, value: String) {
    self.label = label
    self.value = value
  }
}

/// One agent: who it is, what it is for and what it does now. The state is always written in words.
public struct LiteAgentCard<Actions: View>: View {
  @Environment(\.liteAgentLabels) private var labels
  let name: String
  let role: String?
  let status: LiteWorkStatus
  let activity: String?
  let tools: [String]
  let facts: [LiteAgentFact]
  let systemImage: String
  let actions: Actions

  /// - Parameters:
  ///   - role: what this agent is for, in one line.
  ///   - activity: what it does right now, or what came out.
  ///   - tools: the tools it can use.
  ///   - systemImage: an SF Symbol.
  ///   - actions: buttons, such as Open or Stop.
  public init(
    _ name: String,
    role: String? = nil,
    status: LiteWorkStatus = .pending,
    activity: String? = nil,
    tools: [String] = [],
    facts: [LiteAgentFact] = [],
    systemImage: String = "sparkles",
    @ViewBuilder actions: () -> Actions
  ) {
    self.name = name
    self.role = role
    self.status = status
    self.activity = activity
    self.tools = tools
    self.facts = facts
    self.systemImage = systemImage
    self.actions = actions()
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
        IconTile(systemImage: systemImage, color: LiteTokens.Color.fg)
        NameAndDetails(name: name, details: role)
          .frame(maxWidth: .infinity, alignment: .leading)
          .accessibilityElement(children: .combine)
          .accessibilityAddTraits(.isHeader)
        state
      }
      if let activity {
        let text = Text(activity).font(ChatMetrics.reasoning)
        if status == .running {
          text.foregroundStyle(LiteTokens.Color.fgMuted).pulsing()
        } else {
          text.foregroundStyle(status == .error ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
        }
      }
      if !tools.isEmpty {
        FlowLayout(spacing: 6) {
          ForEach(tools, id: \.self) { tool in
            Text(tool)
              .font(ChatMetrics.caption)
              .foregroundStyle(LiteTokens.Color.fgMuted)
              .padding(.horizontal, LiteTokens.Space.s2)
              .padding(.vertical, 2)
              .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.sm, style: .continuous))
          }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(labels.tools): \(tools.joined(separator: ", "))")
      }
      if !facts.isEmpty || Actions.self != EmptyView.self {
        Rectangle().fill(LiteTokens.Color.line).frame(height: LiteTokens.Border.default)
        HStack(spacing: LiteTokens.Space.s5) {
          ForEach(facts, id: \.self) { fact in
            VStack(alignment: .leading, spacing: 2) {
              Text(fact.label).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
              Text(fact.value).font(ChatMetrics.caption.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
            }
            .accessibilityElement(children: .combine)
          }
          Spacer(minLength: 0)
          HStack(spacing: LiteTokens.Space.s2) { actions }
        }
      }
    }
    .padding(ChatMetrics.cardPadding)
    .chatCard()
    .accessibilityElement(children: .contain)
    .onChange(of: status) { _ in announce("\(name), \(word)") }
  }

  private var word: String {
    switch status {
    case .pending: return labels.idle
    case .skipped: return labels.stopped
    default: return labels.text(for: status)
    }
  }

  private var colors: (text: Color, background: Color) {
    switch status {
    case .running: return (LiteTokens.Color.link, LiteTokens.Color.primarySubtle)
    case .waiting: return (LiteTokens.Color.warning, LiteTokens.Color.warningSubtle)
    case .done: return (LiteTokens.Color.success, LiteTokens.Color.successSubtle)
    case .error: return (LiteTokens.Color.danger, LiteTokens.Color.dangerSubtle)
    case .pending, .skipped: return (LiteTokens.Color.fgMuted, LiteTokens.Color.muted)
    }
  }

  private var state: some View {
    HStack(spacing: 6) {
      if status == .running {
        Circle().frame(width: 6, height: 6).pulsing()
      } else {
        Circle().frame(width: 6, height: 6)
      }
      Text(word).font(ChatMetrics.caption.weight(.medium)).fixedSize()
    }
    .foregroundStyle(colors.text)
    .padding(.horizontal, 10)
    .padding(.vertical, LiteTokens.Space.s1)
    .background(colors.background, in: Capsule())
    .accessibilityElement(children: .combine)
  }
}

extension LiteAgentCard where Actions == EmptyView {
  /// An agent without buttons.
  public init(
    _ name: String,
    role: String? = nil,
    status: LiteWorkStatus = .pending,
    activity: String? = nil,
    tools: [String] = [],
    facts: [LiteAgentFact] = [],
    systemImage: String = "sparkles"
  ) {
    self.init(name, role: role, status: status, activity: activity, tools: tools, facts: facts, systemImage: systemImage) { EmptyView() }
  }
}
