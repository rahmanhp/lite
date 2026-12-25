import LiteDS
import LiteDSComponents
import SwiftUI

/// Something the agent of ``LiteAgentSetupBlock`` may use.
public struct LiteAgentTool: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  public var isOn: Bool

  public init(id: String, name: String, details: String, isOn: Bool = false) {
    self.id = id
    self.name = name
    self.details = details
    self.isOn = isOn
  }
}

/// What people filled in on ``LiteAgentSetupBlock``. `model` is a place in the list of models.
public struct LiteAgentDraft: Equatable {
  public var name: String
  public var task: String
  public var model: Int
  public var toolIDs: Set<String>
  public var steps: Int
  public var budget: Double
  public var approverIDs: [String]

  public init(
    name: String,
    task: String,
    model: Int,
    toolIDs: Set<String>,
    steps: Int,
    budget: Double,
    approverIDs: [String]
  ) {
    self.name = name
    self.task = task
    self.model = model
    self.toolIDs = toolIDs
    self.steps = steps
    self.budget = budget
    self.approverIDs = approverIDs
  }
}

/// The words of ``LiteAgentSetupBlock``. The defaults are an example: replace them with your own.
public struct LiteAgentSetupContent {
  public var title = "New agent"
  public var job = "Job"
  public var jobLead = "Say what it is for, what it may do and when it has to ask."
  public var name = "Name"
  public var nameValue = "Inbox helper"
  public var task = "What should it do?"
  public var taskValue = "Read new mail every morning. Sort it by customer, and draft an answer to simple questions."
  public var model = "Model"
  public var models = ["Fast, for simple work", "Deep, thinks longer"]
  public var tools = "Tools"
  public var toolsLead = "It can only use what you turn on."
  public var toolList = [
    LiteAgentTool(id: "mail", name: "Mail", details: "Read messages and write drafts", isOn: true),
    LiteAgentTool(id: "calendar", name: "Calendar", details: "See when you are free", isOn: true),
    LiteAgentTool(id: "send", name: "Send mail", details: "Answer without asking you"),
  ]
  public var limits = "Limits"
  public var limitsLead = "It stops and asks when it reaches one."
  public var steps = "Steps in one run"
  public var budget = "Budget for a month"
  public var currency = "USD"
  public var approvers = "Who can say yes"
  public var approversHint = "They get a message when the agent needs an answer."
  public var people = [
    LitePerson(id: "ana", name: "Ana Putri", details: "Design"),
    LitePerson(id: "bima", name: "Bima Surya", details: "Finance"),
    LitePerson(id: "dina", name: "Dina Kusuma", details: "Support"),
  ]
  public var test = "Try it first"
  public var create = "Create agent"

  public init() {
    #if os(macOS)
    title = "New Agent"
    test = "Try It First"
    create = "Create Agent"
    #endif
  }
}

/// A new agent in three parts: its job, the tools it may use, and the limits where it stops and asks a person.
public struct LiteAgentSetupBlock: View {
  @State private var draft: LiteAgentDraft
  @State private var budget: Double?
  @State private var approvers: [LitePerson]
  let content: LiteAgentSetupContent
  let onTest: (_ draft: LiteAgentDraft) -> Void
  let onCreate: (_ draft: LiteAgentDraft) -> Void

  public init(
    content: LiteAgentSetupContent = LiteAgentSetupContent(),
    onTest: @escaping (_ draft: LiteAgentDraft) -> Void,
    onCreate: @escaping (_ draft: LiteAgentDraft) -> Void
  ) {
    self.content = content
    self.onTest = onTest
    self.onCreate = onCreate
    _draft = State(
      initialValue: LiteAgentDraft(
        name: content.nameValue,
        task: content.taskValue,
        model: 0,
        toolIDs: Set(content.toolList.filter(\.isOn).map(\.id)),
        steps: 20,
        budget: 25,
        approverIDs: []
      )
    )
    _budget = State(initialValue: 25)
    _approvers = State(initialValue: Array(content.people.prefix(1)))
  }

  private var isComplete: Bool {
    budget != nil && ![draft.name, draft.task].contains { $0.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
  }

  /// The draft with the values that have their own field.
  private var filled: LiteAgentDraft {
    var filled = draft
    filled.budget = budget ?? 0
    filled.approverIDs = approvers.map(\.id)
    return filled
  }

  public var body: some View {
    Form {
      LiteSection(content.job, footer: content.jobLead) {
        TextField(content.name, text: $draft.name)
        TextField(content.task, text: $draft.task, axis: .vertical).lineLimit(3...8)
        Picker(content.model, selection: $draft.model) {
          ForEach(content.models.indices, id: \.self) { Text(content.models[$0]).tag($0) }
        }
        .litePicker(.menu)
      }
      LiteSection(content.tools, footer: content.toolsLead) {
        ForEach(content.toolList) { tool in
          Toggle(isOn: isOn(tool.id)) { RowText(title: tool.name, details: tool.details) }.toggleStyle(.lite)
        }
      }
      LiteSection(content.limits, footer: content.limitsLead) {
        LiteStepperField(content.steps, value: $draft.steps, in: 1...100, step: 5)
        LiteCurrencyInput(content.budget, value: $budget, currency: content.currency, decimals: 0)
          .labelsHidden()
        LitePeoplePicker(content.approvers, people: content.people, selection: $approvers, supportingText: content.approversHint)
          .labelsHidden()
      }
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .settingsForm(content.title)
    .actionBar {
      Button(content.test) { onTest(filled) }.buttonStyle(.lite(.bordered, fullWidth: fillsWidth)).disabled(!isComplete)
      Button(content.create) { onCreate(filled) }.buttonStyle(.lite(.filled, fullWidth: fillsWidth)).disabled(!isComplete)
    }
  }

  private func isOn(_ id: String) -> Binding<Bool> {
    Binding {
      draft.toolIDs.contains(id)
    } set: { isOn in
      if isOn { draft.toolIDs.insert(id) } else { draft.toolIDs.remove(id) }
    }
  }
}

extension View {
  /// Groups of settings on the Lite background, with the title of the screen or window.
  fileprivate func settingsForm(_ title: String) -> some View {
    #if os(iOS)
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.surface)
      .liteNavigationBar(title, largeTitle: false)
    #else
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.bg).navigationTitle(title)
    #endif
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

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
  /// The main actions, always in view: at the bottom of an iPhone screen, or in a bar under the content of a window.
  fileprivate func actionBar<Actions: View>(@ViewBuilder _ actions: () -> Actions) -> some View {
    safeAreaInset(edge: .bottom, spacing: 0) {
      VStack(spacing: 0) {
        Divider().overlay(LiteTokens.Color.line)
        HStack(spacing: LiteTokens.Space.s2) {
          if !fillsWidth { Spacer(minLength: 0) }
          actions()
        }
        .padding(.horizontal, LiteTokens.Space.s4)
        .padding(.vertical, LiteTokens.Space.s3)
      }
      .background(LiteTokens.Color.bg)
    }
  }
}
