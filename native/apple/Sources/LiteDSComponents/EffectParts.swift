import LiteDS
import SwiftUI

#if os(macOS)
import AppKit
#else
import UIKit
#endif

/// The words the effects say by themselves. For another language or tone, give your own once: `.liteEffectLabels(labels)` on the
/// root view.
public struct LiteEffectLabels: Sendable {
  public var pauseRow = "Pause the moving row"
  public var playRow = "Play the moving row"

  public init() {}
}

private struct LiteEffectLabelsKey: EnvironmentKey {
  static let defaultValue = LiteEffectLabels()
}

extension EnvironmentValues {
  var liteEffectLabels: LiteEffectLabels {
    get { self[LiteEffectLabelsKey.self] }
    set { self[LiteEffectLabelsKey.self] = newValue }
  }
}

extension View {
  /// Your own words for the effects inside this view.
  public func liteEffectLabels(_ labels: LiteEffectLabels) -> some View {
    environment(\.liteEffectLabels, labels)
  }
}

/// Where a background fades out: all around, or towards one side.
public enum LiteFade: Sendable, CaseIterable {
  case none, edges, top, bottom, leading, trailing
}

// MARK: - Pieces the effects share

/// Draws its content again for every frame, with the seconds that went by. It waits while it is not running and goes on from
/// there, and stands still when Reduce Motion is on.
struct Moving<Content: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var start = Date()
  @State private var before: Double = 0
  let isRunning: Bool
  let content: (Double) -> Content

  init(isRunning: Bool = true, @ViewBuilder content: @escaping (Double) -> Content) {
    self.isRunning = isRunning
    self.content = content
  }

  var body: some View {
    TimelineView(.animation(paused: !isRunning || reduceMotion)) { time in
      content(reduceMotion ? 0 : before + (isRunning ? max(0, time.date.timeIntervalSince(start)) : 0))
    }
    .onChange(of: isRunning) { running in
      if running { start = Date() } else { before += max(0, Date().timeIntervalSince(start)) }
    }
  }
}

/// The part after the point: 2.25 is 0.25, and -0.25 is 0.75.
func share(_ value: Double) -> Double { value - value.rounded(.down) }

/// Slow at both ends, for a share from 0 to 1.
func easeInOut(_ t: Double) -> Double { t * t * (3 - 2 * t) }

extension View {
  /// Calls `action` when the view comes on the screen and when it leaves it, also inside a scroll view that is no lazy one.
  @MainActor
  func onSeen(_ action: @escaping (Bool) -> Void) -> some View {
    background(
      GeometryReader { room in
        let frame = room.frame(in: .global)
        let isSeen = frame.maxY > 0 && frame.minY < screenHeight
        Color.clear.onAppear { action(isSeen) }.onChange(of: isSeen, perform: action)
      }
    )
  }

  /// Lets a background fade out.
  @ViewBuilder
  func fadesOut(_ fade: LiteFade) -> some View {
    let line = Gradient(stops: [.init(color: .black, location: 0.1), .init(color: .clear, location: 0.9)])
    switch fade {
    case .none: self
    case .edges:
      mask(
        EllipticalGradient(
          stops: [.init(color: .black, location: 0.2), .init(color: .clear, location: 0.72)], startRadiusFraction: 0, endRadiusFraction: 0.707
        )
      )
    case .top: mask(LinearGradient(gradient: line, startPoint: .bottom, endPoint: .top))
    case .bottom: mask(LinearGradient(gradient: line, startPoint: .top, endPoint: .bottom))
    case .leading: mask(LinearGradient(gradient: line, startPoint: .trailing, endPoint: .leading))
    case .trailing: mask(LinearGradient(gradient: line, startPoint: .leading, endPoint: .trailing))
    }
  }

  /// One plain text for VoiceOver instead of its parts.
  func reads(_ text: String) -> some View {
    accessibilityElement(children: .ignore).accessibilityLabel(Text(text)).accessibilityAddTraits(.isStaticText)
  }

  /// Something to look at only: VoiceOver skips it and taps go through it.
  func decorative() -> some View { accessibilityHidden(true).allowsHitTesting(false) }
}

@MainActor
private var screenHeight: CGFloat {
  #if os(macOS)
  NSApp?.keyWindow?.contentView?.bounds.height ?? .greatestFiniteMagnitude
  #else
  UIScreen.main.bounds.height
  #endif
}

extension GraphicsContext {
  /// Light on a line: bright at `head` and softer towards its tail. `head` and `length` are shares of the line.
  func light(on line: Path, head: Double, length: Double, color: Color, width: CGFloat, isReversed: Bool = false, isClosed: Bool = false) {
    let parts = 16
    func draw(_ start: Double, _ stop: Double, _ strength: Double, _ cap: CGLineCap) {
      guard stop > start else { return }
      let part = isReversed ? line.trimmedPath(from: 1 - stop, to: 1 - start) : line.trimmedPath(from: start, to: stop)
      stroke(part, with: .color(color.opacity(strength * strength)), style: StrokeStyle(lineWidth: width, lineCap: cap))
    }
    for i in 0..<parts {
      let from = head - length + length * Double(i) / Double(parts)
      let to = from + length / Double(parts)
      let strength = Double(i + 1) / Double(parts)
      let cap: CGLineCap = i == parts - 1 ? .round : .butt
      draw(max(from, 0), min(to, 1), strength, cap)
      // On a closed line the tail is still at the end of the last round.
      if isClosed, from < 0 { draw(from + 1, min(to + 1, 1), strength, cap) }
    }
  }
}
