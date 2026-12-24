#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One row of ``LiteFilteredListBlock``. `group` is one of the filters in ``LiteFilteredListContent``.
public struct LiteCustomer: Identifiable {
  public var id: String
  public var name: String
  public var city: String
  public var group: String

  public init(id: String, name: String, city: String, group: String) {
    self.id = id
    self.name = name
    self.city = city
    self.group = group
  }
}

/// The words of ``LiteFilteredListBlock``. The defaults are an example: replace them with your own.
public struct LiteFilteredListContent {
  public var title = "Customers"
  public var search = "Search customers"
  public var filter = "Filter"
  public var all = "All"
  public var filters = ["Active", "Archived"]
  public var count: (_ count: Int) -> String = { $0 == 1 ? "1 customer" : "\($0) customers" }
  public var noResults = "Try another name or city."
  public var customers = [
    LiteCustomer(id: "1", name: "Andi Pratama", city: "Jakarta", group: "Active"),
    LiteCustomer(id: "2", name: "Budi Santoso", city: "Bandung", group: "Active"),
    LiteCustomer(id: "3", name: "Citra Lestari", city: "Jakarta", group: "Archived"),
    LiteCustomer(id: "4", name: "Dewi Anggraini", city: "Surabaya", group: "Active"),
    LiteCustomer(id: "5", name: "Eko Saputra", city: "Jakarta", group: "Active"),
  ]

  public init() {}
}

/// A list with search and a filter, showing how many items match. It filters as people type.
public struct LiteFilteredListBlock: View {
  @State private var query = ""
  @State private var filter: String?
  let content: LiteFilteredListContent
  let onOpen: (_ id: String) -> Void

  public init(content: LiteFilteredListContent = LiteFilteredListContent(), onOpen: @escaping (_ id: String) -> Void) {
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
    List {
      Picker(content.filter, selection: $filter) {
        Text(content.all).tag(String?.none)
        ForEach(content.filters, id: \.self) { Text($0).tag(String?.some($0)) }
      }
      .litePicker(.segmented)
      .listRowInsets(EdgeInsets())
      .listRowBackground(Color.clear)
      LiteSection(content.count(found.count)) {
        ForEach(found) { customer in
          Button { onOpen(customer.id) } label: { row(customer) }
        }
        if found.isEmpty {
          Text(content.noResults).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
    }
    .liteList(.insetGrouped)
    .liteNavigationBar(content.title)
    .liteSearchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: content.search)
  }

  private func row(_ customer: LiteCustomer) -> some View {
    HStack {
      VStack(alignment: .leading, spacing: 2) {
        Text(customer.name).foregroundStyle(LiteTokens.Color.fg)
        Text(customer.city).font(.subheadline).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      Spacer(minLength: LiteTokens.Space.s2)
      Image(systemName: "chevron.right")
        .font(.footnote.weight(.semibold))
        .foregroundStyle(LiteTokens.Color.fgSubtle)
        .accessibilityHidden(true)
    }
    .accessibilityElement(children: .combine)
  }
}
#endif
