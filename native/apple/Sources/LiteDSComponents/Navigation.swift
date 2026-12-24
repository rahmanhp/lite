import LiteDS
import SwiftUI

extension View {
  #if os(iOS)
  /// The title and bar of a screen, on the content of a `NavigationStack`.
  ///
  /// - Parameter largeTitle: true for the first screen of a tab, false for the screens below it.
  public func liteNavigationBar(_ title: String, largeTitle: Bool = true) -> some View {
    navigationTitle(title)
      .navigationBarTitleDisplayMode(largeTitle ? .large : .inline)
      .liteBarBackground(.navigationBar)
  }
  #else
  /// The toolbar of a window, on the content that has the `.toolbar`.
  public func liteToolbar() -> some View {
    liteBarBackground(.windowToolbar)
  }
  #endif

  /// The tab bar on iOS, tabs in a window or settings on macOS, on a `TabView`: the selected tab is blue.
  @ViewBuilder
  public func liteTabView() -> some View {
    #if os(iOS)
    tint(LiteTokens.Color.link)
    #else
    tint(LiteTokens.Color.primary)
    #endif
  }

  #if os(iOS)
  /// The Lite bar color behind the tab bar, on the content of each tab. iOS 26 and later draw their own.
  public func liteTabBarBackground() -> some View {
    liteBarBackground(.tabBar)
  }
  #endif
}
