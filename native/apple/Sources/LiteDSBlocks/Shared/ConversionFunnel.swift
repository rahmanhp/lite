import LiteDS
import LiteDSComponents
import SwiftUI

/// How many people of one group reached every step, in ``LiteConversionFunnelBlock``.
public struct LiteFunnelGroup: Identifiable, Sendable {
  public var name: String
  public var counts: [Int]

  public init(name: String, counts: [Int]) {
    self.name = name
    self.counts = counts
  }

  public var id: String { name }

  /// The example groups.
  public static var examples: [LiteFunnelGroup] {
    [
      LiteFunnelGroup(name: "Phone", counts: [2900, 2210, 1890, 1460, 930]),
      LiteFunnelGroup(name: "Computer", counts: [1640, 1420, 1310, 1190, 1060]),
    ]
  }
}

/// The words of ``LiteConversionFunnelBlock``. The defaults are an example: replace them with your own.
public struct LiteConversionFunnelContent {
  public var title = "Checkout"
  public var lead = "From cart to paid order, last 30 days"
  public var device = "Device"
  public var all = "All"
  public var funnel = "People at every step"
  public var compare = "Finished each step"
  public var compareNote = "Share of people who went on from the step before"
  public var drop: (_ from: String, _ to: String) -> String = { "Most people leave between \($0) and \($1)" }
  public var dropText: (_ count: String, _ share: String) -> String = {
    "\($0) people stopped here, \($1) of those who got this far."
  }
  public var steps = ["Cart", "Address", "Delivery", "Payment", "Order"]

  public init() {
    #if os(macOS)
    funnel = "People at Every Step"
    compare = "Finished Each Step"
    #endif
  }
}

/// Where people stop on the way to an order: the steps, the biggest loss in words, and phones next to computers.
public struct LiteConversionFunnelBlock: View {
  /// Nil shows all groups together.
  @State private var chosen: String?
  let groups: [LiteFunnelGroup]
  let content: LiteConversionFunnelContent

  /// - Parameter groups: one count for each step in the content. Start with ``LiteFunnelGroup/examples``.
  public init(
    groups: [LiteFunnelGroup],
    content: LiteConversionFunnelContent = LiteConversionFunnelContent()
  ) {
    self.groups = groups
    self.content = content
  }

  public var body: some View {
    let counts = Self.counts(groups, chosen: chosen)
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
          Picker(content.device, selection: $chosen) {
            Text(content.all).tag(String?.none)
            ForEach(groups) { Text($0.name).tag(String?.some($0.name)) }
          }
          .labelsHidden()
          .litePicker(.segmented)
          .frame(maxWidth: isWide ? 320 : .infinity, alignment: .leading)
          if let loss = Self.biggestLoss(counts) { warning(loss, counts: counts) }
          SideBySide(isWide: isWide) {
            LiteFunnelChart(content.funnel, data: zip(content.steps, counts).map { LiteChartItem($0, Double($1)) })
            LiteBarChart(
              content.compare,
              description: content.compareNote,
              series: groups.map(\.name),
              data: shares,
              format: .percent
            )
          }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(isWide ? LiteTokens.Space.s6 : LiteTokens.Space.s4)
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  /// How many people of every group went on from the step before.
  private var shares: [LiteChartValues] {
    content.steps.indices.dropFirst().map { step in
      LiteChartValues(content.steps[step], values: groups.map { Double($0.counts[step]) / Double(max($0.counts[step - 1], 1)) })
    }
  }

  private func warning(_ loss: (step: Int, share: Double), counts: [Int]) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Text(content.drop(content.steps[loss.step], content.steps[loss.step + 1]))
        .fontWeight(.medium)
        .foregroundStyle(LiteTokens.Color.warning)
      Text(
        content.dropText(
          (counts[loss.step] - counts[loss.step + 1]).formatted(),
          loss.share.formatted(.percent.precision(.fractionLength(0)))
        )
      )
    }
    .fixedSize(horizontal: false, vertical: true)
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .background(
      LiteTokens.Color.warningSubtle,
      in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    )
    .accessibilityElement(children: .combine)
  }

  /// The counts of one group, or of all of them together.
  static func counts(_ groups: [LiteFunnelGroup], chosen: String?) -> [Int] {
    if let one = groups.first(where: { $0.name == chosen }) { return one.counts }
    guard let first = groups.first else { return [] }
    return first.counts.indices.map { step in groups.reduce(0) { $0 + $1.counts[step] } }
  }

  /// The step after which the biggest share of people stops.
  static func biggestLoss(_ counts: [Int]) -> (step: Int, share: Double)? {
    let losses = zip(counts, counts.dropFirst()).map { from, to in Double(from - to) / Double(max(from, 1)) }
    guard let share = losses.max(), let step = losses.firstIndex(of: share) else { return nil }
    return (step, share)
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
