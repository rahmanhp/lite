#if os(iOS)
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
  public var search = "Search help"
  public var questions = [
    LiteQuestion("How do I invite my team?", answer: "Open a project, choose Share, and enter their email."),
    LiteQuestion("Can I use Lite offline?", answer: "Yes. Changes sync when you are back online."),
    LiteQuestion("How do I change my plan?", answer: "Go to Settings, then Account, then Plan."),
    LiteQuestion("Where is my data stored?", answer: "On our servers, encrypted. You can export it at any time."),
  ]
  public var noResults = "Nothing found. Try other words, or contact us."
  public var more = "Still need help?"
  public var contact = "Contact support"

  public init() {}
}

/// Common questions people can search and open, and a way to reach a person at the end.
public struct LiteHelpBlock: View {
  @State private var query = ""
  let content: LiteHelpContent
  let onContact: () -> Void

  public init(content: LiteHelpContent = LiteHelpContent(), onContact: @escaping () -> Void) {
    self.content = content
    self.onContact = onContact
  }

  private var found: [LiteQuestion] {
    content.questions.filter {
      query.isEmpty || $0.question.localizedStandardContains(query) || $0.answer.localizedStandardContains(query)
    }
  }

  public var body: some View {
    List {
      LiteSection {
        ForEach(found) { item in
          DisclosureGroup {
            Text(item.answer).foregroundStyle(LiteTokens.Color.fgMuted)
          } label: {
            Text(item.question).foregroundStyle(LiteTokens.Color.fg)
          }
        }
        if found.isEmpty {
          Text(content.noResults).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
      LiteSection {
        VStack(spacing: LiteTokens.Space.s3) {
          Text(content.more).font(.headline).foregroundStyle(LiteTokens.Color.fg)
          Button(content.contact, action: onContact).buttonStyle(.lite(.tinted))
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, LiteTokens.Space.s2)
      }
    }
    .liteList(.insetGrouped)
    .liteNavigationBar(content.title)
    .liteSearchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: content.search)
  }
}
#endif
