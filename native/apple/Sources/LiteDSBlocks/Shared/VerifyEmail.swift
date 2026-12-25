import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteVerifyEmailBlock``. The defaults are an example: replace them with your own.
public struct LiteVerifyEmailContent {
  public var heading = "Check your inbox"
  public var text = "We sent a link to ana@example.com. Open it to finish creating your account. It works for 24 hours."
  public var open = "Open email app"
  public var resend = "Send it again"
  public var resendIn: (_ seconds: Int) -> String = { "Send it again in \($0)s" }
  public var sent = "Sent. It can take a minute to arrive."
  public var change = "Use another email"

  public init() {
    #if os(macOS)
    open = "Open Mail"
    resend = "Send It Again"
    change = "Use Another Email…"
    #endif
  }
}

/// After sign-up: where the link went, how long it works, and what to do when it does not arrive.
public struct LiteVerifyEmailBlock: View {
  /// When the link was sent again, and the seconds that are left since then.
  @State private var sentAt: Date?
  @State private var seconds = 0
  let resendAfter: Int
  let content: LiteVerifyEmailContent
  let onOpenEmail: () -> Void
  let onResend: () -> Void
  let onChangeEmail: () -> Void

  /// - Parameter resendAfter: seconds until the link can be sent once more, after it was sent again.
  public init(
    resendAfter: Int = 30,
    content: LiteVerifyEmailContent = LiteVerifyEmailContent(),
    onOpenEmail: @escaping () -> Void,
    onResend: @escaping () -> Void,
    onChangeEmail: @escaping () -> Void
  ) {
    self.resendAfter = resendAfter
    self.content = content
    self.onOpenEmail = onOpenEmail
    self.onResend = onResend
    self.onChangeEmail = onChangeEmail
  }

  public var body: some View {
    CenteredPage {
      StateIcon(systemImage: "envelope")
      Text(content.heading)
        .font(.title2.weight(.semibold))
        .foregroundStyle(LiteTokens.Color.fg)
        .accessibilityAddTraits(.isHeader)
      Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
      if sentAt != nil {
        Text(content.sent).font(.callout).foregroundStyle(LiteTokens.Color.success)
      }
    } actions: {
      Button(content.open, action: onOpenEmail)
        .buttonStyle(.lite(.filled, fullWidth: fillsWidth))
        .keyboardShortcut(.defaultAction)
      Button(seconds > 0 ? content.resendIn(seconds) : content.resend) {
        onResend()
        seconds = resendAfter
        sentAt = Date()
      }
      .buttonStyle(.lite(.bordered, fullWidth: fillsWidth))
      .monospacedDigit()
      .disabled(seconds > 0)
      Button(content.change, action: onChangeEmail).buttonStyle(.lite(.plain, fullWidth: fillsWidth))
    }
    .task(id: sentAt) {
      while seconds > 0 {
        try? await Task.sleep(nanoseconds: 1_000_000_000)
        if Task.isCancelled { return }
        seconds -= 1
      }
    }
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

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

/// Centered content with its actions: at the bottom of an iPhone screen, right below the content in a window. It scrolls when
/// the text is large.
private struct CenteredPage<Content: View, Actions: View>: View {
  @ViewBuilder let content: Content
  @ViewBuilder let actions: Actions

  var body: some View {
    ViewThatFits(in: .vertical) {
      column.frame(maxHeight: .infinity)
      ScrollView { column }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    #if os(iOS)
    .safeAreaInset(edge: .bottom) {
      VStack(spacing: LiteTokens.Space.s2) { actions }.padding(LiteTokens.Space.s4).frame(maxWidth: 440)
    }
    #endif
    .background(LiteTokens.Color.bg)
  }

  private var column: some View {
    VStack(spacing: LiteTokens.Space.s3) {
      content
      #if os(macOS)
      actions
      #endif
    }
    .multilineTextAlignment(.center)
    .padding(LiteTokens.Space.s6)
    .frame(maxWidth: 440)
  }
}
