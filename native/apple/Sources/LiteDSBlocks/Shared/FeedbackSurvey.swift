import LiteDS
import LiteDSComponents
import SwiftUI

/// The answers of ``LiteFeedbackSurveyBlock``.
public struct LiteSurveyAnswers: Equatable {
  public var score: Int
  public var reasons: [String]
  public var text: String

  public init(score: Int, reasons: [String], text: String) {
    self.score = score
    self.reasons = reasons
    self.text = text
  }
}

/// The words of ``LiteFeedbackSurveyBlock``. The defaults are an example: replace them with your own.
public struct LiteFeedbackSurveyContent {
  public var close = "Close"
  public var progress: (_ step: Int, _ total: Int) -> String = { "Question \($0) of \($1)" }
  public var score = "How was your first month with us?"
  public var scoreHint = "1 is bad, 5 is great."
  public var low = "What went wrong?"
  public var high = "What did you like most?"
  public var reasonsHint = "Choose as many as you want."
  public var lowReasons = ["Too slow", "Hard to find things", "Something was missing", "The price", "Something else"]
  public var highReasons = ["Easy to start", "Fast", "Looks good", "Helpful people", "Something else"]
  public var text = "Is there anything we should know?"
  public var textHint = "You can leave this empty."
  public var answer = "Your answer"
  public var back = "Back"
  public var next = "Next"
  public var send = "Send"
  public var thanks = "Thank you"
  public var thanksText = "We read every answer. Yours helps us decide what to make next."
  public var again = "Change my answers"

  public init() {
    #if os(macOS)
    again = "Change My Answers"
    #endif
  }
}

/// Three short questions, one at a time. The second one depends on the score, and the last one is free to skip.
public struct LiteFeedbackSurveyBlock: View {
  @State private var reasons: [String] = []
  @State private var text = ""

  private let steps = 3
  private var isHappy: Bool { score >= 4 }
  @State private var step: Int
  @State private var score: Int
  let content: LiteFeedbackSurveyContent
  let onSend: (_ answers: LiteSurveyAnswers) -> Void
  let onClose: () -> Void

  /// - Parameters:
  ///   - step: the question to start with, from 1 to 3.
  ///   - score: the score that is chosen first. 0 is none.
  public init(
    step: Int = 1,
    score: Int = 0,
    content: LiteFeedbackSurveyContent = LiteFeedbackSurveyContent(),
    onSend: @escaping (_ answers: LiteSurveyAnswers) -> Void,
    onClose: @escaping () -> Void
  ) {
    _step = State(initialValue: step)
    _score = State(initialValue: score)
    self.content = content
    self.onSend = onSend
    self.onClose = onClose
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
        if step > steps {
          thanks
        } else {
          ProgressView(value: Double(step - 1), total: Double(steps)) {
            Text(content.progress(step, steps)).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          .progressViewStyle(.lite)
          question
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s6)
      .frame(maxWidth: 480)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .toolbar {
      ToolbarItem(placement: .cancellationAction) { Button(content.close, action: onClose) }
    }
    .actionBar {
      if step <= steps {
        if step > 1 { Button(content.back) { step -= 1 }.buttonStyle(.lite(.bordered, fullWidth: fillsWidth)) }
        Button(step == steps ? content.send : content.next, action: next)
          .buttonStyle(.lite(.filled, fullWidth: fillsWidth))
          .disabled(score == 0)
      } else {
        Button(content.close, action: onClose).buttonStyle(.lite(.filled, fullWidth: fillsWidth))
      }
    }
    .onChange(of: score) { _ in reasons = [] }
  }

  private func next() {
    if step == steps {
      onSend(LiteSurveyAnswers(score: score, reasons: reasons, text: text.trimmingCharacters(in: .whitespacesAndNewlines)))
    }
    step += 1
  }

  @ViewBuilder private var question: some View {
    switch step {
    case 1:
      title(content.score, content.scoreHint)
      LiteRating(rating: $score, size: 40).accessibilityLabel(content.score)
    case 2:
      title(isHappy ? content.high : content.low, content.reasonsHint)
      LiteFilterChips(isScrolling: false) {
        ForEach(isHappy ? content.highReasons : content.lowReasons, id: \.self) { LiteFilterChip($0, isOn: isOn($0)) }
      }
    default:
      title(content.text, content.textHint)
      Field(label: content.answer, text: $text, lines: 4...8)
    }
  }

  private func title(_ title: String, _ hint: String) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Text(title).font(.title2.weight(.semibold)).accessibilityAddTraits([.isHeader, .updatesFrequently])
      Text(hint).foregroundStyle(LiteTokens.Color.fgMuted)
    }
  }

  private func isOn(_ reason: String) -> Binding<Bool> {
    Binding {
      reasons.contains(reason)
    } set: { isOn in
      if isOn { reasons.append(reason) } else { reasons.removeAll { $0 == reason } }
    }
  }

  private var thanks: some View {
    VStack(spacing: LiteTokens.Space.s2) {
      StateIcon(systemImage: "checkmark", color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
        .padding(.bottom, LiteTokens.Space.s2)
      Text(content.thanks).font(.title2.weight(.semibold)).accessibilityAddTraits(.updatesFrequently)
      Text(content.thanksText).foregroundStyle(LiteTokens.Color.fgMuted)
      Button(content.again) { step = 1 }.buttonStyle(.lite(.plain))
    }
    .multilineTextAlignment(.center)
    .frame(maxWidth: .infinity)
    .padding(.vertical, LiteTokens.Space.s10)
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

private struct StateIcon: View {
  let systemImage: String
  var color = LiteTokens.Color.link
  var background = LiteTokens.Color.primarySubtle

  var body: some View {
    Image(systemName: systemImage)
      .font(.title.weight(.medium))
      .foregroundStyle(color)
      .frame(width: LiteTokens.Space.s16, height: LiteTokens.Space.s16)
      .background(background, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous))
      .accessibilityHidden(true)
  }
}

extension View {
  /// The main actions, always in view: at the bottom of an iPhone screen, or in a bar under the content of a window.
  fileprivate func actionBar<Actions: View>(@ViewBuilder _ actions: () -> Actions) -> some View {
    safeAreaInset(edge: .bottom, spacing: 0) {
      VStack(spacing: 0) {
        Divider().overlay(LiteTokens.Color.line)
        HStack(spacing: LiteTokens.Space.s2) {
          if !fillsWidth { Spacer(minLength: 0) }
          actions()
        }
        .padding(.horizontal, LiteTokens.Space.s4)
        .padding(.vertical, LiteTokens.Space.s3)
      }
      .background(LiteTokens.Color.bg)
    }
  }
}

/// A text field with its name above it.
private struct Field: View {
  let label: String
  @Binding var text: String
  var prompt = ""
  var lines = 1...1

  var body: some View {
    let isLong = lines.upperBound > 1
    VStack(alignment: .leading, spacing: 6) {
      Text(label).font(.callout.weight(.medium)).foregroundStyle(LiteTokens.Color.fg).accessibilityHidden(true)
      TextField(label, text: $text, prompt: Text(prompt), axis: isLong ? .vertical : .horizontal)
        .lineLimit(lines)
        .labelsHidden()
        .padding(.vertical, isLong ? LiteTokens.Space.s2 : 0)
        .liteTextField()
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}
