import LiteDS
import LiteDSComponents
import SwiftUI

/// What one agent or person used, in ``LiteAiUsageBlock``.
public struct LiteAiUsageRow: Identifiable, Sendable {
  public var name: String
  public var used: String
  public var cost: String

  public init(name: String, used: String, cost: String) {
    self.name = name
    self.used = used
    self.cost = cost
  }

  public var id: String { name }
}

/// One way to group the costs in ``LiteAiUsageBlock``.
public struct LiteAiUsageGroup: Identifiable, Sendable {
  public var name: String
  /// the most expensive first.
  public var rows: [LiteAiUsageRow]

  public init(name: String, rows: [LiteAiUsageRow]) {
    self.name = name
    self.rows = rows
  }

  public var id: String { name }

  /// The example groups.
  public static var examples: [LiteAiUsageGroup] {
    [
      LiteAiUsageGroup(
        name: "By agent",
        rows: [
          LiteAiUsageRow(name: "Support replies", used: "1,840 runs · 9.2M tokens", cost: "$78.40"),
          LiteAiUsageRow(name: "Weekly research", used: "62 runs · 4.1M tokens", cost: "$49.30"),
          LiteAiUsageRow(name: "Code review", used: "214 runs · 2.6M tokens", cost: "$21.10"),
          LiteAiUsageRow(name: "Picture studio", used: "97 runs · 310K tokens", cost: "$11.20"),
        ]
      ),
      LiteAiUsageGroup(
        name: "By person",
        rows: [
          LiteAiUsageRow(name: "Dina Kusuma", used: "1,210 runs · 7.4M tokens", cost: "$71.60"),
          LiteAiUsageRow(name: "Bima Surya", used: "698 runs · 5.9M tokens", cost: "$58.70"),
          LiteAiUsageRow(name: "Nadia Lestari", used: "305 runs · 2.9M tokens", cost: "$29.70"),
        ]
      ),
    ]
  }
}

/// The words of ``LiteAiUsageBlock``. The defaults are an example: replace them with your own.
public struct LiteAiUsageContent {
  public var title = "AI usage and spend"
  public var lead = "December, until today"
  public var budget = "Budget for this month"
  public var note = "Starts again on 1 January"
  public var change = "Change budget"
  public var stop = "Stop agents at the budget"
  public var stopText = "People can still use the chat."
  public var limit = 200.0
  public var money: (_ amount: Double) -> String = { $0.formatted(.currency(code: "USD")) }
  public var format = LiteChartFormat.currency("USD")
  public var chart = "Spend per week"
  public var chartNote = "By the first day of the week"
  public var models = ["Large", "Fast", "Pictures"]
  public var weeks = [
    LiteChartValues("1 Dec", 24.1, 6.4, 3.2), LiteChartValues("8 Dec", 31.6, 7.9, 2.4), LiteChartValues("15 Dec", 38.2, 9.1, 6.8),
    LiteChartValues("22 Dec", 21.5, 5.2, 3.6),
  ]
  public var group = "Group by"

  public init() {
    #if os(macOS)
    title = "AI Usage and Spend"
    change = "Change Budget…"
    chart = "Spend per Week"
    #endif
  }
}

/// What the AI costs this month: the budget, the weeks by model, and who or what uses the most. The weeks in the content add up
/// to what is used of the budget.
public struct LiteAiUsageBlock: View {
  @State private var chosen = 0
  @Binding var stopsAtBudget: Bool
  let groups: [LiteAiUsageGroup]
  let content: LiteAiUsageContent
  let onChangeBudget: () -> Void

  /// - Parameter groups: start with ``LiteAiUsageGroup/examples``.
  public init(
    groups: [LiteAiUsageGroup],
    stopsAtBudget: Binding<Bool>,
    content: LiteAiUsageContent = LiteAiUsageContent(),
    onChangeBudget: @escaping () -> Void
  ) {
    self.groups = groups
    _stopsAtBudget = stopsAtBudget
    self.content = content
    self.onChangeBudget = onChangeBudget
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          LiteUsageMeter(
            content.budget,
            used: content.weeks.reduce(0) { $0 + $1.values.reduce(0, +) },
            limit: content.limit,
            note: content.note,
            format: content.money
          ) {
            Button(content.change, action: onChangeBudget).buttonStyle(.lite(.bordered))
          }
          Divider().overlay(LiteTokens.Color.line)
          Toggle(isOn: $stopsAtBudget) { RowText(title: content.stop, details: content.stopText) }.toggleStyle(.lite)
        }
        .padding(LiteTokens.Space.s4)
        .outlined()
        LiteBarChart(
          content.chart,
          description: content.chartNote,
          series: content.models,
          data: content.weeks,
          isStacked: true,
          format: content.format
        )
        Picker(content.group, selection: $chosen) {
          ForEach(groups.indices, id: \.self) { Text(groups[$0].name).tag($0) }
        }
        .labelsHidden()
        .litePicker(.segmented)
        .frame(maxWidth: 320, alignment: .leading)
        if groups.indices.contains(chosen) { rows(groups[chosen].rows) }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 800)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private func rows(_ rows: [LiteAiUsageRow]) -> some View {
    VStack(spacing: LiteTokens.Space.s3) {
      ForEach(rows) { row in
        if row.id != rows.first?.id { Divider().overlay(LiteTokens.Color.line) }
        HStack {
          RowText(title: row.name, details: row.used)
          Text(row.cost).fontWeight(.medium).monospacedDigit()
        }
        .accessibilityElement(children: .combine)
      }
    }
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

private struct RowText: View {
  let title: String
  let details: String

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(title).foregroundStyle(LiteTokens.Color.fg)
      Text(details).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityElement(children: .combine)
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
