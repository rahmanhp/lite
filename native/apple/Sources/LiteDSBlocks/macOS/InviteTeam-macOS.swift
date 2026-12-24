#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One person to invite in ``LiteInviteTeamBlock``. `role` is one of the roles in ``LiteInviteTeamContent``.
public struct LiteInvite: Equatable {
  public var email: String
  public var role: String

  public init(email: String, role: String) {
    self.email = email
    self.role = role
  }
}

/// The words of ``LiteInviteTeamBlock``. The defaults are an example: replace them with your own.
public struct LiteInviteTeamContent {
  public var title = "Invite Your Team"
  public var heading = "Invite your team"
  public var email = "Email"
  public var hint = "name@example.com"
  public var emailError = "Enter full emails, like name@example.com."
  public var role = "Role"
  public var roles = ["Editor", "Viewer"]
  public var add = "Add Another"
  public var skip = "Skip"
  public var send = "Send Invites"

  public init() {}
}

/// Invite people by email, each with a role.
public struct LiteInviteTeamBlock: View {
  @State private var invites: [LiteInvite]
  @State private var wrong: Set<Int> = []
  let content: LiteInviteTeamContent
  let onSend: (_ invites: [LiteInvite]) -> Void
  let onSkip: () -> Void

  /// - Parameter invites: the people that are filled in when the window opens.
  public init(
    invites: [LiteInvite] = [],
    content: LiteInviteTeamContent = LiteInviteTeamContent(),
    onSend: @escaping (_ invites: [LiteInvite]) -> Void,
    onSkip: @escaping () -> Void
  ) {
    _invites = State(initialValue: invites.isEmpty ? [LiteInvite(email: "", role: content.roles.first ?? "")] : invites)
    self.content = content
    self.onSend = onSend
    self.onSkip = onSkip
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      Text(content.heading).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      ForEach(invites.indices, id: \.self, content: row)
      if !wrong.isEmpty {
        Text(content.emailError).foregroundStyle(LiteTokens.Color.danger)
      }
      Button(content.add) { invites.append(LiteInvite(email: "", role: content.roles.first ?? "")) }
        .buttonStyle(.lite(.bordered))
      Spacer(minLength: LiteTokens.Space.s6)
      HStack {
        Spacer()
        Button(content.skip, action: onSkip).buttonStyle(.lite(.bordered)).keyboardShortcut(.cancelAction)
        Button(content.send, action: send)
          .buttonStyle(.lite)
          .keyboardShortcut(.defaultAction)
          .disabled(invites.allSatisfy { $0.email.isEmpty })
      }
    }
    .padding(LiteTokens.Space.s6)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private func row(_ index: Int) -> some View {
    HStack {
      TextField(content.email, text: $invites[index].email, prompt: Text(content.hint).foregroundColor(LiteTokens.Color.fgSubtle))
        .labelsHidden()
        .liteTextField(isInvalid: wrong.contains(index))
      Picker(content.role, selection: $invites[index].role) {
        ForEach(content.roles, id: \.self) { Text($0).tag($0) }
      }
      .labelsHidden()
      .litePicker(.menu)
      .frame(width: 120)
    }
  }

  private func send() {
    let filled = invites.indices.filter { !invites[$0].email.isEmpty }
    wrong = Set(filled.filter { invites[$0].email.range(of: #"^\S+@\S+\.\S+$"#, options: .regularExpression) == nil })
    if wrong.isEmpty { onSend(filled.map { invites[$0] }) }
  }
}
#endif
