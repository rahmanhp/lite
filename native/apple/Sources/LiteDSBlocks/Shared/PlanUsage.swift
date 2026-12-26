import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LitePlanUsageBlock``. The defaults are an example: replace them with your own.
public struct LitePlanUsageContent {
  public var title = "Plan and usage"
  public var plan = "Team"
  public var current = "Your plan"
  public var price = "$96 a month"
  public var details = "8 people, $12 each. Next payment on 12 January 2027."
  public var change = "Change plan"
  public var cancel = "Cancel plan"
  public var usage = "Used this month"
  public var usageNote = "The counts start again on 1 January."
  public var storage = "Storage"
  public var storageParts = [LiteUsagePart("Files", 148), LiteUsagePart("Backups", 64)]
  public var storageLimit: Double = 500
  public var storageAmount: (_ value: Double) -> String = { "\($0.formatted()) GB" }
  public var seats = "People"
  public var seatsUsed: Double = 8
  public var seatsLimit: Double = 10
  public var seatsNote = "Two more people fit in this plan."
  public var invite = "Invite"
  public var exports = "Exports"
  public var exportsUsed: Double = 100
  public var exportsLimit: Double = 100
  public var exportsNote = "Exports are used up until 1 January."
  public var more = "Get more"
  public var next = "Business gives you more room"
  public var nextText = "2 TB of storage, no limit on exports and single sign-on, for $18 per person."
  public var compare = "Compare plans"

  public init() {
    #if os(macOS)
    title = "Plan and Usage"
    change = "Change Plan"
    cancel = "Cancel Plan"
    usage = "Used This Month"
    more = "Get More"
    compare = "Compare Plans"
    #endif
  }
}

/// The plan, its price and the next payment, with everything that has a limit under it.
public struct LitePlanUsageBlock: View {
  let content: LitePlanUsageContent
  let onChangePlan: () -> Void
  let onCancelPlan: () -> Void
  let onInvite: () -> Void
  let onMoreExports: () -> Void
  let onCompare: () -> Void

  public init(
    content: LitePlanUsageContent = LitePlanUsageContent(),
    onChangePlan: @escaping () -> Void,
    onCancelPlan: @escaping () -> Void,
    onInvite: @escaping () -> Void,
    onMoreExports: @escaping () -> Void,
    onCompare: @escaping () -> Void
  ) {
    self.content = content
    self.onChangePlan = onChangePlan
    self.onCancelPlan = onCancelPlan
    self.onInvite = onInvite
    self.onMoreExports = onMoreExports
    self.onCompare = onCompare
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        plan
        Panel(title: content.usage) {
          Text(content.usageNote).foregroundStyle(LiteTokens.Color.fgMuted)
          VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
            LiteUsageMeter(
              content.storage,
              used: content.storageParts.map(\.value).reduce(0, +),
              limit: content.storageLimit,
              parts: content.storageParts,
              format: content.storageAmount
            )
            LiteUsageMeter(content.seats, used: content.seatsUsed, limit: content.seatsLimit, note: content.seatsNote) {
              Button(content.invite, action: onInvite).buttonStyle(.lite(.bordered))
            }
            LiteUsageMeter(content.exports, used: content.exportsUsed, limit: content.exportsLimit, note: content.exportsNote) {
              Button(content.more, action: onMoreExports).buttonStyle(.lite(.bordered))
            }
          }
          .padding(.top, LiteTokens.Space.s2)
        }
        VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
          Text(content.next).font(.headline).accessibilityAddTraits(.isHeader)
          Text(content.nextText).foregroundStyle(LiteTokens.Color.fgMuted)
          Button(content.compare, action: onCompare).buttonStyle(.lite(.filled)).padding(.top, LiteTokens.Space.s1)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(LiteTokens.Space.s4)
        .background(
          LiteTokens.Color.primarySubtle,
          in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        )
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 720)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var plan: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      HStack(spacing: LiteTokens.Space.s2) {
        Text(content.plan).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
        StatusPill(text: content.current, color: LiteTokens.Color.link, background: LiteTokens.Color.primarySubtle)
      }
      Text(content.price).font(.headline)
      Text(content.details).foregroundStyle(LiteTokens.Color.fgMuted)
      HStack(spacing: LiteTokens.Space.s2) {
        Button(content.change, action: onChangePlan).buttonStyle(.lite(.tinted))
        Button(content.cancel, action: onCancelPlan).buttonStyle(.lite(.plain))
      }
      .padding(.top, LiteTokens.Space.s2)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .outlined()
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

private struct StatusPill: View {
  let text: String
  let color: Color
  let background: Color

  var body: some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(color)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 2)
      .background(background, in: Capsule())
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
