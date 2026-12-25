import LiteDS
import SwiftUI

/// What the values of a ``LiteFilterField`` are.
public enum LiteFilterFieldType: Sendable {
  case text, number, date, select
}

/// How a ``LiteFilterRule`` compares its field with its value.
public enum LiteFilterOperator: String, Codable, Sendable, CaseIterable {
  case contains, notContains, `is`, isNot, equals, more, less, before, after, empty, notEmpty

  /// Empty and not empty need no value.
  var asksForValue: Bool { self != .empty && self != .notEmpty }

  var words: String {
    switch self {
    case .contains: return "contains"
    case .notContains: return "does not contain"
    case .is: return "is"
    case .isNot: return "is not"
    case .equals: return "="
    case .more: return "is more than"
    case .less: return "is less than"
    case .before: return "is before"
    case .after: return "is after"
    case .empty: return "is empty"
    case .notEmpty: return "is not empty"
    }
  }
}

/// Something people can filter by. The options are the choices of a select field.
public struct LiteFilterField: Identifiable, Sendable {
  public let id: String
  public var label: String
  public var type: LiteFilterFieldType
  public var options: [(id: String, label: String)]

  public init(id: String, label: String, type: LiteFilterFieldType = .text, options: [(id: String, label: String)] = []) {
    self.id = id
    self.label = label
    self.type = type
    self.options = options
  }

  /// The comparisons that fit this field.
  public var operators: [LiteFilterOperator] {
    switch type {
    case .text: return [.contains, .notContains, .is, .isNot, .empty, .notEmpty]
    case .number: return [.equals, .more, .less, .empty, .notEmpty]
    case .date: return [.is, .before, .after, .empty, .notEmpty]
    case .select: return [.is, .isNot, .empty, .notEmpty]
    }
  }
}

/// One condition. The value is text for every type: a number as "500", a date as "2027-01-31", a choice as its id.
public struct LiteFilterRule: Identifiable, Codable, Equatable, Sendable {
  public let id: String
  public var field: String
  public var comparison: LiteFilterOperator
  public var value: String

  public init(id: String = UUID().uuidString, field: String, comparison: LiteFilterOperator, value: String = "") {
    self.id = id
    self.field = field
    self.comparison = comparison
    self.value = value
  }
}

/// Conditions that all have to be true, or at least one of them.
public struct LiteFilterGroup: Identifiable, Codable, Equatable, Sendable {
  public let id: String
  /// True when all conditions have to fit, false when one is enough.
  public var matchesAll: Bool
  public var items: [LiteFilterItem]

  public init(id: String = UUID().uuidString, matchesAll: Bool = true, items: [LiteFilterItem] = []) {
    self.id = id
    self.matchesAll = matchesAll
    self.items = items
  }
}

/// A condition or a group of them.
public indirect enum LiteFilterItem: Identifiable, Codable, Equatable, Sendable {
  case rule(LiteFilterRule)
  case group(LiteFilterGroup)

  public var id: String {
    switch self {
    case .rule(let rule): return rule.id
    case .group(let group): return group.id
    }
  }
}

/// People put a filter together: conditions, and groups of them. The value is plain data, so you can save it or send it to a
/// server. On an iPhone, open it in a sheet.
public struct LiteFilterBuilder: View {
  #if os(iOS)
  @Environment(\.horizontalSizeClass) private var sizeClass
  #endif
  let fields: [LiteFilterField]
  @Binding var filter: LiteFilterGroup
  let maxDepth: Int

  /// - Parameter maxDepth: how many groups fit in each other. 1 allows no groups inside the list.
  public init(fields: [LiteFilterField], filter: Binding<LiteFilterGroup>, maxDepth: Int = 2) {
    self.fields = fields
    _filter = filter
    self.maxDepth = maxDepth
  }

  public var body: some View {
    if !fields.isEmpty { FilterGroupView(fields: fields, group: $filter, depth: 1, maxDepth: maxDepth, isWide: isWide, onRemove: nil) }
  }

  private var isWide: Bool {
    #if os(iOS)
    sizeClass == .regular
    #else
    true
    #endif
  }
}

extension LiteFilterRule {
  static func first(of fields: [LiteFilterField]) -> LiteFilterRule { LiteFilterRule(field: fields[0].id, comparison: fields[0].operators[0]) }

  /// The rule for another field. It keeps its comparison when that one fits, and starts without a value.
  func moved(to next: LiteFilterField) -> LiteFilterRule {
    LiteFilterRule(id: id, field: next.id, comparison: next.operators.contains(comparison) ? comparison : next.operators[0])
  }
}

private struct FilterGroupView: View {
  @Environment(\.liteNavigationLabels) private var labels
  let fields: [LiteFilterField]
  @Binding var group: LiteFilterGroup
  let depth: Int
  let maxDepth: Int
  let isWide: Bool
  let onRemove: (() -> Void)?

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      HStack(spacing: LiteTokens.Space.s2) {
        Text(labels.match).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
        Picker(labels.match, selection: $group.matchesAll) {
          Text(labels.matchAll).tag(true)
          Text(labels.matchAny).tag(false)
        }
        .litePicker(.menu)
        .labelsHidden()
        .fixedSize()
        Spacer(minLength: 0)
        if let onRemove { ChatIconButton(labels.removeGroup, systemImage: "xmark", action: onRemove) }
      }
      if group.items.isEmpty { Text(labels.noConditions).foregroundStyle(LiteTokens.Color.fgMuted) }
      ForEach(Array(group.items.enumerated()), id: \.element.id) { index, item in
        switch item {
        case .rule(let rule):
          FilterRuleView(fields: fields, rule: binding(rule), removeLabel: labels.removeCondition(index + 1), isWide: isWide) { remove(rule.id) }
        case .group(let inner):
          FilterGroupView(fields: fields, group: binding(inner), depth: depth + 1, maxDepth: maxDepth, isWide: isWide) { remove(inner.id) }
        }
      }
      HStack(spacing: LiteTokens.Space.s4) {
        add(labels.addCondition) { group.items.append(.rule(.first(of: fields))) }
        if depth < maxDepth {
          add(labels.addGroup) { group.items.append(.group(LiteFilterGroup(matchesAll: false, items: [.rule(.first(of: fields))]))) }
        }
      }
    }
    .padding(LiteTokens.Space.s3)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background(depth % 2 == 1 ? LiteTokens.Color.bg : LiteTokens.Color.surface, in: shape)
    .overlay { shape.strokeBorder(LiteTokens.Color.line).allowsHitTesting(false) }
  }

  private func add(_ name: String, action: @escaping () -> Void) -> some View {
    Button(action: action) { Label(name, systemImage: "plus").frame(minHeight: LiteTokens.Platform.sizeTarget) }
      .buttonStyle(.borderless)
      .tint(LiteTokens.Color.link)
  }

  private func remove(_ id: String) { group.items.removeAll { $0.id == id } }

  private func replace(_ item: LiteFilterItem) {
    if let index = group.items.firstIndex(where: { $0.id == item.id }) { group.items[index] = item }
  }

  private func binding(_ rule: LiteFilterRule) -> Binding<LiteFilterRule> { Binding { rule } set: { replace(.rule($0)) } }

  private func binding(_ inner: LiteFilterGroup) -> Binding<LiteFilterGroup> { Binding { inner } set: { replace(.group($0)) } }
}

private struct FilterRuleView: View {
  @Environment(\.liteNavigationLabels) private var labels
  let fields: [LiteFilterField]
  @Binding var rule: LiteFilterRule
  let removeLabel: String
  let isWide: Bool
  let onRemove: () -> Void

  private var field: LiteFilterField { fields.first { $0.id == rule.field } ?? fields[0] }

  var body: some View {
    let remove = ChatIconButton(removeLabel, systemImage: "xmark", action: onRemove)
    if isWide {
      HStack(spacing: LiteTokens.Space.s2) {
        pickField
        pickComparison
        if rule.comparison.asksForValue { FilterValue(field: field, value: $rule.value) } else { Color.clear.frame(maxWidth: .infinity).frame(height: 1) }
        remove
      }
    } else {
      HStack(alignment: .top, spacing: 0) {
        VStack(spacing: LiteTokens.Space.s2) {
          HStack(spacing: LiteTokens.Space.s2) {
            pickField
            pickComparison
          }
          if rule.comparison.asksForValue { FilterValue(field: field, value: $rule.value) }
        }
        remove
      }
    }
  }

  private var pickField: some View {
    MenuField(label: labels.field, options: fields.map { ($0.id, $0.label) }, selection: field.id) { id in
      if let next = fields.first(where: { $0.id == id }) { rule = rule.moved(to: next) }
    }
  }

  private var pickComparison: some View {
    MenuField(label: labels.rule, options: field.operators.map { ($0.rawValue, labels.comparison($0)) }, selection: rule.comparison.rawValue) { id in
      if let next = LiteFilterOperator(rawValue: id) { rule.comparison = next }
    }
  }
}

private struct FilterValue: View {
  @Environment(\.liteNavigationLabels) private var labels
  let field: LiteFilterField
  @Binding var value: String
  @State private var isOpen = false

  var body: some View {
    switch field.type {
    case .select:
      MenuField(label: labels.value, options: field.options.map { ($0.id, $0.label) }, selection: value) { value = $0 }
    case .date:
      let day = FilterDay.date(value)
      PickerField(
        label: labels.value, text: day?.formatted(date: .abbreviated, time: .omitted), placeholder: labels.chooseDate, systemImage: "calendar",
        action: { isOpen = true }
      ) { EmptyView() }
      .panel(isPresented: $isOpen) {
        DatePicker(labels.chooseDate, selection: Binding { day ?? Date() } set: { picked in
          value = FilterDay.text(picked)
          isOpen = false
        }, displayedComponents: .date)
        .datePickerStyle(.graphical)
        .labelsHidden()
        .tint(LiteTokens.Color.primary)
        .padding(LiteTokens.Space.s3)
        .frame(minWidth: 300)
      }
    case .text, .number:
      TextField(labels.value, text: $value).keyboard(field.type == .number ? .decimal : .text).liteTextField()
    }
  }
}

/// Days as "2027-01-31", the same in every language and time zone.
enum FilterDay {
  static func date(_ text: String) -> Date? {
    let parts = text.split(separator: "-").compactMap { Int($0) }
    guard parts.count == 3 else { return nil }
    return Calendar(identifier: .gregorian).date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2]))
  }

  static func text(_ date: Date) -> String {
    let day = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
    return String(format: "%04d-%02d-%02d", day.year ?? 0, day.month ?? 0, day.day ?? 0)
  }
}

/// A field that opens a menu.
private struct MenuField: View {
  @Environment(\.liteNavigationLabels) private var labels
  let label: String
  let options: [(id: String, label: String)]
  let selection: String
  let onSelect: (String) -> Void

  var body: some View {
    let name = options.first { $0.id == selection }?.label
    Menu {
      Picker(label, selection: Binding { selection } set: { onSelect($0) }) {
        ForEach(options, id: \.id) { Text($0.label).tag($0.id) }
      }
      .pickerStyle(.inline)
      .labelsHidden()
    } label: {
      HStack(spacing: LiteTokens.Space.s1) {
        Text(name ?? labels.choose).foregroundStyle(name == nil ? LiteTokens.Color.fgSubtle : LiteTokens.Color.fg).lineLimit(1)
        Spacer(minLength: 0)
        Image(systemName: "chevron.up.chevron.down").font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .padding(.horizontal, LiteTokens.Space.s2)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .contentShape(Rectangle())
    }
    .menuStyle(.button)
    .buttonStyle(.plain)
    .menuIndicator(.hidden)
    .frame(maxWidth: .infinity)
    .fieldBox(isFocused: false)
    .accessibilityLabel(label)
    .accessibilityValue(name ?? labels.choose)
  }
}
