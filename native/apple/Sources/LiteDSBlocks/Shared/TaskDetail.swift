import LiteDS
import LiteDSComponents
import SwiftUI

/// One step of a task.
public struct LiteTaskStep: Identifiable, Hashable, Sendable {
  public var id: String
  public var title: String
  public var isDone: Bool

  public init(id: String, title: String, isDone: Bool = false) {
    self.id = id
    self.title = title
    self.isDone = isDone
  }
}

/// The task in ``LiteTaskDetailBlock``.
public struct LiteTaskDetails: Sendable {
  public var title: String
  /// a place in the states of ``LiteTaskDetailContent``.
  public var state: Int
  public var steps: [LiteTaskStep]
  public var people: [LitePerson]
  public var due: Date?
  public var labels: [String]

  public init(title: String, state: Int, steps: [LiteTaskStep], people: [LitePerson], due: Date?, labels: [String]) {
    self.title = title
    self.state = state
    self.steps = steps
    self.people = people
    self.due = due
    self.labels = labels
  }

  /// The example task.
  public static var example: LiteTaskDetails {
    LiteTaskDetails(
      title: "Menu for small phones",
      state: 1,
      steps: [
        LiteTaskStep(id: "scroll", title: "Let the menu scroll", isDone: true),
        LiteTaskStep(id: "button", title: "Keep the button at the bottom", isDone: true),
        LiteTaskStep(id: "test", title: "Try it on three real phones"),
      ],
      people: [LiteTaskDetailContent().team[1]],
      due: Calendar.current.date(from: DateComponents(year: 2027, month: 1, day: 6)),
      labels: ["Code", "Phone"]
    )
  }
}

/// The words of ``LiteTaskDetailBlock``. The defaults are an example: replace them with your own.
public struct LiteTaskDetailContent {
  public var project = "Website refresh"
  public var name = "Task name"
  public var text = "The last item is cut off below 360 pixels. Let the menu scroll, and keep the sign-up button in view."
  public var done = "Mark as done"
  public var open = "Open again"
  public var steps = "Steps"
  public var count: (_ done: Int, _ total: Int) -> String = { "\($0) of \($1)" }
  public var state = "State"
  public var states = ["To do", "In progress", "Review", "Done"]
  public var people = "People"
  public var team = [
    LitePerson(id: "dina", name: "Dina Kusuma", details: "Design"),
    LitePerson(id: "bima", name: "Bima Surya", details: "Engineering"),
    LitePerson(id: "nadia", name: "Nadia Lestari", details: "Marketing"),
  ]
  public var due = "Due"
  public var addDate = "Add a date"
  public var noDate = "Remove the date"
  public var labels = "Labels"
  public var talk = "Comments"

  public init() {
    #if os(macOS)
    project = "Website Refresh"
    done = "Mark as Done"
    open = "Open Again"
    addDate = "Add a Date"
    #endif
  }
}

/// One task in full: a name to edit in place, steps, the talk about it, and the facts on the side.
public struct LiteTaskDetailBlock: View {
  @Binding var task: LiteTaskDetails
  let comments: [LiteComment]
  let me: LitePerson
  let commentActions: LiteCommentActions
  let content: LiteTaskDetailContent

  /// - Parameters:
  ///   - task: start with ``LiteTaskDetails/example``. The last state means that it is done.
  ///   - comments: the talk, oldest first.
  ///   - me: the person who looks.
  ///   - commentActions: what people can do with the talk.
  public init(
    task: Binding<LiteTaskDetails>,
    comments: [LiteComment],
    me: LitePerson,
    commentActions: LiteCommentActions,
    content: LiteTaskDetailContent = LiteTaskDetailContent()
  ) {
    _task = task
    self.comments = comments
    self.me = me
    self.commentActions = commentActions
    self.content = content
  }

  private var isDone: Bool { task.state == content.states.count - 1 }

  public var body: some View {
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        SideBySide(isWide: isWide) {
          VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
            main
            if !isWide { facts }
            Divider().overlay(LiteTokens.Color.line)
            Text(content.talk).font(.headline).accessibilityAddTraits(.isHeader)
            LiteCommentThread(comments, me: me, actions: commentActions)
          }
          .frame(maxWidth: .infinity, alignment: .leading)
          if isWide { facts.frame(width: 240) }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.project)
  }

  private var main: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      LiteInlineEdit(content.name, text: task.title, isRequired: true, font: .title2.weight(.semibold)) { title in
        task.title = title
        return true
      }
      Text(content.text)
      Button {
        task.state = isDone ? 1 : content.states.count - 1
      } label: {
        Label(isDone ? content.open : content.done, systemImage: "checkmark.circle").frame(maxWidth: fillsWidth ? .infinity : nil)
      }
      .buttonStyle(.lite(isDone ? .tinted : .filled))
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        HStack {
          Text(content.steps).font(.headline).accessibilityAddTraits(.isHeader)
          Spacer()
          Text(content.count(task.steps.filter(\.isDone).count, task.steps.count))
            .font(.callout.monospacedDigit())
            .foregroundStyle(LiteTokens.Color.fgMuted)
        }
        ForEach($task.steps) { $step in
          StepRow(step: $step)
        }
      }
    }
  }

  private var facts: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      VStack(alignment: .leading, spacing: 6) {
        Text(content.state).font(.callout.weight(.medium)).accessibilityHidden(true)
        Picker(content.state, selection: $task.state) {
          ForEach(content.states.indices, id: \.self) { Text(content.states[$0]).tag($0) }
        }
        .labelsHidden()
        .litePicker(.menu)
        .fixedSize()
      }
      LitePeoplePicker(content.people, people: content.team, selection: $task.people)
      VStack(alignment: .leading, spacing: 6) {
        Text(content.due).font(.callout.weight(.medium)).accessibilityHidden(true)
        due
      }
      LiteTagInput(content.labels, tags: $task.labels)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }

  @ViewBuilder
  private var due: some View {
    if let day = task.due {
      HStack(spacing: LiteTokens.Space.s2) {
        DatePicker(content.due, selection: Binding(get: { day }, set: { task.due = $0 }), displayedComponents: .date)
          .labelsHidden()
          .liteDatePicker()
        Button {
          task.due = nil
        } label: {
          Label(content.noDate, systemImage: "xmark").labelStyle(.iconOnly)
        }
        .buttonStyle(.lite(.plain))
      }
    } else {
      Button(content.addDate) { task.due = Date() }.buttonStyle(.lite(.bordered))
    }
  }
}

/// A step to tick off. The whole row is the button.
private struct StepRow: View {
  @Binding var step: LiteTaskStep

  var body: some View {
    Button {
      step.isDone.toggle()
    } label: {
      HStack(spacing: LiteTokens.Space.s3) {
        Image(systemName: step.isDone ? "checkmark.circle.fill" : "circle")
          .font(.title3)
          .foregroundStyle(step.isDone ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
          .accessibilityHidden(true)
        Text(step.title)
          .strikethrough(step.isDone)
          .foregroundStyle(step.isDone ? LiteTokens.Color.fgMuted : LiteTokens.Color.fg)
      }
      .frame(maxWidth: .infinity, minHeight: LiteTokens.Platform.sizeTarget, alignment: .leading)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(step.isDone ? .isSelected : [])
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

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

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
