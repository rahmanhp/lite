import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteChatAppBlock``. The defaults are an example: replace them with your own.
public struct LiteChatAppContent {
  public var conversations = "Conversations"
  public var untitled = "New chat"
  public var delete = "Delete"
  public var welcome = "What are we working on?"
  public var suggestions = ["Plan a launch week", "Rewrite a paragraph", "Compare two options"]
  public var models = [
    LiteModel(id: "fast", name: "Fast", details: "Quick answers for daily work"),
    LiteModel(id: "deep", name: "Deep", details: "Takes longer, thinks further"),
  ]
  public var done = "Done"

  public init() {
    #if os(macOS)
    untitled = "New Chat"
    #endif
  }
}

/// A whole chat app: earlier conversations, the open one, and the field to write in. The conversations stay in the sidebar on
/// iPad and Mac, and open as a sheet on iPhone.
public struct LiteChatAppBlock: View {
  #if os(iOS)
  @Environment(\.horizontalSizeClass) private var sizeClass
  @State private var showsConversations = false
  #endif
  @State private var draft = ""
  @State private var model: String?
  @Binding var selection: String?
  let conversations: [LiteConversationItem]
  let messages: [LiteChatTurn]
  let isWriting: Bool
  let content: LiteChatAppContent
  let onNew: () -> Void
  let onDelete: (_ conversationID: String) -> Void
  let onSend: (_ text: String, _ modelID: String) -> Void
  let onStop: () -> Void

  /// - Parameters:
  ///   - selection: the open conversation, or nil for a new chat.
  ///   - messages: the turns of the open conversation. Add the reply once it starts and let its text grow.
  ///   - isWriting: the assistant is writing: before its first words the block shows that it is busy, and Send becomes Stop.
  public init(
    conversations: [LiteConversationItem],
    selection: Binding<String?>,
    messages: [LiteChatTurn],
    isWriting: Bool = false,
    content: LiteChatAppContent = LiteChatAppContent(),
    onNew: @escaping () -> Void,
    onDelete: @escaping (_ conversationID: String) -> Void,
    onSend: @escaping (_ text: String, _ modelID: String) -> Void,
    onStop: @escaping () -> Void
  ) {
    self.conversations = conversations
    _selection = selection
    self.messages = messages
    self.isWriting = isWriting
    self.content = content
    self.onNew = onNew
    self.onDelete = onDelete
    self.onSend = onSend
    self.onStop = onStop
  }

  private var title: String { conversations.first { $0.id == selection }?.title ?? content.untitled }

  private var modelID: String { model ?? content.models.first?.id ?? "" }

  /// Before the first words of a reply there is a turn without text.
  private var turns: [LiteChatTurn] {
    isWriting && messages.last?.isFromUser == true ? messages + [LiteChatTurn(id: "waiting", text: "")] : messages
  }

  public var body: some View {
    #if os(iOS)
    if sizeClass == .compact {
      NavigationStack {
        chat
          .liteNavigationBar(title, largeTitle: false)
          .toolbar {
            ToolbarItem(placement: .navigationBarLeading) {
              Button {
                showsConversations = true
              } label: {
                Label(content.conversations, systemImage: "sidebar.leading")
              }
            }
            ToolbarItem(placement: .navigationBarTrailing) {
              Button(action: onNew) { Label(content.untitled, systemImage: "square.and.pencil") }
            }
          }
      }
      .liteSheet(isPresented: $showsConversations, detents: [.medium, .large]) {
        NavigationStack {
          list
            .liteNavigationBar(content.conversations, largeTitle: false)
            .toolbar {
              ToolbarItem(placement: .confirmationAction) { Button(content.done) { showsConversations = false } }
            }
        }
      }
    } else {
      NavigationSplitView {
        list.liteNavigationBar(content.conversations, largeTitle: false)
      } detail: {
        NavigationStack { chat.liteNavigationBar(title, largeTitle: false) }
      }
    }
    #else
    NavigationSplitView {
      list.navigationSplitViewColumnWidth(min: 180, ideal: 210)
    } detail: {
      chat.navigationTitle(title)
    }
    #endif
  }

  private var list: some View {
    LiteConversationList(conversations, selection: opened, onNew: startNew) { item in
      Button(content.delete, role: .destructive) { onDelete(item.id) }
    }
  }

  /// Opening a conversation closes the sheet on iPhone.
  private var opened: Binding<String?> {
    Binding {
      selection
    } set: {
      selection = $0
      closeList()
    }
  }

  private func startNew() {
    onNew()
    closeList()
  }

  private func closeList() {
    #if os(iOS)
    showsConversations = false
    #endif
  }

  private var chat: some View {
    LiteConversation(turns, isQuestion: \.isFromUser) { turn in
      row(turn)
    } empty: {
      VStack(spacing: LiteTokens.Space.s4) {
        Text(content.welcome).font(.title2.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg)
        LiteSuggestions(content.suggestions) { onSend($0, modelID) }
      }
      .padding(LiteTokens.Space.s4)
    }
    .id(selection)
    .safeAreaInset(edge: .bottom) {
      LitePromptInput(
        text: $draft,
        isWriting: isWriting,
        onSend: {
          onSend(draft.trimmingCharacters(in: .whitespacesAndNewlines), modelID)
          draft = ""
        },
        onStop: onStop,
        tools: {
          if !content.models.isEmpty {
            LiteModelPicker(content.models, selection: Binding { modelID } set: { model = $0 })
          }
        }
      )
      .frame(maxWidth: 720)
      .padding(LiteTokens.Space.s3)
      .frame(maxWidth: .infinity)
      .background(LiteTokens.Color.bg)
    }
    .background(LiteTokens.Color.bg)
  }

  @ViewBuilder
  private func row(_ turn: LiteChatTurn) -> some View {
    if turn.isFromUser {
      LiteMessage(turn.text, from: .user)
    } else if turn.text.isEmpty {
      LiteMessage { LiteTypingIndicator() }
    } else {
      LiteMessage(turn.text, status: isWriting && turn.id == turns.last?.id ? .writing : .done) {
        LiteMessageActions(turn.text)
      }
    }
  }
}
