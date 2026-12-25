import LiteDS
import LiteDSComponents
import SwiftUI

/// The three moments of ``LiteResearchReportBlock``.
public enum LiteResearchStage: Equatable, Sendable {
  /// A plan to agree on.
  case plan
  /// The work while it runs. `step` is the index of the step that runs now.
  case work(step: Int)
  /// What came out.
  case report
}

/// One finding of a report, and the index of the source it comes from.
public struct LiteFinding {
  public var title: String
  public var text: String
  public var source: Int

  public init(_ title: String, text: String, source: Int) {
    self.title = title
    self.text = text
    self.source = source
  }
}

/// The words of ``LiteResearchReportBlock``. The defaults are an example: replace them with your own.
public struct LiteResearchReportContent {
  public var question = "Should our shop offer same-day delivery in Jakarta?"
  public var title = "Same-day delivery in Jakarta"
  public var summary = "I will look at what people expect, what it costs and what similar shops learned."
  public var note = "About 5 minutes"
  public var steps = [
    LitePlanStep(id: "demand", title: "Find out how many people want it", details: "Surveys from 2025 and 2026"),
    LitePlanStep(id: "cost", title: "Compare the cost of three couriers", details: "Price lists, up to 5 kg"),
    LitePlanStep(id: "shops", title: "Read how four similar shops did it"),
    LitePlanStep(id: "write", title: "Write a report with advice"),
  ]
  public var stop = "Stop"
  public var again = "Ask again"
  public var type = "Report, 3 sources"
  public var advice = "Start small: offer it for orders before noon, inside the city, for a fee."
  public var findings = [
    LiteFinding(
      "People want it, but not for everything",
      text: "Four in ten buyers used same-day delivery last year, mostly for gifts and things they ran out of.",
      source: 0
    ),
    LiteFinding(
      "The cost is the same up to 10 km",
      text: "All three couriers charge one price inside the city. Farther out it doubles.",
      source: 1
    ),
    LiteFinding(
      "A clear last hour prevents complaints",
      text: "Shops that showed “order before 12:00” next to the button had half as many late orders.",
      source: 2
    ),
  ]
  public var sources = [
    LiteSource("Online shopping survey 2026", address: "survey.example.com"),
    LiteSource("Courier price lists", address: "couriers.example.com"),
    LiteSource("What four shops learned", address: "shops.example.com"),
  ]

  public init() {
    #if os(macOS)
    again = "Ask Again"
    #endif
  }
}

/// Research in three moments: a plan to agree on, the work while it runs, and a report with a source for every claim.
public struct LiteResearchReportBlock: View {
  let stage: LiteResearchStage
  let content: LiteResearchReportContent
  let onStart: () -> Void
  let onReset: () -> Void
  let onOpenSource: (_ source: LiteSource) -> Void
  let onDownload: () -> Void

  /// - Parameter onReset: the person stopped the work, or asks again.
  public init(
    stage: LiteResearchStage,
    content: LiteResearchReportContent = LiteResearchReportContent(),
    onStart: @escaping () -> Void,
    onReset: @escaping () -> Void,
    onOpenSource: @escaping (_ source: LiteSource) -> Void,
    onDownload: @escaping () -> Void
  ) {
    self.stage = stage
    self.content = content
    self.onStart = onStart
    self.onReset = onReset
    self.onOpenSource = onOpenSource
    self.onDownload = onDownload
  }

  /// The steps of the plan as tasks, while the one at `step` runs.
  static func tasks(_ steps: [LitePlanStep], at step: Int) -> [LiteTask] {
    steps.enumerated().map { i, item in
      LiteTask(
        id: item.id,
        title: item.title,
        status: i < step ? .done : i == step ? .running : .pending,
        details: i == step ? item.details : nil
      )
    }
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
        LiteMessage(content.question, from: .user)
        switch stage {
        case .plan:
          LitePlan(content.title, steps: content.steps, summary: content.summary, note: content.note, onStart: onStart)
        case .work(let step):
          LiteTaskList(Self.tasks(content.steps, at: step), title: content.title)
          Button(content.stop, action: onReset).buttonStyle(.lite(.tinted))
        case .report:
          LiteArtifactPanel(content.title, details: content.type, onDownload: onDownload) { report }
            .fixedSize(horizontal: false, vertical: true)
          HStack {
            LiteSources(content.sources, onOpen: onOpenSource)
            Spacer()
            Button(content.again, action: onReset).buttonStyle(.lite(.plain))
          }
        }
      }
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 640)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
  }

  private var report: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
      Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
      Text(content.advice)
        .font(.callout.weight(.medium))
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(LiteTokens.Color.primarySubtle, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous))
      ForEach(content.findings, id: \.title) { finding in
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          Text(finding.title).font(.headline).accessibilityAddTraits(.isHeader)
          HStack(alignment: .lastTextBaseline, spacing: LiteTokens.Space.s1) {
            Text(finding.text).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted).textSelection(.enabled)
            if content.sources.indices.contains(finding.source) {
              LiteSourceMark(content.sources[finding.source], number: finding.source + 1, onOpen: onOpenSource)
            }
          }
        }
      }
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .fixedSize(horizontal: false, vertical: true)
    .padding(LiteTokens.Space.s5)
  }
}
