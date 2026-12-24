#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteResetPasswordBlock``. The defaults are an example: replace them with your own.
public struct LiteResetPasswordContent {
  public var title = "Reset Password"
  public var lead = "Enter the email for your account. We’ll send a link to reset your password."
  public var email = "Email"
  public var sent = "Check your email for the link."
  public var cancel = "Cancel"
  public var send = "Send Link"

  public init() {}
}

/// Asks for the email and says that the link is sent. Say the same for an email you don't know, so nobody can find out who
/// has an account.
public struct LiteResetPasswordBlock: View {
  @State private var email: String
  @State private var isSent = false
  let content: LiteResetPasswordContent
  let onSend: (_ email: String) -> Void
  let onCancel: () -> Void

  /// - Parameter email: the email that is filled in when the window opens.
  public init(
    email: String = "",
    content: LiteResetPasswordContent = LiteResetPasswordContent(),
    onSend: @escaping (_ email: String) -> Void,
    onCancel: @escaping () -> Void
  ) {
    _email = State(initialValue: email)
    self.content = content
    self.onSend = onSend
    self.onCancel = onCancel
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted).fixedSize(horizontal: false, vertical: true)
      HStack(alignment: .firstTextBaseline) {
        // VoiceOver reads the title of the field, so it skips this label.
        Text("\(content.email):").foregroundStyle(LiteTokens.Color.fg).accessibilityHidden(true)
        TextField(content.email, text: $email).labelsHidden().liteTextField()
      }
      if isSent {
        Label(content.sent, systemImage: "checkmark.circle.fill").foregroundStyle(LiteTokens.Color.success)
      }
      Spacer(minLength: LiteTokens.Space.s6)
      HStack {
        Spacer()
        Button(content.cancel, action: onCancel).buttonStyle(.lite(.bordered)).keyboardShortcut(.cancelAction)
        Button(content.send) {
          isSent = true
          onSend(email.trimmingCharacters(in: .whitespaces))
        }
        .buttonStyle(.lite)
        .keyboardShortcut(.defaultAction)
        .disabled(email.isEmpty)
      }
    }
    .padding(LiteTokens.Space.s6)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }
}
#endif
