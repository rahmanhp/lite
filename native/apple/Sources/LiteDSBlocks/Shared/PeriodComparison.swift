import LiteDS
import LiteDSComponents
import SwiftUI

/// One number in ``LitePeriodComparisonBlock``, with a value for every step of the period.
public struct LiteComparedNumber: Identifiable, Sendable {
  public var name: String
  public var now: [Double]
  /// The values of each period to compare with.
  public var before: [[Double]]
  /// The total is the average of the values, not their sum.
  public var isAverage: Bool
  public var lowerIsBetter: Bool
  public var write: @Sendable (Double) -> String

  public init(
    name: String,
    now: [Double],
    before: [[Double]],
    isAverage: Bool = false,
    lowerIsBetter: Bool = false,
    write: @escaping @Sendable (Double) -> String = { $0.formatted(.number.precision(.fractionLength(0))) }
  ) {
    self.name = name
    self.now = now
    self.before = before
    self.isAverage = isAverage
    self.lowerIsBetter = lowerIsBetter
    self.write = write
  }

  public var id: String { name }

  func total(_ values: [Double]) -> Double {
    let sum = values.reduce(0, +)
    return isAverage && !values.isEmpty ? sum / Double(values.count) : sum
  }

  /// 0.1 for 10% more than in the period at this place.
  func change(since period: Int) -> Double { total(now) / total(before[period]) - 1 }

  /// The example numbers.
  public static var examples: [LiteComparedNumber] {
    [
      LiteComparedNumber(
        name: "Revenue",
        now: [11_200, 12_400, 14_100, 10_500],
        before: [[10_100, 10_600, 11_200, 10_400], [7_800, 8_300, 9_600, 7_100]],
        write: { $0.formatted(.currency(code: "USD").precision(.fractionLength(0))) }
      ),
      LiteComparedNumber(name: "Orders", now: [310, 342, 398, 286], before: [[298, 305, 322, 300], [240, 251, 290, 214]]),
      LiteComparedNumber(
        name: "Average order",
        now: [36.13, 36.26, 35.43, 36.71],
        before: [[33.89, 34.75, 34.78, 34.67], [32.5, 33.07, 33.1, 33.18]],
        isAverage: true,
        write: { $0.formatted(.currency(code: "USD")) }
      ),
      LiteComparedNumber(name: "Returns", now: [14, 17, 21, 18], before: [[16, 15, 14, 15], [15, 19, 22, 17]], lowerIsBetter: true),
    ]
  }
}

/// The words of ``LitePeriodComparisonBlock``. The defaults are an example: replace them with your own.
public struct LitePeriodComparisonContent {
  public var title = "Compare periods"
  public var now = "December 2026"
  public var with = "Compare with"
  public var periods = ["November 2026", "December 2025"]
  public var steps = ["Week 1", "Week 2", "Week 3", "Week 4"]
  public var hint = "Choose a row to see it in the chart."
  public var before: (_ amount: String) -> String = { "Before: \($0)" }

  public init() {
    #if os(macOS)
    title = "Compare Periods"
    #endif
  }
}

/// This month next to another one: every number with its change, and the chosen one week by week.
public struct LitePeriodComparisonBlock: View {
  @State private var period = 0
  @State private var chosen = 0
  let numbers: [LiteComparedNumber]
  let content: LitePeriodComparisonContent

  /// - Parameter numbers: start with ``LiteComparedNumber/examples``.
  public init(
    numbers: [LiteComparedNumber],
    content: LitePeriodComparisonContent = LitePeriodComparisonContent()
  ) {
    self.numbers = numbers
    self.content = content
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        HStack {
          Text(content.with)
          Spacer()
          Picker(content.with, selection: $period) {
            ForEach(content.periods.indices, id: \.self) { Text(content.periods[$0]).tag($0) }
          }
          .labelsHidden()
          .litePicker(.menu)
          .fixedSize()
        }
        if numbers.indices.contains(chosen) { chart(numbers[chosen]) }
        Text(content.hint).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        VStack(spacing: 0) {
          ForEach(numbers.indices, id: \.self) { index in
            if index > 0 { Divider().overlay(LiteTokens.Color.line) }
            row(numbers[index], at: index)
          }
        }
        .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
        .outlined()
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 800)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private func chart(_ number: LiteComparedNumber) -> some View {
    let write = number.write
    return LiteAreaChart(
      number.name,
      series: [content.now, content.periods[period]],
      data: content.steps.indices.map { LiteChartValues(content.steps[$0], number.now[$0], number.before[period][$0]) },
      format: LiteChartFormat(write: { value, _ in write(value) })
    )
  }

  private func row(_ number: LiteComparedNumber, at index: Int) -> some View {
    let change = number.change(since: period)
    let isGood = number.lowerIsBetter ? change < 0 : change > 0
    return Button {
      chosen = index
    } label: {
      HStack(spacing: LiteTokens.Space.s3) {
        VStack(alignment: .leading, spacing: 2) {
          Text(number.name).fontWeight(.medium)
          Text(content.before(number.write(number.total(number.before[period]))))
            .font(.callout)
            .foregroundStyle(LiteTokens.Color.fgMuted)
        }
        Spacer(minLength: 0)
        Text(number.write(number.total(number.now))).font(.headline).monospacedDigit()
        StatusPill(
          text: change.formatted(.percent.precision(.fractionLength(0...1)).sign(strategy: .always(includingZero: false))),
          color: isGood ? LiteTokens.Color.success : LiteTokens.Color.danger,
          background: isGood ? LiteTokens.Color.successSubtle : LiteTokens.Color.dangerSubtle
        )
      }
      .padding(LiteTokens.Space.s4)
      .background(index == chosen ? LiteTokens.Color.primarySubtle : LiteTokens.Color.bg)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(index == chosen ? .isSelected : [])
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
