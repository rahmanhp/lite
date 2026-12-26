import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteProductTourBlock``. The defaults are an example: replace them with your own.
public struct LiteProductTourContent {
  public var title = "Projects"
  public var create = "New project"
  public var invite = "Invite"
  public var report = "Weekly report"
  public var reportText = "Sent every Monday at 9:00"
  public var open = "Open"
  public var projects = [
    (name: "Website refresh", text: "12 of 18 tasks done"),
    (name: "Spring campaign", text: "3 of 9 tasks done"),
  ]
  public var help = "New here? Three stops, less than a minute."
  public var start = "Take the tour"
  public var again = "Take it again"
  public var done = "That is all. Start with a project of your own."
  public var steps = [
    LiteCoachmarkStep(
      target: "create",
      title: "Start here",
      description: "A project holds the tasks, files and people of one goal."
    ),
    LiteCoachmarkStep(
      target: "invite",
      title: "Bring your team",
      description: "People you invite see only the projects you share."
    ),
    LiteCoachmarkStep(
      target: "report",
      title: "Read it on Monday",
      description: "The report sums up the week, so you can skip the status meeting."
    ),
  ]

  public init() {
    #if os(macOS)
    create = "New Project"
    report = "Weekly Report"
    start = "Take the Tour"
    again = "Take It Again"
    #endif
  }
}

/// A short tour on top of the real screen. It starts when people ask for it, and they can leave at any stop.
public struct LiteProductTourBlock: View {
  @State private var isDone = false
  @State private var step: Int?
  let content: LiteProductTourContent
  let onCreate: () -> Void
  let onInvite: () -> Void
  let onOpenReport: () -> Void

  /// - Parameter step: the stop the tour starts at once, from 0.
  public init(
    step: Int? = nil,
    content: LiteProductTourContent = LiteProductTourContent(),
    onCreate: @escaping () -> Void,
    onInvite: @escaping () -> Void,
    onOpenReport: @escaping () -> Void
  ) {
    _step = State(initialValue: step)
    self.content = content
    self.onCreate = onCreate
    self.onInvite = onInvite
    self.onOpenReport = onOpenReport
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        HStack(spacing: LiteTokens.Space.s2) {
          Button(action: onCreate) { Label(content.create, systemImage: "plus") }
            .buttonStyle(.lite(.filled))
            .liteCoachmarkTarget("create")
          Button(content.invite, action: onInvite)
            .buttonStyle(.lite(.tinted))
            .liteCoachmarkTarget("invite")
        }
        ForEach(content.projects, id: \.name) { project in
          RowText(title: project.name, details: project.text).padding(LiteTokens.Space.s4).outlined()
        }
        HStack {
          RowText(title: content.report, details: content.reportText)
          Button(content.open, action: onOpenReport).buttonStyle(.lite(.plain))
        }
        .padding(LiteTokens.Space.s4)
        .outlined()
        .liteCoachmarkTarget("report")
        VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
          Text(isDone ? content.done : content.help)
          Button(isDone ? content.again : content.start) { withAnimation { step = 0 } }.buttonStyle(.lite(.bordered))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(LiteTokens.Space.s4)
        .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 720)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .liteCoachmark(step: $step, steps: content.steps) { isDone = true }
    .blockTitle(content.title)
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

private struct RowText: View {
  let title: String
  let details: String

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(title).foregroundStyle(LiteTokens.Color.fg)
      Text(details).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityElement(children: .combine)
  }
}

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}
