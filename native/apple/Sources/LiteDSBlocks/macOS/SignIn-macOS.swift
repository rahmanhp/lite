#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteSignInBlock``. The defaults are an example: replace them with your own.
public struct LiteSignInContent {
  public var title = "Sign In"
  public var heading = "Sign in to Lite"
  public var email = "Email"
  public var password = "Password"
  public var forgot = "Forgot password?"
  public var keep = "Keep me signed in"
  public var create = "Create Account…"
  public var signIn = "Sign In"

  public init() {}
}

/// Email and password in a small window, with ways to reset the password and to create an account. Return signs in.
public struct LiteSignInBlock: View {
  @State private var email: String
  @State private var password = ""
  @State private var keep = true
  let error: String?
  let content: LiteSignInContent
  let onSignIn: (_ email: String, _ password: String, _ keepSignedIn: Bool) -> Void
  let onForgot: () -> Void
  let onCreate: () -> Void

  /// - Parameters:
  ///   - email: the email that is filled in when the window opens.
  ///   - error: why the last try failed, such as "That email and password don't match."
  public init(
    email: String = "",
    error: String? = nil,
    content: LiteSignInContent = LiteSignInContent(),
    onSignIn: @escaping (_ email: String, _ password: String, _ keepSignedIn: Bool) -> Void,
    onForgot: @escaping () -> Void,
    onCreate: @escaping () -> Void
  ) {
    _email = State(initialValue: email)
    self.error = error
    self.content = content
    self.onSignIn = onSignIn
    self.onForgot = onForgot
    self.onCreate = onCreate
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      Text(content.heading).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      Grid(alignment: .leadingFirstTextBaseline, verticalSpacing: LiteTokens.Space.s3) {
        GridRow {
          label(content.email)
          TextField(content.email, text: $email).labelsHidden().liteTextField(isInvalid: error != nil)
        }
        GridRow {
          label(content.password)
          SecureField(content.password, text: $password).labelsHidden().liteTextField(isInvalid: error != nil)
        }
        if let error {
          GridRow {
            Color.clear.gridCellUnsizedAxes([.horizontal, .vertical])
            Text(error).foregroundStyle(LiteTokens.Color.danger)
          }
        }
        GridRow {
          Color.clear.gridCellUnsizedAxes([.horizontal, .vertical])
          HStack {
            Toggle(content.keep, isOn: $keep).toggleStyle(.liteCheckbox)
            Spacer()
            Button(content.forgot, action: onForgot).buttonStyle(.lite(.plain))
          }
        }
      }
      Spacer(minLength: LiteTokens.Space.s6)
      HStack {
        Spacer()
        Button(content.create, action: onCreate).buttonStyle(.lite(.bordered))
        Button(content.signIn) { onSignIn(email.trimmingCharacters(in: .whitespaces), password, keep) }
          .buttonStyle(.lite)
          .keyboardShortcut(.defaultAction)
          .disabled(email.isEmpty || password.isEmpty)
      }
    }
    .padding(LiteTokens.Space.s6)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  /// A label before its field. VoiceOver reads the title of the field, so it skips this one.
  private func label(_ text: String) -> some View {
    Text("\(text):").foregroundStyle(LiteTokens.Color.fg).gridColumnAlignment(.trailing).accessibilityHidden(true)
  }
}
#endif
