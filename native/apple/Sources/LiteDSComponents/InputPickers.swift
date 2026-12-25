import LiteDS
import SwiftUI
#if canImport(UIKit)
import UIKit
#else
import AppKit
#endif

/// A time of day, without a date or a time zone.
public struct LiteTime: Sendable, Hashable {
  /// From 0 to 23.
  public var hour: Int
  public var minute: Int

  public init(hour: Int, minute: Int) {
    self.hour = hour
    self.minute = minute
  }

  /// This time on a day without a change of the clock.
  var date: Date { Calendar.current.date(from: DateComponents(year: 2026, month: 1, day: 15, hour: hour, minute: minute)) ?? Date() }

  init(_ date: Date) {
    let parts = Calendar.current.dateComponents([.hour, .minute], from: date)
    self.init(hour: parts.hour ?? 0, minute: parts.minute ?? 0)
  }
}

/// A field with a time of day. It opens the wheels of iOS or the clock of macOS, in the 12 or 24 hours the device uses.
public struct LiteTimePicker: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.locale) private var locale
  @State private var isOpen = false
  let label: String
  @Binding var time: LiteTime?
  let supportingText: String?
  let isInvalid: Bool

  public init(_ label: String, time: Binding<LiteTime?>, supportingText: String? = nil, isInvalid: Bool = false) {
    self.label = label
    _time = time
    self.supportingText = supportingText
    self.isInvalid = isInvalid
  }

  public var body: some View {
    FieldFrame(label: label, supportingText: supportingText, isInvalid: isInvalid) {
      PickerField(
        label: label,
        text: time.map { $0.date.formatted(Date.FormatStyle(date: .omitted, time: .shortened, locale: locale)) },
        placeholder: labels.chooseTime,
        systemImage: "clock",
        isInvalid: isInvalid
      ) {
        if time == nil { time = LiteTime(hour: 9, minute: 0) }
        isOpen = true
      } leading: {
        EmptyView()
      }
      .panel(isPresented: $isOpen) {
        clock.padding(LiteTokens.Space.s3)
      }
    }
  }

  private var clock: some View {
    let picker = DatePicker(
      label,
      selection: Binding(get: { (time ?? LiteTime(hour: 9, minute: 0)).date }, set: { time = LiteTime($0) }),
      displayedComponents: .hourAndMinute
    )
    .labelsHidden()
    .tint(LiteTokens.Color.primary)
    #if os(iOS)
    return picker.datePickerStyle(.wheel)
    #else
    return VStack(spacing: LiteTokens.Space.s3) {
      picker.datePickerStyle(.graphical)
      picker.datePickerStyle(.stepperField)
    }
    #endif
  }
}

/// A color as hue, saturation, brightness and opacity, each from 0 to 1.
struct PickedColor: Equatable {
  var hue: Double
  var saturation: Double
  var brightness: Double
  var opacity: Double

  var color: Color { Color(hue: hue, saturation: saturation, brightness: brightness, opacity: opacity) }

  init(hue: Double, saturation: Double, brightness: Double, opacity: Double) {
    self.hue = hue
    self.saturation = saturation
    self.brightness = brightness
    self.opacity = opacity
  }

  init(red: Double, green: Double, blue: Double, opacity: Double) {
    let high = max(red, green, blue)
    let span = high - min(red, green, blue)
    var sixth = 0.0
    if span > 0 {
      if high == red { sixth = (green - blue) / span } else if high == green { sixth = (blue - red) / span + 2 } else { sixth = (red - green) / span + 4 }
    }
    self.init(hue: (sixth < 0 ? sixth + 6 : sixth) / 6, saturation: high == 0 ? 0 : span / high, brightness: high, opacity: opacity)
  }

  init(_ color: Color) {
    #if canImport(UIKit)
    var (red, green, blue, alpha): (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0)
    UIColor(color).getRed(&red, green: &green, blue: &blue, alpha: &alpha)
    #else
    let shown = NSColor(color).usingColorSpace(.sRGB) ?? .black
    let (red, green, blue, alpha) = (shown.redComponent, shown.greenComponent, shown.blueComponent, shown.alphaComponent)
    #endif
    let keep = { (part: CGFloat) in min(max(Double(part), 0), 1) }
    self.init(red: keep(red), green: keep(green), blue: keep(blue), opacity: keep(alpha))
  }

  private var rgb: [Double] {
    let sixth = hue * 6
    let chroma = brightness * saturation
    let second = chroma * (1 - abs(sixth.truncatingRemainder(dividingBy: 2) - 1))
    let low = brightness - chroma
    let parts: [Double]
    switch Int(sixth) % 6 {
    case 0: parts = [chroma, second, 0]
    case 1: parts = [second, chroma, 0]
    case 2: parts = [0, chroma, second]
    case 3: parts = [0, second, chroma]
    case 4: parts = [second, 0, chroma]
    default: parts = [chroma, 0, second]
    }
    return parts.map { $0 + low }
  }

  /// "#1955FF", with two more digits when it is not opaque.
  var hex: String {
    let parts = rgb + (opacity < 0.998 ? [opacity] : [])
    return "#" + parts.map { String(format: "%02X", Int(($0 * 255).rounded())) }.joined()
  }

  /// Reads "#1955ff", "1955ff", "15f" and, with opacity, "1955ff80".
  init?(hex text: String, allowsOpacity: Bool) {
    var digits = text.trimmingCharacters(in: .whitespaces)
    if digits.hasPrefix("#") { digits.removeFirst() }
    guard digits.allSatisfy(\.isHexDigit) else { return nil }
    if digits.count == 3 || allowsOpacity && digits.count == 4 { digits = digits.map { "\($0)\($0)" }.joined() }
    guard digits.count == 6 || allowsOpacity && digits.count == 8, let number = UInt64(digits.count == 6 ? digits + "FF" : digits, radix: 16)
    else { return nil }
    let part = { (shift: UInt64) in Double((number >> shift) & 0xFF) / 255 }
    self.init(red: part(24), green: part(16), blue: part(8), opacity: part(0))
  }
}

/// Lets people choose a color by eye, by its code, or from a row of colors.
public struct LiteColorPicker: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.isEnabled) private var isEnabled
  @FocusState private var isCodeFocused: Bool
  /// Black and gray have no hue, so this remembers the one people chose.
  @State private var picked: PickedColor
  @State private var code: String
  @Binding var color: Color
  let presets: [Color]
  let allowsOpacity: Bool

  /// - Parameters:
  ///   - presets: colors to choose with one tap.
  ///   - allowsOpacity: adds a slider for how opaque the color is.
  public init(color: Binding<Color>, presets: [Color] = [], allowsOpacity: Bool = false) {
    _color = color
    self.presets = presets
    self.allowsOpacity = allowsOpacity
    let picked = PickedColor(color.wrappedValue)
    _picked = State(initialValue: picked)
    _code = State(initialValue: picked.hex)
  }

  public var body: some View {
    let isWrong = PickedColor(hex: code, allowsOpacity: allowsOpacity) == nil
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      ColorArea(picked: picked, onChange: set)
      ColorBand(
        label: labels.hue, value: "\(Int((picked.hue * 360).rounded()))°", at: picked.hue,
        thumb: Color(hue: picked.hue, saturation: 1, brightness: 1),
        colors: (0...6).map { Color(hue: Double($0) / 6, saturation: 1, brightness: 1) }
      ) { at in
        var next = picked
        next.hue = min(at, 0.9999)
        set(next)
      }
      if allowsOpacity {
        ColorBand(
          label: labels.opacity, value: "\(Int((picked.opacity * 100).rounded()))%", at: picked.opacity, thumb: solid.color,
          colors: [solid.color.opacity(0), solid.color], showsSquares: true
        ) { at in
          var next = picked
          next.opacity = at
          set(next)
        }
      }
      HStack(spacing: LiteTokens.Space.s2) {
        Swatch(color: picked.color, size: 20)
        TextField(labels.colorCode, text: $code)
          .textFieldStyle(.plain)
          .focused($isCodeFocused)
          .font(.body.monospaced())
          .keyboard(.code)
          .foregroundStyle(LiteTokens.Color.fg)
      }
      .padding(.horizontal, LiteTokens.Space.s3)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .fieldBox(isFocused: isCodeFocused, isInvalid: isWrong)
      if !presets.isEmpty {
        FlowLayout {
          ForEach(presets.indices, id: \.self) { index in preset(PickedColor(presets[index])) }
        }
      }
    }
    .frame(maxWidth: 360)
    .opacity(isEnabled ? 1 : 0.5)
    .onChange(of: code) { new in
      guard isCodeFocused, let next = PickedColor(hex: new, allowsOpacity: allowsOpacity), next.hex != picked.hex else { return }
      picked = next
      color = next.color
    }
    .onChange(of: isCodeFocused) { isFocused in
      if !isFocused { code = picked.hex }
    }
    .onChange(of: color) { new in
      let next = PickedColor(new)
      guard next.hex != picked.hex else { return }
      picked = next
      if !isCodeFocused { code = next.hex }
    }
  }

  private var solid: PickedColor {
    var solid = picked
    solid.opacity = 1
    return solid
  }

  private func set(_ next: PickedColor) {
    picked = next
    code = next.hex
    color = next.color
  }

  private func preset(_ preset: PickedColor) -> some View {
    let isOn = preset.hex == picked.hex
    return Button {
      set(preset)
    } label: {
      Swatch(color: preset.color, size: 24)
        .padding(4)
        .overlay { if isOn { Circle().strokeBorder(LiteTokens.Color.ring, lineWidth: LiteTokens.Border.strong) } }
        .contentShape(Circle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(preset.hex)
    .accessibilityAddTraits(isOn ? .isSelected : [])
  }
}

private struct Swatch: View {
  let color: Color
  let size: CGFloat

  var body: some View {
    ZStack {
      Squares()
      color
    }
    .frame(width: size, height: size)
    .clipShape(Circle())
    .overlay { Circle().strokeBorder(LiteTokens.Color.fg.opacity(0.15), lineWidth: LiteTokens.Border.default) }
    .accessibilityHidden(true)
  }
}

/// The gray squares people know as "see-through".
private struct Squares: View {
  var body: some View {
    Canvas { context, size in
      let side: CGFloat = 6
      context.fill(Path(CGRect(origin: .zero, size: size)), with: .color(.white))
      for x in 0...Int(size.width / side) {
        for y in 0...Int(size.height / side) where (x + y).isMultiple(of: 2) {
          context.fill(Path(CGRect(x: CGFloat(x) * side, y: CGFloat(y) * side, width: side, height: side)), with: .color(LiteTokens.Primitive.neutral300))
        }
      }
    }
  }
}

private struct ColorThumb: View {
  let color: Color
  let size: CGFloat

  var body: some View {
    Circle()
      .fill(color)
      .padding(3)
      .background(.white, in: Circle())
      .frame(width: size, height: size)
      .shadow(color: .black.opacity(0.3), radius: 1.5)
  }
}

/// Saturation from left to right and brightness from bottom to top.
private struct ColorArea: View {
  @Environment(\.liteInputLabels) private var labels
  let picked: PickedColor
  let onChange: (PickedColor) -> Void

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
    GeometryReader { place in
      let size = place.size
      ZStack(alignment: .topLeading) {
        shape.fill(LinearGradient(colors: [.white, Color(hue: picked.hue, saturation: 1, brightness: 1)], startPoint: .leading, endPoint: .trailing))
        shape.fill(LinearGradient(colors: [.black.opacity(0), .black], startPoint: .top, endPoint: .bottom))
        ColorThumb(color: Color(hue: picked.hue, saturation: picked.saturation, brightness: picked.brightness), size: 20)
          .position(
            x: min(max(picked.saturation * size.width, 10), size.width - 10),
            y: min(max((1 - picked.brightness) * size.height, 10), size.height - 10)
          )
      }
      .contentShape(Rectangle())
      .gesture(
        DragGesture(minimumDistance: 0).onChanged { drag in
          var next = picked
          next.saturation = min(max(drag.location.x / size.width, 0), 1)
          next.brightness = 1 - min(max(drag.location.y / size.height, 0), 1)
          onChange(next)
        }
      )
    }
    .frame(height: 176)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(labels.colorArea)
    .accessibilityValue(labels.saturationAndBrightness(Int((picked.saturation * 100).rounded()), Int((picked.brightness * 100).rounded())))
    .accessibilityAdjustableAction { direction in
      var next = picked
      next.saturation = min(max(next.saturation + (direction == .increment ? 0.05 : -0.05), 0), 1)
      onChange(next)
    }
    .accessibilityAction(named: Text(labels.brighter)) { light(by: 0.05) }
    .accessibilityAction(named: Text(labels.darker)) { light(by: -0.05) }
  }

  private func light(by step: Double) {
    var next = picked
    next.brightness = min(max(next.brightness + step, 0), 1)
    onChange(next)
  }
}

/// A slider whose track shows the colors it goes through.
private struct ColorBand: View {
  let label: String
  let value: String
  let at: Double
  let thumb: Color
  let colors: [Color]
  var showsSquares = false
  let onChange: (Double) -> Void

  var body: some View {
    GeometryReader { place in
      let width = place.size.width
      ZStack {
        ZStack {
          if showsSquares { Squares() }
          LinearGradient(colors: colors, startPoint: .leading, endPoint: .trailing)
        }
        .frame(height: 12)
        .clipShape(Capsule())
        ColorThumb(color: thumb, size: 22).position(x: 11 + min(max(at, 0), 1) * (width - 22), y: place.size.height / 2)
      }
      .contentShape(Rectangle())
      .gesture(DragGesture(minimumDistance: 0).onChanged { onChange(min(max(($0.location.x - 11) / (width - 22), 0), 1)) })
    }
    .frame(height: 28)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label)
    .accessibilityValue(value)
    .accessibilityAdjustableAction { onChange(min(max(at + ($0 == .increment ? 0.05 : -0.05), 0), 1)) }
  }
}

/// An emoji with its name and more words to find it by.
public struct LiteEmoji: Sendable, Identifiable, Hashable {
  public let emoji: String
  public let name: String
  public let words: String
  public var id: String { emoji }

  public init(_ emoji: String, name: String, words: String = "") {
    self.emoji = emoji
    self.name = name
    self.words = words
  }
}

/// Emoji under one heading.
public struct LiteEmojiGroup: Sendable, Identifiable {
  public let id: String
  public let label: String
  public let systemImage: String
  public let emoji: [LiteEmoji]

  /// - Parameter systemImage: the symbol that stands for the group in the row at the top.
  public init(id: String, label: String, systemImage: String, emoji: [LiteEmoji]) {
    self.id = id
    self.label = label
    self.systemImage = systemImage
    self.emoji = emoji
  }

  /// The common emoji in eight groups.
  public static let all: [LiteEmojiGroup] = {
    let images = [
      "smileys": "face.smiling", "people": "hand.wave", "nature": "leaf", "food": "fork.knife", "activities": "basketball", "travel": "car",
      "objects": "lightbulb", "symbols": "heart",
    ]
    return InputData.emoji.map { group in
      LiteEmojiGroup(
        id: group.id, label: group.label, systemImage: images[group.id] ?? "tag",
        emoji: group.lines.split(separator: "\n").map { line in
          let parts = line.split(separator: " ", maxSplits: 1)
          let names = (parts.count > 1 ? parts[1] : "").split(separator: "|", maxSplits: 1)
          return LiteEmoji(String(parts[0]), name: String(names.first ?? ""), words: names.count > 1 ? String(names[1]) : "")
        }
      )
    }
  }()
}

/// Emoji in groups, with a search. Put it in a sheet or a popover to open it from a button.
public struct LiteEmojiPicker: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var query = ""
  @State private var here: String?
  let groups: [LiteEmojiGroup]
  let onSelect: (String) -> Void

  public init(groups: [LiteEmojiGroup] = LiteEmojiGroup.all, onSelect: @escaping (_ emoji: String) -> Void) {
    self.groups = groups
    self.onSelect = onSelect
  }

  static func found(_ query: String, in groups: [LiteEmojiGroup]) -> [LiteEmoji] {
    let words = query.lowercased().split(separator: " ")
    var seen = Set<String>()
    return groups.flatMap(\.emoji).filter { emoji in
      words.allSatisfy { "\(emoji.name) \(emoji.words)".lowercased().contains($0) } && seen.insert(emoji.emoji).inserted
    }
  }

  public var body: some View {
    let isSearching = !query.trimmingCharacters(in: .whitespaces).isEmpty
    VStack(spacing: LiteTokens.Space.s2) {
      LiteSearchField(text: $query, prompt: labels.searchEmoji, clearLabel: labels.clearSearch)
      ScrollViewReader { scroll in
        VStack(spacing: LiteTokens.Space.s2) {
          if !isSearching { tabs(scroll) }
          ScrollView {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 40), spacing: 0)], spacing: 0) {
              if isSearching {
                let found = Self.found(query, in: groups)
                section(LiteEmojiGroup(id: "results", label: found.isEmpty ? labels.noEmoji : labels.emojiResults, systemImage: "", emoji: found))
              } else {
                ForEach(groups, content: section)
              }
            }
          }
        }
      }
    }
    .frame(height: 360)
  }

  private func tabs(_ scroll: ScrollViewProxy) -> some View {
    HStack(spacing: 0) {
      ForEach(groups) { group in
        let isOn = group.id == (here ?? groups.first?.id)
        Button {
          here = group.id
          withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { scroll.scrollTo(group.id, anchor: .top) }
        } label: {
          Image(systemName: group.systemImage)
            .foregroundStyle(isOn ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
            .frame(maxWidth: .infinity, minHeight: LiteTokens.Platform.sizeTarget)
            .background(isOn ? LiteTokens.Color.primarySubtle : .clear, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(group.label)
        .accessibilityAddTraits(isOn ? .isSelected : [])
        .help(group.label)
      }
    }
  }

  private func section(_ group: LiteEmojiGroup) -> some View {
    Section {
      ForEach(group.emoji) { emoji in
        Button {
          onSelect(emoji.emoji)
        } label: {
          Text(emoji.emoji).font(.title2).frame(maxWidth: .infinity, minHeight: 40).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(emoji.name)
        .help(emoji.name)
      }
    } header: {
      Text(group.label)
        .small()
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.vertical, LiteTokens.Space.s2)
        .accessibilityAddTraits(.isHeader)
        .id(group.id)
    }
  }
}
