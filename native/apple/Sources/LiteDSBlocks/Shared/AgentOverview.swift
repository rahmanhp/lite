import LiteDS
import LiteDSComponents
import SwiftUI

/// One agent of ``LiteAgentOverviewBlock``: what it is for and what it does now.
public struct LiteAgentState: Identifiable {
  public var id: String
  public var name: String
  public var role: String
  public var status: LiteWorkStatus
  public var activity: String
  public var runs: Int
  public var time: String
  public var systemImage: String

  public init(
    id: String,
    name: String,
    role: String,
    status: LiteWorkStatus,
    activity: String,
    runs: Int,
    time: String,
    systemImage: String = "sparkles"
  ) {
    self.id = id
    self.name = name
    self.role = role
    self.status = status
    self.activity = activity
    self.runs = runs
    self.time = time
    self.systemImage = systemImage
  }

  /// Agents to look at. They are an example: replace them with your own.
  public static let examples = [
    LiteAgentState(
      id: "inbox",
      name: "Inbox helper",
      role: "Sorts new mail and drafts answers",
      status: .running,
      activity: "Reading 6 new messages",
      runs: 14,
      time: "40s",
      systemImage: "envelope"
    ),
    LiteAgentState(
      id: "research",
      name: "Researcher",
      role: "Finds facts and names the source",
      status: .waiting,
      activity: "Which market first: Jakarta or Surabaya?",
      runs: 3,
      time: "5m",
      systemImage: "magnifyingglass"
    ),
    LiteAgentState(
      id: "notes",
      name: "Note taker",
      role: "Writes a summary after each meeting",
      status: .pending,
      activity: "Next: Weekly review, 14:00",
      runs: 2,
      time: "1m",
      systemImage: "doc.text"
    ),
    LiteAgentState(
      id: "crm",
      name: "Customer list",
      role: "Keeps names and companies up to date",
      status: .error,
      activity: "Could not sign in to the customer list",
      runs: 1,
      time: "2m",
      systemImage: "person.2"
    ),
  ]
}

/// The words of ``LiteAgentOverviewBlock``. The defaults are an example: replace them with your own.
public struct LiteAgentOverviewContent {
  public var title = "Agents"
  public var add = "New agent"
  public var filter = "Show"
  public var filters: [(name: String, status: LiteWorkStatus?)] = [
    ("All", nil), ("Working", .running), ("Needs you", .waiting), ("Idle", .pending),
  ]
  public var none = "No agent is in this state."
  public var runs = "Runs today"
  public var time = "Usual time"
  public var start = "Start"
  public var stop = "Stop"
  public var answer = "Answer"
  public var label: (_ action: String, _ name: String) -> String = { "\($0), \($1)" }

  public init() {
    #if os(macOS)
    add = "New Agent"
    #endif
  }
}

/// Every agent on one screen: what it is for, what it does now, and the one action it needs. Filter by state.
public struct LiteAgentOverviewBlock: View {
  @State private var filter = 0

  private var shown: [LiteAgentState] {
    guard let status = content.filters[filter].status else { return agents }
    return agents.filter { $0.status == status }
  }
  let agents: [LiteAgentState]
  let content: LiteAgentOverviewContent
  let onStart: (_ agentID: String) -> Void
  let onStop: (_ agentID: String) -> Void
  let onAnswer: (_ agentID: String) -> Void
  let onAdd: () -> Void

  /// - Parameter agents: the agents now; start with ``LiteAgentState/examples``.
  public init(
    agents: [LiteAgentState],
    content: LiteAgentOverviewContent = LiteAgentOverviewContent(),
    onStart: @escaping (_ agentID: String) -> Void,
    onStop: @escaping (_ agentID: String) -> Void,
    onAnswer: @escaping (_ agentID: String) -> Void,
    onAdd: @escaping () -> Void
  ) {
    self.agents = agents
    self.content = content
    self.onStart = onStart
    self.onStop = onStop
    self.onAnswer = onAnswer
    self.onAdd = onAdd
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        Picker(content.filter, selection: $filter) {
          ForEach(content.filters.indices, id: \.self) { Text(content.filters[$0].name).tag($0) }
        }
        .labelsHidden()
        .litePicker(.segmented)
        .frame(maxWidth: 440)
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 300), alignment: .top)], spacing: LiteTokens.Space.s4) {
          ForEach(shown, content: card)
        }
        if shown.isEmpty {
          Text(content.none).foregroundStyle(LiteTokens.Color.fgMuted).padding(LiteTokens.Space.s8).frame(maxWidth: .infinity)
        }
      }
      .padding(LiteTokens.Space.s4)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
    .toolbar {
      ToolbarItem(placement: .primaryAction) {
        Button(action: onAdd) { Label(content.add, systemImage: "plus") }.help(content.add)
      }
    }
  }

  private func card(_ agent: LiteAgentState) -> some View {
    LiteAgentCard(
      agent.name,
      role: agent.role,
      status: agent.status,
      activity: agent.activity,
      facts: [LiteAgentFact(content.runs, value: String(agent.runs)), LiteAgentFact(content.time, value: agent.time)],
      systemImage: agent.systemImage
    ) {
      switch agent.status {
      case .running: action(content.stop, agent, .tinted) { onStop(agent.id) }
      case .waiting: action(content.answer, agent, .filled) { onAnswer(agent.id) }
      default: action(content.start, agent, .tinted) { onStart(agent.id) }
      }
    }
  }

  private func action(
    _ title: String,
    _ agent: LiteAgentState,
    _ style: LiteButtonVariant,
    perform: @escaping () -> Void
  ) -> some View {
    Button(title, action: perform)
      .buttonStyle(.lite(style))
      .controlSize(.small)
      .accessibilityLabel(content.label(title, agent.name))
  }
}

extension View {
  /// The title of a screen on iOS, of the window on macOS.
  fileprivate func blockTitle(_ title: String) -> some View {
    #if os(iOS)
    liteNavigationBar(title, largeTitle: false)
    #else
    navigationTitle(title)
    #endif
  }
}
