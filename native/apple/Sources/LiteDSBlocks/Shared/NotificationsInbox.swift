import LiteDS
import LiteDSComponents
import SwiftUI

/// Something that asks for attention, in ``LiteNotificationsInboxBlock``.
public struct LiteInboxItem: Identifiable, Equatable, Sendable {
  public var id: String
  public var person: String
  public var title: String
  public var time: String
  public var text: String
  /// the button under the message. An invite has Accept and Decline instead.
  public var action: String?
  public var isInvite: Bool
  /// the answer to an invite, and nil while there is none.
  public var isAccepted: Bool?
  public var isUnread: Bool

  public init(
    id: String,
    person: String,
    title: String,
    time: String,
    text: String,
    action: String? = nil,
    isInvite: Bool = false,
    isAccepted: Bool? = nil,
    isUnread: Bool = false
  ) {
    self.id = id
    self.person = person
    self.title = title
    self.time = time
    self.text = text
    self.action = action
    self.isInvite = isInvite
    self.isAccepted = isAccepted
    self.isUnread = isUnread
  }

  /// The example messages.
  public static let examples = [
    LiteInboxItem(
      id: "mention",
      person: "Dina Kusuma",
      title: "Dina mentioned you in Website refresh",
      time: "5 min ago",
      text: "Could you check the new menu on a small phone? The last item may be cut off.",
      action: "Open comment",
      isUnread: true
    ),
    LiteInboxItem(
      id: "invite",
      person: "Bima Surya",
      title: "Bima invited you to Spring campaign",
      time: "1 hour ago",
      text: "You would be able to edit tasks and files in this project.",
      isInvite: true,
      isUnread: true
    ),
    LiteInboxItem(
      id: "due",
      person: "Nadia Lestari",
      title: "Nadia finished Test the backup",
      time: "Yesterday",
      text: "The backup came back in four minutes. Nothing was missing.",
      action: "Open task"
    ),
    LiteInboxItem(
      id: "report",
      person: "Weekly Report",
      title: "Your weekly report is ready",
      time: "Monday",
      text: "18 tasks done, 4 new ones, and one that is late.",
      action: "Read report"
    ),
  ]
}

/// The words of ``LiteNotificationsInboxBlock``. The defaults are an example: replace them with your own.
public struct LiteNotificationsInboxContent {
  public var title = "Notifications"
  public var accept = "Accept"
  public var decline = "Decline"
  public var accepted = "You joined the project."
  public var declined = "You said no. They get a short message."
  public var nothingOpen = "Choose a message to read it here."

  public init() {}
}

/// Everything that asks for attention, with the open message beside it on iPad and Mac. Reading one marks it as read.
public struct LiteNotificationsInboxBlock: View {
  @Binding var items: [LiteInboxItem]
  @State private var openID: String?
  let content: LiteNotificationsInboxContent
  let onAction: (_ itemID: String) -> Void

  /// - Parameters:
  ///   - items: start with ``LiteInboxItem/examples``.
  ///   - openID: the message that is open first.
  ///   - onAction: the button of a message was pressed.
  public init(
    items: Binding<[LiteInboxItem]>,
    openID: String? = nil,
    content: LiteNotificationsInboxContent = LiteNotificationsInboxContent(),
    onAction: @escaping (_ itemID: String) -> Void
  ) {
    _items = items
    _openID = State(initialValue: openID)
    self.content = content
    self.onAction = onAction
  }

  public var body: some View {
    GeometryReader { box in
      if box.size.width >= 680 {
        HStack(spacing: 0) {
          list.frame(width: 320)
          Divider().overlay(LiteTokens.Color.line)
          detail(openID)
        }
      } else {
        NavigationStack(path: Binding { openID.map { [$0] } ?? [] } set: { openID = $0.last }) {
          list.navigationDestination(for: String.self) { detail($0) }
        }
      }
    }
    .background(LiteTokens.Color.bg)
    #if os(macOS)
    .navigationTitle(content.title)
    #endif
  }

  private var list: some View {
    LiteNotificationList(
      items.map {
        LiteNotification(
          id: $0.id, title: $0.title, time: $0.time, isUnread: $0.isUnread, person: LitePerson(id: $0.id, name: $0.person)
        )
      },
      onSelect: { item in
        edit(item.id) { $0.isUnread = false }
        openID = item.id
      },
      onMarkAllRead: {
        for index in items.indices { items[index].isUnread = false }
      }
    )
  }

  private func edit(_ id: String, _ change: (inout LiteInboxItem) -> Void) {
    if let index = items.firstIndex(where: { $0.id == id }) { change(&items[index]) }
  }

  @ViewBuilder
  private func detail(_ id: String?) -> some View {
    if let item = items.first(where: { $0.id == id }) {
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          HStack(spacing: LiteTokens.Space.s3) {
            Initials(name: item.person)
            RowText(title: item.person, details: item.time)
          }
          Text(item.title).font(.title3.weight(.semibold)).accessibilityAddTraits(.isHeader)
          Text(item.text).foregroundStyle(LiteTokens.Color.fgMuted).textSelection(.enabled)
          answers(item)
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .frame(maxWidth: 560, alignment: .leading)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(LiteTokens.Space.s6)
      }
      .background(LiteTokens.Color.bg)
    } else {
      Text(content.nothingOpen)
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
  }

  @ViewBuilder
  private func answers(_ item: LiteInboxItem) -> some View {
    if item.isInvite, let isAccepted = item.isAccepted {
      Text(isAccepted ? content.accepted : content.declined).fontWeight(.medium)
    } else if item.isInvite {
      HStack(spacing: LiteTokens.Space.s2) {
        Button(content.accept) { edit(item.id) { $0.isAccepted = true } }.buttonStyle(.lite(.filled))
        Button(content.decline) { edit(item.id) { $0.isAccepted = false } }.buttonStyle(.lite(.bordered))
      }
    } else if let action = item.action {
      Button(action) { onAction(item.id) }.buttonStyle(.lite(.tinted))
    }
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

/// The first letters of a name in a circle. They only repeat the name, so VoiceOver skips them.
private struct Initials: View {
  let name: String
  var size = LiteTokens.Space.s8

  var body: some View {
    Text(name.split(separator: " ").prefix(2).compactMap(\.first).map(String.init).joined())
      .font(size > LiteTokens.Space.s10 ? .title2.weight(.medium) : .footnote.weight(.semibold))
      .foregroundStyle(LiteTokens.Color.link)
      .frame(width: size, height: size)
      .background(LiteTokens.Color.primarySubtle, in: Circle())
      .accessibilityHidden(true)
  }
}
