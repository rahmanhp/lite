import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteAssistantPanelBlock``. The defaults are an example: replace them with your own.
public struct LiteAssistantPanelContent {
  public var title = "Assistant"
  public var open = "Ask about this page"
  public var close = "Close assistant"
  public var welcome = "Ask about this page"
  public var suggestions = ["Summarize it", "What needs attention?"]
  public var thinking = "Reading the page"

  public init() {
    #if os(macOS)
    open = "Ask About This Page"
    close = "Close Assistant"
    #endif
  }
}

/// An assistant for the page it talks about. A button in the bar opens it: beside the page on iPad and Mac, in a sheet on
/// iPhone. Put the block in a `NavigationStack` or a window, which shows the bar.
public struct LiteAssistantPanelBlock<Page: View>: View {
  #if os(iOS)
  @Environment(\.horizontalSizeClass) private var sizeClass
  #endif
  @State private var draft = ""
  @Binding var isOpen: Bool
  let messages: [LiteChatTurn]
  let isWriting: Bool
  let content: LiteAssistantPanelContent
  let onSend: (_ text: String) -> Void
  let onStop: () -> Void
  let page: Page

  /// - Parameters:
  ///   - messages: the turns so far. Add the reply once it starts and let its text grow.
  ///   - isWriting: the assistant is reading or writing: Send becomes Stop.
  ///   - page: the page itself.
  public init(
    isOpen: Binding<Bool>,
    messages: [LiteChatTurn],
    isWriting: Bool = false,
    content: LiteAssistantPanelContent = LiteAssistantPanelContent(),
    onSend: @escaping (_ text: String) -> Void,
    onStop: @escaping () -> Void,
    @ViewBuilder page: () -> Page
  ) {
    _isOpen = isOpen
    self.messages = messages
    self.isWriting = isWriting
    self.content = content
    self.onSend = onSend
    self.onStop = onStop
    self.page = page()
  }

  /// Before the first words of a reply there is a turn without text.
  private var turns: [LiteChatTurn] {
    isWriting && messages.last?.isFromUser == true ? messages + [LiteChatTurn(id: "waiting", text: "")] : messages
  }

  private var isBeside: Bool {
    #if os(iOS)
    sizeClass == .regular
    #else
    true
    #endif
  }

  public var body: some View {
    HStack(spacing: 0) {
      page.frame(maxWidth: .infinity, maxHeight: .infinity)
      if isBeside && isOpen {
        Divider().overlay(LiteTokens.Color.line)
        panel.frame(width: 300)
      }
    }
    .background(LiteTokens.Color.bg)
    .toolbar {
      ToolbarItem(placement: .primaryAction) {
        Button {
          isOpen.toggle()
        } label: {
          Label(isOpen ? content.close : content.open, systemImage: "sparkles")
        }
        .help(isOpen ? content.close : content.open)
      }
    }
    #if os(iOS)
    .liteSheet(isPresented: Binding { isOpen && !isBeside } set: { isOpen = $0 }, detents: [.medium, .large]) { panel }
    #endif
  }

  private var panel: some View {
    VStack(spacing: 0) {
      HStack {
        Text(content.title).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Spacer()
        Button {
          isOpen = false
        } label: {
          Label(content.close, systemImage: "xmark")
        }
        .buttonStyle(.liteIcon)
        .help(content.close)
      }
      .padding(.leading, LiteTokens.Space.s4)
      .padding(.trailing, LiteTokens.Space.s1)
      .padding(.top, LiteTokens.Space.s2)
      chat
    }
    .background(LiteTokens.Color.bg)
  }

  private var chat: some View {
    LiteConversation(turns, isQuestion: \.isFromUser) { turn in
      row(turn)
    } empty: {
      VStack(spacing: LiteTokens.Space.s3) {
        Text(content.welcome).font(.headline).foregroundStyle(LiteTokens.Color.fg)
        LiteSuggestions(content.suggestions, onSelect: onSend)
      }
      .padding(LiteTokens.Space.s4)
    }
    .safeAreaInset(edge: .bottom) {
      LitePromptInput(
        text: $draft,
        isWriting: isWriting,
        onSend: {
          onSend(draft.trimmingCharacters(in: .whitespacesAndNewlines))
          draft = ""
        },
        onStop: onStop
      )
      .padding(LiteTokens.Space.s3)
      .background(LiteTokens.Color.bg)
    }
  }

  @ViewBuilder
  private func row(_ turn: LiteChatTurn) -> some View {
    if turn.isFromUser {
      LiteMessage(turn.text, from: .user)
    } else if turn.text.isEmpty {
      LiteMessage { LiteTypingIndicator(content.thinking) }
    } else {
      LiteMessage(turn.text, status: isWriting && turn.id == turns.last?.id ? .writing : .done)
    }
  }
}
