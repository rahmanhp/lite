import LiteDS
import LiteDSComponents
import SwiftUI

/// A quick action in ``LiteAssistantHomeBlock``: `prompt` fills the field, so people can finish it.
public struct LiteQuickPrompt {
  public var label: String
  public var prompt: String

  public init(_ label: String, prompt: String) {
    self.label = label
    self.prompt = prompt
  }
}

/// An earlier chat in ``LiteAssistantHomeBlock``.
public struct LiteRecentChat: Identifiable {
  public var id: String
  public var title: String
  public var details: String
  public var time: String

  public init(id: String, title: String, details: String, time: String) {
    self.id = id
    self.title = title
    self.details = details
    self.time = time
  }
}

/// The words of ``LiteAssistantHomeBlock``. The defaults are an example: replace them with your own.
public struct LiteAssistantHomeContent {
  public var heading = "Good morning, Ana"
  public var lead = "Ask a question, or pick up where you left off."
  public var prompts = [
    LiteQuickPrompt("Summarize a file", prompt: "Summarize this file in five points: "),
    LiteQuickPrompt("Draft an email", prompt: "Draft a short email to "),
    LiteQuickPrompt("Plan my week", prompt: "Plan my week around these goals: "),
    LiteQuickPrompt("Explain a number", prompt: "Explain why this number changed: "),
  ]
  public var recent = "Recent"
  public var all = "See all"
  public var chats = [
    LiteRecentChat(id: "launch", title: "Launch week plan", details: "Post one picture and one line on Monday.", time: "9:12"),
    LiteRecentChat(
      id: "names",
      title: "Names for the new plan",
      details: "Team is the clearest of the three.",
      time: "Yesterday"
    ),
    LiteRecentChat(id: "survey", title: "Survey questions", details: "Ask one thing: what made you decide today?", time: "Sunday"),
  ]

  public init() {
    #if os(macOS)
    all = "See All"
    #endif
  }
}

/// Where a chat starts: the field, quick actions that fill it, and the last conversations.
public struct LiteAssistantHomeBlock: View {
  @State private var draft = ""
  @FocusState private var isWriting: Bool
  let content: LiteAssistantHomeContent
  let onSend: (_ text: String) -> Void
  let onAdd: (() -> Void)?
  let onOpenChat: (_ chatID: String) -> Void
  let onSeeAll: () -> Void

  /// - Parameter onAdd: opens the file picker; leave it out when the assistant can't read files.
  public init(
    content: LiteAssistantHomeContent = LiteAssistantHomeContent(),
    onSend: @escaping (_ text: String) -> Void,
    onAdd: (() -> Void)? = nil,
    onOpenChat: @escaping (_ chatID: String) -> Void,
    onSeeAll: @escaping () -> Void
  ) {
    self.content = content
    self.onSend = onSend
    self.onAdd = onAdd
    self.onOpenChat = onOpenChat
    self.onSeeAll = onSeeAll
  }

  public var body: some View {
    ScrollView {
      VStack(spacing: LiteTokens.Space.s5) {
        VStack(spacing: LiteTokens.Space.s1) {
          Text(content.heading)
            .font(.title.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.fg)
            .accessibilityAddTraits(.isHeader)
          Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        .multilineTextAlignment(.center)
        .padding(.top, LiteTokens.Space.s8)
        LitePromptInput(
          text: $draft,
          onSend: {
            onSend(draft.trimmingCharacters(in: .whitespacesAndNewlines))
            draft = ""
          },
          onAdd: onAdd
        )
        .focused($isWriting)
        LiteSuggestions(content.prompts.map(\.label)) { label in
          draft = content.prompts.first { $0.label == label }?.prompt ?? label
          isWriting = true
        }
        recent.padding(.top, LiteTokens.Space.s4)
      }
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 560)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
  }

  private var recent: some View {
    VStack(alignment: .leading, spacing: 0) {
      HStack {
        Text(content.recent).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Spacer()
        Button(content.all, action: onSeeAll).buttonStyle(.lite(.plain))
      }
      ForEach(content.chats) { chat in
        Button {
          onOpenChat(chat.id)
        } label: {
          HStack(alignment: .firstTextBaseline, spacing: LiteTokens.Space.s3) {
            RowText(title: chat.title, details: chat.details).lineLimit(1)
            Text(chat.time).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          .padding(.vertical, LiteTokens.Space.s2)
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        Divider().overlay(LiteTokens.Color.line)
      }
    }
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
