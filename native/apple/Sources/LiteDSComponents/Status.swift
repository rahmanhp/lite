import LiteDS
import SwiftUI

/// The system progress view in Lite colors: `.progressViewStyle(.lite)`. A bar when there is a value, otherwise the
/// spinning indicator; `.controlSize(.large)` makes that one larger.
public struct LiteProgressViewStyle: ProgressViewStyle {
  public init() {}

  @ViewBuilder
  public func makeBody(configuration: Configuration) -> some View {
    if configuration.fractionCompleted == nil {
      ProgressView(configuration).progressViewStyle(.circular).tint(LiteTokens.Color.fgMuted)
    } else {
      ProgressView(configuration).progressViewStyle(.linear).tint(LiteTokens.Color.primary)
    }
  }
}

extension ProgressViewStyle where Self == LiteProgressViewStyle {
  /// A blue bar, or a gray indicator when the length is unknown.
  public static var lite: LiteProgressViewStyle { LiteProgressViewStyle() }
}

/// A count or a short word in a pill, for your own rows and icons. In a `List` or `TabView` use the system's `.badge(_:)`.
public struct LiteBadge: View {
  public enum Tone: Sendable {
    /// Something needs attention, in red.
    case attention
    /// A plain count, in gray.
    case neutral
  }

  let text: String
  let tone: Tone

  public init(_ text: String, tone: Tone = .attention) {
    self.text = text
    self.tone = tone
  }

  /// A count, shown as "99+" above `max`.
  public init(_ count: Int, max: Int = 99, tone: Tone = .attention) {
    self.init(Self.text(for: count, max: max), tone: tone)
  }

  static func text(for count: Int, max: Int) -> String {
    count > max ? "\(max)+" : "\(count)"
  }

  public var body: some View {
    Text(text)
      .font(.system(size: LiteTokens.Platform.typeCaption, weight: .medium))
      .monospacedDigit()
      .foregroundStyle(tone == .attention ? LiteTokens.Color.primaryFg : LiteTokens.Color.fgMuted)
      .padding(.horizontal, LiteTokens.Space.s2 - 2)
      .padding(.vertical, 2)
      .frame(minWidth: LiteTokens.Platform.typeCaption + LiteTokens.Space.s2)
      .background(tone == .attention ? LiteTokens.Color.dangerSolid : LiteTokens.Color.muted, in: Capsule())
  }
}

#if os(iOS)
extension View {
  /// Pages people swipe through, with dots, on a `TabView`. `LiteAppearance.apply()` colors the dots.
  ///
  /// - Parameter showsBackground: a background behind the dots, for pages with images.
  public func litePages(showsBackground: Bool = false) -> some View {
    tabViewStyle(.page).indexViewStyle(.page(backgroundDisplayMode: showsBackground ? .always : .never))
  }
}
#endif
