#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One question of ``LiteHelpBlock``. Write it the way people ask it.
public struct LiteQuestion: Identifiable {
  public var question: String
  public var answer: String
  public var id: String { question }

  public init(_ question: String, answer: String) {
    self.question = question
    self.answer = answer
  }
}

/// The words of ``LiteHelpBlock``. The defaults are an example: replace them with your own.
public struct LiteHelpContent {
  public var title = "Help"
  public var heading = "Frequently asked questions"
  public var search = "Search Help"
  public var questions = [
    LiteQuestion("How do I invite my team?", answer: "Open a folder, choose Share, and enter their email."),
    LiteQuestion("Can I use Lite offline?", answer: "Yes. Changes sync when you are back online."),
    LiteQuestion("How do I change my plan?", answer: "Go to Settings, then Accounts, then Plan."),
  ]
  public var noResults = "Nothing found. Try other words, or contact us."
  public var more = "Still need help?"
  public var contact = "Contact Support"

  public init() {}
}

/// Common questions people can search and open, and a way to reach a person at the end.
public struct LiteHelpBlock: View {
  @State private var query = ""
  @State private var open: Set<String>
  let content: LiteHelpContent
  let onContact: () -> Void

  /// - Parameter open: the question that is open when the window opens.
  public init(open: String? = nil, content: LiteHelpContent = LiteHelpContent(), onContact: @escaping () -> Void) {
    _open = State(initialValue: open.map { [$0] } ?? [])
    self.content = content
    self.onContact = onContact
  }

  private var found: [LiteQuestion] {
    content.questions.filter {
      query.isEmpty || $0.question.localizedStandardContains(query) || $0.answer.localizedStandardContains(query)
    }
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      HStack {
        Text(content.heading).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Spacer()
        LiteSearchField(text: $query, prompt: content.search).frame(width: 180)
      }
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          ForEach(found) { item in
            DisclosureGroup(isExpanded: isOpen(item.id)) {
              Text(item.answer).foregroundStyle(LiteTokens.Color.fgMuted)
            } label: {
              Text(item.question).font(.headline)
            }
            .disclosureGroupStyle(.lite)
          }
          if found.isEmpty {
            Text(content.noResults).foregroundStyle(LiteTokens.Color.fgMuted)
          }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
      }
      HStack {
        Text(content.more).foregroundStyle(LiteTokens.Color.fgMuted)
        Button(content.contact, action: onContact).buttonStyle(.lite(.bordered))
      }
    }
    .padding(LiteTokens.Space.s6)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private func isOpen(_ id: String) -> Binding<Bool> {
    Binding(get: { open.contains(id) }, set: { if $0 { open.insert(id) } else { open.remove(id) } })
  }
}
#endif
