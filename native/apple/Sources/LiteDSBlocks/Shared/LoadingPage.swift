import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteLoadingPageBlock``. The defaults are an example: replace them with your own.
public struct LiteLoadingPageContent {
  public var status = "Loading your projects"

  public init() {}
}

/// The shape of the screen while it loads, so nothing jumps when the content arrives. VoiceOver hears one line. The shapes stay
/// still when people ask for less motion.
public struct LiteLoadingPageBlock: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var isDim = false
  let content: LiteLoadingPageContent

  public init(
    content: LiteLoadingPageContent = LiteLoadingPageContent()
  ) {
    self.content = content
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        shape(width: 180, height: LiteTokens.Space.s8)
        shape(width: 260, height: LiteTokens.Space.s3)
      }
      HStack(spacing: LiteTokens.Space.s3) {
        ForEach(0..<(fillsWidth ? 2 : 3), id: \.self) { _ in
          RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
            .fill(LiteTokens.Color.muted)
            .frame(height: LiteTokens.Space.s24)
        }
      }
      ForEach([160, 220, 130, 190], id: \.self) { width in
        HStack(spacing: LiteTokens.Space.s4) {
          Circle().fill(LiteTokens.Color.muted).frame(width: LiteTokens.Space.s10, height: LiteTokens.Space.s10)
          VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
            shape(width: CGFloat(width), height: LiteTokens.Space.s3)
            shape(width: 100, height: LiteTokens.Space.s3)
          }
        }
      }
    }
    .padding(LiteTokens.Space.s4)
    .opacity(isDim ? 0.5 : 1)
    .animation(reduceMotion ? nil : .easeInOut(duration: 1).repeatForever(), value: isDim)
    .onAppear { isDim = !reduceMotion }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(content.status)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .background(LiteTokens.Color.bg)
  }

  private func shape(width: CGFloat, height: CGFloat) -> some View {
    RoundedRectangle(cornerRadius: LiteTokens.Radius.sm).fill(LiteTokens.Color.muted).frame(maxWidth: width).frame(height: height)
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif
