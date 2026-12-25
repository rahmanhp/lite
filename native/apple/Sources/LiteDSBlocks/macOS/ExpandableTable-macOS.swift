#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// An order in ``LiteExpandableTableBlock``, with what is in it.
public struct LiteOrder: Identifiable {
  public enum Status: Hashable, Sendable {
    case packing, sent
  }

  public struct Item: Identifiable {
    public var name: String
    public var count: Int
    public var price: Decimal
    public var id: String { name }
    /// What they cost together.
    public var total: Decimal { Decimal(count) * price }

    public init(_ name: String, count: Int, price: Decimal) {
      self.name = name
      self.count = count
      self.price = price
    }
  }

  public var id: String
  public var customer: String
  public var status: Status
  public var items: [Item]
  /// What all items cost together.
  public var total: Decimal { items.reduce(0) { $0 + $1.total } }

  public init(id: String, customer: String, status: Status, items: [Item]) {
    self.id = id
    self.customer = customer
    self.status = status
    self.items = items
  }
}

/// The words of ``LiteExpandableTableBlock``. The defaults are an example: replace them with your own.
public struct LiteExpandableTableContent {
  public var title = "Orders"
  public var order = "Order"
  public var customer = "Customer"
  public var status = "Status"
  public var total = "Total"
  public var statuses: [LiteOrder.Status: String] = [.packing: "Packing", .sent: "Sent"]
  public var toggle: (_ order: String) -> String = { "Items of \($0)" }
  public var opened = "Open"
  public var closed = "Closed"
  public var item: (_ name: String, _ count: Int) -> String = { "\($0) × \($1)" }
  /// The ISO 4217 code of the prices.
  public var currency = "USD"
  public var orders = [
    LiteOrder(
      id: "LT-2041",
      customer: "Studio Biru",
      status: .packing,
      items: [.init("Notebook, A5", count: 4, price: 12), .init("Pen, black", count: 10, price: 2)]
    ),
    LiteOrder(id: "LT-2040", customer: "Kopi Nusantara", status: .sent, items: [.init("Poster, 50 by 70", count: 1, price: 35)]),
    LiteOrder(
      id: "LT-2039",
      customer: "Rute Timur",
      status: .sent,
      items: [.init("Sticker set", count: 3, price: 6), .init("Tote bag", count: 2, price: 18)]
    ),
  ]

  public init() {}
}

/// A table whose rows open to show what is inside, so the overview stays short.
public struct LiteExpandableTableBlock: View {
  /// An order, or one of its items below it.
  private struct Row: Identifiable {
    let order: LiteOrder
    var item: LiteOrder.Item?
    var id: String { item.map { "\(order.id) \($0.id)" } ?? order.id }
  }

  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var open: Set<String>
  let content: LiteExpandableTableContent

  /// - Parameter open: the orders that are open first.
  public init(
    open: Set<String> = [],
    content: LiteExpandableTableContent = LiteExpandableTableContent()
  ) {
    _open = State(initialValue: open)
    self.content = content
  }

  private var rows: [Row] {
    content.orders.flatMap { order in
      [Row(order: order)] + (open.contains(order.id) ? order.items.map { Row(order: order, item: $0) } : [])
    }
  }

  public var body: some View {
    Table(rows) {
      TableColumn(content.order) { name($0) }.width(min: 150, ideal: 200)
      TableColumn(content.customer) { row in
        if row.item == nil { Text(row.order.customer).foregroundStyle(LiteTokens.Color.fgMuted) }
      }
      TableColumn(content.status) { row in
        if row.item == nil { status(row.order) }
      }
      TableColumn(content.total) { row in
        Text(row.item?.total ?? row.order.total, format: .currency(code: content.currency)).monospacedDigit()
      }
    }
    .liteTable()
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  @ViewBuilder
  private func name(_ row: Row) -> some View {
    if let item = row.item {
      Text(content.item(item.name, item.count)).padding(.leading, LiteTokens.Space.s6)
    } else {
      let isOpen = open.contains(row.id)
      HStack(spacing: LiteTokens.Space.s1) {
        Button {
          withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) {
            if isOpen { open.remove(row.id) } else { open.insert(row.id) }
          }
        } label: {
          Image(systemName: "chevron.right")
            .font(.caption.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .rotationEffect(.degrees(isOpen ? 90 : 0))
            .frame(width: LiteTokens.Space.s5, height: LiteTokens.Space.s5)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(content.toggle(row.id))
        .accessibilityValue(isOpen ? content.opened : content.closed)
        Text(row.id).fontWeight(.medium)
      }
    }
  }

  private func status(_ order: LiteOrder) -> some View {
    StatusPill(
      text: content.statuses[order.status] ?? "",
      color: order.status == .sent ? LiteTokens.Color.success : LiteTokens.Color.fg,
      background: order.status == .sent ? LiteTokens.Color.successSubtle : LiteTokens.Color.muted
    )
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
#endif
