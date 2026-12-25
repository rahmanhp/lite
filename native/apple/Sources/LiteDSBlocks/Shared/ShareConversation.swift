import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteShareConversationBlock``. The defaults are an example: replace them with your own.
public struct LiteShareConversationContent {
  public var title = "Share this chat"
  public var lead = "People see a copy as it is now. New messages stay private."
  public var part = "What to share"
  public var whole = "Whole chat"
  public var last = "Last answer"
  public var access = "Who can open it"
  public var accesses = ["People in Lite Design", "Anyone with the link"]
  public var preview = "Preview"
  public var turns = [
    LiteChatTurn(id: "1", text: "Give me three names for our team plan.", isFromUser: true),
    LiteChatTurn(
      id: "2",
      text: "Team, Studio and Together. Team is the clearest: people know what it is before they read more."
    ),
  ]
  public var share = "Share link"

  public init() {
    #if os(macOS)
    title = "Share This Chat"
    share = "Share Link…"
    #endif
  }
}

/// A link to a copy of a chat: how much of it, who can open it, and exactly what they will see. Show it in a `liteSheet`.
public struct LiteShareConversationBlock: View {
  @State private var isOnlyLast = false
  @State private var access: String?
  let content: LiteShareConversationContent
  let onShare: (_ onlyLastAnswer: Bool, _ access: String) -> Void

  /// - Parameter onShare: make the link here and open the share menu of the system, which can copy it too.
  public init(
    content: LiteShareConversationContent = LiteShareConversationContent(),
    onShare: @escaping (_ onlyLastAnswer: Bool, _ access: String) -> Void
  ) {
    self.content = content
    self.onShare = onShare
  }

  private var selected: Binding<String> {
    Binding { access ?? content.accesses.first ?? "" } set: { access = $0 }
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          Text(content.title)
            .font(.title2.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.fg)
            .accessibilityAddTraits(.isHeader)
          Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        Picker(content.part, selection: $isOnlyLast) {
          Text(content.whole).tag(false)
          Text(content.last).tag(true)
        }
        .labelsHidden()
        .litePicker(.segmented)
        preview
        LabeledContent {
          Picker(content.access, selection: selected) {
            ForEach(content.accesses, id: \.self) { Text($0).tag($0) }
          }
          .labelsHidden()
          .litePicker(.menu)
          .fixedSize()
        } label: {
          Text(content.access).foregroundStyle(LiteTokens.Color.fg)
        }
        Button {
          onShare(isOnlyLast, selected.wrappedValue)
        } label: {
          Label(content.share, systemImage: "square.and.arrow.up")
        }
        .buttonStyle(.lite(.filled, fullWidth: true))
        .keyboardShortcut(.defaultAction)
      }
      .padding(fillsWidth ? LiteTokens.Space.s6 : 0)
    }
    .frame(minWidth: 320)
  }

  private var preview: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      Text(content.preview).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
      ForEach(isOnlyLast ? Array(content.turns.suffix(1)) : content.turns) { turn in
        LiteMessage(turn.text, from: turn.isFromUser ? .user : .assistant)
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(LiteTokens.Color.line, lineWidth: LiteTokens.Border.default)
    )
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif
