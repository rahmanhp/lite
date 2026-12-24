#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteSignUpBlock``. The defaults are an example: replace them with your own.
public struct LiteSignUpContent {
  public var title = "Create account"
  public var name = "Name"
  public var email = "Email"
  public var emailError = "Enter a full email, like name@example.com."
  public var password = "Password"
  public var passwordHint = "At least 8 characters"
  public var agree = "I agree to the Terms"
  public var create = "Create account"

  public init() {}
}

/// Name, email, password and a switch for the terms. The button works once everything is filled in; a wrong email is
/// explained below its field.
public struct LiteSignUpBlock: View {
  private enum Field { case name, email, password }

  @State private var name = ""
  @State private var email = ""
  @State private var password = ""
  @State private var agrees = false
  @State private var isEmailWrong = false
  @FocusState private var focus: Field?
  let content: LiteSignUpContent
  let onCreate: (_ name: String, _ email: String, _ password: String) -> Void

  public init(
    content: LiteSignUpContent = LiteSignUpContent(),
    onCreate: @escaping (_ name: String, _ email: String, _ password: String) -> Void
  ) {
    self.content = content
    self.onCreate = onCreate
  }

  private var isReady: Bool { !name.isEmpty && !email.isEmpty && password.count >= 8 && agrees }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        labeled(content.name) {
          TextField(content.name, text: $name, prompt: Text(verbatim: ""))
            .textContentType(.name)
            .submitLabel(.next)
            .focused($focus, equals: .name)
            .onSubmit { focus = .email }
            .liteTextField()
        }
        labeled(content.email) {
          TextField(content.email, text: $email, prompt: Text(verbatim: ""))
            .textContentType(.emailAddress)
            .keyboardType(.emailAddress)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .submitLabel(.next)
            .focused($focus, equals: .email)
            .onSubmit { focus = .password }
            .liteTextField(isInvalid: isEmailWrong)
          if isEmailWrong {
            Text(content.emailError).font(.footnote).foregroundStyle(LiteTokens.Color.danger)
          }
        }
        labeled(content.password) {
          SecureField(
            content.password,
            text: $password,
            prompt: Text(content.passwordHint).foregroundColor(LiteTokens.Color.fgSubtle)
          )
          .textContentType(.newPassword)
          .focused($focus, equals: .password)
          .liteTextField()
        }
        Toggle(content.agree, isOn: $agrees).toggleStyle(.lite)
        Button(content.create, action: create)
          .buttonStyle(.lite(.filled, fullWidth: true))
          .disabled(!isReady)
      }
      .padding(LiteTokens.Space.s4)
    }
    .background(LiteTokens.Color.bg)
    .liteNavigationBar(content.title, largeTitle: false)
  }

  private func create() {
    let address = email.trimmingCharacters(in: .whitespaces)
    isEmailWrong = address.range(of: #"^\S+@\S+\.\S+$"#, options: .regularExpression) == nil
    if isEmailWrong {
      focus = .email
    } else {
      onCreate(name, address, password)
    }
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
