import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteAccessDeniedBlock``. The defaults are an example: replace them with your own.
public struct LiteAccessDeniedContent {
  public var title = "You need access"
  public var text = "“Brand refresh” is only open to the people on the project."
  public var owner = "Rahman Haryanto"
  public var ownerDetails = "Owner, can give you access"
  public var note = "Note (optional)"
  public var notePlaceholder = "Say why you need it"
  public var request = "Request access"
  public var sent = "Request sent"
  public var sentDetails = "Rahman gets an email now. We will tell you when there is an answer."
  public var account = "Signed in as ana@example.com."
  public var change = "Use another account"

  public init() {
    #if os(macOS)
    title = "You Need Access"
    request = "Request Access"
    change = "Use Another Account…"
    #endif
  }
}

/// A page people cannot open yet: why, who can change it, and a request with a note.
public struct LiteAccessDeniedBlock: View {
  @State private var note = ""
  let isSent: Bool
  let content: LiteAccessDeniedContent
  let onRequest: (_ note: String) -> Void
  let onChangeAccount: () -> Void

  /// - Parameter isSent: the request is on its way.
  public init(
    isSent: Bool = false,
    content: LiteAccessDeniedContent = LiteAccessDeniedContent(),
    onRequest: @escaping (_ note: String) -> Void,
    onChangeAccount: @escaping () -> Void
  ) {
    self.isSent = isSent
    self.content = content
    self.onRequest = onRequest
    self.onChangeAccount = onChangeAccount
  }

  public var body: some View {
    BlockColumn(title: content.title) {
      Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
      HStack(spacing: LiteTokens.Space.s3) {
        Initial(name: content.owner)
        RowText(title: content.owner, details: content.ownerDetails)
      }
      .padding(LiteTokens.Space.s3)
      .background(LiteTokens.Color.surface, in: shape)
      if isSent {
        HStack(alignment: .firstTextBaseline, spacing: LiteTokens.Space.s2) {
          Image(systemName: "checkmark.circle").foregroundStyle(LiteTokens.Color.success).accessibilityHidden(true)
          RowText(title: content.sent, details: content.sentDetails)
        }
        .padding(LiteTokens.Space.s3)
        .background(LiteTokens.Color.successSubtle, in: shape)
      } else {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          Text(content.note).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
          TextField(content.note, text: $note, prompt: Text(content.notePlaceholder).foregroundColor(LiteTokens.Color.fgSubtle), axis: .vertical)
            .lineLimit(3...6)
            .padding(.vertical, LiteTokens.Space.s2)
            .liteTextField()
        }
        Button(content.request) { onRequest(note.trimmingCharacters(in: .whitespacesAndNewlines)) }
          .buttonStyle(.lite(.filled, fullWidth: true))
      }
      VStack(spacing: LiteTokens.Space.s1) {
        Text(content.account).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
        Button(content.change, action: onChangeAccount).buttonStyle(.lite(.plain))
      }
      .frame(maxWidth: .infinity)
    }
  }

  private var shape: RoundedRectangle {
    RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
  }
}

/// One column: the whole width on iPhone, a narrow one in a window, where the title is part of the content.
private struct BlockColumn<Content: View>: View {
  let title: String
  @ViewBuilder let content: Content

  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        #if os(macOS)
        Text(title).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        #endif
        content
      }
      .padding(fillsWidth ? LiteTokens.Space.s4 : LiteTokens.Space.s6)
      .frame(maxWidth: 440)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(title)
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

/// The first letter of a name in a circle.
private struct Initial: View {
  let name: String
  var size = LiteTokens.Space.s8

  var body: some View {
    Text(name.prefix(1))
      .font(size > LiteTokens.Space.s10 ? .title2.weight(.medium) : .body.weight(.medium))
      .foregroundStyle(LiteTokens.Color.link)
      .frame(width: size, height: size)
      .background(LiteTokens.Color.primarySubtle, in: Circle())
      .accessibilityHidden(true)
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

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif
