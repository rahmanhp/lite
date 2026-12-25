import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteSingleSignOnBlock``. The defaults are an example: replace them with your own.
public struct LiteSingleSignOnContent {
  public var title = "Sign in with your company"
  public var lead = "Use your work email. We will open your company’s sign-in page."
  public var email = "Work email"
  public var hint = "We look up your company by the part after @."
  public var found: (_ company: String) -> String = { "You will continue at \($0)." }
  public var submit = "Continue"
  public var or = "or"
  public var passkey = "Use a passkey"
  public var password = "Sign in with a password"

  public init() {
    #if os(macOS)
    title = "Sign in with Your Company"
    passkey = "Use a Passkey"
    password = "Sign In with a Password"
    #endif
  }
}

/// Single sign-on by work email, which says where people go next, with a passkey and a password as other ways in.
public struct LiteSingleSignOnBlock: View {
  @State private var email: String
  let companyFor: (_ domain: String) -> String?
  let content: LiteSingleSignOnContent
  let onContinue: (_ email: String) -> Void
  let onPasskey: () -> Void
  let onPassword: () -> Void

  /// - Parameters:
  ///   - email: the email that is filled in at the start.
  ///   - companyFor: the name of the company with this domain, such as "example.com", or nil when you don't know it.
  public init(
    email: String = "",
    companyFor: @escaping (_ domain: String) -> String? = { _ in nil },
    content: LiteSingleSignOnContent = LiteSingleSignOnContent(),
    onContinue: @escaping (_ email: String) -> Void,
    onPasskey: @escaping () -> Void,
    onPassword: @escaping () -> Void
  ) {
    _email = State(initialValue: email)
    self.companyFor = companyFor
    self.content = content
    self.onContinue = onContinue
    self.onPasskey = onPasskey
    self.onPassword = onPassword
  }

  static func domain(of email: String) -> String? {
    let parts = email.trimmingCharacters(in: .whitespaces).lowercased().split(separator: "@", omittingEmptySubsequences: false)
    guard parts.count == 2, !parts[0].isEmpty, parts[1].dropFirst().dropLast().contains(".") else { return nil }
    return String(parts[1])
  }

  private var domain: String? { Self.domain(of: email) }

  public var body: some View {
    BlockColumn(title: content.title) {
      Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        Text(content.email).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
        field
        Text(domain.flatMap(companyFor).map(content.found) ?? content.hint)
          .font(.footnote)
          .foregroundStyle(LiteTokens.Color.fgMuted)
      }
      Button(content.submit, action: submit)
        .buttonStyle(.lite(.filled, fullWidth: true))
        .keyboardShortcut(.defaultAction)
        .disabled(domain == nil)
      HStack(spacing: LiteTokens.Space.s3) {
        line
        Text(content.or).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
        line
      }
      Button(action: onPasskey) { Label(content.passkey, systemImage: "person.badge.key") }
        .buttonStyle(.lite(.bordered, fullWidth: true))
      Button(content.password, action: onPassword)
        .buttonStyle(.lite(.plain))
        .frame(maxWidth: .infinity)
    }
  }

  private var field: some View {
    TextField(content.email, text: $email, prompt: Text(verbatim: ""))
      #if os(iOS)
      .textContentType(.username)
      .keyboardType(.emailAddress)
      .textInputAutocapitalization(.never)
      .submitLabel(.go)
      #endif
      .autocorrectionDisabled()
      .onSubmit(submit)
      .liteTextField()
  }

  private var line: some View {
    Rectangle().fill(LiteTokens.Color.line).frame(height: LiteTokens.Border.default)
  }

  private func submit() {
    if domain != nil { onContinue(email.trimmingCharacters(in: .whitespaces)) }
  }
}

/// One column: the whole width on iPhone, a narrow one in a window, where the title is part of the content.
private struct BlockColumn<Content: View>: View {
  let title: String
  @ViewBuilder let content: Content

  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        #if os(macOS)
        Text(title).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        #endif
        content
      }
      .padding(fillsWidth ? LiteTokens.Space.s4 : LiteTokens.Space.s6)
      .frame(maxWidth: 440)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(title)
  }
}

extension View {
  /// The title of a screen on iOS, of the window on macOS.
  fileprivate func blockTitle(_ title: String) -> some View {
    #if os(iOS)
    liteNavigationBar(title, largeTitle: false)
    #else
    navigationTitle(title)
    #endif
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif
