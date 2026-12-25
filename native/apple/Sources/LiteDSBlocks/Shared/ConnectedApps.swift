import LiteDS
import LiteDSComponents
import SwiftUI

/// An app that can be linked, in ``LiteConnectedAppsBlock``.
public struct LiteConnectedApp: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  /// Use the logos of Lite Logos for real apps.
  public var icon: Image
  public var isConnected: Bool

  public init(id: String, name: String, details: String, icon: Image, isConnected: Bool = false) {
    self.id = id
    self.name = name
    self.details = details
    self.icon = icon
    self.isConnected = isConnected
  }
}

/// The words of ``LiteConnectedAppsBlock``. The defaults are an example: replace them with your own.
public struct LiteConnectedAppsContent {
  public var title = "Connected apps"
  public var lead = "Bring your other tools in. You can disconnect them at any time."
  public var connect = "Connect"
  public var disconnect = "Disconnect"
  public var label: (_ action: String, _ app: String) -> String = { "\($0) \($1)" }
  public var apps = [
    LiteConnectedApp(
      id: "calendar",
      name: "Calendar",
      details: "Shows due dates next to your events.",
      icon: Image(systemName: "calendar"),
      isConnected: true
    ),
    LiteConnectedApp(
      id: "chat",
      name: "Team chat",
      details: "Posts updates to a channel you choose.",
      icon: Image(systemName: "bubble.left"),
      isConnected: true
    ),
    LiteConnectedApp(
      id: "storage",
      name: "Cloud storage",
      details: "Attaches files without uploading them again.",
      icon: Image(systemName: "cloud")
    ),
    LiteConnectedApp(
      id: "code",
      name: "Code host",
      details: "Links branches and changes to tasks.",
      icon: Image(systemName: "arrow.triangle.branch")
    ),
  ]

  public init() {
    #if os(macOS)
    title = "Connected Apps"
    #endif
  }
}

/// The apps people can link, what each one does, and whether it is on. Change `isConnected` in the content once an app is
/// linked or not any more.
public struct LiteConnectedAppsBlock: View {
  let content: LiteConnectedAppsContent
  let onConnect: (_ appID: String) -> Void
  let onDisconnect: (_ appID: String) -> Void

  public init(
    content: LiteConnectedAppsContent = LiteConnectedAppsContent(),
    onConnect: @escaping (_ appID: String) -> Void,
    onDisconnect: @escaping (_ appID: String) -> Void
  ) {
    self.content = content
    self.onConnect = onConnect
    self.onDisconnect = onDisconnect
  }

  public var body: some View {
    Form {
      LiteSection(footer: content.lead) {
        ForEach(content.apps, content: row)
      }
    }
    .settingsForm(content.title)
  }

  private func row(_ app: LiteConnectedApp) -> some View {
    let action = app.isConnected ? content.disconnect : content.connect
    return HStack(spacing: LiteTokens.Space.s3) {
      app.icon
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .frame(width: LiteTokens.Space.s8, height: LiteTokens.Space.s8)
        .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
        .accessibilityHidden(true)
      RowText(title: app.name, details: app.details)
      Button(action) {
        if app.isConnected { onDisconnect(app.id) } else { onConnect(app.id) }
      }
      .buttonStyle(.lite(app.isConnected ? .plain : .tinted))
      .controlSize(.small)
      .accessibilityLabel(content.label(action, app.name))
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
