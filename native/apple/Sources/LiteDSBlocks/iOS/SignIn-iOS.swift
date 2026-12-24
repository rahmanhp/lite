#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteSignInBlock``. The defaults are an example: replace them with your own.
public struct LiteSignInContent {
  public var title = "Sign in"
  public var lead = "Welcome back. Enter your details."
  public var email = "Email"
  public var password = "Password"
  public var signIn = "Sign in"
  public var forgot = "Forgot password?"
  public var newHere = "New to Lite?"
  public var create = "Create an account"

  public init() {}
}

/// Email and password, with ways to reset the password and to create an account.
public struct LiteSignInBlock: View {
  private enum Field { case email, password }

  @State private var email: String
  @State private var password = ""
  @FocusState private var focus: Field?
  let error: String?
  let content: LiteSignInContent
  let onSignIn: (_ email: String, _ password: String) -> Void
  let onForgot: () -> Void
  let onCreate: () -> Void

  /// - Parameters:
  ///   - email: the email that is filled in when the screen opens.
  ///   - error: why the last try failed, such as "That email and password don't match."
  public init(
    email: String = "",
    error: String? = nil,
    content: LiteSignInContent = LiteSignInContent(),
    onSignIn: @escaping (_ email: String, _ password: String) -> Void,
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

  private var isReady: Bool { !email.isEmpty && !password.isEmpty }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
        labeled(content.email) {
          TextField(content.email, text: $email, prompt: Text(verbatim: ""))
            .textContentType(.username)
            .keyboardType(.emailAddress)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .submitLabel(.next)
            .focused($focus, equals: .email)
            .onSubmit { focus = .password }
            .liteTextField(isInvalid: error != nil)
        }
        labeled(content.password) {
          SecureField(content.password, text: $password, prompt: Text(verbatim: ""))
            .textContentType(.password)
            .submitLabel(.go)
            .focused($focus, equals: .password)
            .onSubmit(signIn)
            .liteTextField(isInvalid: error != nil)
        }
        if let error {
          Text(error).font(.footnote).foregroundStyle(LiteTokens.Color.danger)
        }
        Button(content.signIn, action: signIn)
          .buttonStyle(.lite(.filled, fullWidth: true))
          .disabled(!isReady)
        Button(content.forgot, action: onForgot)
          .buttonStyle(.lite(.plain))
          .frame(maxWidth: .infinity)
      }
      .padding(LiteTokens.Space.s4)
    }
    .safeAreaInset(edge: .bottom) {
      HStack {
        Text(content.newHere).foregroundStyle(LiteTokens.Color.fgMuted)
        Button(content.create, action: onCreate).buttonStyle(.lite(.plain))
      }
      .font(.subheadline)
      .frame(maxWidth: .infinity)
      .background(LiteTokens.Color.bg)
    }
    .background(LiteTokens.Color.bg)
    .liteNavigationBar(content.title)
  }

  private func signIn() {
    guard isReady else { return }
    onSignIn(email.trimmingCharacters(in: .whitespaces), password)
  }

  /// A label above its field. VoiceOver reads the title of the field, so it skips this one.
  private func labeled<Content: View>(_ label: String, @ViewBuilder field: () -> Content) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Text(label).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
      field()
    }
  }
}
#endif
