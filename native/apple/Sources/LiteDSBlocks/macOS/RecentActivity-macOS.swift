#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One record of ``LiteRecentActivityBlock``.
public struct LiteRecentEvent: Identifiable {
  public var id: String
  public var title: String
  public var date: String
  public var status: String

  public init(id: String, title: String, date: String, status: String) {
    self.id = id
    self.title = title
    self.date = date
    self.status = status
  }
}

/// The words of ``LiteRecentActivityBlock``. The defaults are an example: replace them with your own.
public struct LiteRecentActivityContent {
  public var title = "Activity"
  public var heading = "Recent activity"
  public var search = "Search"
  public var order = "Order"
  public var date = "Date"
  public var status = "Status"
  public var activities = [
    LiteRecentEvent(id: "1042", title: "#1042", date: "Today, 09:20", status: "Paid"),
    LiteRecentEvent(id: "1041", title: "#1041", date: "Today, 08:05", status: "Shipped"),
    LiteRecentEvent(id: "1040", title: "#1040", date: "Yesterday", status: "Refunded"),
    LiteRecentEvent(id: "1039", title: "#1039", date: "Yesterday", status: "Paid"),
  ]

  public init() {}
}

/// The latest records in a table people can search, newest first. A double click opens one.
public struct LiteRecentActivityBlock: View {
  @State private var query = ""
  @State private var selected: String?
  let content: LiteRecentActivityContent
  let onOpen: (_ id: String) -> Void

  /// - Parameter selected: the row that is selected when the window opens.
  public init(
    selected: String? = nil,
    content: LiteRecentActivityContent = LiteRecentActivityContent(),
    onOpen: @escaping (_ id: String) -> Void
  ) {
    _selected = State(initialValue: selected)
    self.content = content
    self.onOpen = onOpen
  }

  private var found: [LiteRecentEvent] {
    content.activities.filter {
      query.isEmpty || $0.title.localizedStandardContains(query) || $0.status.localizedStandardContains(query)
    }
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s4) {
      HStack {
        Text(content.heading).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Spacer()
        LiteSearchField(text: $query, prompt: content.search).frame(width: 180)
      }
      Table(found, selection: $selected) {
        TableColumn(content.order) { Text($0.title) }
        TableColumn(content.date) { Text($0.date) }
        TableColumn(content.status) { Text($0.status) }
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
