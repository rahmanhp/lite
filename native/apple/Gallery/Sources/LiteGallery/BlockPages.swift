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
    "block-single-sign-on",
    "block-accept-invite",
    "block-verify-email",
    "block-account-switcher",
    "block-profile-settings",
    "block-notification-settings",
    "block-security-settings",
    "block-appearance-settings",
    "block-workspace-settings",
    "block-connected-apps",
    "block-privacy-data",
    "block-no-results",
    "block-load-error",
    "block-access-denied",
    "block-offline",
    "block-update-required",
    "block-loading-page",
    "block-permission-request",
    "block-chat-app",
    "block-assistant-home",
    "block-answer-with-sources",
    "block-assistant-panel",
    "block-share-conversation",
    "block-assistant-memory",
    "block-knowledge-sources",
    "block-record-panel",
    "block-access-requests",
    "block-payment-methods",
    "block-billing-history",
    "block-user-profile",
    "block-direct-messages",
    "block-help-center",
    "block-csv-import",
    "block-expandable-table",
    "block-roles-permissions",
    "block-voice-assistant",
    "block-voice-ended",
    "block-research-plan",
    "block-research-work",
    "block-research-report",
    "block-image-studio",
    "block-agent-overview",
    "block-approvals-inbox",
    "block-agent-workspace",
    "block-run-trace",
    "block-workflow-builder",
    "block-writing-assistant",
    "block-agent-setup",
    "block-people-directory",
    "block-share-dialog",
    "block-book-meeting",
    "block-book-guest",
    "block-product-catalog",
    "block-cart",
    "block-checkout",
    "block-product-reviews",
    "block-search-page",
    "block-survey-score",
    "block-survey-reasons",
    "block-api-keys",
    "block-kanban-board",
    "block-project-home",
    "block-team-calendar",
    "block-file-browser",
    "block-task-detail",
    "block-product-detail",
    "block-orders",
    "block-order-tracking",
    "block-social-feed",
    "block-audio-page",
    "block-video-page",
    "block-column-chooser",
    "block-editable-sheet",
    "block-audit-log",
    "block-project-timeline",
    "block-document-review",
    "block-analytics-dashboard",
    "block-metric-detail",
    "block-goals-progress",
    "block-period-comparison",
    "block-conversion-funnel",
    "block-ai-usage",
    "block-cohort-retention",
    "block-limit-reached",
    "block-product-tour",
    "block-bulk-edit",
    "block-note-editor",
    "block-notifications-inbox",
    "block-mail-inbox",
    "block-plan-usage",
    "block-photo-gallery",
    "block-article-reader",
    "block-service-status",
    "block-saved-views",
    "block-whats-new",
  ].filter { isOnThisSystem($0) }
  let name: String

  /// A Mac app has its sidebar in the App shell block, so the list with its detail is only for iPhone and iPad. The wide tables
  /// are only for the Mac.
  private static func isOnThisSystem(_ name: String) -> Bool {
    #if os(iOS)
    ![
      "block-csv-import", "block-expandable-table", "block-roles-permissions", "block-workflow-builder", "block-api-keys",
      "block-column-chooser", "block-editable-sheet", "block-audit-log", "block-project-timeline", "block-document-review",
      "block-cohort-retention", "block-saved-views",
    ].contains(name)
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
    case "block-whats-new": LiteWhatsNewBlock {}
    case "block-loading-page", "block-assistant-home", "block-offline", "block-load-error":
      LiteAppShellBlock { _ in SharedBlock(name: name) }
    case "block-accept-invite", "block-verify-email", "block-update-required", "block-permission-request", "block-chat-app",
      "block-account-switcher", "block-share-conversation", "block-direct-messages", "block-voice-assistant", "block-voice-ended",
      "block-share-dialog", "block-book-meeting", "block-book-guest", "block-note-editor", "block-notifications-inbox",
      "block-mail-inbox":
      SharedBlock(name: name)
    default: Pushed { SharedBlock(name: name) }
    }
  }

  private var uploads: [LiteUpload] {
    (1...5).map { LiteUpload("photo-0\($0).jpg", isDone: $0 < 4) }
  }
  #else
  @State private var settings = LiteSettings()
  @State private var permissions = LiteRolePermission.examples
  @State private var steps = LiteWorkflowItem.examples
  @State private var newKey: LiteNewApiKey? = LiteNewApiKey(name: "Website", secret: "lite_example_7Qm2vX9cTb4LpR8s")

  static func size(of name: String) -> CGSize {
    let forms = ["block-connected-apps", "block-privacy-data", "block-knowledge-sources", "block-help-center"]
    if name.hasSuffix("-settings") || forms.contains(name) {
      return CGSize(width: 520, height: 560)
    }
    if ["block-agent-setup", "block-checkout", "block-product-reviews", "block-share-dialog"].contains(name) {
      return CGSize(width: 560, height: 700)
    }
    if ["block-people-directory", "block-search-page", "block-cart", "block-writing-assistant", "block-api-keys"].contains(name) {
      return CGSize(width: 600, height: 560)
    }
    if DataBlock.names.contains(name) { return CGSize(width: 860, height: 640) }
    if name == "block-product-catalog" || name == "block-book-meeting" { return CGSize(width: 760, height: 640) }
    if name == "block-direct-messages" || name == "block-record-panel" || name == "block-expandable-table" {
      return CGSize(width: 760, height: 440)
    }
    if ["block-access-requests", "block-payment-methods", "block-billing-history", "block-user-profile"].contains(name) {
      return CGSize(width: 520, height: 500)
    }
    let agents = ["block-image-studio", "block-agent-overview", "block-agent-workspace", "block-run-trace", "block-workflow-builder"]
    if agents.contains(name) { return CGSize(width: 820, height: 560) }
    if name.hasPrefix("block-research") || name == "block-approvals-inbox" { return CGSize(width: 600, height: 560) }
    if name.hasPrefix("block-voice") { return CGSize(width: 520, height: 500) }
    if name == "block-csv-import" || name == "block-roles-permissions" { return CGSize(width: 600, height: 440) }
    if name == "block-chat-app" || name == "block-assistant-panel" { return CGSize(width: 760, height: 480) }
    if name == "block-update-required" { return CGSize(width: 520, height: 460) }
    if name == "block-account-switcher" { return CGSize(width: 300, height: 330) }
    return ["block-sign-in", "block-reset-password", "block-two-step", "block-checklist"].contains(name)
      ? CGSize(width: 480, height: 330) : shell.keys.contains(name) ? CGSize(width: 760, height: 440) : CGSize(width: 520, height: 400)
  }

  /// The pages that open from the sidebar, with the name of their place.
  private static let shell = [
    "block-stats-overview": "Overview", "block-recent-activity": "Activity", "block-filtered-list": "Customers",
    "block-team-members": "Members", "block-empty-state": "Projects", "block-app-shell": "All Notes",
    "block-confirm-delete": "Projects", "block-not-found": "Projects", "block-offline": "Projects", "block-load-error": "Projects",
    "block-loading-page": "Projects", "block-no-results": "Projects", "block-assistant-home": "Assistant",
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
    case "block-whats-new": LiteWhatsNewBlock {}
    case "block-csv-import": LiteCsvImportBlock(csv: LiteCsvImportContent().exampleText) { _ in }
    case "block-expandable-table": LiteExpandableTableBlock(open: ["LT-2041"])
    case "block-roles-permissions": LiteRolesPermissionsBlock(permissions: $permissions)
    case "block-workflow-builder": LiteWorkflowBuilderBlock(steps: $steps, testing: 2, selection: "sort") {}
    case "block-api-keys":
      LiteApiKeysBlock(keys: LiteApiKey.examples, newKey: $newKey, onCreate: { _, _ in }, onRemove: { _ in })
    default: SharedBlock(name: name)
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

/// The blocks that are the same code on iOS and macOS.
private struct SharedBlock: View {
  let name: String
  @State private var isOn = true
  @State private var isOff = false
  @State private var account: String? = "ana"
  @State private var profile = LiteProfile(
    name: "Ana Putri",
    role: "Product designer",
    about: "I design the parts of Lite that you never notice.",
    timeZone: "Jakarta (GMT+7)"
  )
  @State private var events = LiteNotificationEvent.examples
  @State private var quietHours = LiteQuietHours(isOn: true, from: Self.time(22), to: Self.time(7))
  @State private var theme = LiteThemeChoice.system
  @State private var workspace = LiteWorkspace(name: "Lite Design", address: "design", language: "English")
  @State private var query = "websit redesing"
  @State private var filters = ["Status: Done", "Owner: Ana"]
  @State private var chat: String? = "launch"
  @State private var rating: LiteMessageRating?
  @State private var memories = LiteMemory.examples
  @State private var sources = LiteKnowledgeSource.examples
  @State private var defaultMethod = "card-1"
  @State private var picture: String? = "2"
  @State private var version = 1
  @State private var invitation = LiteRichText(html: "<p>Hi all, we are holding an open day on Friday 15 January. Please come.</p>")
  @State private var suggestion: LiteWritingSuggestion? = LiteWritingSuggestion(
    helpName: "Friendlier",
    text: LiteRichText(
      html: "<p>Hi all, on <strong>Friday 15 January</strong> our doors are open, and we would love to see you.</p>"
    )
  )
  @State private var cart = LiteCartItem.examples
  @State private var word = "launch"

  private let voice = LiteVoiceAssistantContent().talk
  private let tasks = LiteAgentWorkspaceContent().tasks
  private let pictures = (1...4).map { LiteGeneratedImage(id: "\($0)", description: "Quiet hills \($0)", image: Self.hills($0)) }

  /// Three hills, a little different each time.
  private static func hills(_ number: Int) -> Image {
    Image(size: CGSize(width: 240, height: 240)) { context in
      context.fill(Path(CGRect(x: 0, y: 0, width: 240, height: 240)), with: .color(Color(red: 0.86, green: 0.92, blue: 1)))
      for i in 0..<3 {
        let shift = CGFloat((i * 90 + number * 55) % 240)
        let hill = CGRect(x: shift - 200, y: 100 + CGFloat(i) * 40, width: 360, height: 260)
        context.fill(Path(ellipseIn: hill), with: .color(Color(red: 0.15, green: 0.4, blue: 0.9).opacity(0.3 + Double(i) * 0.2)))
      }
    }
  }

  private static func time(_ hour: Int) -> Date {
    Calendar.current.date(bySettingHour: hour, minute: 0, second: 0, of: Date()) ?? Date()
  }

  private let turns = [
    LiteChatTurn(id: "1", text: "We launch on Tuesday. What should I post on Monday?", isFromUser: true),
    LiteChatTurn(
      id: "2",
      text: "Post one picture and one line that says what changes for people. Keep the name and the price for Tuesday."
    ),
  ]

  private func research(_ stage: LiteResearchStage) -> some View {
    LiteResearchReportBlock(stage: stage, onStart: {}, onReset: {}, onOpenSource: { _ in }, onDownload: {})
  }

  var body: some View {
    switch name {
    case "block-single-sign-on":
      LiteSingleSignOnBlock(
        email: "ana@example.com",
        companyFor: { _ in "Lite Design" },
        onContinue: { _ in },
        onPasskey: {},
        onPassword: {}
      )
    case "block-accept-invite": LiteAcceptInviteBlock(onJoin: {}, onDecline: {}, onChangeAccount: {})
    case "block-verify-email": LiteVerifyEmailBlock(onOpenEmail: {}, onResend: {}, onChangeEmail: {})
    case "block-account-switcher": LiteAccountSwitcherBlock(selection: $account, onAdd: {}, onSignOut: {})
    case "block-profile-settings": LiteProfileSettingsBlock(profile: $profile, onChangePhoto: {})
    case "block-notification-settings": LiteNotificationSettingsBlock(events: $events, quietHours: $quietHours)
    case "block-security-settings":
      LiteSecuritySettingsBlock(
        twoStep: $isOn,
        onAddPasskey: {},
        onRemovePasskey: { _ in },
        onSignOut: { _ in },
        onSignOutAll: {}
      )
    case "block-appearance-settings": LiteAppearanceSettingsBlock(theme: $theme, isCompact: $isOff)
    case "block-workspace-settings": LiteWorkspaceSettingsBlock(workspace: $workspace, onChangeLogo: {}, onDelete: {})
    case "block-connected-apps": LiteConnectedAppsBlock(onConnect: { _ in }, onDisconnect: { _ in })
    case "block-privacy-data":
      LitePrivacyDataBlock(statistics: $isOn, tips: $isOff, isRequested: true, onRequest: { _ in }, onDelete: {})
    case "block-no-results":
      LiteNoResultsBlock(
        query: $query,
        filters: $filters,
        matches: ["Website redesign", "Website copy", "Redesign notes"],
        onOpen: { _ in }
      )
    case "block-load-error": LiteLoadErrorBlock(showsDetails: true, onRetry: {})
    case "block-access-denied": LiteAccessDeniedBlock(onRequest: { _ in }, onChangeAccount: {})
    case "block-offline": LiteOfflineBlock(connection: .offline, onOpen: { _ in })
    case "block-update-required": LiteUpdateRequiredBlock(onUpdate: {}, onHelp: {})
    case "block-loading-page": LiteLoadingPageBlock()
    case "block-permission-request":
      LitePermissionRequestBlock(allowed: ["notifications"], onSetUp: { _ in }, onContinue: {})
    case "block-record-panel": LiteRecordPanelBlock(openID: "biru", onMessage: { _ in }, onEdit: { _ in })
    case "block-access-requests": LiteAccessRequestsBlock(onApprove: { _, _ in }, onDecline: { _ in }, onUndo: { _ in })
    case "block-payment-methods":
      LitePaymentMethodsBlock(
        methods: LitePaymentMethod.examples,
        defaultID: $defaultMethod,
        onUpdate: { _ in },
        onRemove: { _ in },
        onAdd: {}
      )
    case "block-billing-history": LiteBillingHistoryBlock(onDownload: { _ in }, onRetry: { _ in })
    case "block-user-profile":
      LiteUserProfileBlock(isFollowing: $isOff, onMessage: {}, onOpenSite: {}, onOpenWork: { _ in })
    case "block-direct-messages":
      LiteDirectMessagesBlock(chats: LiteDirectChat.examples, openID: "bima", onOpen: { _ in }, onSend: { _, _ in })
    case "block-voice-assistant":
      LiteVoiceAssistantBlock(
        state: .speaking,
        said: Array(voice.prefix(2)),
        time: "0:08",
        level: 0.6,
        isMuted: $isOff,
        onStart: {},
        onEnd: {}
      )
    case "block-voice-ended":
      LiteVoiceAssistantBlock(state: .ended, said: voice, time: "0:19", isMuted: $isOff, onStart: {}, onEnd: {})
    case "block-research-plan": research(.plan)
    case "block-research-work": research(.work(step: 1))
    case "block-research-report": research(.report)
    case "block-image-studio":
      LiteImageStudioBlock(images: pictures, selection: $picture, onCreate: { _ in }, onStop: {}, onMore: { _ in }, onDownload: { _ in })
    case "block-agent-overview":
      LiteAgentOverviewBlock(
        agents: LiteAgentState.examples,
        onStart: { _ in },
        onStop: { _ in },
        onAnswer: { _ in },
        onAdd: {}
      )
    case "block-approvals-inbox": LiteApprovalsInboxBlock(answers: [:], onAnswer: { _, _ in })
    case "block-agent-workspace":
      LiteAgentWorkspaceBlock(
        turns: LiteAgentWorkspaceContent().turns,
        tasks: tasks,
        publish: .waiting,
        version: $version,
        versions: 2,
        onPublish: { _ in },
        onSend: { _ in },
        onStop: {}
      )
    case "block-run-trace": LiteRunTraceBlock(onRunAgain: {})
    case "block-help-center": LiteHelpCenterBlock(onOpenTopic: { _ in }, onOpenArticle: { _ in }, onContact: {})
    case "block-writing-assistant", "block-agent-setup", "block-people-directory", "block-share-dialog", "block-book-meeting",
      "block-book-guest", "block-product-catalog", "block-cart", "block-checkout", "block-product-reviews", "block-search-page",
      "block-survey-score", "block-survey-reasons":
      inputs
    case let name where DataBlock.names.contains(name): DataBlock(name: name)
    default: assistant
    }
  }

  @ViewBuilder
  private var inputs: some View {
    switch name {
    case "block-writing-assistant": LiteWritingAssistantBlock(text: $invitation, suggestion: $suggestion, onHelp: { _ in })
    case "block-agent-setup": LiteAgentSetupBlock(onTest: { _ in }, onCreate: { _ in })
    case "block-people-directory": LitePeopleDirectoryBlock(onOpen: { _ in }, onMail: { _ in })
    case "block-share-dialog":
      LiteShareDialogBlock(
        members: [
          LiteShareMember(LitePerson(id: "ana", name: "Ana Putri", details: "ana@example.com"), role: nil),
          LiteShareMember(LitePerson(id: "bima", name: "Bima Surya", details: "bima@example.com"), role: 2),
        ],
        isPublic: $isOff,
        onInvite: { _, _ in },
        onChangeRole: { _, _ in },
        onRemove: { _ in }
      )
    case "block-book-meeting": LiteBookMeetingBlock(times: { _ in ["9:00", "9:30", "11:00", "13:30", "16:00"] }, onBook: { _ in })
    case "block-book-guest": LiteBookMeetingBlock(time: "9:30", times: { _ in [] }, onBook: { _ in })
    case "block-product-catalog": LiteProductCatalogBlock(cart: ["mug": 2], onAdd: { _ in }, onOpen: { _ in })
    case "block-cart": LiteCartBlock(items: $cart, discount: 0.1, onCheckout: {}, onShop: {})
    case "block-checkout": LiteCheckoutBlock(paidEmail: nil, onPay: { _ in }, onDone: {})
    case "block-product-reviews": LiteProductReviewsBlock(reviews: LiteReview.examples, onPost: { _, _ in })
    case "block-search-page": LiteSearchPageBlock(query: $word, onOpen: { _ in })
    case "block-survey-score": LiteFeedbackSurveyBlock(score: 4, onSend: { _ in }, onClose: {})
    default: LiteFeedbackSurveyBlock(step: 2, score: 4, onSend: { _ in }, onClose: {})
    }
  }

  @ViewBuilder
  private var assistant: some View {
    switch name {
    case "block-chat-app":
      LiteChatAppBlock(
        conversations: [
          LiteConversationItem(id: "launch", title: "Launch week plan", date: Date()),
          LiteConversationItem(id: "names", title: "Names for the new plan", date: Date(timeIntervalSinceNow: -400_000)),
          LiteConversationItem(id: "survey", title: "Survey questions", date: Date(timeIntervalSinceNow: -4_000_000)),
        ],
        selection: $chat,
        messages: turns,
        onNew: {},
        onDelete: { _ in },
        onSend: { _, _ in },
        onStop: {}
      )
    case "block-assistant-home": LiteAssistantHomeBlock(onSend: { _ in }, onAdd: {}, onOpenChat: { _ in }, onSeeAll: {})
    case "block-answer-with-sources":
      ScrollView {
        LiteAnswerWithSourcesBlock(rating: $rating, onAsk: { _ in }, onOpenSource: { _ in }).padding(LiteTokens.Space.s4)
      }
      .background(LiteTokens.Color.bg)
    case "block-assistant-panel":
      LiteAssistantPanelBlock(
        isOpen: $isOn,
        messages: [LiteChatTurn(id: "1", text: "Summarize it", isFromUser: true)],
        isWriting: true,
        onSend: { _ in },
        onStop: {}
      ) {
        Text("Revenue grew 12% compared with the second quarter.")
          .padding(LiteTokens.Space.s4)
          .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
      }
    case "block-share-conversation": LiteShareConversationBlock { _, _ in }
    case "block-assistant-memory": LiteAssistantMemoryBlock(isOn: $isOn, memories: $memories)
    default: LiteKnowledgeSourcesBlock(sources: $sources, onRetry: { _ in }, onAdd: {})
    }
  }
}
