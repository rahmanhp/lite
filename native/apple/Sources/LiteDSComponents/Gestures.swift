import SwiftUI

extension View {
  /// A drag that also tells when it is over because the system took it away, such as when the page starts to scroll or a call comes
  /// in: `onEnded` stays silent then. `onStop` runs after every drag, also after `onEnded`, so it must do nothing the second time.
  func gesture<Drag: Gesture>(_ drag: Drag, including mask: GestureMask = .all, isSimultaneous: Bool = false, onStop: @escaping () -> Void) -> some View {
    modifier(StoppableGesture(drag: drag, mask: mask, isSimultaneous: isSimultaneous, onStop: onStop))
  }
}

private struct StoppableGesture<Drag: Gesture>: ViewModifier {
  let drag: Drag
  let mask: GestureMask
  let isSimultaneous: Bool
  let onStop: () -> Void
  /// SwiftUI sets this back by itself, however the drag ends.
  @GestureState private var isActive = false

  func body(content: Content) -> some View {
    let watched = drag.updating($isActive) { _, isActive, _ in isActive = true }
    Group {
      if isSimultaneous {
        content.simultaneousGesture(watched, including: mask)
      } else {
        content.gesture(watched, including: mask)
      }
    }
    .onChange(of: isActive) { isActive in
      // One step later, so that `onEnded` always comes first.
      if !isActive { Task { @MainActor in onStop() } }
    }
  }
}
