import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteLoadErrorBlock``. The defaults are an example: replace them with your own.
public struct LiteLoadErrorContent {
  public var title = "Projects"
  public var heading = "We could not load your projects"
  public var text = "The server took too long to answer. Your work is safe."
  public var retry = "Try again"
  public var retrying = "Trying again…"
  public var failed = "Still no answer. Wait a minute, then try again."
  public var details = "Details for support"
  public var code = "Request 8f2a-41c7, timed out after 30s, 25 Dec 2026 09:41"
  public var copy = "Copy details"
  public var copied = "Copied"

  public init() {
    #if os(macOS)
    retry = "Try Again"
    copy = "Copy Details"
    #endif
  }
}

/// When a screen fails to load: what happened in plain words, a retry that shows it is working, and details to share.
public struct LiteLoadErrorBlock: View {
  @State private var isCopied = false
  @State private var showsDetails: Bool
  let isRetrying: Bool
  let hasFailedAgain: Bool
  let content: LiteLoadErrorContent
  let onRetry: () -> Void

  /// - Parameters:
  ///   - isRetrying: a new try is running.
  ///   - hasFailedAgain: the last retry failed too.
  public init(
    isRetrying: Bool = false,
    hasFailedAgain: Bool = false,
    showsDetails: Bool = false,
    content: LiteLoadErrorContent = LiteLoadErrorContent(),
    onRetry: @escaping () -> Void
  ) {
    self.isRetrying = isRetrying
    self.hasFailedAgain = hasFailedAgain
    _showsDetails = State(initialValue: showsDetails)
    self.content = content
    self.onRetry = onRetry
  }

  public var body: some View {
    ScrollView {
      VStack(spacing: LiteTokens.Space.s3) {
        StateIcon(
          systemImage: "exclamationmark.icloud",
          color: LiteTokens.Color.danger,
          background: LiteTokens.Color.dangerSubtle
        )
        Text(content.heading)
          .font(.title2.weight(.semibold))
          .foregroundStyle(LiteTokens.Color.fg)
          .accessibilityAddTraits(.isHeader)
        Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
        Button {
          if !isRetrying { onRetry() }
        } label: {
          HStack(spacing: LiteTokens.Space.s2) {
            if isRetrying { ProgressView().controlSize(.small).tint(LiteTokens.Color.primaryFg).accessibilityHidden(true) }
            Text(isRetrying ? content.retrying : content.retry)
          }
        }
        .buttonStyle(.lite)
        .keyboardShortcut("r")
        if hasFailedAgain && !isRetrying {
          Text(content.failed).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        DisclosureGroup(content.details, isExpanded: $showsDetails) { details }
          .disclosureGroupStyle(.lite)
          .padding(.top, LiteTokens.Space.s4)
      }
      .multilineTextAlignment(.center)
      .padding(LiteTokens.Space.s6)
      .padding(.top, LiteTokens.Space.s10)
      .frame(maxWidth: 440)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var details: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Text(content.code)
        .font(.footnote.monospaced())
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .multilineTextAlignment(.leading)
        .textSelection(.enabled)
      Button(isCopied ? content.copied : content.copy) {
        copyText(content.code)
        isCopied = true
      }
      .buttonStyle(.lite(.bordered))
      .controlSize(.small)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s3)
    .background(LiteTokens.Color.surface, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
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

private struct StateIcon: View {
  let systemImage: String
  var color = LiteTokens.Color.link
  var background = LiteTokens.Color.primarySubtle

  var body: some View {
    Image(systemName: systemImage)
      .font(.title.weight(.medium))
      .foregroundStyle(color)
      .frame(width: LiteTokens.Space.s16, height: LiteTokens.Space.s16)
      .background(background, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous))
      .accessibilityHidden(true)
  }
}

/// Puts text on the clipboard.
private func copyText(_ text: String) {
  #if os(iOS)
  UIPasteboard.general.string = text
  #else
  NSPasteboard.general.clearContents()
  NSPasteboard.general.setString(text, forType: .string)
  #endif
}
