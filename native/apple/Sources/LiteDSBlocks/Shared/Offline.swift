import LiteDS
import LiteDSComponents
import SwiftUI

/// The connection as ``LiteOfflineBlock`` shows it.
public enum LiteConnection: Sendable {
  case offline
  /// Back online: the changes are being sent.
  case syncing
  case online
}

/// A change made on this device, in ``LiteOfflineBlock``.
public struct LitePendingChange: Identifiable {
  public var id: String
  public var name: String
  public var details: String

  public init(id: String, name: String, details: String) {
    self.id = id
    self.name = name
    self.details = details
  }
}

/// The words of ``LiteOfflineBlock``. The defaults are an example: replace them with your own.
public struct LiteOfflineContent {
  public var title = "Projects"
  public var offline = "You are offline"
  public var offlineText = "Keep working. We save your changes here and send them later."
  public var syncing = "Back online"
  public var syncingText = "Sending your changes…"
  public var online = "Everything is saved"
  public var onlineText = "All your changes are up to date."
  public var changes = "Changes on this device"
  public var changeList = [
    LitePendingChange(id: "website", name: "Website redesign", details: "Edited 2 minutes ago"),
    LitePendingChange(id: "report", name: "Q3 report", details: "Edited 10 minutes ago"),
    LitePendingChange(id: "notes", name: "Meeting notes", details: "Created 12 minutes ago"),
  ]
  public var waiting = "Waiting"
  public var saved = "Saved"

  public init() {}
}

/// Offline without panic: work goes on, the waiting changes are listed, and they are sent when the connection is back.
public struct LiteOfflineBlock: View {
  let connection: LiteConnection
  let content: LiteOfflineContent
  let onOpen: (_ changeID: String) -> Void

  /// - Parameter connection: follow `NWPathMonitor` of the Network framework for it.
  public init(
    connection: LiteConnection,
    content: LiteOfflineContent = LiteOfflineContent(),
    onOpen: @escaping (_ changeID: String) -> Void
  ) {
    self.connection = connection
    self.content = content
    self.onOpen = onOpen
  }

  public var body: some View {
    Form {
      Section { banner.listRowBackground(connection == .online ? LiteTokens.Color.successSubtle : LiteTokens.Color.warningSubtle) }
      LiteSection(content.changes) {
        ForEach(content.changeList) { change in
          Button {
            onOpen(change.id)
          } label: {
            HStack {
              RowText(title: change.name, details: change.details)
              if connection == .online {
                StatusPill(text: content.saved, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
              } else {
                StatusPill(text: content.waiting, color: LiteTokens.Color.fgMuted, background: LiteTokens.Color.muted)
              }
            }
            .contentShape(Rectangle())
          }
          .buttonStyle(.plain)
        }
      }
    }
    .settingsForm(content.title)
  }

  private var banner: some View {
    HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      Group {
        switch connection {
        case .offline: Image(systemName: "wifi.slash").foregroundStyle(LiteTokens.Color.warning)
        case .syncing: ProgressView().controlSize(.small)
        case .online: Image(systemName: "checkmark.icloud").foregroundStyle(LiteTokens.Color.success)
        }
      }
      .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: 2) {
        Text(title).font(.headline).foregroundStyle(LiteTokens.Color.fg)
        Text(text).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .accessibilityElement(children: .combine)
    }
    .padding(.vertical, LiteTokens.Space.s1)
  }

  private var title: String {
    switch connection {
    case .offline: content.offline
    case .syncing: content.syncing
    case .online: content.online
    }
  }

  private var text: String {
    switch connection {
    case .offline: content.offlineText
    case .syncing: content.syncingText
    case .online: content.onlineText
    }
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

private struct StatusPill: View {
  let text: String
  let color: Color
  let background: Color

  var body: some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(color)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 2)
      .background(background, in: Capsule())
  }
}
