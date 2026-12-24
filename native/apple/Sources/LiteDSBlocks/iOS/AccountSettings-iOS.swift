#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteAccountSettingsBlock``. The defaults are an example: replace them with your own.
public struct LiteAccountSettingsContent {
  public var title = "Settings"
  public var account = "Account"
  public var name = "Name"
  public var nameValue = "Ana Putri"
  public var email = "Email"
  public var emailValue = "ana@example.com"
  public var password = "Password"
  public var notifications = "Notifications"
  public var push = "Push notifications"
  public var emailUpdates = "Email updates"
  public var sounds = "Sounds"
  public var signOut = "Sign out"

  public init() {}
}

/// Grouped settings with switches and rows that open more detail. A switch works at once: there is no Save on a settings
/// screen.
public struct LiteAccountSettingsBlock: View {
  /// The rows that open another screen.
  public enum Destination {
    case name, email, password, sounds
  }

  @Binding var push: Bool
  @Binding var emailUpdates: Bool
  let content: LiteAccountSettingsContent
  let onOpen: (Destination) -> Void
  let onSignOut: () -> Void

  public init(
    push: Binding<Bool>,
    emailUpdates: Binding<Bool>,
    content: LiteAccountSettingsContent = LiteAccountSettingsContent(),
    onOpen: @escaping (Destination) -> Void,
    onSignOut: @escaping () -> Void
  ) {
    _push = push
    _emailUpdates = emailUpdates
    self.content = content
    self.onOpen = onOpen
    self.onSignOut = onSignOut
  }

  public var body: some View {
    List {
      LiteSection(content.account) {
        link(LiteListRow(content.name, value: content.nameValue, systemImage: "person"), to: .name)
        link(LiteListRow(content.email, value: content.emailValue, systemImage: "envelope"), to: .email)
        link(LiteListRow(content.password, systemImage: "lock"), to: .password)
      }
      LiteSection(content.notifications) {
        Toggle(isOn: $push) { LiteListRow(content.push, systemImage: "bell") }.toggleStyle(.lite)
        Toggle(isOn: $emailUpdates) { LiteListRow(content.emailUpdates, systemImage: "envelope.badge") }.toggleStyle(.lite)
        link(LiteListRow(content.sounds, systemImage: "speaker.wave.2"), to: .sounds)
      }
      LiteSection {
        Button(content.signOut, action: onSignOut)
          .foregroundStyle(LiteTokens.Color.link)
          .frame(maxWidth: .infinity)
      }
    }
    .liteList(.insetGrouped)
    .liteNavigationBar(content.title)
  }

  private func link(_ row: LiteListRow, to destination: Destination) -> some View {
    Button {
      onOpen(destination)
    } label: {
      HStack {
        row.frame(maxWidth: .infinity, alignment: .leading)
        Image(systemName: "chevron.right")
          .font(.footnote.weight(.semibold))
          .foregroundStyle(LiteTokens.Color.fgSubtle)
          .accessibilityHidden(true)
      }
    }
  }
}
#endif
