import LiteDS
import LiteDSComponents
import SwiftUI

/// Something that can notify people, in ``LiteNotificationSettingsBlock``, and the channels it uses.
public struct LiteNotificationEvent: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  public var email: Bool
  public var push: Bool

  public init(id: String, name: String, details: String, email: Bool, push: Bool) {
    self.id = id
    self.name = name
    self.details = details
    self.email = email
    self.push = push
  }

  /// Events to start with. They are an example: replace them with your own.
  public static let examples = [
    LiteNotificationEvent(id: "mentions", name: "Mentions", details: "When someone writes your name.", email: true, push: true),
    LiteNotificationEvent(id: "tasks", name: "Assigned tasks", details: "When a task becomes yours.", email: true, push: true),
    LiteNotificationEvent(id: "comments", name: "Comments", details: "On projects you follow.", email: false, push: true),
    LiteNotificationEvent(id: "summary", name: "Weekly summary", details: "Every Monday morning.", email: true, push: false),
  ]
}

/// When push notifications wait. Only the time of the dates counts.
public struct LiteQuietHours: Equatable {
  public var isOn: Bool
  public var from: Date
  public var to: Date

  public init(isOn: Bool, from: Date, to: Date) {
    self.isOn = isOn
    self.from = from
    self.to = to
  }
}

/// The words of ``LiteNotificationSettingsBlock``. The defaults are an example: replace them with your own.
public struct LiteNotificationSettingsContent {
  public var title = "Notifications"
  public var lead = "Choose what reaches you, and where."
  public var email = "Email"
  public var push = "Push"
  public var choice: (_ event: String, _ channel: String) -> String = { "\($0) by \($1.lowercased())" }
  public var quiet = "Quiet hours"
  public var quietDetails = "Hold push notifications while you rest."
  public var from = "From"
  public var to = "To"

  public init() {}
}

/// Events with a button for each channel, and quiet hours for push. A change works at once.
public struct LiteNotificationSettingsBlock: View {
  @Binding var events: [LiteNotificationEvent]
  @Binding var quietHours: LiteQuietHours
  let content: LiteNotificationSettingsContent

  /// - Parameter events: start with ``LiteNotificationEvent/examples``.
  public init(
    events: Binding<[LiteNotificationEvent]>,
    quietHours: Binding<LiteQuietHours>,
    content: LiteNotificationSettingsContent = LiteNotificationSettingsContent()
  ) {
    _events = events
    _quietHours = quietHours
    self.content = content
  }

  public var body: some View {
    Form {
      LiteSection(content.lead) {
        ForEach($events) { $event in
          HStack(spacing: LiteTokens.Space.s2) {
            RowText(title: event.name, details: event.details)
            channel(content.email, systemImage: "envelope", of: event.name, isOn: $event.email)
            channel(content.push, systemImage: "bell", of: event.name, isOn: $event.push)
          }
        }
      }
      LiteSection(footer: content.quietDetails) {
        Toggle(content.quiet, isOn: $quietHours.isOn).toggleStyle(.lite)
        if quietHours.isOn {
          DatePicker(content.from, selection: $quietHours.from, displayedComponents: .hourAndMinute).liteDatePicker(.compact)
          DatePicker(content.to, selection: $quietHours.to, displayedComponents: .hourAndMinute).liteDatePicker(.compact)
        }
      }
    }
    .settingsForm(content.title)
  }

  private func channel(_ name: String, systemImage: String, of event: String, isOn: Binding<Bool>) -> some View {
    Toggle(isOn: isOn) {
      Image(systemName: isOn.wrappedValue ? "\(systemImage).fill" : systemImage).frame(width: LiteTokens.Space.s5)
    }
    .toggleStyle(.liteButton)
    .accessibilityLabel(content.choice(event, name))
    .help(content.choice(event, name))
  }
}

extension View {
  /// Groups of settings on the Lite background, with the title of the screen or window.
  fileprivate func settingsForm(_ title: String) -> some View {
    #if os(iOS)
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.surface)
      .liteNavigationBar(title, largeTitle: false)
    #else
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.bg).navigationTitle(title)
    #endif
  }
}

private struct RowText: View {
  let title: String
  let details: String

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(title).foregroundStyle(LiteTokens.Color.fg)
      Text(details).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityElement(children: .combine)
  }
}
