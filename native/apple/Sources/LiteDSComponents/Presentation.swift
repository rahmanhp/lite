import LiteDS
import SwiftUI

extension View {
  /// Asks people to confirm one action, with a Cancel button next to it. For other alerts use the system's `.alert`.
  ///
  /// - Parameters:
  ///   - title: a short question about the action, such as "Delete note?".
  ///   - action: the name of the action, such as "Delete".
  ///   - role: `.destructive` for actions that delete.
  public func liteAlert(
    _ title: String,
    isPresented: Binding<Bool>,
    message: String? = nil,
    action: String,
    role: ButtonRole? = nil,
    cancel: String = "Cancel",
    perform: @escaping () -> Void
  ) -> some View {
    alert(title, isPresented: isPresented) {
      Button(cancel, role: .cancel) {}
      if role == nil {
        Button(action, action: perform).keyboardShortcut(.defaultAction)
      } else {
        Button(action, role: role, action: perform)
      }
    } message: {
      if let message { Text(message) }
    }
  }

  /// Actions for what people just tapped: an action sheet on iPhone, a popover on iPad and an alert on macOS. Adds Cancel;
  /// put destructive actions last.
  public func liteActionSheet<Actions: View>(
    _ title: String,
    isPresented: Binding<Bool>,
    cancel: String = "Cancel",
    @ViewBuilder actions: () -> Actions
  ) -> some View {
    confirmationDialog(title, isPresented: isPresented, titleVisibility: .visible) {
      actions()
      Button(cancel, role: .cancel) {}
    }
  }

  #if os(iOS)
  /// A sheet on the Lite background.
  ///
  /// - Parameter detents: the heights people can drag it to; `[.medium, .large]` keeps the screen behind in view.
  public func liteSheet<Content: View>(
    isPresented: Binding<Bool>,
    detents: Set<PresentationDetent> = [.large],
    onDismiss: (() -> Void)? = nil,
    @ViewBuilder content: @escaping () -> Content
  ) -> some View {
    sheet(isPresented: isPresented, onDismiss: onDismiss) {
      content()
        .liteTheme()
        .presentationDetents(detents)
        .presentationDragIndicator(detents.count > 1 ? .visible : .automatic)
        .liteSheetSurface()
    }
  }
  #else
  /// A sheet on the Lite background, with the Lite padding.
  public func liteSheet<Content: View>(
    isPresented: Binding<Bool>,
    onDismiss: (() -> Void)? = nil,
    @ViewBuilder content: @escaping () -> Content
  ) -> some View {
    sheet(isPresented: isPresented, onDismiss: onDismiss) {
      content()
        .liteTheme()
        .padding(LiteTokens.Space.s5)
        .liteSheetSurface()
    }
  }
  #endif

  /// A popover with the Lite padding. It stays a popover on iPhone from iOS 16.4.
  public func litePopover<Content: View>(
    isPresented: Binding<Bool>,
    arrowEdge: Edge = .top,
    @ViewBuilder content: @escaping () -> Content
  ) -> some View {
    popover(isPresented: isPresented, arrowEdge: arrowEdge) {
      content()
        .liteTheme()
        .padding(LiteTokens.Space.s4)
        .litePopoverSurface()
    }
  }

  /// Actions for one item, on touch and hold or Control-click. Make every action reachable another way too.
  public func liteContextMenu<Actions: View>(@ViewBuilder actions: () -> Actions) -> some View {
    contextMenu(menuItems: actions)
  }

  /// A context menu with a larger `preview` of the item.
  public func liteContextMenu<Actions: View, Preview: View>(
    @ViewBuilder actions: () -> Actions,
    @ViewBuilder preview: () -> Preview
  ) -> some View {
    contextMenu(menuItems: actions, preview: preview)
  }

  @ViewBuilder
  fileprivate func liteSheetSurface() -> some View {
    if #available(iOS 26, macOS 26, *) {
      presentationBackground(LiteTokens.Color.bg)
    } else if #available(iOS 16.4, macOS 13.3, *) {
      presentationBackground(LiteTokens.Color.bg).presentationCornerRadius(LiteTokens.Platform.radiusSheet)
    } else {
      background(LiteTokens.Color.bg)
    }
  }

  @ViewBuilder
  fileprivate func litePopoverSurface() -> some View {
    if #available(iOS 16.4, macOS 13.3, *) {
      presentationBackground(LiteTokens.Color.bg).presentationCompactAdaptation(.popover)
    } else {
      self
    }
  }
}
