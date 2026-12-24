import LiteDS
import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

extension View {
  /// Put this on the root view once: links and controls inside it start from the Lite accent color.
  public func liteTheme() -> some View {
    // No foregroundStyle here: it would also color the labels of system buttons, such as the white one of a filled button.
    tint(LiteTokens.Color.link)
  }
}

/// Lite colors for the parts of the system controls that SwiftUI has no setting for: the segmented control, page dots, tab
/// badges, search field and alert buttons on iOS and iPadOS. Call it once, in the `init` of your `App`. Does nothing on macOS.
public enum LiteAppearance {
  @MainActor
  public static func apply() {
    #if os(iOS)
    let segmented = UISegmentedControl.appearance()
    segmented.setTitleTextAttributes([.foregroundColor: UIColor(LiteTokens.Color.fg)], for: .normal)
    segmented.setTitleTextAttributes([.foregroundColor: UIColor(LiteTokens.Color.fgSubtle)], for: .disabled)

    let dots = UIPageControl.appearance()
    dots.currentPageIndicatorTintColor = UIColor(LiteTokens.Color.fg)
    dots.pageIndicatorTintColor = UIColor(LiteTokens.Color.lineStrong)

    UITabBarItem.appearance().badgeColor = UIColor(LiteTokens.Color.dangerSolid)
    UISearchTextField.appearance().textColor = UIColor(LiteTokens.Color.fg)
    UIView.appearance(whenContainedInInstancesOf: [UIAlertController.self]).tintColor = UIColor(LiteTokens.Color.link)
    #endif
  }
}

extension View {
  /// The bars of iOS 26 and macOS 26 are glass and take their color from the content, so Lite colors them only before that.
  @ViewBuilder
  func liteBarBackground(_ placement: ToolbarPlacement) -> some View {
    if #available(iOS 26, macOS 26, *) {
      self
    } else {
      toolbarBackground(LiteTokens.Color.materialBar, for: placement)
    }
  }
}
