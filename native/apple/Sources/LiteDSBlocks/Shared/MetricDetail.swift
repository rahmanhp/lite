import LiteDS
import LiteDSComponents
import SwiftUI

/// One way to split the number of ``LiteMetricDetailBlock`` into parts.
public struct LiteMetricSplit: Identifiable, Sendable {
  public var name: String
  public var parts: [LiteChartItem]

  public init(name: String, parts: [LiteChartItem]) {
    self.name = name
    self.parts = parts
  }

  public var id: String { name }
}

/// The words of ``LiteMetricDetailBlock``. The defaults are an example: replace them with your own.
public struct LiteMetricDetailContent {
  public var title = "Monthly revenue"
  public var value = "$48,200"
  public var change = "+14% in a month"
  public var about = "What customers pay each month for their plans, without taxes and one-time payments."
  public var chart = "Revenue, last 8 months"
  public var series = ["Revenue", "Target"]
  public var trend = [
    LiteChartValues("May", 30_100, 30_000), LiteChartValues("Jun", 32_400, 32_000), LiteChartValues("Jul", 33_900, 34_000),
    LiteChartValues("Aug", 35_200, 36_000), LiteChartValues("Sep", 38_800, 38_000), LiteChartValues("Oct", 40_100, 40_000),
    LiteChartValues("Nov", 42_300, 43_000), LiteChartValues("Dec", 48_200, 46_000),
  ]
  public var format = LiteChartFormat.currency("USD", fractionDigits: 0)
  public var money: (_ amount: Double) -> String = { $0.formatted(.currency(code: "USD").precision(.fractionLength(0))) }
  public var split = "What it is made of"
  public var splits = [
    LiteMetricSplit(
      name: "By plan",
      parts: [LiteChartItem("Team", 24_100), LiteChartItem("Business", 17_600), LiteChartItem("Starter", 6_500)]
    ),
    LiteMetricSplit(
      name: "By country",
      parts: [
        LiteChartItem("Indonesia", 19_800), LiteChartItem("Singapore", 14_300),
        LiteChartItem("Malaysia", 8_900), LiteChartItem("Other", 5_200),
      ]
    ),
  ]
  public var changes = "Why it changed"
  public var reasons = [
    LiteChartItem("New customers", 5_200), LiteChartItem("Bigger plans", 2_900), LiteChartItem("Smaller plans", -700),
    LiteChartItem("Customers who left", -1_500),
  ]
  public var sum = "Together"

  public init() {
    #if os(macOS)
    title = "Monthly Revenue"
    chart = "Revenue, Last 8 Months"
    split = "What It Is Made Of"
    changes = "Why It Changed"
    #endif
  }
}

/// One number in full: what it means, its trend against the target, its parts, and why it moved.
public struct LiteMetricDetailBlock: View {
  @State private var chosen = 0
  let content: LiteMetricDetailContent

  public init(
    content: LiteMetricDetailContent = LiteMetricDetailContent()
  ) {
    self.content = content
  }

  public var body: some View {
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
            HStack(spacing: LiteTokens.Space.s3) {
              Text(content.value).font(.largeTitle.weight(.semibold))
              StatusPill(text: content.change, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
            }
            .accessibilityElement(children: .combine)
            Text(content.about).foregroundStyle(LiteTokens.Color.fgMuted).fixedSize(horizontal: false, vertical: true)
          }
          LiteAreaChart(content.chart, series: content.series, data: content.trend, format: content.format)
          SideBySide(isWide: isWide) {
            Panel(title: content.split) { parts }
            Panel(title: content.changes) { reasons }
          }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(isWide ? LiteTokens.Space.s6 : LiteTokens.Space.s4)
        .frame(maxWidth: 880)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  @ViewBuilder
  private var parts: some View {
    Picker(content.split, selection: $chosen) {
      ForEach(content.splits.indices, id: \.self) { Text(content.splits[$0].name).tag($0) }
    }
    .labelsHidden()
    .litePicker(.segmented)
    if content.splits.indices.contains(chosen) {
      let parts = content.splits[chosen].parts
      let total = parts.reduce(0) { $0 + $1.value }
      ForEach(parts, id: \.label) { part in
        let share = (part.value / total).formatted(.percent.precision(.fractionLength(0)))
        AmountRow(name: part.label, amount: "\(content.money(part.value)) · \(share)", share: part.value / total)
      }
    }
  }

  @ViewBuilder
  private var reasons: some View {
    ForEach(content.reasons, id: \.label) { reason in
      HStack {
        Text(reason.label).foregroundStyle(LiteTokens.Color.fgMuted)
        Spacer()
        Text(Self.signed(reason.value, money: content.money)).monospacedDigit()
      }
      .accessibilityElement(children: .combine)
      Divider().overlay(LiteTokens.Color.line)
    }
    HStack {
      Text(content.sum)
      Spacer()
      Text(Self.signed(content.reasons.reduce(0) { $0 + $1.value }, money: content.money)).monospacedDigit()
    }
    .fontWeight(.semibold)
    .accessibilityElement(children: .combine)
  }

  /// An amount with a plus or a minus in front.
  static func signed(_ value: Double, money: (Double) -> String) -> String {
    (value < 0 ? "−" : "+") + money(abs(value))
  }
}

/// A name with its number, and a bar that repeats it.
private struct AmountRow: View {
  let name: String
  let amount: String
  let share: Double

  var body: some View {
    VStack(spacing: LiteTokens.Space.s1) {
      HStack {
        Text(name).lineLimit(1)
        Spacer(minLength: LiteTokens.Space.s2)
        Text(amount).monospacedDigit().foregroundStyle(LiteTokens.Color.fgMuted)
      }
      ProgressView(value: min(max(share, 0), 1)).progressViewStyle(.lite).accessibilityHidden(true)
    }
    .accessibilityElement(children: .combine)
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
