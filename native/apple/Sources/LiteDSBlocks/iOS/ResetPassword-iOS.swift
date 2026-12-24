#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteResetPasswordBlock``. The defaults are an example: replace them with your own.
public struct LiteResetPasswordContent {
  public var title = "Reset password"
  public var lead = "Enter the email you use for Lite. We’ll send a link to choose a new password."
  public var email = "Email"
  public var send = "Send link"
  public var note = "The link works for 30 minutes."
  public var sent = "Check your email for the link."

  public init() {}
}

/// Asks for the email and says that the link is sent. Say the same for an email you don't know, so nobody can find out who
/// has an account.
public struct LiteResetPasswordBlock: View {
  @State private var email: String
  @State private var isSent = false
  let content: LiteResetPasswordContent
  let onSend: (_ email: String) -> Void

  /// - Parameter email: the email that is filled in when the screen opens.
  public init(
    email: String = "",
    content: LiteResetPasswordContent = LiteResetPasswordContent(),
    onSend: @escaping (_ email: String) -> Void
  ) {
    _email = State(initialValue: email)
    self.content = content
    self.onSend = onSend
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          // VoiceOver reads the title of the field, so it skips this label.
          Text(content.email).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
          TextField(content.email, text: $email, prompt: Text(verbatim: ""))
            .textContentType(.username)
            .keyboardType(.emailAddress)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .submitLabel(.send)
            .onSubmit(send)
            .liteTextField()
        }
        Button(content.send, action: send)
          .buttonStyle(.lite(.filled, fullWidth: true))
          .disabled(email.isEmpty)
        if isSent {
          Label(content.sent, systemImage: "checkmark.circle.fill")
            .font(.footnote)
            .foregroundStyle(LiteTokens.Color.success)
        }
        Text(content.note).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .padding(LiteTokens.Space.s4)
    }
    .background(LiteTokens.Color.bg)
    .liteNavigationBar(content.title, largeTitle: false)
  }

  private func send() {
    guard !email.isEmpty else { return }
    isSent = true
    onSend(email.trimmingCharacters(in: .whitespaces))
  }
}
#endif
