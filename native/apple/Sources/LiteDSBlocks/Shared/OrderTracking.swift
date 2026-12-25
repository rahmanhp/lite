import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteOrderTrackingBlock``. The defaults are an example: replace them with your own.
public struct LiteOrderTrackingContent {
  public var bar = "Your parcel"
  public var title = "Arrives today, 14:00 to 15:00"
  public var lead = "The driver is four stops away."
  public var route = "Way of the parcel"
  public var steps: [LiteTimelineItem] = [
    .init("Order placed", time: "Mon, 9:12", details: "We sent the receipt by email."),
    .init("Packed", time: "Mon, 15:40", details: "Three items in one box."),
    .init("With the driver", time: "Today, 8:05", details: "Left the center in Bandung.", state: .current),
    .init("At your door", time: "14:00 to 15:00", state: .upcoming),
  ]
  public var details = "Delivery"
  public var facts: [LiteKeyValue] = [
    .init("Order number", value: "10482", copy: "10482"),
    .init("Address", value: "Jl. Melati 12, Bandung"),
    .init("Note for the driver", value: "Ring twice"),
    .init("Parcel", value: "1 box, 4.2 kg"),
  ]
  public var change = "Not home? You can still change this until 13:00."
  public var neighbor = "Leave it with a neighbor"
  public var otherDay = "Choose another day"

  public init() {
    #if os(macOS)
    bar = "Your Parcel"
    neighbor = "Leave It with a Neighbor"
    otherDay = "Choose Another Day"
    #endif
  }
}

/// Where a parcel is: the time first, then its way so far, and what people can still change.
public struct LiteOrderTrackingBlock: View {
  let canChange: Bool
  let content: LiteOrderTrackingContent
  let onNeighbor: () -> Void
  let onOtherDay: () -> Void

  /// - Parameter canChange: shows the two ways to change the delivery.
  public init(
    canChange: Bool = true,
    content: LiteOrderTrackingContent = LiteOrderTrackingContent(),
    onNeighbor: @escaping () -> Void,
    onOtherDay: @escaping () -> Void
  ) {
    self.canChange = canChange
    self.content = content
    self.onNeighbor = onNeighbor
    self.onOtherDay = onOtherDay
  }

  public var body: some View {
    GeometryReader { box in
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          head
          SideBySide(isWide: box.size.width >= 680) {
            Panel(title: content.route) { LiteTimeline(content.steps) }
            Panel(title: content.details) {
              LiteKeyValueList(content.facts)
              if canChange { change }
            }
          }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: 880)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.bar)
  }

  private var head: some View {
    HStack(spacing: LiteTokens.Space.s4) {
      Image(systemName: "shippingbox")
        .font(.title3)
        .foregroundStyle(LiteTokens.Color.primaryFg)
        .frame(width: LiteTokens.Space.s12, height: LiteTokens.Space.s12)
        .background(LiteTokens.Color.primary, in: Circle())
        .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: 2) {
        Text(content.title).font(.title3.weight(.semibold)).accessibilityAddTraits(.isHeader)
        Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .background(
      LiteTokens.Color.primarySubtle,
      in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    )
  }

  private var change: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Text(content.change).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      Button(content.neighbor, action: onNeighbor).buttonStyle(.lite(.bordered, fullWidth: true))
      Button(content.otherDay, action: onOtherDay).buttonStyle(.lite(.plain, fullWidth: true))
    }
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

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}
