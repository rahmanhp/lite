import LiteDS
import LiteDSComponents
import SwiftUI

/// One account in ``LiteAccountSwitcherBlock``.
public struct LiteAccount: Identifiable {
  public var id: String
  public var name: String
  public var email: String
  public var isSignedOut: Bool

  public init(id: String, name: String, email: String, isSignedOut: Bool = false) {
    self.id = id
    self.name = name
    self.email = email
    self.isSignedOut = isSignedOut
  }
}

/// The words of ``LiteAccountSwitcherBlock``. The defaults are an example: replace them with your own.
public struct LiteAccountSwitcherContent {
  public var title = "Accounts"
  public var accounts = [
    LiteAccount(id: "ana", name: "Ana Putri", email: "ana@example.com"),
    LiteAccount(id: "lite", name: "Lite Design", email: "design@example.com"),
    LiteAccount(id: "biru", name: "Studio Biru", email: "hello@example.com", isSignedOut: true),
  ]
  public var signedOut = "Signed out"
  public var add = "Add another account"
  public var signOut = "Sign out of all accounts"

  public init() {
    #if os(macOS)
    add = "Add Another Account…"
    signOut = "Sign Out of All Accounts"
    #endif
  }
}

/// Every account on this device, the one in use marked, and ways to add one or leave them all. Open it from the account
/// picture: in a `liteSheet` on iOS, in a `litePopover` on macOS.
public struct LiteAccountSwitcherBlock: View {
  @Binding var selection: String?
  let content: LiteAccountSwitcherContent
  let onAdd: () -> Void
  let onSignOut: () -> Void

  public init(
    selection: Binding<String?>,
    content: LiteAccountSwitcherContent = LiteAccountSwitcherContent(),
    onAdd: @escaping () -> Void,
    onSignOut: @escaping () -> Void
  ) {
    _selection = selection
    self.content = content
    self.onAdd = onAdd
    self.onSignOut = onSignOut
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 0) {
        Text(content.title)
          .font(.headline)
          .foregroundStyle(LiteTokens.Color.fg)
          .accessibilityAddTraits(.isHeader)
          .padding(.bottom, LiteTokens.Space.s2)
        ForEach(content.accounts, content: row)
        Divider().overlay(LiteTokens.Color.line).padding(.vertical, LiteTokens.Space.s2)
        action(content.add, systemImage: "plus", perform: onAdd)
        action(content.signOut, systemImage: "rectangle.portrait.and.arrow.right", perform: onSignOut)
      }
      .padding(fillsWidth ? LiteTokens.Space.s6 : LiteTokens.Space.s4)
    }
    .frame(minWidth: 280)
  }

  private func row(_ account: LiteAccount) -> some View {
    Button {
      selection = account.id
    } label: {
      HStack(spacing: LiteTokens.Space.s3) {
        Initial(name: account.name)
        RowText(title: account.name, details: account.email)
        if account.id == selection {
          Image(systemName: "checkmark").foregroundStyle(LiteTokens.Color.link).accessibilityHidden(true)
        } else if account.isSignedOut {
          Text(content.signedOut).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
      .padding(.vertical, LiteTokens.Space.s2)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(account.id == selection ? .isSelected : [])
  }

  private func action(_ title: String, systemImage: String, perform: @escaping () -> Void) -> some View {
    Button(action: perform) {
      HStack(spacing: LiteTokens.Space.s3) {
        Image(systemName: systemImage)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .frame(width: LiteTokens.Space.s8)
          .accessibilityHidden(true)
        Text(title).foregroundStyle(LiteTokens.Color.fg).frame(maxWidth: .infinity, alignment: .leading)
      }
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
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
