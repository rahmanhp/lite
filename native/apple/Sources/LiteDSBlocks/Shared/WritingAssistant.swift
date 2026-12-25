import LiteDS
import LiteDSComponents
import SwiftUI

/// Something the assistant can do with the text in ``LiteWritingAssistantBlock``.
public struct LiteWritingHelp: Identifiable {
  public var id: String
  public var name: String

  public init(id: String, name: String) {
    self.id = id
    self.name = name
  }
}

/// What the assistant wrote. `isWriting` is true until the text is complete.
public struct LiteWritingSuggestion {
  public var helpName: String
  public var text: LiteRichText
  public var isWriting: Bool

  public init(helpName: String, text: LiteRichText, isWriting: Bool = false) {
    self.helpName = helpName
    self.text = text
    self.isWriting = isWriting
  }
}

/// The words of ``LiteWritingAssistantBlock``. The defaults are an example: replace them with your own.
public struct LiteWritingAssistantContent {
  public var title = "Invitation to the open day"
  public var text = "Text"
  public var ask = "Help me with this text"
  public var helps = [
    LiteWritingHelp(id: "shorter", name: "Shorter"),
    LiteWritingHelp(id: "friendlier", name: "Friendlier"),
    LiteWritingHelp(id: "list", name: "Add a list"),
  ]
  public var writing = "Writing"
  public var suggestion: (_ help: String) -> String = { "Suggestion: \($0)" }
  public var use = "Use this"
  public var keep = "Keep mine"
  public var used = "Your text was replaced."
  public var undo = "Undo"

  public init() {
    #if os(macOS)
    title = "Invitation to the Open Day"
    use = "Use This"
    keep = "Keep Mine"
    #endif
  }
}

/// A text with help under it: the assistant writes a suggestion, and nothing changes until people say so.
public struct LiteWritingAssistantBlock: View {
  /// The text from before a suggestion was used.
  @State private var before: LiteRichText?
  @Binding var text: LiteRichText
  @Binding var suggestion: LiteWritingSuggestion?
  let content: LiteWritingAssistantContent
  let onHelp: (_ help: LiteWritingHelp) -> Void

  /// - Parameters:
  ///   - suggestion: what the assistant wrote, or nil when nothing was asked.
  ///   - onHelp: ask your model here, then set `suggestion`.
  public init(
    text: Binding<LiteRichText>,
    suggestion: Binding<LiteWritingSuggestion?>,
    content: LiteWritingAssistantContent = LiteWritingAssistantContent(),
    onHelp: @escaping (_ help: LiteWritingHelp) -> Void
  ) {
    _text = text
    _suggestion = suggestion
    self.content = content
    self.onHelp = onHelp
  }

  /// A line of a text with its bold and italic words.
  static func words(_ block: LiteTextBlock) -> AttributedString {
    var words = AttributedString(block.kind == .bullets ? "•  " : "")
    for run in block.runs {
      var part = AttributedString(run.text)
      var intent: InlinePresentationIntent = []
      if run.style.isBold { intent.insert(.stronglyEmphasized) }
      if run.style.isItalic { intent.insert(.emphasized) }
      part.inlinePresentationIntent = intent
      words.append(part)
    }
    return words
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        LiteRichTextEditor(content.text, text: $text)
        Label {
          Text(content.ask)
        } icon: {
          Image(systemName: "sparkles").foregroundStyle(LiteTokens.Color.link)
        }
        .font(.headline)
        LiteSuggestions(content.helps.map(\.name)) { name in
          before = nil
          if let help = content.helps.first(where: { $0.name == name }) { onHelp(help) }
        }
        if let suggestion { card(suggestion) }
        if let before {
          HStack {
            Text(content.used).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityAddTraits(.updatesFrequently)
            Spacer()
            Button(content.undo) {
              text = before
              self.before = nil
            }
            .buttonStyle(.lite(.plain))
          }
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 640)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private func card(_ suggestion: LiteWritingSuggestion) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      if suggestion.isWriting {
        LiteTypingIndicator(content.writing)
      } else {
        Text(content.suggestion(suggestion.helpName))
          .font(.callout.weight(.medium))
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .accessibilityAddTraits(.updatesFrequently)
        ForEach(suggestion.text.blocks.indices, id: \.self) { index in
          Text(Self.words(suggestion.text.blocks[index])).fixedSize(horizontal: false, vertical: true)
        }
        HStack(spacing: LiteTokens.Space.s2) {
          Spacer()
          Button(content.keep) { self.suggestion = nil }.buttonStyle(.lite(.plain))
          Button(content.use) {
            before = text
            text = suggestion.text
            self.suggestion = nil
          }
          .buttonStyle(.lite)
        }
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .outlined()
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

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}
