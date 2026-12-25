import LiteDS
import LiteDSComponents
import SwiftUI

/// Something the assistant remembers, in ``LiteAssistantMemoryBlock``.
public struct LiteMemory: Identifiable, Equatable {
  public var id: String
  public var text: String
  public var from: String

  public init(id: String = UUID().uuidString, text: String, from: String) {
    self.id = id
    self.text = text
    self.from = from
  }

  /// Memories to look at. They are an example: replace them with your own.
  public static let examples = [
    LiteMemory(
      id: "1",
      text: "Writes in Bahasa Indonesia with the team, in English for the site.",
      from: "From “Launch week plan”"
    ),
    LiteMemory(id: "2", text: "Prefers short answers with the conclusion first.", from: "From “Survey questions”"),
    LiteMemory(id: "3", text: "Works on the Lite design system.", from: "Added by you"),
  ]
}

/// The words of ``LiteAssistantMemoryBlock``. The defaults are an example: replace them with your own.
public struct LiteAssistantMemoryContent {
  public var title = "Memory"
  public var use = "Use memory"
  public var useDetails = "Turn it off to start every chat fresh. Nothing is deleted."
  public var list = "What it remembers"
  public var forget: (_ text: String) -> String = { "Forget: \($0)" }
  public var forgotten = "Memory removed."
  public var undo = "Undo"
  public var empty = "Nothing remembered yet."
  public var field = "Something to remember"
  public var add = "Add"
  public var addedByYou = "Added by you"

  public init() {}
}

/// Everything the assistant remembers, in plain sentences: read it, remove one with Undo, add one, or turn it all off.
public struct LiteAssistantMemoryBlock: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var draft = ""
  /// The memory that was removed last, and where it was.
  @State private var removed: (memory: LiteMemory, index: Int)?
  @Binding var isOn: Bool
  @Binding var memories: [LiteMemory]
  let content: LiteAssistantMemoryContent

  public init(
    isOn: Binding<Bool>,
    memories: Binding<[LiteMemory]>,
    content: LiteAssistantMemoryContent = LiteAssistantMemoryContent()
  ) {
    _isOn = isOn
    _memories = memories
    self.content = content
  }

  public var body: some View {
    Form {
      LiteSection(footer: content.useDetails) {
        Toggle(content.use, isOn: $isOn).toggleStyle(.lite)
      }
      LiteSection(content.list) {
        if memories.isEmpty { Text(content.empty).foregroundStyle(LiteTokens.Color.fgMuted) }
        ForEach(memories) { memory in
          HStack(spacing: LiteTokens.Space.s2) {
            RowText(title: memory.text, details: memory.from)
            Button {
              forget(memory)
            } label: {
              Label(content.forget(memory.text), systemImage: "trash")
            }
            .buttonStyle(.liteIcon)
          }
        }
        HStack {
          TextField(content.field, text: $draft, prompt: Text(content.field).foregroundColor(LiteTokens.Color.fgSubtle))
            .labelsHidden()
            .onSubmit(add)
          Button(content.add, action: add)
            .buttonStyle(.lite(fillsWidth ? .plain : .bordered))
            .disabled(draft.allSatisfy(\.isWhitespace))
        }
      }
    }
    .settingsForm(content.title)
    .safeAreaInset(edge: .bottom) {
      if removed != nil { undoBar.transition(.move(edge: .bottom).combined(with: .opacity)) }
    }
    .animation(reduceMotion ? nil : LiteTokens.Spring.snappy, value: memories)
  }

  private var undoBar: some View {
    HStack {
      Text(content.forgotten).foregroundStyle(LiteTokens.Color.fg)
      Spacer()
      Button(content.undo) {
        if let removed { memories.insert(removed.memory, at: min(removed.index, memories.count)) }
        removed = nil
      }
      .buttonStyle(.lite(.plain))
      .keyboardShortcut("z")
    }
    .padding(.horizontal, LiteTokens.Space.s4)
    .padding(.vertical, LiteTokens.Space.s2)
    .background(LiteTokens.Color.bg)
    .overlay(alignment: .top) { Divider().overlay(LiteTokens.Color.line) }
  }

  private func forget(_ memory: LiteMemory) {
    guard let index = memories.firstIndex(of: memory) else { return }
    removed = (memory, index)
    memories.remove(at: index)
  }

  private func add() {
    let text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !text.isEmpty else { return }
    memories.append(LiteMemory(text: text, from: content.addedByYou))
    draft = ""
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
