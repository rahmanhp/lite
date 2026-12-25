import LiteDS
import LiteDSComponents
import SwiftUI

/// Where someone is signed in, in ``LiteSecuritySettingsBlock``.
public struct LiteSession: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  public var systemImage: String
  public var isCurrent: Bool

  public init(id: String, name: String, details: String, systemImage: String, isCurrent: Bool = false) {
    self.id = id
    self.name = name
    self.details = details
    self.systemImage = systemImage
    self.isCurrent = isCurrent
  }
}

/// A passkey in ``LiteSecuritySettingsBlock``.
public struct LitePasskey: Identifiable {
  public var id: String
  public var name: String
  public var details: String

  public init(id: String, name: String, details: String) {
    self.id = id
    self.name = name
    self.details = details
  }
}

/// The words of ``LiteSecuritySettingsBlock``. The defaults are an example: replace them with your own.
public struct LiteSecuritySettingsContent {
  public var title = "Security"
  public var twoStep = "Two-step sign-in"
  public var twoStepDetails = "Ask for a code from your authenticator app."
  public var passkeys = "Passkeys"
  public var passkeyList = [LitePasskey(id: "phone", name: "iPhone passkey", details: "Added 12 November, last used today")]
  public var addPasskey = "Add passkey"
  public var removePasskey: (_ name: String) -> String = { "Remove \($0)" }
  public var sessions = "Active sessions"
  public var sessionList = [
    LiteSession(id: "phone", name: "Lite on iPhone", details: "Jakarta, now", systemImage: "iphone", isCurrent: true),
    LiteSession(id: "mac", name: "Safari on Mac", details: "Jakarta, 2 hours ago", systemImage: "laptopcomputer"),
    LiteSession(id: "ipad", name: "Lite on iPad", details: "Bandung, 3 days ago", systemImage: "ipad"),
  ]
  public var current = "This device"
  public var signOut = "Sign out"
  public var signOutOf: (_ name: String) -> String = { "Sign out of \($0)" }
  public var signOutAll = "Sign out of all other devices"

  public init() {
    #if os(macOS)
    passkeyList = [LitePasskey(id: "mac", name: "Mac passkey", details: "Added 12 November, last used today")]
    sessionList = [
      LiteSession(id: "mac", name: "Lite on Mac", details: "Jakarta, now", systemImage: "laptopcomputer", isCurrent: true),
      LiteSession(id: "phone", name: "Lite on iPhone", details: "Jakarta, 2 hours ago", systemImage: "iphone"),
      LiteSession(id: "ipad", name: "Lite on iPad", details: "Bandung, 3 days ago", systemImage: "ipad"),
    ]
    addPasskey = "Add Passkey…"
    signOut = "Sign Out"
    signOutAll = "Sign Out of All Other Devices"
    #endif
  }
}

/// Two-step sign-in, passkeys and the devices in use, each with a way to sign it out.
public struct LiteSecuritySettingsBlock: View {
  @Binding var twoStep: Bool
  let content: LiteSecuritySettingsContent
  let onAddPasskey: () -> Void
  let onRemovePasskey: (_ id: String) -> Void
  let onSignOut: (_ sessionID: String) -> Void
  let onSignOutAll: () -> Void

  public init(
    twoStep: Binding<Bool>,
    content: LiteSecuritySettingsContent = LiteSecuritySettingsContent(),
    onAddPasskey: @escaping () -> Void,
    onRemovePasskey: @escaping (_ id: String) -> Void,
    onSignOut: @escaping (_ sessionID: String) -> Void,
    onSignOutAll: @escaping () -> Void
  ) {
    _twoStep = twoStep
    self.content = content
    self.onAddPasskey = onAddPasskey
    self.onRemovePasskey = onRemovePasskey
    self.onSignOut = onSignOut
    self.onSignOutAll = onSignOutAll
  }

  public var body: some View {
    Form {
      LiteSection(footer: content.twoStepDetails) {
        Toggle(content.twoStep, isOn: $twoStep).toggleStyle(.lite)
      }
      LiteSection(content.passkeys) {
        ForEach(content.passkeyList) { passkey in
          HStack(spacing: LiteTokens.Space.s3) {
            RowIcon(systemImage: "person.badge.key")
            RowText(title: passkey.name, details: passkey.details)
            Button(role: .destructive) {
              onRemovePasskey(passkey.id)
            } label: {
              Label(content.removePasskey(passkey.name), systemImage: "trash")
            }
            .buttonStyle(.liteIcon)
            .help(content.removePasskey(passkey.name))
          }
        }
        Button(content.addPasskey, action: onAddPasskey).buttonStyle(.lite(fillsWidth ? .plain : .bordered))
      }
      LiteSection(content.sessions) {
        ForEach(content.sessionList, content: row)
        if content.sessionList.contains(where: { !$0.isCurrent }) {
          Button(content.signOutAll, role: .destructive, action: onSignOutAll).buttonStyle(.lite(fillsWidth ? .plain : .bordered))
        }
      }
    }
    .settingsForm(content.title)
  }

  private func row(_ session: LiteSession) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      RowIcon(systemImage: session.systemImage)
      RowText(title: session.name, details: session.details)
      if session.isCurrent {
        StatusPill(text: content.current, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
      } else {
        Button(content.signOut) { onSignOut(session.id) }
          .buttonStyle(.lite(.plain))
          .accessibilityLabel(content.signOutOf(session.name))
      }
    }
  }
}

extension View {
  /// Groups of settings on the Lite background, with the title of the screen or window.
  fileprivate func settingsForm(_ title: String) -> some View {
    #if os(iOS)
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.surface)
      .liteNavigationBar(title, largeTitle: false)
    #else
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.bg).navigationTitle(title)
    #endif
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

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

private struct RowIcon: View {
  let systemImage: String

  var body: some View {
    Image(systemName: systemImage)
      .foregroundStyle(LiteTokens.Color.fgMuted)
      .frame(width: LiteTokens.Space.s8, height: LiteTokens.Space.s8)
      .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
      .accessibilityHidden(true)
  }
}

private struct StatusPill: View {
  let text: String
  let color: Color
  let background: Color

  var body: some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(color)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 2)
      .background(background, in: Capsule())
  }
}
