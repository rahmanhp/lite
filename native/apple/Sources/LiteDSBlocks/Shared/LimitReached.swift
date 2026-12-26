import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteLimitReachedBlock``. The defaults are an example: replace them with your own.
public struct LiteLimitReachedContent {
  public var title = "Your storage is full"
  public var text = "Everything you saved is safe and you can still open it. New uploads wait until there is room."
  public var meter = "Storage"
  public var note = "Files in the trash count too."
  public var amount: (_ value: Double) -> String = { "\($0.formatted()) GB" }
  public var parts = [
    LiteUsagePart("Videos", 8.6), LiteUsagePart("Images", 4.1), LiteUsagePart("Documents", 1.5), LiteUsagePart("Trash", 0.8),
  ]
  public var limit: Double = 15
  public var room = "Make room"
  public var roomText = "Empty the trash and remove large files. This frees 3.2 GB right away."
  public var review = "Review large files"
  public var more = "Get more space"
  public var moreText = "100 GB for $2 a month. You can go back at any time."
  public var upgrade = "Upgrade"

  public init() {
    #if os(macOS)
    title = "Your Storage Is Full"
    room = "Make Room"
    review = "Review Large Files"
    more = "Get More Space"
    #endif
  }
}

/// A limit that people ran into: what still works, what fills it up, and two ways on. One of them is free.
public struct LiteLimitReachedBlock: View {
  let content: LiteLimitReachedContent
  let onReview: () -> Void
  let onUpgrade: () -> Void

  public init(
    content: LiteLimitReachedContent = LiteLimitReachedContent(),
    onReview: @escaping () -> Void,
    onUpgrade: @escaping () -> Void
  ) {
    self.content = content
    self.onReview = onReview
    self.onUpgrade = onUpgrade
  }

  public var body: some View {
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
            Text(content.title)
              .font(.title2.weight(.semibold))
              .foregroundStyle(LiteTokens.Color.warning)
              .accessibilityAddTraits(.isHeader)
            Text(content.text)
          }
          .frame(maxWidth: .infinity, alignment: .leading)
          .padding(LiteTokens.Space.s4)
          .background(
            LiteTokens.Color.warningSubtle,
            in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
          )
          LiteUsageMeter(
            content.meter,
            used: content.parts.map(\.value).reduce(0, +),
            limit: content.limit,
            parts: content.parts,
            note: content.note,
            format: content.amount
          )
          .padding(LiteTokens.Space.s4)
          .outlined()
          SideBySide(isWide: isWide) {
            Panel(title: content.room) {
              Text(content.roomText).foregroundStyle(LiteTokens.Color.fgMuted)
              Button(content.review, action: onReview).buttonStyle(.lite(.bordered))
            }
            Panel(title: content.more) {
              Text(content.moreText).foregroundStyle(LiteTokens.Color.fgMuted)
              Button(content.upgrade, action: onUpgrade).buttonStyle(.lite(.filled))
            }
          }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(isWide ? LiteTokens.Space.s6 : LiteTokens.Space.s4)
        .frame(maxWidth: 720)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.meter)
  }
}

extension View {
  /// The title of a screen on iOS, of the window on macOS.
  fileprivate func blockTitle(_ title: String) -> some View {
    #if os(iOS)
    liteNavigationBar(title, largeTitle: false)
    #else
    navigationTitle(title)
    #endif
  }
}

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}

/// A box with a title.
private struct Panel<Content: View>: View {
  let title: String
  @ViewBuilder let content: Content

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(title).font(.headline).accessibilityAddTraits(.isHeader)
      content
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .outlined()
  }
}

/// Parts next to each other in a wide window or on iPad, below each other on iPhone.
private struct SideBySide<Content: View>: View {
  let isWide: Bool
  @ViewBuilder let content: Content

  var body: some View {
    let layout =
      isWide
      ? AnyLayout(HStackLayout(alignment: .top, spacing: LiteTokens.Space.s6))
      : AnyLayout(VStackLayout(alignment: .leading, spacing: LiteTokens.Space.s4))
    layout { content }
  }
}
