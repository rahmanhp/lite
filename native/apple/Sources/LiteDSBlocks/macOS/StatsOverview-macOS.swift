#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One number of ``LiteStatsOverviewBlock``. The arrow and the sign in `change` say what its color says.
public struct LiteStat: Identifiable {
  public var name: String
  public var value: String
  public var change: String
  public var isGood: Bool
  public var id: String { name }

  public init(_ name: String, value: String, change: String, isGood: Bool = true) {
    self.name = name
    self.value = value
    self.change = change
    self.isGood = isGood
  }
}

/// What ``LiteStatsOverviewBlock`` shows for one period. `progress` is from 0 to 1.
public struct LiteStatsPeriod {
  public var name: String
  public var stats: [LiteStat]
  public var goal: String
  public var progress: Double

  public init(_ name: String, stats: [LiteStat], goal: String, progress: Double) {
    self.name = name
    self.stats = stats
    self.goal = goal
    self.progress = progress
  }
}

/// The words and numbers of ``LiteStatsOverviewBlock``. The defaults are an example: replace them with your own.
public struct LiteStatsOverviewContent {
  public var title = "Overview"
  public var period = "Period"
  public var goalTitle = "Monthly goal"
  public var periods = [
    LiteStatsPeriod(
      "Day",
      stats: [
        LiteStat("Revenue", value: "Rp7,1 jt", change: "↑ +3% vs yesterday"),
        LiteStat("Orders", value: "184", change: "↓ −2% vs yesterday", isGood: false),
        LiteStat("Customers", value: "41", change: "↑ +1% vs yesterday"),
      ],
      goal: "Rp48,2 jt of Rp70 jt",
      progress: 0.69
    ),
    LiteStatsPeriod(
      "Week",
      stats: [
        LiteStat("Revenue", value: "Rp48,2 jt", change: "↑ +12% vs last week"),
        LiteStat("Orders", value: "1.284", change: "↑ +4% vs last week"),
        LiteStat("Customers", value: "312", change: "↑ +9% vs last week"),
      ],
      goal: "Rp48,2 jt of Rp70 jt",
      progress: 0.69
    ),
    LiteStatsPeriod(
      "Month",
      stats: [
        LiteStat("Revenue", value: "Rp192 jt", change: "↑ +9% vs last month"),
        LiteStat("Orders", value: "5.106", change: "↑ +6% vs last month"),
        LiteStat("Customers", value: "1.190", change: "↑ +5% vs last month"),
      ],
      goal: "Rp48,2 jt of Rp70 jt",
      progress: 0.69
    ),
  ]

  public init() {}
}

/// Key numbers with their change, and progress toward a goal.
public struct LiteStatsOverviewBlock: View {
  @State private var current: Int
  let content: LiteStatsOverviewContent

  /// - Parameter period: the index of the period that is open first.
  public init(period: Int = 0, content: LiteStatsOverviewContent = LiteStatsOverviewContent()) {
    _current = State(initialValue: period)
    self.content = content
  }

  public var body: some View {
    let period = content.periods[current]
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        Picker(content.period, selection: $current) {
          ForEach(content.periods.indices, id: \.self) { Text(content.periods[$0].name).tag($0) }
        }
        .labelsHidden()
        .litePicker(.segmented)
        .fixedSize()
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 130), spacing: LiteTokens.Space.s3)], spacing: LiteTokens.Space.s3) {
          ForEach(period.stats, content: card)
        }
        goal(period)
      }
      .padding(LiteTokens.Space.s5)
    }
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private func card(_ stat: LiteStat) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Text(stat.name).font(.subheadline).foregroundStyle(LiteTokens.Color.fgMuted)
      Text(stat.value).font(.title2.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg)
      Text(stat.change).font(.caption).foregroundStyle(stat.isGood ? LiteTokens.Color.success : LiteTokens.Color.danger)
    }
    .modifier(Card())
    .accessibilityElement(children: .combine)
  }

  private func goal(_ period: LiteStatsPeriod) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Text(content.goalTitle).font(.headline).foregroundStyle(LiteTokens.Color.fg)
      Text(period.goal).font(.subheadline).foregroundStyle(LiteTokens.Color.fgMuted)
      ProgressView(value: period.progress).progressViewStyle(.lite).accessibilityHidden(true)
    }
    .modifier(Card())
    .accessibilityElement(children: .combine)
  }
}

private struct Card: ViewModifier {
  func body(content: Content) -> some View {
    content
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(LiteTokens.Space.s4)
      .background(
        LiteTokens.Color.surface,
        in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
      )
  }
}
#endif
