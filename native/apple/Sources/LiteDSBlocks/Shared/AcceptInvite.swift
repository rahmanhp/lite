import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteAcceptInviteBlock``. The defaults are an example: replace them with your own.
public struct LiteAcceptInviteContent {
  public var from = "Rahman"
  public var heading = "Rahman invited you to Lite Design"
  public var text = "Join as an Editor to work on projects and libraries with the team."
  public var people = ["Ana Putri", "Dina Kusuma", "Bima Santoso"]
  public var more = "+9"
  public var members = "Ana, Dina, Bima and 9 others are here"
  public var join = "Join workspace"
  public var decline = "Decline"
  public var account = "You are signed in as ana@example.com."
  public var change = "Use another account"

  public init() {
    #if os(macOS)
    join = "Join Workspace"
    change = "Use Another Account…"
    #endif
  }
}

/// Who invited you, to what and as what, who is already there, and one step to join.
public struct LiteAcceptInviteBlock: View {
  let content: LiteAcceptInviteContent
  let onJoin: () -> Void
  let onDecline: () -> Void
  let onChangeAccount: () -> Void

  public init(
    content: LiteAcceptInviteContent = LiteAcceptInviteContent(),
    onJoin: @escaping () -> Void,
    onDecline: @escaping () -> Void,
    onChangeAccount: @escaping () -> Void
  ) {
    self.content = content
    self.onJoin = onJoin
    self.onDecline = onDecline
    self.onChangeAccount = onChangeAccount
  }

  public var body: some View {
    CenteredPage {
      Initial(name: content.from, size: LiteTokens.Space.s16)
      Text(content.heading)
        .font(.title2.weight(.semibold))
        .foregroundStyle(LiteTokens.Color.fg)
        .accessibilityAddTraits(.isHeader)
      Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
      people.padding(.top, LiteTokens.Space.s3)
      Text(content.members).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
      VStack(spacing: LiteTokens.Space.s1) {
        Text(content.account).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
        Button(content.change, action: onChangeAccount).buttonStyle(.lite(.plain))
      }
      .padding(.top, LiteTokens.Space.s3)
    } actions: {
      Button(content.join, action: onJoin)
        .buttonStyle(.lite(.filled, fullWidth: fillsWidth))
        .keyboardShortcut(.defaultAction)
      Button(content.decline, action: onDecline).buttonStyle(.lite(.plain, fullWidth: fillsWidth))
    }
  }

  /// Circles that overlap a little, each with a line in the color of the screen around it.
  private var people: some View {
    HStack(spacing: -LiteTokens.Space.s2) {
      ForEach(content.people, id: \.self) { circle(initials(of: $0)) }
      circle(content.more)
    }
    .accessibilityHidden(true)
  }

  private func circle(_ text: String) -> some View {
    Text(text)
      .font(.footnote.weight(.medium))
      .foregroundStyle(LiteTokens.Color.fgMuted)
      .frame(width: LiteTokens.Space.s10, height: LiteTokens.Space.s10)
      .background(LiteTokens.Color.muted, in: Circle())
      .overlay(Circle().stroke(LiteTokens.Color.bg, lineWidth: LiteTokens.Border.strong))
  }

  private func initials(of name: String) -> String {
    name.split(separator: " ").prefix(2).compactMap(\.first).map(String.init).joined()
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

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
