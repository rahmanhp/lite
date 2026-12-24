import LiteDS
import LiteDSComponents
import SwiftUI

private let sources = [
  LiteSource("Kyoto travel guide", url: URL(string: "https://www.example.com/kyoto")),
  LiteSource("Temples by season", url: URL(string: "https://example.org/temples")),
  LiteSource("brief.pdf", address: "brief.pdf, page 4"),
]

struct ChatMessagesGallery: View {
  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
      LiteMessage("Can you plan three days in Kyoto?", from: .user)
      LiteMessage("Sure. Start in Higashiyama, then spend a day in Arashiyama and one around the station.") {
        LiteBranchSwitcher(index: .constant(1), count: 3)
        LiteMessageActions("Sure", rating: .constant(.good)) {}
      }
      LiteMessage("Which of them is best for", status: .writing)
      LiteMessage("Here is the first part", status: .error, error: "The connection was lost.", onRetry: {})
      LiteTypingIndicator()
      LiteSources(sources)
      HStack { ForEach(sources.indices, id: \.self) { LiteSourceMark(sources[$0], number: $0 + 1) } }
      LiteSourceList(sources)
    }
    .padding(LiteTokens.Space.s4)
  }
}

struct ChatWorkGallery: View {
  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      LiteReasoning(.thinking) {}
      LiteReasoning(.done, seconds: 8, initiallyOpen: true) {
        Text("Compare the opening hours of the temples.")
        Text("Group the places that are close to each other.")
      }
      LiteToolCall("Search files", details: "Looking for “Kyoto”")
      LiteToolCall("Search files", status: .done, details: "3 files", input: "{ \"query\": \"Kyoto\" }", initiallyOpen: true)
      LiteToolCall("Send email", status: .error, details: "No access to the mailbox", onRetry: {})
    }
    .padding(LiteTokens.Space.s4)
  }
}

struct ChatQuestionsGallery: View {
  var body: some View {
    VStack(spacing: LiteTokens.Space.s3) {
      LiteApproval("Send this email?", details: "To 3 people. This can’t be undone.", onAllow: { _ in }, onDeny: {})
      LiteApproval("Send this email?", status: .approved, result: "Allowed once, at 9:41", onAllow: { _ in }, onDeny: {})
      LiteClarifyingQuestion("How do you want to travel?", answers: ["By train", "By car"], onSend: { _ in }, onSkip: {})
      LiteClarifyingQuestion("How long?", answers: ["3 days", "5 days"], answered: ["3 days"], onSend: { _ in })
    }
    .padding(LiteTokens.Space.s4)
  }
}

struct ChatInputGallery: View {
  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      LiteSuggestions(["Plan a trip", "Write an email", "Explain this code", "Summarize"]) { _ in }
      LiteSuggestions(["Plan a trip", "Write an email"], layout: .list) { _ in }
      LiteAttachment("A very long name of a quarterly report.pdf", size: 2_400_000, onRemove: {})
      LiteAttachment("photo.jpg", status: .uploading(0.4), onRemove: {})
      LiteAttachment("notes.docx", status: .error(), onRetry: {}, onRemove: {})
      LiteContextMeter(used: 170_000, total: 200_000, variant: .bar)
      LitePromptInput(text: .constant(""), onSend: {}, onAdd: {}, tools: {
        LiteModelPicker([LiteModel(id: "fast", name: "Fast", details: "Quick answers")], selection: .constant("fast"))
        LiteContextMeter(used: 64_000, total: 200_000)
      })
      LitePromptInput(
        text: .constant("Make it shorter"),
        isWriting: true,
        message: "You can send this when the reply is done.",
        onSend: {},
        onAdd: {},
        files: { LiteAttachment("brief.pdf", size: 120_000, onRemove: {}) }
      )
    }
    .padding(LiteTokens.Space.s4)
  }
}

struct ChatConversationGallery: View {
  private struct Message: Identifiable {
    let id: Int
    let text: String
    var isMine: Bool { id % 2 == 0 }
  }

  private let messages = [
    Message(id: 0, text: "Where should I go in Japan?"),
    Message(id: 1, text: String(repeating: "Kyoto is a good start for a first trip. ", count: 30)),
    Message(id: 2, text: "Plan three days in Kyoto"),
    Message(id: 3, text: "Sure. Start in Higashiyama."),
  ]

  var body: some View {
    LiteConversation(messages, isQuestion: \.isMine) { LiteMessage($0.text, from: $0.isMine ? .user : .assistant) }
      .safeAreaInset(edge: .bottom) {
        LitePromptInput(text: .constant(""), onSend: {}, onAdd: {}).padding(LiteTokens.Space.s4).background(LiteTokens.Color.bg)
      }
  }
}

struct ChatListGallery: View {
  private var conversations: [LiteConversationItem] {
    let titles = ["Three days in Kyoto", "A very long title about the numbers of the last quarter", "Dinner ideas", "Old plans"]
    return titles.enumerated().map { index, title in
      LiteConversationItem(id: title, title: title, date: Date(timeIntervalSinceNow: -Double(index * index) * 4 * 86_400))
    }
  }

  var body: some View {
    LiteConversationList(conversations, selection: .constant("Three days in Kyoto"), onNew: {}) { _ in Button("Rename") {} }
  }
}
