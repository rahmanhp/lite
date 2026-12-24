#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteTwoStepBlock``. The defaults are an example: replace them with your own.
public struct LiteTwoStepContent {
  public var title = "Verification"
  public var heading = "Check your email"
  public var lead = "Enter the 6-digit code we sent to you@example.com."
  public var label = "Verification code"
  public var error = "That code isn’t right. Check it and try again."
  public var cancel = "Cancel"
  public var verify = "Verify"
  public var resend = "Resend Code"
  /// The seconds until the code can be sent again.
  public var resendIn: (_ seconds: Int) -> String = { "Resend code in \($0 / 60):" + String(format: "%02d", $0 % 60) }

  public init() {}
}

/// A six-digit code sent by email, with the time left before it can be sent again. It is one text field under six boxes, so
/// pasting works, macOS can fill in the code, and VoiceOver reads a single field.
public struct LiteTwoStepBlock: View {
  private static let length = 6

  @State private var code: String
  @State private var secondsLeft: Int
  @FocusState private var isFocused: Bool
  let isWrong: Bool
  let resendAfter: Int
  let content: LiteTwoStepContent
  let onVerify: (_ code: String) -> Void
  let onResend: () -> Void
  let onCancel: () -> Void

  /// - Parameters:
  ///   - code: digits that are already filled in.
  ///   - isWrong: the last code was not right.
  ///   - resendAfter: seconds until the code can be sent again.
  public init(
    code: String = "",
    isWrong: Bool = false,
    resendAfter: Int = 42,
    content: LiteTwoStepContent = LiteTwoStepContent(),
    onVerify: @escaping (_ code: String) -> Void,
    onResend: @escaping () -> Void,
    onCancel: @escaping () -> Void
  ) {
    _code = State(initialValue: code)
    _secondsLeft = State(initialValue: resendAfter)
    self.isWrong = isWrong
    self.resendAfter = resendAfter
    self.content = content
    self.onVerify = onVerify
    self.onResend = onResend
    self.onCancel = onCancel
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        Text(content.heading).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      field
      if isWrong {
        Text(content.error).foregroundStyle(LiteTokens.Color.danger)
      }
      Spacer(minLength: LiteTokens.Space.s6)
      HStack {
        Button(secondsLeft > 0 ? content.resendIn(secondsLeft) : content.resend) {
          secondsLeft = resendAfter
          onResend()
        }
        .buttonStyle(.lite(.plain))
        .monospacedDigit()
        .disabled(secondsLeft > 0)
        Spacer()
        Button(content.cancel, action: onCancel).buttonStyle(.lite(.bordered)).keyboardShortcut(.cancelAction)
        Button(content.verify) { onVerify(code) }
          .buttonStyle(.lite)
          .keyboardShortcut(.defaultAction)
          .disabled(code.count < Self.length)
      }
    }
    .padding(LiteTokens.Space.s6)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
    .task(id: secondsLeft) {
      guard secondsLeft > 0, (try? await Task.sleep(nanoseconds: 1_000_000_000)) != nil else { return }
      secondsLeft -= 1
    }
  }

  private var field: some View {
    ZStack {
      HStack(spacing: LiteTokens.Space.s2) {
        ForEach(0..<Self.length, id: \.self, content: box)
      }
      .accessibilityHidden(true)
      TextField(content.label, text: digits)
        .labelsHidden()
        .textFieldStyle(.plain)
        .focused($isFocused)
        .foregroundStyle(.clear)
        .tint(.clear)
        .accessibilityLabel(content.label)
    }
    .contentShape(Rectangle())
    .onTapGesture { isFocused = true }
  }

  /// Only digits, and never more than fit.
  private var digits: Binding<String> {
    Binding(get: { code }, set: { code = Self.digits(in: $0) })
  }

  static func digits(in text: String) -> String {
    String(text.filter { $0.isASCII && $0.isNumber }.prefix(length))
  }

  private func box(_ index: Int) -> some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusControl, style: .continuous)
    let isCurrent = isFocused && index == min(code.count, Self.length - 1)
    let line = isWrong ? LiteTokens.Color.danger : isCurrent ? LiteTokens.Color.ring : LiteTokens.Color.lineStrong
    return Text(index < code.count ? String(Array(code)[index]) : "")
      .font(.title2)
      .monospacedDigit()
      .foregroundStyle(LiteTokens.Color.fg)
      .frame(width: LiteTokens.Space.s10, height: LiteTokens.Space.s10)
      .overlay(shape.strokeBorder(line, lineWidth: isWrong || isCurrent ? LiteTokens.Border.strong : LiteTokens.Border.default))
  }
}
#endif
