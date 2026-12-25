import LiteDS
import LiteDSComponents
import SwiftUI

/// One step of the run in ``LiteRunTraceBlock``, and the id of the agent that did it.
public struct LiteTraceStep {
  public var agent: String
  public var span: LiteRunSpan

  public init(agent: String, _ span: LiteRunSpan) {
    self.agent = agent
    self.span = span
  }

  /// The steps of a run to look at. They are an example: replace them with your own.
  public static let examples = [
    LiteTraceStep(
      agent: "lead",
      LiteRunSpan(id: "plan", name: "Plan the report", start: 0, end: 2.6, kind: .model, details: "1,120 tokens in, 340 out")
    ),
    LiteTraceStep(
      agent: "data",
      LiteRunSpan(id: "data", name: "Data reader", start: 2.6, end: 11.8, kind: .agent, details: "Started by Report writer")
    ),
    LiteTraceStep(
      agent: "data",
      LiteRunSpan(
        id: "query",
        name: "Read the sales table",
        start: 3.1,
        end: 9.4,
        depth: 1,
        details: "4,812 rows from 14 to 20 December"
      )
    ),
    LiteTraceStep(
      agent: "data",
      LiteRunSpan(
        id: "sum",
        name: "Add up by city",
        start: 9.4,
        end: 11.8,
        kind: .model,
        depth: 1,
        details: "6,300 tokens in, 210 out"
      )
    ),
    LiteTraceStep(
      agent: "chart",
      LiteRunSpan(id: "chart", name: "Chart maker", start: 11.8, end: 16.5, kind: .agent, details: "Started by Report writer")
    ),
    LiteTraceStep(
      agent: "chart",
      LiteRunSpan(
        id: "draw",
        name: "Draw the chart",
        start: 12.3,
        end: 16.5,
        depth: 1,
        hasFailed: true,
        details: "The image service did not answer within 4 seconds"
      )
    ),
    LiteTraceStep(
      agent: "lead",
      LiteRunSpan(
        id: "write",
        name: "Write the report",
        start: 16.5,
        end: 24,
        kind: .model,
        details: "8,900 tokens in, 1,370 out. A table took the place of the chart."
      )
    ),
  ]
}

/// The words of ``LiteRunTraceBlock``. The defaults are an example: replace them with your own.
public struct LiteRunTraceContent {
  public var title = "Weekly sales report"
  public var time = "Today, 9:00"
  public var status = "Done, 1 step failed"
  public var again = "Run again"
  public var facts = [
    LiteAgentFact("Time", value: "24s"),
    LiteAgentFact("Steps", value: "7"),
    LiteAgentFact("Tokens", value: "18,240"),
    LiteAgentFact("Cost", value: "$0.06"),
  ]
  public var agentsTitle = "Agents"
  public var stepsTitle = "Steps"
  public var agents = [
    LiteAgentNode(
      id: "lead",
      name: "Report writer",
      status: .done,
      time: "24s",
      children: [
        LiteAgentNode(id: "data", name: "Data reader", status: .done, time: "9s"),
        LiteAgentNode(id: "chart", name: "Chart maker", status: .error, time: "5s"),
      ]
    )
  ]
  public var steps = LiteTraceStep.examples

  public init() {
    #if os(macOS)
    title = "Weekly Sales Report"
    again = "Run Again"
    #endif
  }
}

/// One finished run, step by step: which agent did what, how long it took and what failed. Choose an agent to see only its steps
/// and those of the agents it started.
public struct LiteRunTraceBlock: View {
  @State private var picked: String?
  let content: LiteRunTraceContent
  let onRunAgain: () -> Void

  public init(
    content: LiteRunTraceContent = LiteRunTraceContent(),
    onRunAgain: @escaping () -> Void
  ) {
    self.content = content
    self.onRunAgain = onRunAgain
  }

  /// The id of this agent and of every agent it started.
  static func ids(of id: String?, in agents: [LiteAgentNode]) -> Set<String> {
    for agent in agents {
      if agent.id == id {
        return agent.children.reduce(into: [agent.id]) { $0.formUnion(ids(of: $1.id, in: agent.children)) }
      }
      let found = ids(of: id, in: agent.children)
      if !found.isEmpty { return found }
    }
    return []
  }

  public var body: some View {
    GeometryReader { space in
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
          header
          Divider().overlay(LiteTokens.Color.line)
          if space.size.width >= 640 {
            HStack(alignment: .top, spacing: LiteTokens.Space.s5) {
              agents.frame(width: 240)
              steps
            }
          } else {
            agents
            steps
          }
        }
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
      }
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var header: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      HStack(spacing: LiteTokens.Space.s2) {
        StatusPill(text: content.status, color: LiteTokens.Color.warning, background: LiteTokens.Color.warningSubtle)
        Text(content.time).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
        Spacer()
        Button(action: onRunAgain) { Label(content.again, systemImage: "arrow.clockwise") }
          .buttonStyle(.lite(.tinted))
          .controlSize(.small)
      }
      HStack(alignment: .top, spacing: LiteTokens.Space.s6) {
        ForEach(content.facts, id: \.label) { fact in
          VStack(alignment: .leading, spacing: 2) {
            Text(fact.label).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
            Text(fact.value).font(.headline).monospacedDigit()
          }
          .accessibilityElement(children: .combine)
        }
      }
    }
  }

  private var agent: String? { picked ?? content.agents.first?.id }

  private var agents: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Text(content.agentsTitle).font(.headline).accessibilityAddTraits(.isHeader)
      LiteSubagentTree(content.agents, selection: agent) { picked = $0 }
    }
  }

  private var steps: some View {
    let shown = Self.ids(of: agent, in: content.agents)
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Text(content.stepsTitle).font(.headline).accessibilityAddTraits(.isHeader)
      LiteRunTimeline(content.steps.filter { shown.contains($0.agent) }.map(\.span))
    }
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

private struct StatusPill: View {
  let text: String
  let color: Color
  let background: Color

  var body: some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(color)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 2)
      .background(background, in: Capsule())
  }
}
