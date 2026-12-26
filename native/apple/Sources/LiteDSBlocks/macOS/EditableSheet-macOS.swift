#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One line of the budget in ``LiteEditableSheetBlock``.
public struct LiteBudgetRow: Identifiable, Hashable, Sendable {
  public var id: String
  public var item: String
  public var team: String
  public var first: Double
  public var second: Double

  public init(id: String, item: String, team: String, first: Double, second: Double) {
    self.id = id
    self.item = item
    self.team = team
    self.first = first
    self.second = second
  }

  /// The example budget.
  public static let examples = [
    LiteBudgetRow(id: "tools", item: "Design tools", team: "Design", first: 2_400, second: 2_400),
    LiteBudgetRow(id: "servers", item: "Servers", team: "Engineering", first: 9_600, second: 11_200),
    LiteBudgetRow(id: "ads", item: "Ads", team: "Marketing", first: 7_000, second: 4_500),
    LiteBudgetRow(id: "events", item: "Events", team: "Marketing", first: 3_000, second: 8_000),
    LiteBudgetRow(id: "phones", item: "Phone line", team: "Support", first: 900, second: 900),
  ]
}

/// The words of ``LiteEditableSheetBlock``. The defaults are an example: replace them with your own.
public struct LiteEditableSheetContent {
  public var title = "Budget 2027"
  public var lead = "Press a cell and type. Tab goes to the next one."
  public var grid = "Budget by team"
  public var item = "Item"
  public var team = "Team"
  public var first = "Jan to Jun"
  public var second = "Jul to Dec"
  public var total = "Together"
  public var saved = "Everything is saved"
  public var changed: (_ count: Int) -> String = { $0 == 1 ? "1 row changed" : "\($0) rows changed" }
  public var discard = "Discard"
  public var save = "Save"
  public var low = "Use 0 or more"
  public var currency = "USD"

  public init() {}
}

/// A small spreadsheet with totals. Changes wait in a bar at the bottom until people save or discard them.
public struct LiteEditableSheetBlock: View {
  @State private var draft: [LiteGridRow]
  let rows: [LiteBudgetRow]
  let content: LiteEditableSheetContent
  let onSave: (_ rows: [LiteBudgetRow]) -> Void

  /// - Parameters:
  ///   - rows: what is saved. Start with ``LiteBudgetRow/examples``.
  ///   - onSave: gets all rows. Give them back as `rows`.
  public init(
    rows: [LiteBudgetRow],
    content: LiteEditableSheetContent = LiteEditableSheetContent(),
    onSave: @escaping (_ rows: [LiteBudgetRow]) -> Void
  ) {
    self.rows = rows
    self.content = content
    self.onSave = onSave
    _draft = State(initialValue: rows.map(Self.cells))
  }

  static func cells(_ row: LiteBudgetRow) -> LiteGridRow {
    let text = { (number: Double) in number.formatted(.number.grouping(.never).locale(Locale(identifier: "en_US_POSIX"))) }
    return LiteGridRow(
      id: row.id,
      cells: ["item": row.item, "team": row.team, "first": text(row.first), "second": text(row.second)]
    )
  }

  static func row(_ cells: LiteGridRow) -> LiteBudgetRow {
    let number = { (key: String) in Double(cells.cells[key]?.replacingOccurrences(of: ",", with: "") ?? "") ?? 0 }
    return LiteBudgetRow(
      id: cells.id,
      item: cells.cells["item"] ?? "",
      team: cells.cells["team"] ?? "",
      first: number("first"),
      second: number("second")
    )
  }

  private var columns: [LiteGridColumn] {
    let low = content.low
    let check: @Sendable (String) -> String? = { text in
      Double(text.replacingOccurrences(of: ",", with: "")).map { $0 >= 0 } ?? text.isEmpty ? nil : low
    }
    return [
      LiteGridColumn(id: "item", title: content.item, width: 216),
      LiteGridColumn(id: "team", title: content.team, width: 172),
      LiteGridColumn(id: "first", title: content.first, width: 128, kind: .number, check: check),
      LiteGridColumn(id: "second", title: content.second, width: 128, kind: .number, check: check),
    ]
  }

  public var body: some View {
    let new = draft.map(Self.row)
    let changes = new.filter { !rows.contains($0) }.count
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        HStack(alignment: .bottom) {
          VStack(alignment: .leading, spacing: 2) {
            Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
            Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          Spacer()
          HStack(spacing: LiteTokens.Space.s2) {
            Text(content.total).foregroundStyle(LiteTokens.Color.fgMuted)
            Text(
              new.reduce(0) { $0 + $1.first + $1.second },
              format: .currency(code: content.currency).presentation(.narrow).precision(.fractionLength(0))
            )
            .font(.headline)
            .monospacedDigit()
          }
          .accessibilityElement(children: .combine)
        }
        LiteEditableGrid(content.grid, columns: columns, rows: $draft) {
          draft.append(Self.cells(LiteBudgetRow(id: UUID().uuidString, item: "", team: "", first: 0, second: 0)))
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s5)
      .frame(maxWidth: 720)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .actionBar {
      Text(changes > 0 ? content.changed(changes) : content.saved)
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .accessibilityAddTraits(.updatesFrequently)
      Button(content.discard) { draft = rows.map(Self.cells) }
        .buttonStyle(.lite(.bordered))
        .disabled(changes == 0)
      Button(content.save) { onSave(new) }
        .buttonStyle(.lite)
        .keyboardShortcut("s")
        .disabled(changes == 0)
    }
    .navigationTitle(content.title)
  }
}

extension View {
  /// The main actions, always in view: at the bottom of an iPhone screen, or in a bar under the content of a window.
  fileprivate func actionBar<Actions: View>(@ViewBuilder _ actions: () -> Actions) -> some View {
    safeAreaInset(edge: .bottom, spacing: 0) {
      VStack(spacing: 0) {
        Divider().overlay(LiteTokens.Color.line)
        HStack(spacing: LiteTokens.Space.s2) {
          if !fillsWidth { Spacer(minLength: 0) }
          actions()
        }
        .padding(.horizontal, LiteTokens.Space.s4)
        .padding(.vertical, LiteTokens.Space.s3)
      }
      .background(LiteTokens.Color.bg)
    }
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif
#endif
