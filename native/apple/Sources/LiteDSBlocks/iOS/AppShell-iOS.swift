#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One main section of the app in ``LiteAppShellBlock``.
public struct LiteDestination {
  public var name: String
  public var systemImage: String
  public var badge: Int

  public init(_ name: String, systemImage: String, badge: Int = 0) {
    self.name = name
    self.systemImage = systemImage
    self.badge = badge
  }
}

/// The words of ``LiteAppShellBlock``. The defaults are an example: replace them with your own.
public struct LiteAppShellContent {
  public var destinations = [
    LiteDestination("Home", systemImage: "house"),
    LiteDestination("Search", systemImage: "magnifyingglass"),
    LiteDestination("Inbox", systemImage: "tray", badge: 3),
    LiteDestination("Saved", systemImage: "star"),
    LiteDestination("More", systemImage: "line.3.horizontal"),
  ]

  public init() {}
}

/// The tab bar for the main sections, each in its own `NavigationStack` so it keeps its place. Use three to five of them.
///
/// ```swift
/// LiteAppShellBlock { destination in
///   switch destination {
///   case 0: HomeView()
///   default: InboxView()
///   }
/// }
/// ```
public struct LiteAppShellBlock<Page: View>: View {
  @State private var current: Int
  let content: LiteAppShellContent
  let page: (_ destination: Int) -> Page

  /// - Parameters:
  ///   - current: the index of the destination that is open first.
  ///   - page: the content of the destination with this index.
  public init(
    current: Int = 0,
    content: LiteAppShellContent = LiteAppShellContent(),
    @ViewBuilder page: @escaping (_ destination: Int) -> Page
  ) {
    _current = State(initialValue: current)
    self.content = content
    self.page = page
  }

  public var body: some View {
    TabView(selection: $current) {
      ForEach(content.destinations.indices, id: \.self) { index in
        let destination = content.destinations[index]
        NavigationStack {
          page(index).liteTabBarBackground()
        }
        .tabItem { Label(destination.name, systemImage: destination.systemImage) }
        .badge(destination.badge)
        .tag(index)
      }
    }
    .liteTabView()
  }
}

/// An example page for ``LiteAppShellBlock``: a list of messages. Replace it with your own.
public struct LiteInboxExample: View {
  public init() {}

  public var body: some View {
    List {
      LiteSection {
        ForEach(["Design review", "Weekly report", "Release notes", "Team lunch"], id: \.self) { title in
          NavigationLink {
            Text(title).liteNavigationBar(title, largeTitle: false)
          } label: {
            LiteListRow(title, systemImage: "envelope")
          }
        }
      }
    }
    .liteList(.insetGrouped)
    .liteNavigationBar("Inbox")
  }
}
#endif
