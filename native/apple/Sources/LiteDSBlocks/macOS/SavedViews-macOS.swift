#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// A row of ``LiteSavedViewsBlock``.
public struct LiteSavedCustomer: Identifiable, Sendable {
  public var name: String
  /// the name of a plan.
  public var plan: String
  public var seats: Int
  /// the id of a state.
  public var state: String

  public init(name: String, plan: String, seats: Int, state: String) {
    self.name = name
    self.plan = plan
    self.seats = seats
    self.state = state
  }

  public var id: String { name }
  
  /// The example customers.
  public static let examples = [
    LiteSavedCustomer(name: "Northwind Studio", plan: "Business", seats: 48, state: "active"),
    LiteSavedCustomer(name: "Kopi Pagi", plan: "Team", seats: 9, state: "late"),
    LiteSavedCustomer(name: "Harbor Labs", plan: "Business", seats: 31, state: "trial"),
    LiteSavedCustomer(name: "Batik Muda", plan: "Team", seats: 14, state: "active"),
    LiteSavedCustomer(name: "Lumen Press", plan: "Starter", seats: 3, state: "trial"),
    LiteSavedCustomer(name: "Riverbank School", plan: "Business", seats: 120, state: "active"),
  ]
  
  func text(_ field: String) -> String {
    switch field {
    case "name": return name
    case "plan": return plan
    case "seats": return String(seats)
    default: return state
    }
  }
  
  /// Whether the row fits the filter. A rule without a value is not finished yet, so it hides nothing.
  func fits(_ item: LiteFilterItem) -> Bool {
    switch item {
    case .group(let group):
      if group.items.isEmpty { return true }
      return group.matchesAll ? group.items.allSatisfy(fits) : group.items.contains(where: fits)
    case .rule(let rule):
      let own = text(rule.field).lowercased()
      let value = rule.value.trimmingCharacters(in: .whitespaces).lowercased()
      if rule.comparison == .empty { return own.isEmpty }
      if rule.comparison == .notEmpty { return !own.isEmpty }
      if value.isEmpty { return true }
      switch rule.comparison {
      case .contains: return own.contains(value)
      case .notContains: return !own.contains(value)
      case .isNot: return own != value
      case .more: return (Double(own) ?? 0) > (Double(value) ?? 0)
      case .less: return (Double(own) ?? 0) < (Double(value) ?? 0)
      default: return own == value
      }
    }
  }
}

/// A filter with a name, in ``LiteSavedViewsBlock``.
public struct LiteSavedView: Identifiable, Equatable, Codable, Sendable {
  public var id: String
  public var name: String
  public var filter: LiteFilterGroup

  public init(id: String, name: String, filter: LiteFilterGroup) {
    self.id = id
    self.name = name
    self.filter = filter
  }

  /// The example views.
  public static let examples = [
    LiteSavedView(id: "all", name: "All", filter: LiteFilterGroup()),
    LiteSavedView(
      id: "trials",
      name: "Trials",
      filter: LiteFilterGroup(items: [.rule(LiteFilterRule(field: "state", comparison: .is, value: "trial"))])
    ),
    LiteSavedView(
      id: "large",
      name: "Large Teams",
      filter: LiteFilterGroup(items: [.rule(LiteFilterRule(field: "seats", comparison: .more, value: "30"))])
    ),
  ]
}

/// The words of ``LiteSavedViewsBlock``. The defaults are an example: replace them with your own.
public struct LiteSavedViewsContent {
  public var title = "Customers"
  public var views = "Saved Views"
  public var filter = "Filter"
  public var save = "Save as View…"
  public var name = "Name of the View"
  public var placeholder = "Big Teams"
  public var confirm = "Save"
  public var count: (_ count: Int) -> String = { $0 == 1 ? "1 customer" : "\($0) customers" }
  public var empty = "No customer fits these filters."
  public var customer = "Customer"
  public var plan = "Plan"
  public var seats = "Seats"
  public var state = "State"
  public var plans = ["Starter", "Team", "Business"]
  public var states = [(id: "active", label: "Active"), (id: "trial", label: "Trial"), (id: "late", label: "Payment Late")]

  public init() {}
}

/// A table with views to come back to: each one is a set of filters with a name, and people save their own.
public struct LiteSavedViewsBlock: View {
  /// What people changed in the filter of the view, and nil while it is as it was saved.
  @State private var changed: LiteFilterGroup?
  @State private var isFiltering = false
  @State private var isSaving = false
  @State private var name = ""
  @Binding var views: [LiteSavedView]
  @State private var chosen: String
  let customers: [LiteSavedCustomer]
  let content: LiteSavedViewsContent

  /// - Parameters:
  ///   - customers: start with ``LiteSavedCustomer/examples``.
  ///   - views: start with ``LiteSavedView/examples``. A view that people save is added at the end.
  ///   - chosen: the id of the view that is open first.
  public init(
    customers: [LiteSavedCustomer],
    views: Binding<[LiteSavedView]>,
    chosen: String = "trials",
    content: LiteSavedViewsContent = LiteSavedViewsContent()
  ) {
    self.customers = customers
    _views = views
    _chosen = State(initialValue: chosen)
    self.content = content
  }

  private var saved: LiteFilterGroup { views.first { $0.id == chosen }?.filter ?? LiteFilterGroup() }
  private var filter: LiteFilterGroup { changed ?? saved }

  public var body: some View {
    let rows = customers.filter { $0.fits(.group(filter)) }
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      HStack(spacing: LiteTokens.Space.s2) {
        Picker(content.views, selection: Binding { chosen } set: { open($0) }) {
          ForEach(views) { Text($0.name).tag($0.id) }
        }
        .labelsHidden()
        .litePicker(.segmented)
        .fixedSize()
        filterButton
        if changed != nil { saveButton }
        Spacer(minLength: LiteTokens.Space.s2)
        Text(content.count(rows.count)).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .padding([.horizontal, .top], LiteTokens.Space.s4)
      table(rows)
    }
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private func open(_ id: String) {
    chosen = id
    changed = nil
  }

  private var filterButton: some View {
    Button { isFiltering = true } label: {
      Label(
        filter.items.isEmpty ? content.filter : "\(content.filter) (\(filter.items.count))",
        systemImage: "line.3.horizontal.decrease"
      )
    }
    .buttonStyle(.lite(.bordered))
    .litePopover(isPresented: $isFiltering, arrowEdge: .bottom) {
      ScrollView {
        LiteFilterBuilder(fields: fields, filter: Binding { filter } set: { changed = $0 == saved ? nil : $0 }, maxDepth: 1)
      }
      .frame(width: 560)
      .frame(minHeight: 160, maxHeight: 400)
    }
  }

  private var saveButton: some View {
    Button(content.save) { isSaving = true }
      .buttonStyle(.lite(.plain))
      .litePopover(isPresented: $isSaving, arrowEdge: .bottom) {
        HStack(spacing: LiteTokens.Space.s2) {
          TextField(content.name, text: $name, prompt: Text(content.placeholder))
            .labelsHidden()
            .liteTextField()
            .frame(width: 200)
            .onSubmit(save)
          Button(content.confirm, action: save)
            .buttonStyle(.lite(.filled))
            .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
        }
      }
  }

  private func save() {
    let title = name.trimmingCharacters(in: .whitespaces)
    guard !title.isEmpty else { return }
    let view = LiteSavedView(id: UUID().uuidString, name: title, filter: filter)
    views.append(view)
    open(view.id)
    name = ""
    isSaving = false
  }

  private var fields: [LiteFilterField] {
    [
      LiteFilterField(id: "name", label: content.customer),
      LiteFilterField(id: "plan", label: content.plan, type: .select, options: content.plans.map { (id: $0, label: $0) }),
      LiteFilterField(id: "seats", label: content.seats, type: .number),
      LiteFilterField(id: "state", label: content.state, type: .select, options: content.states),
    ]
  }

  private func table(_ rows: [LiteSavedCustomer]) -> some View {
    Table(rows) {
      TableColumn(content.customer) { Text($0.name).fontWeight(.medium) }.width(min: 150, ideal: 220)
      TableColumn(content.plan) { Text($0.plan).foregroundStyle(LiteTokens.Color.fgMuted) }
      TableColumn(content.seats) { Text($0.seats, format: .number).monospacedDigit() }.width(72)
      TableColumn(content.state) { pill($0.state) }
    }
    .liteTable()
    .overlay {
      if rows.isEmpty { Text(content.empty).foregroundStyle(LiteTokens.Color.fgMuted) }
    }
  }

  @ViewBuilder
  private func pill(_ state: String) -> some View {
    let label = content.states.first { $0.id == state }?.label ?? state
    switch state {
    case "active": StatusPill(text: label, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
    case "late": StatusPill(text: label, color: LiteTokens.Color.danger, background: LiteTokens.Color.dangerSubtle)
    default: StatusPill(text: label, color: LiteTokens.Color.fg, background: LiteTokens.Color.muted)
    }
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
