import LiteDS
import LiteDSComponents
import SwiftUI

/// One message of a ``LiteDirectChat``.
public struct LiteDirectMessage: Identifiable {
  public var id: String
  public var text: String
  public var time: String
  public var isMine: Bool

  public init(id: String, text: String, time: String, isMine: Bool = false) {
    self.id = id
    self.text = text
    self.time = time
    self.isMine = isMine
  }
}

/// A conversation with one person, in ``LiteDirectMessagesBlock``.
public struct LiteDirectChat: Identifiable {
  public var id: String
  public var name: String
  public var time: String
  public var messages: [LiteDirectMessage]
  public var isUnread: Bool

  public init(id: String, name: String, time: String, messages: [LiteDirectMessage], isUnread: Bool = false) {
    self.id = id
    self.name = name
    self.time = time
    self.messages = messages
    self.isUnread = isUnread
  }

  /// Conversations to look at. They are an example: replace them with your own.
  public static let examples = [
    LiteDirectChat(
      id: "dina",
      name: "Dina Kusuma",
      time: "9:12",
      messages: [
        LiteDirectMessage(id: "1", text: "The new header is live on the test site.", time: "9:10"),
        LiteDirectMessage(id: "2", text: "Can you check it on your phone?", time: "9:12"),
      ],
      isUnread: true
    ),
    LiteDirectChat(
      id: "bima",
      name: "Bima Surya",
      time: "Yesterday",
      messages: [
        LiteDirectMessage(id: "1", text: "Could you send me the numbers for the report?", time: "16:40", isMine: true),
        LiteDirectMessage(id: "2", text: "Sent. The totals are on the second page.", time: "16:52"),
      ]
    ),
    LiteDirectChat(
      id: "nadia",
      name: "Nadia Lestari",
      time: "Monday",
      messages: [
        LiteDirectMessage(id: "1", text: "Lunch on Thursday?", time: "11:03"),
        LiteDirectMessage(id: "2", text: "Yes, see you at 12.", time: "11:20", isMine: true),
      ]
    ),
  ]
}

/// The words of ``LiteDirectMessagesBlock``. The defaults are an example: replace them with your own.
public struct LiteDirectMessagesContent {
  public var title = "Messages"
  public var unread = "Unread"
  public var nothingOpen = "Choose a conversation to read it here."
  public var placeholder = "Write a message"
  public var send = "Send"

  public init() {}
}

/// Conversations between people: the list and the open chat side by side on iPad and Mac, one after the other on iPhone.
public struct LiteDirectMessagesBlock: View {
  @State private var openID: String?
  let chats: [LiteDirectChat]
  let content: LiteDirectMessagesContent
  let onOpen: (_ chatID: String) -> Void
  let onSend: (_ chatID: String, _ text: String) -> Void

  /// - Parameters:
  ///   - chats: the conversations; start with ``LiteDirectChat/examples``. Add what `onSend` sends to its messages.
  ///   - openID: the conversation that is open first.
  ///   - onOpen: a conversation was opened: mark it as read.
  public init(
    chats: [LiteDirectChat],
    openID: String? = nil,
    content: LiteDirectMessagesContent = LiteDirectMessagesContent(),
    onOpen: @escaping (_ chatID: String) -> Void,
    onSend: @escaping (_ chatID: String, _ text: String) -> Void
  ) {
    self.chats = chats
    _openID = State(initialValue: openID)
    self.content = content
    self.onOpen = onOpen
    self.onSend = onSend
  }

  public var body: some View {
    NavigationSplitView {
      List(chats, selection: $openID) { chat in
        NavigationLink(value: chat.id) { row(chat) }
      }
      .liteList(.sidebar)
      #if os(iOS)
      .liteNavigationBar(content.title)
      #else
      .navigationSplitViewColumnWidth(min: 200, ideal: 240)
      #endif
    } detail: {
      if let chat = chats.first(where: { $0.id == openID }) {
        // A chat keeps its own draft, so it starts anew when another one opens.
        OpenChat(chat: chat, content: content) { onSend(chat.id, $0) }.id(chat.id)
      } else {
        Text(content.nothingOpen)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .frame(maxWidth: .infinity, maxHeight: .infinity)
          .background(LiteTokens.Color.bg)
          .blockTitle(content.title)
      }
    }
    .navigationSplitViewStyle(.balanced)
    .onChange(of: openID) { id in
      if let id { onOpen(id) }
    }
  }

  private func row(_ chat: LiteDirectChat) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Initials(name: chat.name)
      VStack(alignment: .leading, spacing: 2) {
        HStack(alignment: .firstTextBaseline) {
          Text(chat.name).fontWeight(chat.isUnread ? .semibold : .regular).lineLimit(1)
          Spacer(minLength: LiteTokens.Space.s1)
          Text(chat.time).font(.caption).foregroundStyle(.secondary)
        }
        HStack {
          Text(chat.messages.last?.text ?? "")
            .font(.footnote.weight(chat.isUnread ? .semibold : .regular))
            .foregroundStyle(chat.isUnread ? .primary : .secondary)
            .lineLimit(1)
          if chat.isUnread {
            Spacer(minLength: 0)
            Circle()
              .fill(LiteTokens.Color.primary)
              .frame(width: LiteTokens.Space.s2, height: LiteTokens.Space.s2)
              .accessibilityLabel(content.unread)
          }
        }
      }
    }
    .padding(.vertical, LiteTokens.Space.s1)
    .accessibilityElement(children: .combine)
  }
}

private struct OpenChat: View {
  let chat: LiteDirectChat
  let content: LiteDirectMessagesContent
  let onSend: (_ text: String) -> Void
  @State private var draft = ""

  private var text: String { draft.trimmingCharacters(in: .whitespacesAndNewlines) }

  var body: some View {
    ScrollViewReader { scroll in
      ScrollView {
        LazyVStack(spacing: LiteTokens.Space.s3) {
          ForEach(chat.messages, content: bubble)
        }
        .padding(LiteTokens.Space.s4)
      }
      .onAppear { scroll.scrollTo(chat.messages.last?.id, anchor: .bottom) }
      .onChange(of: chat.messages.count) { _ in scroll.scrollTo(chat.messages.last?.id, anchor: .bottom) }
    }
    .safeAreaInset(edge: .bottom) { field }
    .background(LiteTokens.Color.bg)
    .blockTitle(chat.name)
  }

  private func bubble(_ message: LiteDirectMessage) -> some View {
    VStack(alignment: message.isMine ? .trailing : .leading, spacing: LiteTokens.Space.s1) {
      Text(message.text)
        .foregroundStyle(message.isMine ? LiteTokens.Color.primaryFg : LiteTokens.Color.fg)
        .textSelection(.enabled)
        .padding(.horizontal, LiteTokens.Space.s3)
        .padding(.vertical, LiteTokens.Space.s2)
        .background(
          message.isMine ? LiteTokens.Color.primary : LiteTokens.Color.muted,
          in: RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous)
        )
      Text(message.time).font(.caption).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .padding(message.isMine ? .leading : .trailing, LiteTokens.Space.s12)
    .frame(maxWidth: .infinity, alignment: message.isMine ? .trailing : .leading)
  }

  private var field: some View {
    HStack(spacing: LiteTokens.Space.s2) {
      TextField(content.placeholder, text: $draft).liteTextField().onSubmit(send)
      Button(action: send) {
        Label(content.send, systemImage: "arrow.up").labelStyle(.iconOnly)
      }
      .buttonStyle(.lite)
      .disabled(text.isEmpty)
      .help(content.send)
    }
    .padding(LiteTokens.Space.s3)
    .background(LiteTokens.Color.bg)
  }

  private func send() {
    guard !text.isEmpty else { return }
    onSend(text)
    draft = ""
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

/// The first letters of a name in a circle. They only repeat the name, so VoiceOver skips them.
private struct Initials: View {
  let name: String
  var size = LiteTokens.Space.s8

  var body: some View {
    Text(name.split(separator: " ").prefix(2).compactMap(\.first).map(String.init).joined())
      .font(size > LiteTokens.Space.s10 ? .title2.weight(.medium) : .footnote.weight(.semibold))
      .foregroundStyle(LiteTokens.Color.link)
      .frame(width: size, height: size)
      .background(LiteTokens.Color.primarySubtle, in: Circle())
      .accessibilityHidden(true)
  }
}
