import LiteDS
import LiteDSComponents
import SwiftUI

/// One goal in ``LiteGoalsProgressBlock``.
public struct LiteGoal: Identifiable, Sendable {
  public var name: String
  public var owner: String
  public var value: Double
  public var target: Double
  public var next: String

  public init(name: String, owner: String, value: Double, target: Double, next: String) {
    self.name = name
    self.owner = owner
    self.value = value
    self.target = target
    self.next = next
  }

  /// How a goal stands.
  public enum State: Sendable { case onTrack, atRisk, behind }

  public var id: String { name }

  /// A goal is on track when it is at least as far as the time, and at risk when it is a little behind.
  /// - Parameter elapsed: how much of the time is over, from 0 to 1.
  public func state(elapsed: Double) -> State {
    let pace = value / target / elapsed
    return pace >= 1 ? .onTrack : pace >= LiteGoal.slack ? .atRisk : .behind
  }

  static let slack = 0.85

  /// The example goals.
  public static var examples: [LiteGoal] {
    [
      LiteGoal(name: "New customers", owner: "Dina Kusuma", value: 214, target: 250, next: "Launch the student plan"),
      LiteGoal(name: "Demos booked", owner: "Bima Surya", value: 64, target: 120, next: "Add booking to the pricing page"),
      LiteGoal(name: "Reviews", owner: "Nadia Lestari", value: 32, target: 50, next: "Ask 30 days after sign-up"),
      LiteGoal(name: "Help articles", owner: "Raka Putra", value: 23, target: 30, next: "Write the three billing articles"),
    ]
  }
}

/// The words of ``LiteGoalsProgressBlock``. The defaults are an example: replace them with your own.
public struct LiteGoalsProgressContent {
  public var title = "Goals for this quarter"
  public var time = "9 of 13 weeks are over"
  public var show = "Show goals"
  public var all = "All"
  public var attention = "Needs attention"
  public var overall = "Overall"
  public var overallNote = "Average of all goals"
  public var numbers = "Now and target"
  public var owners = "Status by owner"
  public var onTrack = "On track"
  public var atRisk = "At risk"
  public var behind = "Behind"
  public var next: (_ step: String) -> String = { "Next: \($0)" }
  public var nothing = "Every goal is on track."

  public init() {
    #if os(macOS)
    title = "Goals for This Quarter"
    attention = "Needs Attention"
    numbers = "Now and Target"
    owners = "Status by Owner"
    #endif
  }
}

/// Goals with their number, target, owner and next step. The state comes from the pace, so nobody has to guess it.
public struct LiteGoalsProgressBlock: View {
  @State private var needsAttention = false
  let goals: [LiteGoal]
  let elapsed: Double
  let content: LiteGoalsProgressContent

  /// - Parameters:
  ///   - goals: start with ``LiteGoal/examples``.
  ///   - elapsed: how much of the time is over, from 0 to 1.
  public init(
    goals: [LiteGoal],
    elapsed: Double,
    content: LiteGoalsProgressContent = LiteGoalsProgressContent()
  ) {
    self.goals = goals
    self.elapsed = elapsed
    self.content = content
  }

  public var body: some View {
    let shown = goals.filter { !needsAttention || $0.state(elapsed: elapsed) != .onTrack }
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          Text(content.time).foregroundStyle(LiteTokens.Color.fgMuted)
          Picker(content.show, selection: $needsAttention) {
            Text(content.all).tag(false)
            Text(content.attention).tag(true)
          }
          .labelsHidden()
          .litePicker(.segmented)
          .frame(maxWidth: isWide ? 320 : .infinity, alignment: .leading)
          SideBySide(isWide: isWide) {
            gauge.frame(maxWidth: isWide ? 320 : .infinity)
            if !shown.isEmpty { LiteBulletChart(content.numbers, data: shown.map(bullet)) }
          }
          if shown.isEmpty {
            Text(content.nothing).foregroundStyle(LiteTokens.Color.fgMuted)
          } else {
            Panel(title: content.owners) {
              ForEach(shown) { goal in
                if goal.id != shown.first?.id { Divider().overlay(LiteTokens.Color.line) }
                row(goal)
              }
            }
          }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(isWide ? LiteTokens.Space.s6 : LiteTokens.Space.s4)
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var gauge: some View {
    LiteGaugeChart(
      content.overall,
      description: content.overallNote,
      value: goals.reduce(0) { $0 + min(1, $1.value / $1.target) } / Double(max(goals.count, 1)),
      in: 0...1,
      zones: [
        LiteGaugeZone(to: elapsed * LiteGoal.slack, tone: .danger, label: content.behind),
        LiteGaugeZone(to: elapsed, tone: .warning, label: content.atRisk),
        LiteGaugeZone(to: 1, tone: .success, label: content.onTrack),
      ],
      format: .percent
    )
  }

  private func bullet(_ goal: LiteGoal) -> LiteBulletItem {
    LiteBulletItem(
      goal.name,
      goal.value,
      target: goal.target,
      max: (goal.target * 1.15).rounded(),
      ranges: [goal.target * elapsed * LiteGoal.slack, goal.target * elapsed]
    )
  }

  private func row(_ goal: LiteGoal) -> some View {
    HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      Initials(name: goal.owner)
      VStack(alignment: .leading, spacing: 2) {
        Text(goal.name).fontWeight(.medium)
        Text(goal.owner).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
        Text(content.next(goal.next)).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
          .fixedSize(horizontal: false, vertical: true)
      }
      Spacer(minLength: 0)
      switch goal.state(elapsed: elapsed) {
      case .onTrack: StatusPill(text: content.onTrack, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
      case .atRisk: StatusPill(text: content.atRisk, color: LiteTokens.Color.warning, background: LiteTokens.Color.warningSubtle)
      case .behind: StatusPill(text: content.behind, color: LiteTokens.Color.danger, background: LiteTokens.Color.dangerSubtle)
      }
    }
    .accessibilityElement(children: .combine)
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

/// A box with a title.
private struct Panel<Content: View>: View {
  let title: String
  @ViewBuilder let content: Content

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(title).font(.headline).accessibilityAddTraits(.isHeader)
      content
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .outlined()
  }
}

/// Parts next to each other in a wide window or on iPad, below each other on iPhone.
private struct SideBySide<Content: View>: View {
  let isWide: Bool
  @ViewBuilder let content: Content

  var body: some View {
    let layout =
      isWide
      ? AnyLayout(HStackLayout(alignment: .top, spacing: LiteTokens.Space.s6))
      : AnyLayout(VStackLayout(alignment: .leading, spacing: LiteTokens.Space.s4))
    layout { content }
  }
}

/// The first letters of a name in a circle. They only repeat the name, so VoiceOver skips them.
private struct Initials: View {
  let name: String
  var size = LiteTokens.Space.s8

  var body: some View {
    Text(name.split(separator: " ").prefix(2).compactMap(\.first).map(String.init).joined())
      .font(size > LiteTokens.Space.s10 ? .title2.weight(.medium) : .footnote.weight(.semibold))
      .foregroundStyle(LiteTokens.Color.link)
      .frame(width: size, height: size)
      .background(LiteTokens.Color.primarySubtle, in: Circle())
      .accessibilityHidden(true)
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
