#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteSignUpBlock``. The defaults are an example: replace them with your own.
public struct LiteSignUpContent {
  public var title = "Create Account"
  public var heading = "Create your account"
  public var name = "Name"
  public var email = "Email"
  public var emailError = "Enter a full email, like name@example.com."
  public var password = "Password"
  public var passwordHint = "At least 8 characters"
  public var agree = "I agree to the Terms and Privacy"
  public var cancel = "Cancel"
  public var create = "Create Account"

  public init() {}
}

/// Name, email, password and a checkbox for the terms. A wrong email is explained below its field.
public struct LiteSignUpBlock: View {
  private enum Field { case name, email, password }

  @State private var name = ""
  @State private var email: String
  @State private var password = ""
  @State private var agrees = false
  @State private var isEmailWrong: Bool
  @FocusState private var focus: Field?
  let content: LiteSignUpContent
  let onCreate: (_ name: String, _ email: String, _ password: String) -> Void
  let onCancel: () -> Void

  /// - Parameter email: the email that is filled in when the window opens.
  public init(
    email: String = "",
    content: LiteSignUpContent = LiteSignUpContent(),
    onCreate: @escaping (_ name: String, _ email: String, _ password: String) -> Void,
    onCancel: @escaping () -> Void
  ) {
    _email = State(initialValue: email)
    _isEmailWrong = State(initialValue: !email.isEmpty && !Self.isEmail(email))
    self.content = content
    self.onCreate = onCreate
    self.onCancel = onCancel
  }

  static func isEmail(_ text: String) -> Bool {
    text.trimmingCharacters(in: .whitespaces).range(of: #"^\S+@\S+\.\S+$"#, options: .regularExpression) != nil
  }

  private var isReady: Bool { !name.isEmpty && !email.isEmpty && password.count >= 8 && agrees }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      Text(content.heading).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      Grid(alignment: .leadingFirstTextBaseline, verticalSpacing: LiteTokens.Space.s3) {
        GridRow {
          label(content.name)
          TextField(content.name, text: $name).labelsHidden().focused($focus, equals: .name).liteTextField()
        }
        GridRow {
          label(content.email)
          TextField(content.email, text: $email)
            .labelsHidden()
            .focused($focus, equals: .email)
            .liteTextField(isInvalid: isEmailWrong)
        }
        if isEmailWrong {
          GridRow {
            Color.clear.gridCellUnsizedAxes([.horizontal, .vertical])
            Text(content.emailError).font(.callout).foregroundStyle(LiteTokens.Color.danger)
          }
        }
        GridRow {
          label(content.password)
          SecureField(
            content.password,
            text: $password,
            prompt: Text(content.passwordHint).foregroundColor(LiteTokens.Color.fgSubtle)
          )
          .labelsHidden()
          .focused($focus, equals: .password)
          .liteTextField()
        }
        GridRow {
          Color.clear.gridCellUnsizedAxes([.horizontal, .vertical])
          Toggle(content.agree, isOn: $agrees).toggleStyle(.liteCheckbox)
        }
      }
      Spacer(minLength: LiteTokens.Space.s6)
      HStack {
        Spacer()
        Button(content.cancel, action: onCancel).buttonStyle(.lite(.bordered)).keyboardShortcut(.cancelAction)
        Button(content.create, action: create)
          .buttonStyle(.lite)
          .keyboardShortcut(.defaultAction)
          .disabled(!isReady)
      }
    }
    .padding(LiteTokens.Space.s6)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private func create() {
    isEmailWrong = !Self.isEmail(email)
    if isEmailWrong {
      focus = .email
    } else {
      onCreate(name, email.trimmingCharacters(in: .whitespaces), password)
    }
  }

  /// A label before its field. VoiceOver reads the title of the field, so it skips this one.
  private func label(_ text: String) -> some View {
    Text("\(text):").foregroundStyle(LiteTokens.Color.fg).gridColumnAlignment(.trailing).accessibilityHidden(true)
  }
}
#endif
