import LiteDS
import LiteDSComponents
import SwiftUI

/// A part of the article in ``LiteArticleReaderBlock``: a title with its paragraphs, or a quote.
public struct LiteArticlePart: Sendable {
  public var title: String
  public var text: [String]
  public var quote: String

  public init(title: String = "", text: [String] = [], quote: String = "") {
    self.title = title
    self.text = text
    self.quote = quote
  }
}

/// The words of ``LiteArticleReaderBlock``. The defaults are an example: replace them with your own.
public struct LiteArticleReaderContent {
  public var topic = "Design"
  public var title = "Color is the last thing we choose"
  public var lead = "Why our screens start in gray, and what happens when the first color comes in."
  public var author = "Nadia Lestari"
  public var details = "18 December 2026 · 4 min read"
  public var size = "Text size"
  public var sizes = ["Small", "Normal", "Large"]
  public var save = "Save for later"
  public var share = "Share"
  public var parts = [
    LiteArticlePart(
      title: "Start with the order",
      text: [
        "Every screen answers one question first. In gray, you see right away which one that is, because nothing shouts "
          + "louder than it should.",
        "If two things look equally important in gray, a color will not settle it. It only hides the problem for a week.",
      ]
    ),
    LiteArticlePart(
      title: "Then add one color",
      text: [
        "The first color goes to the one thing people came to do. A button, a link, a line in a chart. Never all three at once.",
        "We count them. More than one filled button on a screen means that we have not decided yet.",
      ]
    ),
    LiteArticlePart(quote: "A color that means everything means nothing."),
    LiteArticlePart(
      title: "Check it without color",
      text: [
        "Before we ship, we turn the color off again. Errors still say that they are errors, and the chart still names its lines.",
        "It takes a minute, and it helps everyone: people who see colors differently, people in the sun, and people who "
          + "print the page.",
      ]
    ),
    LiteArticlePart(
      title: "What changed for us",
      text: [
        "Reviews got shorter. We talk about what matters first, and the color talk at the end takes five minutes instead "
          + "of an hour.",
        "Dark mode came almost for free, because the order never depended on a color.",
      ]
    ),
  ]

  public init() {
    #if os(macOS)
    size = "Text Size"
    save = "Save for Later"
    #endif
  }
}

/// An article to read in peace: a line that shows how far you are, three text sizes and a way back up.
public struct LiteArticleReaderBlock: View {
  @State private var size = 1
  @Binding var isSaved: Bool
  let content: LiteArticleReaderContent
  let onShare: () -> Void

  public init(
    isSaved: Binding<Bool>,
    content: LiteArticleReaderContent = LiteArticleReaderContent(),
    onShare: @escaping () -> Void
  ) {
    _isSaved = isSaved
    self.content = content
    self.onShare = onShare
  }

  public var body: some View {
    LiteReadingView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
          Text(content.topic).font(.callout.weight(.medium)).foregroundStyle(LiteTokens.Color.link)
          Text(content.title).font(.largeTitle.weight(.semibold)).accessibilityAddTraits(.isHeader)
          Text(content.lead).font(.title3).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        HStack(spacing: LiteTokens.Space.s3) {
          Initials(name: content.author)
          RowText(title: content.author, details: content.details)
        }
        Picker(content.size, selection: $size) {
          ForEach(content.sizes.indices, id: \.self) { Text(content.sizes[$0]).tag($0) }
        }
        .labelsHidden()
        .litePicker(.segmented)
        ForEach(content.parts.indices, id: \.self) { part(content.parts[$0]) }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .frame(maxWidth: 640, alignment: .leading)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .toolbar {
      ToolbarItemGroup {
        Button { isSaved.toggle() } label: { Label(content.save, systemImage: isSaved ? "bookmark.fill" : "bookmark") }
          .accessibilityAddTraits(isSaved ? .isSelected : [])
          .help(content.save)
        Button(action: onShare) { Label(content.share, systemImage: "square.and.arrow.up") }.help(content.share)
      }
    }
    .blockTitle(content.topic)
  }

  @ViewBuilder
  private func part(_ part: LiteArticlePart) -> some View {
    if part.quote.isEmpty {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        Text(part.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
        ForEach(part.text, id: \.self) { text in
          Text(text).font([Font.callout, .body, .title3][size]).lineSpacing(LiteTokens.Space.s1).textSelection(.enabled)
        }
      }
    } else {
      Text(part.quote)
        .font(.title3.weight(.medium))
        .padding(.leading, LiteTokens.Space.s4)
        .overlay(alignment: .leading) { LiteTokens.Color.primary.frame(width: LiteTokens.Border.strong) }
    }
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
