import LiteDS
import LiteDSBlocks
import LiteDSComponents
import SwiftUI

/// A block as an app has it: in its navigation, tab bar, sidebar or window.
struct BlockPage: View {
  static let names = [
    "block-sign-in",
    "block-sign-up",
    "block-reset-password",
    "block-two-step",
    "block-welcome-steps",
    "block-choose-plan",
    "block-invite-team",
    "block-checklist",
    "block-stats-overview",
    "block-recent-activity",
    "block-account-settings",
    "block-filtered-list",
    "block-team-members",
    "block-empty-state",
    "block-upgrade",
    "block-help",
    "block-app-shell",
    "block-feedback",
    "block-confirm-delete",
    "block-not-found",
    "block-list-detail",
    "block-whats-new",
  ].filter { isOnThisSystem($0) }
  let name: String

  /// A Mac app has its sidebar in the App shell block, so the list with its detail is only for iPhone and iPad.
  private static func isOnThisSystem(_ name: String) -> Bool {
    #if os(iOS)
    true
    #else
    name != "block-list-detail"
    #endif
  }

  #if os(iOS)
  @State private var isOn = true
  @State private var message: String? = "Saved to Projects"

  var body: some View {
    switch name {
    case "block-sign-in":
      NavigationStack { LiteSignInBlock(email: "ana@example.com", onSignIn: { _, _ in }, onForgot: {}, onCreate: {}) }
    case "block-sign-up": Pushed { LiteSignUpBlock { _, _, _ in } }
    case "block-reset-password": Pushed { LiteResetPasswordBlock(email: "ana@example.com") { _ in } }
    case "block-two-step": Pushed { LiteTwoStepBlock(code: "482", onVerify: { _ in }, onResend: {}) }
    case "block-welcome-steps": LiteWelcomeStepsBlock {}
    case "block-choose-plan": Pushed { LiteChoosePlanBlock(selected: "team") { _ in } }
    case "block-invite-team":
      Pushed { LiteInviteTeamBlock(emails: ["budi@example.com"], link: URL(string: "https://example.com/invite"), onSend: { _ in }, onLater: {}) }
    case "block-checklist":
      LiteAppShellBlock { _ in
        ScrollView { LiteChecklistBlock { _ in }.padding(LiteTokens.Space.s4) }
          .background(LiteTokens.Color.bg)
          .liteNavigationBar("Home")
      }
    case "block-stats-overview": LiteAppShellBlock { _ in LiteStatsOverviewBlock(period: 1) }
    case "block-recent-activity": LiteAppShellBlock { _ in LiteRecentActivityBlock(onOpen: { _ in }, onSeeAll: {}) }
    case "block-account-settings":
      NavigationStack { LiteAccountSettingsBlock(push: $isOn, emailUpdates: $isOn, onOpen: { _ in }, onSignOut: {}) }
    case "block-filtered-list": LiteAppShellBlock { _ in LiteFilteredListBlock { _ in } }
    case "block-team-members": Pushed { LiteTeamMembersBlock(onInvite: {}, onChangeRole: { _ in }, onRemove: { _ in }) }
    case "block-empty-state": LiteAppShellBlock { _ in LiteEmptyStateBlock {} }
    case "block-upgrade": Pushed { LiteUpgradeBlock(onStart: { _ in }, onRestore: {}) }
    case "block-help": Pushed { LiteHelpBlock {} }
    case "block-app-shell": LiteAppShellBlock(current: 2) { _ in LiteInboxExample() }
    case "block-feedback": Pushed { LiteFeedbackBlock(uploads: uploads, message: .constant(message)) }
    case "block-confirm-delete": Pushed { LiteConfirmDeleteBlock(isAsking: true, onRename: {}, onMove: {}, onDelete: {}) }
    case "block-not-found": Pushed { LiteNotFoundBlock {} }
    case "block-list-detail": LiteListDetailBlock(openID: "website") {}
    default: LiteWhatsNewBlock {}
    }
  }

  private var uploads: [LiteUpload] {
    (1...5).map { LiteUpload("photo-0\($0).jpg", isDone: $0 < 4) }
  }
  #else
  @State private var settings = LiteSettings()

  static func size(of name: String) -> CGSize {
    ["block-sign-in", "block-reset-password", "block-two-step", "block-checklist"].contains(name)
      ? CGSize(width: 480, height: 330) : shell.keys.contains(name) ? CGSize(width: 760, height: 440) : CGSize(width: 520, height: 400)
  }

  /// The pages that open from the sidebar, with the name of their place.
  private static let shell = [
    "block-stats-overview": "Overview", "block-recent-activity": "Activity", "block-filtered-list": "Customers",
    "block-team-members": "Members", "block-empty-state": "Projects", "block-app-shell": "All Notes",
    "block-confirm-delete": "Projects", "block-not-found": "Projects",
  ]

  var body: some View {
    if let place = Self.shell[name] {
      LiteAppShellBlock(selected: "notes", content: places(place)) { _ in block }
    } else {
      block
    }
  }

  private func places(_ first: String) -> LiteAppShellContent {
    var content = LiteAppShellContent()
    content.groups[0].destinations[0].name = first
    return content
  }

  @ViewBuilder
  private var block: some View {
    switch name {
    case "block-sign-in": LiteSignInBlock(email: "ana@example.com", onSignIn: { _, _, _ in }, onForgot: {}, onCreate: {})
    case "block-sign-up": LiteSignUpBlock(email: "ana@example", onCreate: { _, _, _ in }, onCancel: {})
    case "block-reset-password": LiteResetPasswordBlock(email: "ana@example.com", onSend: { _ in }, onCancel: {})
    case "block-two-step": LiteTwoStepBlock(code: "482", onVerify: { _ in }, onResend: {}, onCancel: {})
    case "block-welcome-steps": LiteWelcomeStepsBlock {}
    case "block-choose-plan": LiteChoosePlanBlock(selected: "pro", onContinue: { _ in }, onBack: {})
    case "block-invite-team":
      LiteInviteTeamBlock(
        invites: [LiteInvite(email: "andi@example.com", role: "Editor"), LiteInvite(email: "citra@example.com", role: "Viewer")],
        onSend: { _ in },
        onSkip: {}
      )
    case "block-checklist":
      LiteChecklistBlock { _ in }
        .padding(LiteTokens.Space.s5)
        .frame(maxHeight: .infinity, alignment: .top)
        .navigationTitle("Home")
    case "block-stats-overview": LiteStatsOverviewBlock(period: 1)
    case "block-recent-activity": LiteRecentActivityBlock(selected: "1041") { _ in }
    case "block-account-settings": LiteAccountSettingsBlock(settings: $settings, onChangePassword: {}, onSignOut: {})
    case "block-filtered-list": LiteFilteredListBlock(query: "Jakarta", selected: "3") { _ in }
    case "block-team-members": LiteTeamMembersBlock(onInvite: {}, onChangeRole: { _ in }, onRemove: { _ in })
    case "block-empty-state": LiteEmptyStateBlock {}
    case "block-upgrade": LiteUpgradeBlock(onStart: { _ in }, onRestore: {})
    case "block-help": LiteHelpBlock(open: "How do I invite my team?") {}
    case "block-app-shell": LiteNotesExample()
    case "block-feedback":
      LiteFeedbackBlock(
        done: 3,
        total: 5,
        timeLeft: "About 10 seconds left",
        finished: "2 notes exported to Documents",
        onCancel: {},
        onShow: {}
      )
    case "block-confirm-delete": LiteConfirmDeleteBlock(asking: "website") { _ in }
    case "block-not-found": LiteNotFoundBlock {}
    default: LiteWhatsNewBlock {}
    }
  }
  #endif
}

#if os(iOS)
/// A screen that people came to from another one, with Back in its bar.
private struct Pushed<Content: View>: View {
  @ViewBuilder let content: Content

  var body: some View {
    NavigationStack(path: .constant([0])) {
      Color.clear.navigationDestination(for: Int.self) { _ in content }
    }
  }
}
#endif
