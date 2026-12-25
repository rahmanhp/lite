#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The people who signed up in one month, in ``LiteCohortRetentionBlock``.
public struct LiteCohort: Identifiable, Sendable {
  public var name: String
  public var people: Int
  /// how many were still here after each month.
  public var back: [Int]

  public init(name: String, people: Int, back: [Int]) {
    self.name = name
    self.people = people
    self.back = back
  }

  public var id: String { name }
  
  /// The example cohorts.
  public static var examples: [LiteCohort] {
    [
      LiteCohort(name: "Jul", people: 412, back: [251, 198, 169, 152, 144]),
      LiteCohort(name: "Aug", people: 460, back: [290, 226, 198, 179]),
      LiteCohort(name: "Sep", people: 438, back: [289, 237, 205]),
      LiteCohort(name: "Oct", people: 521, back: [359, 297]),
      LiteCohort(name: "Nov", people: 604, back: [441]),
    ]
  }
}

/// The words of ``LiteCohortRetentionBlock``. The defaults are an example: replace them with your own.
public struct LiteCohortRetentionContent {
  public var title = "Do People Come Back?"
  public var lead = "Everyone who signed up in a month is one group. Each column is one month later."
  public var unit = "Show as"
  public var share = "Share"
  public var people = "People"
  public var table = "Groups by Sign-up Month"
  public var tableNote = "Months after sign-up"
  public var average = "Average of All Groups"
  public var averageNote = "How many are still here after each month"
  public var month: (_ number: Int) -> String = { "Month \($0)" }

  public init() {}
}

/// How many people of every sign-up month are still here later, as a share or as people, with the average curve.
public struct LiteCohortRetentionBlock: View {
  @State private var showsPeople = false
  let cohorts: [LiteCohort]
  let content: LiteCohortRetentionContent

  /// - Parameter cohorts: the oldest first. Start with ``LiteCohort/examples``.
  public init(
    cohorts: [LiteCohort],
    content: LiteCohortRetentionContent = LiteCohortRetentionContent()
  ) {
    self.cohorts = cohorts
    self.content = content
  }

  public var body: some View {
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          HStack(alignment: .bottom) {
            VStack(alignment: .leading, spacing: 2) {
              Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
              Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted).fixedSize(horizontal: false, vertical: true)
            }
            Spacer()
            Picker(content.unit, selection: $showsPeople) {
              Text(content.share).tag(false)
              Text(content.people).tag(true)
            }
            .labelsHidden()
            .litePicker(.segmented)
            .fixedSize()
          }
          SideBySide(isWide: isWide) {
            table
            LiteAreaChart(
              content.average,
              description: content.averageNote,
              series: [content.average],
              data: ([1] + Self.average(cohorts)).enumerated().map { LiteChartValues(content.month($0.offset), $0.element) },
              height: 152,
              format: .percent
            )
            .frame(maxWidth: isWide ? 336 : .infinity)
          }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(LiteTokens.Space.s6)
        .frame(maxWidth: 1008)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private var table: some View {
    let months = cohorts.map(\.back.count).max() ?? 0
    return LiteHeatmap(
      content.table,
      description: content.tableNote,
      columns: (0..<months).map { String($0 + 1) },
      rows: cohorts.map { cohort in
        LiteHeatmapRow(
          "\(cohort.name) · \(cohort.people)",
          (0..<months).map { month in
            guard month < cohort.back.count else { return nil }
            return showsPeople ? Double(cohort.back[month]) : Double(cohort.back[month]) / Double(cohort.people)
          }
        )
      },
      showsValues: true,
      format: showsPeople ? .number : .percent
    )
  }

  /// Every cohort counts by its people. The ones that are not that old yet are left out.
  static func average(_ cohorts: [LiteCohort]) -> [Double] {
    (0..<(cohorts.map(\.back.count).max() ?? 0)).map { month in
      let old = cohorts.filter { $0.back.count > month }
      return Double(old.reduce(0) { $0 + $1.back[month] }) / Double(max(old.reduce(0) { $0 + $1.people }, 1))
    }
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
#endif
