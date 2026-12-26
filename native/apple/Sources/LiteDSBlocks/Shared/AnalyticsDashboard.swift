import LiteDS
import LiteDSComponents
import SwiftUI

/// One number on top of ``LiteAnalyticsDashboardBlock``.
public struct LiteAnalyticsStat: Identifiable, Sendable {
  public var name: String
  public var value: String
  /// 0.12 for 12% more than in the period before.
  public var change: Double
  /// gives the change its color.
  public var isGood: Bool
  public var trend: [Double]

  public init(name: String, value: String, change: Double, isGood: Bool, trend: [Double]) {
    self.name = name
    self.value = value
    self.change = change
    self.isGood = isGood
    self.trend = trend
  }

  public var id: String { name }
}

/// Everything ``LiteAnalyticsDashboardBlock`` shows for one period.
public struct LiteAnalyticsPeriod: Identifiable, Sendable {
  public var name: String
  public var stats: [LiteAnalyticsStat]
  public var labels: [String]
  /// one value for each label.
  public var now: [Double]
  /// one value for each label.
  public var before: [Double]
  public var sources: [LiteChartItem]
  public var pages: [LiteChartItem]

  public init(
    name: String,
    stats: [LiteAnalyticsStat],
    labels: [String],
    now: [Double],
    before: [Double],
    sources: [LiteChartItem],
    pages: [LiteChartItem]
  ) {
    self.name = name
    self.stats = stats
    self.labels = labels
    self.now = now
    self.before = before
    self.sources = sources
    self.pages = pages
  }

  public var id: String { name }

  /// The example periods.
  public static var examples: [LiteAnalyticsPeriod] {
    [
      LiteAnalyticsPeriod(
        name: "7 days",
        stats: [
          LiteAnalyticsStat(
            name: "Visitors", value: "5,810", change: 0.1, isGood: true,
            trend: [820, 910, 880, 1040, 990, 610, 560]
          ),
          LiteAnalyticsStat(name: "Sign-ups", value: "142", change: 0.18, isGood: true, trend: [16, 19, 18, 25, 28, 17, 19]),
          LiteAnalyticsStat(
            name: "Time on page", value: "2 min 10 s", change: -0.04, isGood: false,
            trend: [140, 138, 135, 131, 128, 126, 127]
          ),
          LiteAnalyticsStat(
            name: "Left at once", value: "38%", change: -0.06, isGood: true,
            trend: [42, 41, 41, 39, 38, 37, 37]
          ),
        ],
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        now: [820, 910, 880, 1040, 990, 610, 560],
        before: [760, 800, 840, 860, 900, 580, 540],
        sources: [
          LiteChartItem("Search", 2760), LiteChartItem("Direct", 1580),
          LiteChartItem("Social", 910), LiteChartItem("Email", 560),
        ],
        pages: [
          LiteChartItem("/", 3120), LiteChartItem("/pricing", 1840),
          LiteChartItem("/docs", 1410), LiteChartItem("/blog/dark-mode", 760),
        ]
      ),
      LiteAnalyticsPeriod(
        name: "30 days",
        stats: [
          LiteAnalyticsStat(name: "Visitors", value: "24,580", change: 0.12, isGood: true, trend: [39, 42, 41, 47, 50, 53, 56]),
          LiteAnalyticsStat(name: "Sign-ups", value: "604", change: 0.08, isGood: true, trend: [78, 80, 84, 83, 89, 94, 96]),
          LiteAnalyticsStat(
            name: "Time on page", value: "2 min 24 s", change: 0.05, isGood: true,
            trend: [132, 136, 134, 140, 143, 146, 150]
          ),
          LiteAnalyticsStat(
            name: "Left at once", value: "41%", change: 0.02, isGood: false,
            trend: [38, 39, 39, 40, 41, 41, 42]
          ),
        ],
        labels: ["26 Nov", "1 Dec", "6 Dec", "11 Dec", "16 Dec", "21 Dec", "25 Dec"],
        now: [3900, 4200, 4100, 4700, 5000, 5300, 5600],
        before: [3700, 3800, 4000, 3900, 4200, 4400, 4300],
        sources: [
          LiteChartItem("Search", 11800), LiteChartItem("Direct", 6640),
          LiteChartItem("Social", 3690), LiteChartItem("Email", 2450),
        ],
        pages: [
          LiteChartItem("/", 12900), LiteChartItem("/pricing", 7350),
          LiteChartItem("/docs", 6820), LiteChartItem("/blog/dark-mode", 3180),
        ]
      ),
      LiteAnalyticsPeriod(
        name: "12 months",
        stats: [
          LiteAnalyticsStat(
            name: "Visitors", value: "230,900", change: 0.53, isGood: true,
            trend: [142, 164, 160, 178, 189, 196, 214, 228, 259]
          ),
          LiteAnalyticsStat(
            name: "Sign-ups", value: "6,120", change: 0.41, isGood: true,
            trend: [360, 410, 430, 470, 500, 530, 570, 640, 740]
          ),
          LiteAnalyticsStat(
            name: "Time on page", value: "2 min 18 s", change: 0.09, isGood: true,
            trend: [118, 124, 127, 130, 133, 138, 141, 148]
          ),
          LiteAnalyticsStat(
            name: "Left at once", value: "42%", change: -0.11, isGood: true,
            trend: [51, 49, 47, 46, 44, 42, 41, 39, 38]
          ),
        ],
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        now: [14200, 15100, 16400, 16000, 17800, 18900, 18200, 19600, 21400, 22800, 24600, 25900],
        before: [9800, 10200, 11000, 11900, 12100, 12800, 12400, 13100, 13900, 14100, 14600, 14900],
        sources: [
          LiteChartItem("Search", 113000), LiteChartItem("Direct", 58400),
          LiteChartItem("Social", 36900), LiteChartItem("Email", 22600),
        ],
        pages: [
          LiteChartItem("/", 121000), LiteChartItem("/pricing", 66200),
          LiteChartItem("/docs", 61900), LiteChartItem("/blog/dark-mode", 24800),
        ]
      ),
    ]
  }
}

/// The words of ``LiteAnalyticsDashboardBlock``. The defaults are an example: replace them with your own.
public struct LiteAnalyticsDashboardContent {
  public var title = "Website"
  public var period = "Period"
  public var compared: (_ change: String) -> String = { "\($0) compared with the period before" }
  public var chart = "Visitors"
  public var series = ["This period", "Period before"]
  public var sources = "Where people come from"
  public var visits = "Visits"
  public var pages = "Most visited pages"
  public var views: (_ count: Double) -> String = { "\($0.formatted(.number.precision(.fractionLength(0)))) views" }

  public init() {
    #if os(macOS)
    sources = "Where People Come From"
    pages = "Most Visited Pages"
    #endif
  }
}

/// The page people open every morning: one period on top changes the numbers, the trend, the sources and the pages.
public struct LiteAnalyticsDashboardBlock: View {
  @State private var chosen: Int
  let periods: [LiteAnalyticsPeriod]
  let content: LiteAnalyticsDashboardContent

  /// - Parameters:
  ///   - periods: start with ``LiteAnalyticsPeriod/examples``.
  ///   - chosen: the place of the first period to show.
  public init(
    periods: [LiteAnalyticsPeriod],
    chosen: Int = 0,
    content: LiteAnalyticsDashboardContent = LiteAnalyticsDashboardContent()
  ) {
    self.periods = periods
    _chosen = State(initialValue: chosen)
    self.content = content
  }

  public var body: some View {
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          Picker(content.period, selection: $chosen) {
            ForEach(periods.indices, id: \.self) { Text(periods[$0].name).tag($0) }
          }
          .labelsHidden()
          .litePicker(.segmented)
          .frame(maxWidth: isWide ? 320 : .infinity, alignment: .leading)
          if periods.indices.contains(chosen) { numbers(periods[chosen], isWide: isWide) }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(isWide ? LiteTokens.Space.s6 : LiteTokens.Space.s4)
        .frame(maxWidth: 1120)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  @ViewBuilder
  private func numbers(_ period: LiteAnalyticsPeriod, isWide: Bool) -> some View {
    let columns = Array(repeating: GridItem(.flexible(), spacing: LiteTokens.Space.s3), count: isWide ? 4 : 2)
    LazyVGrid(columns: columns, spacing: LiteTokens.Space.s3) {
      ForEach(period.stats, content: card)
    }
    LiteAreaChart(
      content.chart,
      description: period.name,
      series: content.series,
      data: period.labels.indices.map { LiteChartValues(period.labels[$0], period.now[$0], period.before[$0]) }
    )
    SideBySide(isWide: isWide) {
      LiteDonutChart(content.sources, data: period.sources, centerLabel: content.visits)
      Panel(title: content.pages) {
        let most = period.pages.map(\.value).max() ?? 1
        ForEach(period.pages, id: \.label) { page in
          AmountRow(name: page.label, amount: content.views(page.value), share: page.value / most)
        }
      }
    }
  }

  private func card(_ stat: LiteAnalyticsStat) -> some View {
    let change = stat.change.formatted(.percent.precision(.fractionLength(0)).sign(strategy: .always(includingZero: false)))
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Text(stat.name).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      Text(stat.value).font(.title2.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.7)
      HStack {
        Text(change)
          .font(.callout.weight(.medium))
          .foregroundStyle(stat.isGood ? LiteTokens.Color.success : LiteTokens.Color.danger)
          .accessibilityLabel(content.compared(change))
        Spacer(minLength: 0)
        LiteSparkline(stat.trend, tone: .muted, size: CGSize(width: 56, height: 24))
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .outlined()
    .accessibilityElement(children: .combine)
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
