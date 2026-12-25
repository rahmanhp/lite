import LiteDS
import SwiftUI

struct Country: Identifiable, Hashable {
  let id: String
  let dial: String

  var flag: String { String(String.UnicodeScalarView(id.unicodeScalars.compactMap { Unicode.Scalar(0x1F1A5 + $0.value) })) }

  func name(_ locale: Locale) -> String { locale.localizedString(forRegionCode: id) ?? id }

  static let all: [Country] = InputData.countries.split(whereSeparator: \.isWhitespace).map {
    Country(id: String($0.prefix(2)), dial: String($0.dropFirst(2)))
  }

  static func with(_ id: String) -> Country? { all.first { $0.id == id } }

  /// The country of a full number such as "+62812…": the longest calling code that fits.
  static func of(number: String) -> Country? {
    let digits = number.filter(\.isASCIIDigit)
    for length in stride(from: min(4, digits.count), to: 0, by: -1) {
      let dial = String(digits.prefix(length))
      let found = all.filter { $0.dial == dial }
      if !found.isEmpty { return found.first { $0.id == InputData.mainCountries[dial] } ?? found[0] }
    }
    return nil
  }

  /// The digits in the groups people in the country use. Digits past the usual length join the last group.
  func grouped(_ digits: String) -> String {
    let groups = InputData.digitGroups[id] ?? [3, 3, 4]
    var shown = ""
    var group = 0
    var count = 0
    for digit in digits {
      if count == groups[group], group < groups.count - 1 {
        shown.append(" ")
        group += 1
        count = 0
      }
      shown.append(digit)
      count += 1
    }
    return shown
  }
}

extension Character {
  var isASCIIDigit: Bool { isASCII && isNumber }
}

/// Every country with its flag, and a search.
struct CountryList: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.locale) private var locale
  @State private var query = ""
  let selected: String?
  let countries: [String]?
  let suggested: [String]
  let showsDial: Bool
  let onPick: (Country) -> Void

  private struct Row: Identifiable {
    let country: Country
    let name: String
    var id: String { country.id }
  }

  private func fits(_ row: Row) -> Bool {
    let words = forSearch(query.trimmingCharacters(in: .whitespaces))
    return words.isEmpty || forSearch(row.name).contains(words) || row.id.lowercased() == words
      || showsDial && words.contains(where: \.isASCIIDigit) && row.country.dial.hasPrefix(words.replacingOccurrences(of: "+", with: ""))
  }

  var body: some View {
    let rows = Country.all.filter { countries?.contains($0.id) ?? true }.map { Row(country: $0, name: $0.name(locale)) }.filter(fits)
    let first = suggested.compactMap { id in rows.first { $0.id == id } }
    let rest = rows.filter { !suggested.contains($0.id) }.sorted { $0.name.compare($1.name, locale: locale) == .orderedAscending }
    VStack(spacing: LiteTokens.Space.s2) {
      LiteSearchField(text: $query, prompt: labels.searchCountries, clearLabel: labels.clearSearch).padding(.horizontal, LiteTokens.Space.s4)
      ScrollView {
        LazyVStack(spacing: 0) {
          ForEach(first, content: line)
          if !first.isEmpty, !rest.isEmpty { Line().padding(.vertical, LiteTokens.Space.s2) }
          ForEach(rest, content: line)
          if rows.isEmpty { Text(labels.noCountry).small().padding(LiteTokens.Space.s4) }
        }
      }
    }
  }

  private func line(_ row: Row) -> some View {
    Button {
      onPick(row.country)
    } label: {
      HStack(spacing: LiteTokens.Space.s3) {
        Text(row.country.flag).font(.title3).accessibilityHidden(true)
        Text(row.name).foregroundStyle(LiteTokens.Color.fg)
        Spacer(minLength: 0)
        if showsDial { Text(verbatim: "+\(row.country.dial)").foregroundStyle(LiteTokens.Color.fgMuted) }
        if row.id == selected { Image(systemName: "checkmark").foregroundStyle(LiteTokens.Color.link) }
      }
      .padding(.horizontal, LiteTokens.Space.s4)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(row.id == selected ? .isSelected : [])
  }
}

/// A country with its flag, chosen from a list with a search. The names are in the language of the device.
public struct LiteCountryPicker: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.locale) private var locale
  @State private var isOpen = false
  let label: String
  @Binding var country: String?
  let countries: [String]?
  let suggested: [String]
  let showsDial: Bool
  let supportingText: String?
  let isInvalid: Bool

  /// - Parameters:
  ///   - country: two letters, such as "ID", or nil when nothing is chosen.
  ///   - countries: the countries to offer, or nil for all of them.
  ///   - suggested: the countries to put first in the list.
  ///   - showsDial: shows the calling codes, and finds a country by them.
  public init(
    _ label: String,
    country: Binding<String?>,
    countries: [String]? = nil,
    suggested: [String] = [],
    showsDial: Bool = false,
    supportingText: String? = nil,
    isInvalid: Bool = false
  ) {
    self.label = label
    _country = country
    self.countries = countries
    self.suggested = suggested
    self.showsDial = showsDial
    self.supportingText = supportingText
    self.isInvalid = isInvalid
  }

  public var body: some View {
    let chosen = country.flatMap(Country.with)
    FieldFrame(label: label, supportingText: supportingText, isInvalid: isInvalid) {
      PickerField(label: label, text: chosen?.name(locale), placeholder: labels.chooseCountry, isInvalid: isInvalid) {
        isOpen = true
      } leading: {
        if let chosen { Text(chosen.flag).accessibilityHidden(true) }
      }
      .choices(isPresented: $isOpen) {
        CountryList(selected: country, countries: countries, suggested: suggested, showsDial: showsDial) {
          country = $0.id
          isOpen = false
        }
      }
    }
  }
}

/// A phone number with a list of calling codes. The digits group themselves, a pasted "+62 812…" picks its country, and the value
/// is always the full number without spaces, such as "+628123456789". Check the number itself on your server.
public struct LitePhoneInput: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.locale) private var locale
  @Environment(\.isEnabled) private var isEnabled
  @FocusState private var isFocused: Bool
  @State private var chosen: Country
  @State private var typed: String
  @State private var isOpen = false
  let label: String
  @Binding var value: String
  let countries: [String]?
  let suggested: [String]
  let supportingText: String?
  let isInvalid: Bool

  /// - Parameters:
  ///   - defaultCountry: two letters of the country to start with while the number is empty.
  ///   - countries: the countries to offer, or nil for all of them.
  ///   - suggested: the countries to put first in the list.
  public init(
    _ label: String,
    value: Binding<String>,
    defaultCountry: String = "US",
    countries: [String]? = nil,
    suggested: [String] = [],
    supportingText: String? = nil,
    isInvalid: Bool = false
  ) {
    self.label = label
    _value = value
    self.countries = countries
    self.suggested = suggested
    self.supportingText = supportingText
    self.isInvalid = isInvalid
    let country = Country.of(number: value.wrappedValue) ?? Country.with(defaultCountry) ?? Country.all[0]
    _chosen = State(initialValue: country)
    _typed = State(initialValue: country.grouped(Self.national(value.wrappedValue, in: country)))
  }

  public var body: some View {
    FieldFrame(label: label, supportingText: supportingText, isInvalid: isInvalid) {
      HStack(spacing: LiteTokens.Space.s2) {
        Button {
          isOpen = true
        } label: {
          HStack(spacing: LiteTokens.Space.s1) {
            Text(chosen.flag)
            Text(verbatim: "+\(chosen.dial)").foregroundStyle(isEnabled ? LiteTokens.Color.fg : LiteTokens.Color.fgSubtle)
            Image(systemName: "chevron.down").font(.caption2.weight(.semibold)).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          .frame(minHeight: LiteTokens.Platform.sizeTarget)
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(labels.country)
        .accessibilityValue("\(chosen.name(locale)), +\(chosen.dial)")
        .choices(isPresented: $isOpen) {
          CountryList(selected: chosen.id, countries: countries, suggested: suggested, showsDial: true) {
            let digits = Self.national(value, in: chosen)
            chosen = $0
            write(digits)
            isOpen = false
          }
        }
        TextField(label, text: $typed, prompt: Text(verbatim: ""))
          .textFieldStyle(.plain)
          .focused($isFocused)
          .monospacedDigit()
          .keyboard(.phone)
          .foregroundStyle(isEnabled ? LiteTokens.Color.fg : LiteTokens.Color.fgSubtle)
      }
      .padding(.horizontal, LiteTokens.Space.s3)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .fieldBox(isFocused: isFocused, isInvalid: isInvalid)
    }
    .onChange(of: typed, perform: read)
    .onChange(of: value) { new in
      // Somebody else set another number.
      guard new != full(typed.filter(\.isASCIIDigit)) else { return }
      if !new.hasPrefix("+\(chosen.dial)"), let country = Country.of(number: new) { chosen = country }
      typed = chosen.grouped(Self.national(new, in: chosen))
    }
  }

  static func national(_ number: String, in country: Country) -> String {
    let digits = number.filter(\.isASCIIDigit)
    return digits.hasPrefix(country.dial) ? String(digits.dropFirst(country.dial.count)) : digits
  }

  private func full(_ digits: String) -> String { digits.isEmpty ? "" : "+\(chosen.dial)\(digits)" }

  private func read(_ new: String) {
    if new.trimmingCharacters(in: .whitespaces).hasPrefix("+") {
      // Wait for the calling code while somebody types it.
      guard let country = Country.of(number: new) else { return }
      let digits = Self.national(new, in: country)
      guard !digits.isEmpty else { return }
      chosen = country
      write(digits)
    } else {
      let digits = new.filter(\.isASCIIDigit)
      // The 0 people dial inside their own country is not part of the full number (Italy keeps it).
      write(chosen.dial == "39" ? digits : String(digits.drop { $0 == "0" }))
    }
  }

  /// The longest number the phone network allows has 15 digits, with the calling code.
  private func write(_ digits: String) {
    let kept = String(digits.prefix(15 - chosen.dial.count))
    let shown = chosen.grouped(kept)
    if typed != shown { typed = shown }
    if value != full(kept) { value = full(kept) }
  }
}
