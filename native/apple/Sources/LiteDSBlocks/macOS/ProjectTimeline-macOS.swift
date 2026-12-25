#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteProjectTimelineBlock``. The defaults are an example: replace them with your own.
public struct LiteProjectTimelineContent {
  public var title = "Spring Campaign"
  public var lead = "Drag a bar to move it, or its end to give it more time."
  public var onTime = "It fits"
  public var onTimeText: (_ days: Int, _ goal: String) -> String = { days, goal in
    switch days {
    case 0: "The plan ends on the day you promised, \(goal)."
    case 1: "The plan ends 1 day before \(goal)."
    default: "The plan ends \(days) days before \(goal)."
    }
  }
  public var late = "This plan is late"
  public var lateText: (_ days: Int, _ goal: String) -> String = { days, goal in
    "The last task ends \(days == 1 ? "1 day" : "\(days) days") after \(goal)."
  }
  public var reset = "Undo Changes"

  public init() {}
}

/// The plan of a project over time. Moving a task tells at once if the promised date still holds.
public struct LiteProjectTimelineBlock: View {
  /// The plan as it was when the block came into view.
  @State private var saved: [LiteGanttTask]
  @Binding var tasks: [LiteGanttTask]
  let goal: Date
  let today: Date
  let content: LiteProjectTimelineContent

  /// - Parameters:
  ///   - tasks: start with ``LiteProjectTimelineBlock/exampleTasks``.
  ///   - goal: the promised date.
  public init(
    tasks: Binding<[LiteGanttTask]>,
    goal: Date,
    today: Date = Date(),
    content: LiteProjectTimelineContent = LiteProjectTimelineContent()
  ) {
    _tasks = tasks
    self.goal = goal
    self.today = today
    self.content = content
    _saved = State(initialValue: tasks.wrappedValue)
  }

  /// A day at the start of 2027, for the example.
  public static func exampleDay(_ month: Int, _ day: Int) -> Date {
    Calendar.current.date(from: DateComponents(year: 2027, month: month, day: day)) ?? Date()
  }

  /// The example plan. It goes with 26 February 2027 as the promised date.
  public static var exampleTasks: [LiteGanttTask] {
    let day = exampleDay
    return [
      .init(id: "talks", name: "Talk to customers", start: day(1, 4), end: day(1, 8), progress: 1, tone: .green),
      .init(id: "idea", name: "Agree on the idea", start: day(1, 11), end: day(1, 15), progress: 0.6, after: ["talks"]),
      .init(id: "texts", name: "Write the texts", start: day(1, 18), end: day(1, 29), after: ["idea"]),
      .init(id: "pictures", name: "Take the pictures", start: day(1, 25), end: day(2, 5), after: ["idea"]),
      .init(id: "page", name: "Build the page", start: day(2, 8), end: day(2, 19), after: ["texts", "pictures"]),
      .init(id: "start", name: "Start", start: day(2, 24), end: day(2, 24), after: ["page"], tone: .red, isMilestone: true),
    ]
  }

  /// How many days are left between the last task and the goal, less than 0 when the plan is late.
  static func spare(_ tasks: [LiteGanttTask], goal: Date) -> Int {
    let calendar = Calendar.current
    guard let end = tasks.map(\.end).max() else { return 0 }
    return calendar.dateComponents([.day], from: calendar.startOfDay(for: end), to: calendar.startOfDay(for: goal)).day ?? 0
  }

  public var body: some View {
    let spare = Self.spare(tasks, goal: goal)
    let day = goal.formatted(.dateTime.day().month(.wide))
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        HStack(alignment: .top) {
          VStack(alignment: .leading, spacing: 2) {
            Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
            Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          Spacer()
          if tasks != saved {
            Button(content.reset) { tasks = saved }.buttonStyle(.lite(.bordered))
          }
        }
        HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
          Image(systemName: spare < 0 ? "exclamationmark.triangle" : "checkmark.circle")
            .foregroundStyle(spare < 0 ? LiteTokens.Color.warning : LiteTokens.Color.success)
            .accessibilityHidden(true)
          VStack(alignment: .leading, spacing: 2) {
            Text(spare < 0 ? content.late : content.onTime).fontWeight(.medium)
            Text(spare < 0 ? content.lateText(-spare, day) : content.onTimeText(spare, day))
          }
          Spacer(minLength: 0)
        }
        .padding(LiteTokens.Space.s4)
        .background(
          spare < 0 ? LiteTokens.Color.warningSubtle : LiteTokens.Color.successSubtle,
          in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        )
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.updatesFrequently)
        LiteGantt(tasks, today: today) { task in
          if let at = tasks.firstIndex(where: { $0.id == task.id }) { tasks[at] = task }
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s5)
    }
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }
}
#endif
