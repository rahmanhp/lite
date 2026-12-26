import LiteDS
import SwiftUI

/// The words the navigation, overlay and feedback components say by themselves. Change the ones you need once, on the view
/// around them, for another language or tone: `.liteNavigationLabels(labels)`.
public struct LiteNavigationLabels: Sendable {
  public var open: @Sendable (_ name: String) -> String = { "Open \($0)" }
  public var close: @Sendable (_ name: String) -> String = { "Close \($0)" }
  public var back = "Back"
  public var next = "Next"
  public var done = "Done"
  public var closeOverlay = "Close"
  public var clear = "Clear selection"
  public var moreActions = "More actions"
  public var selected: @Sendable (_ count: Int) -> String = { "\($0) selected" }
  public var counter: @Sendable (_ index: Int, _ total: Int) -> String = { "\($0) of \($1)" }
  public var previousPicture = "Previous picture"
  public var nextPicture = "Next picture"
  public var zoomIn = "Zoom in"
  public var zoomOut = "Zoom out"
  public var showPicture: @Sendable (_ index: Int, _ name: String) -> String = { "Show picture \($0): \($1)" }
  public var skipTour = "Skip the tour"
  public var notifications = "Notifications"
  public var notificationsUnread: @Sendable (_ count: String) -> String = { "Notifications, \($0) unread" }
  public var all = "All"
  public var unread = "Unread"
  public var markAllRead = "Mark all as read"
  public var noNotifications = "No notifications"
  public var noNotificationsText = "New ones show up here."
  public var caughtUp = "You're all caught up"
  public var caughtUpText = "There is nothing left to read."
  public var picture = "Picture to crop"
  public var moveLeft = "Move left"
  public var moveRight = "Move right"
  public var moveUp = "Move up"
  public var moveDown = "Move down"
  public var zoom = "Zoom"
  public var keepHolding = "Keep holding"
  public var pressAgain = "Press again to confirm"
  public var working = "Working on it"
  public var usedOf: @Sendable (_ used: String, _ limit: String) -> String = { "\($0) of \($1)" }
  public var left: @Sendable (_ amount: String) -> String = { "\($0) left" }
  public var limitReached = "Limit reached"
  public var over: @Sendable (_ amount: String) -> String = { "\($0) over the limit" }
  public var days: @Sendable (_ count: Int) -> String = { $0 == 1 ? "day" : "days" }
  public var hours: @Sendable (_ count: Int) -> String = { $0 == 1 ? "hour" : "hours" }
  public var minutes: @Sendable (_ count: Int) -> String = { $0 == 1 ? "minute" : "minutes" }
  public var seconds: @Sendable (_ count: Int) -> String = { $0 == 1 ? "second" : "seconds" }
  public var timeIsUp = "Time is up"
  public var readingProgress = "Reading progress"
  public var backToTop = "Back to top"
  public var light = "Light"
  public var dark = "Dark"
  public var system = "System"
  public var theme = "Theme"
  public var toLight = "Switch to light"
  public var toDark = "Switch to dark"
  public var match = "Match"
  public var matchAll = "all of these"
  public var matchAny = "any of these"
  public var field = "Field"
  public var rule = "Rule"
  public var value = "Value"
  public var chooseDate = "Choose a date"
  public var cancel = "Cancel"
  public var choose = "Choose"
  public var addCondition = "Add condition"
  public var addGroup = "Add group"
  public var removeCondition: @Sendable (_ index: Int) -> String = { "Remove condition \($0)" }
  public var removeGroup = "Remove group"
  public var noConditions = "No conditions yet, so everything shows."
  public var comparison: @Sendable (_ operator: LiteFilterOperator) -> String = { $0.words }

  /// The English words.
  public init() {}
}

private struct LiteNavigationLabelsKey: EnvironmentKey {
  static let defaultValue = LiteNavigationLabels()
}

extension EnvironmentValues {
  var liteNavigationLabels: LiteNavigationLabels {
    get { self[LiteNavigationLabelsKey.self] }
    set { self[LiteNavigationLabelsKey.self] = newValue }
  }
}

extension View {
  /// Your own words for the navigation, overlay and feedback components inside this view.
  public func liteNavigationLabels(_ labels: LiteNavigationLabels) -> some View {
    environment(\.liteNavigationLabels, labels)
  }
}

/// An action with an icon and a name.
public struct LiteAction {
  public var name: String
  public var systemImage: String
  public var tone: LiteDataTone
  public var isEnabled: Bool
  public var action: () -> Void

  public init(
    _ name: String, systemImage: String, tone: LiteDataTone = .neutral, isEnabled: Bool = true, action: @escaping () -> Void
  ) {
    self.name = name
    self.systemImage = systemImage
    self.tone = tone
    self.isEnabled = isEnabled
    self.action = action
  }

  /// The color of its icon and name.
  var color: Color { !isEnabled ? LiteTokens.Color.fgSubtle : tone == .neutral ? LiteTokens.Color.fg : tone.solid }
}

// MARK: - Pieces the navigation components share

extension View {
  /// The look of things that float over the page: a thin line and a soft shadow.
  func floating(_ radius: CGFloat) -> some View {
    let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
    return clipShape(shape)
      .background { shape.fill(LiteTokens.Color.bg).shadow(color: .black.opacity(0.12), radius: 12, y: 4) }
      .overlay { shape.strokeBorder(LiteTokens.Color.line, lineWidth: 1).allowsHitTesting(false) }
  }

  /// The shape of the focus ring. iOS draws its own.
  private func focusRing(_ shape: some Shape) -> some View {
    #if os(macOS)
    contentShape(.focusEffect, shape)
    #else
    self
    #endif
  }

  /// Return and Space do the same as a click, for controls people drag or hold.
  @ViewBuilder
  func confirmsWithKeys(_ isEnabled: Bool, shape: some Shape, action: @escaping () -> Void) -> some View {
    if #available(iOS 17, macOS 14, *) {
      // Like a system button: a click gives it no focus ring, the Tab key does.
      focusRing(shape).focusable(isEnabled, interactions: .activate).onKeyPress(keys: [.return, .space]) { _ in
        action()
        return .handled
      }
    } else {
      self
    }
  }
}

/// A short tap in the hand on an iPhone when something is confirmed.
@MainActor
func tapHand() {
  #if os(iOS)
  UINotificationFeedbackGenerator().notificationOccurred(.success)
  #endif
}

/// Builds its content again for every step of the way when `share` animates between 0 and 1. For looks that follow the way
/// itself, and for text and pictures that have to stay together: SwiftUI would move each of them on its own.
struct Stepwise<Content: View>: View, Animatable {
  var share: CGFloat
  @ViewBuilder let content: (CGFloat) -> Content

  var animatableData: CGFloat {
    get { share }
    set { share = newValue }
  }

  var body: some View {
    content(share).transaction { if share != 0, share != 1 { $0.animation = nil } }
  }
}

extension CGFloat {
  /// Between two values; the lower one wins when there is no room.
  func between(_ low: CGFloat, _ high: CGFloat) -> CGFloat { Swift.max(low, Swift.min(self, high)) }

  /// From here to `end`, for a share from 0 to 1.
  func to(_ end: CGFloat, _ share: CGFloat) -> CGFloat { self + (end - self) * share }
}
