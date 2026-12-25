#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// A step people can change in ``LiteWorkflowBuilderBlock``.
public struct LiteWorkflowItem: Identifiable, Hashable, Sendable {
  public enum Kind: CaseIterable, Hashable, Sendable {
    case start, model, tool, mail
  }

  public var id: String
  public var kind: Kind
  public var title: String
  public var does: String

  public init(id: String, kind: Kind, title: String, does: String = "") {
    self.id = id
    self.kind = kind
    self.title = title
    self.does = does
  }

  /// A workflow to start with. It is an example: replace it with your own.
  public static let examples = [
    LiteWorkflowItem(id: "form", kind: .start, title: "New request", does: "Runs when someone sends the form."),
    LiteWorkflowItem(id: "sort", kind: .model, title: "Sort it", does: "Decide if this is a question or a bug."),
    LiteWorkflowItem(id: "ticket", kind: .tool, title: "Make a ticket", does: "Add it to the list of the support team."),
    LiteWorkflowItem(id: "send", kind: .mail, title: "Send answer", does: "Email the person who asked."),
  ]
}

/// The words of ``LiteWorkflowBuilderBlock``. The defaults are an example: replace them with your own.
public struct LiteWorkflowBuilderContent {
  public var title = "Answer New Requests"
  public var test = "Test"
  public var testing = "Testing"
  public var add = "Add Step"
  public var kinds: [LiteWorkflowItem.Kind: String] = [
    .start: "Start", .model: "Ask the Assistant", .tool: "Use a Tool", .mail: "Send an Email",
  ]
  public var fresh = "New step"
  public var name = "Name"
  public var does = "What it does"
  public var remove = "Remove Step"
  public var first = "The start of a workflow cannot be removed."
  public var empty = "Pick a step to change it."

  public init() {}
}

/// An automation as a drawing: pick a step to change it, add one after it, and test the whole way before turning it on.
public struct LiteWorkflowBuilderBlock: View {
  @FocusState private var isNaming: Bool

  private var isTesting: Bool { testing.map { $0 < steps.count } ?? false }
  @Binding var steps: [LiteWorkflowItem]
  @State private var selection: String?
  let testing: Int?
  let content: LiteWorkflowBuilderContent
  let onTest: () -> Void

  /// - Parameters:
  ///   - steps: what the workflow does, in order. The block writes to it.
  ///   - testing: the index of the step the test is at, or the number of steps once it went through.
  public init(
    steps: Binding<[LiteWorkflowItem]>,
    testing: Int? = nil,
    selection: String? = nil,
    content: LiteWorkflowBuilderContent = LiteWorkflowBuilderContent(),
    onTest: @escaping () -> Void
  ) {
    _steps = steps
    self.testing = testing
    _selection = State(initialValue: selection)
    self.content = content
    self.onTest = onTest
  }

  /// A new step comes after the chosen one, or at the end.
  static func adding(_ step: LiteWorkflowItem, after id: String?, to steps: [LiteWorkflowItem]) -> [LiteWorkflowItem] {
    var steps = steps
    let index = steps.firstIndex { $0.id == id } ?? steps.count - 1
    steps.insert(step, at: index + 1)
    return steps
  }

  static func symbol(for kind: LiteWorkflowItem.Kind) -> String {
    switch kind {
    case .start: return "doc.text"
    case .model: return "sparkles"
    case .tool: return "wrench.and.screwdriver"
    case .mail: return "envelope"
    }
  }

  public var body: some View {
    HStack(spacing: 0) {
      LiteWorkflowCanvas(drawn, links: links, selection: selection, onSelect: { selection = $0 })
        // A new number of steps is shown from the start again.
        .id(steps.count)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
      Divider().overlay(LiteTokens.Color.line)
      ScrollView { details.padding(LiteTokens.Space.s4) }.frame(width: 240)
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
    .toolbar {
      ToolbarItemGroup(placement: .primaryAction) {
        Menu {
          ForEach([LiteWorkflowItem.Kind.model, .tool, .mail], id: \.self) { kind in
            Button { add(kind) } label: { Label(content.kinds[kind] ?? "", systemImage: Self.symbol(for: kind)) }
          }
        } label: {
          Label(content.add, systemImage: "plus")
        }
        .help(content.add)
        Button(action: onTest) { Label(isTesting ? content.testing : content.test, systemImage: "play") }
          .help(isTesting ? content.testing : content.test)
      }
    }
  }

  private var drawn: [LiteWorkflowStep] {
    // Without a test, nothing is done yet.
    let now = testing ?? -1
    return steps.enumerated().map { i, step in
      let status: LiteWorkStatus = i < now ? .done : i == now ? .running : .pending
      return LiteWorkflowStep(
        id: step.id,
        title: step.title.isEmpty ? content.fresh : step.title,
        details: content.kinds[step.kind],
        status: status,
        systemImage: Self.symbol(for: step.kind)
      )
    }
  }

  private var links: [LiteWorkflowLink] {
    zip(steps, steps.dropFirst()).map { LiteWorkflowLink(from: $0.id, to: $1.id) }
  }

  @ViewBuilder private var details: some View {
    if let index = steps.firstIndex(where: { $0.id == selection }) {
      let step = steps[index]
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        Label(content.kinds[step.kind] ?? "", systemImage: Self.symbol(for: step.kind))
          .font(.callout.weight(.medium))
          .foregroundStyle(LiteTokens.Color.fgMuted)
        field(content.name) {
          TextField(content.name, text: change(step.id, \.title), prompt: Text(content.fresh)).focused($isNaming)
        }
        field(content.does) {
          TextField(content.does, text: change(step.id, \.does), prompt: Text(""), axis: .vertical).lineLimit(3...6)
            .padding(.vertical, LiteTokens.Space.s1)
        }
        if step.kind == .start {
          Text(content.first).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        } else {
          Button(content.remove, role: .destructive) {
            selection = steps[max(0, index - 1)].id
            steps.removeAll { $0.id == step.id }
          }
          .buttonStyle(.lite(.bordered))
          .disabled(isTesting)
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    } else {
      Text(content.empty).foregroundStyle(LiteTokens.Color.fgMuted).frame(maxWidth: .infinity, alignment: .leading)
    }
  }

  private func field<Field: View>(_ title: String, @ViewBuilder _ field: () -> Field) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Text(title).font(.callout.weight(.medium)).accessibilityHidden(true)
      field().labelsHidden().liteTextField()
    }
  }

  private func change(_ id: String, _ value: WritableKeyPath<LiteWorkflowItem, String>) -> Binding<String> {
    Binding {
      steps.first { $0.id == id }?[keyPath: value] ?? ""
    } set: { text in
      guard let index = steps.firstIndex(where: { $0.id == id }) else { return }
      steps[index][keyPath: value] = text
    }
  }

  private func add(_ kind: LiteWorkflowItem.Kind) {
    guard !isTesting else { return }
    let step = LiteWorkflowItem(id: UUID().uuidString, kind: kind, title: "")
    steps = Self.adding(step, after: selection, to: steps)
    selection = step.id
    // A new step is named first.
    isNaming = true
  }
}
#endif
