import LiteDS
import SwiftUI

public enum LiteRatingIcon: Sendable {
  case star, heart
}

/// A score, usually from one to five. Made with a plain value it only shows one, and parts of a star show too, such as 4.3. Made
/// with a binding people give one; a tap on the score they gave takes it away.
public struct LiteRating: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let value: Double
  let rating: Binding<Int>?
  let max: Int
  let icon: LiteRatingIcon
  let size: CGFloat

  public init(value: Double, max: Int = 5, icon: LiteRatingIcon = .star, size: CGFloat = 16) {
    self.value = value
    rating = nil
    self.max = max
    self.icon = icon
    self.size = size
  }

  /// - Parameter rating: 0 means no rating yet.
  public init(rating: Binding<Int>, max: Int = 5, icon: LiteRatingIcon = .star, size: CGFloat = 28) {
    value = Double(rating.wrappedValue)
    self.rating = rating
    self.max = max
    self.icon = icon
    self.size = size
  }

  private var tone: Color { icon == .star ? LiteTokens.Primitive.amber400 : LiteTokens.Color.danger }

  private var image: some View {
    Image(systemName: icon == .star ? "star.fill" : "heart.fill").resizable().scaledToFit()
  }

  /// "4.3" and "4".
  static func text(_ value: Double) -> String { plainText((value * 10).rounded() / 10) }

  public var body: some View {
    HStack(spacing: rating == nil ? 2 : 0) {
      ForEach(0..<max, id: \.self) { index in
        if let rating {
          let isOn = index < rating.wrappedValue
          Button {
            set(index + 1 == rating.wrappedValue ? 0 : index + 1)
          } label: {
            image
              .foregroundStyle(isOn ? tone : LiteTokens.Color.lineStrong)
              .frame(width: size, height: size)
              .scaleEffect(isOn ? 1 : 0.88)
              .padding(6)
              .contentShape(Rectangle())
          }
          .buttonStyle(.plain)
        } else {
          let part = min(Swift.max(value - Double(index), 0), 1)
          image
            .foregroundStyle(LiteTokens.Color.lineStrong)
            .overlay(alignment: .leading) {
              image.foregroundStyle(tone).frame(width: size, height: size).mask(alignment: .leading) { Rectangle().frame(width: size * part) }
            }
            .frame(width: size, height: size)
        }
      }
    }
    .opacity(isEnabled ? 1 : 0.5)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(labels.rating(Self.text(value), max))
    .modifier(Adjusts(change: rating == nil ? nil : { step in set(min(Swift.max(Int(value) + step, 0), max)) }))
  }

  private func set(_ next: Int) {
    withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { rating?.wrappedValue = next }
  }
}

/// VoiceOver swipes up and down to change a value, when it can change.
private struct Adjusts: ViewModifier {
  let change: ((Int) -> Void)?

  func body(content: Content) -> some View {
    if let change {
      content.accessibilityAdjustableAction { change($0 == .increment ? 1 : -1) }
    } else {
      content
    }
  }
}

/// Text that turns into a field when people press it. Return or the check saves, the cross or Escape brings the old text back.
public struct LiteInlineEdit: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.isEnabled) private var isEnabled
  @FocusState private var isFocused: Bool
  @State private var draft: String?
  @State private var isSaving = false
  @State private var hasFailed = false
  let label: String
  let text: String
  let placeholder: String
  let isRequired: Bool
  let font: Font
  let onSave: (String) async -> Bool

  /// - Parameters:
  ///   - label: what the text is, such as "Project name".
  ///   - isRequired: an empty text is not saved: the old one comes back.
  ///   - font: the type of the text, so a heading stays a heading while it is edited.
  ///   - onSave: saves the text and says whether that worked. The field waits for it, and stays open when it returns false.
  public init(
    _ label: String,
    text: String,
    placeholder: String = "",
    isRequired: Bool = false,
    font: Font = .headline,
    onSave: @escaping (_ text: String) async -> Bool
  ) {
    self.label = label
    self.text = text
    self.placeholder = placeholder
    self.isRequired = isRequired
    self.font = font
    self.onSave = onSave
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      if draft == nil { reader } else { field }
      if hasFailed { Text(labels.notSaved).small(LiteTokens.Color.danger).padding(.horizontal, LiteTokens.Space.s2) }
    }
    .font(font)
  }

  private var reader: some View {
    Button {
      draft = text
      isFocused = true
    } label: {
      HStack(spacing: LiteTokens.Space.s2) {
        Text(text.isEmpty ? placeholder : text)
          .foregroundStyle(text.isEmpty ? LiteTokens.Color.fgMuted : LiteTokens.Color.fg)
          .multilineTextAlignment(.leading)
        if isEnabled { Image(systemName: "pencil").font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted) }
      }
      .padding(.horizontal, LiteTokens.Space.s2)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(labels.edit(label))
    .accessibilityValue(text)
  }

  private var field: some View {
    HStack(spacing: 0) {
      TextField(label, text: Binding(get: { draft ?? "" }, set: { draft = $0 }), prompt: Text(placeholder))
        .textFieldStyle(.plain)
        .focused($isFocused)
        .foregroundStyle(LiteTokens.Color.fg)
        .disabled(isSaving)
        .onSubmit(save)
        .onAppear { isFocused = true }
        #if os(macOS)
        .onExitCommand(perform: close)
        #endif
      if isSaving {
        Working().frame(width: LiteTokens.Platform.sizeTarget)
      } else {
        ChatIconButton(labels.cancel, systemImage: "xmark", action: close)
        ChatIconButton(labels.save, systemImage: "checkmark", color: LiteTokens.Color.link, action: save)
      }
    }
    .padding(.leading, LiteTokens.Space.s2)
    .frame(minHeight: LiteTokens.Platform.sizeTarget)
    .fieldBox(isFocused: true, isInvalid: hasFailed)
  }

  private func close() {
    draft = nil
    hasFailed = false
  }

  private func save() {
    guard let next = draft?.trimmingCharacters(in: .whitespacesAndNewlines), !isSaving else { return }
    if next == text || isRequired && next.isEmpty { return close() }
    isSaving = true
    hasFailed = false
    announce(labels.saving)
    Task { @MainActor in
      let worked = await onSave(next)
      isSaving = false
      if worked {
        close()
      } else {
        hasFailed = true
        announce(labels.notSaved)
      }
    }
  }
}

/// Text people take somewhere else, such as a link or an API key, with a button to copy it.
public struct LiteCopyField: View {
  @Environment(\.liteInputLabels) private var labels
  @State private var isShown: Bool
  let label: String
  let value: String
  let isSecret: Bool
  let supportingText: String?

  /// - Parameter isSecret: hides the text behind dots, with a button to show it. Copy still copies the real text.
  public init(_ label: String, value: String, isSecret: Bool = false, supportingText: String? = nil) {
    self.label = label
    self.value = value
    self.isSecret = isSecret
    self.supportingText = supportingText
    _isShown = State(initialValue: !isSecret)
  }

  public var body: some View {
    FieldFrame(label: label, supportingText: supportingText) {
      HStack(spacing: 0) {
        Text(verbatim: isShown ? value : String(repeating: "•", count: min(value.count, 24)))
          .font(ChatMetrics.code)
          .foregroundStyle(LiteTokens.Color.fg)
          .lineLimit(1)
          .truncationMode(.middle)
          .textSelection(.enabled)
          .frame(maxWidth: .infinity, alignment: .leading)
          .accessibilityLabel(label)
          .accessibilityValue(isShown ? value : "")
        if isSecret {
          ChatIconButton(isShown ? labels.hide : labels.show, systemImage: isShown ? "eye.slash" : "eye") { isShown.toggle() }
        }
        CopyButton(text: value)
      }
      .padding(.leading, LiteTokens.Space.s3)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .fieldBox(isFocused: false)
    }
  }
}

/// The signature as an SVG of 600 by 200.
enum Signature {
  static let size = CGSize(width: 600, height: 200)

  private static func number(_ value: CGFloat) -> String { plainText((Double(value) * 10).rounded() / 10) }

  private static func middle(_ first: CGPoint, _ second: CGPoint) -> CGPoint {
    CGPoint(x: (first.x + second.x) / 2, y: (first.y + second.y) / 2)
  }

  /// A smooth line through the points: each one bends the curve to the middle of the next.
  static func path(_ points: [CGPoint]) -> Path {
    Path { path in
      guard let first = points.first, let last = points.last else { return }
      path.move(to: first)
      // A dot, as on an i, is a line with no length and round ends.
      if points.count == 1 { return path.addLine(to: CGPoint(x: first.x + 0.1, y: first.y)) }
      for index in 1..<max(points.count - 1, 1) { path.addQuadCurve(to: middle(points[index], points[index + 1]), control: points[index]) }
      path.addLine(to: last)
    }
  }

  static func svg(_ lines: [[CGPoint]]) -> String? {
    let paths = lines.compactMap { points -> String? in
      guard let first = points.first, let last = points.last else { return nil }
      var path = "M\(number(first.x)) \(number(first.y))"
      if points.count == 1 {
        path += "h.1"
      } else {
        for index in 1..<max(points.count - 1, 1) {
          let next = middle(points[index], points[index + 1])
          path += "Q\(number(points[index].x)) \(number(points[index].y)) \(number(next.x)) \(number(next.y))"
        }
        path += "L\(number(last.x)) \(number(last.y))"
      }
      return "<path d=\"\(path)\"/>"
    }
    if paths.isEmpty { return nil }
    return open + "<g fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\(paths.joined())</g></svg>"
  }

  static func svg(name: String) -> String? {
    let text = name.trimmingCharacters(in: .whitespaces)
    if text.isEmpty { return nil }
    let safe = text.unicodeScalars.map { "&<>\"'".unicodeScalars.contains($0) ? "&#\($0.value);" : String($0) }.joined()
    return open + "<text x=\"300\" y=\"115\" text-anchor=\"middle\" dominant-baseline=\"middle\" font-size=\"\(number(fontSize(text)))\" "
      + "font-family=\"cursive\">\(safe)</text></svg>"
  }

  /// A long name gets smaller letters.
  static func fontSize(_ name: String) -> CGFloat { min(72, 1000 / CGFloat(max(name.count, 1))) }

  private static let open = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 600 200\">"
}

/// A place to sign with a finger, a pencil or a pointer. People who can't draw switch to Type and write their name.
public struct LiteSignaturePad: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.isEnabled) private var isEnabled
  @State private var isTyping = false
  @State private var name = ""
  @State private var lines: [[CGPoint]] = []
  @State private var isDrawing = false
  let onChange: (String?) -> Void

  /// - Parameter onChange: gets the signature as an SVG, or nil once it is empty.
  public init(onChange: @escaping (_ svg: String?) -> Void) {
    self.onChange = onChange
  }

  private var isEmpty: Bool { isTyping ? name.trimmingCharacters(in: .whitespaces).isEmpty : lines.isEmpty }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s2) {
      HStack(spacing: 0) {
        Picker(labels.signature, selection: $isTyping) {
          Text(labels.draw).tag(false)
          Text(labels.type).tag(true)
        }
        .litePicker(.segmented)
        .labelsHidden()
        .frame(width: 160)
        Spacer(minLength: LiteTokens.Space.s2)
        if !isTyping {
          ChatIconButton(labels.undo, systemImage: "arrow.uturn.backward") { replace(Array(lines.dropLast())) }.disabled(isEmpty)
        }
        Button(labels.clear) {
          if isTyping { name = "" } else { replace([]) }
        }
        .buttonStyle(.lite(.plain))
        .disabled(isEmpty)
      }
      pad
    }
    .opacity(isEnabled ? 1 : 0.5)
    .onChange(of: name) { onChange(Signature.svg(name: $0)) }
    .onChange(of: isTyping) { onChange($0 ? Signature.svg(name: name) : Signature.svg(lines)) }
  }

  private func replace(_ next: [[CGPoint]]) {
    lines = next
    onChange(Signature.svg(next))
  }

  private var pad: some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    return GeometryReader { place in
      let scale = place.size.width / Signature.size.width
      ZStack(alignment: .bottomLeading) {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          if !isTyping, isEmpty { Text(labels.signHere).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true) }
          Rectangle().fill(LiteTokens.Color.lineStrong).frame(height: LiteTokens.Border.default)
        }
        .padding(.horizontal, LiteTokens.Space.s6)
        .padding(.bottom, place.size.height * 0.22)
        if isTyping {
          TextField(labels.fullName, text: $name)
            .textFieldStyle(.plain)
            .multilineTextAlignment(.center)
            .font(name.isEmpty ? .body : .custom("Snell Roundhand", fixedSize: Signature.fontSize(name) * scale))
            .foregroundStyle(LiteTokens.Color.fg)
            .autocorrectionDisabled()
            .padding(.horizontal, LiteTokens.Space.s6)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        } else {
          Canvas { context, _ in
            context.scaleBy(x: scale, y: scale)
            for line in lines {
              context.stroke(Signature.path(line), with: .color(LiteTokens.Color.fg), style: StrokeStyle(lineWidth: 3, lineCap: .round, lineJoin: .round))
            }
          }
          .contentShape(Rectangle())
          .gesture(drawing(scale), onStop: finish)
          .accessibilityElement(children: .ignore)
          .accessibilityLabel(isEmpty ? labels.signature : labels.signed)
          .accessibilityAddTraits(.allowsDirectInteraction)
        }
      }
    }
    .aspectRatio(Signature.size.width / Signature.size.height, contentMode: .fit)
    .background(LiteTokens.Color.bg, in: shape)
    .clipShape(shape)
    .overlay(shape.strokeBorder(LiteTokens.Color.lineStrong, lineWidth: LiteTokens.Border.default).allowsHitTesting(false))
  }

  private func drawing(_ scale: CGFloat) -> some Gesture {
    DragGesture(minimumDistance: 0, coordinateSpace: .local)
      .onChanged { drag in
        let point = CGPoint(x: drag.location.x / scale, y: drag.location.y / scale)
        guard isDrawing, let last = lines.last?.last else {
          isDrawing = true
          return lines.append([point])
        }
        // Points closer than this only make the line shake.
        if hypot(point.x - last.x, point.y - last.y) >= 3 { lines[lines.count - 1].append(point) }
      }
      .onEnded { _ in finish() }
  }

  private func finish() {
    guard isDrawing else { return }
    isDrawing = false
    onChange(Signature.svg(lines))
  }
}

/// Big number keys for a PIN or an amount.
public struct LiteKeypad<ExtraKey: View>: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.locale) private var locale
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Binding var value: String
  let length: Int?
  let isInvalid: Bool
  let isDecimal: Bool
  let onComplete: (String) -> Void
  let extraKey: ExtraKey

  /// - Parameters:
  ///   - length: digits in a code. Shows a dot for each one and stops there. Without it, any number can be typed.
  ///   - isInvalid: the code was wrong: the dots turn red and shake. Empty `value` to try again.
  ///   - isDecimal: adds a decimal point in the free corner, for amounts.
  ///   - onComplete: gets the code when its last digit is in.
  ///   - extraKey: your own key in the free corner, such as a Face ID button.
  public init(
    value: Binding<String>,
    length: Int? = nil,
    isInvalid: Bool = false,
    isDecimal: Bool = false,
    onComplete: @escaping (_ code: String) -> Void = { _ in },
    @ViewBuilder extraKey: () -> ExtraKey
  ) {
    _value = value
    self.length = length
    self.isInvalid = isInvalid
    self.isDecimal = isDecimal
    self.onComplete = onComplete
    self.extraKey = extraKey()
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s6) {
      if let length { dots(length) }
      VStack(spacing: LiteTokens.Space.s3) {
        ForEach(0..<3, id: \.self) { row in
          HStack(spacing: LiteTokens.Space.s4) {
            ForEach(1..<4, id: \.self) { column in digit("\(row * 3 + column)") }
          }
        }
        HStack(spacing: LiteTokens.Space.s4) {
          if isDecimal {
            key(isOn: isEnabled) { add(".") } label: { Text(verbatim: locale.decimalSeparator ?? ".") }.accessibilityLabel(labels.decimalPoint)
          } else {
            Color.clear.frame(maxWidth: .infinity).frame(height: KeypadMetrics.key).overlay { extraKey }
          }
          digit("0")
          key(isOn: isEnabled && !value.isEmpty) {
            value.removeLast()
          } label: {
            Image(systemName: "delete.left").font(.title2)
          }
          .accessibilityLabel(labels.delete)
        }
      }
    }
    .frame(maxWidth: 300)
  }

  private func dots(_ length: Int) -> some View {
    HStack(spacing: 14) {
      ForEach(0..<length, id: \.self) { index in
        let isOn = index < value.count
        let tone = isInvalid ? LiteTokens.Color.danger : isOn ? LiteTokens.Color.primary : LiteTokens.Color.lineStrong
        Circle()
          .fill(isOn ? tone : .clear)
          .overlay { Circle().strokeBorder(tone, lineWidth: LiteTokens.Border.strong) }
          .frame(width: 14, height: 14)
          .scaleEffect(isOn ? 1.1 : 1)
      }
    }
    .animation(reduceMotion ? nil : LiteTokens.Spring.snappy, value: value)
    .modifier(Shake(turns: isInvalid && !reduceMotion ? 3 : 0))
    .animation(isInvalid ? .easeOut(duration: LiteTokens.Platform.motionSlower) : nil, value: isInvalid)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(labels.digitsEntered(value.count, length))
  }

  private func digit(_ text: String) -> some View {
    key(isOn: isEnabled) { add(text) } label: { Text(verbatim: text) }
  }

  private func key<Label: View>(isOn: Bool, action: @escaping () -> Void, @ViewBuilder label: () -> Label) -> some View {
    Button(action: action) {
      label()
        .font(.title.monospacedDigit())
        .foregroundStyle(isOn ? LiteTokens.Color.fg : LiteTokens.Color.fgSubtle)
        .frame(maxWidth: .infinity, minHeight: KeypadMetrics.key)
        .contentShape(Rectangle())
    }
    .buttonStyle(KeyStyle())
    .disabled(!isOn)
  }

  private func add(_ key: String) {
    guard let next = KeypadMetrics.adding(key, to: value, length: length) else { return }
    value = next
    if next.count == length { onComplete(next) }
  }
}

extension LiteKeypad where ExtraKey == EmptyView {
  public init(
    value: Binding<String>,
    length: Int? = nil,
    isInvalid: Bool = false,
    isDecimal: Bool = false,
    onComplete: @escaping (_ code: String) -> Void = { _ in }
  ) {
    self.init(value: value, length: length, isInvalid: isInvalid, isDecimal: isDecimal, onComplete: onComplete) { EmptyView() }
  }
}

enum KeypadMetrics {
  #if os(macOS)
  static let key: CGFloat = 44
  #else
  static let key: CGFloat = 60
  #endif

  /// The text after one more key, or nil when the key does nothing.
  static func adding(_ key: String, to value: String, length: Int?) -> String? {
    if let length, value.count >= length { return nil }
    if key == ".", value.isEmpty || value.contains(".") { return nil }
    // An amount has no zeros in front; a code can.
    return length == nil && value == "0" && key != "." ? key : value + key
  }
}

private struct KeyStyle: ButtonStyle {
  func makeBody(configuration: Configuration) -> some View {
    configuration.label.background(configuration.isPressed ? LiteTokens.Color.lineStrong : LiteTokens.Color.muted, in: Capsule())
  }
}

private struct Shake: GeometryEffect {
  var turns: CGFloat

  var animatableData: CGFloat {
    get { turns }
    set { turns = newValue }
  }

  func effectValue(size: CGSize) -> ProjectionTransform {
    ProjectionTransform(CGAffineTransform(translationX: sin(turns * .pi * 2) * 8, y: 0))
  }
}
