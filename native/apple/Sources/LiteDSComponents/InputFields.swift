import LiteDS
import SwiftUI

/// A number people can type or step with the buttons next to it.
public struct LiteNumberInput: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.isEnabled) private var isEnabled
  @FocusState private var isFocused: Bool
  @State private var typed: String
  let label: String
  @Binding var value: Double?
  let range: ClosedRange<Double>
  let step: Double
  let suffix: String?
  let supportingText: String?
  let isInvalid: Bool

  /// - Parameters:
  ///   - value: nil while the field is empty.
  ///   - suffix: the unit, such as "kg".
  public init(
    _ label: String,
    value: Binding<Double?>,
    in range: ClosedRange<Double> = -Double.infinity...Double.infinity,
    step: Double = 1,
    suffix: String? = nil,
    supportingText: String? = nil,
    isInvalid: Bool = false
  ) {
    self.label = label
    _value = value
    self.range = range
    self.step = step
    self.suffix = suffix
    self.supportingText = supportingText
    self.isInvalid = isInvalid
    _typed = State(initialValue: value.wrappedValue.map(plainText) ?? "")
  }

  public var body: some View {
    FieldFrame(label: label, supportingText: supportingText, isInvalid: isInvalid) {
      HStack(spacing: 0) {
        button(labels.decrease, "minus", isOn: value.map { $0 > range.lowerBound } ?? true) { add(-step) }
        HStack(spacing: LiteTokens.Space.s1) {
          TextField(label, text: $typed, prompt: Text(verbatim: ""))
            .textFieldStyle(.plain)
            .focused($isFocused)
            .multilineTextAlignment(.center)
            .monospacedDigit()
            .keyboard(step == step.rounded() ? .number : .decimal)
            .foregroundStyle(isEnabled ? LiteTokens.Color.fg : LiteTokens.Color.fgSubtle)
          if let suffix { Text(suffix).foregroundStyle(LiteTokens.Color.fgMuted) }
        }
        button(labels.increase, "plus", isOn: value.map { $0 < range.upperBound } ?? true) { add(step) }
      }
      .fieldBox(isFocused: isFocused, isInvalid: isInvalid)
      .frame(maxWidth: 240)
    }
    .onChange(of: typed, perform: read)
    .onChange(of: value) { new in
      if Self.number(typed) != new { typed = new.map(plainText) ?? "" }
    }
    .onChange(of: isFocused) { isFocused in
      guard !isFocused else { return }
      let kept = value.map(keep)
      if kept != value { value = kept }
      typed = kept.map(plainText) ?? ""
    }
  }

  @ViewBuilder
  private func button(_ title: String, _ systemImage: String, isOn: Bool, action: @escaping () -> Void) -> some View {
    let button = ChatIconButton(title, systemImage: systemImage, color: LiteTokens.Color.fg, action: action).disabled(!isOn)
    if #available(iOS 17, macOS 14, *) {
      button.buttonRepeatBehavior(.enabled)
    } else {
      button
    }
  }

  private func keep(_ value: Double) -> Double { min(max(value, range.lowerBound), range.upperBound) }

  static func number(_ text: String) -> Double? { Double(text.replacingOccurrences(of: ",", with: ".")) }

  /// From an empty field, the first step lands on 0 or on the lowest number.
  private func add(_ step: Double) {
    let next = keep(value.map { sum($0, step) } ?? 0)
    value = next
    typed = plainText(next)
  }

  private func read(_ new: String) {
    let clean = String(new.replacingOccurrences(of: ",", with: ".").filter { $0.isASCIIDigit || $0 == "." || $0 == "-" })
    if clean != new, clean != new.replacingOccurrences(of: ",", with: ".") {
      typed = clean
    } else if clean.isEmpty {
      if value != nil { value = nil }
    } else if let number = Self.number(clean), number != value {
      value = number
    }
  }
}

/// Something a new password needs.
public struct LitePasswordRule: Sendable {
  let label: String
  let test: @Sendable (String) -> Bool

  public init(_ label: String, test: @escaping @Sendable (_ password: String) -> Bool) {
    self.label = label
    self.test = test
  }
}

/// A password with a button to show it.
public struct LitePasswordInput: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  private enum Field { case hidden, shown }
  @FocusState private var focus: Field?
  @State private var isShown = false
  let label: String
  @Binding var password: String
  let rules: [LitePasswordRule]
  let supportingText: String?
  let isInvalid: Bool

  /// - Parameter rules: for a new password: what it needs, as a list that ticks off while people type, with a strength bar.
  public init(
    _ label: String,
    password: Binding<String>,
    rules: [LitePasswordRule] = [],
    supportingText: String? = nil,
    isInvalid: Bool = false
  ) {
    self.label = label
    _password = password
    self.rules = rules
    self.supportingText = supportingText
    self.isInvalid = isInvalid
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      FieldFrame(label: label, supportingText: supportingText, isInvalid: isInvalid) {
        HStack(spacing: 0) {
          Group {
            if isShown {
              TextField(label, text: $password, prompt: Text(verbatim: "")).focused($focus, equals: .shown).keyboard(.email)
            } else {
              SecureField(label, text: $password, prompt: Text(verbatim: "")).focused($focus, equals: .hidden)
            }
          }
          .textFieldStyle(.plain)
          .kindOfPassword(isNew: !rules.isEmpty)
          .foregroundStyle(isEnabled ? LiteTokens.Color.fg : LiteTokens.Color.fgSubtle)
          ChatIconButton(isShown ? labels.hidePassword : labels.showPassword, systemImage: isShown ? "eye.slash" : "eye") {
            let wasFocused = focus != nil
            isShown.toggle()
            if wasFocused { focus = isShown ? .shown : .hidden }
          }
        }
        .padding(.leading, LiteTokens.Space.s3)
        .frame(minHeight: LiteTokens.Platform.sizeTarget)
        .fieldBox(isFocused: focus != nil, isInvalid: isInvalid)
      }
      if !rules.isEmpty { checks }
    }
  }

  /// None while empty, and all four only when every rule is met.
  static func bars(met: Int, of count: Int, isEmpty: Bool) -> Int { isEmpty ? 0 : max(1, met * 4 / max(count, 1)) }

  private var checks: some View {
    let met = rules.map { $0.test(password) }
    let bars = Self.bars(met: met.filter { $0 }.count, of: rules.count, isEmpty: password.isEmpty)
    let tones = [LiteTokens.Color.dangerSolid, LiteTokens.Color.warning, LiteTokens.Color.primary, LiteTokens.Color.success]
    let level = bars == 0 || labels.strengthLevels.count < bars ? nil : labels.strengthLevels[bars - 1]
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      HStack(spacing: LiteTokens.Space.s1) {
        ForEach(1..<5) { bar in
          Capsule().fill(bar <= bars ? tones[bars - 1] : LiteTokens.Color.line).frame(height: 4)
        }
        if let level { Text(level).small().padding(.leading, LiteTokens.Space.s2) }
      }
      .animation(reduceMotion ? nil : .easeOut(duration: LiteTokens.Platform.motionSlow), value: bars)
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(labels.strength)
      .accessibilityValue(level ?? "")
      ForEach(rules.indices, id: \.self) { index in
        HStack(spacing: LiteTokens.Space.s2) {
          Image(systemName: met[index] ? "checkmark" : "circle")
            .font(.caption.weight(.semibold))
            .foregroundStyle(met[index] ? LiteTokens.Color.success : LiteTokens.Color.fgMuted)
            .frame(width: 16)
          Text(rules[index].label).small(met[index] ? LiteTokens.Color.fg : LiteTokens.Color.fgMuted)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(rules[index].label)
        .accessibilityValue(met[index] ? labels.met : labels.notMet)
      }
    }
  }
}

extension View {
  @ViewBuilder
  fileprivate func kindOfPassword(isNew: Bool) -> some View {
    #if os(iOS)
    textContentType(isNew ? .newPassword : .password)
    #else
    if #available(macOS 14, *) { textContentType(isNew ? .newPassword : .password) } else { self }
    #endif
  }
}

/// Several short values in one field. Return or a comma adds what was typed, a pasted list becomes many tags, and Backspace in the
/// empty field removes the last one.
public struct LiteTagInput: View {
  @Environment(\.liteInputLabels) private var labels
  @FocusState private var isFocused: Bool
  @State private var text = ""
  @State private var twice: String?
  let label: String
  @Binding var tags: [String]
  let placeholder: String?
  let max: Int
  let supportingText: String?
  let isValid: (String) -> Bool

  /// - Parameter isValid: tags that fail are shown as errors.
  public init(
    _ label: String,
    tags: Binding<[String]>,
    placeholder: String? = nil,
    max: Int = .max,
    supportingText: String? = nil,
    isValid: @escaping (String) -> Bool = { _ in true }
  ) {
    self.label = label
    _tags = tags
    self.placeholder = placeholder
    self.max = max
    self.supportingText = supportingText
    self.isValid = isValid
  }

  public var body: some View {
    FieldFrame(label: label, supportingText: twice.map(labels.alreadyThere) ?? supportingText) {
      FlowLayout {
        ForEach(tags, id: \.self) { tag in
          FieldTag(text: tag, isInvalid: !isValid(tag)) { tags.removeAll { $0 == tag } } leading: { EmptyView() }
        }
        TagField(label: label, text: $text) { if !tags.isEmpty { tags.removeLast() } } onSubmit: { add(text) }
          .focused($isFocused)
          .overlay(alignment: .leading) {
            if let placeholder, tags.isEmpty, text.isEmpty {
              Text(placeholder).foregroundStyle(LiteTokens.Color.fgSubtle).fixedSize().allowsHitTesting(false).accessibilityHidden(true)
            }
          }
          .frame(width: tags.isEmpty || !text.isEmpty ? 140 : 48, height: LiteTokens.Platform.sizeTarget - 12)
      }
      .tagBox(isFocused: isFocused) { isFocused = true }
    }
    .onChange(of: text) { new in
      if new.contains(where: { ",;\n\t".contains($0) }) { add(new) } else if !new.isEmpty { twice = nil }
    }
    .onChange(of: isFocused) { isFocused in
      if !isFocused, !text.isEmpty { add(text) }
    }
  }

  private func add(_ typed: String) {
    let (next, same) = Self.adding(typed, to: tags, max: max)
    twice = same
    text = ""
    if next.count > tags.count { tags = next }
  }

  /// The tags with the new ones, and the last one that was there already.
  static func adding(_ typed: String, to tags: [String], max: Int) -> (tags: [String], twice: String?) {
    var next = tags
    var twice: String?
    for part in typed.split(whereSeparator: { ",;\n\t".contains($0) }) {
      let tag = part.trimmingCharacters(in: .whitespaces)
      if tag.isEmpty { continue }
      if let same = next.first(where: { $0.caseInsensitiveCompare(tag) == .orderedSame }) {
        twice = same
      } else if next.count < max {
        next.append(tag)
      }
    }
    return (next, twice)
  }
}

extension View {
  /// The box around tags and the field after them. A tap anywhere in it starts typing.
  func tagBox(isFocused: Bool, onTap: @escaping () -> Void) -> some View {
    padding(6)
      .frame(maxWidth: .infinity, minHeight: LiteTokens.Platform.sizeTarget, alignment: .leading)
      .fieldBox(isFocused: isFocused)
      .contentShape(Rectangle())
      .onTapGesture(perform: onTap)
  }
}

/// How a language writes an amount of money.
struct MoneyStyle: Equatable {
  let symbol: String
  let decimals: Int
  let point: String
  let separator: String
  let isSymbolFirst: Bool

  init(currency: String, decimals: Int?, locale: Locale) {
    let formatter = NumberFormatter()
    formatter.numberStyle = .currency
    formatter.locale = locale
    formatter.currencyCode = currency
    symbol = formatter.currencySymbol
    self.decimals = decimals ?? formatter.maximumFractionDigits
    point = formatter.currencyDecimalSeparator
    separator = formatter.currencyGroupingSeparator
    let pattern = formatter.positiveFormat ?? "¤0"
    isSymbolFirst = (pattern.firstIndex(of: "¤") ?? pattern.startIndex) < (pattern.firstIndex(of: "0") ?? pattern.endIndex)
  }

  /// "1250000.5" as "1.250.000,5".
  func show(_ raw: String) -> String {
    let parts = raw.split(separator: ".", omittingEmptySubsequences: false)
    guard let first = parts.first else { return "" }
    let isNegative = first.hasPrefix("-")
    var grouped = ""
    for (index, digit) in first.filter(\.isASCIIDigit).reversed().enumerated() {
      if index > 0, index % 3 == 0 { grouped = separator + grouped }
      grouped = String(digit) + grouped
    }
    return (isNegative ? "-" : "") + grouped + (parts.count > 1 ? point + parts[1] : "")
  }

  /// What people typed or pasted, as plain digits with a dot.
  func read(_ text: String, allowsNegative: Bool) -> String {
    let sign = allowsNegative && text.trimmingCharacters(in: .whitespaces).hasPrefix("-") ? "-" : ""
    let marks = text.filter { $0 == "." || $0 == "," }
    var mark: String.Index?
    if decimals > 0, let last = marks.last {
      // While people type, this language's own separator groups thousands. In a pasted amount, the last mark is the point when
      // it is not the same as the others.
      let isThousands = String(last) == separator && (marks.count == 1 || marks.first == marks.last)
      if !isThousands, marks.filter({ $0 == last }).count == 1 { mark = text.lastIndex(of: last) }
    }
    let whole = text[..<(mark ?? text.endIndex)].filter(\.isASCIIDigit)
    let digits = String(whole.drop { $0 == "0" }.prefix(15))
    guard let mark else { return sign + (digits.isEmpty && !whole.isEmpty ? "0" : digits) }
    return "\(sign)\(digits.isEmpty ? "0" : digits).\(text[mark...].filter(\.isASCIIDigit).prefix(decimals))"
  }

  /// An amount with all its decimals.
  func raw(_ value: Double?) -> String {
    guard let value, value.isFinite else { return "" }
    return String(format: "%.\(decimals)f", locale: Locale(identifier: "en_US_POSIX"), value)
  }
}

/// An amount of money. The symbol and the separators follow the language, thousands group themselves while people type, and the
/// value is a plain number.
public struct LiteCurrencyInput: View {
  @Environment(\.locale) private var locale
  @Environment(\.isEnabled) private var isEnabled
  @FocusState private var isFocused: Bool
  @State private var typed = ""
  let label: String
  @Binding var value: Double?
  let currency: String
  let range: ClosedRange<Double>
  let decimals: Int?
  let supportingText: String?
  let isInvalid: Bool

  /// - Parameters:
  ///   - value: nil while the field is empty.
  ///   - currency: the three letters of the currency, such as "IDR".
  ///   - decimals: digits after the separator, or nil for what the currency uses.
  public init(
    _ label: String,
    value: Binding<Double?>,
    currency: String,
    in range: ClosedRange<Double> = 0...Double.infinity,
    decimals: Int? = nil,
    supportingText: String? = nil,
    isInvalid: Bool = false
  ) {
    self.label = label
    _value = value
    self.currency = currency
    self.range = range
    self.decimals = decimals
    self.supportingText = supportingText
    self.isInvalid = isInvalid
  }

  private var style: MoneyStyle { MoneyStyle(currency: currency, decimals: decimals, locale: locale) }

  public var body: some View {
    let style = self.style
    let symbol = Text(style.symbol).foregroundColor(LiteTokens.Color.fgMuted).accessibilityHidden(true)
    FieldFrame(label: label, supportingText: supportingText, isInvalid: isInvalid) {
      HStack(spacing: LiteTokens.Space.s1) {
        if style.isSymbolFirst { symbol }
        TextField(label, text: $typed, prompt: Text(verbatim: ""))
          .textFieldStyle(.plain)
          .focused($isFocused)
          .monospacedDigit()
          .keyboard(style.decimals == 0 ? .number : .decimal)
          .foregroundStyle(isEnabled ? LiteTokens.Color.fg : LiteTokens.Color.fgSubtle)
        if !style.isSymbolFirst { symbol }
      }
      .padding(.horizontal, LiteTokens.Space.s3)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .fieldBox(isFocused: isFocused, isInvalid: isInvalid)
      .frame(maxWidth: 240)
    }
    .onAppear { typed = style.show(style.raw(value)) }
    .onChange(of: typed) { new in
      let raw = style.read(new, allowsNegative: range.lowerBound < 0)
      let shown = style.show(raw)
      if shown != new { typed = shown }
      if Double(raw) != value { value = Double(raw) }
    }
    .onChange(of: value) { new in
      if Double(style.read(typed, allowsNegative: true)) != new { typed = style.show(style.raw(new)) }
    }
    .onChange(of: style) { style in typed = style.show(style.raw(value)) }
    .onChange(of: isFocused) { isFocused in
      guard !isFocused, let now = value else { return }
      let kept = min(max(now, range.lowerBound), range.upperBound)
      if kept != now { value = kept }
      typed = style.show(style.raw(kept))
    }
  }
}

/// People to assign, invite or share with. Type a name and choose from the list; everybody chosen becomes a tag with a picture.
public struct LitePeoplePicker: View {
  @Environment(\.liteInputLabels) private var labels
  @FocusState private var isFocused: Bool
  @State private var query = ""
  let label: String
  let people: [LitePerson]
  @Binding var selection: [LitePerson]
  let placeholder: String?
  let max: Int
  let supportingText: String?
  let onSearch: (String) -> Void

  /// - Parameters:
  ///   - max: the most people to choose. With 1, a new choice replaces the old one.
  ///   - onSearch: gets what people type, to load others from a server. Give the result as `people`.
  public init(
    _ label: String,
    people: [LitePerson],
    selection: Binding<[LitePerson]>,
    placeholder: String? = nil,
    max: Int = .max,
    supportingText: String? = nil,
    onSearch: @escaping (_ query: String) -> Void = { _ in }
  ) {
    self.label = label
    self.people = people
    _selection = selection
    self.placeholder = placeholder
    self.max = max
    self.supportingText = supportingText
    self.onSearch = onSearch
  }

  public var body: some View {
    let words = forSearch(query.trimmingCharacters(in: .whitespaces))
    let found = people.filter { words.isEmpty || forSearch("\($0.name) \($0.details ?? "")").contains(words) }
    FieldFrame(label: label, supportingText: supportingText) {
      FlowLayout {
        ForEach(selection) { person in
          FieldTag(text: person.name) { selection.removeAll { $0.id == person.id } } leading: { PersonMark(person: person, size: 20) }
        }
        TagField(label: label, text: $query) { if !selection.isEmpty { selection.removeLast() } } onSubmit: {
          if let first = found.first, !words.isEmpty { pick(first) }
        }
        .focused($isFocused)
        .overlay(alignment: .leading) {
          if let placeholder, selection.isEmpty, query.isEmpty {
            Text(placeholder).foregroundStyle(LiteTokens.Color.fgSubtle).fixedSize().allowsHitTesting(false).accessibilityHidden(true)
          }
        }
        .frame(width: selection.isEmpty || !query.isEmpty ? 140 : 48, height: LiteTokens.Platform.sizeTarget - 12)
      }
      .tagBox(isFocused: isFocused) { isFocused = true }
      if isFocused { PeopleList(people: found, chosen: Set(selection.map(\.id)), onPick: pick) }
    }
    .onChange(of: query, perform: onSearch)
  }

  private func pick(_ person: LitePerson) {
    if selection.contains(where: { $0.id == person.id }) {
      selection.removeAll { $0.id == person.id }
    } else if max == 1 {
      selection = [person]
    } else if selection.count < max {
      selection.append(person)
    }
    query = ""
    if selection.count >= max { isFocused = false }
  }
}
