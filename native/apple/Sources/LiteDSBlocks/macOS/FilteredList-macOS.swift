#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One row of ``LiteFilteredListBlock``. `group` is one of the filters in ``LiteFilteredListContent``.
public struct LiteCustomer: Identifiable {
  public var id: String
  public var name: String
  public var city: String
  public var orders: Int
  public var group: String

  public init(id: String, name: String, city: String, orders: Int, group: String) {
    self.id = id
    self.name = name
    self.city = city
    self.orders = orders
    self.group = group
  }
}

/// The words of ``LiteFilteredListBlock``. The defaults are an example: replace them with your own.
public struct LiteFilteredListContent {
  public var title = "Customers"
  public var search = "Search"
  public var filter = "Filter"
  public var all = "All"
  public var filters = ["Active", "Archived"]
  public var count: (_ count: Int) -> String = { $0 == 1 ? "1 customer" : "\($0) customers" }
  public var name = "Name"
  public var city = "City"
  public var orders = "Orders"
  public var customers = [
    LiteCustomer(id: "1", name: "Andi Pratama", city: "Jakarta", orders: 12, group: "Active"),
    LiteCustomer(id: "2", name: "Budi Santoso", city: "Bandung", orders: 8, group: "Active"),
    LiteCustomer(id: "3", name: "Citra Lestari", city: "Jakarta", orders: 5, group: "Archived"),
    LiteCustomer(id: "4", name: "Dewi Anggraini", city: "Surabaya", orders: 3, group: "Active"),
    LiteCustomer(id: "5", name: "Eko Saputra", city: "Jakarta", orders: 1, group: "Active"),
  ]

  public init() {}
}

/// A table with search and a filter, showing how many rows match. It filters as people type; a click on a column sorts by it,
/// and a double click on a row opens it.
public struct LiteFilteredListBlock: View {
  @State private var query: String
  @State private var filter: String?
  @State private var selected: String?
  @State private var order = [KeyPathComparator(\LiteCustomer.name)]
  let content: LiteFilteredListContent
  let onOpen: (_ id: String) -> Void

  /// - Parameters:
  ///   - query: what is in the search field when the window opens.
  ///   - selected: the row that is selected when the window opens.
  public init(
    query: String = "",
    selected: String? = nil,
    content: LiteFilteredListContent = LiteFilteredListContent(),
    onOpen: @escaping (_ id: String) -> Void
  ) {
    _query = State(initialValue: query)
    _selected = State(initialValue: selected)
    self.content = content
    self.onOpen = onOpen
  }

  static func found(_ customers: [LiteCustomer], query: String, filter: String?) -> [LiteCustomer] {
    let query = query.trimmingCharacters(in: .whitespaces)
    return customers.filter { customer in
      (filter == nil || customer.group == filter)
        && (query.isEmpty || customer.name.localizedStandardContains(query) || customer.city.localizedStandardContains(query))
    }
  }

  public var body: some View {
    let found = Self.found(content.customers, query: query, filter: filter)
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      HStack {
        Picker(content.filter, selection: $filter) {
          Text(content.all).tag(String?.none)
          ForEach(content.filters, id: \.self) { Text($0).tag(String?.some($0)) }
        }
        .labelsHidden()
        .litePicker(.segmented)
        .fixedSize()
        Spacer()
        LiteSearchField(text: $query, prompt: content.search).frame(width: 180)
      }
      Text(content.count(found.count)).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      Table(found.sorted(using: order), selection: $selected, sortOrder: $order) {
        TableColumn(Text(content.name), value: \.name)
        TableColumn(Text(content.city), value: \.city)
        TableColumn(Text(content.orders), value: \.orders) { Text("\($0.orders)").monospacedDigit() }
      }
      .liteTable(alternatingRows: true)
      .contextMenu(forSelectionType: String.self) { _ in
      } primaryAction: { ids in
        if let id = ids.first { onOpen(id) }
      }
    }
    .padding(LiteTokens.Space.s5)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }
}
#endif
