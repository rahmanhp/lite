import LiteDS
import LiteDSComponents
import SwiftUI

/// One row of ``LiteBulkEditBlock``.
public struct LiteBulkTask: Identifiable, Equatable, Sendable {
  public var id: String
  public var name: String
  public var team: String
  public var isDone: Bool

  public init(id: String, name: String, team: String, isDone: Bool = false) {
    self.id = id
    self.name = name
    self.team = team
    self.isDone = isDone
  }

  /// The example tasks.
  public static let examples = [
    LiteBulkTask(id: "copy", name: "Rewrite the pricing page", team: "Marketing"),
    LiteBulkTask(id: "logos", name: "Collect customer logos", team: "Marketing"),
    LiteBulkTask(id: "invoice", name: "Send December invoices", team: "Finance"),
    LiteBulkTask(id: "backup", name: "Test the backup", team: "Engineering", isDone: true),
    LiteBulkTask(id: "guide", name: "Update the welcome guide", team: "Support"),
  ]
}

/// The words of ``LiteBulkEditBlock``. The defaults are an example: replace them with your own.
public struct LiteBulkEditContent {
  public var title = "Tasks"
  public var all = "Select all"
  public var done = "Mark as done"
  public var archive = "Archive"
  public var remove = "Delete"
  public var undo = "Undo"
  public var empty = "Nothing left here."
  public var isDone = "Done"
  public var marked: (_ count: Int) -> String = { "\($0) marked as done" }
  public var archived: (_ count: Int) -> String = { "\($0) archived" }
  public var removed: (_ count: Int) -> String = { "\($0) deleted" }

  public init() {
    #if os(macOS)
    all = "Select All"
    done = "Mark as Done"
    #endif
  }
}

/// A list to clean up in one go: select rows, act on all of them from the bar, and undo when it was a mistake.
public struct LiteBulkEditBlock: View {
  /// What the last action did, and the tasks as they were before it.
  @State private var last: (text: String, before: [LiteBulkTask])?
  @Binding var tasks: [LiteBulkTask]
  @State private var selection: Set<String>
  let content: LiteBulkEditContent

  /// - Parameters:
  ///   - tasks: start with ``LiteBulkTask/examples``.
  ///   - selection: the ids that are selected first.
  public init(
    tasks: Binding<[LiteBulkTask]>,
    selection: Set<String> = [],
    content: LiteBulkEditContent = LiteBulkEditContent()
  ) {
    _tasks = tasks
    _selection = State(initialValue: selection)
    self.content = content
  }

  public var body: some View {
    ScrollView {
      LazyVStack(spacing: 0) {
        if tasks.isEmpty {
          Text(content.empty).foregroundStyle(LiteTokens.Color.fgMuted).padding(LiteTokens.Space.s10)
        } else {
          let isAll = selection.count == tasks.count
          SelectRow(isOn: isAll) {
            selection = isAll ? [] : Set(tasks.map(\.id))
          } label: {
            Text(content.all).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          Divider().overlay(LiteTokens.Color.line)
          ForEach(tasks) { task in
            SelectRow(isOn: selection.contains(task.id)) {
              if selection.contains(task.id) { selection.remove(task.id) } else { selection.insert(task.id) }
            } label: {
              RowText(title: task.name, details: task.team)
              if task.isDone {
                StatusPill(text: content.isDone, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
              }
            }
          }
        }
      }
      .padding(.bottom, LiteTokens.Space.s20)
      .frame(maxWidth: 720)
      .frame(maxWidth: .infinity)
    }
    .overlay(alignment: .bottom) {
      if let last, selection.isEmpty {
        UndoBar(text: last.text, button: content.undo) {
          tasks = last.before
          self.last = nil
        }
      }
      LiteActionBar(count: selection.count, actions: actions) { selection = [] }.padding(LiteTokens.Space.s4)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var actions: [LiteAction] {
    [
      LiteAction(content.done, systemImage: "checkmark.circle") {
        run(content.marked) { tasks in
          for index in tasks.indices where selection.contains(tasks[index].id) { tasks[index].isDone = true }
        }
      },
      LiteAction(content.archive, systemImage: "archivebox") {
        run(content.archived) { tasks in tasks.removeAll { selection.contains($0.id) } }
      },
      LiteAction(content.remove, systemImage: "trash", tone: .red) {
        run(content.removed) { tasks in tasks.removeAll { selection.contains($0.id) } }
      },
    ]
  }

  private func run(_ told: (_ count: Int) -> String, _ edit: (inout [LiteBulkTask]) -> Void) {
    last = (told(selection.count), tasks)
    edit(&tasks)
    selection = []
  }
}

/// The whole row is the checkbox, so it is easy to hit and VoiceOver reads it once.
private struct SelectRow<RowLabel: View>: View {
  let isOn: Bool
  let toggle: () -> Void
  @ViewBuilder let label: RowLabel

  #if os(iOS)
  private let shape = "circle"
  #else
  private let shape = "square"
  #endif

  var body: some View {
    Button(action: toggle) {
      HStack(spacing: LiteTokens.Space.s3) {
        Image(systemName: isOn ? "checkmark.\(shape).fill" : shape)
          .font(.title3)
          .foregroundStyle(isOn ? LiteTokens.Color.primary : LiteTokens.Color.fgMuted)
        label
        Spacer(minLength: 0)
      }
      .padding(.horizontal, LiteTokens.Space.s4)
      .padding(.vertical, LiteTokens.Space.s2)
      .frame(minHeight: 44)
      .background(isOn ? LiteTokens.Color.primarySubtle : LiteTokens.Color.bg)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityElement(children: .combine)
    .accessibilityAddTraits(isOn ? .isSelected : [])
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

/// Says what just happened, with a way back.
private struct UndoBar: View {
  let text: String
  let button: String
  let action: () -> Void

  var body: some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Text(text).accessibilityAddTraits(.updatesFrequently)
      Spacer()
      Button(button, action: action).buttonStyle(.lite(.plain))
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .padding(.leading, LiteTokens.Space.s4)
    .padding(.trailing, LiteTokens.Space.s2)
    .padding(.vertical, LiteTokens.Space.s1)
    .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .frame(maxWidth: 440)
    .padding(LiteTokens.Space.s4)
  }
}
