import LiteDS
import SwiftUI

/// The words the inputs say by themselves. Change the ones you need once, on the view around them, for another language or
/// tone: `.liteInputLabels(labels)`.
public struct LiteInputLabels: Sendable {
  public var decrease = "Decrease"
  public var increase = "Increase"
  public var showPassword = "Show password"
  public var hidePassword = "Hide password"
  public var strength = "Password strength"
  public var strengthLevels = ["Too weak", "Weak", "Good", "Strong"]
  public var met = "Met"
  public var notMet = "Not met"
  public var search = "Search"
  public var clearSearch = "Clear search"
  public var alreadyThere: @Sendable (_ tag: String) -> String = { "\($0) is already there" }
  public var country = "Country"
  public var chooseCountry = "Choose a country"
  public var searchCountries = "Search countries"
  public var noCountry = "No country found"
  public var noPeople = "No one found"
  public var chooseTime = "Choose a time"
  public var confirm = "OK"
  public var cancel = "Cancel"
  public var colorArea = "Saturation and brightness"
  public var saturationAndBrightness: @Sendable (_ saturation: Int, _ brightness: Int) -> String = { "Saturation \($0)%, brightness \($1)%" }
  public var brighter = "Brighter"
  public var darker = "Darker"
  public var hue = "Hue"
  public var opacity = "Opacity"
  public var colorCode = "Color code"
  public var searchEmoji = "Search emoji"
  public var emojiResults = "Results"
  public var noEmoji = "No emoji found"
  public var rating: @Sendable (_ value: String, _ max: Int) -> String = { "\($0) out of \($1)" }
  public var edit: @Sendable (_ name: String) -> String = { "Edit \($0)" }
  public var save = "Save"
  public var saving = "Saving"
  public var notSaved = "Your change was not saved. Try again."
  public var show = "Show"
  public var hide = "Hide"
  public var draw = "Draw"
  public var type = "Type"
  public var signHere = "Sign here"
  public var fullName = "Your full name"
  public var signature = "Signature"
  public var signed = "Signature, signed"
  public var undo = "Undo"
  public var redo = "Redo"
  public var clear = "Clear"
  public var delete = "Delete"
  public var decimalPoint = "Decimal point"
  public var digitsEntered: @Sendable (_ count: Int, _ length: Int) -> String = { "\($0) of \($1) digits entered" }
  public var open: @Sendable (_ name: String) -> String = { "Open \($0)" }
  public var close: @Sendable (_ name: String) -> String = { "Close \($0)" }
  public var available = "Available"
  public var chosen = "Chosen"
  public var searchIn: @Sendable (_ list: String) -> String = { "Search \($0)" }
  public var nothingHere = "Nothing here"
  public var nothingFound = "Nothing found"
  public var selectedOf: @Sendable (_ selected: Int, _ total: Int) -> String = { "\($0) of \($1)" }
  public var moveSelected: @Sendable (_ list: String) -> String = { "Move selected to \($0)" }
  public var moveAll: @Sendable (_ list: String) -> String = { "Move all to \($0)" }
  public var clearAll = "Clear all"
  public var vote = "Vote"
  public var changeVote = "Change vote"
  public var votes: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 vote" : "\($0) votes" }
  public var yourVote = "Your vote"
  public var finalResults = "Final results"
  public var moreActions = "More actions"
  public var heading = "Heading"
  public var subheading = "Subheading"
  public var bold = "Bold"
  public var italic = "Italic"
  public var underline = "Underline"
  public var strikethrough = "Strikethrough"
  public var bulletedList = "Bulleted list"
  public var numberedList = "Numbered list"
  public var quote = "Quote"
  public var code = "Code"
  public var link = "Link"
  public var webAddress = "Web address"
  public var apply = "Apply"
  public var removeLink = "Remove link"

  /// The English words.
  public init() {}
}

private struct LiteInputLabelsKey: EnvironmentKey {
  static let defaultValue = LiteInputLabels()
}

extension EnvironmentValues {
  var liteInputLabels: LiteInputLabels {
    get { self[LiteInputLabelsKey.self] }
    set { self[LiteInputLabelsKey.self] = newValue }
  }
}

extension View {
  /// Your own words for the inputs inside this view.
  public func liteInputLabels(_ labels: LiteInputLabels) -> some View {
    environment(\.liteInputLabels, labels)
  }
}

// MARK: - Pieces the inputs share

/// The label above a field and the help or the mistake below it.
struct FieldFrame<Content: View>: View {
  let label: String
  var supportingText: String?
  var isInvalid = false
  @ViewBuilder let content: Content

  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      // The field says its label itself.
      Text(label).font(ChatMetrics.caption.weight(.medium)).foregroundStyle(LiteTokens.Color.fg).accessibilityHidden(true)
      content
      if let supportingText { Text(supportingText).small(isInvalid ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted) }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

/// A field people press to choose a value in a list or a panel.
struct PickerField<Leading: View>: View {
  @Environment(\.isEnabled) private var isEnabled
  let label: String
  /// Nil while nothing is chosen.
  let text: String?
  let placeholder: String
  var systemImage = "chevron.up.chevron.down"
  var isInvalid = false
  let action: () -> Void
  @ViewBuilder let leading: Leading

  var body: some View {
    Button(action: action) {
      HStack(spacing: LiteTokens.Space.s2) {
        leading
        Text(text ?? placeholder)
          .foregroundStyle(text == nil || !isEnabled ? LiteTokens.Color.fgSubtle : LiteTokens.Color.fg)
          .lineLimit(1)
        Spacer(minLength: 0)
        Image(systemName: systemImage).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .padding(.horizontal, LiteTokens.Space.s2)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .fieldBox(isFocused: false, isInvalid: isInvalid)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(label)
    .accessibilityValue(text ?? placeholder)
  }
}

/// One value inside a field, with a button to remove it.
struct FieldTag<Leading: View>: View {
  @Environment(\.liteChatLabels) private var labels
  let text: String
  var isInvalid = false
  let onRemove: () -> Void
  @ViewBuilder let leading: Leading

  var body: some View {
    HStack(spacing: LiteTokens.Space.s1) {
      leading
      Text(text).lineLimit(1)
      Button(action: onRemove) {
        Image(systemName: "xmark").font(.system(size: 10, weight: .semibold)).padding(5).contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityLabel(labels.remove(text))
    }
    .font(ChatMetrics.caption)
    .foregroundStyle(isInvalid ? LiteTokens.Color.danger : LiteTokens.Color.fg)
    .padding(.leading, LiteTokens.Space.s2)
    .padding(.trailing, 2)
    .frame(minHeight: LiteTokens.Platform.sizeTarget - 12)
    .background(background, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.sm, style: .continuous))
  }

  private var background: Color {
    if isInvalid { return LiteTokens.Color.dangerSubtle }
    #if os(macOS)
    return LiteTokens.Color.muted
    #else
    return LiteTokens.Color.bg
    #endif
  }
}

/// The field behind the tags. Backspace in it, while it is empty, calls `onBackspace`: a character without width in front of the
/// text tells it apart from an empty field nobody typed in.
struct TagField: View {
  private static let mark = "\u{200B}"
  let label: String
  @Binding var text: String
  let onBackspace: () -> Void
  let onSubmit: () -> Void
  @State private var typed = Self.mark

  var body: some View {
    TextField(label, text: $typed, prompt: Text(verbatim: ""))
      .textFieldStyle(.plain)
      .onSubmit(onSubmit)
      .onChange(of: typed) { new in
        let clean = new.replacingOccurrences(of: Self.mark, with: "")
        if new.isEmpty, text.isEmpty { onBackspace() }
        if clean != text { text = clean }
        if !new.hasPrefix(Self.mark) { typed = Self.mark + clean }
      }
      .onChange(of: text) { new in
        if typed.replacingOccurrences(of: Self.mark, with: "") != new { typed = Self.mark + new }
      }
      .onAppear { typed = Self.mark + text }
      .accessibilityLabel(label)
      .accessibilityValue(text)
  }
}

/// The people a field offers while somebody types, in a card under it.
struct PeopleList: View {
  @Environment(\.liteInputLabels) private var labels
  let people: [LitePerson]
  var chosen: Set<String> = []
  let onPick: (LitePerson) -> Void

  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 0) {
        if people.isEmpty { Text(labels.noPeople).small().padding(LiteTokens.Space.s3) }
        ForEach(people) { person in
          Button {
            onPick(person)
          } label: {
            HStack(spacing: LiteTokens.Space.s2) {
              PersonMark(person: person, size: ChatMetrics.mark)
              Text(person.name).foregroundStyle(LiteTokens.Color.fg)
              if let details = person.details { Text(details).small() }
              Spacer(minLength: 0)
              if chosen.contains(person.id) { Image(systemName: "checkmark").foregroundStyle(LiteTokens.Color.link) }
            }
            .lineLimit(1)
            .padding(.horizontal, LiteTokens.Space.s3)
            .frame(minHeight: LiteTokens.Platform.sizeTarget)
            .contentShape(Rectangle())
          }
          .buttonStyle(.plain)
          .accessibilityAddTraits(chosen.contains(person.id) ? .isSelected : [])
        }
      }
      .padding(.vertical, LiteTokens.Space.s1)
    }
    .frame(height: min(240, CGFloat(max(people.count, 1)) * LiteTokens.Platform.sizeTarget + LiteTokens.Space.s2))
    .chatCard()
  }
}

enum InputKeyboard {
  case text, number, decimal, phone, email, code
}

extension View {
  /// The keyboard that fits what people type. A Mac has only one.
  @ViewBuilder
  func keyboard(_ keyboard: InputKeyboard) -> some View {
    #if os(iOS)
    switch keyboard {
    case .text: self
    case .number: keyboardType(.numberPad)
    case .decimal: keyboardType(.decimalPad)
    case .phone: keyboardType(.phonePad).textContentType(.telephoneNumber)
    case .email: keyboardType(.emailAddress).textInputAutocapitalization(.never).autocorrectionDisabled()
    case .code: keyboardType(.asciiCapable).textInputAutocapitalization(.characters).autocorrectionDisabled()
    }
    #else
    autocorrectionDisabled(keyboard != .text)
    #endif
  }

  /// A long list to choose from: a sheet on iOS and a panel next to the field on macOS.
  func choices<Content: View>(isPresented: Binding<Bool>, @ViewBuilder content: @escaping () -> Content) -> some View {
    #if os(iOS)
    sheet(isPresented: isPresented) {
      content()
        .padding(.top, LiteTokens.Space.s6)
        .background(LiteTokens.Color.bg)
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
    }
    #else
    popover(isPresented: isPresented, arrowEdge: .bottom) {
      content().padding(.top, LiteTokens.Space.s3).frame(width: 320, height: 360)
    }
    #endif
  }
}

/// "2" and "0.5", without thousands and with a dot, to edit or to save.
func plainText(_ value: Double) -> String {
  value.isFinite ? NSDecimalNumber(string: "\(value)").stringValue : ""
}

/// Adds without the rounding of binary numbers, so 0.1 and 0.2 give 0.3.
func sum(_ value: Double, _ step: Double) -> Double {
  NSDecimalNumber(string: "\(value)").adding(NSDecimalNumber(string: "\(step)")).doubleValue
}

/// Small letters without accents, so "Aland" finds "Åland".
func forSearch(_ text: String) -> String {
  text.folding(options: [.caseInsensitive, .diacriticInsensitive], locale: nil)
}

extension Set {
  /// Takes the member out, or puts it in when it was not there.
  mutating func flip(_ member: Element) {
    if remove(member) == nil { insert(member) }
  }
}
