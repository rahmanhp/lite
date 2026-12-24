#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteInviteTeamBlock``. The defaults are an example: replace them with your own.
public struct LiteInviteTeamContent {
  public var title = "Invite your team"
  public var lead = "Lite works better together. Invite people now or later from Settings."
  public var email = "Email"
  public var hint = "name@example.com"
  public var emailError = "Enter a full email, like name@example.com."
  public var share = "Share invite link"
  public var send = "Send invites"
  public var later = "Later"

  public init() {}
}

/// Invite people by email or with a link. A new empty field appears once the last one is filled in.
public struct LiteInviteTeamBlock: View {
  @State private var emails: [String]
  @State private var wrong: Set<Int> = []
  let link: URL?
  let content: LiteInviteTeamContent
  let onSend: (_ emails: [String]) -> Void
  let onLater: () -> Void

  /// - Parameters:
  ///   - emails: the emails that are filled in when the screen opens.
  ///   - link: the invite link for the share sheet; without it there is no share button.
  public init(
    emails: [String] = [],
    link: URL? = nil,
    content: LiteInviteTeamContent = LiteInviteTeamContent(),
    onSend: @escaping (_ emails: [String]) -> Void,
    onLater: @escaping () -> Void
  ) {
    _emails = State(initialValue: emails + [""])
    self.link = link
    self.content = content
    self.onSend = onSend
    self.onLater = onLater
  }

  private var filled: [String] {
    emails.map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
        ForEach(emails.indices, id: \.self, content: field)
        if let link {
          ShareLink(content.share, item: link).buttonStyle(.lite(.bordered, fullWidth: true))
        }
      }
      .padding(LiteTokens.Space.s4)
    }
    .safeAreaInset(edge: .bottom) {
      VStack(spacing: LiteTokens.Space.s2) {
        Button(content.send, action: send).buttonStyle(.lite(.filled, fullWidth: true)).disabled(filled.isEmpty)
        Button(content.later, action: onLater).buttonStyle(.lite(.plain))
      }
      .padding(LiteTokens.Space.s4)
      .background(LiteTokens.Color.bg)
    }
    .background(LiteTokens.Color.bg)
    .liteNavigationBar(content.title, largeTitle: false)
  }

  private func field(_ index: Int) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      // VoiceOver reads the title of the field, so it skips this label.
      Text(content.email).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
      TextField(content.email, text: email(index), prompt: Text(content.hint).foregroundColor(LiteTokens.Color.fgSubtle))
        .textContentType(.emailAddress)
        .keyboardType(.emailAddress)
        .textInputAutocapitalization(.never)
        .autocorrectionDisabled()
        .liteTextField(isInvalid: wrong.contains(index))
      if wrong.contains(index) {
        Text(content.emailError).font(.footnote).foregroundStyle(LiteTokens.Color.danger)
      }
    }
  }

  private func email(_ index: Int) -> Binding<String> {
    Binding {
      emails[index]
    } set: { text in
      emails[index] = text
      wrong.remove(index)
      if emails.last?.isEmpty == false { emails.append("") }
    }
  }

  private func send() {
    wrong = Set(emails.indices.filter { index in
      let email = emails[index].trimmingCharacters(in: .whitespaces)
      return !email.isEmpty && email.range(of: #"^\S+@\S+\.\S+$"#, options: .regularExpression) == nil
    })
    if wrong.isEmpty { onSend(filled) }
  }
}
#endif
