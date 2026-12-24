#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteTwoStepBlock``. The defaults are an example: replace them with your own.
public struct LiteTwoStepContent {
  public var title = "Check your email"
  public var lead = "Enter the 6-digit code we sent to you@example.com."
  public var label = "Verification code"
  public var error = "That code isn’t right. Check it and try again."
  public var verify = "Verify"
  public var resend = "Resend code"
  /// The seconds until the code can be sent again.
  public var resendIn: (_ seconds: Int) -> String = { "Resend code in \($0 / 60):" + String(format: "%02d", $0 % 60) }

  public init() {}
}

/// A six-digit code sent by email, with the time left before it can be sent again. It is one text field under six boxes, so
/// pasting works, iOS can fill in the code, and VoiceOver reads a single field.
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
    onResend: @escaping () -> Void
  ) {
    _code = State(initialValue: code)
    _secondsLeft = State(initialValue: resendAfter)
    self.isWrong = isWrong
    self.resendAfter = resendAfter
    self.content = content
    self.onVerify = onVerify
    self.onResend = onResend
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
        Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
        field
        if isWrong {
          Text(content.error).font(.footnote).foregroundStyle(LiteTokens.Color.danger)
        }
        Button(content.verify) { onVerify(code) }
          .buttonStyle(.lite(.filled, fullWidth: true))
          .disabled(code.count < Self.length)
        Button(secondsLeft > 0 ? content.resendIn(secondsLeft) : content.resend) {
          secondsLeft = resendAfter
          onResend()
        }
        .buttonStyle(.lite(.plain))
        .monospacedDigit()
        .disabled(secondsLeft > 0)
        .frame(maxWidth: .infinity)
      }
      .padding(LiteTokens.Space.s4)
    }
    .background(LiteTokens.Color.bg)
    .liteNavigationBar(content.title, largeTitle: false)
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
      TextField(content.label, text: digits, prompt: Text(verbatim: ""))
        .textContentType(.oneTimeCode)
        .keyboardType(.numberPad)
        .focused($isFocused)
        .foregroundStyle(.clear)
        .tint(.clear)
        .frame(maxWidth: .infinity, minHeight: LiteTokens.Space.s12)
        .contentShape(Rectangle())
    }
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
      .frame(maxWidth: .infinity, minHeight: LiteTokens.Space.s12)
      .overlay(shape.strokeBorder(line, lineWidth: isWrong || isCurrent ? LiteTokens.Border.strong : LiteTokens.Border.default))
  }
}
#endif
